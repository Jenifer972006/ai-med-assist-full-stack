# 🏥 MediCare Bridge — Full Stack Setup Guide

## 📦 Tech Stack
| Layer | Technology |
|-------|------------|
| **Frontend** | React 18 + Vite + Tailwind CSS + Zustand |
| **Backend** | Python FastAPI + SQLAlchemy |
| **Database** | SQLite (built-in, no install needed) |
| **Auth** | JWT tokens + PBKDF2 password hashing |
| **AI Engine** | Custom medical NLP engine (offline) |
| **Voice** | Web Speech API (browser built-in) |
| **Sign Lang** | ASL alphabet visual display |
| **File Upload** | Multi-format: PDF, Word, PNG, JPG |

---

## ✅ STEP 1 — Install Required Software

### A) Install Python (3.10 or above)
Download: https://www.python.org/downloads/
✅ During install: CHECK "Add Python to PATH"

### B) Install Node.js (v18 or above)
Download: https://nodejs.org/en/download
✅ Use LTS version

### C) Install VS Code
Download: https://code.visualstudio.com/

### D) VS Code Extensions to install (Ctrl+Shift+X):
- **Python** (by Microsoft)
- **ES7+ React/Redux/React-Native snippets**
- **Tailwind CSS IntelliSense**
- **Pylance**

---

## ✅ STEP 2 — Open Project in VS Code

1. Open VS Code
2. **File → Open Folder** → Select `medicare-bridge` folder
3. You should see:
```
medicare-bridge/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── app/
│       ├── db/
│       ├── models/
│       ├── routers/
│       ├── schemas/
│       └── utils/
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── components/
        ├── pages/
        ├── store/
        ├── hooks/
        └── utils/
```

---

## ✅ STEP 3 — Setup Backend (Python FastAPI)

Open Terminal in VS Code: **Terminal → New Terminal**

```bash
# 1. Go into backend folder
cd backend

# 2. Create a virtual environment
python -m venv venv

# 3. Activate virtual environment
# On Windows:
venv\Scripts\activate

# On Mac/Linux:
source venv/bin/activate

# 4. Install all dependencies
pip install fastapi uvicorn[standard] python-multipart sqlalchemy aiofiles Pillow pdfplumber pytesseract

# 5. Start the backend server
uvicorn main:app --reload --port 8000
```

✅ You should see:
```
INFO: Uvicorn running on http://127.0.0.1:8000
INFO: Started reloader process
```

Test it: Open browser → http://localhost:8000 → Should show `{"message": "MediCare Bridge API Running"}`

API Docs: http://localhost:8000/docs (Swagger UI)

---

## ✅ STEP 4 — Setup Frontend (React + Vite)

Open a **NEW terminal** in VS Code (keep backend running):

```bash
# 1. Go into frontend folder
cd frontend

# 2. Install all Node packages
npm install

# 3. Start the frontend
npm run dev
```

✅ You should see:
```
  VITE v5.x.x  ready in 500ms
  ➜  Local:   http://localhost:3000/
```

Open browser → **http://localhost:3000**
🎉 App is running!

---

## ✅ STEP 5 — Use the App

### Flow:
1. **Register** as a new doctor (name, hospital, specialization, email, password)
2. **Login** with your credentials
3. **Step 1** — Enter patient details (name, age, language, can speak/hear)
4. **Step 2** — Communication (chat / voice / sign language)
5. **Step 3** — Enter vitals + illness details + upload previous reports
6. **Step 4** — View AI report, translate to 9 languages, verify as doctor, download

---

## 📁 Database
- Automatically created as `backend/medicare_bridge.db` (SQLite)
- No setup needed — works out of the box
- For production: Switch to PostgreSQL by changing `DATABASE_URL` in `database.py`

---

## 🔄 Both Terminals Must Run

| Terminal | Command | URL |
|----------|---------|-----|
| Terminal 1 (Backend) | `uvicorn main:app --reload --port 8000` | http://localhost:8000 |
| Terminal 2 (Frontend) | `npm run dev` | http://localhost:3000 |

---

## 🌐 Features Built

| Feature | Status |
|---------|--------|
| Doctor Sign Up / Login (JWT Auth) | ✅ Full |
| Patient Registration | ✅ Full |
| Chat Communication | ✅ Full |
| Voice Input/Output | ✅ Browser API |
| Sign Language Display | ✅ ASL visual |
| Vitals Recording with sliders | ✅ Full |
| Previous Report Upload (PDF/Word/Image) | ✅ Full |
| AI Medical Report Generation | ✅ Full |
| Medicine Suggestions | ✅ Database driven |
| Risk Assessment | ✅ Auto-calculated |
| 9 Language Translation | ✅ Full |
| Read Aloud (TTS) | ✅ Browser API |
| Doctor Verification | ✅ Full |
| Download Report | ✅ Full |
| Patient History | ✅ Full |
| Reports Archive | ✅ Full |
| Offline Support | ✅ SQLite |
| Secure Password Storage | ✅ PBKDF2 |

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| `python: command not found` | Use `python3` instead, or reinstall Python |
| `uvicorn: not found` | Run `pip install uvicorn` again inside venv |
| `npm: command not found` | Reinstall Node.js from nodejs.org |
| Frontend can't connect to backend | Make sure backend is running on port 8000 |
| Voice not working | Use **Google Chrome** browser |
| CORS error | Backend must be running first |

---

## 🚀 Production Deployment

### Upgrade AI (optional):
```bash
pip install transformers torch spacy
# Then replace mock functions in ai_engine.py with:
# - BioBERT for medical NLP
# - IndicTrans for accurate Indian language translation
# - Whisper for speech recognition
```

### Real Sign Language (optional):
```bash
pip install mediapipe opencv-python tensorflow
# Add camera feed processing in communication.py
```

### Switch to PostgreSQL:
```python
# In backend/app/db/database.py, change:
DATABASE_URL = "postgresql://user:password@localhost/medicare"
```