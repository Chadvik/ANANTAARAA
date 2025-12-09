import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Compass, Atom, Star, Users, Globe, Triangle,
  Calendar, LogOut, User, ChevronLeft, ChevronRight, BookOpen,
  GitCompare, Box, Cylinder, Orbit, Sparkles, GraduationCap, Phone,
  LibraryBig
} from "lucide-react";
import { MagneticButton, Levitating } from "../ui/Shared";
import { COLORS } from "../../data/constants";

// MENU ITEMS (merged update: Knowledge Library now uses LibraryBig)
const MENU_ITEMS = {
  heritage: [
    { path: "/heritage", icon: Compass, label: "Heritage Explorer", color: COLORS.gold },
    { path: "/calendar", icon: Calendar, label: "Hindu Calendar", color: "#F472B6" },
    { path: "/kundali", icon: Star, label: "Kundali Generator", color: "#A855F7" },
    { path: "/classroom", icon: GraduationCap, label: "Classroom (Soon)", color: "#10B981" },
  ],
  scientific: [
    { path: "/scientist", icon: Atom, label: "Scientist Lab", color: COLORS.cyan },
    { path: "/planetary-motion", icon: Orbit, label: "Planetary Motion", color: "#38BDF8" },
    { path: "/scientist/yantra-comparison", icon: GitCompare, label: "Yantra Comparison", color: "#22D3EE" },
    { path: "/samrat-yantra-3d", icon: Triangle, label: "Samrat Builder", color: "#FFBA4A" },
    { path: "/rama-yantra-3d", icon: Cylinder, label: "Rama Builder", color: "#8B5CF6" },
    { path: "/yantra-3d", icon: Box, label: "Shanku Builder", color: "#10B981" },
  ],
  common: [
    { path: "/stellarium", icon: Globe, label: "Stellarium Sky", color: "#60A5FA" },
    { path: "/library", icon: LibraryBig, label: "Knowledge Library", color: "#A78BFA" }, // UPDATED icon
    { path: "/glossary", icon: BookOpen, label: "Glossary", color: "#F59E0B" },
    { path: "/community", icon: Users, label: "Community Forum", color: "white" },
  ]
};

const SidebarItem = ({ icon: Icon, label, active, onClick, color = COLORS.gold, isCollapsed }) => (
  <MagneticButton onClick={onClick} className="w-full">
    <div
      className={`w-full flex items-center ${
        isCollapsed ? "justify-center px-2" : "gap-3 px-4"
      } py-2.5 rounded-xl text-sm font-medium transition-all duration-300 
      group relative overflow-hidden 
      ${active ? "bg-white/10 text-white shadow-lg backdrop-blur-sm border border-white/5"
               : "text-white/60 hover:text-white hover:bg-white/5"}`}
    >
      {active && !isCollapsed && (
        <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: color }}></div>
      )}

      <Icon
        size={18}
        className={`transition-all duration-300 ${
          active ? "scale-110" : "group-hover:scale-110"
        }`}
        style={{ color: active ? color : undefined }}
      />

      {!isCollapsed && (
        <span className="relative z-10 whitespace-nowrap animate-fade-in truncate">{label}</span>
      )}

      {isCollapsed && (
        <div className="absolute left-full ml-4 px-2 py-1 bg-gray-800 text-white text-xs rounded 
                        opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 
                        whitespace-nowrap border border-white/10 shadow-xl">
          {label}
        </div>
      )}
    </div>
  </MagneticButton>
);

export const Sidebar = ({
  isDay,
  toggleTime,
  user,
  onLogout,
  isCollapsed,
  onToggleCollapse,
  appMode,
  onExitMode,
  onSwitchMode
}) => {

  const navigate = useNavigate();
  const location = useLocation();
  const [showInfo, setShowInfo] = useState(false);

  const isActive = (path) => location.pathname === path;

  const currentModeItems = MENU_ITEMS[appMode] || [];
  const commonItems = MENU_ITEMS.common;

  const allNavItems = [...currentModeItems, ...commonItems];

  return (
    <div className={`h-screen fixed left-0 top-0 flex flex-col border-r border-white/5 z-50 bg-[#0f172a]
                     transition-all duration-300 shadow-2xl 
                     ${isCollapsed ? "w-20" : "w-64"}`}>

      {/* Header */}
      <div className="relative border-b border-white/5 bg-[#1e293b]/50 backdrop-blur-md">
        <div
          className={`p-6 flex items-center ${isCollapsed ? "justify-center" : "gap-3"} 
                      cursor-pointer hover:bg-white/5 transition-colors group`}
          onClick={onExitMode}
        >
          <Levitating delay={0.5}>
            <div className="relative w-8 h-8 flex items-center justify-center animate-float">
              <Triangle
                className="text-[#D4A574] rotate-180 absolute inset-0 m-auto fill-[#D4A574]/20 
                           transition-transform duration-700 group-hover:rotate-[540deg]"
                size={32}
                strokeWidth={2}
              />
            </div>
          </Levitating>

          {!isCollapsed && (
            <div className="animate-fade-in overflow-hidden">
              <h1 className="font-serif font-bold text-lg text-white tracking-wider whitespace-nowrap">
                ANANTAARAA
              </h1>
              <p className="text-[9px] text-[#D4A574] uppercase tracking-widest whitespace-nowrap flex items-center gap-1">
                <Sparkles size={8} />
                {appMode === "heritage" ? "Heritage Mode" : "Scientific Mode"}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="absolute -right-3 top-8 bg-[#D4A574] text-[#1E293B] w-6 h-6 
                     rounded-full flex items-center justify-center shadow-lg hover:scale-110 
                     transition-transform z-50 border border-[#1E293B]"
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-hide overflow-x-hidden custom-scrollbar">
        {allNavItems.map((item) => (
          <SidebarItem
            key={item.path}
            icon={item.icon}
            label={item.label}
            active={isActive(item.path)}
            onClick={() => navigate(item.path)}
            color={item.color}
            isCollapsed={isCollapsed}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-white/5 bg-black/20 backdrop-blur-sm">

        {/* Switch Mode */}
        <button
          onClick={onSwitchMode}
          className={`w-full flex items-center gap-3 p-2 rounded-xl mb-1 
                      text-white/60 hover:bg-white/10 hover:text-white transition-all 
                      ${isCollapsed ? "justify-center" : ""}`}
        >
          {appMode === "heritage" ? (
            <Atom size={18} className="text-cyan-400" />
          ) : (
            <Compass size={18} className="text-[#D4A574]" />
          )}

          {!isCollapsed && (
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                appMode === "heritage" ? "text-cyan-400" : "text-[#D4A574]"
              }`}
            >
              {appMode === "heritage" ? "Switch to Science" : "Switch to Heritage"}
            </span>
          )}
        </button>

        {/* Profile */}
        <div
          onClick={() => setShowInfo(!showInfo)}
          className={`flex flex-col ${isCollapsed ? "items-center" : ""} p-2 rounded-xl 
                      hover:bg-white/10 cursor-pointer transition-all group mb-1`}
          title={user?.phone || "User Info"}
        >
          <div className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"} w-full`}>
            <div className="w-8 h-8 rounded-full bg-[#D4A574] flex items-center justify-center 
                            text-[#2D3E5F] font-bold shadow-lg overflow-hidden shrink-0">
              {user?.profilePic ? (
                <img src={user.profilePic} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={16} />
              )}
            </div>

            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {user?.name || "Guest"}
                </p>
              </div>
            )}
          </div>

          {!isCollapsed && showInfo && user?.phone && (
            <div className="mt-2 pl-11 animate-slide-down">
              <p className="text-xs text-[#D4A574] flex items-center gap-2 font-mono">
                <Phone size={10} /> {user.phone}
              </p>
            </div>
          )}
        </div>

        {/* Log Out */}
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 p-2 rounded-xl text-white/60 
                      hover:bg-white/10 hover:text-white transition-all 
                      ${isCollapsed ? "justify-center" : ""}`}
          title="Log Out"
        >
          <LogOut size={18} />
          {!isCollapsed && (
            <span className="text-xs font-bold uppercase tracking-wider">Log Out</span>
          )}
        </button>
      </div>
    </div>
  );
};
