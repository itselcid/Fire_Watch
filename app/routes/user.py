from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy import or_
from fastapi import status, HTTPException, Depends, APIRouter, Query
from typing import List, Optional
from .. import models, schemas, security
from ..database import get_db
from . import auth

router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


def get_company_domain(email: str) -> str:
    return email.split("@")[1] if "@" in email else ""


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.UserResponse)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    user.password = security.hash(user.password)

    new_user = models.User(
        username=user.username,
        email=user.email,
        password=user.password
    )
    db.add(new_user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Email already exists")
    db.refresh(new_user)
    return new_user


@router.get("/me", response_model=schemas.UserResponse)
def get_current_user_profile(
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
    return user


@router.get("/team", response_model=List[schemas.UserBrief])
def get_team_members(
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user)
):
    current_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not current_user:
        raise HTTPException(404, "User not found")

    domain = get_company_domain(current_user.email)

    query = db.query(models.User).filter(
        models.User.email.ilike(f"%@{domain}"),
        models.User.id != user_id
    )

    if search:
        query = query.filter(
            or_(
                models.User.username.ilike(f"%{search}%"),
                models.User.email.ilike(f"%{search}%")
            )
        )

    return query.order_by(models.User.username).all()


@router.get("/on-call", response_model=List[schemas.UserBrief])
def get_on_call_users(
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user)
):
    current_user = db.query(models.User).filter(models.User.id == user_id).first()
    if not current_user:
        raise HTTPException(404, "User not found")

    domain = get_company_domain(current_user.email)

    return db.query(models.User).filter(
        models.User.email.ilike(f"%@{domain}"),
        models.User.is_on_call == True
    ).all()


@router.patch("/me/on-call")
def toggle_on_call(
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")

    user.is_on_call = not user.is_on_call
    db.commit()
    return {"is_on_call": user.is_on_call}


@router.get("/{id}", response_model=schemas.UserResponse)
def get_user(
    id: int,
    db: Session = Depends(get_db),
    current_user_id: int = Depends(auth.get_current_user)
):
    current_user = db.query(models.User).filter(models.User.id == current_user_id).first()
    target_user = db.query(models.User).filter(models.User.id == id).first()

    if not target_user:
        raise HTTPException(404, "User not found")

    if get_company_domain(current_user.email) != get_company_domain(target_user.email):
        raise HTTPException(403, "Cannot view users from other companies")

    return target_user
