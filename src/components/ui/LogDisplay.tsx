"use client";

import { FileText } from "lucide-react";

interface LogEntry {
  timestamp: string;
  message: string;
}

interface LogDisplayProps {
  logs: LogEntry[];
}

const LogDisplay: React.FC<LogDisplayProps> = ({ logs }) => {
  return (
    <div className="bg-black/30 rounded-lg p-4 h-full text-sm">
      <div className="flex items-center mb-4">
        <FileText className="w-5 h-5 mr-2 text-slate-400" />
        <h3 className="font-semibold text-white">Detection Log</h3>
      </div>
      <div className="overflow-y-auto h-[calc(100%-2rem)] space-y-2">
        {logs.length > 0 ? (
          logs.map((log, index) => (
            <div key={index} className="flex items-start">
              <span className="text-slate-500 mr-2">{log.timestamp}</span>
              <p className="text-slate-300 break-words">{log.message}</p>
            </div>
          ))
        ) : (
          <p className="text-slate-500 text-center pt-4">No logs to display.</p>
        )}
      </div>
    </div>
  );
};

export default LogDisplay;
