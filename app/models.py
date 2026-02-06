from sqlalchemy import TIMESTAMP, Boolean, Column, ForeignKey, Integer, String, text
from sqlalchemy.sql import expression
from .database import Base
from sqlalchemy.orm import relationship
import enum


class IncidentStatus(str, enum.Enum):
    TRIGGERED = "triggered"
    ACKNOWLEDGED = "acknowledged"
    RESOLVED = "resolved"


class Priority(str, enum.Enum):
    P1 = "P1"
    P2 = "P2"
    P3 = "P3"
    P4 = "P4"
    P5 = "P5"


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, nullable=False)
    username = Column(String, nullable=False)
    email = Column(String, nullable=False, unique=True)
    password = Column(String, nullable=False)
    role = Column(String, server_default="engineer")
    is_on_call = Column(Boolean, server_default=expression.false())
    phone = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)
    xp = Column(Integer, server_default="0")
    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"))

    sent_messages = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender")
    received_messages = relationship("Message", foreign_keys="Message.receiver_id", back_populates="receiver")

    @property
    def company_domain(self):
        return self.email.split("@")[1] if "@" in self.email else None


class Message(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True, nullable=False)
    sender_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    content = Column(String, nullable=False)
    is_read = Column(Boolean, server_default=expression.false())
    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"))

    sender = relationship("User", foreign_keys=[sender_id], back_populates="sent_messages")
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="received_messages")


class Service(Base):
    __tablename__ = "services"
    id = Column(Integer, primary_key=True, nullable=False)
    name = Column(String, nullable=False, unique=True)
    description = Column(String, nullable=True)
    status = Column(String, server_default="operational")
    escalation_timeout_minutes = Column(Integer, server_default="30")
    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"))

    incidents = relationship("Incident", back_populates="service")


class Incident(Base):
    __tablename__ = "incidents"
    id = Column(Integer, primary_key=True, nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=False)
    status = Column(String, server_default="triggered")
    severity = Column(String, nullable=False)
    priority = Column(String, server_default="P3")

    service_id = Column(Integer, ForeignKey("services.id", ondelete="SET NULL"), nullable=True)
    service_name = Column(String, nullable=False)

    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"))
    acknowledged_at = Column(TIMESTAMP(timezone=True), nullable=True)
    resolved_at = Column(TIMESTAMP(timezone=True), nullable=True)

    owner_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    acknowledged_by_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    resolved_by_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    owner = relationship("User", foreign_keys=[owner_id])
    acknowledged_by = relationship("User", foreign_keys=[acknowledged_by_id])
    resolved_by = relationship("User", foreign_keys=[resolved_by_id])
    service = relationship("Service", back_populates="incidents")

    notes = relationship("IncidentNote", back_populates="incident", order_by="IncidentNote.created_at")
    timeline = relationship("IncidentActivity", back_populates="incident", order_by="IncidentActivity.created_at")


class IncidentNote(Base):
    __tablename__ = "incident_notes"
    id = Column(Integer, primary_key=True, nullable=False)
    incident_id = Column(Integer, ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    content = Column(String, nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"))

    incident = relationship("Incident", back_populates="notes")
    user = relationship("User")


class IncidentActivity(Base):
    __tablename__ = "incident_activities"
    id = Column(Integer, primary_key=True, nullable=False)
    incident_id = Column(Integer, ForeignKey("incidents.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    action = Column(String, nullable=False)
    details = Column(String, nullable=True)
    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"))

    incident = relationship("Incident", back_populates="timeline")
    user = relationship("User")


class Ack(Base):
    __tablename__ = "acknowledgments"
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True, nullable=False)
    incident_id = Column(Integer, ForeignKey("incidents.id", ondelete="CASCADE"), primary_key=True, nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=text("now()"))

    user = relationship("User")
    incident = relationship("Incident")
