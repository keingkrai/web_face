from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client
from dotenv import load_dotenv
import os
import base64
from PIL import Image
import io
from pydantic import BaseModel
from datetime import datetime

from model import load_yolo_models, run_inference

load_dotenv()

# Initialize Supabase client
url: str = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "YOUR_SUPABASE_URL")
key: str = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "YOUR_SUPABASE_ANON_KEY")
supabase: Client = create_client(url, key)

app = FastAPI()

# Configure CORS
origins = [
    "http://localhost",
    "http://localhost:3000", # Next.js frontend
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

# Load YOLO models once when the application starts
model_person, model_glasses = load_yolo_models()

class ImageRequest(BaseModel):
    image_base64: str
    # Add fields for student info if needed from frontend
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
    """
    Receives a base64 encoded image, performs face detection using YOLO models,
    logs the detection results to Supabase, and returns the bounding box coordinates.
    """
    global model_person, model_glasses
    if model_person is None or model_glasses is None:
        raise HTTPException(status_code=503, detail="YOLO models not loaded. Check backend logs for errors.")

    try:
        # Decode base64 image
        image_bytes = base64.b64decode(request.image_base64)
        image = Image.open(io.BytesIO(image_bytes))

        # Perform inference using the refactored model.py function
        detections = run_inference(image, model_person, model_glasses)

        log_message_parts = []
        for det in detections:
            log_message_parts.append(f"{det['class_name']} at {det['box']} with confidence {det['confidence']:.2f}")

        # Construct log entry for Supabase
        if log_message_parts:
            log_message = f"Detected: {'; '.join(log_message_parts)}"
        else:
            log_message = "No objects detected."

        log_entry = {
            "id_student": request.id_student, # Placeholder, should come from frontend
            "name_student": request.name_student, # Placeholder, should come from frontend
            "model": "YOLOv11_Person_Glasses", # Model used
            "message": log_message
        }
        supabase.table("logs").insert(log_entry).execute()

        return {"detections": detections}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Detection failed: {e}")

