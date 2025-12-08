import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Clock,
  Calendar,
  Sun,
  Play,
  Pause,
  RotateCcw,
  TrendingUp,
  TrendingDown,
  Minus,
  Maximize2,
  Settings2,
  Info,
  Edit3,
} from "lucide-react";

// Helper function inlined to fix import error
// Returns both shadow length and sun altitude for the selected location/time.
const calculateShankuYantra = (lat, lon, dayOfYear, timeOfDay) => {
  const PI = Math.PI;
  const rad = (deg) => (deg * PI) / 180;

  // Solar Declination (approximate)
  const declination = 23.45 * Math.sin((2 * PI / 365) * (284 + dayOfYear));

  // Equation of Time (EoT) in minutes
  const B = (2 * PI / 364.0) * (dayOfYear - 81);
  const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);

  // Solar Time (IST base assumption for India locations)
  const standardMeridian = 82.5;
  const timeCorrection = 4 * (lon - standardMeridian) + eot;
  const localSolarTime = (timeOfDay * 60 + timeCorrection) / 60;

  // Hour Angle
  const hourAngle = (localSolarTime - 12) * 15;

  // Altitude
  const sinAlt =
    Math.sin(rad(lat)) * Math.sin(rad(declination)) +
    Math.cos(rad(lat)) * Math.cos(rad(declination)) * Math.cos(rad(hourAngle));

  const altitude = (Math.asin(Math.max(-1, Math.min(1, sinAlt))) * 180) / PI;

  // Shadow Length (unit gnomon)
  let shadowLen = 0;
  if (altitude > 0) {
    shadowLen = 1 / Math.tan(rad(altitude));
  }

  return { shadowLen: Math.max(0, shadowLen), altitude };
};

// --- Configuration Data ---
const LOCATIONS = {
  jaipur: { name: "Jaipur", latitude: 26.9239, longitude: 75.8247 },
  ujjain: { name: "Ujjain", latitude: 23.1775, longitude: 75.7869 },
  delhi: { name: "Delhi", latitude: 28.6139, longitude: 77.209 },
  varanasi: { name: "Varanasi", latitude: 25.3176, longitude: 82.9739 },
};
const YANTRA_TYPES = {
  shanku: {
    name: "Shanku Yantra",
    file: "/shanku_illustration.html",
    params: ["latitude", "longitude", "dayOfYear", "timeOfDay"],
  },
  samrat: {
    name: "Samrat Yantra",
    file: "/samrat_yantra_standalone.html",
    params: ["latitude", "longitude", "solarTime", "declination"],
  },
  // rama: {
  //   name: "Rama Yantra",
  //   file: "/rama_samrat_yantra.html",
  //   params: ["latitude", "longitude", "sunPath"],
  // },
  // nadi: {
  //   name: "Nadi Valaya",
  //   file: "/nadi_valaya.html",
  //   params: ["latitude", "longitude", "dayOfYear", "timeOfDay"],
  // },
};

// --- Date/Time Helpers ---
const getDayOfYear = (date) => {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date - start;
  const oneDay = 1000 * 60 * 60 * 24;
  return Math.floor(diff / oneDay);
};

const getDateFromDayOfYear = (day) => {
  const year = new Date().getFullYear();
  const date = new Date(year, 0, day);
  // Format as YYYY-MM-DD for input type="date"
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const floatToTimeStr = (val) => {
  const hours = Math.floor(val);
  const minutes = Math.floor((val % 1) * 60);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
};

const timeStrToFloat = (str) => {
  if (!str) return 0;
  const [h, m] = str.split(":").map(Number);
  return h + m / 60;
};

export const YantraComparison = () => {
  // State
  const [selectedYantra, setSelectedYantra] = useState("shanku");
  const [location1, setLocation1] = useState("jaipur");
  const [location2, setLocation2] = useState("ujjain");
  const [isPlaying, setIsPlaying] = useState(false);

  // Coordinates (Editable)
  const [lat1, setLat1] = useState(LOCATIONS["jaipur"].latitude);
  const [lon1, setLon1] = useState(LOCATIONS["jaipur"].longitude);
  const [lat2, setLat2] = useState(LOCATIONS["ujjain"].latitude);
  const [lon2, setLon2] = useState(LOCATIONS["ujjain"].longitude);
  // Time Parameters
  const [dayOfYear, setDayOfYear] = useState(() => {
    return getDayOfYear(new Date());
  });

  const [timeOfDay, setTimeOfDay] = useState(() => {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
  });

  const [solarTime, setSolarTime] = useState(9.0);
  const [sunPath, setSunPath] = useState(90);
  // Refs & Loading
  const iframe1Ref = useRef(null);
  const iframe2Ref = useRef(null);
  const [iframe1Loaded, setIframe1Loaded] = useState(false);
  const [iframe2Loaded, setIframe2Loaded] = useState(false);
  // --- Logic & Calculations ---
  const declination = useMemo(() => {
    const g = ((2 * Math.PI) / 365) * dayOfYear;
    return (
      (0.006918 -
        0.399912 * Math.cos(g) +
        0.070257 * Math.sin(g) -
        0.006758 * Math.cos(2 * g) +
        0.000907 * Math.sin(2 * g)) *
      (180 / Math.PI)
    );
  }, [dayOfYear]);
  const sendParamsToIframe = useCallback(
    (iframeRef, location) => {
      if (!iframeRef.current?.contentWindow) return;
      const common = { type: "updateParams", isPlaying, ...location };
      let payload = {};
      switch (selectedYantra) {
        case "shanku":
        case "nadi":
          payload = { ...common, dayOfYear, timeOfDay };
          break;
        case "samrat":
          payload = { ...common, solarTime, declination };
          break;
        case "rama":
          payload = { ...common, sunPath };
          iframeRef.current.contentWindow.postMessage({ type: "setSunPath", sunPath }, "*");
          break;
        default:
          break;
      }

      iframeRef.current.contentWindow.postMessage(payload, "*");
    },
    [selectedYantra, isPlaying, dayOfYear, timeOfDay, solarTime, declination, sunPath]
  );
  // Update Loops
  useEffect(() => {
    if (iframe1Loaded) sendParamsToIframe(iframe1Ref, { latitude: lat1, longitude: lon1 });
  }, [
    lat1,
    lon1,
    selectedYantra,
    dayOfYear,
    timeOfDay,
    solarTime,
    declination,
    sunPath,
    iframe1Loaded,
    isPlaying,
    sendParamsToIframe,
  ]);

  useEffect(() => {
    if (iframe2Loaded) sendParamsToIframe(iframe2Ref, { latitude: lat2, longitude: lon2 });
  }, [
    lat2,
    lon2,
    selectedYantra,
    dayOfYear,
    timeOfDay,
    solarTime,
    declination,
    sunPath,
    iframe2Loaded,
    isPlaying,
    sendParamsToIframe,
  ]);
  // Animation Loop
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      if (selectedYantra === "shanku" || selectedYantra === "nadi") {
        setTimeOfDay((prev) => (prev + 0.05) % 24);
      } else if (selectedYantra === "samrat") {
        setSolarTime((prev) => {
          const next = prev + 0.05;
          return next > 20 ? 4.0 : next;
        });
      } else if (selectedYantra === "rama") {
        setSunPath((prev) => (prev + 0.2) % 180);
      }
    }, 50);
    return () => clearInterval(interval);
  }, [isPlaying, selectedYantra]);

  // Sync play/pause toggle to both iframes immediately so both simulations react together.
  useEffect(() => {
    if (iframe1Loaded) sendParamsToIframe(iframe1Ref, { latitude: lat1, longitude: lon1 });
    if (iframe2Loaded) sendParamsToIframe(iframe2Ref, { latitude: lat2, longitude: lon2 });
  }, [isPlaying, iframe1Loaded, iframe2Loaded, lat1, lon1, lat2, lon2, sendParamsToIframe]);

  // Explicit playback broadcast in case embedded yantra pages listen for a dedicated message.
  useEffect(() => {
    const msg = { type: "playback", isPlaying };
    if (iframe1Loaded && iframe1Ref.current?.contentWindow) {
      iframe1Ref.current.contentWindow.postMessage(msg, "*");
    }
    if (iframe2Loaded && iframe2Ref.current?.contentWindow) {
      iframe2Ref.current.contentWindow.postMessage(msg, "*");
    }
  }, [isPlaying, iframe1Loaded, iframe2Loaded]);
  // Helpers
  const handleReset = () => {
    const now = new Date();
    setIsPlaying(false);
    setTimeOfDay(now.getHours() + now.getMinutes() / 60);
    setSolarTime(9.0);
    setSunPath(90);
  };
  const cycleLocation = (current, direction, setter, setLat, setLon) => {
    const keys = Object.keys(LOCATIONS);
    const idx = keys.indexOf(current);
    const nextIdx = (idx + direction + keys.length) % keys.length;
    const nextKey = keys[nextIdx];
    setter(nextKey);
    setLat(LOCATIONS[nextKey].latitude);
    setLon(LOCATIONS[nextKey].longitude);
  };
  const handleDateChange = (e) => {
    const date = new Date(e.target.value);
    if (!isNaN(date.getTime())) {
      setDayOfYear(getDayOfYear(date));
    }
  };
  // Metrics Calculation
  const metrics = useMemo(() => {
    const longitudeDiff = lon2 - lon1;
    const timeDiffMins = longitudeDiff * 4;
    const latitudeDiff = lat2 - lat1;

    let specificMetric = null;
    let specificLabel = "";
    let shankuDetail = null;
    if (selectedYantra === "shanku") {
      try {
        const c1 = calculateShankuYantra(lat1, lon1, dayOfYear, timeOfDay);
        const c2 = calculateShankuYantra(lat2, lon2, dayOfYear, timeOfDay);
        specificMetric = (c2.shadowLen || 0) - (c1.shadowLen || 0);
        specificLabel = "Shadow Diff";
        shankuDetail = {
          loc1: c1,
          loc2: c2,
          diff: specificMetric,
        };
      } catch {
        /* ignore calculation errors */
      }
    }
    return {
      timeDiffMins,
      latitudeDiff,
      specificMetric,
      specificLabel,
      shankuDetail,
    };
  }, [lat1, lon1, lat2, lon2, dayOfYear, timeOfDay, selectedYantra]);

  return (
    <div className="flex flex-col h-screen w-full bg-[#0b1324] text-white overflow-hidden font-sans">
      {/* --- 1. Compact Header --- */}
      <header className="h-14 flex-none bg-[#1e293b]/90 backdrop-blur-md border-b border-white/10 flex items-center justify-between px-6 z-20">
        <div className="flex items-center gap-4">
          <button
            onClick={() => window.history.back()}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-lg font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-amber-400 bg-clip-text text-transparent hidden sm:block">
            Yantra Simulation Lab
          </h1>
        </div>
        {/* Yantra Tabs */}
        <div className="flex bg-[#0f172a] rounded-full p-1 border border-white/10 overflow-x-auto scrollbar-hide max-w-[60vw]">
          {Object.entries(YANTRA_TYPES).map(([key, val]) => (
            <button
              key={key}
              onClick={() => {
                setIsPlaying(false);
                setSelectedYantra(key);
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                selectedYantra === key ? "bg-white text-black shadow-lg shadow-white/10" : "text-white/50 hover:text-white"
              }`}
            >
              {val.name}
            </button>
          ))}
        </div>
        <div className="w-4 sm:w-24"></div>
      </header>
      {/* --- 2. Main Simulation Viewport (Split Screen) --- */}
      <main className="flex-1 relative flex flex-col md:flex-row overflow-hidden">
        {/* Left Viewport (Location 1 - Cyan Theme) */}
        <div className="flex-1 relative border-b md:border-b-0 md:border-r border-white/10 group">
          {/* Enhanced Overlay Header */}
          <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-start pointer-events-none">
            <div className="bg-[#0b1324]/90 backdrop-blur-md border border-cyan-500/30 rounded-xl p-4 pointer-events-auto shadow-lg shadow-cyan-900/20 w-64">
              <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-cyan-400" />
                  <span className="text-sm font-bold text-cyan-50 tracking-wide uppercase truncate max-w-[100px]">
                    {LOCATIONS[location1].name}
                  </span>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => cycleLocation(location1, -1, setLocation1, setLat1, setLon1)}
                    className="p-1.5 hover:bg-cyan-500/20 rounded-md text-cyan-400 transition-colors"
                  >
                    <ArrowLeft size={14} />
                  </button>
                  <button
                    onClick={() => cycleLocation(location1, 1, setLocation1, setLat1, setLon1)}
                    className="p-1.5 hover:bg-cyan-500/20 rounded-md text-cyan-400 transition-colors"
                  >
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-cyan-400/70 font-bold uppercase">Latitude</label>
                  <input
                    type="number"
                    step="0.01"
                    value={lat1}
                    onChange={(e) => setLat1(parseFloat(e.target.value))}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded px-2 py-1 text-sm text-cyan-50 focus:outline-none focus:border-cyan-400 transition-colors font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-cyan-400/70 font-bold uppercase">Longitude</label>
                  <input
                    type="number"
                    step="0.01"
                    value={lon1}
                    onChange={(e) => setLon1(parseFloat(e.target.value))}
                    className="w-full bg-black/40 border border-cyan-500/30 rounded px-2 py-1 text-sm text-cyan-50 focus:outline-none focus:border-cyan-400 transition-colors font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          <iframe
            ref={iframe1Ref}
            src={YANTRA_TYPES[selectedYantra].file + "?embed=1&theme=cyan"}
            className="w-full h-full border-0"
            title="View 1"
            onLoad={() => setIframe1Loaded(true)}
          />
        </div>
        {/* Right Viewport (Location 2 - Amber Theme) */}
        <div className="flex-1 relative bg-[#0b1324] group">
          {/* Enhanced Overlay Header */}
          <div className="absolute top-4 left-4 right-4 z-10 flex justify-between items-start flex-row-reverse pointer-events-none">
            <div className="bg-[#0b1324]/90 backdrop-blur-md border border-amber-500/30 rounded-xl p-4 pointer-events-auto shadow-lg shadow-amber-900/20 w-64">
              <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2 flex-row-reverse">
                <div className="flex items-center gap-2 justify-end">
                  <span className="text-sm font-bold text-amber-50 tracking-wide uppercase truncate max-w-[100px]">
                    {LOCATIONS[location2].name}
                  </span>
                  <MapPin size={16} className="text-amber-400" />
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => cycleLocation(location2, 1, setLocation2, setLat2, setLon2)}
                    className="p-1.5 hover:bg-amber-500/20 rounded-md text-amber-400 transition-colors"
                  >
                    <ArrowRight size={14} />
                  </button>
                  <button
                    onClick={() => cycleLocation(location2, -1, setLocation2, setLat2, setLon2)}
                    className="p-1.5 hover:bg-amber-500/20 rounded-md text-amber-400 transition-colors"
                  >
                    <ArrowLeft size={14} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1 text-right">
                  <label className="text-[10px] text-amber-400/70 font-bold uppercase">Latitude</label>
                  <input
                    type="number"
                    step="0.01"
                    value={lat2}
                    onChange={(e) => setLat2(parseFloat(e.target.value))}
                    className="w-full bg-black/40 border border-amber-500/30 rounded px-2 py-1 text-sm text-amber-50 focus:outline-none focus:border-amber-400 transition-colors text-right font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1 text-right">
                  <label className="text-[10px] text-amber-400/70 font-bold uppercase">Longitude</label>
                  <input
                    type="number"
                    step="0.01"
                    value={lon2}
                    onChange={(e) => setLon2(parseFloat(e.target.value))}
                    className="w-full bg-black/40 border border-amber-500/30 rounded px-2 py-1 text-sm text-amber-50 focus:outline-none focus:border-amber-400 transition-colors text-right font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
          <iframe
            ref={iframe2Ref}
            src={YANTRA_TYPES[selectedYantra].file + "?embed=1&theme=amber"}
            className="w-full h-full border-0"
            title="View 2"
            onLoad={() => setIframe2Loaded(true)}
          />
        </div>
        {/* Center Comparison Floating Pill */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-2 pointer-events-none">
          <div className="bg-[#0f172a]/90 backdrop-blur-lg border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col gap-3 min-w-[160px] pointer-events-auto transition-transform hover:scale-105">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-2">
              <span className="text-[10px] uppercase tracking-wider text-white/40 font-bold">Time Diff</span>
              <span className={`text-sm font-mono font-bold ${Math.abs(metrics.timeDiffMins) > 1 ? "text-white" : "text-white/40"}`}>
                {Math.abs(metrics.timeDiffMins).toFixed(1)}m
              </span>
            </div>

            {selectedYantra === "shanku" && metrics.shankuDetail && (
              <div className="flex flex-col gap-2 text-xs text-white/70">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] uppercase tracking-wider text-white/40 font-bold">
                    {LOCATIONS[location1].name}
                  </span>
                  <span className="font-mono text-white">
                    {metrics.shankuDetail.loc1.shadowLen.toFixed(2)}m{" "}
                    <span className="text-white/50">(@ {metrics.shankuDetail.loc1.altitude.toFixed(1)}°)</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] uppercase tracking-wider text-white/40 font-bold">
                    {LOCATIONS[location2].name}
                  </span>
                  <span className="font-mono text-white">
                    {metrics.shankuDetail.loc2.shadowLen.toFixed(2)}m{" "}
                    <span className="text-white/50">(@ {metrics.shankuDetail.loc2.altitude.toFixed(1)}°)</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2">
                  <span className="text-[10px] uppercase tracking-wider text-white/40 font-bold">Shadow Diff</span>
                  <div className="flex items-center gap-1">
                    {metrics.shankuDetail.diff > 0 ? <TrendingUp size={12} className="text-emerald-400" /> : <TrendingDown size={12} className="text-rose-400" />}
                    <span className="text-sm font-mono font-bold text-white">{Math.abs(metrics.shankuDetail.diff).toFixed(2)}m</span>
                  </div>
                </div>
              </div>
            )}

            <div className="text-[10px] text-center text-white/30 pt-1">Location 2 is {metrics.latitudeDiff > 0 ? "North" : "South"}</div>
          </div>
        </div>
      </main>
      {/* --- 3. Enhanced Control Deck (Bottom) --- */}
      <footer className="flex-none bg-[#0f172a] border-t border-white/10 px-4 md:px-8 py-6 z-30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-end gap-6 md:gap-12">
          {/* Playback Controls */}
          <div className="flex flex-col gap-3 w-full md:w-auto">
            <label className="text-[10px] uppercase tracking-wider text-white/40 font-bold">Simulation</label>
            <div className="flex items-center gap-2 bg-white/5 rounded-xl p-1.5 border border-white/10 shadow-inner">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-3 md:p-4 rounded-lg transition-all flex-1 md:flex-none flex justify-center ${
                  isPlaying ? "bg-rose-500/20 text-rose-400 hover:bg-rose-500/30" : "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                }`}
              >
                {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
              </button>
              <button
                onClick={handleReset}
                className="p-3 md:p-4 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors flex-1 md:flex-none flex justify-center"
              >
                <RotateCcw size={24} />
              </button>
            </div>
          </div>
          {/* Dynamic Inputs Area */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 w-full">
            {/* Control 1: Date/Declination */}
            {selectedYantra !== "rama" && (
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-end">
                  <label className="text-[10px] uppercase tracking-wider text-white/40 font-bold flex items-center gap-2">
                    <Calendar size={14} /> Date Selection
                  </label>

                  {/* Writeable Date Input */}
                  <input
                    type="date"
                    value={getDateFromDayOfYear(dayOfYear)}
                    onChange={handleDateChange}
                    className="bg-cyan-950/40 text-cyan-400 border border-cyan-900/50 rounded-lg px-3 py-1.5 text-sm font-mono focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer"
                  />
                </div>

                {/* Large Slider */}
                <div className="relative h-10 flex items-center">
                  <input
                    type="range"
                    min="1"
                    max="365"
                    step="1"
                    value={dayOfYear}
                    onChange={(e) => setDayOfYear(parseInt(e.target.value))}
                    className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-400 hover:accent-cyan-300"
                  />
                  <div className="absolute -bottom-4 left-0 right-0 flex justify-between px-1">
                    <span className="text-[10px] text-white/20">Jan</span>
                    <span className="text-[10px] text-white/20">Jun</span>
                    <span className="text-[10px] text-white/20">Dec</span>
                  </div>
                </div>
              </div>
            )}
            {/* Control 2: Time/Position */}
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-end">
                <label className="text-[10px] uppercase tracking-wider text-white/40 font-bold flex items-center gap-2">
                  {selectedYantra === "rama" ? <Settings2 size={14} /> : <Clock size={14} />}{" "}
                  {selectedYantra === "rama" ? "Sun Path (Deg)" : selectedYantra === "samrat" ? "Solar Time (Hrs)" : "Time of Day"}
                </label>

                {/* Writeable Time/Value Input */}
                {selectedYantra === "rama" ? (
                  <input
                    type="number"
                    min="0"
                    max="180"
                    value={sunPath}
                    onChange={(e) => setSunPath(parseInt(e.target.value))}
                    className="bg-amber-950/40 text-amber-400 border border-amber-900/50 rounded-lg px-3 py-1.5 text-sm font-mono w-24 text-center focus:outline-none focus:border-amber-400 transition-colors"
                  />
                ) : selectedYantra === "samrat" ? (
                  <input
                    type="number"
                    min="4"
                    max="20"
                    step="0.1"
                    value={solarTime}
                    onChange={(e) => setSolarTime(parseFloat(e.target.value))}
                    className="bg-amber-950/40 text-amber-400 border border-amber-900/50 rounded-lg px-3 py-1.5 text-sm font-mono w-24 text-center focus:outline-none focus:border-amber-400 transition-colors"
                  />
                ) : (
                  <input
                    type="time"
                    value={floatToTimeStr(timeOfDay)}
                    onChange={(e) => setTimeOfDay(timeStrToFloat(e.target.value))}
                    className="bg-amber-950/40 text-amber-400 border border-amber-900/50 rounded-lg px-3 py-1.5 text-sm font-mono w-32 text-center focus:outline-none focus:border-amber-400 transition-colors cursor-pointer"
                  />
                )}
              </div>

              {/* Large Slider */}
              <div className="relative h-10 flex items-center">
                {selectedYantra === "rama" ? (
                  <input
                    type="range"
                    min="0"
                    max="180"
                    step="1"
                    value={sunPath}
                    onChange={(e) => setSunPath(parseInt(e.target.value))}
                    className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer accent-amber-400 hover:accent-amber-300"
                  />
                ) : selectedYantra === "samrat" ? (
                  <input
                    type="range"
                    min="4"
                    max="20"
                    step="0.1"
                    value={solarTime}
                    onChange={(e) => setSolarTime(parseFloat(e.target.value))}
                    className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer accent-amber-400 hover:accent-amber-300"
                  />
                ) : (
                  <input
                    type="range"
                    min="0"
                    max="24"
                    step="0.01"
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
                    className="w-full h-3 bg-white/10 rounded-full appearance-none cursor-pointer accent-amber-400 hover:accent-amber-300"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default YantraComparison;