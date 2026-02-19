from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime


# ─── AUTH ──────────────────────────────────────────────────
class DoctorSignup(BaseModel):
    name: str
    email: EmailStr
    password: str
    hospital: str
    specialization: str
    license_number: Optional[str] = None
    phone: Optional[str] = None

class DoctorLogin(BaseModel):
    email: EmailStr
    password: str

class DoctorOut(BaseModel):
    id: int
    name: str
    email: str
    hospital: str
    specialization: str
    phone: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    doctor: DoctorOut


# ─── PATIENT ───────────────────────────────────────────────
class PatientCreate(BaseModel):
    name: str
    age: int
    gender: str = "Male"
    contact: Optional[str] = None
    address: Optional[str] = None
    language: str = "en"
    blood_group: Optional[str] = None
    can_speak: bool = True
    can_hear: bool = True
    primary_complaint: str

class PatientUpdate(BaseModel):
    name: Optional[str]
    age: Optional[int]
    gender: Optional[str]
    contact: Optional[str]
    language: Optional[str]
    can_speak: Optional[bool]
    can_hear: Optional[bool]
    primary_complaint: Optional[str]

class PatientOut(BaseModel):
    id: int
    name: str
    age: int
    gender: str
    contact: Optional[str]
    language: str
    can_speak: bool
    can_hear: bool
    primary_complaint: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True


# ─── VITALS ────────────────────────────────────────────────
class VitalsCreate(BaseModel):
    patient_id: int
    blood_pressure_systolic: float = 120
    blood_pressure_diastolic: float = 80
    blood_sugar: float = 100
    temperature: float = 98.6
    pulse: int = 72
    weight: Optional[float] = None
    height: Optional[float] = None
    oxygen_saturation: Optional[float] = None

class VitalsOut(BaseModel):
    id: int
    patient_id: int
    blood_pressure_systolic: Optional[float]
    blood_pressure_diastolic: Optional[float]
    blood_sugar: Optional[float]
    temperature: Optional[float]
    pulse: Optional[int]
    weight: Optional[float]
    height: Optional[float]
    oxygen_saturation: Optional[float]
    recorded_at: datetime
    class Config:
        from_attributes = True


# ─── REPORT ────────────────────────────────────────────────
class ReportCreate(BaseModel):
    patient_id: int
    vitals_id: Optional[int] = None
    illness_description: str
    medical_history: Optional[str] = None
    allergies: Optional[str] = None
    current_medications: Optional[str] = None

class ReportVerify(BaseModel):
    doctor_notes: Optional[str] = None
    is_verified: bool = True

class ReportOut(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    illness_description: Optional[str]
    ai_summary: Optional[str]
    simple_summary: Optional[str]
    key_findings: Optional[List[Dict]]
    medicines: Optional[List[Dict]]
    risk_level: Optional[str]
    confidence_score: Optional[float]
    next_steps: Optional[str]
    doctor_notes: Optional[str]
    is_verified: bool
    translated_summaries: Optional[Dict]
    created_at: datetime
    class Config:
        from_attributes = True


# ─── CHAT ──────────────────────────────────────────────────
class MessageCreate(BaseModel):
    patient_id: int
    sender: str   # "doctor" | "patient"
    content: str
    message_type: str = "text"  # text | sign | voice

class MessageOut(BaseModel):
    id: int
    patient_id: int
    sender: str
    message_type: str
    content: str
    sign_translation: Optional[str]
    created_at: datetime
    class Config:
        from_attributes = True


# ─── TRANSLATION ───────────────────────────────────────────
class TranslationRequest(BaseModel):
    text: str
    target_language: str
    report_id: Optional[int] = None