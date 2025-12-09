import React from "react";
import { MessageCircle, HelpCircle } from "lucide-react";
import { useNavigate } from "react-router-dom"; // Import useNavigate

export const Header = ({ title, subtitle, actions }) => {
  const navigate = useNavigate(); // Initialize hook

  return (
    <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#2D3E5F]/90 backdrop-blur-md sticky top-0 z-40 shadow-sm animate-slide-down">
      <div>
        <h2 className="text-2xl font-serif font-bold text-white flex items-center gap-3">
          <span className="animate-fade-in">{title}</span>
        </h2>
        <p
          className="text-xs text-[#D4A574] uppercase tracking-widest mt-1 font-bold animate-fade-in"
          style={{ animationDelay: "0.1s" }}
        >
          {subtitle}
        </p>
      </div>
      <div className="flex items-center gap-4">
        {actions}
        <div className="h-8 w-[1px] bg-white/10 mx-2"></div>
        <button className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors relative group">
          <MessageCircle
            size={20}
            className="group-hover:scale-110 transition-transform"
          />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border border-[#2D3E5F] animate-pulse"></span>
        </button>

        {/* Updated Help Button with Navigation */}
        <button
          onClick={() => navigate("/about")}
          className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          title="About Us"
        >
          <HelpCircle size={20} />
        </button>
      </div>
    </header>
  );
};
