from datetime import datetime, timezone
from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi import status, HTTPException, Depends, APIRouter, Query
from . import auth
from .. import models, schemas
from ..database import get_db
from sqlalchemy import func, case

router = APIRouter(
    prefix="/incidents",
    tags=["Incidents"],
)


def log_activity(db: Session, incident_id: int, user_id: int, action: str, details: str = None):
    activity = models.IncidentActivity(
        incident_id=incident_id,
        user_id=user_id,
        action=action,
        details=details
    )
    db.add(activity)


def award_xp(db: Session, user_id: int, amount: int):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user:
        user.xp = (user.xp or 0) + amount


@router.get("/", response_model=List[schemas.IncidentListItem])
def get_incidents(
    db: Session = Depends(get_db),
    limit: int = Query(50, le=100),
    skip: int = 0,
    search: Optional[str] = "",
    status_filter: Optional[str] = Query(None, alias="status"),
    severity: Optional[str] = None,
    priority: Optional[str] = None,
):
    query = db.query(
        models.Incident,
        func.count(models.Ack.incident_id).label("Acknowledgments")
    ).join(
        models.Ack, models.Incident.id == models.Ack.incident_id, isouter=True
    ).group_by(models.Incident.id)

    if search:
        query = query.filter(
            (models.Incident.title.ilike(f"%{search}%")) |
            (models.Incident.service_name.ilike(f"%{search}%"))
        )
    if status_filter:
        query = query.filter(models.Incident.status == status_filter)
    if severity:
        query = query.filter(models.Incident.severity == severity)
    if priority:
        query = query.filter(models.Incident.priority == priority)

    query = query.order_by(
        case(
            (models.Incident.priority == "P1", 1),
            (models.Incident.priority == "P2", 2),
            (models.Incident.priority == "P3", 3),
            (models.Incident.priority == "P4", 4),
            (models.Incident.priority == "P5", 5),
        ),
        models.Incident.created_at.desc()
    )

    results = query.offset(skip).limit(limit).all()
    return results


@router.get("/metrics", response_model=schemas.IncidentMetrics)
def get_metrics(db: Session = Depends(get_db)):
    total = db.query(func.count(models.Incident.id)).scalar()

    status_counts = db.query(
        models.Incident.status,
        func.count(models.Incident.id)
    ).group_by(models.Incident.status).all()

    status_map = {s: c for s, c in status_counts}

    critical_open = db.query(func.count(models.Incident.id)).filter(
        models.Incident.severity == "critical",
        models.Incident.status != "resolved"
    ).scalar()

    high_open = db.query(func.count(models.Incident.id)).filter(
        models.Incident.severity == "high",
        models.Incident.status != "resolved"
    ).scalar()

    triggered = status_map.get("triggered", 0)
    acknowledged = status_map.get("acknowledged", 0)
    resolved = status_map.get("resolved", 0)

    return schemas.IncidentMetrics(
        total_incidents=total,
        open_incidents=triggered + acknowledged,
        triggered=triggered,
        acknowledged=acknowledged,
        resolved=resolved,
        critical_open=critical_open,
        high_open=high_open
    )


@router.get("/leaderboard", response_model=List[schemas.LeaderboardEntry])
def get_leaderboard(
    db: Session = Depends(get_db),
    limit: int = Query(10, le=50)
):
    users = db.query(models.User).order_by(models.User.xp.desc()).limit(limit).all()

    return [
        {
            "id": user.id,
            "username": user.username,
            "xp": user.xp or 0,
            "rank": idx + 1,
            "is_on_call": user.is_on_call
        }
        for idx, user in enumerate(users)
    ]


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.IncidentResponse)
def create_incident(
    incident: schemas.IncidentCreate,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    new_incident = models.Incident(
        owner_id=user_id,
        title=incident.title,
        description=incident.description,
        severity=incident.severity,
        priority=incident.priority,
        service_name=incident.service_name,
        service_id=incident.service_id,
        status="triggered"
    )

    db.add(new_incident)
    db.commit()
    db.refresh(new_incident)

    log_activity(db, new_incident.id, user_id, "created", f"Incident created with {incident.severity} severity")
    award_xp(db, user_id, 5)
    db.commit()

    return new_incident


@router.get("/{id}", response_model=schemas.IncidentDetail)
def get_incident(id: int, db: Session = Depends(get_db)):
    incident = db.query(models.Incident).filter(models.Incident.id == id).first()
    if not incident:
        raise HTTPException(404, "Incident not found")
    return incident


@router.put("/{id}", response_model=schemas.IncidentResponse)
def update_incident(
    id: int,
    incident: schemas.IncidentUpdate,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    incident_query = db.query(models.Incident).filter(models.Incident.id == id)
    existing = incident_query.first()

    if not existing:
        raise HTTPException(404, "Incident not found")
    if user_id != existing.owner_id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not authorized to update this incident")

    update_data = incident.model_dump(exclude_unset=True)
    if update_data:
        incident_query.update(update_data, synchronize_session=False)
        log_activity(db, id, user_id, "updated", f"Updated: {', '.join(update_data.keys())}")
        db.commit()

    return incident_query.first()


@router.patch("/{id}/status", response_model=schemas.IncidentResponse)
def update_status(
    id: int,
    status_update: schemas.StatusUpdate,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    incident = db.query(models.Incident).filter(models.Incident.id == id).first()

    if not incident:
        raise HTTPException(404, "Incident not found")

    new_status = status_update.status
    now = datetime.now(timezone.utc)

    if new_status == "acknowledged":
        if incident.status == "resolved":
            raise HTTPException(400, "Cannot acknowledge a resolved incident")
        incident.status = "acknowledged"
        incident.acknowledged_at = now
        incident.acknowledged_by_id = user_id
        log_activity(db, id, user_id, "acknowledged", "Incident acknowledged")
        award_xp(db, user_id, 10)

    elif new_status == "resolved":
        incident.status = "resolved"
        incident.resolved_at = now
        incident.resolved_by_id = user_id
        log_activity(db, id, user_id, "resolved", "Incident resolved")
        xp_rewards = {"critical": 100, "high": 50, "medium": 25, "low": 10}
        award_xp(db, user_id, xp_rewards.get(incident.severity, 25))

    elif new_status == "triggered":
        if user_id != incident.owner_id:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Only owner can reopen incident")
        incident.status = "triggered"
        incident.acknowledged_at = None
        incident.acknowledged_by_id = None
        incident.resolved_at = None
        incident.resolved_by_id = None
        log_activity(db, id, user_id, "reopened", "Incident reopened")

    db.commit()
    db.refresh(incident)
    return incident


@router.post("/{id}/notes", status_code=status.HTTP_201_CREATED, response_model=schemas.NoteResponse)
def add_note(
    id: int,
    note: schemas.NoteCreate,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    incident = db.query(models.Incident).filter(models.Incident.id == id).first()
    if not incident:
        raise HTTPException(404, "Incident not found")

    new_note = models.IncidentNote(
        incident_id=id,
        user_id=user_id,
        content=note.content
    )
    db.add(new_note)

    log_activity(db, id, user_id, "note_added", f"Note added: {note.content[:50]}...")
    award_xp(db, user_id, 2)
    db.commit()
    db.refresh(new_note)

    return new_note


@router.get("/{id}/timeline", response_model=List[schemas.ActivityResponse])
def get_timeline(id: int, db: Session = Depends(get_db)):
    incident = db.query(models.Incident).filter(models.Incident.id == id).first()
    if not incident:
        raise HTTPException(404, "Incident not found")

    return incident.timeline


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_incident(
    id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    incident = db.query(models.Incident).filter(models.Incident.id == id).first()

    if not incident:
        raise HTTPException(404, "Incident not found")
    if user_id != incident.owner_id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Not authorized to delete this incident")

    db.delete(incident)
    db.commit()
    return None
