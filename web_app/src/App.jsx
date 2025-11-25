import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Users, Star as StarIcon, Globe, Menu } from "lucide-react";

// Components
import { Sidebar } from "./components/layout/Sidebar";
import { AuthScreen } from "./features/AuthScreen"; // Import Auth
import { LandingPage } from "./features/LandingPage";
import { ScientistDashboard } from "./features/ScientistDashboard";
import { HeritageDashboard } from "./features/HeritageDashboard";
import HinduCalendar from "./features/HinduCalendar";
import Stellarium from "./features/Stellarium";
import { KundaliGenerator } from "./features/KundaliGenerator";
import { YantraDetailPage } from "./features/YantraDetailPage";

// UI
import { DayBackground, StarField } from "./components/ui/Backgrounds";
import SmoothFollower from "./components/ui/SmoothFollower";

// Session utilities
import {
  saveSession,
  loadSession,
  clearSession,
  refreshSession,
} from "./utils/sessionStorage";

export default function App() {
  const [isDay, setIsDay] = useState(true);
  const [user, setUser] = useState(null); // User Authentication State
  const [isLoadingSession, setIsLoadingSession] = useState(true); // Loading state for session check
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);


  const location = useLocation();

  // Auto‑collapse sidebar on initial load of Scientist or Heritage pages
  useEffect(() => {
    if (location.pathname.startsWith('/scientist') || location.pathname.startsWith('/heritage')) {
      setIsSidebarCollapsed(true);
    } else {
      setIsSidebarCollapsed(false);
    }
  }, [location]);
  const navigate = useNavigate();

  // Auto‑collapse sidebar when a yantra detail page is opened
  useEffect(() => {
    if (location.pathname.startsWith('/scientist/') && !isSidebarCollapsed) {
      setIsSidebarCollapsed(true);
    }
  }, [location]);

  // Determine if we are on the landing page to hide/show Sidebar
  const isLanding = location.pathname === "/";

  // Load session from localStorage on mount
  useEffect(() => {
    const userData = loadSession();
    if (userData) {
      setUser(userData);
    }
    setIsLoadingSession(false);
  }, []);

  // Refresh session timestamp periodically while user is active (every 5 minutes)
  useEffect(() => {
    if (!user) return;

    // Refresh immediately and then every 5 minutes
    refreshSession();
    const interval = setInterval(() => {
      refreshSession();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const hour = new Date().getHours();
    setIsDay(hour > 6 && hour < 18);
  }, []);

  // --- Handlers ---
  const handleLogin = (userData) => {
    // Save user session to localStorage
    saveSession(userData);
    setUser(userData);
    navigate("/"); // Go to landing page after login
  };

  const handleLogout = () => {
    // Clear session from localStorage
    clearSession();
    setUser(null);
    navigate("/");
  };

  // Show loading state while checking session
  if (isLoadingSession) {
    return (
      <div className="font-sans selection:bg-[#D4A574] selection:text-[#2D3E5F] bg-[#2D3E5F] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#D4A574] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Loading session...</p>
        </div>
      </div>
    );
  }
  return (
    <div className="font-sans selection:bg-[#D4A574] selection:text-[#2D3E5F] bg-[#2D3E5F] cursor-none overflow-hidden min-h-screen relative">

      {/* --- CUSTOM CURSOR --- */}
      <SmoothFollower />

      {/* --- DYNAMIC BACKGROUND --- */}
      {isDay ? <DayBackground /> : <StarField />}

      {/* --- SIDEBAR (Hidden on Landing Page) --- */}
      {!isLanding && (
        <>
          <Sidebar
            isDay={isDay}
            toggleTime={() => setIsDay(!isDay)}
            user={user}
            onLogout={handleLogout}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          />
          {isSidebarCollapsed && (
            <button
              onClick={() => setIsSidebarCollapsed(false)}
              className="fixed top-6 left-6 z-40 bg-[#06B6D4] text-white w-10 h-10 rounded-full shadow-lg hover:bg-[#0891b2] transition-colors flex items-center justify-center"
              aria-label="Expand sidebar"
            >
              <Menu size={18} />
            </button>
          )}
        </>
      )}

      {/* --- ROUTING --- */}
      <main className={`bg-transparent min-h-screen transition-all duration-500 relative z-10 ${isLanding ? "" : isSidebarCollapsed ? "pl-20" : "pl-64"}`}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/heritage" element={<HeritageDashboard />} />
          <Route path="/scientist" element={<ScientistDashboard />} />
          <Route path="/scientist/:yantraId" element={<YantraDetailPage />} />
          <Route path="/calendar" element={<HinduCalendar />} />
          <Route path="/stellarium" element={<Stellarium />} />
          <Route path="/kundali" element={<KundaliGenerator />} />

          {/* Placeholder Routes */}
          <Route path="/community" element={<PlaceholderPage title="Community Forum" icon={Users} />} />
        </Routes>
      </main>
    </div>
  );
}

// Helper component for "Coming Soon" pages
const PlaceholderPage = ({ title, icon: Icon }) => (
  <div className="h-screen flex items-center justify-center text-white px-6">
    <div className="text-center">
      <Icon size={64} className="mx-auto text-[#D4A574] mb-4 opacity-50 animate-float" />
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="text-white/50">Coming Soon in Prototype</p>
    </div>
  </div>
);
