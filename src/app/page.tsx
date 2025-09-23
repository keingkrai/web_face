import { Camera } from "lucide-react";
import CameraBox from "../components/camera/CameraBox";

export default function Home() {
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

        {/* Camera Section */}
        <div className="flex justify-center">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 w-fit">
            <h2 className="text-xl font-semibold text-white flex items-center mb-4">
              <Camera className="w-6 h-6 mr-2" />
              Live Camera Feed
            </h2>
            <CameraBox />
          </div>
        </div>
      </div>
    </div>
  );
}
