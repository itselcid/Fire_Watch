from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List
from fastapi import status, HTTPException, Depends, APIRouter
from . import auth
from .. import models, schemas
from ..database import get_db

router = APIRouter(
    prefix="/services",
    tags=["Services"],
)


@router.get("/", response_model=List[schemas.ServiceResponse])
def get_services(db: Session = Depends(get_db)):
    return db.query(models.Service).order_by(models.Service.name).all()


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.ServiceResponse)
def create_service(
    service: schemas.ServiceCreate,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    new_service = models.Service(**service.model_dump())
    db.add(new_service)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "Service with this name already exists")
    db.refresh(new_service)
    return new_service


@router.get("/{id}", response_model=schemas.ServiceResponse)
def get_service(id: int, db: Session = Depends(get_db)):
    service = db.query(models.Service).filter(models.Service.id == id).first()
    if not service:
        raise HTTPException(404, "Service not found")
    return service


@router.patch("/{id}/status")
def update_service_status(
    id: int,
    status_update: dict,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    service = db.query(models.Service).filter(models.Service.id == id).first()
    if not service:
        raise HTTPException(404, "Service not found")

    new_status = status_update.get("status")
    if new_status not in ["operational", "degraded", "outage"]:
        raise HTTPException(400, "Invalid status. Use: operational, degraded, or outage")

    service.status = new_status
    db.commit()
    return {"message": f"Service status updated to {new_status}"}


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_service(
    id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user),
):
    service = db.query(models.Service).filter(models.Service.id == id).first()
    if not service:
        raise HTTPException(404, "Service not found")

    db.delete(service)
    db.commit()
    return None
