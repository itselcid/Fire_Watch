
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta





SECRET_KEY="ef65d5ec799c0b9df0ffe57f695c8cafc28bf71d7cffcf47d1f0d1d917c461a4"
ALGO = "HS256"
TOKEN_TIME_IN_MINUTES = 30



pwd_context =  CryptContext(schemes=["bcrypt"],deprecated="auto")



def hash(password: str):
    return pwd_context.hash(password)


def verify(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data : dict):
   to_encode=data.copy()
   expire = datetime.utcnow() + timedelta(minutes=TOKEN_TIME_IN_MINUTES)
   to_encode.update({"exp":expire})

   token = jwt.encode(to_encode,SECRET_KEY,algorithm=ALGO)
   return token

def verify_token(token : str, credentials_exception):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=ALGO)
        user_id = payload.get("user_id")
        if user_id is None:
            raise credentials_exception
        return user_id
    except JWTError:
        raise credentials_exception
