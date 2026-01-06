
from sqlalchemy import TIMESTAMP, Column, ForeignKey, Integer, String, text, true
from .database import Base
from sqlalchemy.orm import relationship




class Incident(Base):
    __tablename__= "incidents"
    id = Column(Integer,primary_key=True ,nullable= False)
    service_name = Column(String, nullable=False )
    description = Column(String, nullable=False )
    severity = Column(String , nullable=False)
    created_at = Column(TIMESTAMP(timezone=true), server_default=text("now()"))    
    owner_id = Column(Integer,ForeignKey("users.id",ondelete="CASCADE"), nullable=False) 
    owner= relationship("User")
 

class User(Base):
    __tablename__= "users"
    id = Column(Integer,primary_key=True, nullable=False)
    username= Column(String,nullable=False)
    email = Column(String,nullable=False, unique=True)
    password = Column(String, nullable=False)
    created_at = Column(TIMESTAMP(timezone=true),server_default=text("now()"))


class Ack(Base):
    __tablename__="acknowledgments"
    user_id = Column(Integer,ForeignKey("users.id",ondelete="CASCADE"),primary_key=True,nullable=False)
    incident_id = Column(Integer,ForeignKey("incidents.id",ondelete="CASCADE"),primary_key=True,nullable=False)
