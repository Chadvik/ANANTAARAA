import React, { useState } from "react";
import {
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Play,
  RotateCw,
  AlertCircle,
  ScrollText,
  Compass,
  Hexagon,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { SpotlightCard } from "../components/ui/Shared";

const PLANET_NAMES = {
  0: "Sun",
  1: "Moon",
  2: "Mercury",
  3: "Venus",
  4: "Mars",
  5: "Jupiter",
  6: "Saturn",
  7: "Uranus",
  8: "Neptune",
  9: "Pluto",
  100: "Ascendant",
  101: "Rahu",
  102: "Ketu",
};

export const KundaliGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    dob: new Date().toISOString().split("T")[0],
    tob: "12:00",
    lat: "23.1765",
    lon: "75.7885",
  });

  const [results, setResults] = useState(null);

  // --- HELPER: Advanced SVG Stylizer (CSS Injection) ---
  // This forces the SVG to adopt our theme colors using internal CSS overrides
  const stylizeChart = (svgString, primaryColor) => {
    if (!svgString || typeof svgString !== "string") return null;

    let processed = svgString;

    // 1. Make SVG Responsive
    processed = processed.replace(/width="[^"]*"/gi, 'width="100%"');
    processed = processed.replace(/height="[^"]*"/gi, 'height="100%"');

    // 2. Inject Theme CSS
    // This forces all lines to be the primary color and text to be white
    const styleBlock = `
      <style>
        /* Force all text to be bright white/gray and bold */
        text { 
          fill: #F1F5F9 !important; 
          font-weight: 700 !important; 
          font-family: sans-serif !important;
          font-size: 14px !important;
        }
        /* Force all lines/borders to be our theme color */
        path, line, polyline, polygon, rect, circle { 
          stroke: ${primaryColor} !important; 
          stroke-width: 2px !important; 
          fill: none !important;
        }
        /* Hide the white background box so our dark glass shows through */
        rect[fill="#ffffff"], rect[fill="white"], rect[fill="#fff"] { 
          display: none !important; 
        }
      </style>
    `;

    // Insert the style block immediately after the opening <svg> tag
    processed = processed.replace(
      /<svg[^>]*>/,
      (match) => `${match}${styleBlock}`
    );

    return processed;
  };

  // --- HELPER: Normalize API Data ---
  const normalizeData = (apiResponse) => {
    if (!apiResponse || !apiResponse.data) return [];
    let rawList = Array.isArray(apiResponse.data)
      ? apiResponse.data
      : Object.values(apiResponse.data);
    if (rawList.length > 0 && Array.isArray(rawList[0])) rawList = rawList[0];
    return rawList;
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResults(null);

    const isoDateTime = `${formData.dob}T${formData.tob}:00+05:30`;
    const baseParams = `datetime=${encodeURIComponent(isoDateTime)}&lat=${
      formData.lat
    }&lon=${formData.lon}`;
    const baseUrl = "http://127.0.0.1:5000";

    try {
      // STEP 1: Fetch Planets first (Fastest)
      const planetsRes = await fetch(`${baseUrl}/get-planets?${baseParams}`);
      const rawPlanets = await planetsRes.json();
      if (rawPlanets.error) throw new Error(rawPlanets.error);

      // STEP 2: Fetch Charts Sequentially
      // We do this sequentially to prevent the Python server from crashing due to token race conditions
      const lagnaRes = await fetch(
        `${baseUrl}/get-kundli?${baseParams}&type=lagna`
      );
      const lagna = await lagnaRes.json();

      const navamsaRes = await fetch(
        `${baseUrl}/get-kundli?${baseParams}&type=navamsa`
      );
      const navamsa = await navamsaRes.json();

      // STEP 3: Process Data
      // Apply Gold (#D4A574) to Lagna and Purple (#A855F7) to Navamsa
      const styledLagna = stylizeChart(lagna.svg, "#D4A574");
      const styledNavamsa = stylizeChart(navamsa.svg, "#A855F7");

      const processedPlanets = normalizeData(rawPlanets);

      // Generate simple predictions locally
      const predictions = processedPlanets.map((p) => {
        const rashi = p.rasi?.name || "Unknown";
        return {
          name: p.name || PLANET_NAMES[p.id],
          rashiName: rashi,
          text: `is situated in <b>${rashi}</b> at ${p.degree?.toFixed(2)}°.`,
        };
      });

      setResults({
        lagna: { ...lagna, svg: styledLagna },
        navamsa: { ...navamsa, svg: styledNavamsa },
        planets: processedPlanets,
        predictions,
      });
    } catch (err) {
      console.error("API Error", err);
      setError(
        "Connection Failed. Ensure app.py is running and you have internet."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pl-64 text-white relative z-10 pb-20">
      <Header
        title="Kundali Generator"
        subtitle="Vedic Astrology Engine"
        actions={
          <div className="px-3 py-1 bg-[#A855F7]/10 text-[#A855F7] rounded-full text-xs font-bold border border-[#A855F7]/20 flex items-center gap-2">
            <div className="w-2 h-2 bg-[#A855F7] rounded-full animate-pulse"></div>{" "}
            Live Server
          </div>
        }
      />

      <div className="p-8 max-w-[1200px] mx-auto animate-fade-in">
        {/* INPUT CARD */}
        <SpotlightCard className="p-6 mb-8 bg-[#1E293B]/80">
          <h3 className="text-sm font-bold text-[#D4A574] uppercase tracking-widest mb-4 flex items-center gap-2">
            <Sparkles size={16} /> Birth Details
          </h3>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="text-xs text-white/50 block mb-1">
                Date of Birth
              </label>
              <div className="relative">
                <Calendar
                  size={16}
                  className="absolute left-3 top-3 text-[#D4A574]"
                />
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) =>
                    setFormData({ ...formData, dob: e.target.value })
                  }
                  className="w-full bg-[#2D3E5F] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:border-[#D4A574] outline-none transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-white/50 block mb-1">
                Time of Birth
              </label>
              <div className="relative">
                <Clock
                  size={16}
                  className="absolute left-3 top-3 text-[#D4A574]"
                />
                <input
                  type="time"
                  value={formData.tob}
                  onChange={(e) =>
                    setFormData({ ...formData, tob: e.target.value })
                  }
                  className="w-full bg-[#2D3E5F] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:border-[#D4A574] outline-none transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-white/50 block mb-1">
                Latitude
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3 top-3 text-[#D4A574]"
                />
                <input
                  type="text"
                  value={formData.lat}
                  onChange={(e) =>
                    setFormData({ ...formData, lat: e.target.value })
                  }
                  className="w-full bg-[#2D3E5F] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:border-[#D4A574] outline-none transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-white/50 block mb-1">
                Longitude
              </label>
              <div className="relative">
                <MapPin
                  size={16}
                  className="absolute left-3 top-3 text-[#D4A574]"
                />
                <input
                  type="text"
                  value={formData.lon}
                  onChange={(e) =>
                    setFormData({ ...formData, lon: e.target.value })
                  }
                  className="w-full bg-[#2D3E5F] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:border-[#D4A574] outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="px-8 py-3 bg-[#A855F7] hover:bg-[#9333EA] text-white font-bold rounded-xl shadow-lg shadow-[#A855F7]/20 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <RotateCw className="animate-spin" size={18} />
              ) : (
                <Play size={18} fill="currentColor" />
              )}
              {loading ? "Calculating..." : "Generate Kundali"}
            </button>
          </div>
        </SpotlightCard>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/40 rounded-xl text-red-200 flex items-center gap-3 animate-slide-up">
            <AlertCircle size={20} /> {error}
          </div>
        )}

        {results && (
          <div className="space-y-8 animate-slide-up">
            {/* CHARTS ROW */}
            <div className="grid grid-cols-2 gap-8">
              {/* LAGNA CHART */}
              <div className="bg-[#1E293B]/80 backdrop-blur-md rounded-3xl p-4 shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-[#D4A574]/30 flex flex-col items-center justify-center min-h-[450px] group hover:border-[#D4A574] transition-all duration-500">
                <div className="w-full flex items-center justify-center gap-2 mb-4 text-[#D4A574] font-serif font-bold tracking-[0.2em] uppercase border-b border-[#D4A574]/20 pb-4">
                  <Compass size={16} /> Lagna Chart
                </div>
                {results.lagna?.svg ? (
                  <div
                    className="w-[90%] h-[90%] transition-transform duration-700 group-hover:scale-[1.02]"
                    dangerouslySetInnerHTML={{ __html: results.lagna.svg }}
                  />
                ) : (
                  <div className="text-white/30 text-sm flex flex-col items-center gap-2">
                    <AlertCircle size={24} /> Chart Unavailable
                  </div>
                )}
              </div>

              {/* NAVAMSA CHART */}
              <div className="bg-[#1E293B]/80 backdrop-blur-md rounded-3xl p-4 shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-[#A855F7]/30 flex flex-col items-center justify-center min-h-[450px] group hover:border-[#A855F7] transition-all duration-500">
                <div className="w-full flex items-center justify-center gap-2 mb-4 text-[#A855F7] font-serif font-bold tracking-[0.2em] uppercase border-b border-[#A855F7]/20 pb-4">
                  <Hexagon size={16} /> Navamsa Chart
                </div>
                {results.navamsa?.svg ? (
                  <div
                    className="w-[90%] h-[90%] transition-transform duration-700 group-hover:scale-[1.02]"
                    dangerouslySetInnerHTML={{ __html: results.navamsa.svg }}
                  />
                ) : (
                  <div className="text-white/30 text-sm flex flex-col items-center gap-2">
                    <AlertCircle size={24} /> Chart Unavailable
                  </div>
                )}
              </div>
            </div>

            {/* PREDICTIONS */}
            {results.predictions.length > 0 && (
              <SpotlightCard className="p-6 border-l-4 border-l-[#D4A574]">
                <h3 className="text-sm font-bold text-[#D4A574] uppercase tracking-widest mb-4 flex items-center gap-2">
                  <ScrollText size={16} /> Automated Analysis
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-hide">
                  {results.predictions.map((pred, i) => (
                    <div
                      key={i}
                      className="text-sm text-white/80 p-3 bg-white/5 rounded-lg border border-white/5 hover:bg-white/10 transition-colors"
                    >
                      <span className="text-[#D4A574] font-bold">
                        {pred.name}
                      </span>{" "}
                      {pred.rashiName !== "Unknown" ? (
                        <span
                          dangerouslySetInnerHTML={{ __html: " " + pred.text }}
                        ></span>
                      ) : (
                        " position unknown."
                      )}
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            )}

            {/* PLANETS TABLE */}
            <SpotlightCard className="p-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">
                Planetary Positions
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-white/5 text-[#D4A574] uppercase text-xs">
                    <tr>
                      <th className="p-4 rounded-tl-lg">Planet</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Rashi</th>
                      <th className="p-4 rounded-tr-lg text-right">Degree</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {results.planets.length > 0 ? (
                      results.planets.map((p, i) => (
                        <tr
                          key={i}
                          className="hover:bg-white/5 transition-colors group"
                        >
                          <td className="p-4 font-bold group-hover:text-white transition-colors text-white/80">
                            {p.name || PLANET_NAMES[p.id]}
                          </td>
                          <td className="p-4">
                            {p.is_retrograde ? (
                              <span className="text-red-300 font-bold text-[10px] border border-red-400/30 bg-red-500/10 px-2 py-1 rounded tracking-wider">
                                RETRO
                              </span>
                            ) : (
                              <span className="text-green-400/60 text-[10px] uppercase tracking-wider font-bold">
                                Direct
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-white/60 group-hover:text-white transition-colors">
                            {p.rasi?.name || "-"}
                          </td>
                          <td className="p-4 font-mono text-[#06B6D4] text-right">
                            {p.degree?.toFixed(2) || "0.00"}°
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="4"
                          className="p-6 text-center text-white/50"
                        >
                          No planetary data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </SpotlightCard>
          </div>
        )}
      </div>
    </div>
  );
};
