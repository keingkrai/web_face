# main.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client
from dotenv import load_dotenv
import os, base64
from PIL import Image
import io
import numpy as np
from pydantic import BaseModel
from datetime import datetime

from model import load_models, run_inference

load_dotenv()

# Initialize Supabase client
url: str = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "YOUR_SUPABASE_URL")
key: str = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "YOUR_SUPABASE_ANON_KEY")
supabase: Client = create_client(url, key)

app = FastAPI()

# Configure CORS
origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://127.0.0.1",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load models once
model_face, model_glasses, embedder, svm_clf, le, device = load_models()

class ImageRequest(BaseModel):
    image_base64: str
    id_student: str = "unknown"
    name_student: str = "Unknown Student"

@app.get("/")
def read_root():
    return {"message": "FastAPI backend for Face Recognition is running."}

@app.get("/logs")
def get_logs():
    try:
        response = supabase.table('logs').select("*").order("time", desc=True).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/logs")
def add_log(log_entry: dict):
    try:
        response = supabase.table('logs').insert(log_entry).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/detect")
async def detect_faces(request: ImageRequest):
    try:
        # Decode base64 image
        image_bytes = base64.b64decode(request.image_base64)
        pil_image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        image = np.array(pil_image)[:, :, ::-1].copy()  # to BGR for OpenCV

        # Run inference
        detections = run_inference(image, model_face, model_glasses, embedder, svm_clf, le, device)

        # Build log
        log_message = "No objects detected."
        if detections:
            parts = [f"{det['class_name']} at {det['box']} ({det['confidence']:.2f})"
                     for det in detections]
            log_message = "Detected: " + "; ".join(parts)

        # Save log
        log_entry = {
            "id_student": request.id_student,
            "name_student": request.name_student,
            "model": "FaceNet+SVM+YOLO_Glasses",
            "time": datetime.utcnow().isoformat(),
            "message": log_message
        }
        supabase.table("logs").insert(log_entry).execute()

        return {"detections": detections, "log_message": log_message}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection failed: {e}")
