import React from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ChevronRight, Atom } from "lucide-react";
import { Levitating, MagneticButton } from "../components/ui/Shared";

export const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden py-20">
      <div className="text-center max-w-4xl z-10 px-6">
        <Levitating>
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-white/5 border border-white/10 mb-8 animate-float backdrop-blur-md hover:bg-white/10 transition-colors cursor-default">
            <Sparkles size={16} className="text-[#D4A574] mr-2 animate-pulse" />
            <span className="text-[#D4A574] text-xs font-bold tracking-widest uppercase">
              Web Platform v2.0
            </span>
          </div>
        </Levitating>
        <h1 className="text-4xl md:text-6xl font-serif font-bold text-white mb-6 leading-tight drop-shadow-2xl animate-slide-up">
          Ancient Wisdom Meets <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4A574] via-[#FCD34D] to-[#C4956F] animate-gradient-x">
            Modern Technology
          </span>
        </h1>
        <p
          className="text-base md:text-lg text-slate-300 mb-12 max-w-2xl mx-auto font-light leading-relaxed animate-slide-up"
          style={{ animationDelay: "0.2s" }}
        >
          Explore Jantar Mantar in 3D, simulate astronomical calculations with
          scientific precision, and access a global community of researchers.
        </p>
        
        {/* Navigation Buttons */}
        <div
          className="flex flex-col md:flex-row items-center justify-center gap-6 animate-slide-up"
          style={{ animationDelay: "0.4s" }}
        >
          <MagneticButton onClick={() => navigate("/heritage")}>
            <div className="group relative px-8 py-4 bg-[#D4A574] text-[#2D3E5F] rounded-full font-bold tracking-wide overflow-hidden hover:shadow-[0_0_40px_rgba(212,165,116,0.5)] transition-all w-full md:w-auto">
              <span className="relative z-10 flex items-center justify-center gap-2">
                Start Heritage Tour{" "}
                <ChevronRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </span>
              <div className="absolute inset-0 bg-white/30 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
            </div>
          </MagneticButton>
          
          <MagneticButton onClick={() => navigate("/scientist")}>
            <div className="px-8 py-4 bg-transparent border border-white/20 text-white rounded-full font-bold tracking-wide hover:bg-white/5 transition-all hover:border-[#06B6D4] hover:text-[#06B6D4] flex items-center justify-center gap-2 group w-full md:w-auto">
              <Atom size={18} className="group-hover:spin-slow" /> Scientist Lab
            </div>
          </MagneticButton>
        </div>
      </div>
    </div>
  );
};