
from sqlalchemy import delete
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from typing import List
from fastapi import FastAPI, status, HTTPException, Depends , APIRouter
from . import auth
from .. import models, schemas,security
from ..database import engine, Base, get_db

router = APIRouter(
    prefix="/incidents",
    tags=["Incidents"]
)

@router.get("/",response_model=List[schemas.incident_response])
def get_incidents(db: Session = Depends(get_db)):
    # cursor.execute("""SELECT * FROM incidents """)
    # incidents = cursor.fetchall()
    # print(incidents)
    incidents = db.query(models.Incident).all()
    return  incidents



@router.post("/",status_code = status.HTTP_201_CREATED,response_model=schemas.incident_response)
def create_incident(incident : schemas.incident_create, db: Session = Depends(get_db), user_id:int = Depends(auth.get_current_user)):
    # cursor.execute(""" insert into  incidents (service_name,description,severity) 
    #                values(%s , %s, %s) Returning * """,
    #             (incident.service_name,incident.description,incident.severity))
    # new_incident=cursor.fetchone()
    # conn.commit()
    new_incident = models.Incident(**incident.dict())
    db.add(new_incident)
    db.commit()
    db.refresh(new_incident)
    return new_incident



@router.get("/{id}",response_model=schemas.incident_response)
def get(id: int,db : Session = Depends(get_db)):
    # cursor.execute(""" select * from incidents where id = %s """,(str(id),))
    # incident=cursor.fetchone()
    incident = db.query(models.Incident).filter(models.Incident.id == id).first()
    if not incident:
        raise HTTPException(404,"the incident doesnt exist")
    return incident




@router.delete("/{id}",status_code = status.HTTP_204_NO_CONTENT)
def delete_incident(id:int, db: Session = Depends(get_db)):
    # cursor.execute(""" delete from incidents where id = %s returning *""",(str(id),))
    # delete_incident = cursor.fetchone()
    # conn.commit()
    delete_incident= db.query(models.Incident).filter(models.Incident.id == id).first()
    if not delete_incident:
        raise HTTPException(404,"the incident doesnt exist")
    db.delete(delete_incident)
    db.commit()
    return None

@router.put("/{id}",response_model=schemas.incident_response)
def update(id:int ,incident: schemas.incident_update, db: Session = Depends(get_db)):
    # cursor.execute(""" update incidents set service_name = %s,description = %s,severity = %s where id = %s returning *""",
    #             (incident.service_name,incident.description,incident.severity,str(id)))
    # updated_incident=cursor.fetchone()
    # conn.commit()
    incident_query= db.query(models.Incident).filter(models.Incident.id == id)
    updated_incident = incident_query.first()
    if  updated_incident == None:
        raise HTTPException(404,"the incident you want to update doesnt exist ")
    incident_query.update(incident.dict(), synchronize_session=False)
    db.commit()

    return incident_query.first()
