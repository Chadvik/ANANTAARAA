/* eslint-disable */
import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, Atom, Users, Scan, User, MapPin, Sun, Moon, 
  BookOpen, Mic, ChevronRight, Wind, Settings, Share2, 
  Download, Info, Star, Triangle, Play, Heart, MessageCircle,
  Camera, GraduationCap, Search, Sparkles, Menu, X, 
  Box, ArrowRightLeft, LogOut, HelpCircle, FileText, CheckCircle2,
  Clock, Calendar, ChevronLeft, Calculator, Ruler, FileJson, 
  Send, ThumbsUp, Loader2
} from 'lucide-react';

/**
 * ANANTAARAA - HIGHLY INTERACTIVE UI
 * Updates:
 * - Fixed ReferenceError: DAILY_PANCHANGAM
 * - Fixed Object Render Error by stabilizing Icon rendering
 */

// --- THEME CONSTANTS ---
const COLORS = {
  deepNavy: '#2D3E5F',
  midNavy: '#3D4E6F',
  gold: '#D4A574',
  copper: '#C4956F',
  white: '#FFFFFF',
  glass: 'rgba(255, 255, 255, 0.08)',
  glassBorder: 'rgba(212, 165, 116, 0.2)',
  cyan: '#06B6D4',
};

const SAMRAT_LAT_DEFAULT = 26.92; // Jaipur latitude; also the gnomon slope angle

// --- DATA ---
const DAILY_PANCHANGAM = {
  tithi: "Shukla Paksha, Ekadashi",
  sunrise: "06:12 AM",
  sunset: "06:42 PM",
  moonPhase: "Waxing Gibbous",
  nakshatra: "Rohini"
};

const YANTRA_DATA = [
  { 
    id: 'samrat', 
    name: "Samrat Yantra", 
    subtitle: "Supreme Sun Dial", 
    desc: "The world's largest sundial, capable of measuring time with an accuracy of 2 seconds.", 
    tags: ["Solar Time", "Declination"],
    img: "https://images.unsplash.com/photo-1590625856613-37d928081a2a?auto=format&fit=crop&w=600&q=80",
    icon: Sun,
    time: "20 min sim",
  angle: SAMRAT_LAT_DEFAULT,
    baseShadow: 1.45,
    baseAzimuth: 210,
    details: {
      theory: "The Samrat Yantra is an equinoctial dial. Its gnomon is parallel to the earth's axis.",
      formula: "T = H + E + C\nWhere:\nT = Standard Time\nH = Hour Angle\nE = Equation of Time",
      dimensions: "Height: 27m | Base: 44m | Slope Angle: " + SAMRAT_LAT_DEFAULT + "°",
      materials: "Marble, Red Sandstone",
      accuracy: "2 Seconds"
    }
  },
  { 
    id: 'jai', 
    name: "Jai Prakash", 
    subtitle: "Mirror of Heavens", 
    desc: "Inverted hemispherical bowls representing the celestial sphere for mapping star positions.", 
    tags: ["Azimuth", "Altitude"],
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Jai_Prakash_Yantra_Jaipur.jpg/640px-Jai_Prakash_Yantra_Jaipur.jpg",
    icon: Star,
    time: "15 min sim",
    baseShadow: 0.8,
    baseAzimuth: 180,
    details: {
      theory: "Consists of two complementary hemispheres used to map coordinates.",
      formula: "x = R * cos(Alt) * sin(Az)\ny = R * cos(Alt) * cos(Az)",
      dimensions: "Diameter: 5.4m | Depth: 2.7m",
      materials: "White Marble",
      accuracy: "1 Minute of Arc"
    }
  },
  { 
    id: 'nadi', 
    name: "Nadi Valaya", 
    subtitle: "Equinoctial Dial", 
    desc: "Two circular dials facing North and South to determine the sun's hemisphere orientation.", 
    tags: ["Equinox", "Hemisphere"],
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Nadi_Valaya_Yantra.jpg/640px-Nadi_Valaya_Yantra.jpg",
    icon: Compass,
    time: "10 min sim",
    baseShadow: 2.1,
    baseAzimuth: 90,
    details: {
      theory: "Determines whether the sun is in the Northern or Southern hemisphere.",
      formula: "State = IF (Sun_Dec > 0) THEN North ELSE South",
      dimensions: "Diameter: 2.5m",
      materials: "Masonry",
      accuracy: "Day of Equinox"
    }
  }
];

const COMMUNITY_POSTS = [
  { id: 1, user: "AstroRahul", role: "Explorer", content: "The shadow movement at Samrat Yantra is surreal! 🌞", likes: 45, comments: 12, liked: false },
  { id: 2, user: "Dr_Verma", role: "Scientist", content: "Nadi Valaya simulation matches the ancient texts perfectly.", likes: 128, comments: 34, liked: true }
];

const INSIGHTS = [
  { title: "Why Ekadashi?", subtitle: "Digestive Rhythms" },
  { title: "Purnima Effects", subtitle: "Tides & Fluids" },
  { title: "Solar Equinox", subtitle: "Day & Night Balance" },
];

// --- ANIMATED NUMBER COMPONENT ---
const AnimatedNumber = ({ value, duration = 1000, suffix = '' }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseFloat(value);
    if (start === end) return;

    let totalFrame = duration / 16; // 60fps
    let increment = (end - start) / totalFrame;
    let current = start;
    
    const timer = setInterval(() => {
      current += increment;
      if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
        clearInterval(timer);
        current = end;
      }
      setDisplayValue(current);
    }, 16);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{displayValue.toFixed(1)}{suffix}</span>;
};

// --- TILT CARD COMPONENT ---
const TiltCard = ({ children, className = "" }) => {
  const [transform, setTransform] = useState("");

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = ((y - centerY) / centerY) * -5; // Max 5deg rotation
    const rotateY = ((x - centerX) / centerX) * 5;

    setTransform(`perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`);
  };

  const handleMouseLeave = () => {
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)");
  };

  return (
    <div 
      className={`transition-transform duration-200 ease-out ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform }}
    >
      {children}
    </div>
  );
};

// --- UTILITY COMPONENTS ---

const GoldLogo = ({ size = 60 }) => (
  <div className="relative flex items-center justify-center animate-pulse-slow" style={{ width: size, height: size }}>
    <Triangle 
      size={size} 
      className="text-[#D4A574] rotate-180 absolute inset-0 m-auto" 
      strokeWidth={1.5}
    />
    <div className="w-3 h-3 bg-[#D4A574] rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_20px_#D4A574]"></div>
  </div>
);

const StarField = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(40)].map((_, i) => (
      <div 
        key={i}
        className="absolute bg-white rounded-full animate-twinkle"
        style={{
          width: Math.random() * 2 + 1 + 'px',
          height: Math.random() * 2 + 1 + 'px',
          top: Math.random() * 100 + '%',
          left: Math.random() * 100 + '%',
          opacity: Math.random() * 0.5 + 0.2,
          animationDuration: Math.random() * 3 + 2 + 's',
          animationDelay: Math.random() * 2 + 's'
        }}
      />
    ))}
  </div>
);

const SectionHeader = ({ title, action }) => (
  <div className="flex justify-between items-end mb-4 px-2 animate-fade-in">
    <h3 className="text-[#D4A574] font-serif font-bold text-lg tracking-wide flex items-center gap-2">
      <Sparkles size={14} className="opacity-50 animate-spin-slow" /> {title}
    </h3>
    {action && <button className="text-xs text-[#D4A574]/70 font-bold uppercase hover:text-[#D4A574] transition-colors active:scale-95">{action}</button>}
  </div>
);

const GlassCard = ({ children, onClick, className = "", noPadding = false }) => (
  <div 
    onClick={onClick}
    className={`
      backdrop-blur-md rounded-[24px] border transition-all duration-300
      hover:bg-white/10 hover:border-[#D4A574]/40 active:scale-[0.98]
      shadow-lg hover:shadow-[#D4A574]/10
      ${noPadding ? '' : 'p-5'}
      ${className}
    `}
    style={{ 
      backgroundColor: COLORS.glass, 
      borderColor: COLORS.glassBorder,
    }}
  >
    {children}
  </div>
);

const FeatureButton = ({ icon: Icon, label, onClick }) => (
  <button 
    onClick={onClick}
    className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#3D4E6F]/40 border border-white/5 hover:bg-[#3D4E6F] hover:border-[#D4A574]/30 transition-all group w-full active:scale-95"
  >
    <Icon size={24} className="text-[#D4A574] mb-2 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-300" />
    <span className="text-white text-xs font-medium text-center leading-tight">{label}</span>
  </button>
);

// --- YANTRA DETAIL PAGE ---
const YantraDetail = ({ yantra, onBack }) => {
  const [activeTab, setActiveTab] = useState('sim');
  // Simulation State
  const [timeVal, setTimeVal] = useState(50); // 0-100
  const [monthVal, setMonthVal] = useState(20); // 0-100
  const [shadowLen, setShadowLen] = useState(yantra.baseShadow);
  const [azimuth, setAzimuth] = useState(yantra.baseAzimuth);

  // Extract Icon to a component variable to avoid "Object not valid as child" error
  const YantraIcon = yantra.icon;

  // Real-time simulation logic
  useEffect(() => {
    // Simple math to simulate changing physics
    const newShadow = yantra.baseShadow + (timeVal - 50) * 0.02 + (monthVal * 0.005);
    const newAzimuth = yantra.baseAzimuth + (timeVal * 0.5);
    setShadowLen(Math.abs(newShadow));
    setAzimuth(newAzimuth % 360);
  }, [timeVal, monthVal, yantra]);

  return (
    <div className="pb-32 animate-slide-up bg-[#2D3E5F] min-h-full">
      {/* Header Image Area */}
      <div className="relative h-72 rounded-b-[40px] overflow-hidden shadow-2xl">
        <img src={yantra.img} alt={yantra.name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2D3E5F] via-[#2D3E5F]/40 to-transparent"></div>
        
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20">
          <button onClick={onBack} className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white border border-white/10 hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-colors active:scale-90">
            <ChevronLeft size={24} />
          </button>
          <button className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white border border-white/10 active:scale-90 hover:text-[#D4A574]">
            <Share2 size={20} />
          </button>
        </div>

        <div className="absolute bottom-0 left-0 w-full p-6">
          <div className="flex items-center space-x-2 mb-2 animate-fade-in-up">
             <div className="p-1.5 bg-[#D4A574] rounded-lg text-[#2D3E5F]">
               <YantraIcon size={16} />
             </div>
             <span className="text-[#D4A574] text-xs font-bold uppercase tracking-widest">{yantra.subtitle}</span>
          </div>
          <h1 className="text-3xl font-serif font-bold text-white leading-tight animate-fade-in-up" style={{animationDelay: '0.1s'}}>{yantra.name}</h1>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex justify-between px-6 py-4 border-b border-white/5 sticky top-0 bg-[#2D3E5F]/95 backdrop-blur z-10">
        {['sim', 'theory', 'struct'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 text-xs font-bold uppercase tracking-widest transition-all relative ${
              activeTab === tab ? 'text-[#D4A574]' : 'text-white/40 hover:text-white'
            }`}
          >
            {tab === 'sim' && 'Simulation'}
            {tab === 'theory' && 'Theory & Math'}
            {tab === 'struct' && 'Structure'}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#D4A574] rounded-full animate-width-expand"></span>
            )}
          </button>
        ))}
      </div>

      {/* Interactive Content */}
      <div className="p-6 min-h-[400px]">
        
        {activeTab === 'sim' && (
          <div className="space-y-6 animate-fade-in">
            <GlassCard>
              <h3 className="text-white font-bold flex items-center mb-4">
                <Wind size={18} className="mr-2 text-[#D4A574] animate-pulse"/> Interactive Model
              </h3>
              
              {/* 3D Viewer Placeholder with Interaction */}
              <div className="bg-[#1e293b] rounded-xl h-48 flex items-center justify-center border border-white/5 mb-4 relative overflow-hidden group cursor-pointer shadow-inner">
                 <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-20"></div>
                 {/* Dynamic rotating icon based on slider */}
                 <Atom 
                    size={48} 
                    className="text-[#D4A574] opacity-80 transition-transform duration-100"
                    style={{ transform: `rotate(${timeVal * 3.6}deg) scale(${1 + monthVal/200})` }} 
                 />
                 <span className="absolute bottom-4 text-[10px] text-white/50 uppercase tracking-widest group-hover:text-[#D4A574] transition-colors">
                    Visualization Active
                 </span>
              </div>
              
              {/* Live Controls */}
              <div className="space-y-6">
                <div>
                   <label className="text-xs text-white/50 flex justify-between mb-2 font-bold uppercase">
                     <span>Time of Day</span> <span className="text-[#D4A574] font-mono">{Math.floor(6 + (timeVal/100)*12)}:{(Math.floor(timeVal%1 * 60)).toString().padStart(2,'0')}</span>
                   </label>
                   <input 
                     type="range" min="0" max="100" value={timeVal} onChange={(e) => setTimeVal(Number(e.target.value))}
                     className="w-full h-1.5 bg-[#3D4E6F] rounded-lg appearance-none cursor-pointer accent-[#D4A574] hover:accent-[#E5B685]" 
                   />
                </div>
                <div>
                   <label className="text-xs text-white/50 flex justify-between mb-2 font-bold uppercase">
                     <span>Solar Declination</span> <span className="text-[#D4A574] font-mono">{Math.floor(monthVal/8.3)}° N</span>
                   </label>
                   <input 
                     type="range" min="0" max="100" value={monthVal} onChange={(e) => setMonthVal(Number(e.target.value))}
                     className="w-full h-1.5 bg-[#3D4E6F] rounded-lg appearance-none cursor-pointer accent-[#06B6D4] hover:accent-[#67E8F9]" 
                   />
                </div>
              </div>
            </GlassCard>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#3D4E6F]/30 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1 font-bold">Shadow Length</p>
                <p className="text-white font-mono text-xl transition-all duration-300">{shadowLen.toFixed(2)}m</p>
              </div>
              <div className="bg-[#3D4E6F]/30 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1 font-bold">Azimuth</p>
                <p className="text-white font-mono text-xl transition-all duration-300">{azimuth.toFixed(1)}°</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'theory' && (
          <div className="space-y-6 animate-fade-in">
            <GlassCard>
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-[#D4A574]/10 rounded-lg text-[#D4A574]"><BookOpen size={20}/></div>
                <h3 className="text-white font-bold text-sm">Scientific Principle</h3>
              </div>
              <p className="text-white/80 text-sm leading-relaxed mb-4">{yantra.details.theory}</p>
            </GlassCard>

            <GlassCard className="border-[#06B6D4]/30">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-[#06B6D4]/10 rounded-lg text-[#06B6D4]"><Calculator size={20}/></div>
                <h3 className="text-white font-bold text-sm">Mathematical Formula</h3>
              </div>
              <div className="bg-[#0f172a] p-4 rounded-xl border border-white/10 font-mono text-xs text-[#06B6D4] whitespace-pre-wrap leading-relaxed shadow-inner">
                {yantra.details.formula}
              </div>
            </GlassCard>
          </div>
        )}

        {activeTab === 'struct' && (
          <div className="space-y-6 animate-fade-in">
             <GlassCard>
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-[#D4A574]/10 rounded-lg text-[#D4A574]"><Ruler size={20}/></div>
                  <h3 className="text-white font-bold text-sm">Construction Specs</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-xs text-white/50">Dimensions</span>
                    <span className="text-xs text-white font-mono text-right w-1/2">{yantra.details.dimensions}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-xs text-white/50">Materials</span>
                    <span className="text-xs text-white font-mono text-right w-1/2">{yantra.details.materials}</span>
                  </div>
                  <div className="flex justify-between pb-2">
                    <span className="text-xs text-white/50">Accuracy</span>
                    <span className="text-xs text-[#D4A574] font-bold text-right">{yantra.details.accuracy}</span>
                  </div>
                </div>
             </GlassCard>

             <h3 className="text-white font-bold text-sm px-2">Downloads</h3>
             <div className="space-y-2">
               <button className="w-full flex items-center justify-between p-4 bg-[#3D4E6F]/20 rounded-xl border border-white/5 hover:bg-[#3D4E6F]/40 transition-colors active:scale-[0.98] group">
                 <div className="flex items-center space-x-3">
                   <Box size={20} className="text-[#D4A574] group-hover:scale-110 transition-transform"/>
                   <div className="text-left">
                     <span className="text-white text-xs font-bold block">3D Model (.STL)</span>
                     <span className="text-white/40 text-[10px]">For 3D Printing</span>
                   </div>
                 </div>
                 <Download size={16} className="text-white/50 group-hover:text-white" />
               </button>
               <button className="w-full flex items-center justify-between p-4 bg-[#3D4E6F]/20 rounded-xl border border-white/5 hover:bg-[#3D4E6F]/40 transition-colors active:scale-[0.98] group">
                 <div className="flex items-center space-x-3">
                   <FileJson size={20} className="text-[#06B6D4] group-hover:scale-110 transition-transform"/>
                   <div className="text-left">
                     <span className="text-white text-xs font-bold block">Dataset (.JSON)</span>
                     <span className="text-white/40 text-[10px]">Raw observational data</span>
                   </div>
                 </div>
                 <Download size={16} className="text-white/50 group-hover:text-white" />
               </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- HAMBURGER MENU ---
const SideMenu = ({ isOpen, onClose, mode, onNavigate }) => (
  <>
    <div 
      className={`fixed inset-0 bg-black/60 z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    />
    <div 
      className={`fixed top-0 left-0 h-full w-72 bg-[#1e293b] z-[70] shadow-2xl transform transition-transform duration-300 border-r border-[#D4A574]/20 flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
      style={{ background: `linear-gradient(to bottom, ${COLORS.deepNavy}, #1a253a)` }}
    >
      <div className="p-6 border-b border-white/5 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-[#D4A574] flex items-center justify-center text-[#2D3E5F] font-bold">
            <User size={20} />
          </div>
          <div>
            <h3 className="text-white font-bold text-sm">Aditya Sharma</h3>
            <p className="text-white/50 text-xs">Lvl 5 Explorer</p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/50 hover:text-white"><X size={24} /></button>
      </div>

      <div className="p-4 space-y-2 flex-1 overflow-y-auto">
        <p className="text-[#D4A574] text-[10px] font-bold uppercase tracking-widest px-4 mb-2 mt-2">App Navigation</p>
        <MenuItem icon={User} label="My Profile" onClick={() => onNavigate('profile')} />
        <MenuItem icon={FileText} label="Documentation & Research" onClick={() => onNavigate('docs')} />
        <MenuItem icon={Settings} label="Settings" />
        <MenuItem icon={HelpCircle} label="Help & Support" />
        <div className="my-4 border-t border-white/5 mx-4"></div>
        <p className="text-[#D4A574] text-[10px] font-bold uppercase tracking-widest px-4 mb-2">Current Mode</p>
        <div className="px-4">
           <div className="bg-white/5 rounded-xl p-3 border border-white/10">
             <h4 className="text-white text-sm font-bold capitalize mb-1">{mode} Mode</h4>
             <p className="text-white/50 text-xs">Switching affects available tools.</p>
           </div>
        </div>
      </div>
      <div className="p-6 border-t border-white/5">
        <button className="flex items-center space-x-2 text-red-400 text-sm font-bold hover:text-red-300 w-full p-2 rounded-lg hover:bg-white/5 transition-colors">
          <LogOut size={18} /> <span>Log Out</span>
        </button>
      </div>
    </div>
  </>
);
const MenuItem = ({ icon: Icon, label, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-colors text-left active:scale-[0.98]">
    <Icon size={18} /> <span className="text-sm font-medium">{label}</span>
  </button>
);

// --- SCREENS ---
const OnboardingScreen = ({ onNavigate }) => (
  <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
       style={{ background: `linear-gradient(to bottom right, ${COLORS.deepNavy}, ${COLORS.midNavy}, ${COLORS.deepNavy})` }}>
    <StarField />
    <div className="w-full max-w-sm relative z-10 animate-slide-up">
      <div className="rounded-[32px] p-8 flex flex-col items-center text-center border backdrop-blur-xl" 
           style={{ backgroundColor: COLORS.glass, borderColor: COLORS.glassBorder, boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }}>
        <div className="mb-6 transform transition-transform hover:scale-110 duration-500"><GoldLogo size={90} /></div>
        <h1 className="text-2xl font-bold tracking-[0.2em] text-[#D4A574] mb-2 font-serif">ANANTAARAA</h1>
        <div className="w-32 h-[2px] mb-6" style={{ background: `linear-gradient(to right, transparent, ${COLORS.gold}, transparent)` }}></div>
        <h2 className="text-lg font-semibold text-white mb-3 tracking-widest">JOURNEY THROUGH<br/>COSMIC WISDOM</h2>
        <p className="text-sm text-white/70 mb-8 leading-relaxed font-light">Unlocking Bharat's Astronomical Heritage with Modern Technology</p>
        <p className="text-xs font-bold text-white/40 tracking-[0.15em] mb-4 uppercase">CHOOSE YOUR JOURNEY</p>
        <div className="w-full space-y-3">
          <button onClick={() => onNavigate('heritage')} className="w-full p-4 rounded-2xl bg-[#D4A574] text-[#2D3E5F] text-left group transition-all active:scale-95 shadow-lg shadow-[#D4A574]/20 hover:shadow-[#D4A574]/40 hover:-translate-y-1">
            <div className="flex items-center justify-between mb-1"><span className="font-bold tracking-wider">HERITAGE EXPLORER</span><Compass size={20} className="group-hover:rotate-45 transition-transform" /></div>
            <p className="text-[10px] opacity-80 font-medium">AR Tours, Stories & Culture</p>
          </button>
          <button onClick={() => onNavigate('scientist')} className="w-full p-4 rounded-2xl border border-[#D4A574]/30 bg-[#2D3E5F]/50 text-[#D4A574] text-left group transition-all active:scale-95 hover:bg-[#2D3E5F] hover:-translate-y-1">
            <div className="flex items-center justify-between mb-1"><span className="font-bold tracking-wider">SCIENTIST MODE</span><Atom size={20} className="group-hover:spin-slow transition-transform" /></div>
            <p className="text-[10px] opacity-70">Simulations & Blueprints</p>
          </button>
        </div>
      </div>
    </div>
  </div>
);

const HeritageExplorer = ({ onChangeTab }) => (
  <div className="space-y-6 pb-32 animate-slide-up">
    {/* TILT CARD HERO */}
    <TiltCard className="relative h-72 mx-2 mt-2 rounded-[32px] overflow-hidden shadow-2xl group border border-white/5 cursor-pointer">
      <img src="https://images.unsplash.com/photo-1590625856613-37d928081a2a?auto=format&fit=crop&w=800&q=80" alt="Jantar Mantar" className="w-full h-full object-cover opacity-90 transition-transform duration-1000 group-hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2D3E5F] via-[#2D3E5F]/30 to-transparent"></div>
      <div className="absolute bottom-0 left-0 w-full p-6">
        <div className="flex items-center space-x-2 mb-2"><span className="bg-[#D4A574] text-[#2D3E5F] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider animate-pulse">Live AR</span></div>
        <h2 className="text-2xl font-serif font-bold text-white mb-1">Virtual Jantar Mantar</h2>
        <p className="text-white/70 text-xs mb-4 max-w-[80%]">Immersive 3D tour with interactive hotspots and audio guides.</p>
        <button onClick={() => onChangeTab('arvr')} className="flex items-center space-x-2 bg-white/20 backdrop-blur-md border border-white/20 text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-all active:scale-95">
          <Scan size={16} /> <span>ENTER TOUR</span>
        </button>
      </div>
    </TiltCard>

    <div className="px-4">
      <SectionHeader title="Explore & Learn" />
      <div className="grid grid-cols-3 gap-3">
        <FeatureButton icon={GraduationCap} label="Classroom" onClick={() => onChangeTab('classroom')} />
        <FeatureButton icon={Search} label="Glossary" onClick={() => {}} />
        <FeatureButton icon={Sparkles} label="Occasions" onClick={() => {}} />
      </div>
    </div>

    <div className="px-4">
      <SectionHeader title="Cosmic Alignment" />
      <GlassCard className="bg-gradient-to-br from-[#3D4E6F] to-[#2D3E5F]">
        <div className="flex justify-between items-start mb-4">
          <div><p className="text-[#D4A574] text-[10px] font-bold tracking-widest uppercase mb-1">Tithi</p><h3 className="text-white font-serif text-lg">{DAILY_PANCHANGAM.tithi}</h3></div>
          <div className="text-right"><p className="text-[#D4A574] text-[10px] font-bold tracking-widest uppercase mb-1">Moon Phase</p><div className="flex items-center justify-end text-white"><Moon size={14} className="mr-1 fill-white" /> <AnimatedNumber value={82} suffix="%" /></div></div>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/10">
           <div className="text-center"><Sun size={16} className="mx-auto text-[#C4956F] mb-1" /><p className="text-[10px] text-white/60">{DAILY_PANCHANGAM.sunrise}</p></div>
           <div className="text-center"><Moon size={16} className="mx-auto text-blue-200 mb-1" /><p className="text-[10px] text-white/60">{DAILY_PANCHANGAM.sunset}</p></div>
           <div className="text-center"><Star size={16} className="mx-auto text-[#D4A574] mb-1" /><p className="text-[10px] text-white/60">{DAILY_PANCHANGAM.nakshatra}</p></div>
        </div>
      </GlassCard>
    </div>
  </div>
);

const ScientistMode = ({ onChangeTab, onOpenDetail }) => {
  const [activeYantra, setActiveYantra] = useState(YANTRA_DATA[0]);
  // Extract Icon for stable rendering
  const ActiveIcon = activeYantra.icon;

  return (
    <div className="space-y-6 pb-32 animate-slide-up">
      <div className="bg-[#3D4E6F]/30 p-6 pb-8 rounded-b-[40px] border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-[#06B6D4] via-transparent to-transparent"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div><h2 className="text-[#D4A574] font-mono text-lg tracking-widest font-bold">LAB_INTERFACE</h2><p className="text-white/50 text-xs">v2.4.0 // ONLINE</p></div>
            <div className="w-2 h-2 bg-[#06B6D4] rounded-full animate-pulse shadow-[0_0_10px_#06B6D4]"></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#2D3E5F]/80 p-3 rounded-xl border border-white/10">
              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Solar Azimuth</p>
              <p className="text-white font-mono text-lg"><AnimatedNumber value={142.5} suffix="°" /></p>
            </div>
            <div className="bg-[#2D3E5F]/80 p-3 rounded-xl border border-white/10">
              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">Altitude</p>
              <p className="text-white font-mono text-lg"><AnimatedNumber value={45.2} suffix="°" /></p>
            </div>
          </div>
        </div>
      </div>
      
      {/* CAROUSEL */}
      <div className="pl-4">
        <SectionHeader title="Select Instrument" />
        <div className="flex space-x-4 overflow-x-auto pb-6 pr-4 snap-x snap-mandatory hide-scrollbar">
          {YANTRA_DATA.map((yantra) => {
            const isActive = activeYantra.id === yantra.id;
            return (
              <div 
                key={yantra.id} 
                onClick={() => {
                  setActiveYantra(yantra);
                  onOpenDetail(yantra);
                }}
                className={`
                  snap-center shrink-0 w-[85%] max-w-[320px] rounded-[24px] overflow-hidden transition-all duration-300 group cursor-pointer border
                  ${isActive ? 'border-[#D4A574] shadow-[0_10px_30px_rgba(212,165,116,0.3)] scale-100 opacity-100' : 'border-white/5 opacity-60 scale-95'}
                `}
                style={{ backgroundColor: isActive ? '#3D4E6F' : '#2D3E5F' }}
              >
                <div className="h-40 relative overflow-hidden">
                   <img src={yantra.img} alt={yantra.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                   <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-lg text-white text-[10px] font-bold flex items-center">
                      <Clock size={10} className="mr-1" /> {yantra.time}
                   </div>
                </div>
                <div className="p-5 relative">
                   <div className={`absolute -top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-lg transition-colors ${isActive ? 'bg-[#D4A574] border-[#2D3E5F]' : 'bg-[#2D3E5F] border-white/20'}`}>
                     {isActive ? <CheckCircle2 size={16} className="text-[#2D3E5F]" /> : <div className="w-3 h-3 rounded-full border border-white/50" />}
                   </div>
                   <h3 className={`font-serif font-bold text-lg mb-1 ${isActive ? 'text-white' : 'text-white/70'}`}>{yantra.name}</h3>
                   <p className="text-[#D4A574] text-[10px] font-bold tracking-widest uppercase mb-2">{yantra.subtitle}</p>
                   <p className="text-white/60 text-xs leading-relaxed mb-4 line-clamp-2">{yantra.desc}</p>
                   <div className="flex flex-wrap gap-2">
                     {yantra.tags.map(tag => (
                       <span key={tag} className="text-[9px] font-mono text-[#06B6D4] bg-[#06B6D4]/10 px-2 py-1 rounded border border-[#06B6D4]/20">[{tag}]</span>
                     ))}
                   </div>
                   <div className="mt-3 text-center text-[10px] text-[#D4A574] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Tap for Details</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Quick Config */}
      <div className="px-4">
        <GlassCard className="relative overflow-hidden">
           <div className="relative z-10">
             <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-bold flex items-center"><Wind size={16} className="mr-2 text-[#D4A574]"/> Quick Config</h3>
                <button onClick={() => onChangeTab('compare')} className="text-[#D4A574] text-[10px] border border-[#D4A574] px-2 py-1 rounded hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-colors">COMPARE</button>
             </div>
             {/* Dynamic config summary based on active yantra */}
             <div className="bg-[#2D3E5F]/50 p-3 rounded-xl border border-white/5 mb-4 flex items-center space-x-3">
               <div className="w-10 h-10 rounded-lg bg-[#D4A574]/10 flex items-center justify-center text-[#D4A574]">
                 <ActiveIcon size={20} />
               </div>
               <div>
                 <p className="text-[10px] text-white/50 uppercase">Active Model</p>
                 <p className="text-white text-sm font-bold">{activeYantra.name}</p>
               </div>
             </div>
             <button className="w-full py-3 rounded-xl bg-[#06B6D4] text-white font-bold text-xs tracking-widest shadow-lg shadow-[#06B6D4]/20 hover:bg-[#0891b2] transition-colors active:scale-95">RUN SIMULATION</button>
           </div>
        </GlassCard>
      </div>
    </div>
  );
};

const Community = () => {
  const [posts, setPosts] = useState(COMMUNITY_POSTS);

  const toggleLike = (id) => {
    setPosts(posts.map(p => 
      p.id === id 
        ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } 
        : p
    ));
  };

  return (
    <div className="pb-32 animate-slide-up pt-6 px-4">
      <SectionHeader title="Cosmic Community" />
      <GlassCard className="mb-6">
         <div className="flex space-x-3 mb-3">
           <div className="w-8 h-8 bg-[#D4A574] rounded-full flex items-center justify-center text-[#2D3E5F] font-bold">Y</div>
           <input className="bg-transparent flex-1 text-sm text-white outline-none placeholder-white/30" placeholder="Share your discovery..." />
         </div>
         <div className="flex justify-end pt-2 border-t border-white/5">
           <button className="bg-[#3D4E6F] text-white/80 hover:text-white px-4 py-1.5 rounded-full text-xs flex items-center gap-2 transition-all">
             <Send size={12} /> Post
           </button>
         </div>
      </GlassCard>
      {posts.map((post) => (
        <GlassCard key={post.id} className="mb-4 bg-[#3D4E6F]/20 transition-all duration-300 hover:bg-[#3D4E6F]/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-[#2D3E5F] rounded-full flex items-center justify-center text-xs text-white border border-white/10">{post.user[0]}</div>
              <div><h4 className="text-white text-sm font-bold">{post.user}</h4><span className="text-[10px] text-[#D4A574] uppercase tracking-wider">{post.role}</span></div>
            </div>
          </div>
          <p className="text-white/80 text-sm leading-relaxed mb-3">{post.content}</p>
          <div className="flex items-center space-x-4 text-white/40 text-xs border-t border-white/5 pt-3">
            <button 
              onClick={() => toggleLike(post.id)}
              className={`flex items-center transition-colors ${post.liked ? 'text-[#D4A574]' : 'hover:text-white'}`}
            >
              <Heart size={14} className={`mr-1 transition-transform active:scale-125 ${post.liked ? 'fill-current' : ''}`}/> {post.likes}
            </button>
            <button className="flex items-center hover:text-cyan-400 transition-colors"><MessageCircle size={14} className="mr-1"/> {post.comments}</button>
          </div>
        </GlassCard>
      ))}
    </div>
  );
};

const ARVRMode = () => (<div className="p-6 text-white text-center pt-20 animate-fade-in"><Box size={64} className="mx-auto text-[#D4A574] mb-4 animate-bounce-slow"/> <h2 className="text-xl font-bold">AR Experience Loading...</h2></div>);
const Classroom = () => (<div className="p-6 text-white text-center pt-20 animate-fade-in"><GraduationCap size={64} className="mx-auto text-[#D4A574] mb-4 animate-bounce-slow"/> <h2 className="text-xl font-bold">Preparing Lesson...</h2></div>);
const Compare = () => (<div className="p-6 text-white text-center pt-20 animate-fade-in"><ArrowRightLeft size={64} className="mx-auto text-[#06B6D4] mb-4 animate-pulse"/> <h2 className="text-xl font-bold">Loading Data Sets...</h2></div>);

// --- MAIN APP ---
export default function App() {
  const [view, setView] = useState('onboarding');
  const [mode, setMode] = useState('heritage'); 
  const [tab, setTab] = useState('home'); 
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedYantra, setSelectedYantra] = useState(null); 
  const [isLoading, setIsLoading] = useState(false);

  const handleModeSwitch = (newMode) => {
    setIsLoading(true);
    setTimeout(() => {
      setMode(newMode);
      setTab('home');
      setSelectedYantra(null);
      setIsLoading(false);
    }, 800); // Fake loading delay for effect
  };

  const toggleMode = () => handleModeSwitch(mode === 'heritage' ? 'scientist' : 'heritage');

  const handleStart = (m) => {
    setIsLoading(true);
    setTimeout(() => {
      setMode(m);
      setView('app');
      setTab('home');
      setIsLoading(false);
    }, 600);
  };

  const isHeritage = mode === 'heritage';

  if (view === 'onboarding') return <OnboardingScreen onNavigate={handleStart} />;

  // Loading Overlay
  if (isLoading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#2D3E5F] z-50">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-[#D4A574]/30 border-t-[#D4A574] rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center"><GoldLogo size={24} /></div>
      </div>
      <p className="text-[#D4A574] mt-4 text-xs font-bold uppercase tracking-widest animate-pulse">Initializing {mode === 'heritage' ? 'Explorer' : 'Lab'}...</p>
    </div>
  );

  const renderContent = () => {
    if (selectedYantra) return <YantraDetail yantra={selectedYantra} onBack={() => setSelectedYantra(null)} />;
    if (tab === 'home') return isHeritage ? <HeritageExplorer onChangeTab={setTab} /> : <ScientistMode onChangeTab={setTab} onOpenDetail={setSelectedYantra} />;
    if (tab === 'community') return <Community />;
    if (tab === 'arvr') return <ARVRMode />;
    if (tab === 'classroom') return <Classroom />;
    if (tab === 'compare') return <Compare />;
    if (tab === 'profile') return <div className="text-white p-6 text-center pt-20">Profile Settings</div>;
    if (tab === 'docs') return <div className="text-white p-6 text-center pt-20">Docs</div>;
    return null;
  };

  return (
    <div className="min-h-screen max-w-md mx-auto relative shadow-2xl overflow-hidden font-sans flex flex-col"
         style={{ backgroundColor: COLORS.deepNavy }}>
      
      <SideMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} mode={mode} onNavigate={(t) => { setTab(t); setMenuOpen(false); }} />

      {!selectedYantra && (
        <header className="px-6 py-4 flex justify-between items-center sticky top-0 z-40 backdrop-blur-xl border-b border-white/5 transition-all duration-300" style={{ backgroundColor: `${COLORS.deepNavy}CC` }}>
          <button onClick={() => setMenuOpen(true)} className="p-2 -ml-2 text-[#D4A574] active:scale-90 transition-transform"><Menu size={24} /></button>
          <div className="flex items-center space-x-2 cursor-pointer group" onClick={() => setView('onboarding')}>
            <Triangle size={18} className="text-[#D4A574] rotate-180 fill-[#D4A574] group-hover:scale-110 transition-transform" />
            <h1 className="font-serif font-bold text-lg tracking-widest text-white group-hover:text-[#D4A574] transition-colors">ANANTAARAA</h1>
          </div>
          <button onClick={toggleMode} className="px-3 py-1 rounded-full bg-[#3D4E6F] border border-[#D4A574]/20 flex items-center gap-2 active:scale-95 transition-transform hover:bg-[#4a5d82]">
             <div className={`w-2 h-2 rounded-full transition-colors ${isHeritage ? 'bg-[#D4A574]' : 'bg-[#06B6D4]'}`}></div>
             <span className="text-[10px] font-bold uppercase text-white/80">{mode}</span>
          </button>
        </header>
      )}

      <main className="flex-1 overflow-y-auto scrollbar-hide bg-[#2D3E5F] relative">
        {renderContent()}
        <div className="h-24"></div> 
      </main>

      <button 
        className="fixed bottom-24 right-5 p-4 rounded-full shadow-2xl z-40 transition-transform hover:scale-110 active:scale-90 group"
        style={{ background: `linear-gradient(135deg, ${COLORS.gold}, ${COLORS.copper})` }}
      >
        <Mic size={24} className="text-[#2D3E5F] group-hover:animate-pulse" />
      </button>

      {!selectedYantra && (
        <div className="fixed bottom-5 left-5 right-5 z-50 max-w-md mx-auto">
          <div className="backdrop-blur-xl rounded-3xl px-2 py-3 flex justify-between items-center relative shadow-2xl transition-transform duration-300 ease-out translate-y-0" 
               style={{ backgroundColor: 'rgba(45, 62, 95, 0.9)', border: `1px solid ${COLORS.glassBorder}` }}>
            <div className="flex-1 flex justify-around">
              <NavButton icon={Compass} label="Home" active={tab === 'home'} onClick={() => setTab('home')} color={COLORS.gold} />
              <NavButton icon={Users} label="Social" active={tab === 'community'} onClick={() => setTab('community')} color={COLORS.gold} />
            </div>
            <div className="relative -top-8 mx-1">
               <div className="absolute inset-0 bg-[#2D3E5F] rounded-full -m-2"></div> 
               <button 
                 className="relative w-16 h-16 rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(0,0,0,0.4)] transition-transform active:scale-90 z-10 border-4 border-[#2D3E5F] group hover:-translate-y-1"
                 style={{ background: `linear-gradient(135deg, ${COLORS.gold}, ${isHeritage ? COLORS.copper : '#06B6D4'})` }}
               >
                 {isHeritage ? <Scan size={28} className="text-[#2D3E5F] group-hover:rotate-90 transition-transform duration-500" /> : <Wind size={28} className="text-white group-hover:spin-slow transition-transform" />}
               </button>
            </div>
            <div className="flex-1 flex justify-around">
              <NavButton icon={Box} label="AR/VR" active={tab === 'arvr'} onClick={() => setTab('arvr')} color={COLORS.gold} />
              {isHeritage ? (
                 <NavButton icon={GraduationCap} label="Class" active={tab === 'classroom'} onClick={() => setTab('classroom')} color={COLORS.gold} />
              ) : (
                 <NavButton icon={ArrowRightLeft} label="Compare" active={tab === 'compare'} onClick={() => setTab('compare')} color={COLORS.gold} />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const NavButton = ({ icon: Icon, label, active, onClick, color }) => (
  <button onClick={onClick} className="flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all duration-300 active:scale-90 relative group">
    <div className={`absolute inset-0 bg-white/5 rounded-xl transform transition-transform duration-300 ${active ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}></div>
    <Icon size={24} strokeWidth={active ? 2.5 : 2} className={`transition-colors duration-300 z-10 ${active ? '' : 'text-white/40 group-hover:text-white/70'}`} style={{ color: active ? color : undefined }} />
    <span className={`text-[9px] font-bold mt-1 transition-colors duration-300 z-10 ${active ? '' : 'text-white/40'}`} style={{ color: active ? color : undefined }}>{label}</span>
  </button>
);