import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Users, Star as StarIcon, Globe } from "lucide-react";

// Components
import { Sidebar } from "./components/layout/Sidebar";
import { AuthScreen } from "./features/AuthScreen"; // Import Auth
import { LandingPage } from "./features/LandingPage";
import { ScientistDashboard } from "./features/ScientistDashboard";
import { HeritageDashboard } from "./features/HeritageDashboard";
import HinduCalendar from "./features/HinduCalendar";
import Stellarium from "./features/Stellarium";
import { KundaliGenerator } from "./features/KundaliGenerator";

// UI
import { DayBackground, StarField } from "./components/ui/Backgrounds";
import { useMousePosition } from "./hooks/useMousePosition";

export default function App() {
  const [isDay, setIsDay] = useState(true);
  const [user, setUser] = useState(null); // User Authentication State

  const mouse = useMousePosition();
  const location = useLocation();
  const navigate = useNavigate();

  // Determine if we are on the landing page to hide/show Sidebar
  const isLanding = location.pathname === "/";

  useEffect(() => {
    const hour = new Date().getHours();
    setIsDay(hour > 6 && hour < 18);
  }, []);

  // --- Handlers ---
  const handleLogin = (userData) => {
    setUser(userData);
    navigate("/"); // Go to landing page after login
  };

  const handleLogout = () => {
    setUser(null);
    navigate("/");
  };

  // If not logged in, show Auth Screen immediately
  if (!user) {
    return (
      <div className="font-sans selection:bg-[#D4A574] selection:text-[#2D3E5F] cursor-none">
        <div
            className="fixed w-8 h-8 border border-[#D4A574] rounded-full pointer-events-none z-[9999] transition-transform duration-75 ease-out flex items-center justify-center mix-blend-difference"
            style={{ left: mouse.x, top: mouse.y, transform: "translate(-50%, -50%)" }}
        >
            <div className="w-1 h-1 bg-[#D4A574] rounded-full"></div>
        </div>
        <AuthScreen onLogin={handleLogin} />
      </div>
    );
  }

  // Main App Logic
  return (
    <div className="font-sans selection:bg-[#D4A574] selection:text-[#2D3E5F] bg-[#2D3E5F] cursor-none overflow-hidden min-h-screen relative">
      
      {/* --- CUSTOM CURSOR --- */}
      <div
        className="fixed w-8 h-8 border border-[#D4A574] rounded-full pointer-events-none z-[9999] transition-transform duration-75 ease-out flex items-center justify-center mix-blend-difference"
        style={{
          left: mouse.x,
          top: mouse.y,
          transform: "translate(-50%, -50%)",
        }}
      >
        <div className="w-1 h-1 bg-[#D4A574] rounded-full"></div>
      </div>
      <div
        className="fixed w-96 h-96 bg-[#06B6D4] rounded-full pointer-events-none z-[1] blur-[150px] opacity-10 transition-transform duration-500 ease-out"
        style={{
          left: mouse.x,
          top: mouse.y,
          transform: "translate(-50%, -50%)",
        }}
      ></div>

      {/* --- DYNAMIC BACKGROUND --- */}
      {isDay ? <DayBackground /> : <StarField />}

      {/* --- SIDEBAR (Hidden on Landing Page) --- */}
      {!isLanding && (
        <Sidebar
          isDay={isDay}
          toggleTime={() => setIsDay(!isDay)}
          user={user} // Pass user info
          onLogout={handleLogout} // Pass logout handler
        />
      )}

      {/* --- ROUTING --- */}
      <main className={`bg-transparent min-h-screen transition-all duration-500 relative z-10`}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/heritage" element={<HeritageDashboard />} />
          <Route path="/scientist" element={<ScientistDashboard />} />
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
  <div className="pl-64 h-screen flex items-center justify-center text-white">
    <div className="text-center">
      <Icon size={64} className="mx-auto text-[#D4A574] mb-4 opacity-50 animate-float" />
      <h2 className="text-2xl font-bold">{title}</h2>
      <p className="text-white/50">Coming Soon in Prototype</p>
    </div>
  </div>
);