import React, { useState, useEffect, memo } from "react";
import { useNavigate } from "react-router-dom";
import SunCalc from "suncalc"; 
import { Scan, Box, Moon, MapPin, Sun, Sparkles, Compass, ChevronLeft, ChevronRight, X, Globe, Satellite, AlertTriangle, Loader2, Zap, Triangle, Cylinder, Hammer, Play, Calendar, Star, ArrowRight, Clock, LocateFixed } from "lucide-react";
import { Header } from "../components/layout/Header";
import { SpotlightCard, WebCard } from "../components/ui/Shared";
import { YANTRAS } from "../data/constants";
import { fetchNASAData } from "../utils/nasaApi";
// Make sure HinduCalendar.jsx exports these (as per previous step)
import { calculatePanchangParams, DATA, RealisticMoon3D } from "./HinduCalendar";

// ----- Improved Hindu Calendar Widget (Dynamic) -----
const HinduCalendarWidget = ({ lat, lon, locationName }) => {
    const navigate = useNavigate();
    const [panchang, setPanchang] = useState(null);
    const [loading, setLoading] = useState(true);
    const date = new Date();

    useEffect(() => {
        const fetchPanchang = async () => {
            setLoading(true);
            try {
                const params = calculatePanchangParams(date, lat, lon);
                const T = DATA.en; 
                
                const tithiRefIndex = DATA.en.tithis.indexOf(params.tithiName);
                const displayTithiName = tithiRefIndex > -1 ? T.tithis[tithiRefIndex] : params.tithiName;
                const nakshatraName = T.nakshatras[params.nakIdx];
                
                setPanchang({
                    tithi: displayTithiName,
                    paksha: T.paksha[params.pakshaIdx],
                    nakshatra: nakshatraName,
                    festival: params.festival,
                    sunrise: params.sunrise.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
                });
                setLoading(false);
            } catch (error) {
                console.error("Error:", error);
                setLoading(false);
            }
        };
        fetchPanchang();
    }, [lat, lon]);

    const moonIllumination = SunCalc.getMoonIllumination(date);
    const phaseAngle3D = moonIllumination.phase * 360; 

    return (
        <SpotlightCard 
            className="col-span-1 bg-[#1e293b]/80 backdrop-blur-xl border-white/10 p-0 overflow-hidden shadow-xl group relative h-full min-h-[280px] flex flex-col" 
            onClick={() => navigate('/calendar')}
        >
            {/* Header */}
            <div className="p-5 border-b border-white/5 flex justify-between items-start bg-[#1e293b]/50">
                <div>
                    <div className="text-[#D4A574] text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 mb-1">
                        <Calendar size={12} /> {locationName.split(',')[0]} Almanac
                    </div>
                    <h3 className="text-3xl font-serif font-bold text-white leading-none">
                        {date.getDate()} <span className="text-lg text-white/40 font-sans font-normal">{date.toLocaleString('default', { month: 'short' })}</span>
                    </h3>
                </div>
                {/* 3D Moon Container - Explicitly Sized & Positioned */}
                <div className="w-24 h-24 -mt-2 -mr-2 relative flex-shrink-0">
                    <div className="absolute inset-0">
                         {/* Passed isWidget=true to zoom in via camera instead of CSS scale */}
                         <RealisticMoon3D phaseAngle={phaseAngle3D} className="h-full" isWidget={true} />
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <div className="p-5 flex-1 flex flex-col justify-between bg-gradient-to-b from-[#0F172A]/40 to-transparent">
                 {loading ? (
                    <div className="flex items-center gap-2 text-white/50 text-xs h-full justify-center"><Loader2 size={12} className="animate-spin" /> Calculating...</div>
                 ) : panchang ? (
                    <div className="space-y-4">
                        {/* Tithi Row */}
                        <div className="flex items-center justify-between group/item">
                             <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#D4A574] group-hover/item:bg-[#D4A574] group-hover/item:text-[#1E293B] transition-colors">
                                     <Moon size={14} />
                                 </div>
                                 <div>
                                     <div className="text-xs font-bold text-white">{panchang.tithi}</div>
                                     <div className="text-[10px] text-white/40 uppercase font-bold">{panchang.paksha}</div>
                                 </div>
                             </div>
                        </div>

                        {/* Nakshatra Row */}
                        <div className="flex items-center justify-between group/item">
                             <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[#06B6D4] group-hover/item:bg-[#06B6D4] group-hover/item:text-[#1E293B] transition-colors">
                                     <Star size={14} />
                                 </div>
                                 <div>
                                     <div className="text-xs font-bold text-white">{panchang.nakshatra}</div>
                                     <div className="text-[10px] text-white/40 uppercase font-bold">Nakshatra</div>
                                 </div>
                             </div>
                        </div>

                        {/* Festival or Sunrise */}
                        {panchang.festival ? (
                             <div className="mt-2 py-2 px-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                                 <Sparkles size={12} className="text-red-400 animate-pulse" />
                                 <span className="text-xs font-bold text-red-100">{panchang.festival}</span>
                             </div>
                        ) : (
                             <div className="flex items-center gap-2 text-[10px] text-white/30 mt-2 px-1">
                                <Sun size={12} /> Sunrise: {panchang.sunrise}
                             </div>
                        )}
                    </div>
                 ) : (
                    <div className="text-white/50 text-xs">Data Unavailable</div>
                 )}
                 
                 <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-white/40 group-hover:text-white transition-colors">
                    <span>Tap for details</span>
                    <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform text-[#D4A574]" />
                 </div>
            </div>
        </SpotlightCard>
    );
};

// ----- Helper components (stable) -----
const ViewerArea = memo(({ selectedYantra, yantraSrcMap, yantraNames, yantraImages, openInNewTab, goPrev, goNext }) => (
  <div className="relative flex flex-col rounded-xl overflow-hidden shadow-lg bg-black/30 border border-white/10 group">
    <div className="absolute bottom-6 left-6 z-20 flex items-center gap-4 bg-[#050608]/90 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-2xl max-w-md pointer-events-none transition-transform duration-300 hover:scale-105">
      <div className="w-24 h-24 rounded-xl overflow-hidden border border-white/20 flex-shrink-0 shadow-inner">
        <img
          src={yantraImages[selectedYantra]}
          alt={yantraNames[selectedYantra]}
          className="w-full h-full object-cover"
        />
      </div>
      <div>
        <h3 className="text-2xl font-serif font-bold text-[#D4A574] leading-tight drop-shadow-md">
          {yantraNames[selectedYantra]}
        </h3>
        <p className="text-xs text-white/60 uppercase tracking-wider mt-2 font-medium">Interactive 3D Simulation</p>
      </div>
    </div>

    <div className="relative h-[500px] w-full bg-gray-900">
      <iframe
        src={yantraSrcMap[selectedYantra]}
        className="w-full h-full border-0 opacity-80 transition-opacity duration-300 group-hover:opacity-100"
        title="Yantra 3D Viewer"
        style={{ pointerEvents: 'none' }}
      />
      <div
        className="absolute inset-0 z-10 cursor-pointer flex items-center justify-center bg-black/0 hover:bg-black/20 transition-all duration-300"
        onClick={() => openInNewTab(selectedYantra)}
      >
        <div className="opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 transition-all duration-300 bg-[#D4A574] text-[#2D3E5F] px-6 py-3 rounded-full font-bold shadow-xl flex items-center gap-2">
          <Scan size={20} />
          <span>Click to Launch Simulation</span>
        </div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); goPrev(); }}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 bg-black/50 backdrop-blur-sm text-white rounded-full p-3 hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-all border border-white/10 hover:scale-110"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); goNext(); }}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 bg-black/50 backdrop-blur-sm text-white rounded-full p-3 hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-all border border-white/10 hover:scale-110"
      >
        <ChevronRight size={24} />
      </button>
    </div>
  </div>
));

export const HeritageDashboard = () => {
  const navigate = useNavigate();
  const [selectedYantra, setSelectedYantra] = useState("samrat");
  
  // State for Location - lifted up to share with widgets
  const [userLocation, setUserLocation] = useState({ lat: 23.1765, lon: 75.7885 }); // Default: Ujjain
  const [locationName, setLocationName] = useState("Ujjain");

  // Data States
  const [nasaData, setNasaData] = useState({
    solar: { status: "Loading...", color: "#fff" },
    storm: { kpIndex: "-", startTime: "-" },
    asteroid: { name: "-", missDistance: "-" },
    apod: null
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const nasa = await fetchNASAData();
        if (nasa) setNasaData(nasa);
      } catch (e) {
        console.error("Data Fetch Error", e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      setUserLocation({ lat: latitude, lon: longitude });
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        const city = data.address.city || data.address.town || "My Location";
        setLocationName(city);
      } catch (e) { setLocationName(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`); }
    }, () => alert("Location Access Denied"));
  };

  const yantraSrcMap = {
    samrat: "/samrat_yantra_standalone.html",
    rama: "/rama_samrat_yantra.html",
    shanku: "/shanku_illustration.html",
    nadivalaya: "/samrat_yantra_standalone.html", 
  };

  const yantraNames = {
    samrat: "Samrat Yantra (Supreme Instrument)",
    rama: "Rama Yantra",
    shanku: "Shanku Yantra",
    nadivalaya: "Nadivalaya Yantra",
  };

  const yantraImages = {
    samrat: "https://media.istockphoto.com/id/183806089/photo/dinner-mantar-jaipur.jpg?s=1024x1024&w=is&k=20&c=3dJPFDoTRHM2d4cWWRUfUeAXJnhI-M6BThQO5OxYTfI=",
    rama: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTfVQG-N4b-TDoX3aBtdhSb2neFeLmLQS2jng&s",
    shanku: "https://images.bhaskarassets.com/web2images/521/2021/09/23/orig_11220921shankuyantra-1_1632347155.jpg",
    nadivalaya: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Jantar_Mantar%2C_Jaipur_-_Narivalaya_Yantra.jpg",
  };

  const openInNewTab = (key) => {
    const url = yantraSrcMap[key];
    if (url) window.open(url, '_blank');
  };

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
    <div className="min-h-screen text-white relative z-10">
      <Header
        title="Heritage Explorer"
        subtitle="Jantar Mantar, Ujjain"
        actions={
          <div className="flex items-center gap-3">
             <button onClick={handleLocateMe} className="flex items-center gap-2 text-xs text-[#D4A574] font-bold bg-[#D4A574]/10 px-5 py-2 rounded-full border border-[#D4A574]/20 hover:bg-[#D4A574]/20 transition-all group h-9">
                <LocateFixed size={14} className="group-hover:scale-110 transition-transform" /> 
                <span className="max-w-[150px] truncate">
                    {locationName === "My Location" ? "My Location" : `My Location (${locationName})`}
                </span>
             </button>
             <button className="px-4 py-2 bg-[#D4A574] text-[#2D3E5F] font-bold rounded-full text-xs hover:bg-white transition-all flex items-center gap-2 shadow-lg shadow-[#D4A574]/20 hover:scale-105 group h-9">
               <Scan size={16} className="group-hover:rotate-90 transition-transform" />
               AR View
             </button>
          </div>
        }
      />
      
      {/* Main Grid Layout */}
      <div className="p-8 grid grid-cols-12 gap-8 max-w-[1600px] mx-auto animate-fade-in pb-24">
        
        {/* Top: 3D Viewer (Full Width) */}
        <div className="col-span-12 mb-2">
          <ViewerArea
            selectedYantra={selectedYantra}
            yantraSrcMap={yantraSrcMap}
            yantraNames={yantraNames}
            yantraImages={yantraImages}
            openInNewTab={openInNewTab}
            goPrev={goPrev}
            goNext={goNext}
          />
        </div>
        
        {/* Bottom Left: Interactive Tour Image */}
        <div
          className="col-span-8 relative min-h-[500px] rounded-[32px] overflow-hidden group cursor-pointer shadow-2xl border border-white/10 hover:border-[#D4A574]/50 transition-all duration-500"
          onClick={() => window.open("/panorama/index.html", "_blank")}
        >
          <img src={samratImage} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105 opacity-90 group-hover:opacity-100" alt="Jantar Mantar 360" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2D3E5F] via-transparent to-transparent" />
          <div className="absolute bottom-10 left-10">
            <div className="bg-[#D4A574] text-[#2D3E5F] px-4 py-1.5 rounded text-[11px] font-bold uppercase tracking-wider inline-block mb-3 shadow-lg">
              Interactive 360° Tour
            </div>
            <h2 className="text-5xl font-serif font-bold text-white mb-3 tracking-tight">The Great Samrat Yantra</h2>
            <p className="text-white/80 max-w-lg text-base leading-relaxed">Experience the world's largest stone sundial in high-fidelity panorama. Measure time with ancient precision.</p>
          </div>
          <div className="absolute top-10 right-10 bg-black/40 backdrop-blur-md p-4 rounded-full border border-white/20 text-white hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-colors transform hover:scale-110">
            <Box size={28} />
          </div>
        </div>
        
        {/* Bottom Right: Widgets Column */}
        <div className="col-span-4 flex flex-col gap-6 h-full">
          
          {/* 1. Hindu Calendar Widget (Compact & Polished) */}
          <div className="flex-1">
             <HinduCalendarWidget lat={userLocation.lat} lon={userLocation.lon} locationName={locationName} />
             <HinduCalendarWidget lat={userLocation.lat} lon={userLocation.lon} locationName={locationName} />
          </div>

          {/* 2. NASA / Space Weather Widget */}
          <SpotlightCard className="flex-1 bg-gradient-to-br from-[#1e293b] to-[#0f172a] p-6 shadow-xl relative border-white/10 flex flex-col justify-center">
            <div className="absolute top-0 right-0 p-6 opacity-10">
              <Globe size={100} />
            </div>
            <h3 className="text-[#38bdf8] font-serif font-bold text-xl mb-4">Space Weather</h3>
            
            {loading ? (
              <div className="h-24 flex items-center justify-center text-white/30">
                <Loader2 className="animate-spin" size={24} />
              </div>
            ) : (
              <div className="space-y-4 relative z-10">
                <div className="flex justify-between items-center border-b border-white/10 pb-3">
                  <span className="text-sm text-white/70 flex items-center gap-2">
                    <Satellite size={14} className="text-white/50" /> Asteroid Flyby
                  </span>
                  <div className="text-right">
                    <span className="text-sm font-bold text-white block">
                      {nasaData?.asteroid?.name || "-"}
                    </span>
                    <span className="text-[10px] text-white/40 font-mono">
                      Dist: {nasaData?.asteroid?.missDistance || "-"}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-white/70 flex items-center gap-2">
                    <Zap size={14} className="text-[#fbbf24]" /> Solar Activity
                  </span>
                  <span className="text-sm font-bold" style={{color: nasaData?.solar?.color || '#fff'}}>
                    {nasaData?.solar?.status || "Normal"}
                  </span>
                </div>
              </div>
            )}
          </SpotlightCard>
          
          {/* 3. APOD Mini Card */}
          {nasaData && nasaData.apod && (
            <div 
              className="h-32 bg-black rounded-[24px] relative overflow-hidden text-white flex flex-col justify-end group cursor-pointer hover:shadow-lg transition-all"
              onClick={() => window.open(nasaData.apod.url, "_blank")}
            >
              {nasaData.apod.media_type === "video" ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                   <Play size={24} className="text-white opacity-80" />
                </div>
              ) : (
                <img 
                  src={nasaData.apod.url} 
                  alt="NASA APOD" 
                  className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
              <div className="relative z-10 p-4">
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#38bdf8] mb-1 block">NASA Pic/Video of Day</span>
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#38bdf8] mb-1 block">NASA Pic/Video of Day</span>
                <h3 className="text-xs font-bold leading-tight truncate">{nasaData.apod.title}</h3>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};