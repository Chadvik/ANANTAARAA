import React, { useState, useEffect, useRef, useMemo } from "react";
import { ArrowLeft, MapPin, Clock, Calendar, Sun, Play, Pause, RotateCcw, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { calculateShankuYantra } from "../utils/shankuLogic.js";

// Location data with coordinates
const LOCATIONS = {
  jaipur: {
    name: "Jaipur",
    latitude: 26.9239,
    longitude: 75.8247,
  },
  ujjain: {
    name: "Ujjain",
    latitude: 23.1775,
    longitude: 75.7869,
  },
  delhi: {
    name: "Delhi",
    latitude: 28.6139,
    longitude: 77.2090,
  },
};

// Yantra types and their HTML files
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
  rama: {
    name: "Rama Yantra",
    file: "/rama_samrat_yantra.html",
    params: ["latitude", "longitude", "sunPath"],
  },
  nadi: {
    name: "Nadi Valaya Yantra",
    file: "/nadi_valaya.html",
    params: ["latitude", "longitude", "dayOfYear", "timeOfDay"],
  },
};

export const YantraComparison = () => {
  const [selectedYantra, setSelectedYantra] = useState("shanku");
  const [location1, setLocation1] = useState("jaipur");
  const [location2, setLocation2] = useState("ujjain");
  const [isPlaying, setIsPlaying] = useState(false);

  // Common parameters (shared between both yantras)
  const [dayOfYear, setDayOfYear] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / (1000 * 60 * 60 * 24));
  });
  const [timeOfDay, setTimeOfDay] = useState(() => {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
  });
  const [solarTime, setSolarTime] = useState(9.0);
  const [declination, setDeclination] = useState(0.0);
  const [sunPath, setSunPath] = useState(90);

  const iframe1Ref = useRef(null);
  const iframe2Ref = useRef(null);
  const [iframe1Loaded, setIframe1Loaded] = useState(false);
  const [iframe2Loaded, setIframe2Loaded] = useState(false);

  // Calculate declination from day of year
  useEffect(() => {
    const g = (2 * Math.PI / 365) * dayOfYear;
    const declinationRad =
      0.006918 -
      0.399912 * Math.cos(g) +
      0.070257 * Math.sin(g) -
      0.006758 * Math.cos(2 * g) +
      0.000907 * Math.sin(2 * g) -
      0.002697 * Math.cos(3 * g) +
      0.00148 * Math.sin(3 * g);
    const declinationDeg = (declinationRad * 180) / Math.PI;
    setDeclination(declinationDeg);
  }, [dayOfYear]);

  // Send parameters to iframes
  const sendParamsToIframe = (iframeRef, locationKey) => {
    if (!iframeRef.current?.contentWindow) {
      console.warn("Iframe contentWindow not available");
      return;
    }

    const location = LOCATIONS[locationKey];
    const yantra = YANTRA_TYPES[selectedYantra];

    try {
      if (selectedYantra === "shanku") {
        const params = {
          type: "updateParams",
          latitude: location.latitude,
          longitude: location.longitude,
          dayOfYear: dayOfYear,
          timeOfDay: timeOfDay,
          isPlaying: isPlaying,
        };
        iframeRef.current.contentWindow.postMessage(params, "*");
      } else if (selectedYantra === "samrat") {
        iframeRef.current.contentWindow.postMessage(
          {
            type: "updateParams",
            latitude: location.latitude,
            longitude: location.longitude,
            solarTime: solarTime,
            declination: declination,
            isPlaying: isPlaying,
          },
          "*"
        );
      } else if (selectedYantra === "rama") {
        iframeRef.current.contentWindow.postMessage(
          {
            type: "updateParams",
            sunPath: sunPath,
          },
          "*"
        );
        iframeRef.current.contentWindow.postMessage(
          {
            type: "setSunPath",
            sunPath: sunPath,
          },
          "*"
        );
      } else if (selectedYantra === "nadi") {
        iframeRef.current.contentWindow.postMessage(
          {
            type: "updateParams",
            latitude: loc.latitude,
            longitude: loc.longitude,
            dayOfYear: dayOfYear,
            timeOfDay: timeOfDay,
          },
          "*"
        );
      }
    } catch (error) {
      console.warn("Error sending message to iframe:", error);
    }
  };

  // For comparison, we show both at the same clock time to see natural differences
  // The differences will be visible due to latitude/longitude variations

  // Update both iframes when parameters change (including during animation)
  useEffect(() => {
    if (iframe1Loaded && iframe1Ref.current?.contentWindow) {
      try {
        sendParamsToIframe(iframe1Ref, location1);
      } catch (error) {
        console.warn("Error updating iframe1:", error);
      }
    }
  }, [location1, selectedYantra, dayOfYear, timeOfDay, solarTime, declination, sunPath, iframe1Loaded, isPlaying]);

  useEffect(() => {
    if (iframe2Loaded && iframe2Ref.current?.contentWindow) {
      try {
        sendParamsToIframe(iframe2Ref, location2);
      } catch (error) {
        console.warn("Error updating iframe2:", error);
      }
    }
  }, [location2, selectedYantra, dayOfYear, timeOfDay, solarTime, declination, sunPath, iframe2Loaded, isPlaying]);

  // Auto-play animation - continuously update parameters and notify iframes
  useEffect(() => {
    if (!isPlaying) {
      // When paused, send pause signal to iframes
      if (iframe1Loaded && iframe1Ref.current?.contentWindow) {
        try {
          sendParamsToIframe(iframe1Ref, location1);
        } catch (e) {}
      }
      if (iframe2Loaded && iframe2Ref.current?.contentWindow) {
        try {
          sendParamsToIframe(iframe2Ref, location2);
        } catch (e) {}
      }
      return;
    }

    // Animation interval - updates state AND directly sends to iframes for immediate updates
    let interval;
    if (selectedYantra === "shanku") {
      interval = setInterval(() => {
        setTimeOfDay((prev) => {
          const next = prev + 0.1;
          const newTime = next > 24 ? 0.0 : next;
          
          // Immediately send update to both iframes
          if (iframe1Loaded && iframe1Ref.current?.contentWindow) {
            try {
              const loc = LOCATIONS[location1];
              iframe1Ref.current.contentWindow.postMessage({
                type: "updateParams",
                latitude: loc.latitude,
                longitude: loc.longitude,
                dayOfYear: dayOfYear,
                timeOfDay: newTime,
                isPlaying: true,
              }, "*");
            } catch (e) {}
          }
          if (iframe2Loaded && iframe2Ref.current?.contentWindow) {
            try {
              const loc = LOCATIONS[location2];
              iframe2Ref.current.contentWindow.postMessage({
                type: "updateParams",
                latitude: loc.latitude,
                longitude: loc.longitude,
                dayOfYear: dayOfYear,
                timeOfDay: newTime,
                isPlaying: true,
              }, "*");
            } catch (e) {}
          }
          
          return newTime;
        });
      }, 100);
    } else if (selectedYantra === "samrat") {
      interval = setInterval(() => {
        setSolarTime((prev) => {
          const next = prev + 0.1;
          const newTime = next > 20 ? 4.0 : next;
          
          // Immediately send update to both iframes
          if (iframe1Loaded && iframe1Ref.current?.contentWindow) {
            try {
              const loc = LOCATIONS[location1];
              iframe1Ref.current.contentWindow.postMessage({
                type: "updateParams",
                latitude: loc.latitude,
                longitude: loc.longitude,
                solarTime: newTime,
                declination: declination,
                isPlaying: true,
              }, "*");
            } catch (e) {}
          }
          if (iframe2Loaded && iframe2Ref.current?.contentWindow) {
            try {
              const loc = LOCATIONS[location2];
              iframe2Ref.current.contentWindow.postMessage({
                type: "updateParams",
                latitude: loc.latitude,
                longitude: loc.longitude,
                solarTime: newTime,
                declination: declination,
                isPlaying: true,
              }, "*");
            } catch (e) {}
          }
          
          return newTime;
        });
      }, 100);
    } else if (selectedYantra === "rama") {
      interval = setInterval(() => {
        setSunPath((prev) => {
          const next = prev + 0.5;
          const newPath = next > 180 ? 0 : next;
          
          // Immediately send update to both iframes
          if (iframe1Loaded && iframe1Ref.current?.contentWindow) {
            try {
              iframe1Ref.current.contentWindow.postMessage({
                type: "updateParams",
                sunPath: newPath,
              }, "*");
              iframe1Ref.current.contentWindow.postMessage({
                type: "setSunPath",
                sunPath: newPath,
              }, "*");
            } catch (e) {}
          }
          if (iframe2Loaded && iframe2Ref.current?.contentWindow) {
            try {
              iframe2Ref.current.contentWindow.postMessage({
                type: "updateParams",
                sunPath: newPath,
              }, "*");
              iframe2Ref.current.contentWindow.postMessage({
                type: "setSunPath",
                sunPath: newPath,
              }, "*");
            } catch (e) {}
          }
          
          return newPath;
        });
      }, 100);
    } else if (selectedYantra === "nadi") {
      interval = setInterval(() => {
        setTimeOfDay((prev) => {
          const next = prev + 0.1;
          const newTime = next > 24 ? 0.0 : next;
          
          // Immediately send update to both iframes
          if (iframe1Loaded && iframe1Ref.current?.contentWindow) {
            try {
              const loc = LOCATIONS[location1];
              iframe1Ref.current.contentWindow.postMessage({
                type: "updateParams",
                latitude: loc.latitude,
                longitude: loc.longitude,
                dayOfYear: dayOfYear,
                timeOfDay: newTime,
                isPlaying: true,
              }, "*");
            } catch (e) {}
          }
          if (iframe2Loaded && iframe2Ref.current?.contentWindow) {
            try {
              const loc = LOCATIONS[location2];
              iframe2Ref.current.contentWindow.postMessage({
                type: "updateParams",
                latitude: loc.latitude,
                longitude: loc.longitude,
                dayOfYear: dayOfYear,
                timeOfDay: newTime,
                isPlaying: true,
              }, "*");
            } catch (e) {}
          }
          
          return newTime;
        });
      }, 100);
    }

    return () => clearInterval(interval);
  }, [isPlaying, selectedYantra, iframe1Loaded, iframe2Loaded, location1, location2, dayOfYear, declination]);

  // Note: isPlaying is now included in sendParamsToIframe and in the dependency arrays above
  // This ensures play/pause state is sent with every parameter update

  const handleReset = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    setDayOfYear(Math.floor((now - start) / (1000 * 60 * 60 * 24)));
    setTimeOfDay(now.getHours() + now.getMinutes() / 60);
    setSolarTime(9.0);
    setSunPath(90);
    setIsPlaying(false);
  };

  const handleIframe1Load = () => {
    setIframe1Loaded(true);
    // Wait for iframe to fully initialize, then send params with retry
    const sendWithRetry = (attempt = 0) => {
      if (attempt > 5) return; // Max 5 attempts
      try {
        sendParamsToIframe(iframe1Ref, location1);
        // Verify message was sent by checking if iframe is accessible
        if (!iframe1Ref.current?.contentWindow) {
          setTimeout(() => sendWithRetry(attempt + 1), 200);
        }
      } catch (error) {
        console.warn("Error sending to iframe1, retrying...", error);
        setTimeout(() => sendWithRetry(attempt + 1), 200);
      }
    };
    setTimeout(() => sendWithRetry(), 800);
  };

  const handleIframe2Load = () => {
    setIframe2Loaded(true);
    // Wait for iframe to fully initialize, then send params with retry
    const sendWithRetry = (attempt = 0) => {
      if (attempt > 5) return; // Max 5 attempts
      try {
        sendParamsToIframe(iframe2Ref, location2);
        // Verify message was sent by checking if iframe is accessible
        if (!iframe2Ref.current?.contentWindow) {
          setTimeout(() => sendWithRetry(attempt + 1), 200);
        }
      } catch (error) {
        console.warn("Error sending to iframe2, retrying...", error);
        setTimeout(() => sendWithRetry(attempt + 1), 200);
      }
    };
    setTimeout(() => sendWithRetry(), 800);
  };

  // Reset loaded state when yantra changes
  useEffect(() => {
    setIframe1Loaded(false);
    setIframe2Loaded(false);
  }, [selectedYantra]);

  const yantra = YANTRA_TYPES[selectedYantra];
  const loc1 = LOCATIONS[location1];
  const loc2 = LOCATIONS[location2];

  // Calculate differences between locations
  const comparisonData = useMemo(() => {
    try {
      if (selectedYantra === "shanku") {
        const calc1 = calculateShankuYantra(loc1.latitude, loc1.longitude, dayOfYear, timeOfDay);
        const calc2 = calculateShankuYantra(loc2.latitude, loc2.longitude, dayOfYear, timeOfDay);
        
        // Longitude difference affects local solar time (1 degree = 4 minutes)
        const longitudeDiff = loc2.longitude - loc1.longitude;
        const timeDiffMinutes = longitudeDiff * 4;
        const timeDiffHours = timeDiffMinutes / 60;
        
        return {
          shadowLength1: calc1.shadowLen || 0,
          shadowLength2: calc2.shadowLen || 0,
          shadowLengthDiff: (calc2.shadowLen || 0) - (calc1.shadowLen || 0),
          altitude1: calc1.altitude || 0,
          altitude2: calc2.altitude || 0,
          altitudeDiff: (calc2.altitude || 0) - (calc1.altitude || 0),
          azimuth1: calc1.azimuth || 0,
          azimuth2: calc2.azimuth || 0,
          azimuthDiff: (calc2.azimuth || 0) - (calc1.azimuth || 0),
          timeDifference: timeDiffHours,
          latitudeDiff: loc2.latitude - loc1.latitude,
          longitudeDiff: longitudeDiff,
        };
    } else if (selectedYantra === "samrat") {
      // For Samrat, latitude affects shadow position on dial
      const latitudeDiff = loc2.latitude - loc1.latitude;
      const longitudeDiff = loc2.longitude - loc1.longitude;
      const timeDiffMinutes = longitudeDiff * 4;
      const timeDiffHours = timeDiffMinutes / 60;
      
      return {
        latitudeDiff: latitudeDiff,
        longitudeDiff: longitudeDiff,
        timeDifference: timeDiffHours,
        note: "Different latitudes affect dial geometry and shadow position",
      };
    } else if (selectedYantra === "nadi") {
      // For Nadi Valaya, similar to Shanku - calculate differences
      const calc1 = calculateShankuYantra(loc1.latitude, loc1.longitude, dayOfYear, timeOfDay);
      const calc2 = calculateShankuYantra(loc2.latitude, loc2.longitude, dayOfYear, timeOfDay);
      
      const longitudeDiff = loc2.longitude - loc1.longitude;
      const timeDiffMinutes = longitudeDiff * 4;
      const timeDiffHours = timeDiffMinutes / 60;
      const latitudeDiff = loc2.latitude - loc1.latitude;
      
      return {
        altitude1: calc1.altitude || 0,
        altitude2: calc2.altitude || 0,
        altitudeDiff: (calc2.altitude || 0) - (calc1.altitude || 0),
        latitudeDiff: latitudeDiff,
        longitudeDiff: longitudeDiff,
        timeDifference: timeDiffHours,
        note: "Different latitudes affect which face (North/South) is active",
      };
    } else {
      // Rama - calculate time difference based on longitude
      const longitudeDiff = loc2.longitude - loc1.longitude;
      const timeDiffMinutes = longitudeDiff * 4;
      const timeDiffHours = timeDiffMinutes / 60;
      const latitudeDiff = loc2.latitude - loc1.latitude;
      
      return {
        latitudeDiff: latitudeDiff,
        longitudeDiff: longitudeDiff,
        timeDifference: timeDiffHours,
        note: "Rama Yantra uses sun path angle, location affects shadow position on walls",
      };
    }
    } catch (error) {
      console.error("Error calculating comparison data:", error);
      // Return default values on error
      const longitudeDiff = loc2.longitude - loc1.longitude;
      const timeDiffHours = (longitudeDiff * 4) / 60;
      return {
        timeDifference: timeDiffHours,
        latitudeDiff: loc2.latitude - loc1.latitude,
        longitudeDiff: longitudeDiff,
        note: "Error calculating comparison data",
      };
    }
  }, [selectedYantra, loc1, loc2, dayOfYear, timeOfDay]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-[#1e293b]/95 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-[1920px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => window.history.back()}
                className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Yantra Comparison</h1>
                <p className="text-sm text-white/60">Compare the same yantra at different locations</p>
              </div>
            </div>

            {/* Yantra Type Selector */}
            <div className="flex items-center gap-2 bg-white/5 rounded-lg p-1">
              {Object.entries(YANTRA_TYPES).map(([key, value]) => (
                <button
                  key={key}
                  onClick={() => setSelectedYantra(key)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    selectedYantra === key
                      ? "bg-[#06B6D4] text-white shadow-lg"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {value.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1920px] mx-auto p-6">
        {/* Location Selectors */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Location 1 */}
          <div className="bg-[#1e293b]/50 rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={18} className="text-[#06B6D4]" />
              <h3 className="text-lg font-semibold text-white">Location 1</h3>
            </div>
            <select
              value={location1}
              onChange={(e) => setLocation1(e.target.value)}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#06B6D4]"
            >
              {Object.entries(LOCATIONS).map(([key, loc]) => (
                <option key={key} value={key} className="bg-[#1e293b]">
                  {loc.name} ({loc.latitude.toFixed(4)}°, {loc.longitude.toFixed(4)}°)
                </option>
              ))}
            </select>
            <div className="mt-2 text-sm text-white/60">
              Lat: {loc1.latitude.toFixed(4)}° | Lon: {loc1.longitude.toFixed(4)}°
            </div>
          </div>

          {/* Location 2 */}
          <div className="bg-[#1e293b]/50 rounded-xl p-4 border border-white/10">
            <div className="flex items-center gap-2 mb-3">
              <MapPin size={18} className="text-[#ffc857]" />
              <h3 className="text-lg font-semibold text-white">Location 2</h3>
            </div>
            <select
              value={location2}
              onChange={(e) => setLocation2(e.target.value)}
              className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#ffc857]"
            >
              {Object.entries(LOCATIONS).map(([key, loc]) => (
                <option key={key} value={key} className="bg-[#1e293b]">
                  {loc.name} ({loc.latitude.toFixed(4)}°, {loc.longitude.toFixed(4)}°)
                </option>
              ))}
            </select>
            <div className="mt-2 text-sm text-white/60">
              Lat: {loc2.latitude.toFixed(4)}° | Lon: {loc2.longitude.toFixed(4)}°
            </div>
          </div>
        </div>

        {/* Common Controls */}
        <div className="bg-[#1e293b]/50 rounded-xl p-6 mb-6 border border-white/10">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} className="text-[#06B6D4]" />
            <h3 className="text-lg font-semibold text-white">Common Controls</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Day of Year (for Shanku and Nadi) */}
            {(selectedYantra === "shanku" || selectedYantra === "samrat" || selectedYantra === "nadi") && (
              <div>
                <label className="block text-sm text-white/60 mb-2">
                  <Calendar size={14} className="inline mr-1" />
                  Day of Year: {dayOfYear}
                </label>
                <input
                  type="range"
                  min="1"
                  max="365"
                  step="1"
                  value={dayOfYear}
                  onChange={(e) => setDayOfYear(parseInt(e.target.value))}
                  className="w-full accent-[#06B6D4]"
                />
                <div className="text-xs text-white/40 mt-1">
                  {(() => {
                    const date = new Date(2024, 0, dayOfYear);
                    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
                  })()}
                </div>
              </div>
            )}

            {/* Time of Day (for Shanku and Nadi) */}
            {(selectedYantra === "shanku" || selectedYantra === "nadi") && (
              <div>
                <label className="block text-sm text-white/60 mb-2">
                  <Clock size={14} className="inline mr-1" />
                  Time: {Math.floor(timeOfDay)}:{Math.floor((timeOfDay % 1) * 60)
                    .toString()
                    .padStart(2, "0")}
                </label>
                <input
                  type="range"
                  min="0"
                  max="24"
                  step="0.1"
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
                  className="w-full accent-[#06B6D4]"
                />
              </div>
            )}

            {/* Solar Time (for Samrat) */}
            {selectedYantra === "samrat" && (
              <div>
                <label className="block text-sm text-white/60 mb-2">
                  <Sun size={14} className="inline mr-1" />
                  Solar Time: {solarTime.toFixed(1)}h
                </label>
                <input
                  type="range"
                  min="4"
                  max="20"
                  step="0.1"
                  value={solarTime}
                  onChange={(e) => setSolarTime(parseFloat(e.target.value))}
                  className="w-full accent-[#06B6D4]"
                />
                <div className="text-xs text-white/40 mt-1">
                  {Math.floor(solarTime)}:{Math.floor((solarTime % 1) * 60)
                    .toString()
                    .padStart(2, "0")}
                </div>
              </div>
            )}

            {/* Sun Path (for Rama) */}
            {selectedYantra === "rama" && (
              <div>
                <label className="block text-sm text-white/60 mb-2">
                  <Sun size={14} className="inline mr-1" />
                  Sun Path: {sunPath}°
                </label>
                <input
                  type="range"
                  min="0"
                  max="180"
                  step="1"
                  value={sunPath}
                  onChange={(e) => setSunPath(parseInt(e.target.value))}
                  className="w-full accent-[#06B6D4]"
                />
              </div>
            )}

            {/* Declination Display (for Samrat) */}
            {selectedYantra === "samrat" && (
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="text-sm text-white/60 mb-1">Declination</div>
                  <div className="text-2xl font-bold text-[#06B6D4]">{declination.toFixed(2)}°</div>
                </div>
              </div>
            )}
          </div>

          {/* Control Buttons */}
          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-white/10">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                isPlaying
                  ? "bg-[#ef4444] hover:bg-[#dc2626] text-white"
                  : "bg-[#06B6D4] hover:bg-[#0891b2] text-white"
              }`}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              {isPlaying ? "Pause" : "Play"}
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-all flex items-center gap-2 border border-white/10"
            >
              <RotateCcw size={18} />
              Reset
            </button>
          </div>
        </div>

        {/* Comparison Metrics Panel */}
        <div className="bg-gradient-to-r from-[#06B6D4]/10 to-[#ffc857]/10 rounded-xl p-6 mb-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp size={18} className="text-[#06B6D4]" />
              Location Comparison Metrics
            </h3>
            <div className="text-xs text-white/60 bg-white/5 px-3 py-1 rounded-full">
              Same clock time • Differences due to location
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {selectedYantra === "shanku" && (
              <>
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Shadow Length</div>
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-bold text-white">
                      {comparisonData.shadowLength1.toFixed(2)}m
                    </div>
                    <div className="text-sm text-white/40">vs</div>
                    <div className="text-2xl font-bold text-white">
                      {comparisonData.shadowLength2.toFixed(2)}m
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs">
                    {comparisonData.shadowLengthDiff > 0 ? (
                      <TrendingUp size={14} className="text-[#ef4444]" />
                    ) : comparisonData.shadowLengthDiff < 0 ? (
                      <TrendingDown size={14} className="text-[#10b981]" />
                    ) : (
                      <Minus size={14} className="text-white/40" />
                    )}
                    <span className={comparisonData.shadowLengthDiff > 0 ? "text-[#ef4444]" : comparisonData.shadowLengthDiff < 0 ? "text-[#10b981]" : "text-white/40"}>
                      {Math.abs(comparisonData.shadowLengthDiff).toFixed(2)}m difference
                    </span>
                  </div>
                </div>
                
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Sun Altitude</div>
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-bold text-white">
                      {comparisonData.altitude1.toFixed(1)}°
                    </div>
                    <div className="text-sm text-white/40">vs</div>
                    <div className="text-2xl font-bold text-white">
                      {comparisonData.altitude2.toFixed(1)}°
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs">
                    {comparisonData.altitudeDiff > 0 ? (
                      <TrendingUp size={14} className="text-[#10b981]" />
                    ) : comparisonData.altitudeDiff < 0 ? (
                      <TrendingDown size={14} className="text-[#ef4444]" />
                    ) : (
                      <Minus size={14} className="text-white/40" />
                    )}
                    <span className={comparisonData.altitudeDiff > 0 ? "text-[#10b981]" : comparisonData.altitudeDiff < 0 ? "text-[#ef4444]" : "text-white/40"}>
                      {Math.abs(comparisonData.altitudeDiff).toFixed(1)}° difference
                    </span>
                  </div>
                </div>
                
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Time Difference</div>
                  <div className="text-2xl font-bold text-white">
                    {(() => {
                      const hours = Math.abs(comparisonData.timeDifference);
                      const minutes = Math.abs(comparisonData.timeDifference * 60);
                      if (hours >= 0.01) {
                        return hours.toFixed(2) + "h";
                      } else if (minutes >= 0.1) {
                        return minutes.toFixed(1) + " min";
                      } else {
                        return (minutes * 60).toFixed(0) + " sec";
                      }
                    })()}
                  </div>
                  <div className="text-xs text-white/60 mt-2">
                    {comparisonData.timeDifference > 0.0001
                      ? `${loc2.name} is ahead` 
                      : comparisonData.timeDifference < -0.0001
                      ? `${loc1.name} is ahead` 
                      : "Same time"}
                  </div>
                  <div className="text-xs text-white/40 mt-1">
                    {Math.abs(comparisonData.longitudeDiff).toFixed(4)}° longitude
                    <br />
                    ({Math.abs(comparisonData.timeDifference * 60).toFixed(2)} min)
                  </div>
                </div>
              </>
            )}
            
            {selectedYantra === "samrat" && (
              <>
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Latitude Difference</div>
                  <div className="text-2xl font-bold text-white">
                    {Math.abs(comparisonData.latitudeDiff).toFixed(2)}°
                  </div>
                  <div className="text-xs text-white/60 mt-2">
                    {comparisonData.latitudeDiff > 0 
                      ? `${loc2.name} is further North` 
                      : `${loc1.name} is further North`}
                  </div>
                  <div className="text-xs text-white/40 mt-1">
                    Affects dial tilt and shadow position
                  </div>
                </div>
                
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Time Difference</div>
                  <div className="text-2xl font-bold text-white">
                    {(() => {
                      const hours = Math.abs(comparisonData.timeDifference);
                      const minutes = Math.abs(comparisonData.timeDifference * 60);
                      if (hours >= 0.01) {
                        return hours.toFixed(2) + "h";
                      } else if (minutes >= 0.1) {
                        return minutes.toFixed(1) + " min";
                      } else {
                        return (minutes * 60).toFixed(0) + " sec";
                      }
                    })()}
                  </div>
                  <div className="text-xs text-white/60 mt-2">
                    {comparisonData.timeDifference > 0.0001
                      ? `${loc2.name} is ahead` 
                      : comparisonData.timeDifference < -0.0001
                      ? `${loc1.name} is ahead` 
                      : "Same time"}
                  </div>
                  <div className="text-xs text-white/40 mt-1">
                    {Math.abs(comparisonData.longitudeDiff).toFixed(4)}° longitude
                    <br />
                    ({Math.abs(comparisonData.timeDifference * 60).toFixed(2)} min)
                  </div>
                </div>
                
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Note</div>
                  <div className="text-sm text-white/80">
                    {comparisonData.note}
                  </div>
                </div>
              </>
            )}
            
            {selectedYantra === "rama" && (
              <>
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Latitude Difference</div>
                  <div className="text-2xl font-bold text-white">
                    {Math.abs(comparisonData.latitudeDiff).toFixed(2)}°
                  </div>
                  <div className="text-xs text-white/60 mt-2">
                    {comparisonData.latitudeDiff > 0 
                      ? `${loc2.name} is further North` 
                      : `${loc1.name} is further North`}
                  </div>
                </div>
                
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Time Difference</div>
                  <div className="text-2xl font-bold text-white">
                    {(() => {
                      const hours = Math.abs(comparisonData.timeDifference);
                      const minutes = Math.abs(comparisonData.timeDifference * 60);
                      if (hours >= 0.01) {
                        return hours.toFixed(2) + "h";
                      } else if (minutes >= 0.1) {
                        return minutes.toFixed(1) + " min";
                      } else {
                        return (minutes * 60).toFixed(0) + " sec";
                      }
                    })()}
                  </div>
                  <div className="text-xs text-white/60 mt-2">
                    {comparisonData.timeDifference > 0.0001
                      ? `${loc2.name} is ahead` 
                      : comparisonData.timeDifference < -0.0001
                      ? `${loc1.name} is ahead` 
                      : "Same time"}
                  </div>
                  <div className="text-xs text-white/40 mt-1">
                    {Math.abs(comparisonData.longitudeDiff).toFixed(4)}° longitude
                    <br />
                    ({Math.abs(comparisonData.timeDifference * 60).toFixed(2)} min)
                  </div>
                </div>
                
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Note</div>
                  <div className="text-sm text-white/80">
                    {comparisonData.note}. The shadow position on the cylindrical walls will differ based on each location's latitude and longitude, affecting which wall sector receives the shadow.
                  </div>
                </div>
              </>
            )}
            
            {selectedYantra === "nadi" && (
              <>
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Sun Altitude</div>
                  <div className="flex items-center gap-2">
                    <div className="text-2xl font-bold text-white">
                      {comparisonData.altitude1.toFixed(1)}°
                    </div>
                    <div className="text-sm text-white/40">vs</div>
                    <div className="text-2xl font-bold text-white">
                      {comparisonData.altitude2.toFixed(1)}°
                    </div>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-xs">
                    {comparisonData.altitudeDiff > 0 ? (
                      <TrendingUp size={14} className="text-[#10b981]" />
                    ) : comparisonData.altitudeDiff < 0 ? (
                      <TrendingDown size={14} className="text-[#ef4444]" />
                    ) : (
                      <Minus size={14} className="text-white/40" />
                    )}
                    <span className={comparisonData.altitudeDiff > 0 ? "text-[#10b981]" : comparisonData.altitudeDiff < 0 ? "text-[#ef4444]" : "text-white/40"}>
                      {Math.abs(comparisonData.altitudeDiff).toFixed(1)}° difference
                    </span>
                  </div>
                </div>
                
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Time Difference</div>
                  <div className="text-2xl font-bold text-white">
                    {(() => {
                      const hours = Math.abs(comparisonData.timeDifference);
                      const minutes = Math.abs(comparisonData.timeDifference * 60);
                      if (hours >= 0.01) {
                        return hours.toFixed(2) + "h";
                      } else if (minutes >= 0.1) {
                        return minutes.toFixed(1) + " min";
                      } else {
                        return (minutes * 60).toFixed(0) + " sec";
                      }
                    })()}
                  </div>
                  <div className="text-xs text-white/60 mt-2">
                    {comparisonData.timeDifference > 0.0001
                      ? `${loc2.name} is ahead` 
                      : comparisonData.timeDifference < -0.0001
                      ? `${loc1.name} is ahead` 
                      : "Same time"}
                  </div>
                  <div className="text-xs text-white/40 mt-1">
                    {Math.abs(comparisonData.longitudeDiff).toFixed(4)}° longitude
                    <br />
                    ({Math.abs(comparisonData.timeDifference * 60).toFixed(2)} min)
                  </div>
                </div>
                
                <div className="bg-[#1e293b]/50 rounded-lg p-4 border border-white/10">
                  <div className="text-sm text-white/60 mb-2">Latitude Difference</div>
                  <div className="text-2xl font-bold text-white">
                    {Math.abs(comparisonData.latitudeDiff).toFixed(2)}°
                  </div>
                  <div className="text-xs text-white/60 mt-2">
                    {comparisonData.latitudeDiff > 0 
                      ? `${loc2.name} is further North` 
                      : `${loc1.name} is further North`}
                  </div>
                  <div className="text-xs text-white/40 mt-1">
                    {comparisonData.note}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Yantra Comparison View */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Location 1 Yantra */}
          <div className="bg-[#1e293b]/30 rounded-xl overflow-hidden border border-white/10">
            <div className="bg-[#06B6D4]/20 px-4 py-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-[#06B6D4]" />
                <span className="font-semibold text-white">{loc1.name}</span>
                <span className="text-xs text-white/60 ml-auto">
                  {loc1.latitude.toFixed(4)}°, {loc1.longitude.toFixed(4)}°
                </span>
              </div>
            </div>
            <div className="relative bg-[#03040a]" style={{ height: "600px" }}>
              <iframe
                key={`${selectedYantra}-${location1}-1`}
                ref={iframe1Ref}
                src={yantra.file + "?embed=1"}
                className="w-full h-full border-0"
                title={`${yantra.name} - ${loc1.name}`}
                onLoad={handleIframe1Load}
                allow="fullscreen"
              />
              {!iframe1Loaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#03040a] z-10">
                  <div className="text-center">
                    <div className="w-12 h-12 border-4 border-[#06B6D4] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <div className="text-white/60 text-sm">Loading {yantra.name}...</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Location 2 Yantra */}
          <div className="bg-[#1e293b]/30 rounded-xl overflow-hidden border border-white/10">
            <div className="bg-[#ffc857]/20 px-4 py-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-[#ffc857]" />
                <span className="font-semibold text-white">{loc2.name}</span>
                <span className="text-xs text-white/60 ml-auto">
                  {loc2.latitude.toFixed(4)}°, {loc2.longitude.toFixed(4)}°
                </span>
              </div>
            </div>
            <div className="relative bg-[#03040a]" style={{ height: "600px" }}>
              <iframe
                key={`${selectedYantra}-${location2}-2`}
                ref={iframe2Ref}
                src={yantra.file + "?embed=1"}
                className="w-full h-full border-0"
                title={`${yantra.name} - ${loc2.name}`}
                onLoad={handleIframe2Load}
                allow="fullscreen"
              />
              {!iframe2Loaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#03040a] z-10">
                  <div className="text-center">
                    <div className="w-12 h-12 border-4 border-[#ffc857] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <div className="text-white/60 text-sm">Loading {yantra.name}...</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

