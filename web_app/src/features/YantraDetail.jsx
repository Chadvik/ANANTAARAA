import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Download, FileText, Box, BookOpen, Settings, ArrowLeft, Target, Scissors } from "lucide-react";
import { SpotlightCard } from "../components/ui/Shared";
import { SimulationControls } from "../components/yantra/SimulationControls";
import { ShankuControls } from "../components/yantra/ShankuControls";
import { RamaControls } from "../components/yantra/RamaControls";
import { YantraFindings } from "../components/yantra/YantraFindings";
import { ShankuFindings } from "../components/yantra/ShankuFindings";
import { FormulaDisplay } from "../components/yantra/FormulaDisplay";
import { calculateSamratYantra, formatTime, formatDeclination } from "../utils/yantraCalculations";
import { calculateShankuYantra } from "../utils/shankuLogic";
import { getYantraDimensions } from "../utils/yantraDimensions";

// Helper function to generate detailed dimensions tooltip
const getDetailedDimensionsTooltip = (yantraId, dims, latitude) => {
  if (!dims) return null;
  
  switch (yantraId) {
    case 'samrat':
      return `Gnomon Height: ${dims.gnomonHeight?.toFixed(2)}m\nBase Length: ${dims.baseLength?.toFixed(2)}m\nHypotenuse: ${dims.hypotenuseLength?.toFixed(2)}m\nSlope Angle: ${dims.slopeAngle?.toFixed(2)}°\nDial Radius: ${dims.dialRadius?.toFixed(2)}m\nLatitude: ${latitude.toFixed(2)}°`;
    case 'shanku':
      return `Gnomon Height: ${dims.gnomonHeight?.toFixed(2)}m\nBase Diameter: ${(dims.baseRadius * 2)?.toFixed(2)}m\nEquinox Shadow: ${dims.equinoxShadow?.toFixed(2)}m\nWinter Shadow: ${dims.winterShadow?.toFixed(2)}m\nSummer Shadow: ${dims.summerShadow?.toFixed(2)}m\nMax Shadow: ${dims.maxShadowLength?.toFixed(2)}m\nGnomon Diameter: ${(dims.gnomonDiameter * 100)?.toFixed(0)}cm\nLatitude: ${latitude.toFixed(2)}°`;
    case 'nadi':
      return `Gnomon Height: ${dims.gnomonHeight?.toFixed(2)}m\nBase Diameter: ${(dims.baseRadius * 2)?.toFixed(2)}m\nMax Shadow: ${dims.maxShadowLength?.toFixed(2)}m\nGnomon Diameter: ${(dims.gnomonDiameter * 100)?.toFixed(0)}cm\nLatitude: ${latitude.toFixed(2)}°`;
    case 'rama':
      return `Wall Height: ${dims.wallHeight?.toFixed(2)}m\nRadius: ${dims.radius?.toFixed(2)}m\nDiameter: ${dims.diameter?.toFixed(2)}m\nPillar Radius: ${dims.pillarRadius?.toFixed(2)}m\nLatitude: ${latitude.toFixed(2)}°`;
    default:
      return null;
  }
};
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
  const navigate = useNavigate();
  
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
  
  // Blueprint dimensions (shared, defaults vary by yantra type)
  const [blueprintHeight, setBlueprintHeight] = useState(isSamrat ? 15 : 0); // cm (Samrat only)
  const [blueprintRadius, setBlueprintRadius] = useState(isSamrat ? 12 : (isNadi ? 8 : 0)); // cm
  const [blueprintLength, setBlueprintLength] = useState(isNadi ? 30 : 0); // cm (Nadi only)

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

  // Listen for findings and location updates from HTML iframe
  useEffect(() => {
    const handleMessage = (event) => {
      // Only accept messages from our HTML files
      if (event.data && event.data.type === 'findings') {
        setHtmlFindings(event.data.findings);
      }
      // Listen for location updates from iframe (when user changes location in iframe)
      if (event.data && event.data.type === 'locationUpdate') {
        if (typeof event.data.latitude === 'number' && !isNaN(event.data.latitude)) {
          setLatitude(event.data.latitude);
        }
        if (typeof event.data.longitude === 'number' && !isNaN(event.data.longitude)) {
          setLongitude(event.data.longitude);
        }
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const simBaseLength = 280;
  const simLat = latitude;
  const simGnomonHeight = simBaseLength * Math.tan((simLat * Math.PI) / 180);

  // Calculate real dimensions based on current parameters
  // This updates automatically when latitude or yantra changes
  const calculatedDimensions = useMemo(() => {
    try {
      const dims = getYantraDimensions(yantra.id, {
        latitude: latitude,
        longitude: longitude,
      });
      return dims;
    } catch (error) {
      console.error('Error calculating dimensions:', error);
      return null;
    }
  }, [yantra.id, latitude, longitude]);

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

  const handleOpenBlueprint = () => {
    if (isSamrat) {
      const params = new URLSearchParams({
        lat: latitude.toFixed(1),
        height: blueprintHeight.toString(),
        radius: blueprintRadius.toString(),
      });
      navigate(`/samrat-yantra-blueprint?${params.toString()}`);
    } else if (isNadi) {
      const params = new URLSearchParams({
        lat: latitude.toFixed(1),
        radius: blueprintRadius.toString(),
        length: blueprintLength.toString(),
      });
      navigate(`/nadi-valaya-blueprint?${params.toString()}`);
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
      <header className="relative z-10 px-6 md:px-12 py-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex-1 space-y-5">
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
          </div>
          
          {/* Downloads in Header */}
          <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto md:min-w-[200px]">
            {(isSamrat || isNadi) && (
              <button
                onClick={handleOpenBlueprint}
                className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-[#f59e0b] hover:bg-[#d97706] text-[#0f172a] flex items-center justify-center gap-2 text-sm font-bold transition-all shadow-lg hover:shadow-xl hover:scale-105"
                title="Generate printable blueprint with formulas and cutouts"
              >
                <Scissors size={16} />
                <span className="hidden sm:inline">Generate Blueprint</span>
                <span className="sm:hidden">Blueprint</span>
              </button>
            )}
            <button
              onClick={handleDownloadPDF}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 flex items-center justify-center gap-2 text-sm font-semibold transition-colors"
            >
              <FileText size={16} />
              <span className="hidden sm:inline">PDF Brief</span>
              <span className="sm:hidden">PDF</span>
            </button>
            <button
              onClick={handleDownloadSTL}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 flex items-center justify-center gap-2 text-sm font-semibold transition-colors"
            >
              <Box size={16} />
              <span className="hidden sm:inline">3D Model</span>
              <span className="sm:hidden">STL</span>
            </button>
          </div>
        </div>
      </header>

      {/* Blueprint Dimensions Input - For Samrat and Nadi */}
      {(isSamrat || isNadi) && (
        <div className="relative z-10 px-6 md:px-12 pb-4">
          <div className="bg-[#1E293B]/50 border border-white/10 rounded-lg px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 md:gap-6">
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/50 uppercase tracking-widest font-bold">Blueprint Dimensions:</span>
              </div>
              <div className="flex items-center gap-4">
                {isSamrat && (
                  <>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-white/50">Height (cm):</label>
                      <input
                        type="number"
                        value={blueprintHeight}
                        onChange={(e) => setBlueprintHeight(parseFloat(e.target.value) || 15)}
                        min="5"
                        max="50"
                        step="1"
                        className="w-20 bg-[#0f172a] border border-white/10 rounded px-2 py-1 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4]"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-white/50">Radius (cm):</label>
                      <input
                        type="number"
                        value={blueprintRadius}
                        onChange={(e) => setBlueprintRadius(parseFloat(e.target.value) || 12)}
                        min="5"
                        max="30"
                        step="1"
                        className="w-20 bg-[#0f172a] border border-white/10 rounded px-2 py-1 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4]"
                      />
                    </div>
                  </>
                )}
                {isNadi && (
                  <>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-white/50">Radius (cm):</label>
                      <input
                        type="number"
                        value={blueprintRadius}
                        onChange={(e) => setBlueprintRadius(parseFloat(e.target.value) || 8)}
                        min="5"
                        max="20"
                        step="0.5"
                        className="w-20 bg-[#0f172a] border border-white/10 rounded px-2 py-1 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4]"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-white/50">Length (cm):</label>
                      <input
                        type="number"
                        value={blueprintLength}
                        onChange={(e) => setBlueprintLength(parseFloat(e.target.value) || 30)}
                        min="15"
                        max="60"
                        step="1"
                        className="w-20 bg-[#0f172a] border border-white/10 rounded px-2 py-1 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4]"
                      />
                    </div>
                  </>
                )}
                <div className="text-xs text-white/40">
                  Uses current latitude: {latitude.toFixed(1)}°
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Unified Metrics Bar - All 5 metrics in one row */}
      <section className="relative z-10 px-6 md:px-12 pb-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
          {/* Static Specs */}
          {[
            { 
              label: "Dimensions", 
              value: calculatedDimensions?.displayString || yantra.details?.dimensions || "—", 
              isStatic: true,
              tooltip: calculatedDimensions ? getDetailedDimensionsTooltip(yantra.id, calculatedDimensions, latitude) : null
            },
            { label: "Materials", value: yantra.details?.materials || "—", isStatic: true },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[20px] border border-white/10 bg-white/5/40 backdrop-blur-sm p-3.5 md:p-4 flex flex-col gap-1.5 group relative"
              title={stat.tooltip || stat.value}
            >
              <span className="text-[10px] md:text-[11px] uppercase tracking-[0.4em] text-white/50 font-semibold">
                {stat.label}
              </span>
              <span className="text-base md:text-lg font-semibold text-white leading-tight break-words">
                {stat.value}
              </span>
              {stat.tooltip && (
                <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50 w-64 p-3 rounded-lg bg-[#0a1224] border border-white/20 text-xs text-white/80 whitespace-pre-line shadow-xl">
                  {stat.tooltip}
                </div>
              )}
            </div>
          ))}

          {/* Dynamic Findings */}
          {(() => {
            // Use findings from HTML if available, otherwise use calculations
            const findings = htmlFindings || {
              shadowLength: calculations.shadowLen,
              azimuth: calculations.azimuth,
              altitude: calculations.altitude,
            };

            let findingsList = [];
            if (isShanku || isNadi) {
              findingsList = [
                { label: "Shadow Length", value: `${findings.shadowLength?.toFixed(2) || calculations.shadowLen.toFixed(2)}m`, color: "#06B6D4" },
                { label: "Sun Altitude", value: `${findings.altitude?.toFixed(1) || calculations.altitude.toFixed(1)}°`, color: "#d4a574" },
                { label: "Azimuth", value: `${findings.azimuth?.toFixed(1) || calculations.azimuth.toFixed(1)}°`, color: "#06B6D4" },
              ];
            } else {
              findingsList = [
                { label: "Shadow Length", value: `${findings.shadowLength?.toFixed(2) || calculations.shadowLen.toFixed(2)}m`, color: "#06B6D4" },
                { label: "Azimuth", value: `${findings.azimuth?.toFixed(1) || calculations.azimuth.toFixed(1)}°`, color: "#d4a574" },
                { label: "Altitude", value: `${findings.altitude?.toFixed(1) || calculations.altitude.toFixed(1)}°`, color: "#06B6D4" },
              ];
            }
            return findingsList;
          })().map((finding) => (
            <div
              key={finding.label}
              className="rounded-[20px] border border-white/10 bg-white/5/40 backdrop-blur-sm p-3.5 md:p-4 flex flex-col gap-1.5"
            >
              <span className="text-[10px] md:text-[11px] uppercase tracking-[0.4em] text-white/50 font-semibold">
                {finding.label}
              </span>
              <span 
                className="text-base md:text-lg font-semibold leading-tight transition-colors"
                style={{ color: finding.color || "#ffffff" }}
              >
                {finding.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Main layout */}
      <main className="relative z-10 px-6 md:px-12 pb-20 max-w-[1600px] mx-auto">
        <div className="grid gap-6 md:gap-8 lg:grid-cols-[380px_minmax(0,1fr)] items-start">
          {/* Knowledge column */}
          <div className="flex flex-col gap-6">
            <div className="rounded-[32px] border border-white/10 bg-[#0a1224]/80 p-6 space-y-5">
              <div className="space-y-2">
                <h3 className="text-xs uppercase tracking-[0.6em] text-[#06B6D4] font-bold">
                  Objective
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">{yantra.objective}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs uppercase tracking-[0.6em] text-[#06B6D4] font-bold">
                  Theory
                </h3>
                <p className="text-sm text-white/70 leading-relaxed">{yantra.details?.theory}</p>
              </div>

              {yantra.details?.formula && (
                <FormulaDisplay formula={yantra.details.formula} />
              )}
            </div>

          </div>

          {/* Illustration - Expanded */}
          <div className="flex flex-col gap-6">
            <div className="rounded-[40px] border border-white/10 bg-gradient-to-br from-[#010511] via-[#08122d] to-[#15264e] shadow-[0_45px_140px_rgba(0,0,0,0.55)] overflow-hidden relative">
              <div className="absolute inset-0 pointer-events-none opacity-70 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.15),transparent_45%)]" />
              <div className="relative min-h-[600px] md:min-h-[700px] flex items-center justify-center">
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

