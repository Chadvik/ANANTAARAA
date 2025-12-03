import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Compass,
  Atom,
  Star,
  Users,
  Globe,
  Sun,
  Moon,
  Triangle,
  Settings,
  Calendar,
  LogOut,
  User,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  GitCompare,
  Box,
  Cylinder
} from "lucide-react";
import { MagneticButton, Levitating } from "../ui/Shared";
import { COLORS } from "../../data/constants";

const SidebarItem = ({
  icon: Icon,
  label,
  active,
  onClick,
  color = COLORS.gold,
  isCollapsed,
}) => (
  <MagneticButton onClick={onClick} className="w-full">
    <div
      className={`w-full flex items-center ${
        isCollapsed ? "justify-center px-2" : "gap-3 px-4"
      } py-3 rounded-xl text-sm font-medium transition-all duration-300 group relative overflow-hidden ${
        active
          ? "bg-white/10 text-white shadow-lg backdrop-blur-sm border border-white/5"
          : "text-white/60 hover:text-white hover:bg-white/5"
      }`}
    >
      {active && !isCollapsed && (
        <div
          className="absolute left-0 top-0 bottom-0 w-1"
          style={{ backgroundColor: color }}
        ></div>
      )}

      <Icon
        size={20}
        className={`transition-all duration-300 ${
          active ? "scale-110" : "group-hover:scale-110"
        }`}
        style={{ color: active ? color : undefined }}
      />

      {!isCollapsed && (
        <span className="relative z-10 whitespace-nowrap animate-fade-in">
          {label}
        </span>
      )}

      {isCollapsed && (
        <div className="absolute left-full ml-4 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 whitespace-nowrap border border-white/10">
          {label}
        </div>
      )}

      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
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
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  // Navigate to profile on click
  const handleProfileClick = () => {
    navigate("/profile");
  };

  return (
    <div
      className={`h-screen fixed left-0 top-0 flex flex-col border-r border-white/5 z-50 bg-[#1E293B] transition-all duration-300 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Header Logo */}
      <div className="relative border-b border-white/5">
        <div
          className={`p-6 flex items-center ${
            isCollapsed ? "justify-center" : "gap-3"
          } cursor-pointer hover:bg-white/5 transition-colors group`}
          onClick={() => navigate("/")}
        >
          <Levitating delay={0.5}>
            <div className="relative w-8 h-8 flex items-center justify-center animate-float">
              <Triangle
                className="text-[#D4A574] rotate-180 absolute inset-0 m-auto fill-[#D4A574]/20 transition-transform duration-700 group-hover:rotate-[540deg]"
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
              <p className="text-[9px] text-[#D4A574] uppercase tracking-widest whitespace-nowrap">
                Web Platform
              </p>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="absolute -right-3 top-8 bg-[#D4A574] text-[#1E293B] w-6 h-6 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform z-50 border border-[#1E293B]"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 py-6 px-3 space-y-2 overflow-y-auto scrollbar-hide overflow-x-hidden">
        {[
          {
            path: "/heritage",
            icon: Compass,
            label: "Heritage Explorer",
            color: COLORS.gold,
          },
          {
            path: "/scientist",
            icon: Atom,
            label: "Scientist Lab",
            color: COLORS.cyan,
          },
          {
            path: "/calendar",
            icon: Calendar,
            label: "Hindu Calendar",
            color: "#F472B6",
          },
          {
            path: "/stellarium",
            icon: Globe,
            label: "Stellarium Sky",
            color: "#60A5FA",
          },
          {
            path: "/kundali",
            icon: Star,
            label: "Kundali Generator",
            color: "#A855F7",
          },
          {
            path: "/glossary",
            icon: BookOpen,
            label: "Glossary",
            color: "#F59E0B",
          },
          {
            path: "/community",
            icon: Users,
            label: "Community Forum",
            color: "white",
          },
          { path: "/heritage", icon: Compass, label: "Heritage Explorer", color: COLORS.gold },
          { path: "/scientist", icon: Atom, label: "Scientist Lab", color: COLORS.cyan },
          { path: "/scientist/yantra-comparison", icon: GitCompare, label: "Yantra Comparison", color: COLORS.cyan },
          { path: "/calendar", icon: Calendar, label: "Hindu Calendar", color: "#F472B6" },
          { path: "/stellarium", icon: Globe, label: "Stellarium Sky", color: "#60A5FA" },
          { path: "/kundali", icon: Star, label: "Kundali Generator", color: "#A855F7" },
          { path: "/glossary", icon: BookOpen, label: "Glossary", color: "#F59E0B" },
          { path: "/yantra-3d", icon: Box, label: "Shanku Yantra Builder", color: "#10B981" },
          { path: "/rama-yantra-3d", icon: Cylinder, label: "Rama Yantra Builder", color: "#8B5CF6" },
          { path: "/samrat-yantra-3d", icon: Triangle, label: "Samrat Yantra Builder", color: "#FFBA4A" },
          { path: "/community", icon: Users, label: "Community Forum", color: "white" },
        ].map((item, i) => (
          <div
            key={item.path}
            className="animate-slide-up"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <SidebarItem
              icon={item.icon}
              label={item.label}
              active={isActive(item.path)}
              onClick={() => navigate(item.path)}
              color={item.color}
              isCollapsed={isCollapsed}
            />
          </div>
        ))}
      </div>

      {/* User Profile & Settings */}
      <div className="p-4 border-t border-white/5 bg-black/20">
        <div
          className={`flex items-center ${
            isCollapsed ? "justify-center" : "justify-between"
          } mb-4 px-2`}
        >
          {!isCollapsed && (
            <span className="text-[10px] text-white/40 font-bold uppercase animate-fade-in">
              Atmosphere
            </span>
          )}
          <button
            onClick={toggleTime}
            className={`rounded-full flex items-center transition-colors ${
              isCollapsed
                ? "w-8 h-8 justify-center bg-white/5"
                : "w-10 h-5 p-0.5"
            } ${!isCollapsed && (isDay ? "bg-[#D4A574]" : "bg-[#3D4E6F]")}`}
          >
            {isCollapsed ? (
              isDay ? (
                <Sun size={14} className="text-[#D4A574]" />
              ) : (
                <Moon size={14} className="text-white" />
              )
            ) : (
              <div
                className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform flex items-center justify-center ${
                  isDay ? "translate-x-5" : "translate-x-0"
                }`}
              >
                {isDay ? (
                  <Sun size={10} className="text-[#D4A574]" />
                ) : (
                  <Moon size={10} className="text-[#2D3E5F]" />
                )}
              </div>
            )}
          </button>
        </div>

        {/* CLICKABLE PROFILE SECTION */}
        <div
          onClick={handleProfileClick}
          className={`flex items-center ${
            isCollapsed ? "justify-center" : "gap-3"
          } p-2 rounded-xl hover:bg-white/10 cursor-pointer transition-all group mb-2 border border-transparent hover:border-white/10`}
          title="View Profile"
        >
          <div className="w-10 h-10 min-w-[2.5rem] rounded-full bg-[#D4A574] flex items-center justify-center text-[#2D3E5F] font-bold shadow-lg overflow-hidden relative">
            {user?.profilePic ? (
              <img
                src={user.profilePic}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={18} />
            )}
          </div>

          {!isCollapsed && (
            <>
              <div className="flex-1 min-w-0 animate-fade-in">
                <p className="text-sm font-bold text-white truncate group-hover:text-[#D4A574] transition-colors">
                  {user?.name || "Guest"}
                </p>
                <p className="text-xs text-white/50 truncate">
                  {user?.role || "Visitor"}
                </p>
              </div>
              <Settings
                size={16}
                className="text-white/40 group-hover:text-white group-hover:rotate-90 transition-all duration-500"
              />
            </>
          )}
        </div>

        <button
          onClick={onLogout}
          className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg bg-red-500/10 text-red-400 text-xs font-bold hover:bg-red-500/20 transition-colors ${
            isCollapsed ? "aspect-square p-0" : ""
          }`}
          title="Log Out"
        >
          <LogOut size={isCollapsed ? 16 : 12} />
          {!isCollapsed && "Log Out"}
        </button>
      </div>
    </div>
  );
};
