import { Sun, Ruler, Gauge } from "lucide-react";

export const COLORS = {
  bg: "#2D3E5F",
  sidebar: "#1E293B",
  gold: "#D4A574",
  cyan: "#06B6D4",
  text: "#F8FAFC",
};

const SAMRAT_LAT_DEFAULT = 26.92;

// The new components expect "YANTRAS", not "YANTRA_DATA"
export const YANTRAS = [
  {
    id: "samrat",
    name: "Samrat Yantra",
    subtitle: "Supreme Sun Dial",
    desc: "The world's largest sundial, capable of measuring time with an accuracy of 2 seconds.",
    objective: "To measure local solar time with extreme precision using the shadow cast by a massive gnomon aligned with Earth's axis. The instrument enables accurate timekeeping by tracking the sun's position throughout the day.",
    tags: ["Solar Time", "Declination"],
    img: "https://media-cdn.tripadvisor.com/media/photo-s/1c/52/62/4c/jaipur-jantar-mantar.jpg",
    icon: Sun,
    time: "20 min sim",
    baseShadow: 1.45,
    baseAzimuth: 210,
    details: {
      theory: "The Samrat Yantra is an equinoctial dial. Its gnomon is parallel to the earth's axis.",
      formula:
        "GNOMON DIMENSIONS:\n" +
        "Base Length: B = H / tan(phi)\n" +
        "Hypotenuse Length: L = H / sin(phi)\n\n" +
        "Where:\n" +
        "- H = Gnomon height (74 feet = 22.555 m)\n" +
        "- phi = Latitude angle (26.9239° for Jaipur)\n\n" +
        "QUADRANT / DIAL DIMENSIONS:\n" +
        "Dial Tilt: theta = 90° - phi\n" +
        "Dial Radius: R = H / (2 × sin(phi))\n\n" +
        "HOUR LINE COORDINATES (on equatorial dial):\n" +
        "For hour angle h (in degrees from noon):\n" +
        "x = R × sin(h)\n" +
        "y = R × cos(h)\n\n" +
        "Hour lines are spaced at 15° intervals:\n" +
        "- -6h to +6h from noon (6 AM to 6 PM)\n" +
        "- Each hour = 15° of hour angle\n\n" +
        "SOLAR TIME CALCULATION:\n" +
        "Hour Angle: h = (Solar Time - 12) × 15°\n\n" +
        "Solar Altitude (for declination delta):\n" +
        "sin(alpha) = sin(phi) × sin(delta) + cos(phi) × cos(delta) × cos(h)\n\n" +
        "Solar Azimuth:\n" +
        "tan(A) = sin(h) / (cos(h) × sin(phi) - tan(delta) × cos(phi))\n\n" +
        "LOCAL TIME CONVERSION:\n" +
        "Local Standard Time = Solar Time + Time Correction\n\n" +
        "Time Correction = -EoT + Longitude Correction\n\n" +
        "Equation of Time (EoT):\n" +
        "B = (360/365) × (dayOfYear - 81)\n" +
        "EoT = 9.87×sin(2B) - 7.53×cos(B) - 1.5×sin(B) [minutes]\n\n" +
        "Longitude Correction:\n" +
        "For IST (82.5°E standard meridian):\n" +
        "Correction = (longitude - 82.5°) × 4 [minutes]\n\n" +
        "DIAL CURVATURE:\n" +
        "The quadrant follows a circular arc:\n" +
        "x² + y² = R²\n\n" +
        "This ensures uniform time spacing along the dial.",
      dimensions: "Height: 27m | Base: 44m | Slope Angle: " + SAMRAT_LAT_DEFAULT + "°",
      materials: "Marble, Red Sandstone",
      accuracy: "2 Seconds",
    },
  },
  {
    id: "shanku",
    name: "Shanku Yantra",
    subtitle: "Gnomon Instrument",
    desc: "A vertical gnomon used for measuring altitude and determining local time through shadow observation.",
    objective: "To measure the sun's altitude and determine local time using a vertical gnomon. The instrument calculates time based on the length and direction of the shadow cast by the gnomon.",
    tags: ["Altitude", "Shadow Length"],
    img: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/16/31/00/a9/shanku-yantra.jpg?w=1400&h=-1&s=1",
    icon: Ruler,
    time: "15 min sim",
    baseShadow: 1.2,
    baseAzimuth: 180,
    details: {
      theory: "A vertical gnomon that measures altitude through shadow projection.",
      formula:
        "Shadow Position Calculation:\n" +
        "x = H * cos(theta) / tan(alpha)\n" +
        "y = H * sin(theta) / tan(alpha)\n\n" +
        "Where:\n" +
        "- H = Gnomon height\n" +
        "- theta = Azimuth angle (from north)\n" +
        "- alpha = Solar altitude angle\n\n" +
        "Solar Altitude:\n" +
        "sin(alpha) = sin(phi) * sin(delta) + cos(phi) * cos(delta) * cos(h)\n\n" +
        "Where:\n" +
        "- phi = Observer's latitude\n" +
        "- delta = Solar declination\n" +
        "- h = Hour angle\n\n" +
        "Solar Azimuth:\n" +
        "tan(A) = sin(h) / (cos(h) * sin(phi) - tan(delta) * cos(phi))",
      dimensions: "Height: Variable | Base: Circular",
      materials: "Stone, Marble",
      accuracy: "1 Minute",
    },
  },
  {
    id: "nadi",
    name: "Nadi Valaya Yantra",
    subtitle: "Dual Equinoctial Dials",
    desc: "Twin hemispherical dials aligned to the north and south that enable simultaneous tracking of solar time.",
    objective: "To record accurate time across seasons using dual quadrants that follow the sun's apparent movement on both hemispheres, ensuring seamless readings around local noon.",
    tags: ["Solar Time", "Seasonal Tracking"],
    img: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/16/38/6a/7d/jantar-mantar-ujjain.jpg?w=1400&h=-1&s=1",
    icon: Gauge,
    time: "16 min sim",
    baseShadow: 1.3,
    baseAzimuth: 195,
    details: {
      theory: "Two equinoctial dials that operate as complementary hemispheres to capture solar motion throughout the year.",
      formula: "Time = Local Solar Noon ± (Shadow_Length / Gnomon_Scale)",
      dimensions: "Height: 3m | Diameter: 6m",
      materials: "Sandstone, Lime Plaster",
      accuracy: "2 Minutes",
    },
  },
  {
    id: "rama",
    name: "Rama Yantra",
    subtitle: "Cylindrical Sundial",
    desc: "A cylindrical structure with vertical and horizontal scales for measuring both altitude and azimuth of celestial objects.",
    objective: "To measure both the altitude and azimuth of celestial objects using a cylindrical structure with dual measurement scales. The instrument provides comprehensive celestial coordinate measurements.",
    tags: ["Altitude", "Azimuth"],
    img: "https://as2.ftcdn.net/v2/jpg/03/27/38/35/1000_F_327383586_XsI8fXerx42Cu0K23vSZoatiudYQ5GkT.jpg",
    icon: Gauge,
    time: "18 min sim",
    baseShadow: 1.5,
    baseAzimuth: 200,
    details: {
      theory: "Cylindrical structure with vertical and horizontal measurement scales.",
      formula: "Az = arctan(Shadow_X / Shadow_Y)\nAlt = arctan(Gnomon / Shadow_Length)",
      dimensions: "Height: Variable | Diameter: Variable",
      materials: "Stone, Masonry",
      accuracy: "2 Minutes",
    },
  },
];

export const DAILY_PANCHANGAM = {
  tithi: "Shukla Paksha, Ekadashi",
  sunrise: "06:12 AM",
  sunset: "06:42 PM",
  moonPhase: "Waxing Gibbous",
  nakshatra: "Rohini",
};