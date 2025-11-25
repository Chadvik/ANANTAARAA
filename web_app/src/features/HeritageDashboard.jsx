import React, { useState, memo } from "react";
import { useNavigate } from "react-router-dom";
import { Scan, Box, Moon, MapPin, Sun, Sparkles, Compass, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Header } from "../components/layout/Header";
import { SpotlightCard, WebCard } from "../components/ui/Shared";
import { YANTRAS } from "../data/constants";

// ----- Helper components (stable, defined outside the main component) -----
const FullScreenModal = memo(({ selectedYantra, yantraSrcMap, goPrev, goNext, closeFullScreen }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
    <div className="relative w-[90vw] h-[90vh] rounded-xl overflow-hidden bg-gray-900 shadow-lg">
      <iframe src={yantraSrcMap[selectedYantra]} className="w-full h-full border-0" title="Yantra Fullscreen Viewer" />
      <button
        onClick={goPrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 bg-gray-800/70 text-white rounded-full p-2 hover:bg-gray-700"
        aria-label="Previous yantra"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={goNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-800/70 text-white rounded-full p-2 hover:bg-gray-700"
        aria-label="Next yantra"
      >
        <ChevronRight size={24} />
      </button>
      <button
        onClick={closeFullScreen}
        className="absolute top-2 right-2 bg-gray-800/70 text-white rounded-full p-2 hover:bg-gray-700"
        aria-label="Close fullscreen"
      >
        <X size={24} />
      </button>
    </div>
  </div>
));

const ViewerArea = memo(({ selectedYantra, yantraSrcMap, openFullScreen, goPrev, goNext }) => (
  <div className="relative flex rounded-xl overflow-hidden shadow-lg bg-black/30">
    {/* 3D view area */}
    <div
      className="flex-1 h-[500px] cursor-pointer"
      onClick={() => openFullScreen(selectedYantra)}
    >
      <iframe src={yantraSrcMap[selectedYantra]} className="w-full h-full border-0" title="Yantra 3D Viewer" />
    </div>
    {/* Navigation arrows */}
    <button
      onClick={goPrev}
      className="absolute left-2 top-1/2 -translate-y-1/2 bg-gray-800/70 text-white rounded-full p-2 hover:bg-gray-700"
      aria-label="Previous yantra"
    >
      <ChevronLeft size={20} />
    </button>
    <button
      onClick={goNext}
      className="absolute right-2 top-1/2 -translate-y-1/2 bg-gray-800/70 text-white rounded-full p-2 hover:bg-gray-700"
      aria-label="Next yantra"
    >
      <ChevronRight size={20} />
    </button>
    {/* Voice assistant placeholder */}
    <div className="w-64 ml-4 flex items-center justify-center bg-gray-800/50 rounded-lg">
      <span className="text-sm text-white/70">Voice Assistant Placeholder</span>
    </div>
  </div>
));

// ----- Main HeritageDashboard component -----
export const HeritageDashboard = () => {
  const navigate = useNavigate();
  const [selectedYantra, setSelectedYantra] = useState("samrat");
  const [isFullScreen, setIsFullScreen] = useState(false);

  const yantraSrcMap = {
    samrat: "/samrat_yantra_standalone.html",
    rama: "/rama_samrat_yantra.html",
    shanku: "/shanku_illustration.html",
  };

  const openFullScreen = (key) => {
    setSelectedYantra(key);
    setIsFullScreen(true);
  };
  const closeFullScreen = () => setIsFullScreen(false);

  const yantraKeys = Object.keys(yantraSrcMap);
  const goPrev = () => {
    const idx = yantraKeys.indexOf(selectedYantra);
    const prev = yantraKeys[(idx - 1 + yantraKeys.length) % yantraKeys.length];
    setSelectedYantra(prev);
  };
  const goNext = () => {
    const idx = yantraKeys.indexOf(selectedYantra);
    const next = yantraKeys[(idx + 1) % yantraKeys.length];
    setSelectedYantra(next);
  };

  const samratImage =
    YANTRAS.find((yantra) => yantra.id === "samrat")?.img ||
    "https://images.unsplash.com/photo-1522199710521-72d69614c702?auto=format&fit=crop&w=1600&q=80";

  return (
    <div className="min-h-screen text-white relative z-10 px-6 md:px-12">
      <Header
        title="Heritage Explorer"
        subtitle="Jantar Mantar, Ujjain"
        actions={
          <button className="px-4 py-2 bg-[#D4A574] text-[#2D3E5F] font-bold rounded-full text-xs hover:bg-white transition-all flex items-center gap-2 shadow-lg shadow-[#D4A574]/20 hover:scale-105 group">
            <Scan size={16} className="group-hover:rotate-90 transition-transform" />
            Launch AR Experience
          </button>
        }
      />
      <div className="p-8 grid grid-cols-12 gap-8 max-w-[1600px] mx-auto animate-fade-in pb-24">
        {/* 3D Yantra Viewer with voice assistant placeholder */}
        <div className="col-span-12 mb-8">
          <ViewerArea
            selectedYantra={selectedYantra}
            yantraSrcMap={yantraSrcMap}
            openFullScreen={openFullScreen}
            goPrev={goPrev}
            goNext={goNext}
          />
        </div>
        {/* Interactive Tour image */}
        <div className="col-span-8 relative h-[400px] rounded-[32px] overflow-hidden group cursor-pointer shadow-2xl border border-white/10 hover:border-[#D4A574]/50 transition-all duration-500">
          <img src={samratImage} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-90 group-hover:opacity-100" alt="Jantar Mantar 360" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2D3E5F] via-transparent to-transparent" />
          <div className="absolute bottom-8 left-8">
            <div className="bg-[#D4A574] text-[#2D3E5F] px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider inline-block mb-2 shadow-lg">
              Interactive Tour
            </div>
            <h2 className="text-4xl font-serif font-bold text-white mb-2">The Great Samrat Yantra</h2>
            <p className="text-white/80 max-w-md text-sm leading-relaxed">Explore the 27m high sundial in high-fidelity 360° panorama.</p>
          </div>
          <div className="absolute top-8 right-8 bg-black/40 backdrop-blur-md p-3 rounded-full border border-white/20 text-white hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-colors transform hover:scale-110">
            <Box size={24} />
          </div>
        </div>
        {/* Daily Panchangam and Ekadashi */}
        <div className="col-span-4 flex flex-col gap-6">
          <SpotlightCard className="flex-1 bg-gradient-to-br from-[#3D4E6F] to-[#2D3E5F] p-6 shadow-xl relative">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Moon size={120} />
            </div>
            <h3 className="text-[#D4A574] font-serif font-bold text-xl mb-1">Daily Panchangam</h3>
            <p className="text-white/50 text-xs mb-6 flex items-center gap-1"><MapPin size={12} /> Ujjain • {new Date().toLocaleDateString()}</p>
            <div className="space-y-4 relative z-10">
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <span className="text-sm text-white/70">Tithi</span>
                <span className="text-base font-bold text-white">Shukla Ekadashi</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <span className="text-sm text-white/70">Nakshatra</span>
                <span className="text-base font-bold text-white">Rohini</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-white/70">Sunrise</span>
                <span className="text-base font-bold text-[#D4A574] flex items-center gap-2"><Sun size={16} className="animate-spin-slow" /> 06:12 AM</span>
              </div>
            </div>
          </SpotlightCard>
          <div className="h-40 bg-[#D4A574] rounded-[32px] p-6 relative overflow-hidden text-[#2D3E5F] flex flex-col justify-center group cursor-pointer hover:shadow-[0_0_30px_rgba(212,165,116,0.3)] transition-all hover:-translate-y-1">
            <Sparkles className="absolute top-4 right-4 opacity-20 animate-pulse" size={64} />
            <span className="relative z-10 text-[10px] font-bold uppercase tracking-widest border border-[#2D3E5F]/30 px-2 py-1 rounded inline-block w-max mb-2 bg-white/10 backdrop-blur-sm">Today's Insight</span>
            <h3 className="relative z-10 text-xl font-bold leading-tight mb-1">Significance of Ekadashi</h3>
            <p className="relative z-10 text-xs opacity-80">Scientific impact on digestion &amp; focus.</p>
          </div>
        </div>
        {/* Fullscreen modal if active */}
        {isFullScreen && (
          <FullScreenModal
            selectedYantra={selectedYantra}
            yantraSrcMap={yantraSrcMap}
            goPrev={goPrev}
            goNext={goNext}
            closeFullScreen={closeFullScreen}
          />
        )}
      </div>
    </div>
  );
};
