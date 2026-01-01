from datetime import datetime
from pydantic import BaseModel, EmailStr
from sqlalchemy import true

class incident_base(BaseModel):
    service_name: str
    description: str
    severity: str

class incident_create(incident_base):
    pass

class incident_response(incident_base):
    id: int
    created_at: datetime
    
    class Config:
        orm_mode = true

class incident_update(BaseModel):
    service_name: str | None
    description: str | None
    severity: str | None

class user_create(BaseModel):
    username : str
    email : EmailStr
    password : str

class user_response(BaseModel):
    username : str
    email : EmailStr

class user_login(BaseModel):
    email : EmailStr
    password : str