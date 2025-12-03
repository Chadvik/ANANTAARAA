import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// Components
import { Sidebar } from "./components/layout/Sidebar.jsx";
import { AuthScreen } from "./features/AuthScreen.jsx";
import { CommunityPage } from "./features/CommunityPage.jsx";
import { LandingPage } from "./features/LandingPage.jsx";
import { ScientistDashboard } from "./features/ScientistDashboard.jsx";
import { HeritageDashboard } from "./features/HeritageDashboard.jsx";
import HinduCalendar from "./features/HinduCalendar.jsx";
import Stellarium from "./features/Stellarium.jsx";
import { KundaliGenerator } from "./features/KundaliGenerator.jsx";
import { YantraDetailPage } from "./features/YantraDetailPage.jsx";
import { PlanetaryMotion } from "./features/PlanetaryMotion.jsx";
import { Glossary } from "./features/Glossary.jsx";
import { YantraComparison } from "./features/YantraComparison.jsx";
import { ProfilePage } from "./features/ProfilePage.jsx";
import { Yantra3DEditor } from "./features/Yantra3DEditor.jsx";
import { RamaYantra3DEditor } from "./features/RamaYantra3DEditor.jsx";
import { SamratYantra3DEditor } from "./features/SamratYantra3DEditor.jsx";
import { PostDetailPage } from "./features/PostDetailPage.jsx"; // Import PostDetailPage

// UI
import { DayBackground, StarField } from "./components/ui/Backgrounds.jsx";
import SmoothFollower from "./components/ui/SmoothFollower.jsx";

export default function App() {
  const [isDay, setIsDay] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, login, logout, loading: authLoading } = useAuth();

  // Determine if we should show the sidebar
  const isLanding = location.pathname === "/";
  const isLogin = location.pathname === "/login";
  const shouldShowSidebar = !isLanding && !isLogin;

  // Time-based background
  useEffect(() => {
    const hour = new Date().getHours();
    setIsDay(hour > 6 && hour < 18);
  }, []);

  if (authLoading) {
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

      {shouldShowSidebar && (
        <Sidebar
          isDay={isDay}
          toggleTime={() => setIsDay(!isDay)}
          user={user}
          onLogout={logout}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        />
      )}

      <main
        className={`bg-transparent min-h-screen transition-all duration-300 relative z-10 
          ${
            !shouldShowSidebar ? "pl-0" : isSidebarCollapsed ? "pl-20" : "pl-64"
          }`}
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthScreen onLogin={login} />} />
          <Route path="/heritage" element={<HeritageDashboard />} />
          <Route path="/scientist" element={<ScientistDashboard />} />
          <Route
            path="/scientist/yantra-comparison"
            element={<YantraComparison />}
          />
          <Route path="/scientist/:yantraId" element={<YantraDetailPage />} />
          <Route path="/calendar" element={<HinduCalendar />} />
          <Route path="/stellarium" element={<Stellarium />} />
          <Route path="/kundali" element={<KundaliGenerator />} />
          <Route path="/planetary-motion" element={<PlanetaryMotion />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/community/post/:id" element={<PostDetailPage />} />{" "}
          {/* Uncommented this line */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/yantra-3d" element={<Yantra3DEditor />} />
          <Route path="/rama-yantra-3d" element={<RamaYantra3DEditor />} />
          <Route path="/samrat-yantra-3d" element={<SamratYantra3DEditor />} />
        </Routes>
      </main>
    </div>
  );
}
