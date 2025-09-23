"use client";

import React from "react";
import Button from "../ui/Button";

// กำหนด type ของ props
interface CaptureButtonProps {
  onCapture: () => void; // ฟังก์ชันกดปุ่ม capture
}

const CaptureButton: React.FC<CaptureButtonProps> = ({ onCapture }) => {
  return (
    <Button onClick={onCapture}>
      📸 Capture
    </Button>
  );
};

export default CaptureButton;
