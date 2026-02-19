from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import os, json
from datetime import datetime
from app.db.database import get_db
from app.models.models import MedicalReport, Patient, Doctor, Vitals
from app.schemas.schemas import ReportCreate, ReportOut, ReportVerify, TranslationRequest
from app.routers.auth import get_current_doctor
from app.utils.ai_engine import generate_ai_summary, translate_summary

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/generate", response_model=ReportOut, status_code=201)
def generate_report(
    data: ReportCreate,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    patient = db.query(Patient).filter(Patient.id == data.patient_id, Patient.doctor_id == current_doctor.id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    vitals = None
    if data.vitals_id:
        vitals = db.query(Vitals).filter(Vitals.id == data.vitals_id).first()

    bp = vitals.blood_pressure_systolic if vitals else 120
    sugar = vitals.blood_sugar if vitals else 100
    temp = vitals.temperature if vitals else 98.6
    pulse = vitals.pulse if vitals else 72

    ai_data = generate_ai_summary(
        patient_name=patient.name,
        age=patient.age,
        complaint=patient.primary_complaint or "",
        description=data.illness_description,
        bp=bp, sugar=sugar, temp=temp, pulse=pulse,
        history=data.medical_history or ""
    )

    report = MedicalReport(
        patient_id=patient.id,
        doctor_id=current_doctor.id,
        vitals_id=data.vitals_id,
        illness_description=data.illness_description,
        medical_history=data.medical_history,
        allergies=data.allergies,
        current_medications=data.current_medications,
        ai_summary=ai_data["ai_summary"],
        simple_summary=ai_data["simple_summary"],
        key_findings=ai_data["key_findings"],
        medicines=ai_data["medicines"],
        risk_level=ai_data["risk_level"],
        confidence_score=ai_data["confidence_score"],
        next_steps=ai_data["next_steps"],
        translated_summaries={}
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.post("/upload-report", status_code=200)
async def upload_report(
    patient_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    allowed = {".pdf", ".jpg", ".jpeg", ".png", ".doc", ".docx", ".txt"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail=f"File type {ext} not allowed")

    safe_name = f"patient_{patient_id}_{int(datetime.now().timestamp())}{ext}"
    path = os.path.join(UPLOAD_DIR, safe_name)
    content = await file.read()
    with open(path, "wb") as f:
        f.write(content)

    extracted_text = f"[File: {file.filename}]\nSize: {len(content)} bytes\nType: {ext}\n\nReport uploaded successfully. In full deployment, OCR would extract text from this {ext} file using Tesseract/AWS Textract."

    return {
        "filename": file.filename,
        "saved_as": safe_name,
        "size_kb": round(len(content)/1024, 1),
        "extracted_text": extracted_text,
        "message": "Report uploaded successfully"
    }


@router.post("/translate")
def translate_report(
    data: TranslationRequest,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    translated = translate_summary(
        text=data.text,
        lang=data.target_language,
        medicines=[],
        next_steps="Please follow up with your doctor as advised.",
        risk_level="Normal"
    )

    if data.report_id:
        report = db.query(MedicalReport).filter(MedicalReport.id == data.report_id).first()
        if report:
            summaries = dict(report.translated_summaries or {})
            summaries[data.target_language] = translated
            report.translated_summaries = summaries
            db.commit()

    return {"translated_text": translated, "language": data.target_language}


@router.post("/{report_id}/verify", response_model=ReportOut)
def verify_report(
    report_id: int,
    data: ReportVerify,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    report = db.query(MedicalReport).filter(
        MedicalReport.id == report_id,
        MedicalReport.doctor_id == current_doctor.id
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    report.is_verified = data.is_verified
    report.doctor_notes = data.doctor_notes
    report.verified_at = datetime.now()
    db.commit()
    db.refresh(report)
    return report


@router.get("/patient/{patient_id}", response_model=List[ReportOut])
def get_patient_reports(
    patient_id: int,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    return db.query(MedicalReport).filter(MedicalReport.patient_id == patient_id).order_by(MedicalReport.created_at.desc()).all()


@router.get("/{report_id}", response_model=ReportOut)
def get_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_doctor: Doctor = Depends(get_current_doctor)
):
    report = db.query(MedicalReport).filter(MedicalReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report