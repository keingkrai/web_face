# model.py
from ultralytics import YOLO
import torch, cv2
import numpy as np
import joblib
from facenet_pytorch import InceptionResnetV1

def load_models():
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"⚡ Using device: {device}")

    # YOLO face detector
    model_face = YOLO("./yolov8n-face.pt").to(device)

    # YOLO glasses detector
    model_glasses = YOLO("./best_glasses.pt").to(device)

    # FaceNet + SVM
    embedder = InceptionResnetV1(pretrained="vggface2").eval().to(device)
    svm_clf = joblib.load("face_svm.pkl")
    le = joblib.load("label_encoder.pkl")

    print("✅ Models loaded successfully.")
    return model_face, model_glasses, embedder, svm_clf, le, device


def run_inference(image, model_face, model_glasses, embedder, svm_clf, le, device):
    detections = []

    # --- Face Recognition (SVM) ---
    results_face = model_face.predict(image, conf=0.5, verbose=False)
    for r in results_face:
        for box in r.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            face = image[y1:y2, x1:x2]
            if face.size == 0: 
                continue

            # preprocess
            face_resized = cv2.resize(face, (160, 160))
            face_rgb = cv2.cvtColor(face_resized, cv2.COLOR_BGR2RGB)
            face_tensor = torch.tensor(face_rgb/255., dtype=torch.float32).permute(2,0,1).unsqueeze(0).to(device)

            with torch.no_grad():
                embedding = embedder(face_tensor).cpu().numpy()

            probs = svm_clf.predict_proba(embedding)[0]
            pred = np.argmax(probs)
            name = le.inverse_transform([pred])[0]
            conf_face = probs[pred]

            detections.append({
                "box": [x1, y1, x2, y2],
                "confidence": float(conf_face),
                "class_name": f"Person/{name}"
            })

    # --- Glasses Detection (YOLO) ---
    results_glasses = model_glasses.predict(image, conf=0.3, verbose=False)
    for r in results_glasses:
        for box in r.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
            conf = float(box.conf[0])
            cls_id = int(box.cls[0])
            class_name = r.names[cls_id]

            detections.append({
                "box": [x1, y1, x2, y2],
                "confidence": conf,
                "class_name": f"Glasses/{class_name}"
            })

    return detections
