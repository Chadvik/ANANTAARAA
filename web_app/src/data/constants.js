import { Sun, Star, Compass } from "lucide-react";

export const COLORS = {
  bg: "#2D3E5F",
  sidebar: "#1E293B",
  gold: "#D4A574",
  cyan: "#06B6D4",
  text: "#F8FAFC",
};

// The new components expect "YANTRAS", not "YANTRA_DATA"
export const YANTRAS = [
  {
    id: "samrat",
    name: "Samrat Yantra",
    subtitle: "Supreme Sun Dial",
    desc: "Precision Sun Dial measuring time to 2-second accuracy.",
    tags: ["Solar Time", "Declination"],
    img: "https://images.unsplash.com/photo-1590625856613-37d928081a2a?auto=format&fit=crop&w=600&q=80",
    icon: Sun,
    time: "20 min sim",
  },
  {
    id: "jai",
    name: "Jai Prakash",
    subtitle: "Mirror of Heavens",
    desc: "Map inverted celestial coordinates using shadow projection.",
    tags: ["Azimuth", "Altitude"],
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Jai_Prakash_Yantra_Jaipur.jpg/640px-Jai_Prakash_Yantra_Jaipur.jpg",
    icon: Star,
    time: "15 min sim",
  },
  {
    id: "nadi",
    name: "Nadi Valaya",
    subtitle: "Equinoctial Dial",
    desc: "Determine hemisphere orientation of the sun relative to equator.",
    tags: ["Equinox", "Hemisphere"],
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Nadi_Valaya_Yantra.jpg/640px-Nadi_Valaya_Yantra.jpg",
    icon: Compass,
    time: "10 min sim",
  },
];

export const DAILY_PANCHANGAM = {
  tithi: "Shukla Paksha, Ekadashi",
  sunrise: "06:12 AM",
  sunset: "06:42 PM",
  moonPhase: "Waxing Gibbous",
  nakshatra: "Rohini",
};
