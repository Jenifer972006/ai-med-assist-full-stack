"""
AI Medical Engine
In production: Replace mock functions with:
- BioBERT/ClinicalBERT for NLP summarization
- IndicTrans for Indian language translation
- Tesseract OCR for PDF/image text extraction
- OpenAI Whisper for speech-to-text
"""
import random
from typing import Optional
import re


# ─── MEDICINE DATABASE ────────────────────────────────────
MEDICINE_DB = {
    "fever": [
        {"name": "Paracetamol (500mg)", "dosage": "1 tablet", "frequency": "3 times/day", "duration": "5 days", "notes": "After meals. Do not exceed 4g/day."},
        {"name": "Cetirizine (10mg)", "dosage": "1 tablet", "frequency": "Once at bedtime", "duration": "5 days", "notes": "Avoid driving."},
        {"name": "ORS Sachets", "dosage": "1 sachet in 200ml water", "frequency": "After each loose stool", "duration": "As needed", "notes": "Stay hydrated."},
    ],
    "diabetes": [
        {"name": "Metformin (500mg)", "dosage": "1 tablet", "frequency": "Twice daily", "duration": "90 days", "notes": "With meals. Monitor blood sugar."},
        {"name": "Glipizide (5mg)", "dosage": "1 tablet", "frequency": "Before breakfast", "duration": "90 days", "notes": "Monitor for hypoglycemia."},
        {"name": "Vitamin B12 (500mcg)", "dosage": "1 tablet", "frequency": "Once daily", "duration": "30 days", "notes": "Supplements Metformin-related deficiency."},
    ],
    "hypertension": [
        {"name": "Amlodipine (5mg)", "dosage": "1 tablet", "frequency": "Once daily", "duration": "90 days", "notes": "Take in the morning."},
        {"name": "Losartan (50mg)", "dosage": "1 tablet", "frequency": "Once daily", "duration": "90 days", "notes": "Monitor blood pressure weekly."},
        {"name": "Aspirin (75mg)", "dosage": "1 tablet", "frequency": "Once daily", "duration": "90 days", "notes": "After meals."},
    ],
    "cold": [
        {"name": "Amoxicillin (500mg)", "dosage": "1 capsule", "frequency": "3 times/day", "duration": "7 days", "notes": "Complete the full course."},
        {"name": "Loratadine (10mg)", "dosage": "1 tablet", "frequency": "Once daily", "duration": "5 days", "notes": "For allergy symptoms."},
        {"name": "Dextromethorphan Syrup", "dosage": "10ml", "frequency": "3 times/day", "duration": "5 days", "notes": "For cough relief."},
    ],
    "chest pain": [
        {"name": "Aspirin (300mg)", "dosage": "1 tablet", "frequency": "Once daily", "duration": "As directed", "notes": "URGENT: Seek immediate cardiology evaluation."},
        {"name": "Pantoprazole (40mg)", "dosage": "1 tablet", "frequency": "Before breakfast", "duration": "14 days", "notes": "If pain is gastric-related."},
    ],
    "headache": [
        {"name": "Ibuprofen (400mg)", "dosage": "1 tablet", "frequency": "3 times/day", "duration": "3 days", "notes": "With food. Avoid if stomach ulcers."},
        {"name": "Sumatriptan (50mg)", "dosage": "1 tablet at onset", "frequency": "Max 2/day", "duration": "As needed", "notes": "For migraine attacks only."},
    ],
    "stomach": [
        {"name": "Pantoprazole (40mg)", "dosage": "1 tablet", "frequency": "Before breakfast", "duration": "14 days", "notes": "For acidity/GERD."},
        {"name": "Domperidone (10mg)", "dosage": "1 tablet", "frequency": "Before meals", "duration": "7 days", "notes": "For nausea/vomiting."},
        {"name": "ORS Sachets", "dosage": "1 sachet in 200ml", "frequency": "After each loose stool", "duration": "As needed", "notes": "Stay hydrated."},
    ],
    "default": [
        {"name": "Vitamin C (500mg)", "dosage": "1 tablet", "frequency": "Once daily", "duration": "30 days", "notes": "After meals."},
        {"name": "Multivitamin + Minerals", "dosage": "1 tablet", "frequency": "Once daily", "duration": "30 days", "notes": "Morning with breakfast."},
    ]
}

TRANSLATIONS = {
    "ta": {
        "prefix": "மருத்துவ சுருக்கம்:\n\n",
        "risk_normal": "🟢 இயல்பு நிலை",
        "risk_moderate": "🟡 மிதமான ஆபத்து",
        "risk_high": "🔴 அதிக ஆபத்து",
        "disclaimer": "\n\n⚠️ இந்த சுருக்கம் AI உருவாக்கியது. மருத்துவர் சரிபார்ப்பு கட்டாயம்.",
        "medicine_header": "\n\n💊 மருந்துகள்:\n",
        "next_steps": "\n📋 அடுத்த படிகள்: ",
        "speak_doctor": "மருத்துவரை சந்தியுங்கள்",
    },
    "hi": {
        "prefix": "चिकित्सा सारांश:\n\n",
        "risk_normal": "🟢 सामान्य",
        "risk_moderate": "🟡 मध्यम जोखिम",
        "risk_high": "🔴 उच्च जोखिम",
        "disclaimer": "\n\n⚠️ यह AI-निर्मित सारांश है। डॉक्टर की समीक्षा अनिवार्य है।",
        "medicine_header": "\n\n💊 दवाइयाँ:\n",
        "next_steps": "\n📋 अगले कदम: ",
    },
    "te": {
        "prefix": "వైద్య సారాంశం:\n\n",
        "risk_normal": "🟢 సాధారణం",
        "risk_moderate": "🟡 మధ్యస్థ ప్రమాదం",
        "risk_high": "🔴 అధిక ప్రమాదం",
        "disclaimer": "\n\n⚠️ ఇది AI రూపొందించిన సారాంశం. వైద్యుని పరీక్ష తప్పనిసరి.",
        "medicine_header": "\n\n💊 మందులు:\n",
        "next_steps": "\n📋 తదుపరి దశలు: ",
    },
    "ml": {
        "prefix": "വൈദ്യ സംഗ്രഹം:\n\n",
        "risk_normal": "🟢 സാധാരണം",
        "risk_moderate": "🟡 മിതമായ അപകടസാധ്യത",
        "risk_high": "🔴 ഉയർന്ന അപകടസാധ്യത",
        "disclaimer": "\n\n⚠️ ഇത് AI സൃഷ്ടിച്ച സംഗ്രഹമാണ്. ഡോക്ടർ സ്ഥിരീകരണം നിർബന്ധമാണ്.",
        "medicine_header": "\n\n💊 മരുന്നുകൾ:\n",
        "next_steps": "\n📋 അടുത്ത ഘട്ടങ്ങൾ: ",
    },
    "kn": {
        "prefix": "ವೈದ್ಯಕೀಯ ಸಾರಾಂಶ:\n\n",
        "risk_normal": "🟢 ಸಾಮಾನ್ಯ",
        "risk_moderate": "🟡 ಮಧ್ಯಮ ಅಪಾಯ",
        "risk_high": "🔴 ಹೆಚ್ಚಿನ ಅಪಾಯ",
        "disclaimer": "\n\n⚠️ ಇದು AI ರಚಿಸಿದ ಸಾರಾಂಶ. ವೈದ್ಯರ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.",
        "medicine_header": "\n\n💊 ಔಷಧಿಗಳು:\n",
        "next_steps": "\n📋 ಮುಂದಿನ ಹಂತಗಳು: ",
    },
    "mr": {
        "prefix": "वैद्यकीय सारांश:\n\n",
        "risk_normal": "🟢 सामान्य",
        "risk_moderate": "🟡 मध्यम धोका",
        "risk_high": "🔴 उच्च धोका",
        "disclaimer": "\n\n⚠️ हा AI-निर्मित सारांश आहे. डॉक्टरांची समीक्षा आवश्यक आहे.",
        "medicine_header": "\n\n💊 औषधे:\n",
        "next_steps": "\n📋 पुढील पायऱ्या: ",
    },
    "bn": {
        "prefix": "চিকিৎসা সারসংক্ষেপ:\n\n",
        "risk_normal": "🟢 স্বাভাবিক",
        "risk_moderate": "🟡 মাঝারি ঝুঁকি",
        "risk_high": "🔴 উচ্চ ঝুঁকি",
        "disclaimer": "\n\n⚠️ এটি AI-জেনারেটেড সারসংক্ষেপ। ডাক্তারের পর্যালোচনা প্রয়োজন।",
        "medicine_header": "\n\n💊 ওষুধ:\n",
        "next_steps": "\n📋 পরবর্তী পদক্ষেপ: ",
    },
    "gu": {
        "prefix": "તબીબી સારાંશ:\n\n",
        "risk_normal": "🟢 સામાન્ય",
        "risk_moderate": "🟡 મધ્યમ જોખમ",
        "risk_high": "🔴 ઉચ્ચ જોખમ",
        "disclaimer": "\n\n⚠️ આ AI-જનરેટેડ સારાંશ છે. ડૉક્ટરની સમીક્ષા જરૂરી છે.",
        "medicine_header": "\n\n💊 દવાઓ:\n",
        "next_steps": "\n📋 આગળના પગલાં: ",
    },
}

SIGN_ALPHABET = {
    'A': '👊', 'B': '✋', 'C': '🤏', 'D': '☝️', 'E': '🤜',
    'F': '🤙', 'G': '👉', 'H': '🤞', 'I': '🤟', 'J': '🤘',
    'K': '✌️', 'L': '🤙', 'M': '👎', 'N': '🤛', 'O': '👌',
    'P': '🫵', 'Q': '👇', 'R': '🤞', 'S': '✊', 'T': '🤘',
    'U': '✌️', 'V': '✌️', 'W': '🖖', 'X': '☝️', 'Y': '🤙',
    'Z': '👈', ' ': '⬜'
}


def get_medicines(complaint: str) -> list:
    complaint_lower = complaint.lower()
    for key in MEDICINE_DB:
        if key != "default" and key in complaint_lower:
            return MEDICINE_DB[key]
    return MEDICINE_DB["default"]


def analyze_vitals(bp: float, sugar: float, temp: float, pulse: int) -> dict:
    findings = []

    bp_status = "High" if bp > 140 else "Borderline" if bp > 120 else "Normal"
    findings.append({"label": "Blood Pressure", "value": f"{bp}/80 mmHg", "status": bp_status})

    sugar_status = "High" if sugar > 200 else "Borderline" if sugar > 140 else "Normal"
    findings.append({"label": "Blood Sugar", "value": f"{sugar} mg/dL", "status": sugar_status})

    temp_status = "High Fever" if temp > 103 else "Fever" if temp > 100.4 else "Normal"
    findings.append({"label": "Temperature", "value": f"{temp}°F", "status": temp_status})

    pulse_status = "Tachycardia" if pulse > 100 else "Bradycardia" if pulse < 60 else "Normal"
    findings.append({"label": "Pulse Rate", "value": f"{pulse} bpm", "status": pulse_status})

    risk = (
        "High" if (bp > 160 or sugar > 250 or temp > 103 or pulse > 120)
        else "Moderate" if (bp > 130 or sugar > 150 or temp > 100.4)
        else "Normal"
    )
    return {"findings": findings, "risk_level": risk}


def generate_ai_summary(patient_name: str, age: int, complaint: str, description: str,
                         bp: float, sugar: float, temp: float, pulse: int, history: str = "") -> dict:
    vitals_analysis = analyze_vitals(bp, sugar, temp, pulse)
    risk = vitals_analysis["risk_level"]
    medicines = get_medicines(complaint)
    confidence = round(random.uniform(82, 97), 1)

    ai_summary = (
        f"Patient {patient_name}, {age} years old, presents with {complaint}. "
        f"{description} "
        f"{'Past medical history: ' + history + '.' if history else 'No significant past medical history noted.'} "
        f"Vitals show BP {bp}/80mmHg, Blood Sugar {sugar}mg/dL, Temp {temp}°F, Pulse {pulse}bpm."
    )

    simple_summary = (
        f"Hello {patient_name}! Here's what your health report says in simple words:\n\n"
        f"You came to the doctor because of {complaint}. "
        f"{'Your blood pressure is higher than normal. This means your heart is working harder than it should. ' if bp > 130 else ''}"
        f"{'Your blood sugar levels are above normal. This can affect how your body uses energy. ' if sugar > 140 else ''}"
        f"{'You have a fever. Your body is fighting something. ' if temp > 100.4 else ''}"
        f"The doctor has given you medicines and a plan to help you feel better. "
        f"{'This needs immediate attention — please follow up quickly. ' if risk == 'High' else 'Please follow the medicines and come back for check-up as advised. '}"
        f"Always take your medicines on time and don't skip any doses."
    )

    follow_up = "3 days" if risk == "High" else "1 week" if risk == "Moderate" else "2 weeks"
    next_steps = (
        f"1. Take all prescribed medicines on time.\n"
        f"2. Follow up with Dr. in {follow_up}.\n"
        f"3. {'Avoid salty and fatty foods. ' if bp > 130 else ''}"
        f"{'Monitor blood sugar before meals. ' if sugar > 140 else ''}"
        f"{'Drink plenty of fluids and rest. ' if temp > 100.4 else ''}"
        f"4. Contact emergency if symptoms worsen."
    )

    return {
        "ai_summary": ai_summary,
        "simple_summary": simple_summary,
        "key_findings": vitals_analysis["findings"],
        "medicines": medicines,
        "risk_level": risk,
        "confidence_score": confidence,
        "next_steps": next_steps,
    }


def translate_summary(text: str, lang: str, medicines: list, next_steps: str, risk_level: str) -> str:
    if lang == "en":
        return text

    t = TRANSLATIONS.get(lang)
    if not t:
        return text

    risk_text = t.get(f"risk_{risk_level.lower()}", risk_level)

    med_text = ""
    if medicines:
        med_text = t["medicine_header"]
        for m in medicines:
            med_text += f"• {m['name']} – {m['dosage']}, {m['frequency']} for {m['duration']}\n"

    result = (
        t["prefix"]
        + text
        + f"\n\n🏥 {risk_text}"
        + med_text
        + t["next_steps"] + next_steps
        + t["disclaimer"]
    )
    return result


def text_to_sign(text: str) -> list:
    """Convert text to sign language representation."""
    result = []
    for char in text.upper():
        sign = SIGN_ALPHABET.get(char)
        if sign:
            result.append({"letter": char, "sign": sign})
    return result