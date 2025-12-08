import React from "react";
import { Compass, Atom, ArrowRight, Star } from "lucide-react";
import { Levitating } from "../components/ui/Shared";

export const LandingPage = ({ onSelectMode, userName }) => {
  return (
    <div className="min-h-screen flex items-center justify-center relative p-6">
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
        
        {/* Intro Text */}
        <div className="col-span-1 md:col-span-2 text-center mb-8">
          <Levitating>
             <h1 className="text-5xl md:text-7xl font-serif font-bold text-white mb-4 tracking-tight">
               ANANTAARAA
             </h1>
          </Levitating>
          <p className="text-white/60 text-lg">
            {userName ? `Welcome back, ${userName}` : "Unlock Bharat's Astronomical Heritage"}
          </p>
          <div className="h-1 w-24 bg-[#D4A574] mx-auto mt-6 rounded-full"></div>
        </div>

        {/* Heritage Card */}
        <div 
          onClick={() => onSelectMode('heritage')}
          className="group relative h-[400px] bg-[#1e293b]/80 backdrop-blur-xl border border-[#D4A574]/30 rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_50px_rgba(212,165,116,0.2)]"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0f172a] z-10"></div>
          {/* Static image for visual consistency */}
          <img 
            src="https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?q=80&w=1935&auto=format&fit=crop" 
            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-700"
            alt="Heritage"
          />
          
          <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
            <div className="w-14 h-14 bg-[#D4A574] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
              <Compass size={32} className="text-[#0f172a]" />
            </div>
            <h2 className="text-3xl font-serif font-bold text-white mb-2">Heritage Mode</h2>
            <p className="text-white/70 text-sm mb-6 leading-relaxed">
              Explore ancient Vedic astronomy, Jantar Mantar simulations, Hindu Calendar, and Kundali generation.
            </p>
            <div className="flex items-center gap-2 text-[#D4A574] font-bold uppercase text-xs tracking-widest group-hover:gap-4 transition-all">
              Enter Heritage <ArrowRight size={14} />
            </div>
          </div>
        </div>

        {/* Scientific Card */}
        <div 
          onClick={() => onSelectMode('scientific')}
          className="group relative h-[400px] bg-[#1e293b]/80 backdrop-blur-xl border border-[#06B6D4]/30 rounded-3xl overflow-hidden cursor-pointer transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_50px_rgba(6,182,212,0.2)]"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0f172a] z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop" 
            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-700"
            alt="Scientific"
          />
          
          <div className="absolute bottom-0 left-0 right-0 p-8 z-20">
            <div className="w-14 h-14 bg-[#06B6D4] rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-lg">
              <Atom size={32} className="text-white" />
            </div>
            <h2 className="text-3xl font-serif font-bold text-white mb-2">Scientific Mode</h2>
            <p className="text-white/70 text-sm mb-6 leading-relaxed">
              Access modern data analysis, physics simulations, 3D instrument builders, and comparison labs.
            </p>
            <div className="flex items-center gap-2 text-[#06B6D4] font-bold uppercase text-xs tracking-widest group-hover:gap-4 transition-all">
              Enter Lab <ArrowRight size={14} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};