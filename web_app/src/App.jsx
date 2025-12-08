import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { Users } from "lucide-react";

// Components
import { Sidebar } from "./components/layout/Sidebar.jsx";
import { AuthScreen } from "./features/AuthScreen.jsx"; 
import { LandingPage } from "./features/LandingPage.jsx";
import { ScientistDashboard } from "./features/ScientistDashboard.jsx";
import { HeritageDashboard } from "./features/HeritageDashboard.jsx";
import { HinduCalendar } from "./features/HinduCalendar.jsx";
import Stellarium from "./features/Stellarium.jsx";
import { KundaliGenerator } from "./features/KundaliGenerator.jsx";
import { YantraDetailPage } from "./features/YantraDetailPage.jsx";
import { PlanetaryMotion } from "./features/PlanetaryMotion.jsx";
import { Glossary } from "./features/Glossary.jsx";
import { CommunityPage } from "./features/CommunityPage.jsx";
import { YantraComparison } from "./features/YantraComparison.jsx";
import { ProfilePage } from "./features/ProfilePage.jsx";
import { Yantra3DEditor } from "./features/Yantra3DEditor.jsx";
import { RamaYantra3DEditor } from "./features/RamaYantra3DEditor.jsx";
import { SamratYantra3DEditor } from "./features/SamratYantra3DEditor.jsx";
import { PostDetailPage } from "./features/PostDetailPage.jsx";

// Admin Components
import { AdminLayout } from "./features/admin/AdminLayout.jsx";
import { YantraManager } from "./features/admin/YantraManager.jsx";
import { UserManager } from "./features/admin/UserManager.jsx";
import { CommunityModerator } from "./features/admin/CommunityModerator.jsx";
import { GlossaryManager } from "./features/admin/GlossaryManager.jsx";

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

// Placeholder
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

  const isLanding = location.pathname === "/";
  const isLogin = location.pathname === "/login";
  const isAdmin = location.pathname.startsWith("/admin");
  const shouldShowSidebar = !isLanding && !isLogin && !isAdmin;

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

  useEffect(() => {
    const hour = new Date().getHours();
    setIsDay(hour > 6 && hour < 18);
  }, []);

  const handleLogin = (userData) => {
    saveSession(userData);
    setUser(userData);
    
    // REDIRECT LOGIC
    if (userData.role === 'Admin') {
        navigate("/admin");
    } else {
        navigate("/");
    }
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    navigate("/login");
  };

  if (isLoadingSession) {
    return (
      <div className="font-sans bg-[#2D3E5F] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#D4A574] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/60 text-sm">Loading session...</p>
        </div>
      </div>
    );
  }

  const containerClass = `font-sans selection:bg-[#D4A574] selection:text-[#2D3E5F] bg-[#2D3E5F] min-h-screen relative overflow-hidden ${
    !isAdmin ? "cursor-none" : ""
  }`;

  return (
    <div className={containerClass}>

      {!isAdmin && <SmoothFollower />}
      {!isAdmin && (isDay ? <DayBackground /> : <StarField />)}

      {shouldShowSidebar && (
        <Sidebar
          isDay={isDay}
          toggleTime={() => setIsDay(!isDay)}
          user={user}
          onLogout={handleLogout}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        />
      )}

      <main 
        className={`bg-transparent min-h-screen transition-all duration-300 relative z-10 
          ${!shouldShowSidebar ? "pl-0" : isSidebarCollapsed ? "pl-20" : "pl-64"}`}
      >
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<AuthScreen onLogin={handleLogin} />} /> 
          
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
          <Route path="/community/post/:id" element={<PostDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/yantra-3d" element={<Yantra3DEditor />} />
          <Route path="/rama-yantra-3d" element={<RamaYantra3DEditor />} />
          <Route path="/samrat-yantra-3d" element={<SamratYantra3DEditor />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<div className="text-center py-20 text-white/50">Welcome to Admin Dashboard. Select a module from the sidebar.</div>} />
            <Route path="yantras" element={<YantraManager />} />
            <Route path="community" element={<CommunityModerator />} />
            <Route path="users" element={<UserManager />} />
            <Route path="glossary" element={<GlossaryManager />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}   