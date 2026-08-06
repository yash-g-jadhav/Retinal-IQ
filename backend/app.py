from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, UploadFile, File, Form
import shutil
import os

from model import predict_dr
from risk_engine import calculate_progression_risk

from datetime import datetime

app = FastAPI(title="Retinal-IQ API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)


@app.get("/")
def home():
    return {
        "message": "Retinal-IQ API is Running"
    }


@app.post("/predict")
async def predict(
    image: UploadFile = File(...),
    age: int = Form(...),
    diabetes_duration: int = Form(...),
    hba1c: float = Form(...),
    hypertension: int = Form(...),
    kidney: int = Form(...),
    heart: int = Form(...),
    cholesterol: int = Form(...)
):

    image_path = os.path.join(
        UPLOAD_FOLDER,
        image.filename
    )

    with open(image_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    prediction = predict_dr(image_path)

    risk = calculate_progression_risk(
        prediction["grade"],
        prediction["confidence"],
        age,
        diabetes_duration,
        hba1c,
        hypertension,
        kidney,
        heart,
        cholesterol
    )

    return {

    "generated_at": datetime.now().isoformat(),

    "generated_by": "Retinal-IQ v1.0",

    "analysis": {

        "dr": {
            "grade": prediction["grade"],
            "title": prediction["title"],
            "description": prediction["description"],
            "confidence": {
                "value": prediction["confidence"],
                "unit": "%"
            }
        },

        "progression": risk
    },

    "disclaimer": "This assessment is AI-assisted and is intended to support—not replace—clinical judgment. Please consult a qualified ophthalmologist for diagnosis and treatment."

}