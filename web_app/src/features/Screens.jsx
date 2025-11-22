import React, { useState } from "react";
import {
  Compass,
  Atom,
  Scan,
  GraduationCap,
  Search,
  Sparkles,
  Moon,
  Sun,
  Star,
  Clock,
  CheckCircle2,
  Wind,
  Send,
  Heart,
  MessageCircle,
  Box,
  ArrowRightLeft,
} from "lucide-react";
import {
  DAILY_PANCHANGAM,
  YANTRA_DATA,
  COMMUNITY_POSTS,
  COLORS,
} from "../data/constants";
import {
  TiltCard,
  SectionHeader,
  FeatureButton,
  GlassCard,
  AnimatedNumber,
  GoldLogo,
  StarField,
} from "../components/ui/Shared";

// --- ONBOARDING SCREEN ---
export const OnboardingScreen = ({ onNavigate }) => (
  <div
    className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
    style={{
      background: `linear-gradient(to bottom right, ${COLORS.deepNavy}, ${COLORS.midNavy}, ${COLORS.deepNavy})`,
    }}
  >
    <StarField />
    <div className="w-full max-w-sm relative z-10 animate-slide-up">
      <div
        className="rounded-[32px] p-8 flex flex-col items-center text-center border backdrop-blur-xl"
        style={{
          backgroundColor: COLORS.glass,
          borderColor: COLORS.glassBorder,
          boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
        }}
      >
        <div className="mb-6 transform transition-transform hover:scale-110 duration-500">
          <GoldLogo size={90} />
        </div>
        <h1 className="text-2xl font-bold tracking-[0.2em] text-[#D4A574] mb-2 font-serif">
          ANANTAARAA
        </h1>
        <div
          className="w-32 h-[2px] mb-6"
          style={{
            background: `linear-gradient(to right, transparent, ${COLORS.gold}, transparent)`,
          }}
        ></div>
        <h2 className="text-lg font-semibold text-white mb-3 tracking-widest">
          JOURNEY THROUGH
          <br />
          COSMIC WISDOM
        </h2>
        <p className="text-sm text-white/70 mb-8 leading-relaxed font-light">
          Unlocking Bharat's Astronomical Heritage with Modern Technology
        </p>
        <p className="text-xs font-bold text-white/40 tracking-[0.15em] mb-4 uppercase">
          CHOOSE YOUR JOURNEY
        </p>
        <div className="w-full space-y-3">
          <button
            onClick={() => onNavigate("heritage")}
            className="w-full p-4 rounded-2xl bg-[#D4A574] text-[#2D3E5F] text-left group transition-all active:scale-95 shadow-lg shadow-[#D4A574]/20 hover:shadow-[#D4A574]/40 hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold tracking-wider">
                HERITAGE EXPLORER
              </span>
              <Compass
                size={20}
                className="group-hover:rotate-45 transition-transform"
              />
            </div>
            <p className="text-[10px] opacity-80 font-medium">
              AR Tours, Stories & Culture
            </p>
          </button>
          <button
            onClick={() => onNavigate("scientist")}
            className="w-full p-4 rounded-2xl border border-[#D4A574]/30 bg-[#2D3E5F]/50 text-[#D4A574] text-left group transition-all active:scale-95 hover:bg-[#2D3E5F] hover:-translate-y-1"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold tracking-wider">SCIENTIST MODE</span>
              <Atom
                size={20}
                className="group-hover:spin-slow transition-transform"
              />
            </div>
            <p className="text-[10px] opacity-70">Simulations & Blueprints</p>
          </button>
        </div>
      </div>
    </div>
  </div>
);

// --- HERITAGE EXPLORER ---
export const HeritageExplorer = ({ onChangeTab }) => (
  <div className="space-y-6 pb-32 animate-slide-up">
    {/* UPDATED: Added md:h-96 for taller image on desktop */}
    <TiltCard className="relative h-72 md:h-96 mx-2 mt-2 rounded-[32px] overflow-hidden shadow-2xl group border border-white/5 cursor-pointer">
      <img
        src="https://images.unsplash.com/photo-1590625856613-37d928081a2a?auto=format&fit=crop&w=800&q=80"
        alt="Jantar Mantar"
        className="w-full h-full object-cover opacity-90 transition-transform duration-1000 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2D3E5F] via-[#2D3E5F]/30 to-transparent"></div>
      <div className="absolute bottom-0 left-0 w-full p-6">
        <div className="flex items-center space-x-2 mb-2">
          <span className="bg-[#D4A574] text-[#2D3E5F] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider animate-pulse">
            Live AR
          </span>
        </div>
        <h2 className="text-2xl font-serif font-bold text-white mb-1">
          Virtual Jantar Mantar
        </h2>
        <p className="text-white/70 text-xs mb-4 max-w-[80%]">
          Immersive 3D tour with interactive hotspots and audio guides.
        </p>
        <button
          onClick={() => onChangeTab("arvr")}
          className="flex items-center space-x-2 bg-white/20 backdrop-blur-md border border-white/20 text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-all active:scale-95"
        >
          <Scan size={16} /> <span>ENTER TOUR</span>
        </button>
      </div>
    </TiltCard>

    <div className="px-4">
      <SectionHeader title="Explore & Learn" />
      <div className="grid grid-cols-3 gap-3">
        <FeatureButton
          icon={GraduationCap}
          label="Classroom"
          onClick={() => onChangeTab("classroom")}
        />
        <FeatureButton icon={Search} label="Glossary" onClick={() => {}} />
        <FeatureButton icon={Sparkles} label="Occasions" onClick={() => {}} />
      </div>
    </div>

    <div className="px-4">
      <SectionHeader title="Cosmic Alignment" />
      <GlassCard className="bg-gradient-to-br from-[#3D4E6F] to-[#2D3E5F]">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-[#D4A574] text-[10px] font-bold tracking-widest uppercase mb-1">
              Tithi
            </p>
            <h3 className="text-white font-serif text-lg">
              {DAILY_PANCHANGAM.tithi}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-[#D4A574] text-[10px] font-bold tracking-widest uppercase mb-1">
              Moon Phase
            </p>
            <div className="flex items-center justify-end text-white">
              <Moon size={14} className="mr-1 fill-white" />{" "}
              <AnimatedNumber value={82} suffix="%" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-white/10">
          <div className="text-center">
            <Sun size={16} className="mx-auto text-[#C4956F] mb-1" />
            <p className="text-[10px] text-white/60">
              {DAILY_PANCHANGAM.sunrise}
            </p>
          </div>
          <div className="text-center">
            <Moon size={16} className="mx-auto text-blue-200 mb-1" />
            <p className="text-[10px] text-white/60">
              {DAILY_PANCHANGAM.sunset}
            </p>
          </div>
          <div className="text-center">
            <Star size={16} className="mx-auto text-[#D4A574] mb-1" />
            <p className="text-[10px] text-white/60">
              {DAILY_PANCHANGAM.nakshatra}
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  </div>
);

// --- SCIENTIST MODE ---
export const ScientistMode = ({ onChangeTab, onOpenDetail }) => {
  const [activeYantra, setActiveYantra] = useState(YANTRA_DATA[0]);
  const ActiveIcon = activeYantra.icon;

  return (
    <div className="space-y-6 pb-32 animate-slide-up">
      <div className="bg-[#3D4E6F]/30 p-6 pb-8 rounded-b-[40px] border-b border-white/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-[#06B6D4] via-transparent to-transparent"></div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-[#D4A574] font-mono text-lg tracking-widest font-bold">
                LAB_INTERFACE
              </h2>
              <p className="text-white/50 text-xs">v2.4.0 // ONLINE</p>
            </div>
            <div className="w-2 h-2 bg-[#06B6D4] rounded-full animate-pulse shadow-[0_0_10px_#06B6D4]"></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#2D3E5F]/80 p-3 rounded-xl border border-white/10">
              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">
                Solar Azimuth
              </p>
              <p className="text-white font-mono text-lg">
                <AnimatedNumber value={142.5} suffix="°" />
              </p>
            </div>
            <div className="bg-[#2D3E5F]/80 p-3 rounded-xl border border-white/10">
              <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">
                Altitude
              </p>
              <p className="text-white font-mono text-lg">
                <AnimatedNumber value={45.2} suffix="°" />
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* UPDATED: Added md:px-4 for better alignment on desktop */}
      <div className="pl-4 md:px-4">
        <SectionHeader title="Select Instrument" />
        {/* UPDATED: Added grid classes for desktop (md:grid...) */}
        <div className="flex space-x-4 overflow-x-auto pb-6 pr-4 snap-x snap-mandatory hide-scrollbar md:grid md:grid-cols-3 md:gap-6 md:space-x-0 md:overflow-visible">
          {YANTRA_DATA.map((yantra) => {
            const isActive = activeYantra.id === yantra.id;
            return (
              <div
                key={yantra.id}
                onClick={() => {
                  setActiveYantra(yantra);
                  onOpenDetail(yantra);
                }}
                // UPDATED: Adjusted width (md:w-full) and hover effects for desktop
                className={`
                  snap-center shrink-0 w-[85%] max-w-[320px] md:w-full md:max-w-none rounded-[24px] overflow-hidden transition-all duration-300 group cursor-pointer border
                  ${
                    isActive
                      ? "border-[#D4A574] shadow-[0_10px_30px_rgba(212,165,116,0.3)] scale-100 opacity-100"
                      : "border-white/5 opacity-60 scale-95 md:hover:opacity-100 md:hover:scale-[0.98]"
                  }
                `}
                style={{ backgroundColor: isActive ? "#3D4E6F" : "#2D3E5F" }}
              >
                <div className="h-40 relative overflow-hidden">
                  <img
                    src={yantra.img}
                    alt={yantra.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm px-2 py-1 rounded-lg text-white text-[10px] font-bold flex items-center">
                    <Clock size={10} className="mr-1" /> {yantra.time}
                  </div>
                </div>
                <div className="p-5 relative">
                  <div
                    className={`absolute -top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-lg transition-colors ${
                      isActive
                        ? "bg-[#D4A574] border-[#2D3E5F]"
                        : "bg-[#2D3E5F] border-white/20"
                    }`}
                  >
                    {isActive ? (
                      <CheckCircle2 size={16} className="text-[#2D3E5F]" />
                    ) : (
                      <div className="w-3 h-3 rounded-full border border-white/50" />
                    )}
                  </div>
                  <h3
                    className={`font-serif font-bold text-lg mb-1 ${
                      isActive ? "text-white" : "text-white/70"
                    }`}
                  >
                    {yantra.name}
                  </h3>
                  <p className="text-[#D4A574] text-[10px] font-bold tracking-widest uppercase mb-2">
                    {yantra.subtitle}
                  </p>
                  <p className="text-white/60 text-xs leading-relaxed mb-4 line-clamp-2">
                    {yantra.desc}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {yantra.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[9px] font-mono text-[#06B6D4] bg-[#06B6D4]/10 px-2 py-1 rounded border border-[#06B6D4]/20"
                      >
                        [{tag}]
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 text-center text-[10px] text-[#D4A574] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                    Tap for Details
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="px-4">
        <GlassCard className="relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold flex items-center">
                <Wind size={16} className="mr-2 text-[#D4A574]" /> Quick Config
              </h3>
              <button
                onClick={() => onChangeTab("compare")}
                className="text-[#D4A574] text-[10px] border border-[#D4A574] px-2 py-1 rounded hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-colors"
              >
                COMPARE
              </button>
            </div>
            <div className="bg-[#2D3E5F]/50 p-3 rounded-xl border border-white/5 mb-4 flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-[#D4A574]/10 flex items-center justify-center text-[#D4A574]">
                <ActiveIcon size={20} />
              </div>
              <div>
                <p className="text-[10px] text-white/50 uppercase">
                  Active Model
                </p>
                <p className="text-white text-sm font-bold">
                  {activeYantra.name}
                </p>
              </div>
            </div>
            <button className="w-full py-3 rounded-xl bg-[#06B6D4] text-white font-bold text-xs tracking-widest shadow-lg shadow-[#06B6D4]/20 hover:bg-[#0891b2] transition-colors active:scale-95">
              RUN SIMULATION
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

// --- COMMUNITY ---
export const Community = () => {
  const [posts, setPosts] = useState(COMMUNITY_POSTS);

  const toggleLike = (id) => {
    setPosts(
      posts.map((p) =>
        p.id === id
          ? {
              ...p,
              liked: !p.liked,
              likes: p.liked ? p.likes - 1 : p.likes + 1,
            }
          : p
      )
    );
  };

  return (
    <div className="pb-32 animate-slide-up pt-6 px-4">
      <SectionHeader title="Cosmic Community" />
      <GlassCard className="mb-6">
        <div className="flex space-x-3 mb-3">
          <div className="w-8 h-8 bg-[#D4A574] rounded-full flex items-center justify-center text-[#2D3E5F] font-bold">
            Y
          </div>
          <input
            className="bg-transparent flex-1 text-sm text-white outline-none placeholder-white/30"
            placeholder="Share your discovery..."
          />
        </div>
        <div className="flex justify-end pt-2 border-t border-white/5">
          <button className="bg-[#3D4E6F] text-white/80 hover:text-white px-4 py-1.5 rounded-full text-xs flex items-center gap-2 transition-all">
            <Send size={12} /> Post
          </button>
        </div>
      </GlassCard>
      {posts.map((post) => (
        <GlassCard
          key={post.id}
          className="mb-4 bg-[#3D4E6F]/20 transition-all duration-300 hover:bg-[#3D4E6F]/30"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-[#2D3E5F] rounded-full flex items-center justify-center text-xs text-white border border-white/10">
                {post.user[0]}
              </div>
              <div>
                <h4 className="text-white text-sm font-bold">{post.user}</h4>
                <span className="text-[10px] text-[#D4A574] uppercase tracking-wider">
                  {post.role}
                </span>
              </div>
            </div>
          </div>
          <p className="text-white/80 text-sm leading-relaxed mb-3">
            {post.content}
          </p>
          <div className="flex items-center space-x-4 text-white/40 text-xs border-t border-white/5 pt-3">
            <button
              onClick={() => toggleLike(post.id)}
              className={`flex items-center transition-colors ${
                post.liked ? "text-[#D4A574]" : "hover:text-white"
              }`}
            >
              <Heart
                size={14}
                className={`mr-1 transition-transform active:scale-125 ${
                  post.liked ? "fill-current" : ""
                }`}
              />{" "}
              {post.likes}
            </button>
            <button className="flex items-center hover:text-cyan-400 transition-colors">
              <MessageCircle size={14} className="mr-1" /> {post.comments}
            </button>
          </div>
        </GlassCard>
      ))}
    </div>
  );
};

export const Placeholders = {
  ARVR: () => (
    <div className="p-6 text-white text-center pt-20 animate-fade-in">
      <Box
        size={64}
        className="mx-auto text-[#D4A574] mb-4 animate-bounce-slow"
      />{" "}
      <h2 className="text-xl font-bold">AR Experience Loading...</h2>
    </div>
  ),
  Classroom: () => (
    <div className="p-6 text-white text-center pt-20 animate-fade-in">
      <GraduationCap
        size={64}
        className="mx-auto text-[#D4A574] mb-4 animate-bounce-slow"
      />{" "}
      <h2 className="text-xl font-bold">Preparing Lesson...</h2>
    </div>
  ),
  Compare: () => (
    <div className="p-6 text-white text-center pt-20 animate-fade-in">
      <ArrowRightLeft
        size={64}
        className="mx-auto text-[#06B6D4] mb-4 animate-pulse"
      />{" "}
      <h2 className="text-xl font-bold">Loading Data Sets...</h2>
    </div>
  ),
};
