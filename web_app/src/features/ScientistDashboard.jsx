import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
// ADDED: Globe to imports
import { Database, Download, Target, Box, Compass, ChevronLeft, ChevronRight, GitCompare, Triangle, Cylinder, Hammer, Globe } from "lucide-react";
import { Header } from "../components/layout/Header";
import { WebCard, SpotlightCard } from "../components/ui/Shared";
import { YANTRAS } from "../data/constants";
import { YantraIllustration } from "../components/yantra/YantraIllustration";

const BUILDER_IMAGES = {
  samrat: "https://media.istockphoto.com/id/183806089/photo/dinner-mantar-jaipur.jpg?s=1024x1024&w=is&k=20&c=3dJPFDoTRHM2d4cWWRUfUeAXJnhI-M6BThQO5OxYTfI=",
  rama: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTfVQG-N4b-TDoX3aBtdhSb2neFeLmLQS2jng&s",
  shanku: "https://images.bhaskarassets.com/web2images/521/2021/09/23/orig_11220921shankuyantra-1_1632347155.jpg",
  nadi: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Jantar_Mantar%2C_Jaipur_-_Narivalaya_Yantra.jpg",
  digamsa: "https://upload.wikimedia.org/wikipedia/commons/5/56/Jantar_Mantar%2C_Jaipur_-_Digamsa_Yantra.jpg",
  chakra: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Chakra_Yantra_Jantar_Mantar.jpg",
  nadivalaya: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Jantar_Mantar%2C_Jaipur_-_Narivalaya_Yantra.jpg",
  "jai-prakash": "https://upload.wikimedia.org/wikipedia/commons/8/8b/Jantar_Mantar_Jaipur_Jai_Prakash_Yantra.jpg",
  "yasti-yantra": "data:image/jpeg;base64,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",
  "chaapa-yantra": "data:image/jpeg;base64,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",
  "bhitti-yantra": "https://lh6.googleusercontent.com/proxy/b2djz1bnHiEgRMqbO-o1d3E2X4D7PBGwA-kV6apkpmCgmaj_jNo4dK7YqCW3stIDqiRBZC7ODzP-XpKjuH6dd6E8BL8wIQ",
};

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
                <div className="relative h-40 rounded-xl mb-4 overflow-hidden border border-[#FFBA4A]/20 bg-[#FFBA4A]/10">
                    <img
                      src={BUILDER_IMAGES.samrat}
                      alt="Samrat Yantra"
                      className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2 group-hover:text-[#FFBA4A] transition-colors">Samrat Yantra Builder</h4>
                <p className="text-white/60 text-xs leading-relaxed">Construct the Supreme Instrument to measure solar time with precision.</p>
                <div className="mt-4 flex items-center gap-2 text-[#FFBA4A] text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Building <ChevronRight size={14} />
                </div>
             </SpotlightCard>

             {/* Rama Card */}
             <SpotlightCard className="group cursor-pointer hover:border-[#8B5CF6]/50 transition-all" onClick={() => navigate('/rama-yantra-3d')}>
                <div className="relative h-40 rounded-xl mb-4 overflow-hidden border border-[#8B5CF6]/20 bg-[#8B5CF6]/10">
                    <img
                      src={BUILDER_IMAGES.rama}
                      alt="Rama Yantra"
                      className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2 group-hover:text-[#8B5CF6] transition-colors">Rama Yantra Builder</h4>
                <p className="text-white/60 text-xs leading-relaxed">Build the cylindrical instrument for altitude and azimuth measurements.</p>
                <div className="mt-4 flex items-center gap-2 text-[#8B5CF6] text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Building <ChevronRight size={14} />
                </div>
             </SpotlightCard>

             {/* Shanku Card */}
             <SpotlightCard className="group cursor-pointer hover:border-[#10B981]/50 transition-all" onClick={() => navigate('/yantra-3d')}>
                <div className="relative h-40 rounded-xl mb-4 overflow-hidden border border-[#10B981]/20 bg-[#10B981]/10">
                    <img
                      src={BUILDER_IMAGES.shanku}
                      alt="Shanku Yantra"
                      className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />
                </div>
                <h4 className="text-lg font-bold text-white mb-2 group-hover:text-[#10B981] transition-colors">Shanku Yantra Builder</h4>
                <p className="text-white/60 text-xs leading-relaxed">Design the ancient gnomon for shadow tracking and calculations.</p>
                <div className="mt-4 flex items-center gap-2 text-[#10B981] text-xs font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    Start Building <ChevronRight size={14} />
                </div>
             </SpotlightCard>
          </div>
        </div>

        {/* Static gallery grid (10 slots) */}
        <div className="mt-4">
          <div className="flex items-center gap-3 mb-6">
            <Compass className="text-[#D4A574]" /> 
            <h3 className="text-2xl font-serif font-bold text-white">Instrument Gallery</h3>
            <span className="text-xs text-white/40 uppercase tracking-widest">Quick Launch</span>
          </div>

          {(() => {
            const iconPool = [Triangle, Cylinder, Box, Hammer, GitCompare, Compass, Globe, Target, Database, Download];
            const colorPool = ["#06B6D4", "#FFBA4A", "#8B5CF6", "#10B981", "#F472B6", "#38BDF8", "#D4A574", "#F59E0B", "#22D3EE", "#60A5FA"];
            const slots = Array.from({ length: 10 }).map((_, idx) => {
              const specialSlots = {
                4: { id: "chaapa-yantra", name: "Chaapa Yantra" },
                5: { id: "yasti-yantra", name: "Yasti Yantra" },
                6: { id: "bhitti-yantra", name: "Bhitti Yantra" },
                7: YANTRAS.find((y) => y.id === "digamsa"),
                8: YANTRAS.find((y) => y.id === "chakra"),
                9: YANTRAS.find((y) => y.id === "jai-prakash"),
              };
              const yantra = specialSlots[idx] ?? YANTRAS[idx];
              const Icon = iconPool[idx % iconPool.length];
              const color = colorPool[idx % colorPool.length];
              const img = yantra ? BUILDER_IMAGES[yantra.id] : undefined;
              const hasImage = Boolean(img);
              return (
                <button
                  key={idx}
                  onClick={() => {
                    if (!yantra) return;
                    if (yantra.id === "chaapa-yantra") {
                      navigate("/chaapa-yantra");
                      return;
                    }
                    if (yantra.id === "yasti-yantra") {
                      navigate("/yasti-yantra");
                      return;
                    }
                    if (yantra.id === "bhitti-yantra") {
                      navigate("/bhitti-yantra");
                      return;
                    }
                    openDetail(yantra);
                  }}
                  onMouseEnter={() => {
                    if (
                      !yantra ||
                      yantra.id === "chaapa-yantra" ||
                      yantra.id === "yasti-yantra" ||
                      yantra.id === "bhitti-yantra"
                    )
                      return;
                    handleSelectYantra(yantra, idx);
                  }}
                  className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0F172A]/70 p-4 aspect-square flex flex-col items-center justify-center gap-3 transition-all hover:-translate-y-1 hover:border-[${color}]/40 hover:shadow-lg hover:shadow-[${color}]${yantra ? "" : " cursor-not-allowed opacity-60"}`}
                  style={
                    hasImage
                      ? {
                          backgroundImage: `url(${img})`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }
                      : undefined
                  }
                >
                  {hasImage && <div className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors" />}
                  <div className="relative z-10 flex flex-col items-center justify-center gap-2 text-center">
                    {!hasImage && <Icon size={28} style={{ color }} />}
                    <p className="text-xs uppercase tracking-widest text-white/60">
                      {yantra ? "" : "Coming Soon"}
                    </p>
                    <p className="text-sm font-semibold text-white">
                      {yantra ? yantra.name : `Slot ${idx + 1}`}
                    </p>
                  </div>
                </button>
              );
            });

            return (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {slots}
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};