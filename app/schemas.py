from datetime import datetime
from pydantic import BaseModel, EmailStr
from sqlalchemy import true
from typing import Literal


class incident_base(BaseModel):
    service_name: str
    description: str
    severity: str

class incident_create(incident_base):
    pass

class user_response(BaseModel):
    username : str
    email : EmailStr

class incident_response(incident_base):
    id: int
    owner_id : int | None
    created_at: datetime
    owner: user_response
    
    class Config:
        orm_mode = true

class incident_out(BaseModel):
    Incident: incident_response
    Acknowledgments: int 

    class Config:
        orm_mode = True

class incident_update(BaseModel):
    service_name: str | None
    description: str | None
    severity: str | None

class user_create(BaseModel):
    username : str
    email : EmailStr
    password : str



class user_login(BaseModel):
    email : EmailStr 
    password : str

class ack(BaseModel):
    incident_id:int
    dir:Literal[0,1]