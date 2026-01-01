

from typing import List
from fastapi import FastAPI, status, HTTPException, Depends

from app.routes import incident

from .database import engine
from . import models
from .routes import incident, user, auth 



app = FastAPI()


models.Base.metadata.create_all(bind=engine)







@app.get("/")
def root():
    return {"message":"hello world"}





app.include_router(incident.router)
app.include_router(user.router)
app.include_router(auth.router)
    
