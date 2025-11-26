import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Users, Menu } from "lucide-react";
// check changes
// Components
import { Sidebar } from "./components/layout/Sidebar.jsx";
import { AuthScreen } from "./features/AuthScreen.jsx"; 
import { LandingPage } from "./features/LandingPage.jsx";
import { ScientistDashboard } from "./features/ScientistDashboard.jsx";
import { HeritageDashboard } from "./features/HeritageDashboard.jsx";
import HinduCalendar from "./features/HinduCalendar.jsx";
import Stellarium from "./features/Stellarium.jsx";
import { KundaliGenerator } from "./features/KundaliGenerator.jsx";
import { YantraDetailPage } from "./features/YantraDetailPage.jsx";
import { PlanetaryMotion } from "./features/PlanetaryMotion.jsx";
import { Glossary } from "./features/Glossary.jsx";

// UI
import { DayBackground, StarField } from "./components/ui/Backgrounds.jsx";
import SmoothFollower from "./components/ui/SmoothFollower.jsx";

// Session utilities
import {
  saveSession,
  loadSession,
  clearSession,
  refreshSession,
} from "./utils/sessionStorage.js";

// Placeholder Component (kept only once)
const PlaceholderPage = ({ title, icon: Icon }) => (
  <div className="h-screen flex items-center justify-center text-white px-6">
    <div className="text-center">
      <Icon size={64} className="mx-auto text-[#D4A574] mb-4 opacity-50 animate-float" />
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="text-white/50">Coming Soon in Prototype</p>
    </div>
  </div>
);

export default function App() {
  const [isDay, setIsDay] = useState(true);
  const [user, setUser] = useState(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  // Sidebar auto collapse
  useEffect(() => {
    const shouldCollapse =
      location.pathname.startsWith("/scientist") ||
      location.pathname.startsWith("/heritage");

    setIsSidebarCollapsed(shouldCollapse);
  }, [location]);

  const isLanding = location.pathname === "/";

  // Session management
  useEffect(() => {
    const userData = loadSession();
    if (userData) setUser(userData);
    setIsLoadingSession(false);
  }, []);

  useEffect(() => {
    if (!user) return;
    refreshSession();
    const interval = setInterval(refreshSession, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user]);

  // Time-based background
  useEffect(() => {
    const hour = new Date().getHours();
    setIsDay(hour > 6 && hour < 18);
  }, []);

  const handleLogin = (userData) => {
    saveSession(userData);
    setUser(userData);
    navigate("/");
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    navigate("/");
  };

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

      <SmoothFollower />

      {isDay ? <DayBackground /> : <StarField />}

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

      <main className={`bg-transparent min-h-screen transition-all duration-500 relative z-10 ${isLanding ? "" : isSidebarCollapsed ? "pl-20" : "pl-64"}`}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthScreen onLogin={handleLogin} />} /> 
          <Route path="/heritage" element={<HeritageDashboard />} />
          <Route path="/scientist" element={<ScientistDashboard />} />
          <Route path="/scientist/:yantraId" element={<YantraDetailPage />} />
          <Route path="/calendar" element={<HinduCalendar />} />
          <Route path="/stellarium" element={<Stellarium />} />
          <Route path="/kundali" element={<KundaliGenerator />} />
          <Route path="/planetary-motion" element={<PlanetaryMotion />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/community" element={<PlaceholderPage title="Community Forum" icon={Users} />} />
        </Routes>
      </main>
    </div>
  );
}
