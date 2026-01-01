
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from fastapi import FastAPI, status, HTTPException, Depends , APIRouter
from .. import models, schemas,security 
from ..database import engine, Base, get_db
from . import auth

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)






@router.post("/",status_code = status.HTTP_201_CREATED,response_model=schemas.user_response)
def create_user(user: schemas.user_create, db: Session = Depends(get_db)):

    user.password = security.hash(user.password)

    new_user = models.User(**user.dict())
    db.add(new_user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Email already exists")
    db.refresh(new_user)
    return new_user



@router.get("/{id}", response_model=schemas.user_response)
def get_user(id:int , db:Session = Depends(get_db), user :int = Depends(auth.get_current_user)):
    user = db.query(models.User).filter(models.User.id == id).first()
    if not user:
        raise HTTPException(404,"the user is not found")
    
    return user;
