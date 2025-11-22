import React, { useState } from "react";
import {
  Compass,
  Users,
  Scan,
  Wind,
  Mic,
  Triangle,
  Menu,
  ArrowRightLeft,
  GraduationCap,
  Box,
} from "lucide-react";
import * as CONSTANTS from "./data/constants";
import * as SHARED from "./components/ui/Shared";
import * as NAVIGATION from "./components/layout/Navigation";
import {
  OnboardingScreen,
  HeritageExplorer,
  ScientistMode,
  Community,
  Placeholders,
} from "./features/Screens";
import { YantraDetail } from "./features/YantraDetail";

export default function App() {
  const [view, setView] = useState("onboarding");
  const [mode, setMode] = useState("heritage");
  const [tab, setTab] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedYantra, setSelectedYantra] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleModeSwitch = (newMode) => {
    setIsLoading(true);
    setTimeout(() => {
      setMode(newMode);
      setTab("home");
      setSelectedYantra(null);
      setIsLoading(false);
    }, 800);
  };

  const toggleMode = () =>
    handleModeSwitch(mode === "heritage" ? "scientist" : "heritage");

  const handleStart = (m) => {
    setIsLoading(true);
    setTimeout(() => {
      setMode(m);
      setView("app");
      setTab("home");
      setIsLoading(false);
    }, 600);
  };

  const isHeritage = mode === "heritage";

  if (view === "onboarding")
    return <OnboardingScreen onNavigate={handleStart} />;

  if (isLoading)
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#2D3E5F] z-50">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-[#D4A574]/30 border-t-[#D4A574] rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <SHARED.GoldLogo size={24} />
          </div>
        </div>
        <p className="text-[#D4A574] mt-4 text-xs font-bold uppercase tracking-widest animate-pulse">
          Initializing {mode === "heritage" ? "Explorer" : "Lab"}...
        </p>
      </div>
    );

  const renderContent = () => {
    if (selectedYantra)
      return (
        <YantraDetail
          yantra={selectedYantra}
          onBack={() => setSelectedYantra(null)}
        />
      );
    if (tab === "home")
      return isHeritage ? (
        <HeritageExplorer onChangeTab={setTab} />
      ) : (
        <ScientistMode onChangeTab={setTab} onOpenDetail={setSelectedYantra} />
      );
    if (tab === "community") return <Community />;
    if (tab === "arvr") return <Placeholders.ARVR />;
    if (tab === "classroom") return <Placeholders.Classroom />;
    if (tab === "compare") return <Placeholders.Compare />;
    if (tab === "profile")
      return (
        <div className="text-white p-6 text-center pt-20">Profile Settings</div>
      );
    if (tab === "docs")
      return <div className="text-white p-6 text-center pt-20">Docs</div>;
    return null;
  };

  return (
    // UPDATED: Removed max-w-md and mx-auto, added w-full
    <div
      className="min-h-screen w-full relative shadow-2xl overflow-hidden font-sans flex flex-col"
      style={{ backgroundColor: CONSTANTS.COLORS.deepNavy }}
    >
      <NAVIGATION.SideMenu
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        mode={mode}
        onNavigate={(t) => {
          setTab(t);
          setMenuOpen(false);
        }}
      />

      {!selectedYantra && (
        <header
          className="px-6 py-4 flex justify-between items-center sticky top-0 z-40 backdrop-blur-xl border-b border-white/5 transition-all duration-300"
          style={{ backgroundColor: `${CONSTANTS.COLORS.deepNavy}CC` }}
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMenuOpen(true)}
              className="p-2 -ml-2 text-[#D4A574] active:scale-90 transition-transform md:hidden"
            >
              <Menu size={24} />
            </button>
            <div
              className="flex items-center space-x-2 cursor-pointer group"
              onClick={() => setView("onboarding")}
            >
              <Triangle
                size={18}
                className="text-[#D4A574] rotate-180 fill-[#D4A574] group-hover:scale-110 transition-transform"
              />
              <h1 className="font-serif font-bold text-lg tracking-widest text-white group-hover:text-[#D4A574] transition-colors">
                ANANTAARAA
              </h1>
            </div>
          </div>

          {/* NEW: Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <button
              onClick={() => setTab("home")}
              className={`text-sm font-bold uppercase tracking-wider ${
                tab === "home"
                  ? "text-[#D4A574]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setTab("community")}
              className={`text-sm font-bold uppercase tracking-wider ${
                tab === "community"
                  ? "text-[#D4A574]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              Community
            </button>
            <button
              onClick={() => setTab("arvr")}
              className={`text-sm font-bold uppercase tracking-wider ${
                tab === "arvr"
                  ? "text-[#D4A574]"
                  : "text-white/60 hover:text-white"
              }`}
            >
              AR/VR
            </button>
            {isHeritage ? (
              <button
                onClick={() => setTab("classroom")}
                className={`text-sm font-bold uppercase tracking-wider ${
                  tab === "classroom"
                    ? "text-[#D4A574]"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Classroom
              </button>
            ) : (
              <button
                onClick={() => setTab("compare")}
                className={`text-sm font-bold uppercase tracking-wider ${
                  tab === "compare"
                    ? "text-[#D4A574]"
                    : "text-white/60 hover:text-white"
                }`}
              >
                Compare
              </button>
            )}
          </div>

          <button
            onClick={toggleMode}
            className="px-3 py-1 rounded-full bg-[#3D4E6F] border border-[#D4A574]/20 flex items-center gap-2 active:scale-95 transition-transform hover:bg-[#4a5d82]"
          >
            <div
              className={`w-2 h-2 rounded-full transition-colors ${
                isHeritage ? "bg-[#D4A574]" : "bg-[#06B6D4]"
              }`}
            ></div>
            <span className="text-[10px] font-bold uppercase text-white/80">
              {mode}
            </span>
          </button>
        </header>
      )}

      <main className="flex-1 overflow-y-auto scrollbar-hide bg-[#2D3E5F] relative">
        {/* NEW: Centered container for content so it doesn't stretch too wide on huge screens */}
        <div className="max-w-7xl mx-auto w-full">{renderContent()}</div>
        {/* Reduced bottom spacer for desktop */}
        <div className="h-24 md:h-0"></div>
      </main>

      <button
        className="fixed bottom-24 right-5 md:bottom-10 md:right-10 p-4 rounded-full shadow-2xl z-40 transition-transform hover:scale-110 active:scale-90 group"
        style={{
          background: `linear-gradient(135deg, ${CONSTANTS.COLORS.gold}, ${CONSTANTS.COLORS.copper})`,
        }}
      >
        <Mic size={24} className="text-[#2D3E5F] group-hover:animate-pulse" />
      </button>

      {/* UPDATED: Added md:hidden to hide this bottom bar on desktop */}
      {!selectedYantra && (
        <div className="fixed bottom-5 left-5 right-5 z-50 max-w-md mx-auto md:hidden">
          <div
            className="backdrop-blur-xl rounded-3xl px-2 py-3 flex justify-between items-center relative shadow-2xl transition-transform duration-300 ease-out translate-y-0"
            style={{
              backgroundColor: "rgba(45, 62, 95, 0.9)",
              border: `1px solid ${CONSTANTS.COLORS.glassBorder}`,
            }}
          >
            <div className="flex-1 flex justify-around">
              <NAVIGATION.NavButton
                icon={Compass}
                label="Home"
                active={tab === "home"}
                onClick={() => setTab("home")}
                color={CONSTANTS.COLORS.gold}
              />
              <NAVIGATION.NavButton
                icon={Users}
                label="Social"
                active={tab === "community"}
                onClick={() => setTab("community")}
                color={CONSTANTS.COLORS.gold}
              />
            </div>
            <div className="relative -top-8 mx-1">
              <div className="absolute inset-0 bg-[#2D3E5F] rounded-full -m-2"></div>
              <button
                className="relative w-16 h-16 rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-transform active:scale-90 z-10 border-4 border-[#2D3E5F] group hover:-translate-y-1"
                style={{
                  background: `linear-gradient(135deg, ${
                    CONSTANTS.COLORS.gold
                  }, ${isHeritage ? CONSTANTS.COLORS.copper : "#06B6D4"})`,
                }}
              >
                {isHeritage ? (
                  <Scan
                    size={28}
                    className="text-[#2D3E5F] group-hover:rotate-90 transition-transform duration-500"
                  />
                ) : (
                  <Wind
                    size={28}
                    className="text-white group-hover:spin-slow transition-transform"
                  />
                )}
              </button>
            </div>
            <div className="flex-1 flex justify-around">
              <NAVIGATION.NavButton
                icon={Box}
                label="AR/VR"
                active={tab === "arvr"}
                onClick={() => setTab("arvr")}
                color={CONSTANTS.COLORS.gold}
              />
              {isHeritage ? (
                <NAVIGATION.NavButton
                  icon={GraduationCap}
                  label="Class"
                  active={tab === "classroom"}
                  onClick={() => setTab("classroom")}
                  color={CONSTANTS.COLORS.gold}
                />
              ) : (
                <NAVIGATION.NavButton
                  icon={ArrowRightLeft}
                  label="Compare"
                  active={tab === "compare"}
                  onClick={() => setTab("compare")}
                  color={CONSTANTS.COLORS.gold}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
