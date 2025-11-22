import { Sun, Star, Compass } from "lucide-react";

export const COLORS = {
  deepNavy: "#2D3E5F",
  midNavy: "#3D4E6F",
  gold: "#D4A574",
  copper: "#C4956F",
  white: "#FFFFFF",
  glass: "rgba(255, 255, 255, 0.08)",
  glassBorder: "rgba(212, 165, 116, 0.2)",
  cyan: "#06B6D4",
};

export const DAILY_PANCHANGAM = {
  tithi: "Shukla Paksha, Ekadashi",
  sunrise: "06:12 AM",
  sunset: "06:42 PM",
  moonPhase: "Waxing Gibbous",
  nakshatra: "Rohini",
};

export const YANTRA_DATA = [
  {
    id: "samrat",
    name: "Samrat Yantra",
    subtitle: "Supreme Sun Dial",
    desc: "The world's largest sundial, capable of measuring time with an accuracy of 2 seconds.",
    tags: ["Solar Time", "Declination"],
    img: "https://images.unsplash.com/photo-1590625856613-37d928081a2a?auto=format&fit=crop&w=600&q=80",
    icon: Sun,
    time: "20 min sim",
    baseShadow: 1.45,
    baseAzimuth: 210,
    details: {
      theory:
        "The Samrat Yantra is an equinoctial dial. Its gnomon is parallel to the earth's axis.",
      formula:
        "T = H + E + C\nWhere:\nT = Standard Time\nH = Hour Angle\nE = Equation of Time",
      dimensions: "Height: 27m | Base: 44m",
      materials: "Marble, Red Sandstone",
      accuracy: "2 Seconds",
    },
  },
  {
    id: "jai",
    name: "Jai Prakash",
    subtitle: "Mirror of Heavens",
    desc: "Inverted hemispherical bowls representing the celestial sphere for mapping star positions.",
    tags: ["Azimuth", "Altitude"],
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Jai_Prakash_Yantra_Jaipur.jpg/640px-Jai_Prakash_Yantra_Jaipur.jpg",
    icon: Star,
    time: "15 min sim",
    baseShadow: 0.8,
    baseAzimuth: 180,
    details: {
      theory:
        "Consists of two complementary hemispheres used to map coordinates.",
      formula: "x = R * cos(Alt) * sin(Az)\ny = R * cos(Alt) * cos(Az)",
      dimensions: "Diameter: 5.4m | Depth: 2.7m",
      materials: "White Marble",
      accuracy: "1 Minute of Arc",
    },
  },
  {
    id: "nadi",
    name: "Nadi Valaya",
    subtitle: "Equinoctial Dial",
    desc: "Two circular dials facing North and South to determine the sun's hemisphere orientation.",
    tags: ["Equinox", "Hemisphere"],
    img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Nadi_Valaya_Yantra.jpg/640px-Nadi_Valaya_Yantra.jpg",
    icon: Compass,
    time: "10 min sim",
    baseShadow: 2.1,
    baseAzimuth: 90,
    details: {
      theory:
        "Determines whether the sun is in the Northern or Southern hemisphere.",
      formula: "State = IF (Sun_Dec > 0) THEN North ELSE South",
      dimensions: "Diameter: 2.5m",
      materials: "Masonry",
      accuracy: "Day of Equinox",
    },
  },
];

export const COMMUNITY_POSTS = [
  {
    id: 1,
    user: "AstroRahul",
    role: "Explorer",
    content: "The shadow movement at Samrat Yantra is surreal! 🌞",
    likes: 45,
    comments: 12,
    liked: false,
  },
  {
    id: 2,
    user: "Dr_Verma",
    role: "Scientist",
    content: "Nadi Valaya simulation matches the ancient texts perfectly.",
    likes: 128,
    comments: 34,
    liked: true,
  },
];
