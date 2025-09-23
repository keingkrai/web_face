"use client";

import React from "react";
import { Camera } from "lucide-react";
import Link from "next/link";

const Navbar: React.FC = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 
      bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-800 
      backdrop-blur-lg">
      {/* container เต็มกว้าง */}
      <div className="w-full">
        <div className="flex items-center justify-between h-16">
          {/* Logo (ชิดซ้ายสุด) */}
          <Link href="/" className="flex items-center group ml-4">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 
              rounded-lg flex items-center justify-center mr-2 
              group-hover:scale-110 transition-transform">
              <Camera className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-wide 
              group-hover:text-blue-400 transition-colors">
              Face<span className="text-purple-400">Recog</span>
            </h1>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
