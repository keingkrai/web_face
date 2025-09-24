"use client"
import { Camera } from "lucide-react";
import dynamic from 'next/dynamic';
import LogDisplay from '../components/ui/LogDisplay';
import { useState, useCallback, useEffect } from "react";

const CameraBox = dynamic(() => import('../components/camera/CameraBox'), {
  ssr: false,
  loading: () => <div className="w-[640px] h-[480px] bg-black/20 rounded-lg flex items-center justify-center"><p className="text-white">Loading Camera...</p></div>,
});

interface LogEntry {
  timestamp: string;
  message: string;
}

export default function Home() {
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    setLogs([{ timestamp: new Date().toLocaleTimeString(), message: "Application started." }]);
  }, []);

  const handleLog = useCallback((message: string) => {
    setLogs((prevLogs) => [
      ...prevLogs,
      { timestamp: new Date().toLocaleTimeString(), message },
    ]);
  }, []);

  return (
    <div className="min-h-screen pt-20 pb-8 bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4 drop-shadow-lg">
            📷 Face Recognition Web (Demo)
          </h1>
          <p className="text-slate-300 text-lg">
            Real-time Camera Integration • Capture & Recognition
          </p>
        </div>

        {/* Content Section */}
        <div className="flex flex-col lg:flex-row justify-center items-start gap-8">
          {/* Camera Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 w-full lg:w-auto">
            <h2 className="text-xl font-semibold text-white flex items-center mb-4">
              <Camera className="w-6 h-6 mr-2" />
              Live Camera Feed
            </h2>
            <CameraBox onLog={handleLog} />
          </div>

          {/* Log Section */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 w-full lg:w-[400px] h-[550px] flex flex-col">
            <LogDisplay logs={logs} />
          </div>
        </div>
      </div>
    </div>
  );
}
