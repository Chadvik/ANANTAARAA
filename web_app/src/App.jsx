import React, { useState, useEffect } from "react";
import { Users, Star, Globe } from "lucide-react";
import { Sidebar } from "./components/layout/Sidebar";
import { LandingPage } from "./features/LandingPage";
import { ScientistDashboard } from "./features/ScientistDashboard";
import { HeritageDashboard } from "./features/HeritageDashboard";
import { HinduCalendar } from "./features/HinduCalendar";
import { DayBackground, StarField } from "./components/ui/Backgrounds";
import { useMousePosition } from "./hooks/useMousePosition";

export default function App() {
  const [mode, setMode] = useState("landing");
  const [isDay, setIsDay] = useState(true);
  const mouse = useMousePosition();

  useEffect(() => {
    const hour = new Date().getHours();
    setIsDay(hour > 6 && hour < 18);
  }, []);

  return (
    <div className="font-sans selection:bg-[#D4A574] selection:text-[#2D3E5F] bg-[#2D3E5F] cursor-none overflow-hidden min-h-screen relative">
      {/* Custom Cursor */}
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

      {/* Dynamic Backgrounds */}
      {isDay ? <DayBackground /> : <StarField />}

      {mode !== "landing" && (
        <Sidebar
          activeMode={mode}
          setMode={setMode}
          isDay={isDay}
          toggleTime={() => setIsDay(!isDay)}
        />
      )}

      <main
        className={`bg-transparent min-h-screen transition-all duration-500 relative z-10`}
      >
        {mode === "landing" && <LandingPage setMode={setMode} isDay={isDay} />}
        {mode === "heritage" && <HeritageDashboard />}
        {mode === "scientist" && <ScientistDashboard />}
        {mode === "calendar" && <HinduCalendar />}

        {mode === "community" && (
          <div className="pl-64 h-screen flex items-center justify-center text-white">
            <div className="text-center">
              <Users
                size={64}
                className="mx-auto text-[#D4A574] mb-4 opacity-50 animate-float"
              />
              <h2 className="text-2xl font-bold">Community Forum</h2>
              <p className="text-white/50">Coming Soon in Prototype</p>
            </div>
          </div>
        )}
        {mode === "kundali" && (
          <div className="pl-64 h-screen flex items-center justify-center text-white">
            <div className="text-center">
              <Star
                size={64}
                className="mx-auto text-[#D4A574] mb-4 opacity-50 animate-float"
              />
              <h2 className="text-2xl font-bold">Kundali Generator</h2>
              <p className="text-white/50">Coming Soon in Prototype</p>
            </div>
          </div>
        )}
        {mode === "stellarium" && (
          <div className="pl-64 h-screen flex items-center justify-center text-white">
            <div className="text-center">
              <Globe
                size={64}
                className="mx-auto text-[#D4A574] mb-4 opacity-50 animate-float"
              />
              <h2 className="text-2xl font-bold">Stellarium Sky</h2>
              <p className="text-white/50">Coming Soon in Prototype</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}