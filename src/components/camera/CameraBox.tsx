"use client";

import { useRef, useState } from "react";

const CameraBox: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraOn(true);
      }
    } catch (err) {
      console.warn("ไม่มี webcam ใช้วิดีโอแทน:", err);
      if (videoRef.current) {
        videoRef.current.src = "/demo.mp4"; // fallback ไปที่วิดีโอ
        await videoRef.current.play();
      }
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop()); // ปิดทุก track ของกล้อง
      videoRef.current.srcObject = null;
      setIsCameraOn(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 border-2 border-black rounded-lg p-4 bg-black/20">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        controls
        className="rounded-lg w-full max-w-2xl aspect-video object-cover"
      />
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
