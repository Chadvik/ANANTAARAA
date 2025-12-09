import React, { useState, useEffect } from "react";
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";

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
import { CommunityPage } from "./features/CommunityPage.jsx";
import { LibraryPage } from "./features/LibraryPage.jsx";


// 3D Editors
import { SamratYantra3DEditor } from "./features/SamratYantra3DEditor.jsx";
import { RamaYantra3DEditor } from "./features/RamaYantra3DEditor.jsx";
import { Yantra3DEditor } from "./features/Yantra3DEditor.jsx";
import { YantraComparison } from "./features/YantraComparison.jsx";

// Admin Components
import { AdminLayout } from "./features/admin/AdminLayout.jsx";
import { AdminHome } from "./features/admin/AdminHome.jsx";
import { YantraManager } from "./features/admin/YantraManager.jsx";
import { UserManager } from "./features/admin/UserManager.jsx";
import { CommunityModerator } from "./features/admin/CommunityModerator.jsx";
import { GlossaryManager } from "./features/admin/GlossaryManager.jsx"; 
import { LibraryManager } from "./features/admin/LibraryManager.jsx";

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

// Placeholder for Classroom (Coming Soon)
const ClassroomPage = () => (
  <div className="h-screen flex items-center justify-center text-white px-6">
    <div className="text-center">
      <BookOpen size={64} className="mx-auto text-[#D4A574] mb-4 opacity-50 animate-float" />
      <h2 className="text-2xl font-bold">Ancient Wisdom Classroom</h2>
      <p className="text-white/50">Curriculum Coming Soon</p>
    </div>
  </div>
);

export default function App() {
  const [isDay, setIsDay] = useState(true);
  const [user, setUser] = useState(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // NEW: App Mode State ('heritage' | 'scientific' | null)
  // Saved in sessionStorage so refresh keeps you in the same mode
  const [appMode, setAppMode] = useState(() => sessionStorage.getItem("appMode") || null);

  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === "/";
  const isLogin = location.pathname === "/login";
  const isAdmin = location.pathname.startsWith("/admin");
  
  // Sidebar is shown ONLY if:
  // 1. Not Landing Page
  // 2. Not Login Page
  // 3. Not Admin Page
  // 4. User has selected a Mode (appMode is not null)
  const shouldShowSidebar = !isLanding && !isLogin && !isAdmin && appMode !== null;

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

  // Persist mode changes
  useEffect(() => {
    if (appMode) {
      sessionStorage.setItem("appMode", appMode);
    } else {
      sessionStorage.removeItem("appMode");
    }
  }, [appMode]);

  const handleLogin = (userData) => {
    saveSession(userData);
    setUser(userData);
    
    if (userData.role === 'Admin') {
        navigate("/admin");
    } else {
        navigate("/");
    }
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setAppMode(null);
    navigate("/login");
  };

  // Called from Landing Page to set mode
  const handleModeSelect = (mode) => {
    setAppMode(mode);
    if (mode === 'heritage') navigate('/heritage');
    if (mode === 'scientific') navigate('/scientist');
  };

  // Called from Sidebar "Exit" button (via logo click)
  const handleExitMode = () => {
    setAppMode(null);
    navigate('/');
  };

  // NEW: Called from Sidebar "Switch" button
  const handleSwitchMode = () => {
    const newMode = appMode === 'heritage' ? 'scientific' : 'heritage';
    setAppMode(newMode);
    if (newMode === 'heritage') navigate('/heritage');
    if (newMode === 'scientific') navigate('/scientist');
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
          appMode={appMode}          // Pass current mode
          onExitMode={handleExitMode} // Pass exit handler (for logo)
          onSwitchMode={handleSwitchMode} // NEW: Pass switch handler
        />
      )}

      <main 
        className={`bg-transparent min-h-screen transition-all duration-300 relative z-10 
          ${!shouldShowSidebar ? "pl-0" : isSidebarCollapsed ? "pl-20" : "pl-64"}`}
      >
        <Routes>
          <Route path="/" element={<LandingPage onSelectMode={handleModeSelect} userName={user?.name} />} />
          <Route path="/login" element={<AuthScreen onLogin={handleLogin} />} /> 
          
          <Route path="/heritage" element={<HeritageDashboard />} />
          <Route path="/scientist" element={<ScientistDashboard />} />
          <Route path="/scientist/:yantraId" element={<YantraDetailPage />} />
          
          <Route path="/calendar" element={<HinduCalendar />} />
          <Route path="/stellarium" element={<Stellarium />} />
          <Route path="/kundali" element={<KundaliGenerator />} />
          <Route path="/planetary-motion" element={<PlanetaryMotion />} />
          <Route path="/glossary" element={<Glossary />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/classroom" element={<ClassroomPage />} />
          <Route path="/library" element={<LibraryPage />} />

          {/* 3D Builders */}
          <Route path="/samrat-yantra-3d" element={<SamratYantra3DEditor />} />
          <Route path="/rama-yantra-3d" element={<RamaYantra3DEditor />} />
          <Route path="/yantra-3d" element={<Yantra3DEditor />} />
          <Route path="/scientist/yantra-comparison" element={<YantraComparison />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminHome />} />
            <Route path="yantras" element={<YantraManager />} />
            <Route path="community" element={<CommunityModerator />} />
            <Route path="users" element={<UserManager />} />
            <Route path="glossary" element={<GlossaryManager />} />
            <Route path="library" element={<LibraryManager />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}