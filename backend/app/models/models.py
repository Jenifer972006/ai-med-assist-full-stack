from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.database import Base


class Doctor(Base):
    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    hospital = Column(String(200), nullable=False)
    specialization = Column(String(100), nullable=False)
    license_number = Column(String(50))
    phone = Column(String(20))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    patients = relationship("Patient", back_populates="doctor")
    reports = relationship("MedicalReport", back_populates="doctor")


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)
    name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    gender = Column(String(20))
    contact = Column(String(20))
    address = Column(Text)
    language = Column(String(10), default="en")
    blood_group = Column(String(10))
    can_speak = Column(Boolean, default=True)
    can_hear = Column(Boolean, default=True)
    primary_complaint = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    doctor = relationship("Doctor", back_populates="patients")
    vitals = relationship("Vitals", back_populates="patient", cascade="all, delete")
    reports = relationship("MedicalReport", back_populates="patient", cascade="all, delete")
    messages = relationship("ChatMessage", back_populates="patient", cascade="all, delete")


class Vitals(Base):
    __tablename__ = "vitals"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    blood_pressure_systolic = Column(Float)
    blood_pressure_diastolic = Column(Float, default=80)
    blood_sugar = Column(Float)
    temperature = Column(Float)
    pulse = Column(Integer)
    weight = Column(Float)
    height = Column(Float)
    oxygen_saturation = Column(Float)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now())

    patient = relationship("Patient", back_populates="vitals")

    @property
    def bmi(self):
        if self.weight and self.height:
            h_m = self.height / 100
            return round(self.weight / (h_m * h_m), 1)
        return None

    @property
    def risk_level(self):
        high = (
            (self.blood_pressure_systolic and self.blood_pressure_systolic > 160) or
            (self.blood_sugar and self.blood_sugar > 250) or
            (self.temperature and self.temperature > 103) or
            (self.pulse and self.pulse > 120)
        )
        moderate = (
            (self.blood_pressure_systolic and self.blood_pressure_systolic > 130) or
            (self.blood_sugar and self.blood_sugar > 150) or
            (self.temperature and self.temperature > 100.4)
        )
        return "High" if high else "Moderate" if moderate else "Normal"


class MedicalReport(Base):
    __tablename__ = "medical_reports"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False)
    vitals_id = Column(Integer, ForeignKey("vitals.id"))
    illness_description = Column(Text)
    medical_history = Column(Text)
    allergies = Column(Text)
    current_medications = Column(Text)
    ai_summary = Column(Text)
    simple_summary = Column(Text)
    key_findings = Column(JSON)        # list of {label, value, status}
    medicines = Column(JSON)           # list of {name, dosage, frequency, duration, notes}
    risk_level = Column(String(20))
    confidence_score = Column(Float)
    next_steps = Column(Text)
    doctor_notes = Column(Text)
    is_verified = Column(Boolean, default=False)
    verified_at = Column(DateTime(timezone=True))
    report_file_path = Column(String(500))
    translated_summaries = Column(JSON, default={})   # {lang_code: translated_text}
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    patient = relationship("Patient", back_populates="reports")
    doctor = relationship("Doctor", back_populates="reports")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    sender = Column(String(20))   # "doctor" | "patient"
    message_type = Column(String(20), default="text")  # text | sign | voice
    content = Column(Text)
    sign_translation = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    patient = relationship("Patient", back_populates="messages")