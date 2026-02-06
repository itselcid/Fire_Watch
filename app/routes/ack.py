from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from fastapi import Depends, HTTPException, status, APIRouter
from . import auth
from .. import schemas, models
from ..database import get_db

router = APIRouter(
    prefix="/ack",
    tags=["Acknowledgments"],
)


@router.post("/", status_code=status.HTTP_201_CREATED)
def acknowledgments(
    ack: schemas.AckRequest,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    ack_query = db.query(models.Ack).filter(
        models.Ack.incident_id == ack.incident_id,
        models.Ack.user_id == user_id
    )
    incident = db.query(models.Incident).filter(models.Incident.id == ack.incident_id).first()

    if not incident:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Incident not found")

    ack_found = ack_query.first()

    if ack.dir == 1:
        if ack_found:
            raise HTTPException(status.HTTP_409_CONFLICT, "Already acknowledged")

        new_ack = models.Ack(incident_id=ack.incident_id, user_id=user_id)
        db.add(new_ack)
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            raise HTTPException(status.HTTP_409_CONFLICT, "Could not create acknowledgment")

        return {"message": "Acknowledged"}
    else:
        if not ack_found:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Acknowledgment not found")

        ack_query.delete(synchronize_session=False)
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            raise HTTPException(status.HTTP_409_CONFLICT, "Could not delete acknowledgment")

        return {"message": "Acknowledgment removed"}
