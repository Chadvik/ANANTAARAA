import React, { useState } from "react";
import {
  Database,
  Download,
  Settings,
  Play,
  Atom,
  Calculator,
  BookOpen,
  FileText,
  MoreVertical,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import {
  WebCard,
  SpotlightCard,
  ScrambleText,
  Levitating,
} from "../components/ui/Shared";
import { YANTRAS } from "../data/constants";

export const ScientistDashboard = () => {
  const [selectedYantra, setSelectedYantra] = useState(YANTRAS[0]);
  return (
    <div className="min-h-screen pl-64 text-white overflow-hidden relative z-10">
      <Header
        title="Scientist Laboratory"
        subtitle="Simulation & Analysis Workspace"
        actions={
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-[#06B6D4]/10 text-[#06B6D4] border border-[#06B6D4]/30 rounded-lg text-xs font-bold hover:bg-[#06B6D4]/20 flex items-center gap-2 transition-colors">
              <Database size={14} /> Bulk Upload
            </button>
            <button className="px-4 py-2 bg-white/10 text-white rounded-lg text-xs font-bold hover:bg-white/20 flex items-center gap-2 transition-colors">
              <Download size={14} /> Export
            </button>
          </div>
        }
      />
      <div className="p-6 h-[calc(100vh-80px)] grid grid-cols-12 gap-6 animate-fade-in">
        {/* Left Column */}
        <div className="col-span-3 flex flex-col gap-6 overflow-y-auto pr-2 pb-20 scrollbar-hide">
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-[#D4A574] uppercase tracking-widest">
              Select Instrument
            </h3>
            <div className="space-y-4">
              {YANTRAS.map((y, i) => (
                <div
                  key={y.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <WebCard
                    yantra={y}
                    active={selectedYantra.id === y.id}
                    onClick={() => setSelectedYantra(y)}
                  />
                </div>
              ))}
            </div>
          </div>
          <SpotlightCard className="p-4 mt-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Settings
                size={14}
                className="text-[#06B6D4] animate-spin-slow"
              />{" "}
              Parameters
            </h3>
            <div className="space-y-4">
              {["Latitude (N)", "Longitude (E)"].map((l, i) => (
                <div key={i}>
                  <label className="text-xs text-white/50 block mb-1 font-medium">
                    {l}
                  </label>
                  <input
                    type="text"
                    defaultValue={i === 0 ? "23.17" : "75.78"}
                    className="w-full bg-[#1E293B] border border-white/10 rounded-lg p-2.5 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4] transition-all"
                  />
                </div>
              ))}
              <div className="pt-4 border-t border-white/10">
                <button className="w-full py-3 bg-[#06B6D4] hover:bg-[#0891b2] text-white font-bold rounded-xl shadow-lg shadow-[#06B6D4]/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98] group relative overflow-hidden">
                  <span className="relative z-10 flex items-center gap-2">
                    <Play size={16} className="group-hover:fill-white" /> Run
                    Simulation
                  </span>
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
                </button>
              </div>
            </div>
          </SpotlightCard>
        </div>

        {/* Center Column */}
        <div className="col-span-6 bg-[#1E293B] rounded-3xl border border-white/10 relative overflow-hidden group shadow-2xl">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-10 pointer-events-none"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-[#06B6D4] shadow-[0_0_20px_#06B6D4] animate-scan pointer-events-none"></div>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Levitating>
              <div className="w-72 h-72 rounded-full border border-dashed border-[#06B6D4]/30 flex items-center justify-center animate-spin-slow">
                <div className="w-56 h-56 rounded-full border border-[#06B6D4]/50 flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.2)]">
                  <Atom size={80} className="text-[#06B6D4] animate-float" />
                </div>
              </div>
            </Levitating>
            <p className="mt-8 text-[#06B6D4] font-mono text-xs uppercase tracking-widest animate-pulse">
              Generating Physics Mesh...
            </p>
          </div>
          <div className="absolute bottom-6 left-6 bg-black/40 backdrop-blur px-4 py-3 rounded-xl border border-white/10 flex items-center gap-4">
            <div>
              <p className="text-[10px] text-white/50 uppercase font-bold">
                Shadow Length
              </p>
              <p className="text-xl font-mono font-bold text-white">
                <ScrambleText text="1.42m" />
              </p>
            </div>
            <div className="w-[1px] h-8 bg-white/10"></div>
            <div>
              <p className="text-[10px] text-white/50 uppercase font-bold">
                Sun Declination
              </p>
              <p className="text-xl font-mono font-bold text-white">
                <ScrambleText text="+23.4°" />
              </p>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="col-span-3 flex flex-col gap-6 pb-20 scrollbar-hide">
          <SpotlightCard className="p-4 shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Calculator size={14} className="text-[#D4A574]" /> Real-time Data
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#1E293B] p-3 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 mb-1">Azimuth</p>
                <p className="text-lg font-mono text-[#06B6D4]">
                  <ScrambleText text="142.5°" />
                </p>
              </div>
              <div className="bg-[#1E293B] p-3 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 mb-1">Altitude</p>
                <p className="text-lg font-mono text-[#06B6D4]">
                  <ScrambleText text="45.2°" />
                </p>
              </div>
            </div>
          </SpotlightCard>
          <SpotlightCard className="p-4 flex-1 flex flex-col shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <BookOpen size={14} className="text-[#D4A574]" /> Documentation
            </h3>
            <div className="flex-1 overflow-y-auto pr-1 space-y-3 scrollbar-hide">
              {["Geometric Formula.pdf", "Historical Context.docx"].map(
                (doc, i) => (
                  <div
                    key={i}
                    className="p-3 bg-white/5 rounded-xl border border-white/5 hover:border-[#06B6D4]/30 cursor-pointer group transition-all hover:bg-white/10 animate-slide-up"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <FileText
                        size={16}
                        className="text-white/40 group-hover:text-[#06B6D4] transition-colors"
                      />
                      <MoreVertical
                        size={14}
                        className="text-white/20 group-hover:text-white"
                      />
                    </div>
                    <p className="text-xs font-bold text-white group-hover:text-[#06B6D4] transition-colors">
                      {doc}
                    </p>
                  </div>
                )
              )}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
};
