import React from "react";
import { Calculator, TrendingUp, Target } from "lucide-react";
import { ScrambleText } from "../ui/Shared";

export const YantraFindings = ({ shadowLen, azimuth, altitude, yantraName }) => {
  // Add safety checks for undefined/null values
  const safeShadowLen = shadowLen ?? 0;
  const safeAzimuth = azimuth ?? 0;
  const safeAltitude = altitude ?? 0;

  const findings = [
    {
      label: "Shadow Length",
      value: `${safeShadowLen.toFixed(2)}m`,
      icon: TrendingUp,
      color: "#06B6D4",
    },
    {
      label: "Azimuth",
      value: `${safeAzimuth.toFixed(1)}°`,
      icon: Target,
      color: "#D4A574",
    },
    {
      label: "Altitude",
      value: `${safeAltitude.toFixed(1)}°`,
      icon: Calculator,
      color: "#06B6D4",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Calculator size={16} className="text-[#D4A574]" />
        <h3 className="text-sm font-bold text-white uppercase tracking-[0.4em]">
          Findings
        </h3>
      </div>
      <div className="flex flex-wrap gap-4">
        {findings.map((finding, index) => {
          const Icon = finding.icon;
          return (
            <div
              key={index}
              className="flex-1 min-w-[160px] bg-[#111b2e] p-4 rounded-2xl border border-white/5 hover:border-[#06B6D4]/40 transition-all"
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${finding.color}22` }}
                >
                  <Icon size={16} style={{ color: finding.color }} />
                </div>
                <p className="text-[11px] text-white/50 uppercase font-bold tracking-widest">
                  {finding.label}
                </p>
              </div>
              <p
                className="text-2xl font-mono font-bold"
                style={{ color: finding.color }}
              >
                <ScrambleText text={finding.value} />
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

