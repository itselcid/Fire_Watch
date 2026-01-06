from psycopg2 import IntegrityError
from sqlalchemy.orm import Session
from fastapi import Depends, HTTPException, status, APIRouter

from app.routes import incident

from . import auth
from .. import schemas
from app import database, models

router = APIRouter(
    prefix="/ack",
    tags=["acknowlegments"],
)


@router.post("/", status_code=status.HTTP_201_CREATED)
def acknowledgments(
    ack: schemas.ack,
    db: Session = Depends(database.get_db),
    user_id: int = Depends(auth.get_current_user),
):
    ack_query = db.query(models.Ack).filter(
        models.Ack.incident_id == ack.incident_id, models.Ack.user_id == user_id

    )
    incident = db.query(models.Incident).filter(models.Incident.id == ack.incident_id).first()

    if not incident:
        raise HTTPException(status.HTTP_404_NOT_FOUND,"the incidents doesnt exist")
    ack_found = ack_query.first()
    if ack.dir == 1:
        if ack_found:
            raise HTTPException(
                status.HTTP_409_CONFLICT, "you have a already acknowleged it "
            )
        new_ack = models.Ack(incident_id=ack.incident_id, user_id=user_id)
        db.add(new_ack)
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="could not create acknowledgment (constraint violation)",
            )

        return {"message": "its being acknowleged"}

    else:
        if not ack_found:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "the acknowledgment doesnt excist")
        ack_query.delete(synchronize_session=False)
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="could not delete acknowledgment (constraint violation)",
            )
        return {"message": "the ack is bein deleted"}
