from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models.models import Doctor
from app.schemas.schemas import DoctorSignup, DoctorLogin, Token, DoctorOut
from app.utils.auth_utils import hash_password, verify_password, create_access_token, verify_token

router = APIRouter()
security = HTTPBearer()


def get_current_doctor(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):
    token = credentials.credentials
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    doctor = db.query(Doctor).filter(Doctor.id == payload.get("doctor_id")).first()
    if not doctor:
        raise HTTPException(status_code=401, detail="Doctor not found")
    return doctor


@router.post("/signup", response_model=DoctorOut, status_code=201)
def signup(data: DoctorSignup, db: Session = Depends(get_db)):
    existing = db.query(Doctor).filter(Doctor.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    doctor = Doctor(
        name=data.name,
        email=data.email,
        hashed_password=hash_password(data.password),
        hospital=data.hospital,
        specialization=data.specialization,
        license_number=data.license_number,
        phone=data.phone,
    )
    db.add(doctor)
    db.commit()
    db.refresh(doctor)
    return doctor


@router.post("/login", response_model=Token)
def login(data: DoctorLogin, db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.email == data.email).first()
    if not doctor or not verify_password(data.password, doctor.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"doctor_id": doctor.id, "email": doctor.email})
    return {"access_token": token, "token_type": "bearer", "doctor": doctor}


@router.get("/me", response_model=DoctorOut)
def get_me(current_doctor: Doctor = Depends(get_current_doctor)):
    return current_doctor