from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models.models import Vitals, Doctor
from app.schemas.schemas import VitalsCreate, VitalsOut
from app.routers.auth import get_current_doctor

router = APIRouter()


@router.post("/", response_model=VitalsOut, status_code=201)
def record_vitals(
    data: VitalsCreate,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    vitals = Vitals(**data.dict())
    db.add(vitals)
    db.commit()
    db.refresh(vitals)
    return vitals


@router.get("/patient/{patient_id}", response_model=List[VitalsOut])
def get_patient_vitals(
    patient_id: int,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    return db.query(Vitals).filter(Vitals.patient_id == patient_id).order_by(Vitals.recorded_at.desc()).all()


@router.get("/{vitals_id}", response_model=VitalsOut)
def get_vitals(
    vitals_id: int,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    v = db.query(Vitals).filter(Vitals.id == vitals_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Vitals not found")
    return v