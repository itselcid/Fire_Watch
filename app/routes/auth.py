
from fastapi import FastAPI, status, HTTPException, Depends , APIRouter
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from .. import  security,schemas, models
from ..database import get_db

router = APIRouter(
    tags=["Authentication"]
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_current_user(token :str = Depends(oauth2_scheme)):
   credentials_exception = HTTPException(
      status_code=status.HTTP_401_UNAUTHORIZED,
      detail="your credenttials are incorrect",
      headers={"WWW-Authenticate": "Bearer"}
   )
   return security.verify_token(token,credentials_exception)




@router.post("/login")
def login(user_credentials: schemas.user_login, db : Session = Depends(get_db)):
   user = db.query(models.User).filter(models.User.email == user_credentials.email).first()

   if not user or not security.verify(user_credentials.password,user.password):
      raise HTTPException(status.HTTP_401_UNAUTHORIZED,"invalid credentials")
   
   access_token = security.create_access_token(data ={"user_id":user.id})
   return {"access_token":access_token,"token_type":"bearer"}
