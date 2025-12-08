import React, { useState } from "react";
import { Sparkles, ChevronDown, ChevronUp } from "lucide-react";

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent";
// Read from env so keys aren't hardcoded in the bundle
const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";

const systemInstruction =
  "You are the Royal Astronomer at Jantar Mantar. Explain readings in poetic yet concise scientific language under 120 words.";

const getPrompt = (context) => {
  if (context.id === "samrat") {
    return `Context: Samrat Yantra (equatorial sundial).
Solar Time: ${context.solarTime.toFixed(2)}h
Declination: ${context.declination.toFixed(2)} rad
Shadow Length: ${context.calculations.shadowLen?.toFixed(2)} m
Azimuth: ${context.calculations.azimuth?.toFixed(2)}°

Describe what the current shadow indicates about time of day, seasonal shift, and any caution for observers.`;
  }
  if (context.id === "shanku") {
    return `Context: Shanku Yantra (gnomon).
Latitude: ${context.latitude.toFixed(2)}°
Longitude: ${context.longitude.toFixed(2)}°
Day Of Year: ${context.dayOfYear}
Local Time: ${context.timeOfDay.toFixed(2)}h
Shadow Length: ${context.calculations.shadowLen?.toFixed(2)} m

Interpret the declination track, season, and accuracy of the reading.`;
  }
  if (context.id === "rama") {
    return `Context: Rama Yantra (cylindrical altitude-azimuth).
Sun Path Parameter: ${context.sunPath.toFixed(1)}°
Estimated Altitude: ${context.calculations.altitude?.toFixed(2)}°
Azimuth: ${context.calculations.azimuth?.toFixed(2)}°

Explain how observers should read altitude/azimuth from the cylindrical walls right now.`;
  }
  return `Provide a Royal Astronomer style insight for ${context.name}.`;
};

export const RoyalAstronomerPanel = ({ context }) => {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Namaste. I am the Royal Astronomer. Request an analysis to interpret the celestial reading.",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleAnalyze = async () => {
    setIsLoading(true);
    const prompt = getPrompt(context);
    setMessages((prev) => [...prev, { role: "user", text: "Analyze current instrument reading." }]);

    try {
      const res = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
        }),
      });
      const data = await res.json();
      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "The heavens are silent. Please adjust parameters and try again.";
      setMessages((prev) => [...prev, { role: "ai", text }]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Clouds obscure the skies. I could not fetch a reading." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#111827]/80 border border-white/10 rounded-2xl p-4 shadow-2xl flex flex-col gap-4">
      <button
        className="flex items-center justify-between w-full text-left"
        onClick={() => setIsCollapsed((prev) => !prev)}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#D4A574]/10 border border-[#D4A574]/40 flex items-center justify-center">
            <Sparkles className="text-[#D4A574]" size={18} />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-[#D4A574] font-semibold">
              Royal Astronomer
            </p>
            <p className="text-sm text-white/80">AI Insight Console</p>
          </div>
        </div>
        {isCollapsed ? (
          <ChevronDown className="text-white/60" size={18} />
        ) : (
          <ChevronUp className="text-white/60" size={18} />
        )}
      </button>

      {!isCollapsed && (
        <>
          <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
            {messages.map((msg, idx) => (
              <div
                key={`${msg.role}-${idx}`}
                className={`p-3 rounded-xl text-xs leading-relaxed ${
                  msg.role === "ai"
                    ? "bg-white/5 text-white/90 border border-white/10"
                    : "bg-[#D4A574]/20 text-[#D4A574]"
                }`}
              >
                {msg.text}
              </div>
            ))}
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D4A574] to-[#F4B980] text-[#1E293B] font-bold text-xs tracking-[0.3em] uppercase disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Observing..." : "Analyze Reading"}
          </button>
        </>
      )}
    </div>
  );
};

