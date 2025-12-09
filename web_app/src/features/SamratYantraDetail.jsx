import React, { useState, useEffect } from "react";
import { Download, FileText, Box, BookOpen, Settings, ArrowLeft, Scissors } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { SpotlightCard } from "../components/ui/Shared";
import { YantraIllustration } from "../components/yantra/YantraIllustration";
import { SimulationControls } from "../components/yantra/SimulationControls";
import { YantraFindings } from "../components/yantra/YantraFindings";
import { calculateSamratYantra, formatTime, formatDeclination } from "../utils/yantraCalculations";
import { exportYantraSTL } from "../utils/yantraSTLGenerator.js";
import { generateYantraPDF } from "../utils/yantraPDFGenerator.js";

const DEFAULT_LAT = 26.92; // Jaipur latitude (deg)
const DEFAULT_LON = 75.78; // Jaipur longitude (deg E)
const BASE_LENGTH = 280;   // Matches standalone Three.js model units

const degToRad = (deg) => (deg * Math.PI) / 180;

export const SamratYantraDetail = ({ yantra, onBack }) => {
  const navigate = useNavigate();
  const [solarTime, setSolarTime] = useState(9.0);
  const [declination, setDeclination] = useState(0.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [latitude, setLatitude] = useState(DEFAULT_LAT);
  const [longitude, setLongitude] = useState(DEFAULT_LON);
  
  // Blueprint dimensions (in cm for papercraft)
  const [blueprintHeight, setBlueprintHeight] = useState(15); // cm
  const [blueprintRadius, setBlueprintRadius] = useState(12); // cm

  const calculations = React.useMemo(
    () => calculateSamratYantra(solarTime, declination),
    [solarTime, declination]
  );

  const geometryFacts = React.useMemo(() => {
    const latRad = degToRad(latitude);
    const gnomonHeight = BASE_LENGTH * Math.tan(latRad);
    const hypotenuse = Math.sqrt(BASE_LENGTH * BASE_LENGTH + gnomonHeight * gnomonHeight);
    const slopeAngle = latitude;
    return {
      baseLength: BASE_LENGTH,
      latitude,
      gnomonHeight,
      hypotenuse,
      slopeAngle,
    };
  }, [latitude]);

  const hourAngleDeg = React.useMemo(() => (solarTime - 12) * 15, [solarTime]);

  const formulaRows = [
    {
      aspect: "Gnomon tilt",
      formula: "H = L · tan(λ); S = √(L² + H²)",
      meaning: "Sets the sloping face to the site latitude so it parallels Earth’s axis.",
      ref: "[1][2]",
    },
    {
      aspect: "Equatorial plane",
      formula: "P(R,θ,d) = a·d + u·R cosθ + v·R sinθ",
      meaning: "Wing circles in plane ⟂ axis; acts as equatorial dial.",
      ref: "[2][3]",
    },
    {
      aspect: "Hour spacing",
      formula: "15° per hour",
      meaning: "Earth rotates 360°/24h; hour lines evenly spaced.",
      ref: "[2]",
    },
    {
      aspect: "Declination",
      formula: "δ ≈ 23.45° · sin(2π/365 · (N−81))",
      meaning: "Seasonal Sun tilt north/south of equator.",
      ref: "[4][5]",
    },
    {
      aspect: "Hour angle",
      formula: "H = 15° · (LAST_h − 12)",
      meaning: "Solar time to hour angle from local noon.",
      ref: "[4][5]",
    },
    {
      aspect: "Altitude",
      formula: "sin h = sinλ sinδ + cosλ cosδ cosH",
      meaning: "Sun height above horizon.",
      ref: "[4][5]",
    },
    {
      aspect: "Azimuth",
      formula: "cos A = (sinδ − sinλ sinh) / (cosλ cosh)",
      meaning: "Sun bearing; quadrant from sign of sinH.",
      ref: "[4]",
    },
    {
      aspect: "Eqn of Time",
      formula: "E = 9.87 sin2B − 7.53 cosB − 1.5 sinB",
      meaning: "Mean vs apparent Sun; B = 2π(N−81)/364.",
      ref: "[4][5]",
    },
    {
      aspect: "Longitude corr",
      formula: "ΔT = 4 · (λ_site − 82.5°)",
      meaning: "Minutes offset from IST meridian (82.5°E).",
      ref: "[2][5]",
    },
    {
      aspect: "Time chain",
      formula: "IST = LAST − E − ΔT",
      meaning: "Sundial reading to standard time.",
      ref: "[6]",
    },
    {
      aspect: "Purpose",
      formula: "Equatorial sundial geometry",
      meaning: "Measures LAST + declination with polar gnomon.",
      ref: "[3][6]",
    },
  ];

  const setQuickTime = (val) => setSolarTime(val);
  const handleLatChange = (val) => {
    const num = parseFloat(val);
    if (!Number.isNaN(num)) setLatitude(num);
  };
  const handleLonChange = (val) => {
    const num = parseFloat(val);
    if (!Number.isNaN(num)) setLongitude(num);
  };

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
        guideType: 'general',
      };
      
      await generateYantraPDF(yantra, params);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const handleDownloadConstructorGuide = async () => {
    try {
      const params = {
        latitude,
        longitude,
        solarTime,
        declination,
        guideType: 'constructor',
      };

      await generateYantraPDF(yantra, params);
    } catch (error) {
      console.error("Error generating constructor PDF:", error);
      alert("Failed to generate constructor guide. Please try again.");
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

  const handleOpenBlueprint = () => {
    const params = new URLSearchParams({
      lat: latitude.toFixed(1),
      height: blueprintHeight.toString(),
      radius: blueprintRadius.toString(),
    });
    navigate(`/samrat-yantra-blueprint?${params.toString()}`);
  };

  return (
    <div className="min-h-screen text-white overflow-hidden relative z-10 px-6 md:px-12">
      {/* Header with Back Button */}
      <div className="h-20 border-b border-white/5 flex items-center justify-between px-4 md:px-8 bg-[#2D3E5F]/90 backdrop-blur-md sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
          <button
            onClick={onBack}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors flex-shrink-0"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg md:text-2xl font-serif font-bold text-white truncate">
              {yantra.name}
            </h2>
            <p className="text-xs text-[#D4A574] uppercase tracking-widest mt-1 font-bold">
              {yantra.subtitle}
            </p>
          </div>
        </div>
        <button
          onClick={handleOpenBlueprint}
          className="px-3 md:px-5 py-2 bg-[#f59e0b] hover:bg-[#d97706] text-[#0f172a] rounded-lg transition-all flex items-center gap-2 font-bold text-xs md:text-sm flex-shrink-0 shadow-lg hover:shadow-xl hover:scale-105 ml-2"
          title="Generate printable blueprint with formulas and cutouts"
        >
          <Scissors size={16} />
          <span className="hidden sm:inline">Generate Blueprint</span>
          <span className="sm:hidden">Blueprint</span>
        </button>
      </div>
      
      {/* Blueprint Dimensions Input */}
      <div className="bg-[#1E293B]/50 border-b border-white/5 px-8 py-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/50 uppercase tracking-widest font-bold">Blueprint Dimensions:</span>
          </div>
          <div className="flex items-center gap-4">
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
            <div className="text-xs text-white/40">
              Uses current latitude: {latitude.toFixed(1)}°
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-6 h-[calc(100vh-180px)] grid grid-cols-12 gap-6 animate-fade-in overflow-y-auto">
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
                    type="number"
                    value={i === 0 ? latitude : longitude}
                    onChange={(e) => {
                      if (i === 0) handleLatChange(e.target.value);
                      else handleLonChange(e.target.value);
                    }}
                    className="w-full bg-[#1E293B] border border-white/10 rounded-lg p-2.5 text-sm font-mono text-[#06B6D4] outline-none focus:border-[#06B6D4] transition-all"
                  />
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* Instrument Geometry */}
          <SpotlightCard className="p-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 flex items-center gap-2">
              <Settings size={14} className="text-[#D4A574]" />
              Instrument Geometry
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm text-white/80 font-mono">
              <div className="space-y-1">
                <p className="text-white/50 text-[11px] uppercase tracking-widest">Base Length (L)</p>
                <p className="text-[#06B6D4] font-semibold">{geometryFacts.baseLength.toFixed(1)} units</p>
              </div>
              <div className="space-y-1">
                <p className="text-white/50 text-[11px] uppercase tracking-widest">Latitude (λ)</p>
                <p className="text-[#06B6D4] font-semibold">{geometryFacts.latitude.toFixed(2)}°</p>
              </div>
              <div className="space-y-1">
                <p className="text-white/50 text-[11px] uppercase tracking-widest">Gnomon Height (H = L·tanλ)</p>
                <p className="text-[#D4A574] font-semibold">{geometryFacts.gnomonHeight.toFixed(1)} units</p>
              </div>
              <div className="space-y-1">
                <p className="text-white/50 text-[11px] uppercase tracking-widest">Slope Angle (Face)</p>
                <p className="text-[#D4A574] font-semibold">{geometryFacts.slopeAngle.toFixed(2)}°</p>
              </div>
              <div className="space-y-1 col-span-2">
                <p className="text-white/50 text-[11px] uppercase tracking-widest">Hypotenuse (S = √(L² + H²))</p>
                <p className="text-white font-semibold">{geometryFacts.hypotenuse.toFixed(1)} units</p>
              </div>
              <div className="space-y-1 col-span-2">
                <p className="text-white/50 text-[11px] uppercase tracking-widest">Longitude (for time conversion)</p>
                <p className="text-white font-semibold">{longitude.toFixed(2)}° E</p>
              </div>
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
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleDownloadPDF}
              className="flex-1 min-w-[180px] py-3 bg-[#1E293B] hover:bg-[#2D3E5F] border border-white/10 text-white rounded-xl transition-all flex items-center justify-center gap-2 font-bold text-sm"
            >
              <FileText size={16} />
              Download PDF
            </button>
            <button
              onClick={handleDownloadConstructorGuide}
              className="flex-1 min-w-[180px] py-3 bg-[#fbbf24] hover:bg-[#f59e0b] text-[#0f172a] rounded-xl transition-all flex items-center justify-center gap-2 font-bold text-sm shadow-md border border-transparent"
              title="Download site-ready constructor build steps"
            >
              <Download size={16} />
              Construction Guide
            </button>
            <button
              onClick={handleDownloadSTL}
              className="flex-1 min-w-[180px] py-3 bg-[#1E293B] hover:bg-[#2D3E5F] border border-white/10 text-white rounded-xl transition-all flex items-center justify-center gap-2 font-bold text-sm"
            >
              <Box size={16} />
              Download 3D STL
            </button>
          </div>
        </div>

        {/* Right Column - Simulation & Control */}
        <div className="col-span-3 flex flex-col gap-6 pb-20 scrollbar-hide">
          {/* Simulation Snapshot & Quick Times */}
          <SpotlightCard className="p-4 space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <Settings size={14} className="text-[#D4A574]" />
              Simulation Snapshot
            </h3>
            <div className="text-[11px] text-white/60 uppercase tracking-widest">Latitude / Slope Angle</div>
            <div className="text-sm font-mono text-[#06B6D4] pb-1">{geometryFacts.slopeAngle.toFixed(2)}°</div>
            <div className="grid grid-cols-2 gap-3 text-sm font-mono text-white/80">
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
                <p className="text-white font-semibold">{geometryFacts.baseLength.toFixed(1)} units</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-widest text-white/50">Gnomon Height (H)</p>
                <p className="text-white font-semibold">{geometryFacts.gnomonHeight.toFixed(1)} units</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-widest text-white/50">Slope Angle</p>
                <p className="text-[#D4A574] font-semibold">{geometryFacts.slopeAngle.toFixed(2)}° (Latitude)</p>
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setQuickTime(6)}
                className="flex-1 py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold hover:bg-white/10 transition"
              >
                Sunrise
              </button>
              <button
                onClick={() => setQuickTime(12)}
                className="flex-1 py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold hover:bg-white/10 transition"
              >
                Noon
              </button>
              <button
                onClick={() => setQuickTime(18)}
                className="flex-1 py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold hover:bg-white/10 transition"
              >
                Sunset
              </button>
            </div>
          </SpotlightCard>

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

          {/* Formula Reference (live values) */}
          <SpotlightCard className="p-4 space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
              <BookOpen size={14} className="text-[#06B6D4]" />
              Samrat Yantra Formulas
            </h3>
            <div className="text-[11px] text-white/60 uppercase tracking-widest">Geometry</div>
            <div className="space-y-2 text-sm font-mono text-white/80">
              <div className="flex justify-between gap-3">
                <span>H = L · tan(λ)</span>
                <span className="text-[#D4A574]">{geometryFacts.gnomonHeight.toFixed(1)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>S = √(L² + H²)</span>
                <span className="text-white">{geometryFacts.hypotenuse.toFixed(1)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Slope angle</span>
                <span className="text-[#06B6D4]">{geometryFacts.slopeAngle.toFixed(2)}°</span>
              </div>
            </div>

            <div className="text-[11px] text-white/60 uppercase tracking-widest pt-3">Solar / Time</div>
            <div className="space-y-2 text-sm font-mono text-white/80">
              <div className="flex justify-between gap-3">
                <span>Hour angle H = 15°·(t - 12)</span>
                <span className="text-[#D4A574]">{hourAngleDeg.toFixed(1)}°</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Altitude (h)</span>
                <span className="text-white">{calculations.altitude?.toFixed(1)}°</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Azimuth (A)</span>
                <span className="text-white">{calculations.azimuth?.toFixed(1)}°</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Shadow length</span>
                <span className="text-[#06B6D4]">{calculations.shadowLen?.toFixed(2)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>Equation of Time E(N)</span>
                <span className="text-white/50">9.87·sin2B − 7.53·cosB − 1.5·sinB</span>
              </div>
              <div className="flex justify-between gap-3">
                <span>ΔT = 4·(λ − 82.5°)</span>
                <span className="text-white/50">IST longitude correction</span>
              </div>
            </div>

            <div className="text-[11px] text-white/60 uppercase tracking-widest pt-3">Key References</div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-white/80 font-mono border-separate border-spacing-y-1">
                <thead className="text-white/60">
                  <tr>
                    <th className="text-left pr-3">Aspect</th>
                    <th className="text-left pr-3">Formula</th>
                    <th className="text-left pr-3">Meaning</th>
                    <th className="text-left">Ref</th>
                  </tr>
                </thead>
                <tbody>
                  {formulaRows.map((row) => (
                    <tr key={row.aspect} className="align-top">
                      <td className="pr-3 text-white">{row.aspect}</td>
                      <td className="pr-3 text-[#D4A574]">{row.formula}</td>
                      <td className="pr-3 text-white/70">{row.meaning}</td>
                      <td className="text-[#06B6D4]">{row.ref}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
};

