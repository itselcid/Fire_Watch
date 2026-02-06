from datetime import datetime
from pydantic import BaseModel, EmailStr
from typing import Literal, Optional, List


class UserBase(BaseModel):
    username: str
    email: EmailStr


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: int
    role: str
    is_on_call: bool
    xp: int = 0
    avatar_url: Optional[str] = None

    class Config:
        from_attributes = True


class UserBrief(BaseModel):
    id: int
    username: str
    email: EmailStr
    is_on_call: bool = False
    xp: int = 0

    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class MessageCreate(BaseModel):
    receiver_id: int
    content: str


class MessageResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    content: str
    is_read: bool
    created_at: datetime
    sender: UserBrief
    receiver: UserBrief

    class Config:
        from_attributes = True


class ConversationPreview(BaseModel):
    user: UserBrief
    last_message: str
    last_message_time: datetime
    unread_count: int


class ServiceBase(BaseModel):
    name: str
    description: Optional[str] = None
    escalation_timeout_minutes: int = 30


class ServiceCreate(ServiceBase):
    pass


class ServiceResponse(ServiceBase):
    id: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class NoteCreate(BaseModel):
    content: str


class NoteResponse(BaseModel):
    id: int
    content: str
    created_at: datetime
    user: UserBrief

    class Config:
        from_attributes = True


class ActivityResponse(BaseModel):
    id: int
    action: str
    details: Optional[str]
    created_at: datetime
    user: Optional[UserBrief]

    class Config:
        from_attributes = True


class IncidentBase(BaseModel):
    title: str
    description: str
    severity: Literal["critical", "high", "medium", "low"]
    priority: Literal["P1", "P2", "P3", "P4", "P5"] = "P3"
    service_name: str


class IncidentCreate(IncidentBase):
    service_id: Optional[int] = None


class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[Literal["critical", "high", "medium", "low"]] = None
    priority: Optional[Literal["P1", "P2", "P3", "P4", "P5"]] = None


class IncidentResponse(IncidentBase):
    id: int
    status: str
    owner_id: int
    owner: UserBrief
    created_at: datetime
    acknowledged_at: Optional[datetime]
    resolved_at: Optional[datetime]
    acknowledged_by: Optional[UserBrief]
    resolved_by: Optional[UserBrief]

    class Config:
        from_attributes = True


class IncidentDetail(IncidentResponse):
    notes: List[NoteResponse] = []
    timeline: List[ActivityResponse] = []

    class Config:
        from_attributes = True


class IncidentListItem(BaseModel):
    Incident: IncidentResponse
    Acknowledgments: int

    class Config:
        from_attributes = True


class AckRequest(BaseModel):
    incident_id: int
    dir: Literal[0, 1]


class IncidentMetrics(BaseModel):
    total_incidents: int
    open_incidents: int
    triggered: int
    acknowledged: int
    resolved: int
    critical_open: int
    high_open: int


class LeaderboardEntry(BaseModel):
    id: int
    username: str
    xp: int
    rank: int
    is_on_call: bool = False

    class Config:
        from_attributes = True


class StatusUpdate(BaseModel):
    status: Literal["triggered", "acknowledged", "resolved"]
