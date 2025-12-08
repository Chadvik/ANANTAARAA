import React, { useState, useEffect } from "react";
import { Download, FileText, Box, BookOpen, Settings, ArrowLeft } from "lucide-react";
import { SpotlightCard } from "../components/ui/Shared";
import { YantraIllustration } from "../components/yantra/YantraIllustration";
import { SimulationControls } from "../components/yantra/SimulationControls";
import { YantraFindings } from "../components/yantra/YantraFindings";
import { calculateSamratYantra, formatTime, formatDeclination } from "../utils/yantraCalculations";
import { exportYantraSTL } from "../utils/yantraSTLGenerator.js";
import { generateYantraPDF } from "../utils/yantraPDFGenerator.js";

export const SamratYantraDetail = ({ yantra, onBack }) => {
  const [solarTime, setSolarTime] = useState(9.0);
  const [declination, setDeclination] = useState(0.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [calculations, setCalculations] = useState({
    shadowLen: yantra.baseShadow || 1.45,
    azimuth: yantra.baseAzimuth || 210,
    altitude: 45.2,
  });

  // Update calculations when parameters change
  useEffect(() => {
    const calc = calculateSamratYantra(solarTime, declination);
    setCalculations(calc);
  }, [solarTime, declination]);

  // Auto-play animation
  useEffect(() => {
    if (!isPlaying) return;
    
    const interval = setInterval(() => {
      setSolarTime((prev) => {
        const next = prev + 0.1;
        return next > 20 ? 4.0 : next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleReset = () => {
    setSolarTime(9.0);
    setDeclination(0.0);
    setIsPlaying(false);
  };

  const handleDownloadPDF = async () => {
    try {
      const params = {
        latitude: 26.92, // Default Jaipur latitude, can be made configurable
        longitude: 75.78,
        solarTime: solarTime,
        declination: declination,
      };
      
      await generateYantraPDF(yantra, params);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const handleDownloadSTL = () => {
    try {
      // For Samrat Yantra, use default latitude and gnomon height
      const params = {
        latitude: 26.92, // Jaipur latitude
        gnomonHeight: 22.6, // ~74 feet in meters
      };
      
      exportYantraSTL('samrat', params);
    } catch (error) {
      console.error("Error exporting STL:", error);
      alert("Failed to export STL file. Please try again or use the 3D Editor for more options.");
    }
  };

  return (
    <div className="min-h-screen text-white overflow-hidden relative z-10 px-6 md:px-12">
      {/* Header with Back Button */}
      <div className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-[#2D3E5F]/90 backdrop-blur-md sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-serif font-bold text-white">
              {yantra.name}
            </h2>
            <p className="text-xs text-[#D4A574] uppercase tracking-widest mt-1 font-bold">
              {yantra.subtitle}
            </p>
          </div>
        </div>
      </div>
      
      <div className="p-6 h-[calc(100vh-100px)] grid grid-cols-12 gap-6 animate-fade-in overflow-y-auto">
        {/* Left Column - Card Details & Parameters */}
        <div className="col-span-3 flex flex-col gap-6 overflow-y-auto pr-2 pb-20 scrollbar-hide">
          {/* Full Card Details */}
          <SpotlightCard className="p-4">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-serif font-bold text-white mb-1">
                  {yantra.name}
                </h2>
                <p className="text-[#D4A574] text-xs font-bold uppercase tracking-widest mb-2">
                  {yantra.subtitle}
                </p>
                <p className="text-white/70 text-sm leading-relaxed">
                  {yantra.desc}
                </p>
              </div>

              {yantra.details && (
                <div className="space-y-4 pt-4 border-t border-white/10">
                  <div>
                    <h4 className="text-xs font-bold text-[#06B6D4] uppercase tracking-widest mb-2">
                      Theory
                    </h4>
                    <p className="text-white/60 text-xs leading-relaxed">
                      {yantra.details.theory}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#06B6D4] uppercase tracking-widest mb-2">
                      Formula
                    </h4>
                    <pre className="text-white/60 text-xs font-mono bg-[#1E293B] p-2 rounded border border-white/5">
                      {yantra.details.formula}
                    </pre>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-[#D4A574] uppercase tracking-widest mb-1">
                        Dimensions
                      </h4>
                      <p className="text-white/60 text-xs">
                        {yantra.details.dimensions}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#D4A574] uppercase tracking-widest mb-1">
                        Materials
                      </h4>
                      <p className="text-white/60 text-xs">
                        {yantra.details.materials}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#D4A574] uppercase tracking-widest mb-1">
                      Accuracy
                    </h4>
                    <p className="text-white/60 text-xs">
                      {yantra.details.accuracy}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </SpotlightCard>

          {/* Parameters */}
          <SpotlightCard className="p-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Settings
                size={14}
                className="text-[#06B6D4] animate-spin-slow"
              />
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
                    defaultValue={i === 0 ? "26.92" : "75.78"}
                    className="w-full bg-[#1E293B] border border-white/10 rounded-lg p-2.5 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4] transition-all"
                  />
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>

        {/* Center Column - Illustration & Findings */}
        <div className="col-span-6 flex flex-col gap-6">
          {/* Illustration */}
          <div className="flex-1 bg-[#1E293B] rounded-3xl border border-white/10 relative overflow-hidden shadow-2xl">
            <YantraIllustration
              yantraId={yantra.id}
              solarTime={solarTime}
              declination={declination}
              showLocationPanel={false} // keep preview clean inside detail layout
            />
          </div>

          {/* Findings */}
          <SpotlightCard className="p-4">
            <YantraFindings
              shadowLen={calculations.shadowLen}
              azimuth={calculations.azimuth}
              altitude={calculations.altitude}
              yantraName={yantra.name}
            />
          </SpotlightCard>

          {/* Download Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleDownloadPDF}
              className="flex-1 py-3 bg-[#1E293B] hover:bg-[#2D3E5F] border border-white/10 text-white rounded-xl transition-all flex items-center justify-center gap-2 font-bold text-sm"
            >
              <FileText size={16} />
              Download PDF
            </button>
            <button
              onClick={handleDownloadSTL}
              className="flex-1 py-3 bg-[#1E293B] hover:bg-[#2D3E5F] border border-white/10 text-white rounded-xl transition-all flex items-center justify-center gap-2 font-bold text-sm"
            >
              <Box size={16} />
              Download 3D STL
            </button>
          </div>
        </div>

        {/* Right Column - Simulation & Control */}
        <div className="col-span-3 flex flex-col gap-6 pb-20 scrollbar-hide">
          <SpotlightCard className="p-4 shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <BookOpen size={14} className="text-[#D4A574]" />
              Simulation & Control
            </h3>
            <SimulationControls
              solarTime={solarTime}
              declination={declination}
              isPlaying={isPlaying}
              onSolarTimeChange={setSolarTime}
              onDeclinationChange={setDeclination}
              onTogglePlaying={() => setIsPlaying(!isPlaying)}
              onReset={handleReset}
              timeDisplay={formatTime(solarTime)}
              declinationDisplay={formatDeclination(declination)}
            />
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
};

