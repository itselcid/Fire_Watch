
import email
from sqlalchemy import TIMESTAMP, Column, Integer, String, text, true
from .database import Base




class Incident(Base):
    __tablename__= "incidents"
    id = Column(Integer,primary_key=True ,nullable= False)
    service_name = Column(String, nullable=False )
    description = Column(String, nullable=False )
    severity = Column(String , nullable=False)
    created_at = Column(TIMESTAMP(timezone=true), server_default=text("now()"))
 

class User(Base):
    __tablename__= "users"
    id = Column(Integer,primary_key=True, nullable=False)
    username= Column(String,nullable=False)
    email = Column(String,nullable=False, unique=True)
    password = Column(String, nullable=False)
    created_at = Column(TIMESTAMP(timezone=true),server_default=text("now()"))

