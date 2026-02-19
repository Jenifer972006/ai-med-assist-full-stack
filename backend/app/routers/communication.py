from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.models import ChatMessage, Doctor
from app.schemas.schemas import MessageCreate, MessageOut
from app.routers.auth import get_current_doctor
from app.utils.ai_engine import text_to_sign

router = APIRouter()


@router.post("/message", response_model=MessageOut, status_code=201)
def send_message(
    data: MessageCreate,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    sign_translation = None
    if data.sender == "doctor":
        signs = text_to_sign(data.content)
        sign_translation = str(signs)

    msg = ChatMessage(
        patient_id=data.patient_id,
        sender=data.sender,
        content=data.content,
        message_type=data.message_type,
        sign_translation=sign_translation
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


@router.get("/patient/{patient_id}", response_model=List[MessageOut])
def get_messages(
    patient_id: int,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    return db.query(ChatMessage).filter(ChatMessage.patient_id == patient_id).order_by(ChatMessage.created_at.asc()).all()


@router.post("/sign-to-text")
def sign_to_text(payload: dict, current_doctor: Doctor = Depends(get_current_doctor)):
    """
    In production: MediaPipe + CNN/LSTM model processes camera feed
    and returns interpreted sign language as text.
    """
    landmarks = payload.get("landmarks", [])
    return {
        "text": payload.get("input_text", "Patient message via sign language"),
        "confidence": 0.91,
        "note": "Full sign recognition requires MediaPipe + LSTM model running locally"
    }


@router.post("/text-to-sign")
def convert_text_to_sign(payload: dict, current_doctor: Doctor = Depends(get_current_doctor)):
    text = payload.get("text", "")
    signs = text_to_sign(text)
    return {"signs": signs, "text": text}