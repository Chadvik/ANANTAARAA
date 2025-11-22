import React from "react";
import { User, Settings, HelpCircle, LogOut, X, FileText } from "lucide-react";
import { COLORS } from "../../data/constants";

export const SideMenu = ({ isOpen, onClose, mode, onNavigate }) => (
  <>
    <div
      className={`fixed inset-0 bg-black/60 z-[60] transition-opacity duration-300 ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      onClick={onClose}
    />
    <div
      className={`fixed top-0 left-0 h-full w-72 bg-[#1e293b] z-[70] shadow-2xl transform transition-transform duration-300 border-r border-[#D4A574]/20 flex flex-col ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
      style={{
        background: `linear-gradient(to bottom, ${COLORS.deepNavy}, #1a253a)`,
      }}
    >
      <div className="p-6 border-b border-white/5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-[#D4A574] flex items-center justify-center text-[#2D3E5F] font-bold">
            <User size={20} />
          </div>
          <div>
            <h3 className="text-white font-bold text-sm">Aditya Sharma</h3>
            <p className="text-white/50 text-xs">Lvl 5 Explorer</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/50 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <div className="p-4 space-y-2 flex-1 overflow-y-auto">
        <p className="text-[#D4A574] text-[10px] font-bold uppercase tracking-widest px-4 mb-2 mt-2">
          App Navigation
        </p>
        <MenuItem
          icon={User}
          label="My Profile"
          onClick={() => onNavigate("profile")}
        />
        <MenuItem
          icon={FileText}
          label="Documentation & Research"
          onClick={() => onNavigate("docs")}
        />
        <MenuItem icon={Settings} label="Settings" />
        <MenuItem icon={HelpCircle} label="Help & Support" />
        <div className="my-4 border-t border-white/5 mx-4"></div>
        <p className="text-[#D4A574] text-[10px] font-bold uppercase tracking-widest px-4 mb-2">
          Current Mode
        </p>
        <div className="px-4">
          <div className="bg-white/5 rounded-xl p-3 border border-white/10">
            <h4 className="text-white text-sm font-bold capitalize mb-1">
              {mode} Mode
            </h4>
            <p className="text-white/50 text-xs">
              Switching affects available tools.
            </p>
          </div>
        </div>
      </div>
      <div className="p-6 border-t border-white/5">
        <button className="flex items-center space-x-2 text-red-400 text-sm font-bold hover:text-red-300 w-full p-2 rounded-lg hover:bg-white/5 transition-colors">
          <LogOut size={18} /> <span>Log Out</span>
        </button>
      </div>
    </div>
  </>
);

const MenuItem = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-colors text-left active:scale-[0.98]"
  >
    <Icon size={18} /> <span className="text-sm font-medium">{label}</span>
  </button>
);

export const NavButton = ({ icon: Icon, label, active, onClick, color }) => (
  <button
    onClick={onClick}
    className="flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 active:scale-90 relative group"
  >
    <div
      className={`absolute inset-0 bg-white/5 rounded-xl transform transition-transform duration-300 ${
        active ? "scale-100 opacity-100" : "scale-0 opacity-0"
      }`}
    ></div>
    <Icon
      size={24}
      strokeWidth={active ? 2.5 : 2}
      className={`transition-colors duration-300 z-10 ${
        active ? "" : "text-white/40 group-hover:text-white/70"
      }`}
      style={{ color: active ? color : undefined }}
    />
    <span
      className={`text-[9px] font-bold mt-1 transition-colors duration-300 z-10 ${
        active ? "" : "text-white/40"
      }`}
      style={{ color: active ? color : undefined }}
    >
      {label}
    </span>
  </button>
);
