import React from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  BookOpen,
  Users,
  Microscope,
  GraduationCap,
  Cpu,
  Database,
  Globe,
  Compass,
  Layers,
  Sparkles,
  Share2,
  Play, // Previously fixed
  Target,
  Lightbulb,
  Star, // Added missing import
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { SpotlightCard } from "../components/ui/Shared";

export const AboutUs = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen text-white relative z-10 pb-20">
      <Header
        title="Our Vision & Journey"
        subtitle="Bridging Heritage with Innovation"
        actions={
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors text-sm font-bold uppercase tracking-wider"
          >
            <ArrowLeft size={16} /> Back Home
          </button>
        }
      />

      <div className="max-w-6xl mx-auto p-6 md:p-12 animate-fade-in space-y-20">
        {/* --- SECTION 1: THE ORIGIN (PRIMARY RESEARCH) --- */}
        <section className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4A574]/10 border border-[#D4A574]/30 text-[#D4A574] text-xs font-bold uppercase tracking-widest">
              <MapPin size={12} /> Primary Research
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white leading-tight">
              From the Grounds of <br />
              <span className="text-[#D4A574]">Jantar Mantar</span>
            </h1>
            <div className="space-y-4 text-lg text-white/70 leading-relaxed">
              <p>
                Our journey didn't start in a coding lab, but under the open sky
                of Jaipur and Ujjain. We visited the Jantar Mantar observatories
                to perform <strong>primary research</strong>, measuring the
                massive masonry instruments ourselves.
              </p>
              <p>
                We realized that currently, these instruments are fixed to
                specific locations. Our vision was to break this limitation:{" "}
                <strong>
                  A system that generates accurate Yantras based on ANY location
                  coordinates
                </strong>
                , preserving heritage while democratizing access to this ancient
                science.
              </p>
            </div>
          </div>

          <div className="relative h-80 md:h-[500px] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl group">
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E293B] via-transparent to-transparent opacity-60 z-10"></div>
            {/* REPLACE WITH YOUR PHOTO: public/images/research-visit.jpg */}
            <img
              src="/images/research-visit.jpg"
              onError={(e) =>
                (e.target.src =
                  "https://images.unsplash.com/photo-1599661046289-e31897846e41?q=80&w=1000&auto=format&fit=crop")
              } // Fallback
              alt="Team at Jantar Mantar"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute bottom-6 left-6 z-20">
              <div className="bg-black/50 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                <p className="text-white font-bold text-lg">
                  On-Site Field Study
                </p>
                <p className="text-[#D4A574] text-xs uppercase tracking-widest">
                  Measuring Dimensions & Shadows
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* --- SECTION 2: DECODING (SECONDARY RESEARCH) --- */}
        <section className="relative">
          <div className="absolute left-1/2 -translate-x-1/2 top-0 h-full w-px bg-gradient-to-b from-transparent via-white/10 to-transparent hidden md:block"></div>

          <SpotlightCard className="bg-[#1E293B]/60 border border-white/10 p-8 md:p-12 relative overflow-hidden">
            <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
              <div className="order-2 md:order-1 relative h-64 md:h-80 rounded-2xl overflow-hidden border border-white/10">
                {/* REPLACE WITH YOUR PHOTO: public/images/math-decoding.jpg */}
                <img
                  src="/images/math-decoding.jpg"
                  onError={(e) =>
                    (e.target.src =
                      "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?q=80&w=2070&auto=format&fit=crop")
                  } // Fallback
                  alt="Decoding Formulas"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="order-1 md:order-2 space-y-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 mb-2 ring-1 ring-blue-500/30">
                  <BookOpen size={24} />
                </div>
                <h2 className="text-3xl font-serif font-bold text-white">
                  Secondary Research: The Math
                </h2>
                <p className="text-white/70 leading-relaxed">
                  We dove deep into historical archives and scientific papers to
                  extract the precise formulas behind the Yantras. We mapped the{" "}
                  <strong>Equation of Time</strong>, declination algorithms, and
                  the geometric logic that allows a gnomon to track the sun with
                  2-second accuracy.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <span className="bg-[#0F172A] border border-white/10 px-3 py-1 rounded-lg text-xs font-mono text-[#06B6D4]">
                    H = L · tan(φ)
                  </span>
                  <span className="bg-[#0F172A] border border-white/10 px-3 py-1 rounded-lg text-xs font-mono text-[#06B6D4]">
                    δ ≈ 23.45° · sin(...)
                  </span>
                  <span className="bg-[#0F172A] border border-white/10 px-3 py-1 rounded-lg text-xs font-mono text-[#06B6D4]">
                    Azimuth Calc
                  </span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </section>

        {/* --- SECTION 3: USER CENTERED DESIGN --- */}
        <section className="space-y-12">
          <div className="text-center space-y-4 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-bold uppercase tracking-widest">
              <Users size={12} /> Design Philosophy
            </div>
            <h2 className="text-4xl font-serif font-bold text-white">
              User-Centered Design
            </h2>
            <p className="text-white/60 text-lg">
              Following UCD principles, we identified two distinct stakeholders
              for our platform. We tailored specific feature sets to meet their
              unique needs.
            </p>
          </div>

          {/* THE STAKEHOLDER FLOW */}
          <div className="grid md:grid-cols-2 gap-8 relative">
            {/* Connector Line */}
            <div className="hidden md:block absolute left-1/2 top-10 bottom-10 w-px bg-gradient-to-b from-white/5 via-[#D4A574]/50 to-white/5 -translate-x-1/2"></div>

            {/* LEFT: SCIENTIST MODE */}
            <SpotlightCard className="bg-gradient-to-br from-[#0B1120] to-[#152035] border border-[#06B6D4]/30 p-8 hover:border-[#06B6D4]/50 transition-all group h-full">
              <div className="flex items-center gap-4 mb-8 border-b border-white/5 pb-6">
                <div className="w-14 h-14 rounded-2xl bg-[#06B6D4]/10 flex items-center justify-center text-[#06B6D4] group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(6,182,212,0.2)]">
                  <Microscope size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">
                    Scientist Mode
                  </h3>
                  <p className="text-[#06B6D4] text-xs uppercase tracking-widest font-bold mt-1">
                    For Researchers & Scientists
                  </p>
                </div>
              </div>

              <ul className="space-y-5">
                {[
                  {
                    icon: Database,
                    text: "Dimension display with real-time 3D simulation",
                  },
                  {
                    icon: Cpu,
                    text: "Mathematical foundations & formula decoding",
                  },
                  {
                    icon: Layers,
                    text: "3D Downloadable Files (STL/OBJ) for replication",
                  },
                  {
                    icon: Globe,
                    text: "Comparison Mode (Jaipur vs Delhi vs Ujjain)",
                  },
                  { icon: Compass, text: "Step-by-Step Yantra Builder" },
                  {
                    icon: BookOpen,
                    text: "Glossary, references & research tools",
                  },
                  {
                    icon: Sparkles,
                    text: "Voice-assisted AI for doubt resolution",
                  },
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-4 text-sm text-white/80 group/item"
                  >
                    <div className="mt-0.5 p-1 rounded bg-[#06B6D4]/10 text-[#06B6D4]">
                      <item.icon size={14} />
                    </div>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>

            {/* RIGHT: HERITAGE MODE */}
            <SpotlightCard className="bg-gradient-to-bl from-[#0B1120] to-[#1e1b16] border border-[#D4A574]/30 p-8 hover:border-[#D4A574]/50 transition-all group h-full">
              <div className="flex items-center gap-4 mb-8 border-b border-white/5 pb-6">
                <div className="w-14 h-14 rounded-2xl bg-[#D4A574]/10 flex items-center justify-center text-[#D4A574] group-hover:scale-110 transition-transform shadow-[0_0_20px_rgba(212,165,116,0.2)]">
                  <GraduationCap size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">
                    Heritage Mode
                  </h3>
                  <p className="text-[#D4A574] text-xs uppercase tracking-widest font-bold mt-1">
                    For Students & Educators
                  </p>
                </div>
              </div>

              <ul className="space-y-5">
                {[
                  { icon: Play, text: "Animated Simulation of the Yantras" },
                  {
                    icon: Users,
                    text: "Avatar Agent Classroom (History & Purpose)",
                  },
                  {
                    icon: Layers,
                    text: "Interactive Hindu Calendar (Panchang)",
                  },
                  {
                    icon: MapPin,
                    text: "Location-aware AR Walkthrough of sites",
                  },
                  { icon: Globe, text: "Stellarium & Sky Maps" },
                  { icon: Star, text: "Nakshatras, Tithi & Planetary Motion" },
                  { icon: Lightbulb, text: "Gamified Learning Modules" },
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-4 text-sm text-white/80 group/item"
                  >
                    <div className="mt-0.5 p-1 rounded bg-[#D4A574]/10 text-[#D4A574]">
                      <item.icon size={14} />
                    </div>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </SpotlightCard>
          </div>
        </section>

        {/* --- SECTION 4: SHARED CAPABILITIES --- */}
        <section className="bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-32 bg-green-500/5 rounded-full blur-[100px]"></div>

          <div className="relative z-10 text-center space-y-8">
            <h3 className="text-2xl font-bold text-white flex items-center justify-center gap-3">
              <Share2 className="text-green-400" /> Shared Features
            </h3>
            <div className="flex flex-wrap justify-center gap-4">
              {[
                "Community Space for Publishing Research",
                "AI-Assisted Contextual Help",
                "User Profile & Cloud Sync",
                "360° Immersive Panoramic View",
                "3D Model Viewer",
              ].map((feat, i) => (
                <div
                  key={i}
                  className="bg-black/40 px-6 py-3 rounded-xl border border-white/10 hover:border-green-400/50 transition-colors flex items-center gap-2"
                >
                  <Target size={14} className="text-green-400" />
                  <span className="text-sm font-medium text-white/90">
                    {feat}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --- FOOTER: TEAM --- */}
        <div className="text-center pt-12 border-t border-white/10">
          <div className="max-w-4xl mx-auto">
            <div className="inline-block p-4 rounded-full bg-white/5 mb-8">
              <Users size={32} className="text-[#D4A574]" />
            </div>
            <h2 className="text-3xl font-serif font-bold text-white mb-6">
              Our Team
            </h2>
            <p className="text-white/60 mb-12">
              Passionate developers, designers, and researchers bridging the gap
              between ancient Indian astronomical science and modern digital
              capabilities.
            </p>

            <div className="flex justify-center">
              <div className="relative w-full max-w-md h-64 rounded-2xl overflow-hidden border border-white/10 group">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                {/* REPLACE WITH YOUR PHOTO: public/images/team-photo.jpg */}
                <img
                  src="/images/team-photo.jpg"
                  onError={(e) =>
                    (e.target.src =
                      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop")
                  } // Fallback
                  alt="Our Team"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute bottom-6 left-6 z-20 text-left">
                  <p className="text-white font-bold text-xl">The Creators</p>
                  <p className="text-[#D4A574] text-xs uppercase tracking-widest">
                    Building for Bharat
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
