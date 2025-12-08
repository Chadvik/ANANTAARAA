import React, { useState, useEffect, useMemo } from "react";
import { Download, FileText, Box, BookOpen, Settings, ArrowLeft, Target } from "lucide-react";
import { SpotlightCard } from "../components/ui/Shared";
import { SimulationControls } from "../components/yantra/SimulationControls";
import { ShankuControls } from "../components/yantra/ShankuControls";
import { RamaControls } from "../components/yantra/RamaControls";
import { YantraFindings } from "../components/yantra/YantraFindings";
import { ShankuFindings } from "../components/yantra/ShankuFindings";
import { calculateSamratYantra, formatTime, formatDeclination } from "../utils/yantraCalculations";
import { calculateShankuYantra } from "../utils/shankuLogic";
import { RoyalAstronomerPanel } from "../components/yantra/RoyalAstronomerPanel";
import { YantraIllustration } from "../components/yantra/YantraIllustration";
import { exportYantraSTL } from "../utils/yantraSTLGenerator.js";
import { generateYantraPDF } from "../utils/yantraPDFGenerator.js";

const SIMULATOR_PATHS = {
  samrat: "/samrat_yantra_standalone.html",
  rama: "/rama_samrat_yantra.html",
  shanku: "/shanku_illustration.html",
  nadi: "/nadi_valaya.html",
};

export const YantraDetail = ({ yantra, onBack }) => {
  // Samrat parameters
  const [solarTime, setSolarTime] = useState(9.0);
  const [declination, setDeclination] = useState(0.0);
  
  // Shanku parameters
  const [latitude, setLatitude] = useState(26.92);
  const [longitude, setLongitude] = useState(75.78);
  const [dayOfYear, setDayOfYear] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / (1000 * 60 * 60 * 24));
  });
  const [timeOfDay, setTimeOfDay] = useState(() => {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
  });
  
  // Rama parameters
  const [sunPath, setSunPath] = useState(90); // 0-180, 90 is noon
  
  // Common state
  const [isPlaying, setIsPlaying] = useState(false);
  const [calculations, setCalculations] = useState({
    shadowLen: yantra.baseShadow || 1.45,
    azimuth: yantra.baseAzimuth || 210,
    altitude: 45.2,
  });
  
  // Findings from HTML files
  const [htmlFindings, setHtmlFindings] = useState(null);

  // Determine yantra type
  const isSamrat = yantra.id === "samrat";
  const isShanku = yantra.id === "shanku";
  const isRama = yantra.id === "rama";
  const isNadi = yantra.id === "nadi";

  const calculationsMemo = useMemo(() => {
    if (isSamrat) {
      return calculateSamratYantra(solarTime, declination);
    }
    if (isShanku || isNadi) {
      return calculateShankuYantra(latitude, longitude, dayOfYear, timeOfDay);
    }
    return {
      shadowLen: yantra.baseShadow || 1.2,
      azimuth: yantra.baseAzimuth || 180,
      altitude: 45.0,
    };
  }, [
    isSamrat,
    isShanku,
    isNadi,
    solarTime,
    declination,
    latitude,
    longitude,
    dayOfYear,
    timeOfDay,
    yantra.baseShadow,
    yantra.baseAzimuth,
  ]);

  useEffect(() => {
    setCalculations(calculationsMemo);
  }, [calculationsMemo]);

  // Listen for findings from HTML iframe
  useEffect(() => {
    const handleMessage = (event) => {
      // Only accept messages from our HTML files
      if (event.data && event.data.type === 'findings') {
        setHtmlFindings(event.data.findings);
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const simBaseLength = 280;
  const simLat = latitude;
  const simGnomonHeight = simBaseLength * Math.tan((simLat * Math.PI) / 180);

  // Auto-play animations
  useEffect(() => {
    if (!isPlaying) return;
    
    if (isSamrat) {
      const interval = setInterval(() => {
        setSolarTime((prev) => {
          const next = prev + 0.1;
          return next > 20 ? 4.0 : next;
        });
      }, 100);
      return () => clearInterval(interval);
    } else if (isShanku || isNadi) {
      const interval = setInterval(() => {
        setTimeOfDay((prev) => {
          const next = prev + 0.1;
          return next > 24 ? 0.0 : next;
        });
      }, 100);
      return () => clearInterval(interval);
    } else if (isRama) {
      const interval = setInterval(() => {
        setSunPath((prev) => {
          const next = prev + 0.5;
          return next > 180 ? 0.0 : next;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isPlaying, isSamrat, isShanku, isRama, isNadi]);

  const handleReset = () => {
    if (isSamrat) {
      setSolarTime(9.0);
      setDeclination(0.0);
    } else if (isShanku || isNadi) {
      setLatitude(26.92);
      setLongitude(75.78);
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 0);
      setDayOfYear(Math.floor((now - start) / (1000 * 60 * 60 * 24)));
      setTimeOfDay(now.getHours() + now.getMinutes() / 60);
    } else if (isRama) {
      setSunPath(90);
    }
    setIsPlaying(false);
  };

  const handleDownloadPDF = async () => {
    try {
      // Prepare parameters based on yantra type
      const params = {
        latitude: latitude,
        longitude: longitude,
        dayOfYear: isShanku ? dayOfYear : null,
        timeOfDay: isShanku ? timeOfDay : null,
        solarTime: isSamrat ? solarTime : null,
        declination: isSamrat ? declination : null,
      };
      
      await generateYantraPDF(yantra, params);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const handleDownloadSTL = () => {
    try {
      // Prepare parameters based on yantra type
      let params = {};
      
      if (isShanku) {
        // For Shanku, use default dimensions (can be customized)
        params = {
          gnomonHeight: 2,
          baseRadius: 3, // gnomonHeight * 1.5
        };
      } else if (isRama) {
        // For Rama, use default dimensions
        params = {
          radius: 12,
          wallHeight: 12,
          pillarRadius: 1.6,
        };
      } else if (isSamrat) {
        // For Samrat, use latitude and default gnomon height
        params = {
          latitude: latitude || 26.92,
          gnomonHeight: 22.6, // ~74 feet in meters
        };
      }
      
      exportYantraSTL(yantra.id, params);
    } catch (error) {
      console.error("Error exporting STL:", error);
      alert("Failed to export STL file. Please try again or use the 3D Editor for more options.");
    }
  };

  const analysisContext = useMemo(
    () => ({
      id: yantra.id,
      name: yantra.name,
      subtitle: yantra.subtitle,
      solarTime,
      declination,
      latitude,
      longitude,
      dayOfYear,
      timeOfDay,
      sunPath,
      calculations,
    }),
    [
      yantra.id,
      yantra.name,
      yantra.subtitle,
      solarTime,
      declination,
      latitude,
      longitude,
      dayOfYear,
      timeOfDay,
      sunPath,
      calculations,
    ]
  );

  return (
    <div className="relative min-h-screen bg-[#030712] text-white overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#0d1b3d,transparent_70%)] opacity-70" />
        <div className="absolute top-20 -right-32 w-[420px] h-[420px] bg-[#0891b2]/25 blur-[220px]" />
        <div className="absolute bottom-10 -left-32 w-[360px] h-[360px] bg-[#d4a574]/15 blur-[210px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 md:px-12 py-8 space-y-5">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-white/70 hover:text-white text-xs uppercase tracking-[0.4em]"
        >
          <ArrowLeft size={16} />
          Back
        </button>
        <div className="space-y-3 max-w-4xl">
          <p className="text-xs uppercase tracking-[0.6em] text-[#06B6D4] font-semibold">
            Jantar Mantar Instrument Laboratory
          </p>
          <h1 className="text-4xl md:text-5xl font-serif font-bold">{yantra.name}</h1>
          <p className="text-[#d4a574] uppercase tracking-[0.6em] text-sm font-semibold">
            {yantra.subtitle}
          </p>
          <p className="text-white/70 leading-relaxed">{yantra.desc}</p>
        </div>
      </header>

      {/* Quick cards */}
      <section className="relative z-10 px-6 md:px-12 pb-10 space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { label: "Dimensions", value: yantra.details?.dimensions || "—" },
            { label: "Materials", value: yantra.details?.materials || "—" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[24px] border border-white/10 bg-white/5/40 backdrop-blur-sm p-4 flex flex-col gap-2"
            >
              <span className="text-[11px] uppercase tracking-[0.4em] text-white/50 font-semibold">
                {stat.label}
              </span>
              <span className="text-lg font-semibold text-white">{stat.value}</span>
            </div>
          ))}
        </div>

        {/* Main Findings - Simple cards matching the style above */}
        <div className="grid gap-4 md:grid-cols-3">
          {(() => {
            // Use findings from HTML if available, otherwise use calculations
            const findings = htmlFindings || {
              shadowLength: calculations.shadowLen,
              azimuth: calculations.azimuth,
              altitude: calculations.altitude,
            };

            if (isShanku || isNadi) {
              return [
                { label: "Shadow Length", value: `${findings.shadowLength?.toFixed(2) || calculations.shadowLen.toFixed(2)}m` },
                { label: "Sun Altitude", value: `${findings.altitude?.toFixed(1) || calculations.altitude.toFixed(1)}°` },
                { label: "Azimuth", value: `${findings.azimuth?.toFixed(1) || calculations.azimuth.toFixed(1)}°` },
              ];
            } else if (isSamrat) {
              return [
                { label: "Shadow Length", value: `${findings.shadowLength?.toFixed(2) || calculations.shadowLen.toFixed(2)}m` },
                { label: "Azimuth", value: `${findings.azimuth?.toFixed(1) || calculations.azimuth.toFixed(1)}°` },
                { label: "Altitude", value: `${findings.altitude?.toFixed(1) || calculations.altitude.toFixed(1)}°` },
              ];
            } else {
              return [
                { label: "Shadow Length", value: `${findings.shadowLength?.toFixed(2) || calculations.shadowLen.toFixed(2)}m` },
                { label: "Azimuth", value: `${findings.azimuth?.toFixed(1) || calculations.azimuth.toFixed(1)}°` },
                { label: "Altitude", value: `${findings.altitude?.toFixed(1) || calculations.altitude.toFixed(1)}°` },
              ];
            }
          })().map((finding) => (
            <div
              key={finding.label}
              className="rounded-[24px] border border-white/10 bg-white/5/40 backdrop-blur-sm p-4 flex flex-col gap-2"
            >
              <span className="text-[11px] uppercase tracking-[0.4em] text-white/50 font-semibold">
                {finding.label}
              </span>
              <span className="text-lg font-semibold text-white">{finding.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Main layout */}
      <main className="relative z-10 px-6 md:px-12 pb-20 max-w-[1600px] mx-auto">
        <div className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)] items-start">
          {/* Knowledge column */}
          <div className="flex flex-col gap-6">
            <div className="rounded-[32px] border border-white/10 bg-[#0a1224]/80 p-6 space-y-6">
              <div>
                <h3 className="text-xs uppercase tracking-[0.6em] text-[#06B6D4] font-bold mb-2">
                  Objective
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">{yantra.objective}</p>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-[0.6em] text-[#06B6D4] font-bold mb-2">
                  Theory
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">{yantra.details?.theory}</p>
              </div>

              <div>
                <h3 className="text-xs uppercase tracking-[0.6em] text-[#06B6D4] font-bold mb-2">
                  Formula
                </h3>
                <pre className="bg-black/30 border border-white/10 rounded-2xl p-3 text-xs font-mono text-white/80 whitespace-pre-wrap">
                  {yantra.details?.formula}
                </pre>
              </div>
            </div>

            <div className="rounded-[28px] border border-white/5 bg-[#08101f]/70 p-6 space-y-4">
              <h4 className="text-xs uppercase tracking-[0.6em] text-white/50">Downloads</h4>
              <div className="grid gap-3">
                <button
                  onClick={handleDownloadPDF}
                  className="w-full py-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center gap-2 text-sm font-semibold"
                >
                  <FileText size={16} />
                  Instrument Brief (PDF)
                </button>
                <button
                  onClick={handleDownloadSTL}
                  className="w-full py-3 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center gap-2 text-sm font-semibold"
                >
                  <Box size={16} />
                  3D Model (STL)
                </button>
              </div>
            </div>
          </div>

          {/* Illustration - Expanded */}
          <div className="flex flex-col gap-6">
            <div className="rounded-[40px] border border-white/10 bg-gradient-to-br from-[#010511] via-[#08122d] to-[#15264e] shadow-[0_45px_140px_rgba(0,0,0,0.55)] overflow-hidden relative">
              <div className="absolute inset-0 pointer-events-none opacity-70 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.15),transparent_45%)]" />
              <div className="relative min-h-[700px] flex items-center justify-center">
                <YantraIllustration
                  yantraId={yantra.id}
                  solarTime={solarTime}
                  declination={declination}
                  latitude={latitude}
                  longitude={longitude}
                  dayOfYear={dayOfYear}
                  timeOfDay={timeOfDay}
                  sunPath={sunPath}
                  showLocationPanel={!isSamrat} // hide right tab for Samrat preview embeds
                  onFindingsUpdate={setHtmlFindings}
                />
              </div>
              <div className="absolute top-6 right-6 flex gap-3">
                <button
                  onClick={() => {
                    const path = SIMULATOR_PATHS[yantra.id];
                    if (path) window.open(path, "_blank");
                  }}
                  className="px-4 py-2 rounded-full border border-white/20 bg-white/10 text-xs font-semibold tracking-[0.3em] uppercase hover:bg-white/20 transition"
                >
                  Launch Full Simulator
                </button>
              </div>
            </div>
          </div>

          {/* Control dock - Moved below illustration */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {isSamrat && (
              <div className="rounded-[28px] border border-white/10 bg-[#070d1c]/80 p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <BookOpen size={16} className="text-[#d4a574]" />
                  <p className="text-xs uppercase tracking-[0.5em] text-white/60">Simulation Snapshot</p>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm font-mono text-white/80">
                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-white/50">Solar Time</p>
                    <p className="text-[#06B6D4] font-semibold">{formatTime(solarTime)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-white/50">Declination</p>
                    <p className="text-[#06B6D4] font-semibold">{formatDeclination(declination)}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-white/50">Base Length (L)</p>
                    <p className="text-white font-semibold">{simBaseLength.toFixed(1)} units</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-white/50">Gnomon Height (H)</p>
                    <p className="text-white font-semibold">{simGnomonHeight.toFixed(1)} units</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-widest text-white/50">Slope Angle</p>
                    <p className="text-[#d4a574] font-semibold">{simLat.toFixed(2)}° (Latitude)</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSolarTime(6)}
                    className="flex-1 py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold hover:bg-white/10 transition"
                  >
                    Sunrise
                  </button>
                  <button
                    onClick={() => setSolarTime(12)}
                    className="flex-1 py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold hover:bg-white/10 transition"
                  >
                    Noon
                  </button>
                  <button
                    onClick={() => setSolarTime(18)}
                    className="flex-1 py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold hover:bg-white/10 transition"
                  >
                    Sunset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

