"use client";

import { useRef, useState, useEffect } from "react";

interface CameraBoxProps {
  onLog: (message: string) => void;
}

interface Detection {
  box: [number, number, number, number];
  confidence: number;
  class_name: string;
}

const CameraBox: React.FC<CameraBoxProps> = ({ onLog }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null); // Hidden canvas for frame capture
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null); // Overlay canvas for drawing detections
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);

  const processFrame = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (context) {
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw video frame to canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert canvas content to base64 image
      const imageData = canvas.toDataURL("image/jpeg", 0.7); // Adjust quality as needed
      const base64Image = imageData.split(',')[1]; // Remove data:image/jpeg;base64,

      try {
        const response = await fetch("http://localhost:8000/detect", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ image_base64: base64Image }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        setDetections(result.detections);

        if (result.detections && result.detections.length > 0) {
          const detectedClasses = result.detections.map((d: Detection) => d.class_name).join(', ');
          onLog(`Detected: ${detectedClasses}`);
        } else {
          onLog("No objects detected.");
        }

      } catch (error: any) {
        console.error("Error sending frame to backend:", error);
        onLog(`Backend error: ${error.message}`);
        setDetections([]); // Clear detections on error
      }
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraOn(true);
        onLog("Camera started.");

        // Start processing frames every 100ms (10 FPS)
        const id = setInterval(processFrame, 100);
        setIntervalId(id);
      }
    } catch (err: any) {
      console.warn("ไม่มี webcam ใช้วิดีโอแทน:", err);
      onLog(`Failed to start camera: ${err.message}. Attempting fallback to video.`);
      if (videoRef.current) {
        videoRef.current.src = "/demo.mp4"; // fallback ไปที่วิดีโอ
        videoRef.current.loop = true; // Loop the demo video
        await videoRef.current.play();
        setIsCameraOn(true);
        onLog("Using demo video.");

        // Start processing frames from demo video
        const id = setInterval(processFrame, 100);
        setIntervalId(id);
      }
    }
  };

  const stopCamera = () => {
    if (intervalId) {
      clearInterval(intervalId);
      setIntervalId(null);
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop()); // ปิดทุก track ของกล้อง
      videoRef.current.srcObject = null;
      setIsCameraOn(false);
      onLog("Camera stopped.");
      setDetections([]); // Clear detections
    } else if (videoRef.current && videoRef.current.src === "/demo.mp4") {
      videoRef.current.pause();
      videoRef.current.src = "";
      setIsCameraOn(false);
      onLog("Demo video stopped.");
      setDetections([]); // Clear detections
    }
  };

  // Effect to draw bounding boxes
  useEffect(() => {
    const overlayCanvas = overlayCanvasRef.current;
    const video = videoRef.current;

    if (!overlayCanvas || !video || !isCameraOn) return;

    const context = overlayCanvas.getContext("2d");
    if (!context) return;

    // Clear canvas before drawing new detections
    context.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    // Set canvas dimensions to match video
    overlayCanvas.width = video.videoWidth;
    overlayCanvas.height = video.videoHeight;

    detections.forEach((detection) => {
    const [x1, y1, x2, y2] = detection.box;
    const confidence = detection.confidence;
    const className = detection.class_name;

    // Draw bounding box
    context.beginPath();
    context.rect(x1, y1, x2 - x1, y2 - y1);
    context.lineWidth = 2;
    context.strokeStyle = className.includes("Glasses") ? "#0000FF" : "#00FF00";
    context.stroke();

    // Draw label background
    const label = `${className} ${(confidence ?? 0).toFixed(2)}`;
    context.font = "16px Arial";
    const textWidth = context.measureText(label).width;
    const paddingX = 6;
    const paddingY = 4;
    const fontSize = 16;

    const boxWidth = textWidth + paddingX * 2;
    const boxHeight = fontSize + paddingY * 2;
    const boxX = x1;
    const boxY = y1 - boxHeight < 0 ? y1 : y1 - boxHeight;

    context.fillStyle = "rgba(0, 0, 0, 0.7)";
    context.fillRect(boxX, boxY, boxWidth, boxHeight);

    context.fillStyle = "#FFFFFF";
    context.fillText(label, boxX + paddingX, boxY + fontSize + paddingY/2 - 2);
  });
  }, [detections, isCameraOn]);

  return (
    <div className="flex flex-col items-center gap-4 border-2 border-black rounded-lg p-4 bg-black/20 relative">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="rounded-lg w-full max-w-2xl aspect-video object-cover"
      />
      <canvas
        ref={overlayCanvasRef}
        className="absolute top-4 left-4 rounded-lg w-full max-w-2xl aspect-video pointer-events-none"
      />
      <canvas ref={canvasRef} style={{ display: "none" }} /> {/* Hidden canvas */}

      <div className="flex gap-4">
        {!isCameraOn ? (
          <button
            onClick={startCamera}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            🎥 Start Camera
          </button>
        ) : (
          <button
            onClick={stopCamera}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            🛑 Stop Camera
          </button>
        )}
      </div>
    </div>
  );
};

export default CameraBox;
