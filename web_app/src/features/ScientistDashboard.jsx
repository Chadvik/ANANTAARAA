import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// ADDED: Globe to imports
import { Database, Download, Target, Box, Compass, ChevronLeft, ChevronRight, GitCompare, Triangle, Cylinder, Hammer, Globe } from "lucide-react";
import { Header } from "../components/layout/Header";
import { WebCard, SpotlightCard } from "../components/ui/Shared";
import { YANTRAS } from "../data/constants";
import { YantraIllustration } from "../components/yantra/YantraIllustration";

export const ScientistDashboard = () => {
  const navigate = useNavigate();
  const [selectedYantra, setSelectedYantra] = useState(YANTRAS[0]);
  const [currentYantraIndex, setCurrentYantraIndex] = useState(0);
  const [autoRotatePaused, setAutoRotatePaused] = useState(false);
  const ROTATION_INTERVAL = 12000;
  const ROTATION_RESUME_DELAY = 30000;

  // Simulation parameters
  const [solarTime] = useState(9.0);
  const [declination] = useState(0.0);
  const [latitude] = useState(26.92);
  const [longitude] = useState(75.78);
  const [dayOfYear] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / (1000 * 60 * 60 * 24));
  });
  const [timeOfDay] = useState(() => {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
  });
  const [sunPath] = useState(90);

  // Auto rotate instrument carousel
  useEffect(() => {
    if (autoRotatePaused) return;
    const interval = setInterval(() => {
      setCurrentYantraIndex((prev) => {
        const next = (prev + 1) % YANTRAS.length;
        setSelectedYantra(YANTRAS[next]);
        return next;
      });
    }, ROTATION_INTERVAL);
    return () => clearInterval(interval);
  }, [autoRotatePaused, ROTATION_INTERVAL]);

  useEffect(() => {
    if (!autoRotatePaused) return;
    const timeout = setTimeout(() => setAutoRotatePaused(false), ROTATION_RESUME_DELAY);
    return () => clearTimeout(timeout);
  }, [autoRotatePaused, ROTATION_RESUME_DELAY]);

  const pauseAutoRotate = () => setAutoRotatePaused(true);
  const openDetail = (yantra) => navigate(`/scientist/${yantra.id}`);

  const handleSelectYantra = (item, index) => {
    setSelectedYantra(item);
    setCurrentYantraIndex(index);
    setAutoRotatePaused(true);
  };

  const handlePrevYantra = () => {
    const prevIndex = (currentYantraIndex - 1 + YANTRAS.length) % YANTRAS.length;
    handleSelectYantra(YANTRAS[prevIndex], prevIndex);
  };

  const handleNextYantra = () => {
    const nextIndex = (currentYantraIndex + 1) % YANTRAS.length;
    handleSelectYantra(YANTRAS[nextIndex], nextIndex);
  };

  return (
    <div className="min-h-screen text-white relative z-10 transition-all duration-500">
      <Header
        title="Scientist Laboratory"
        subtitle="Simulation & Analysis Workspace"
        actions={
          <div className="flex gap-2">
            {/* Panoramic View Link */}
            <button 
              onClick={() => window.open("/panorama/index.html", "_blank")}
              className="px-4 py-2 bg-white/10 text-white rounded-lg text-xs font-bold hover:bg-white/20 flex items-center gap-2 transition-colors"
            >
              <Globe size={14} /> Interactive Tour
            </button>

            <button 
              onClick={() => navigate("/scientist/yantra-comparison")}
              className="px-4 py-2 bg-[#ffc857]/10 text-[#ffc857] border border-[#ffc857]/30 rounded-lg text-xs font-bold hover:bg-[#ffc857]/20 flex items-center gap-2 transition-colors"
            >
              <GitCompare size={14} /> Compare Yantras
            </button>
            <button className="px-4 py-2 bg-[#06B6D4]/10 text-[#06B6D4] border border-[#06B6D4]/30 rounded-lg text-xs font-bold hover:bg-[#06B6D4]/20 flex items-center gap-2 transition-colors">
              <Database size={14} /> Bulk Upload
            </button>
            <button className="px-4 py-2 bg-white/10 text-white rounded-lg text-xs font-bold hover:bg-white/20 flex items-center gap-2 transition-colors">
              <Download size={14} /> Export
            </button>
          </div>
        }
      />
      

      <div className="p-8 max-w-[1600px] mx-auto animate-fade-in pb-24">
        
        {/* --- MAIN DASHBOARD: PREVIEW --- */}
        <div className="grid grid-cols-12 gap-8 mb-12">
          {/* Illustration Preview */}
          <div
            className="col-span-8 relative h-[500px] rounded-[32px] overflow-hidden group shadow-2xl border border-white/10 hover:border-[#06B6D4]/50 transition-all duration-500 cursor-pointer"
            onMouseEnter={pauseAutoRotate}
            onClick={() => openDetail(selectedYantra)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openDetail(selectedYantra);
              }
            }}
          >
            <YantraIllustration
              yantraId={selectedYantra.id}
              solarTime={solarTime}
              declination={declination}
              latitude={latitude}
              longitude={longitude}
              dayOfYear={dayOfYear}
              timeOfDay={timeOfDay}
              sunPath={sunPath}
            />

            {/* Prev/Next buttons on the MAIN preview card */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handlePrevYantra();
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-black/50 backdrop-blur-sm text-white rounded-full p-3 hover:bg-[#06B6D4] hover:text-white transition-all border border-white/10 hover:scale-110 shadow-lg"
              aria-label="Previous yantra"
            >
              <ChevronLeft size={24} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleNextYantra();
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-black/50 backdrop-blur-sm text-white rounded-full p-3 hover:bg-[#06B6D4] hover:text-white transition-all border border-white/10 hover:scale-110 shadow-lg"
              aria-label="Next yantra"
            >
              <ChevronRight size={24} />
            </button>

            {/* overlays and card chrome */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#2D3E5F] via-transparent to-transparent pointer-events-none" />
            <div className="absolute inset-0 pointer-events-none border border-white/5 rounded-[32px]" />
            <div className="absolute bottom-6 left-6 flex gap-4 items-center">
              <img
                src={selectedYantra.img}
                alt={`${selectedYantra.name} reference`}
                className="w-20 h-20 rounded-2xl object-cover border border-white/20 shadow-lg"
              />
              <div>
                <p className="text-[10px] uppercase tracking-widest text-white/60 mb-1">
                  Instrument
                </p>
                <h2 className="text-3xl font-serif font-bold text-white">
                  {selectedYantra.name}
                </h2>
                <p className="text-white/70 text-sm max-w-md">{selectedYantra.desc}</p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                openDetail(selectedYantra);
              }}
              className="absolute top-6 right-6 bg-white/10 backdrop-blur-xl px-5 py-3 rounded-full text-white text-xs font-bold tracking-widest border border-white/20 hover:bg-[#06B6D4] hover:border-transparent transition-all flex items-center gap-2"
            >
              <Box size={16} /> Open Full Detail
            </button>
          </div>

          {/* Objective & Specs */}
          <div className="col-span-4">
            <SpotlightCard className="h-[500px] flex flex-col p-0 overflow-hidden border border-white/10">
              <div className="h-52 relative">
                <img
                  src={selectedYantra.img}
                  alt={`${selectedYantra.name} reference`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220] via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <p className="text-[10px] uppercase tracking-widest text-white/60">
                    Field Study
                  </p>
                  <h3 className="text-xl font-serif font-bold text-white">
                    {selectedYantra.subtitle}
                  </h3>
                </div>
              </div>

              <div className="flex-1 flex flex-col px-6 py-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Target size={18} className="text-[#06B6D4]" />
                  <p className="text-xs font-bold uppercase tracking-widest text-[#06B6D4]">
                    Objective
                  </p>
                </div>
                <p className="text-white/80 text-sm leading-relaxed flex-1">
                  {selectedYantra.objective}
                </p>
                {selectedYantra.details && (
                  <div className="space-y-3 border-t border-white/10 pt-4">
                    <div className="flex justify-between text-sm text-white/70">
                      <span>Dimensions</span>
                      <span className="font-semibold text-white">
                        {selectedYantra.details.dimensions}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-white/70">
                      <span>Materials</span>
                      <span className="font-semibold text-white">
                        {selectedYantra.details.materials}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm text-white/70">
                      <span>Accuracy</span>
                      <span className="font-semibold text-[#D4A574]">
                        {selectedYantra.details.accuracy}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </SpotlightCard>
          </div>
        </div>

        {/* --- 3D INSTRUMENT BUILDERS (MOVED FROM SIDEBAR) --- */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
            <Hammer className="text-[#D4A574]" size={24} />
            <h3 className="text-2xl font-serif font-bold text-white">3D Instrument Constructors</h3>
            <span className="ml-auto text-xs text-white/40 uppercase tracking-widest">Build & Customize</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {/* Samrat Card */}
             <SpotlightCard className="group cursor-pointer hover:border-[#FFBA4A]/50 transition-all" onClick={() => navigate('/samrat-yantra-3d')}>
                <div className="h-40 bg-[#FFBA4A]/10 rounded-xl mb-4 flex items-center justify-center group-hover:bg-[#FFBA4A]/20 transition-colors border border-[#FFBA4A]/20">
                    <Triangle size={48} className="text-[#FFBA4A]" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2 group-hover:text-[#FFBA4A] transition-colors">Samrat Yantra Builder</h4>
                <p className="text-white/60 text-xs leading-relaxed">Construct the Supreme Instrument to measure solar time with precision.</p>
                <div className="mt-4 flex items-center gap-2 text-[#FFBA4A] text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Building <ChevronRight size={14} />
                </div>
             </SpotlightCard>

             {/* Rama Card */}
             <SpotlightCard className="group cursor-pointer hover:border-[#8B5CF6]/50 transition-all" onClick={() => navigate('/rama-yantra-3d')}>
                <div className="h-40 bg-[#8B5CF6]/10 rounded-xl mb-4 flex items-center justify-center group-hover:bg-[#8B5CF6]/20 transition-colors border border-[#8B5CF6]/20">
                    <Cylinder size={48} className="text-[#8B5CF6]" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2 group-hover:text-[#8B5CF6] transition-colors">Rama Yantra Builder</h4>
                <p className="text-white/60 text-xs leading-relaxed">Build the cylindrical instrument for altitude and azimuth measurements.</p>
                <div className="mt-4 flex items-center gap-2 text-[#8B5CF6] text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Building <ChevronRight size={14} />
                </div>
             </SpotlightCard>

             {/* Shanku Card */}
             <SpotlightCard className="group cursor-pointer hover:border-[#10B981]/50 transition-all" onClick={() => navigate('/yantra-3d')}>
                <div className="h-40 bg-[#10B981]/10 rounded-xl mb-4 flex items-center justify-center group-hover:bg-[#10B981]/20 transition-colors border border-[#10B981]/20">
                    <Box size={48} className="text-[#10B981]" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2 group-hover:text-[#10B981] transition-colors">Shanku Yantra Builder</h4>
                <p className="text-white/60 text-xs leading-relaxed">Design the ancient gnomon for shadow tracking and calculations.</p>
                <div className="mt-4 flex items-center gap-2 text-[#10B981] text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Building <ChevronRight size={14} />
                </div>
             </SpotlightCard>
          </div>
        </div>

        {/* Sliding gallery */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-serif font-bold text-white flex items-center gap-3">
              <Compass className="text-[#D4A574]" /> Instrument Gallery
            </h3>
            <div className="flex items-center gap-2">
              {YANTRAS.map((_, index) => (
                <button
                  key={index}
                  onClick={() => handleSelectYantra(YANTRAS[index], index)}
                  className={`${
                    currentYantraIndex === index
                      ? "bg-[#06B6D4] w-10"
                      : "bg-white/30 hover:bg-white/60 w-2"
                  } h-2 rounded-full transition-all duration-300`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>

          <div
            className="relative overflow-hidden rounded-2xl bg-[#0F172A]/60 border border-white/5"
            onMouseEnter={pauseAutoRotate}
          >
            <button
              onClick={handlePrevYantra}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-black/50 backdrop-blur-sm text-white rounded-full p-3 hover:bg-[#06B6D4] hover:text-white transition-all border border-white/10 hover:scale-110 shadow-lg"
              aria-label="Previous yantra"
            >
              <ChevronLeft size={24} />
            </button>

            <button
              onClick={handleNextYantra}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-black/50 backdrop-blur-sm text-white rounded-full p-3 hover:bg-[#06B6D4] hover:text-white transition-all border border-white/10 hover:scale-110 shadow-lg"
              aria-label="Next yantra"
            >
              <ChevronRight size={24} />
            </button>

            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${currentYantraIndex * 100}%)` }}
            >
              {YANTRAS.map((item, idx) => (
                <div
                  key={item.id}
                  className="min-w-full p-4"
                  onMouseEnter={() => handleSelectYantra(item, idx)}
                >
                  <WebCard
                    yantra={item}
                    active={selectedYantra.id === item.id}
                    onClick={() => openDetail(item)}
                    variant="horizontal"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};