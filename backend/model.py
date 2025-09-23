from ultralytics import YOLO
import torch
import numpy as np

def load_yolo_models():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"⚡ Using device: {device}")

    try:
        model_person = YOLO("./best_person.pt").to(device)
        model_glasses = YOLO("./best_glasses.pt").to(device)
        print("✅ YOLO models loaded successfully.")
        return model_person, model_glasses
    except Exception as e:
        print(f"❌ Error loading YOLO models: {e}")
        return None, None

def run_inference(image, model_person, model_glasses):
    if model_person is None or model_glasses is None:
        return []

    detections = []

    # Run person detection
    results_person = model_person.predict(image, conf=0.3, verbose=False)
    for r in results_person:
        for box in r.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            conf = float(box.conf[0])
            cls_id = int(box.cls[0])
            class_name = r.names[cls_id] if r.names else f"class_{cls_id}"
            detections.append({
                "box": [x1, y1, x2, y2],
                "confidence": conf,
                "class_name": f"Person/{class_name}"
            })

    # Run glasses detection
    results_glasses = model_glasses.predict(image, conf=0.3, verbose=False)
    for r in results_glasses:
        for box in r.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            conf = float(box.conf[0])
            cls_id = int(box.cls[0])
            class_name = r.names[cls_id] if r.names else f"class_{cls_id}"
            detections.append({
                "box": [x1, y1, x2, y2],
                "confidence": conf,
                "class_name": f"Glasses/{class_name}"
            })

    return detections
