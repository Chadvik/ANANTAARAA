import React, { useState, useEffect, useMemo } from "react";
import { Download, FileText, Box, BookOpen, Settings, ArrowLeft, Target, Scissors } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
    case 'digamsa':
      return `Outer Radius: ${dims.outerRadius?.toFixed(2)}m\nOuter Height: ${dims.outerHeight?.toFixed(2)}m\nInner Radius: ${dims.innerRadius?.toFixed(2)}m\nPillar Height: ${dims.pillarHeight?.toFixed(2)}m\nPassage Width: ${dims.passageWidth?.toFixed(2)}m`;
    default:
      return null;
  }
};
import { YantraIllustration } from "../components/yantra/YantraIllustration";
import { exportYantraSTL } from "../utils/yantraSTLGenerator.js";
import { generateYantraPDF } from "../utils/yantraPDFGenerator.js";

const SIMULATOR_PATHS = {
  samrat: "/samrat_yantra_standalone.html",
  rama: "/rama_samrat_yantra.html",
  shanku: "/shanku_illustration.html",
  nadi: "/nadi_valaya.html",
  digamsa: "/digamsa_yantra.html",
  chakra: "/chakra_yantra.html",
};

const CHAKRA_FORMULA_TABLE = [
  {
    formula: "θ = φ",
    purpose: "Ring tilt equals local latitude for equatorial alignment.",
  },
  {
    formula: "HA (°) = 15 × HA (hours)",
    purpose: "Hour angle time to degrees (1h = 15°).",
  },
  {
    formula: "HA = LST - α",
    purpose: "Hour angle from local sidereal time and RA.",
  },
  {
    formula: "R = 90° - δ",
    purpose: "Co-declination from measured declination δ.",
  },
  {
    formula: "s = (θ / 360°) × πD",
    purpose: "Arc length for ring markings at angle θ and diameter D.",
  },
  {
    formula: "1 ghati = 15°",
    purpose: "Traditional scale: 24 ghatis = 360° circle.",
  },
];

export const YantraDetail = ({ yantra, onBack }) => {
  const navigate = useNavigate();
  
  // Samrat parameters
  const [solarTime, setSolarTime] = useState(9.0);
  const [declination, setDeclination] = useState(0.0);
  
  // Blueprint dimensions (for Samrat only)
  const [blueprintHeight, setBlueprintHeight] = useState(15); // cm
  const [blueprintRadius, setBlueprintRadius] = useState(12); // cm
  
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
  // Digamsa parameters
  const [digamsaStarAz, setDigamsaStarAz] = useState(45);
  const [digamsaObserverAz, setDigamsaObserverAz] = useState(225);
  const [digamsaStringAz, setDigamsaStringAz] = useState(0);
  const [digamsaPanelOpen, setDigamsaPanelOpen] = useState(true);
  // Chakra parameters
  const [chakraHourAngle, setChakraHourAngle] = useState(0);
  const [chakraDeclination, setChakraDeclination] = useState(0);
  const [chakraPanelOpen, setChakraPanelOpen] = useState(true);
  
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
  const isDigamsa = yantra.id === "digamsa";
  const isChakra = yantra.id === "chakra";

  const calculationsMemo = useMemo(() => {
    if (isSamrat) {
      return calculateSamratYantra(solarTime, declination);
    }
    if (isShanku || isNadi) {
      return calculateShankuYantra(latitude, longitude, dayOfYear, timeOfDay);
    }
    if (isDigamsa) {
      return {
        starAzimuth: digamsaStarAz,
        observerAzimuth: digamsaObserverAz,
        stringAzimuth: digamsaStringAz,
      };
    }
    if (isChakra) {
      return {
        hourAngle: chakraHourAngle,
        declination: chakraDeclination,
        latitude,
      };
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
    isDigamsa,
    digamsaStarAz,
    digamsaObserverAz,
    digamsaStringAz,
    isChakra,
    chakraHourAngle,
    chakraDeclination,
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

  // Calculate findings list for display
  const findingsList = useMemo(() => {
    // Use findings from HTML if available, otherwise use calculations
    const findings = htmlFindings || {
      shadowLength: calculations.shadowLen,
      azimuth: calculations.azimuth,
      altitude: calculations.altitude,
      starAzimuth: calculations.starAzimuth,
      observerAzimuth: calculations.observerAzimuth,
      stringAzimuth: calculations.stringAzimuth,
    };

    // Helper to safely format numbers
    const formatValue = (value, decimals = 2) => {
      const num = typeof value === 'number' && !isNaN(value) ? value : 0;
      return num.toFixed(decimals);
    };

    if (isShanku || isNadi) {
      return [
        { label: "Shadow Length", value: `${formatValue(findings.shadowLength)}m`, color: "#06B6D4" },
        { label: "Sun Altitude", value: `${formatValue(findings.altitude, 1)}°`, color: "#d4a574" },
        { label: "Azimuth", value: `${formatValue(findings.azimuth, 1)}°`, color: "#06B6D4" },
      ];
    } else if (isDigamsa) {
      const starAz = typeof findings.starAzimuth === 'number' ? findings.starAzimuth : digamsaStarAz;
      const observerAz = typeof findings.observerAzimuth === 'number' ? findings.observerAzimuth : digamsaObserverAz;
      const stringAz = typeof findings.stringAzimuth === 'number' ? findings.stringAzimuth : digamsaStringAz;

      // Local alignment calc fallback mirrors iframe logic
      const obsOpposite = (observerAz + 180) % 360;
      let diffLook = Math.abs(obsOpposite - starAz);
      if (diffLook > 180) diffLook = 360 - diffLook;
      let diffStringObs = Math.abs(stringAz - observerAz);
      if (diffStringObs > 180) diffStringObs = 360 - diffStringObs;

      const alignment = htmlFindings?.alignment || { lookDiff: diffLook, stringDiff: diffStringObs };
      const status =
        alignment && alignment.lookDiff < 5 && alignment.stringDiff < 2
          ? "Aligned"
          : alignment && alignment.lookDiff >= 5
          ? "Adjust observer toward star"
          : "Slide string to bisect";

      return [
        { label: "Solar Azimuth", value: `${formatValue(starAz, 0)}°`, color: "#06B6D4" },
        { label: "Observer Az", value: `${formatValue(observerAz, 0)}°`, color: "#d4a574" },
        { label: "Measured Azimuth", value: `${formatValue(stringAz, 0)}°`, color: "#06B6D4" },
        { label: "Alignment", value: status, color: status === "Aligned" ? "#22c55e" : "#f59e0b" },
      ];
    } else if (isChakra) {
      return [
        { label: "Hour Angle", value: `${formatValue(findings.hourAngle ?? chakraHourAngle, 1)}°`, color: "#06B6D4" },
        { label: "Declination", value: `${formatValue(findings.declination ?? chakraDeclination, 1)}°`, color: "#d4a574" },
        { label: "Latitude", value: `${formatValue(findings.latitude ?? latitude, 2)}°`, color: "#06B6D4" },
      ];
    } else if (isRama) {
      return [
        { label: "Sun Path", value: `${formatValue(sunPath, 1)}°`, color: "#06B6D4" },
        { label: "Sun Altitude", value: `${formatValue(findings.altitude, 1)}°`, color: "#d4a574" },
        { label: "Sun Azimuth", value: `${formatValue(findings.azimuth, 1)}°`, color: "#06B6D4" },
      ];
    } else {
      // Samrat or default
      return [
        { label: "Shadow Length", value: `${formatValue(findings.shadowLength)}m`, color: "#06B6D4" },
        { label: "Azimuth", value: `${formatValue(findings.azimuth, 1)}°`, color: "#d4a574" },
        { label: "Altitude", value: `${formatValue(findings.altitude, 1)}°`, color: "#06B6D4" },
      ];
    }
  }, [htmlFindings, calculations, isShanku, isNadi, isRama, sunPath]);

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

  const handleDownloadConstructionPDF = async () => {
    try {
      const params = {
        latitude,
        longitude,
        solarTime: isSamrat ? solarTime : null,
        declination: isSamrat ? declination : null,
        dayOfYear: isShanku ? dayOfYear : null,
        timeOfDay: isShanku ? timeOfDay : null,
        guideType: 'constructor',
      };

      await generateYantraPDF(yantra, params);
    } catch (error) {
      console.error("Error generating construction PDF:", error);
      alert("Failed to generate construction guide. Please try again.");
    }
  };

  const handleDownloadShankuBuilderPDF = async () => {
    try {
      // Comprehensive Shanku Builder PDF with all findings
      const params = {
        latitude: latitude,
        longitude: longitude,
        dayOfYear: dayOfYear,
        timeOfDay: timeOfDay,
      };
      
      // Use findings from HTML if available
      const currentFindings = htmlFindings || {
        shadowLength: calculations.shadowLen,
        azimuth: calculations.azimuth,
        altitude: calculations.altitude,
      };
      
      await generateYantraPDF(yantra, params);
    } catch (error) {
      console.error("Error generating Shanku Builder PDF:", error);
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
    const params = new URLSearchParams({
      lat: latitude.toFixed(1),
      height: blueprintHeight.toString(),
      radius: blueprintRadius.toString(),
    });
    navigate(`/samrat-yantra-blueprint?${params.toString()}`);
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
          <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto md:min-w-[220px]">
            {/* Construction guide for all yantras */}
            <button
              onClick={handleDownloadConstructionPDF}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl border border-[#fbbf24]/50 bg-[#fbbf24]/10 hover:bg-[#fbbf24]/20 flex items-center justify-center gap-2 text-sm font-semibold transition-colors text-[#fbbf24]"
              title="Download construction-ready guide"
            >
              <Download size={16} />
              <span className="hidden sm:inline">Construction Guide</span>
              <span className="sm:hidden">Guide</span>
            </button>

            {isShanku && (
              <button
                onClick={handleDownloadShankuBuilderPDF}
                className="flex-1 md:flex-none px-4 py-2.5 rounded-xl border border-[#06B6D4]/50 bg-[#06B6D4]/10 hover:bg-[#06B6D4]/20 flex items-center justify-center gap-2 text-sm font-semibold transition-colors text-[#06B6D4]"
              >
                <FileText size={16} />
                <span className="hidden sm:inline">Shanku Builder</span>
                <span className="sm:hidden">Builder</span>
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

            {isSamrat && (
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

      {/* Blueprint Dimensions Input - Only for Samrat */}
      {isSamrat && (
        <div className="relative z-10 px-6 md:px-12 pb-4">
          <div className="bg-[#1E293B]/50 border border-white/10 rounded-lg px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 md:gap-6">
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
          {findingsList.map((finding) => (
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

              {yantra.id === "chakra" && (
                <div className="space-y-3">
                  <h3 className="text-xs uppercase tracking-[0.6em] text-[#06B6D4] font-bold">
                    Chakra Yantra Formulas
                  </h3>
                  <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5">
                    <table className="min-w-full text-left text-sm text-white/80">
                      <thead className="text-[11px] uppercase tracking-[0.3em] text-white/50 border-b border-white/10">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Formula</th>
                          <th className="px-4 py-3 font-semibold">Purpose</th>
                        </tr>
                      </thead>
                      <tbody>
                        {CHAKRA_FORMULA_TABLE.map((row, idx) => (
                          <tr key={row.formula} className={idx % 2 === 0 ? "bg-white/5" : ""}>
                            <td className="px-4 py-3 font-mono text-[13px] text-white">
                              {row.formula}
                            </td>
                            <td className="px-4 py-3 leading-relaxed">
                              {row.purpose}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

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
                  starAzimuth={digamsaStarAz}
                  observerAzimuth={digamsaObserverAz}
                  stringAzimuth={digamsaStringAz}
                  chakraHourAngle={chakraHourAngle}
                  chakraDeclination={chakraDeclination}
                  chakraLatitude={latitude}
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

            {isChakra && (
              <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-[#0a1224] via-[#0b1832] to-[#0f1f3f] p-5 space-y-4 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-[#D4A574]" />
                    <p className="text-xs uppercase tracking-[0.5em] text-white/60">
                      Chakra Controls
                    </p>
                  </div>
                  <button
                    onClick={() => setChakraPanelOpen((v) => !v)}
                    className="text-xs uppercase tracking-[0.3em] text-white/70 border border-white/15 rounded-full px-3 py-1 hover:bg-white/10 transition"
                  >
                    {chakraPanelOpen ? "Collapse" : "Expand"}
                  </button>
                </div>
                <p className="text-sm text-white/70 leading-relaxed">
                  Rotate the south plate to set hour angle (15° = 1 hour) and tilt the sighting tube for declination. The equatorial ring stays aligned to latitude.
                </p>

                {chakraPanelOpen && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between text-xs text-white/60 uppercase tracking-[0.4em] mb-2">
                          <span>Hour Angle</span>
                          <span className="text-[#06B6D4] font-semibold">{chakraHourAngle.toFixed(1)}°</span>
                        </div>
                        <input
                          type="range"
                          min="-180"
                          max="180"
                          step="0.5"
                          value={chakraHourAngle}
                          onChange={(e) => setChakraHourAngle(parseFloat(e.target.value))}
                          className="w-full accent-[#06B6D4]"
                        />
                        <p className="text-[11px] text-white/50 mt-2">South plate rotation (H = 15°/hour)</p>
                      </div>

                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between text-xs text-white/60 uppercase tracking-[0.4em] mb-2">
                          <span>Declination</span>
                          <span className="text-[#d4a574] font-semibold">{chakraDeclination.toFixed(1)}°</span>
                        </div>
                        <input
                          type="range"
                          min="-90"
                          max="90"
                          step="0.5"
                          value={chakraDeclination}
                          onChange={(e) => setChakraDeclination(parseFloat(e.target.value))}
                          className="w-full accent-[#d4a574]"
                        />
                        <p className="text-[11px] text-white/50 mt-2">Sighting tube tilt</p>
                      </div>

                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between text-xs text-white/60 uppercase tracking-[0.4em] mb-2">
                          <span>Solar Time</span>
                          <span className="text-[#06B6D4] font-semibold">
                            {(12 + chakraHourAngle / 15).toFixed(2)}h
                          </span>
                        </div>
                        <p className="text-[12px] text-white/50">
                          Derived from H/15 (illustrative).
                        </p>
                      </div>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between text-xs text-white/60 uppercase tracking-[0.4em]">
                        <span>Location (tilt)</span>
                        <span className="text-white/50">Optional</span>
                      </div>
                      <p className="text-[11px] text-white/50">
                        Use the simulator’s built-in map to set latitude; this panel reads live tilt from the iframe.
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}

            {isDigamsa && (
              <div className="rounded-[28px] border border-white/10 bg-gradient-to-br from-[#0a1224] via-[#0b1832] to-[#0f1f3f] p-5 space-y-4 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-[#D4A574]" />
                    <p className="text-xs uppercase tracking-[0.5em] text-white/60">
                      Digamsa Control Panel
                    </p>
                  </div>
                  <button
                    onClick={() => setDigamsaPanelOpen((v) => !v)}
                    className="text-xs uppercase tracking-[0.3em] text-white/70 border border-white/15 rounded-full px-3 py-1 hover:bg-white/10 transition"
                  >
                    {digamsaPanelOpen ? "Collapse" : "Expand"}
                  </button>
                </div>
                <p className="text-sm text-white/70 leading-relaxed">
                  Stand in the passageway, place the star above the central knob, then slide the string on the outer wall until it bisects your view. The azimuth is read where the string meets the rim.
                </p>

                {digamsaPanelOpen && (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between text-xs text-white/60 uppercase tracking-[0.4em] mb-2">
                          <span>Star</span>
                          <span className="text-[#06B6D4] font-semibold">{digamsaStarAz}°</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="360"
                          value={digamsaStarAz}
                          onChange={(e) => setDigamsaStarAz(parseInt(e.target.value))}
                          className="w-full accent-[#06B6D4]"
                        />
                        <p className="text-[11px] text-white/50 mt-2">Celestial body azimuth</p>
                      </div>

                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between text-xs text-white/60 uppercase tracking-[0.4em] mb-2">
                          <span>Observer</span>
                          <span className="text-[#d4a574] font-semibold">{digamsaObserverAz}°</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="360"
                          value={digamsaObserverAz}
                          onChange={(e) => setDigamsaObserverAz(parseInt(e.target.value))}
                          className="w-full accent-[#d4a574]"
                        />
                        <p className="text-[11px] text-white/50 mt-2">Walkway position (opposite star)</p>
                      </div>

                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="flex items-center justify-between text-xs text-white/60 uppercase tracking-[0.4em] mb-2">
                          <span>String</span>
                          <span className="text-[#06B6D4] font-semibold">{digamsaStringAz}°</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="360"
                          value={digamsaStringAz}
                          onChange={(e) => setDigamsaStringAz(parseInt(e.target.value))}
                          className="w-full accent-[#06B6D4]"
                        />
                        <p className="text-[11px] text-white/50 mt-2">Anchor point on outer wall</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2">
                        <p className="text-xs uppercase tracking-[0.4em] text-white/60">Output</p>
                        <div className="text-2xl font-semibold text-[#06B6D4]">
                          {(htmlFindings?.stringAzimuth ?? digamsaStringAz).toFixed(0)}°
                        </div>
                        <p className="text-[12px] text-white/50">Azimuth reading at string anchor</p>
                      </div>
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs text-white/60 uppercase tracking-[0.4em]">
                          <span>Location</span>
                          <span className="text-white/50">Optional</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            type="number"
                            step="0.0001"
                            value={latitude}
                            onChange={(e) => setLatitude(parseFloat(e.target.value) || latitude)}
                            className="bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2 text-sm text-[#06B6D4] outline-none"
                            placeholder="Latitude"
                          />
                          <input
                            type="number"
                            step="0.0001"
                            value={longitude}
                            onChange={(e) => setLongitude(parseFloat(e.target.value) || longitude)}
                            className="bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2 text-sm text-[#06B6D4] outline-none"
                            placeholder="Longitude"
                          />
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={mapQuery}
                            onChange={(e) => setMapQuery(e.target.value)}
                            placeholder="Search place (e.g., Jaipur)"
                            className="flex-1 bg-[#0f172a] border border-white/10 rounded-lg px-3 py-2 text-sm text-white outline-none"
                          />
                          <button
                            onClick={handleSearchLocation}
                            className="px-3 py-2 rounded-lg border border-[#06B6D4]/40 text-xs font-semibold text-[#06B6D4] hover:bg-[#06B6D4]/10 transition"
                          >
                            Search
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              if (navigator.geolocation) {
                                navigator.geolocation.getCurrentPosition((pos) => {
                                  setLatitude(parseFloat(pos.coords.latitude.toFixed(4)));
                                  setLongitude(parseFloat(pos.coords.longitude.toFixed(4)));
                                  setMapStatus("Using device location");
                                  setTimeout(() => setMapStatus(null), 2500);
                                });
                              }
                            }}
                            className="flex-1 py-2 rounded-lg border border-white/10 bg-white/5 text-xs font-semibold hover:bg-white/10 transition"
                          >
                            Use Device Location
                          </button>
                          <div className="text-[11px] text-white/50 flex items-center px-2">
                            {mapStatus || "Set coords or search to preview"}
                          </div>
                        </div>
                        <div className="overflow-hidden rounded-xl border border-white/10 bg-black/40 h-44">
                          <iframe
                            title="Map preview"
                            className="w-full h-full border-0"
                            src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`}
                            loading="lazy"
                          />
                        </div>
                        <p className="text-[11px] text-white/50">
                          Location is optional; it tags your azimuth reading for better logs.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-white/60">
                      <div className="w-2 h-2 rounded-full bg-[#06B6D4]" />
                      <span>Align star (blue) opposite observer (gold). When string matches observer azimuth the reading is correct.</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

