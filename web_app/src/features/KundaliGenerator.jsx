import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  MapPin,
  Calendar,
  Clock,
  Play,
  RotateCw,
  AlertCircle,
  Compass,
  Hexagon,
  Activity,
  Globe,
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { SpotlightCard } from "../components/ui/Shared";

// --- API CREDENTIALS ---
const CLIENT_ID = "7e9041cb-a340-4ec5-bc1e-cee06ac200a5";
const CLIENT_SECRET = "yamanzpxoCOA3rSKBVDZeCUkx1zbds1o9UKvV2bS";

export const KundaliGenerator = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingStep, setLoadingStep] = useState("");
  const [formData, setFormData] = useState({
    dob: new Date().toISOString().split("T")[0],
    tob: "12:00",
    lat: "23.1765",
    lon: "75.7885",
  });

  const [results, setResults] = useState(null);

  // --- 1. AUTHENTICATION ---
  const getAccessToken = async () => {
    try {
      const params = new URLSearchParams();
      params.append("grant_type", "client_credentials");
      params.append("client_id", CLIENT_ID);
      params.append("client_secret", CLIENT_SECRET);

      const response = await fetch("/api/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
      });

      if (!response.ok) throw new Error(`Token failed: ${response.status}`);
      const data = await response.json();
      if (data.access_token) return data.access_token;
      throw new Error("No access token received");
    } catch (e) {
      console.error("Token Error:", e);
      throw new Error("Authentication failed. Please check your credentials.");
    }
  };

  // --- 2. HELPER: Normalize API Data ---
  const normalizeData = (apiResponse) => {
    if (!apiResponse || !apiResponse.data) return [];
    const data = apiResponse.data;
    if (data.planet_position) return data.planet_position;
    if (data.dasha_periods) return data.dasha_periods;
    if (Array.isArray(data)) return data;
    if (typeof data === "object") {
      const values = Object.values(data);
      if (values.length === 1 && Array.isArray(values[0])) return values[0];
      return values;
    }
    return [];
  };

  // --- 3. SVG STYLIZER ---
  const stylizeChart = (svgString, primaryColor) => {
    if (
      !svgString ||
      typeof svgString !== "string" ||
      !svgString.includes("<svg")
    )
      return null;

    let processed = svgString;
    processed = processed.replace(/width="[^"]*"/gi, 'width="100%"');
    processed = processed.replace(/height="[^"]*"/gi, 'height="100%"');
    processed = processed.replace(
      /<g transform="scale\(0\.6\)">/gi,
      '<g transform="scale(0.85) translate(35,35)">'
    );

    const styleBlock = `
      <style>
        text { fill: #F1F5F9 !important; font-weight: 700 !important; font-family: 'Inter', sans-serif !important; font-size: 14px !important; }
        path, line, polyline, polygon, rect, circle { stroke: ${primaryColor} !important; stroke-width: 2px !important; fill: none !important; }
        rect[fill="#ffffff"], rect[fill="white"], rect[fill="#fff"] { display: none !important; }
        .rasi-number { font-size: 10px !important; opacity: 0.7; fill: ${primaryColor} !important; }
      </style>
    `;
    return processed.replace(/<svg[^>]*>/, (match) => `${match}${styleBlock}`);
  };

  // --- 4. DATA FETCHING ---
  const fetchData = async (endpoint, params, token) => {
    const url = `/api/v2/astrology/${endpoint}?${params.toString()}`;
    try {
      const res = await fetch(url, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) return null;

      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await res.json();
      } else {
        return { data: await res.text() };
      }
    } catch (e) {
      return null;
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      setLoadingStep("Authenticating...");
      const token = await getAccessToken();
      const isoDateTime = `${formData.dob}T${formData.tob}:00+05:30`;
      const commonParams = new URLSearchParams({
        ayanamsa: 1,
        coordinates: `${formData.lat},${formData.lon}`,
        datetime: isoDateTime,
      });

      setLoadingStep("Calculating Positions...");
      const planetsResponse = await fetchData(
        "planet-position",
        commonParams,
        token
      );
      const planetsData = normalizeData(planetsResponse);

      setLoadingStep("Generating Charts...");
      const chartParamsLagna = new URLSearchParams(commonParams);
      chartParamsLagna.append("chart_type", "lagna");
      chartParamsLagna.append("chart_style", "north-indian");
      chartParamsLagna.append("format", "svg");

      const chartParamsNavamsa = new URLSearchParams(commonParams);
      chartParamsNavamsa.append("chart_type", "navamsa");
      chartParamsNavamsa.append("chart_style", "north-indian");
      chartParamsNavamsa.append("format", "svg");

      const dashaResponse = await fetchData(
        "dasha-periods",
        commonParams,
        token
      );
      const [lagnaSvgRes, navamsaSvgRes] = await Promise.all([
        fetchData("chart", chartParamsLagna, token),
        fetchData("chart", chartParamsNavamsa, token),
      ]);

      const predictions = planetsData.map((p) => {
        const rashi = p.rasi?.name || "Unknown";
        const isRetro = p.is_retrograde ? "Retrograde" : "Direct";
        return {
          name: p.name,
          rashiName: rashi,
          text: `is <b>${isRetro}</b> in <b>${rashi}</b> at ${p.degree?.toFixed(
            2
          )}°.`,
        };
      });

      setResults({
        lagna: stylizeChart(lagnaSvgRes?.data, "#D4A574"),
        navamsa: stylizeChart(navamsaSvgRes?.data, "#A855F7"),
        planets: planetsData,
        predictions: predictions,
        dasha: normalizeData(dashaResponse),
      });
    } catch (err) {
      setError("Generation failed. " + err.message);
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  return (
    <div className="min-h-screen text-white relative z-10 pb-20">
      <Header
        title="Kundali Generator"
        subtitle="Vedic Astrology Engine"
        actions={
          <div className="px-3 py-1 bg-[#D4A574]/10 text-[#D4A574] rounded-full text-xs font-bold border border-[#D4A574]/20 flex items-center gap-2">
            <Sparkles size={12} className="animate-pulse" />
            Prokerala API Active
          </div>
        }
      />

      <div className="p-8 max-w-[1200px] mx-auto animate-fade-in">
        <SpotlightCard className="p-6 mb-8 bg-[#1E293B]/80">
          <h3 className="text-sm font-bold text-[#D4A574] uppercase tracking-widest mb-4 flex items-center gap-2">
            <Sparkles size={16} /> Birth Details
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

          <div className="mt-6 flex flex-col md:flex-row justify-end items-center gap-4">
            <button
              onClick={() => navigate("/planetary-motion")}
              className="w-full md:w-auto px-6 py-3 bg-[#1E293B] hover:bg-[#2D3E5F] text-white font-bold rounded-xl border border-white/10 hover:border-[#D4A574]/50 shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Globe size={18} className="text-[#D4A574]" />
              See Planetary Motion
            </button>

            {loading && (
              <span className="text-xs text-[#D4A574] animate-pulse">
                {loadingStep}
              </span>
            )}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full md:w-auto px-8 py-3 bg-[#A855F7] hover:bg-[#9333EA] text-white font-bold rounded-xl shadow-lg shadow-[#A855F7]/20 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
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
            {/* DASHA SUMMARY */}
            {results.dasha && results.dasha.length > 0 && (
              <div className="p-4 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#D4A574]/20 rounded-lg text-[#D4A574]">
                    <Activity size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-white/50 uppercase font-bold">
                      Current Mahadasha
                    </p>
                    <p className="text-lg font-bold text-white">
                      {results.dasha.find((d) => new Date(d.end) > new Date())
                        ?.name || "Unknown"}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/50 uppercase font-bold">
                    Ends On
                  </p>
                  <p className="text-sm font-mono text-[#D4A574]">
                    {new Date(
                      results.dasha.find(
                        (d) => new Date(d.end) > new Date()
                      )?.end
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>
            )}

            {/* CHARTS ROW */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#1E293B]/80 backdrop-blur-md rounded-3xl p-4 shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-[#D4A574]/30 flex flex-col items-center justify-center min-h-[450px] group hover:border-[#D4A574] transition-all duration-500">
                <div className="w-full flex items-center justify-center gap-2 mb-4 text-[#D4A574] font-serif font-bold tracking-[0.2em] uppercase border-b border-[#D4A574]/20 pb-4">
                  <Compass size={16} /> Lagna Chart
                </div>
                {results.lagna ? (
                  <div
                    className="w-[90%] h-[90%] transition-transform duration-700 group-hover:scale-[1.02]"
                    dangerouslySetInnerHTML={{ __html: results.lagna }}
                  />
                ) : (
                  <div className="text-white/30 text-sm flex flex-col items-center gap-2">
                    <AlertCircle size={24} /> Chart Unavailable
                  </div>
                )}
              </div>

              <div className="bg-[#1E293B]/80 backdrop-blur-md rounded-3xl p-4 shadow-[0_0_40px_rgba(0,0,0,0.5)] border border-[#A855F7]/30 flex flex-col items-center justify-center min-h-[450px] group hover:border-[#A855F7] transition-all duration-500">
                <div className="w-full flex items-center justify-center gap-2 mb-4 text-[#A855F7] font-serif font-bold tracking-[0.2em] uppercase border-b border-[#A855F7]/20 pb-4">
                  <Hexagon size={16} /> Navamsa Chart
                </div>
                {results.navamsa ? (
                  <div
                    className="w-[90%] h-[90%] transition-transform duration-700 group-hover:scale-[1.02]"
                    dangerouslySetInnerHTML={{ __html: results.navamsa }}
                  />
                ) : (
                  <div className="text-white/30 text-sm flex flex-col items-center gap-2">
                    <AlertCircle size={24} /> Chart Unavailable
                  </div>
                )}
              </div>
            </div>

            {/* PLANETS TABLE */}
            <SpotlightCard className="p-6">
              <h3 className="text-sm font-bold text-white uppercase tracking-widest mb-4">
                Detailed Planetary Positions
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left border-collapse">
                  <thead className="bg-white/5 text-[#D4A574] uppercase text-xs">
                    <tr>
                      <th className="p-4 rounded-tl-lg">Planet</th>
                      <th className="p-4">Motion</th>
                      <th className="p-4">Rashi</th>
                      <th className="p-4 rounded-tr-lg text-right">Degree</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {results.planets.map((p, i) => (
                      <tr
                        key={i}
                        className="hover:bg-white/5 transition-colors group"
                      >
                        <td className="p-4 font-bold group-hover:text-white transition-colors text-white/80">
                          {p.name}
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
                          {p.degree?.toFixed(2)}°
                        </td>
                      </tr>
                    ))}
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
