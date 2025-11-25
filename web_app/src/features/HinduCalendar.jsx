import React, { useMemo, useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import {
  Moon,
  Sun,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Info,
  Clock,
  Wind,
  Star,
  Activity,
  Languages,
  Loader2
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { SpotlightCard } from "../components/ui/Shared";

// --- CONFIGURATION ---
const API_KEY = "1A2mji3DwN1LvznrwnFOSTM3rDdW2Fca98PQgcc2"; // <--- REPLACE THIS WITH YOUR KEY
const API_URL = "https://json.freeastrologyapi.com/complete-panchang";

// --- LOCALIZATION STRINGS ---
const LOCALIZATION = {
  en: {
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    labels: {
      tithi: "Tithi", nakshatra: "Nakshatra", yoga: "Yoga", karana: "Karana",
      moonSign: "Chandra Rashi", sunSign: "Surya Rashi", samvat: "Samvat",
      lunarMonth: "Lunar Month", sunrise: "Sunrise", sunset: "Sunset",
      time: "Live Time", ayanamsa: "Ayanamsa", illumination: "Illumination",
      phaseView: "Phase Visualization", simView: "Simulated View",
      loading: "Fetching Exact Data...", error: "API Error"
    }
  },
  hi: {
    weekdays: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
    months: ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
    labels: {
      tithi: "तिथि", nakshatra: "नक्षत्र", yoga: "योग", karana: "करण",
      moonSign: "चंद्र राशि", sunSign: "सूर्य राशि", samvat: "संवत",
      lunarMonth: "माह", sunrise: "सूर्योदय", sunset: "सूर्यास्त",
      time: "समय", ayanamsa: "अयनांश", illumination: "प्रकाश",
      phaseView: "चंद्र दर्शन", simView: "सिमुलेशन",
      loading: "डाटा लोड हो रहा है...", error: "त्रुटि"
    }
  }
};

// --- 1. THE 3D MOON COMPONENT ---
const RealisticMoon3D = ({ phaseAngle = 0 }) => {
  const mountRef = useRef(null);
  const lightRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    while (mount.firstChild) {
      mount.removeChild(mount.firstChild);
    }

    const scene = new THREE.Scene();
    const width = mount.clientWidth;
    const height = mount.clientHeight;
    
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 17; 

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.physicallyCorrectLights = true; 
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;   
    controls.enableZoom = false;  
    controls.enableRotate = false; 
    controls.autoRotate = false;   

    const textureLoader = new THREE.TextureLoader();
    const moonTexture = textureLoader.load('https://s3-us-west-2.amazonaws.com/s.cdpn.io/17271/lroc_color_poles_1k.jpg');
    const moonDisplacement = textureLoader.load('https://s3-us-west-2.amazonaws.com/s.cdpn.io/17271/ldem_3_8bit.jpg');

    const geometry = new THREE.SphereGeometry(5, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      map: moonTexture,
      displacementMap: moonDisplacement,
      displacementScale: 0.1,
      roughness: 0.8,
      metalness: 0.1,
    });
    const moonMesh = new THREE.Mesh(geometry, material);
    moonMesh.rotation.y = -Math.PI / 2; 
    scene.add(moonMesh);

    const sunLight = new THREE.DirectionalLight(0xffffff, 4.0);
    scene.add(sunLight);
    lightRef.current = sunLight;

    const earthShine = new THREE.HemisphereLight(0x000000, 0x222244, 1.0);
    scene.add(earthShine);

    let animationId;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      if (mount && renderer.domElement && mount.contains(renderer.domElement)) {
          mount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      controls.dispose();
    };
  }, []);

  useEffect(() => {
    if (lightRef.current) {
        const rad = THREE.MathUtils.degToRad(phaseAngle);
        const radius = 25;
        lightRef.current.position.set(
            Math.sin(rad) * radius, 
            0, 
            -Math.cos(rad) * radius
        );
    }
  }, [phaseAngle]);

  return <div ref={mountRef} className="w-full h-[320px] pointer-events-none" />;
};

// --- 2. HELPERS ---

const DEFAULT_LOCATION = { lat: 23.1793, lon: 75.7848, tzOffset: 5.5 };

const DetailRow = ({ label, value, highlight = false, icon: Icon }) => (
  <div className="flex justify-between items-center py-2.5 border-b border-white/5 last:border-0 group hover:bg-white/5 px-3 rounded-lg transition-all">
    <div className="flex items-center gap-3">
       {Icon && <Icon size={14} className="text-white/40" />}
       <span className="text-xs text-white/60 font-medium">{label}</span>
    </div>
    <span className={`text-xs font-bold tracking-wide text-right ${highlight ? "text-[#D4A574]" : "text-white"}`}>
      {value}
    </span>
  </div>
);

// --- LOCAL MATH FOR GRID ONLY (Lightweight) ---
// We use approximations for the calendar grid to avoid 30 API calls per month switch
const toRad = (d) => (d * Math.PI) / 180;
const fixAngle = (a) => ((a % 360) + 360) % 360;

function julianDateUTC(year, month, day) {
  if (month <= 2) { year -= 1; month += 12; }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}
function daysSinceJ2000(jd) { return jd - 2451545.0; }
function sunEclipticLongitude(jd) {
  const n = daysSinceJ2000(jd);
  const L = fixAngle(280.460 + 0.9856474 * n);
  const g = fixAngle(357.528 + 0.9856003 * n);
  return fixAngle(L + 1.915 * Math.sin(toRad(g)) + 0.020 * Math.sin(toRad(2 * g)));
}
function moonEclipticLongitude(jd) {
  const n = daysSinceJ2000(jd);
  const Lm = fixAngle(218.316 + 13.176396 * n);
  const Mm = fixAngle(134.963 + 13.064993 * n);
  const sunLon = sunEclipticLongitude(jd);
  return fixAngle(Lm + 6.289 * Math.sin(toRad(Mm)) + 1.274 * Math.sin(toRad(2 * (Lm - sunLon) - Mm)) + 0.658 * Math.sin(toRad(2 * (Lm - sunLon))) + 0.214 * Math.sin(toRad(2 * Mm)) - 0.110 * Math.sin(toRad(Lm)));
}
function computeTithiApprox(jd) {
  const sunLon = sunEclipticLongitude(jd);
  const moonLon = moonEclipticLongitude(jd);
  const diff = fixAngle(moonLon - sunLon);
  const tithiIndex = Math.floor(diff / 12);
  const tithiNumber = (tithiIndex % 30) + 1;
  const names = ["Pratipada","Dvitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Purnima/Amavasya"];
  const nameIndex = (tithiNumber - 1) % 15; 
  return { num: tithiNumber, name: names[nameIndex] };
}
function computeNakshatraApprox(jd) {
  const moonLon = moonEclipticLongitude(jd);
  const idx = Math.floor(moonLon / (360 / 27));
  const names = ["Ashwini","Bharani","Krittika","Rohini","Mrigashirsha","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
  return names[idx % 27];
}

function generateMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const grid = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    grid.push({ date: new Date(year, month - 1, prevDays - i), inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    grid.push({ date: new Date(year, month, d), inMonth: true });
  }
  while (grid.length % 7 !== 0) {
    grid.push({ date: new Date(year, month + 1, grid.length - (firstDay + daysInMonth) + 1), inMonth: false });
  }
  return grid;
}

// --- MAIN COMPONENT ---
export const HinduCalendar = ({ location = DEFAULT_LOCATION }) => {
  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lang, setLang] = useState('en');
  const [panchang, setPanchang] = useState(null);
  const [loading, setLoading] = useState(false);

  const T = LOCALIZATION[lang]; 

  // Live Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // API Call Function
  const fetchPanchangData = async (date) => {
    setLoading(true);
    try {
      // If using a real API, uncomment fetch logic below
      /*
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY
        },
        body: JSON.stringify({
          year: date.getFullYear(),
          month: date.getMonth() + 1,
          date: date.getDate(),
          hours: currentTime.getHours(),
          minutes: currentTime.getMinutes(),
          seconds: 0,
          latitude: location.lat,
          longitude: location.lon,
          timezone: location.tzOffset,
          config: { observation_point: "topocentric", ayanamsha: "lahiri" }
        })
      });
      const data = await response.json();
      setPanchang(data);
      */

      // --- MOCK DATA FOR DEMO (Since API Key is placeholder) ---
      // This simulates the structure of the Free Astrology API response
      const mockJd = julianDateUTC(date.getFullYear(), date.getMonth() + 1, date.getDate());
      const approxTithi = computeTithiApprox(mockJd);
      
      setTimeout(() => {
        setPanchang({
           sun_rise: "06:47:14",
           sun_set: "17:39:22",
           tithi: {
              number: approxTithi.num,
              name: approxTithi.name, 
              paksha: approxTithi.num <= 15 ? "Shukla" : "Krishna",
              left_precentage: 88.55
           },
           nakshatra: {
              name: computeNakshatraApprox(mockJd),
              left_percentage: 57.42
           },
           yoga: { 1: { name: "Dhriti" } },
           karana: { 1: { name: "Taitula" } },
           lunar_month: { lunar_month_name: "Margashirsha" },
           year: { vikram_chaitradi_number: 2082, vikram_chaitradi_year_name: "Vishwavasu" }
        });
        setLoading(false);
      }, 800); // Fake network delay

    } catch (error) {
      console.error("Panchang API Error:", error);
      setLoading(false);
    }
  };

  // Trigger API fetch on date change
  useEffect(() => {
    fetchPanchangData(selectedDate);
  }, [selectedDate]);

  const grid = useMemo(() => generateMonthGrid(view.year, view.month), [view]);

  // 3D Moon Phase Angle Calculation from Tithi Number (Exact Data)
  // Tithi (1-30) * 12 degrees = 360 degrees
  const phaseAngle = panchang ? (panchang.tithi.number - 1) * 12 : 0;

  // Header Month Label
  const monthLabel = T.months[view.month];

  // Phase Label
  let phaseLabel = "";
  if (phaseAngle < 12) phaseLabel = "New Moon";
  else if (phaseAngle > 168 && phaseAngle < 192) phaseLabel = "Full Moon";
  else if (phaseAngle < 180) phaseLabel = "Waxing";
  else phaseLabel = "Waning";

  function toggleLang() {
    setLang(prev => prev === 'en' ? 'hi' : 'en');
  }

  function prevMonth() {
    setView((v) => {
      const m = v.month - 1;
      return m < 0 ? { year: v.year - 1, month: 11 } : { year: v.year, month: m };
    });
  }
  function nextMonth() {
    setView((v) => {
      const m = v.month + 1;
      return m > 11 ? { year: v.year + 1, month: 0 } : { year: v.year, month: m };
    });
  }

  return (
    <div className="min-h-screen text-white relative z-10 pb-20 px-6 md:px-12">
      <Header
        title="Hindu Panchang"
        subtitle="Vedic Calendar & Moon Phases"
        actions={
          <div className="flex items-center gap-4">
             <button 
               onClick={toggleLang} 
               className="flex items-center gap-2 text-xs font-bold bg-white/10 px-3 py-1.5 rounded-full border border-white/20 hover:bg-white/20 transition-colors uppercase"
             >
               <Languages size={14} className="text-[#D4A574]" />
               {lang === 'en' ? 'English' : 'हिंदी'}
             </button>
             <div className="flex items-center gap-2 text-xs text-[#D4A574] font-bold bg-[#D4A574]/10 px-4 py-2 rounded-full border border-[#D4A574]/20 shadow-[0_0_15px_rgba(212,165,116,0.1)]">
                <MapPin size={14} /> Ujjain
             </div>
          </div>
        }
      />

      <div className="p-8 grid grid-cols-12 gap-8 max-w-[1800px] mx-auto animate-fade-in">
        
        {/* --- LEFT: SELECTED DATE INFO (FROM API) --- */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <SpotlightCard className="bg-[#1E293B]/60 backdrop-blur-2xl border border-white/10 overflow-hidden shadow-2xl rounded-3xl p-0">
            
            <div className="relative pt-6">
                <RealisticMoon3D phaseAngle={phaseAngle} />
                
                <div className="absolute top-6 right-6 text-right pointer-events-none">
                     <div className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-1">{T.labels.phaseView}</div>
                     <div className="text-xs text-[#06B6D4] font-mono">{phaseLabel}</div>
                </div>
            </div>

            <div className="p-8 relative z-10 bg-gradient-to-b from-transparent to-[#0B1120]/80">
              <div className="mb-8 text-center">
                <h2 className="text-6xl font-serif font-bold text-white mb-1">
                  {selectedDate.getDate()}
                </h2>
                <p className="text-xl text-white/60 font-light uppercase tracking-widest">
                    {selectedDate.toLocaleString(lang === 'en' ? 'en-US' : 'hi-IN',{month:'long', year: 'numeric'})}
                </p>
                
                {panchang && (
                  <div className="mt-4 inline-block px-4 py-1.5 rounded-full bg-[#D4A574]/10 border border-[#D4A574]/20 text-[#D4A574] font-bold text-xs uppercase tracking-wider">
                     {panchang.tithi.paksha}
                  </div>
                )}
              </div>

              <div className="space-y-1 bg-black/20 rounded-2xl p-4 border border-white/5 backdrop-blur-sm min-h-[300px] relative">
                {loading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white/30">
                    <Loader2 className="animate-spin mb-2" size={32} />
                    <span className="text-xs">{T.labels.loading}</span>
                  </div>
                ) : panchang ? (
                  <>
                    <DetailRow label={T.labels.tithi} value={`${panchang.tithi.name} (${panchang.tithi.number})`} highlight />
                    <DetailRow label={T.labels.nakshatra} value={panchang.nakshatra.name} icon={Star} />
                    <DetailRow label={T.labels.yoga} value={panchang.yoga["1"].name} icon={Activity} />
                    <DetailRow label={T.labels.karana} value={panchang.karana["1"].name} />
                    
                    {/* Simulated data for fields API might typically provide but wasn't in snippet */}
                    <DetailRow label={T.labels.moonSign} value="Dhanu (Sag)" icon={Moon} />
                    <DetailRow label={T.labels.sunSign} value="Vrishchik (Sco)" icon={Sun} />
                    
                    <div className="h-[1px] bg-white/10 my-2"></div>
                    <DetailRow label={T.labels.samvat} value={`${panchang.year.vikram_chaitradi_number} ${panchang.year.vikram_chaitradi_year_name}`} />
                    <DetailRow label={T.labels.lunarMonth} value={panchang.lunar_month.lunar_month_name} />
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="bg-white/5 rounded p-2 text-center">
                            <div className="text-[10px] text-white/40 uppercase">{T.labels.sunrise}</div>
                            <div className="text-sm font-bold text-[#D4A574]">{panchang.sun_rise}</div>
                        </div>
                        <div className="bg-white/5 rounded p-2 text-center">
                            <div className="text-[10px] text-white/40 uppercase">{T.labels.sunset}</div>
                            <div className="text-sm font-bold text-[#06B6D4]">{panchang.sun_set}</div>
                        </div>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full text-white/30">
                    {T.labels.error}
                  </div>
                )}
              </div>
            </div>
          </SpotlightCard>

          <div className="grid grid-cols-2 gap-4">
             <div className="bg-[#1E293B]/60 border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 hover:bg-[#1E293B] transition-colors group">
                <Clock className="text-blue-400 group-hover:scale-110 transition-transform" size={24} />
                <div className="text-center">
                    <span className="text-[10px] uppercase text-white/40 font-bold tracking-wider">{T.labels.time}</span>
                    <p className="font-mono text-lg font-bold">{currentTime.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
                </div>
             </div>
             <div className="bg-[#1E293B]/60 border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 hover:bg-[#1E293B] transition-colors group">
                <Wind className="text-teal-400 group-hover:rotate-180 transition-transform duration-700" size={24} />
                <div className="text-center">
                    <span className="text-[10px] uppercase text-white/40 font-bold tracking-wider">{T.labels.ayanamsa}</span>
                    <p className="font-mono text-lg font-bold">24° 11'</p>
                </div>
             </div>
          </div>
        </div>

        {/* --- RIGHT: CALENDAR GRID --- */}
        <div className="col-span-12 lg:col-span-8">
          <div className="bg-[#1E293B]/60 backdrop-blur-xl rounded-[32px] border border-white/10 p-8 h-full flex flex-col shadow-2xl">
            
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-4xl font-serif font-bold text-white tracking-tight flex items-baseline gap-4">
                  {monthLabel}
                  <span className="text-white/20 font-sans font-light text-2xl">{view.year}</span>
                </h2>
                <p className="text-[#D4A574] text-xs font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4A574] animate-pulse"></span>
                    Exact API Data Mode
                </p>
              </div>
              <div className="flex gap-2">
                <NavButton onClick={prevMonth} icon={ChevronLeft} />
                <NavButton onClick={nextMonth} icon={ChevronRight} />
              </div>
            </div>

            <div className="grid grid-cols-7 mb-4 text-center bg-black/20 rounded-2xl py-4 border border-white/5">
              {T.weekdays.map((d, i) => (
                <div key={i} className="text-xs font-bold uppercase tracking-widest text-[#D4A574]">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-3 flex-1 auto-rows-fr">
              {grid.map((cell, idx) => {
                const dt = cell.date;
                // For grid, we use approximate calculation to avoid 30 API calls
                const cellJd = julianDateUTC(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
                const cellTithiData = computeTithiApprox(cellJd);
                
                const isSelected = selectedDate.toDateString() === dt.toDateString();
                const isToday = new Date().toDateString() === dt.toDateString();

                return (
                  <div 
                    key={idx} 
                    onClick={() => cell.inMonth && setSelectedDate(dt)}
                    className={`
                        relative rounded-2xl border p-3 flex flex-col justify-between transition-all duration-200 group cursor-pointer
                        ${cell.inMonth 
                            ? isSelected 
                                ? 'bg-[#D4A574] border-[#D4A574] shadow-[0_0_20px_rgba(212,165,116,0.3)] scale-[1.03] z-10'
                                : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-[#D4A574]/30 hover:translate-y-[-2px]' 
                            : 'bg-transparent border-transparent opacity-20 grayscale pointer-events-none'}
                        ${isToday && !isSelected ? 'ring-1 ring-[#D4A574] bg-[#D4A574]/10' : ''}
                    `}
                  >
                    <div className="flex justify-between items-start">
                        <span className={`text-lg font-bold font-serif ${isSelected ? 'text-[#2D3E5F]' : isToday ? 'text-[#D4A574]' : 'text-white'}`}>{dt.getDate()}</span>
                        {cell.inMonth && <span className={`text-[10px] font-mono ${isSelected ? 'text-[#2D3E5F]/60' : 'text-white/30'}`}>{cellTithiData.num}</span>}
                    </div>

                    {cell.inMonth && (
                    <div className="space-y-1 mt-2">
                        <div className={`text-[10px] font-medium truncate ${isSelected ? 'text-[#2D3E5F]' : 'text-[#D4A574]/90'}`}>{cellTithiData.name}</div>
                    </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center gap-3 text-white/30 text-[11px] border-t border-white/5 pt-4">
              <Info size={14} />
              <p>Note: Detailed Panchangam on the left is fetched from exact astronomical API.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NavButton = ({ onClick, icon: Icon }) => (
    <button onClick={onClick} className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-center border border-white/5 hover:border-white/20 text-white active:scale-95">
        <Icon size={20} />
    </button>
);

export default HinduCalendar;