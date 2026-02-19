@echo off
echo ====================================
echo  MediCare Bridge - Starting Servers
echo ====================================

echo.
echo [1/2] Starting Backend (FastAPI)...
start cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload --port 8000"

echo Waiting 3 seconds...
timeout /t 3 /nobreak > NUL

echo.
echo [2/2] Starting Frontend (React)...
start cmd /k "cd frontend && npm run dev"

echo.
echo ====================================
echo  Both servers starting!
echo  Backend:  http://localhost:8000
echo  Frontend: http://localhost:3000
echo  API Docs: http://localhost:8000/docs
echo ====================================
timeout /t 3 /nobreak > NUL
start http://localhost:3000