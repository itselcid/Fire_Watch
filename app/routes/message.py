from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from fastapi import status, HTTPException, Depends, APIRouter
from typing import List
from .. import models, schemas
from ..database import get_db
from . import auth

router = APIRouter(
    prefix="/messages",
    tags=["Messages"]
)


def get_company_domain(email: str) -> str:
    return email.split("@")[1] if "@" in email else ""


def verify_same_company(db: Session, user1_id: int, user2_id: int) -> bool:
    user1 = db.query(models.User).filter(models.User.id == user1_id).first()
    user2 = db.query(models.User).filter(models.User.id == user2_id).first()
    if not user1 or not user2:
        return False
    return get_company_domain(user1.email) == get_company_domain(user2.email)


@router.post("/", status_code=status.HTTP_201_CREATED, response_model=schemas.MessageResponse)
def send_message(
    message: schemas.MessageCreate,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user)
):
    if not verify_same_company(db, user_id, message.receiver_id):
        raise HTTPException(403, "Can only message users from your company")

    if user_id == message.receiver_id:
        raise HTTPException(400, "Cannot send message to yourself")

    new_message = models.Message(
        sender_id=user_id,
        receiver_id=message.receiver_id,
        content=message.content
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    return new_message


@router.get("/conversations", response_model=List[schemas.ConversationPreview])
def get_conversations(
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user)
):
    messages = db.query(models.Message).filter(
        or_(
            models.Message.sender_id == user_id,
            models.Message.receiver_id == user_id
        )
    ).all()

    conversations_dict = {}
    for msg in messages:
        other_id = msg.receiver_id if msg.sender_id == user_id else msg.sender_id
        if other_id not in conversations_dict:
            conversations_dict[other_id] = {
                "last_message": msg,
                "unread": 0
            }
        else:
            if msg.created_at > conversations_dict[other_id]["last_message"].created_at:
                conversations_dict[other_id]["last_message"] = msg

        if msg.sender_id == other_id and msg.receiver_id == user_id and not msg.is_read:
            conversations_dict[other_id]["unread"] += 1

    conversations = []
    for other_id, data in conversations_dict.items():
        other_user = db.query(models.User).filter(models.User.id == other_id).first()
        if not other_user:
            continue

        conversations.append({
            "user": other_user,
            "last_message": data["last_message"].content,
            "last_message_time": data["last_message"].created_at,
            "unread_count": data["unread"]
        })

    conversations.sort(key=lambda x: x["last_message_time"], reverse=True)
    return conversations


@router.get("/{other_user_id}", response_model=List[schemas.MessageResponse])
def get_conversation(
    other_user_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user)
):
    if not verify_same_company(db, user_id, other_user_id):
        raise HTTPException(403, "Can only view messages from your company")

    messages = db.query(models.Message).filter(
        or_(
            and_(models.Message.sender_id == user_id, models.Message.receiver_id == other_user_id),
            and_(models.Message.sender_id == other_user_id, models.Message.receiver_id == user_id)
        )
    ).order_by(models.Message.created_at).all()

    db.query(models.Message).filter(
        models.Message.sender_id == other_user_id,
        models.Message.receiver_id == user_id,
        models.Message.is_read == False
    ).update({"is_read": True})
    db.commit()

    return messages


@router.get("/unread/count")
def get_unread_count(
    db: Session = Depends(get_db),
    user_id: int = Depends(auth.get_current_user)
):
    count = db.query(models.Message).filter(
        models.Message.receiver_id == user_id,
        models.Message.is_read == False
    ).count()
    return {"unread_count": count}
