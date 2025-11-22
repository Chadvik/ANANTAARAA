import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  Share2,
  Wind,
  Atom,
  BookOpen,
  Calculator,
  Ruler,
  Box,
  Download,
  FileJson,
} from "lucide-react";
import { GlassCard } from "../components/ui/Shared";

export const YantraDetail = ({ yantra, onBack }) => {
  const [activeTab, setActiveTab] = useState("sim");
  const [timeVal, setTimeVal] = useState(50);
  const [monthVal, setMonthVal] = useState(20);
  const [shadowLen, setShadowLen] = useState(yantra.baseShadow);
  const [azimuth, setAzimuth] = useState(yantra.baseAzimuth);

  const YantraIcon = yantra.icon;

  useEffect(() => {
    const newShadow =
      yantra.baseShadow + (timeVal - 50) * 0.02 + monthVal * 0.005;
    const newAzimuth = yantra.baseAzimuth + timeVal * 0.5;
    setShadowLen(Math.abs(newShadow));
    setAzimuth(newAzimuth % 360);
  }, [timeVal, monthVal, yantra]);

  return (
    <div className="pb-32 animate-slide-up bg-[#2D3E5F] min-h-full">
      {/* Header Image Area */}
      <div className="relative h-72 rounded-b-[40px] overflow-hidden shadow-2xl">
        <img
          src={yantra.img}
          alt={yantra.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2D3E5F] via-[#2D3E5F]/40 to-transparent"></div>

        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-20">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white border border-white/10 hover:bg-[#D4A574] hover:text-[#2D3E5F] transition-colors active:scale-90"
          >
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
            <span className="text-[#D4A574] text-xs font-bold uppercase tracking-widest">
              {yantra.subtitle}
            </span>
          </div>
          <h1
            className="text-3xl font-serif font-bold text-white leading-tight animate-fade-in-up"
            style={{ animationDelay: "0.1s" }}
          >
            {yantra.name}
          </h1>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex justify-between px-6 py-4 border-b border-white/5 sticky top-0 bg-[#2D3E5F]/95 backdrop-blur z-10">
        {["sim", "theory", "struct"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 text-xs font-bold uppercase tracking-widest transition-all relative ${
              activeTab === tab
                ? "text-[#D4A574]"
                : "text-white/40 hover:text-white"
            }`}
          >
            {tab === "sim" && "Simulation"}
            {tab === "theory" && "Theory & Math"}
            {tab === "struct" && "Structure"}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#D4A574] rounded-full animate-width-expand"></span>
            )}
          </button>
        ))}
      </div>

      {/* Interactive Content */}
      <div className="p-6 min-h-[400px]">
        {activeTab === "sim" && (
          <div className="space-y-6 animate-fade-in">
            <GlassCard>
              <h3 className="text-white font-bold flex items-center mb-4">
                <Wind size={18} className="mr-2 text-[#D4A574] animate-pulse" />{" "}
                Interactive Model
              </h3>

              {/* 3D Viewer Placeholder with Interaction */}
              <div className="bg-[#1e293b] rounded-xl h-48 flex items-center justify-center border border-white/5 mb-4 relative overflow-hidden group cursor-pointer shadow-inner">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-20"></div>
                <Atom
                  size={48}
                  className="text-[#D4A574] opacity-80 transition-transform duration-100"
                  style={{
                    transform: `rotate(${timeVal * 3.6}deg) scale(${
                      1 + monthVal / 200
                    })`,
                  }}
                />
                <span className="absolute bottom-4 text-[10px] text-white/50 uppercase tracking-widest group-hover:text-[#D4A574] transition-colors">
                  Visualization Active
                </span>
              </div>

              {/* Live Controls */}
              <div className="space-y-6">
                <div>
                  <label className="text-xs text-white/50 flex justify-between mb-2 font-bold uppercase">
                    <span>Time of Day</span>{" "}
                    <span className="text-[#D4A574] font-mono">
                      {Math.floor(6 + (timeVal / 100) * 12)}:
                      {Math.floor((timeVal % 1) * 60)
                        .toString()
                        .padStart(2, "0")}
                    </span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={timeVal}
                    onChange={(e) => setTimeVal(Number(e.target.value))}
                    className="w-full h-1.5 bg-[#3D4E6F] rounded-lg appearance-none cursor-pointer accent-[#D4A574] hover:accent-[#E5B685]"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/50 flex justify-between mb-2 font-bold uppercase">
                    <span>Solar Declination</span>{" "}
                    <span className="text-[#D4A574] font-mono">
                      {Math.floor(monthVal / 8.3)}° N
                    </span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={monthVal}
                    onChange={(e) => setMonthVal(Number(e.target.value))}
                    className="w-full h-1.5 bg-[#3D4E6F] rounded-lg appearance-none cursor-pointer accent-[#06B6D4] hover:accent-[#67E8F9]"
                  />
                </div>
              </div>
            </GlassCard>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#3D4E6F]/30 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1 font-bold">
                  Shadow Length
                </p>
                <p className="text-white font-mono text-xl transition-all duration-300">
                  {shadowLen.toFixed(2)}m
                </p>
              </div>
              <div className="bg-[#3D4E6F]/30 p-4 rounded-xl border border-white/5">
                <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1 font-bold">
                  Azimuth
                </p>
                <p className="text-white font-mono text-xl transition-all duration-300">
                  {azimuth.toFixed(1)}°
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "theory" && (
          <div className="space-y-6 animate-fade-in">
            <GlassCard>
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-[#D4A574]/10 rounded-lg text-[#D4A574]">
                  <BookOpen size={20} />
                </div>
                <h3 className="text-white font-bold text-sm">
                  Scientific Principle
                </h3>
              </div>
              <p className="text-white/80 text-sm leading-relaxed mb-4">
                {yantra.details.theory}
              </p>
            </GlassCard>

            <GlassCard className="border-[#06B6D4]/30">
              <div className="flex items-center space-x-3 mb-3">
                <div className="p-2 bg-[#06B6D4]/10 rounded-lg text-[#06B6D4]">
                  <Calculator size={20} />
                </div>
                <h3 className="text-white font-bold text-sm">
                  Mathematical Formula
                </h3>
              </div>
              <div className="bg-[#0f172a] p-4 rounded-xl border border-white/10 font-mono text-xs text-[#06B6D4] whitespace-pre-wrap leading-relaxed shadow-inner">
                {yantra.details.formula}
              </div>
            </GlassCard>
          </div>
        )}

        {activeTab === "struct" && (
          <div className="space-y-6 animate-fade-in">
            <GlassCard>
              <div className="flex items-center space-x-3 mb-4">
                <div className="p-2 bg-[#D4A574]/10 rounded-lg text-[#D4A574]">
                  <Ruler size={20} />
                </div>
                <h3 className="text-white font-bold text-sm">
                  Construction Specs
                </h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-xs text-white/50">Dimensions</span>
                  <span className="text-xs text-white font-mono text-right w-1/2">
                    {yantra.details.dimensions}
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-xs text-white/50">Materials</span>
                  <span className="text-xs text-white font-mono text-right w-1/2">
                    {yantra.details.materials}
                  </span>
                </div>
                <div className="flex justify-between pb-2">
                  <span className="text-xs text-white/50">Accuracy</span>
                  <span className="text-xs text-[#D4A574] font-bold text-right">
                    {yantra.details.accuracy}
                  </span>
                </div>
              </div>
            </GlassCard>

            <h3 className="text-white font-bold text-sm px-2">Downloads</h3>
            <div className="space-y-2">
              <button className="w-full flex items-center justify-between p-4 bg-[#3D4E6F]/20 rounded-xl border border-white/5 hover:bg-[#3D4E6F]/40 transition-colors active:scale-[0.98] group">
                <div className="flex items-center space-x-3">
                  <Box
                    size={20}
                    className="text-[#D4A574] group-hover:scale-110 transition-transform"
                  />
                  <div className="text-left">
                    <span className="text-white text-xs font-bold block">
                      3D Model (.STL)
                    </span>
                    <span className="text-white/40 text-[10px]">
                      For 3D Printing
                    </span>
                  </div>
                </div>
                <Download
                  size={16}
                  className="text-white/50 group-hover:text-white"
                />
              </button>
              <button className="w-full flex items-center justify-between p-4 bg-[#3D4E6F]/20 rounded-xl border border-white/5 hover:bg-[#3D4E6F]/40 transition-colors active:scale-[0.98] group">
                <div className="flex items-center space-x-3">
                  <FileJson
                    size={20}
                    className="text-[#06B6D4] group-hover:scale-110 transition-transform"
                  />
                  <div className="text-left">
                    <span className="text-white text-xs font-bold block">
                      Dataset (.JSON)
                    </span>
                    <span className="text-white/40 text-[10px]">
                      Raw observational data
                    </span>
                  </div>
                </div>
                <Download
                  size={16}
                  className="text-white/50 group-hover:text-white"
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
