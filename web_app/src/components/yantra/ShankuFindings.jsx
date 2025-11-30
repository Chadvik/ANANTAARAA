import React from "react";
import { Info, Compass, Sun, CalendarCheck, MapPin } from "lucide-react";
import { analyzeShankuStatus, getDeclination } from "../../utils/shankuLogic";

export const ShankuFindings = ({ latitude, longitude, dayOfYear, shadowLength, sunAltitude }) => {
  const declination = getDeclination(dayOfYear);
  const findings = analyzeShankuStatus(latitude, declination, shadowLength, sunAltitude, dayOfYear);

  const cards = [
    {
      icon: MapPin,
      title: "Location Impact",
      accent: "#D4A574",
      body: `Lat ${latitude.toFixed(1)}° • Lon ${longitude.toFixed(1)}°`,
      note: "Latitude defines sun altitude. Longitude offsets local solar time.",
    },
    {
      icon: CalendarCheck,
      title: "Astronomical Event",
      accent: "#F59E0B",
      body: findings.dateStatus,
      note: `Day ${dayOfYear} • Declination ${declination.toFixed(1)}°`,
    },
    {
      icon: Compass,
      title: "Shadow Direction",
      accent: "#06B6D4",
      body: findings.shadowDirection,
      note: "Compare latitude vs declination to know which wall receives the shadow.",
    },
    {
      icon: Sun,
      title: "Solar Cycle",
      accent: "#F472B6",
      body: findings.ayana,
      note: "Uttarayan: Sun drifts north • Dakshinayan: Sun drifts south.",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Info className="text-[#06B6D4]" size={18} />
        <h3 className="text-sm uppercase tracking-[0.4em] text-white font-bold">
          Main Findings
        </h3>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="p-4 rounded-2xl bg-[#111b2e] border border-white/5 flex flex-col gap-2 h-full"
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${card.accent}22` }}
                >
                  <Icon size={16} style={{ color: card.accent }} />
                </div>
                <p className="text-xs text-white/60 uppercase tracking-widest">
                  {card.title}
                </p>
              </div>
              <p className="text-base font-semibold" style={{ color: card.accent }}>
                {card.body}
              </p>
              <p className="text-[11px] text-white/50 leading-relaxed flex-1">{card.note}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

