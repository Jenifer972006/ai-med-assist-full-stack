"""
MediCare Bridge – FastAPI Backend
Run: uvicorn main:app --reload --port 8000
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.db.database import engine, Base
from app.routers import auth, patients, reports, communication, vitals

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MediCare Bridge API",
    description="AI-Powered Multilingual Medical Assistant",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(patients.router, prefix="/api/patients", tags=["Patients"])
app.include_router(reports.router, prefix="/api/reports", tags=["Reports"])
app.include_router(communication.router, prefix="/api/communication", tags=["Communication"])
app.include_router(vitals.router, prefix="/api/vitals", tags=["Vitals"])

@app.get("/")
def root():
    return {"message": "MediCare Bridge API Running", "status": "ok"}

@app.get("/health")
def health():
    return {"status": "healthy"}