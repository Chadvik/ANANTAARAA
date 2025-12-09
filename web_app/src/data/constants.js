import { Sun, Ruler, Gauge, Compass } from "lucide-react";
import { JAI_PRAKASH_DETAILS } from "./jaiPrakashDetails";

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
        "NOON SHADOW LENGTH:\n" +
        "S_noon = h × tan(φ - δ)\n\n" +
        "Where:\n" +
        "- h = Gnomon height\n" +
        "- φ = Latitude\n" +
        "- δ = Sun declination\n\n" +
        "Purpose: Marks seasonal curves (solstices/equinoxes) on platform\n\n" +
        "GNOMON HEIGHT CALIBRATION:\n" +
        "h = S_eq × tan(φ)\n" +
        "or equivalently: S_eq = h / tan(φ)\n\n" +
        "Where:\n" +
        "- S_eq = Equinox noon shadow (= platform radius typically)\n\n" +
        "Purpose: Sets gnomon height to match latitude\n" +
        "At equinox noon (δ=0°): S_eq = h / tan(φ)\n\n" +
        "SHADOW TIP POSITION:\n" +
        "x = S × sin(α_sun + 180°)\n" +
        "y = S × cos(α_sun + 180°)\n\n" +
        "Where:\n" +
        "- S = Shadow length\n" +
        "- α_sun = Solar azimuth\n\n" +
        "Purpose: Converts sun position to platform coordinates\n" +
        "Shadow always 180° opposite sun azimuth\n\n" +
        "LATITUDE FROM EQUINOX:\n" +
        "φ = arctan(S_eq / h)\n\n" +
        "Where:\n" +
        "- S_eq = Equinox noon shadow (measured)\n\n" +
        "Purpose: Verifies location latitude\n" +
        "Measure S_eq at equinox noon to confirm latitude\n\n" +
        "SEASONAL SHADOW LENGTHS:\n" +
        "Winter Solstice: S_winter = h × tan(φ + 23.44°)\n" +
        "Summer Solstice: S_summer = h × tan(φ - 23.44°)\n" +
        "Equinox: S_equinox = h / tan(φ)\n\n" +
        "SOLAR ALTITUDE:\n" +
        "sin(α) = sin(φ) × sin(δ) + cos(φ) × cos(δ) × cos(h)\n\n" +
        "Where:\n" +
        "- α = Solar altitude\n" +
        "- φ = Observer's latitude\n" +
        "- δ = Solar declination\n" +
        "- h = Hour angle\n\n" +
        "SOLAR AZIMUTH:\n" +
        "tan(A) = sin(h) / (cos(h) × sin(φ) - tan(δ) × cos(φ))",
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
      formula:
        "DUAL-FACE SHADOW CALCULATION:\n" +
        "North Face (Uttarayan - Dec > 0):\n" +
        "S_north = h × tan(φ - δ)\n\n" +
        "South Face (Dakshinayan - Dec < 0):\n" +
        "S_south = h × tan(φ - δ)\n\n" +
        "Where:\n" +
        "- h = Gnomon height\n" +
        "- φ = Latitude\n" +
        "- δ = Solar declination\n\n" +
        "SHADOW TIP POSITION:\n" +
        "x = S × sin(α_sun + 180°)\n" +
        "y = S × cos(α_sun + 180°)\n\n" +
        "Where:\n" +
        "- S = Shadow length\n" +
        "- α_sun = Solar azimuth\n\n" +
        "TIME CALCULATION:\n" +
        "Time = Local Solar Noon ± (Shadow_Length / Gnomon_Scale)\n\n" +
        "SOLAR ALTITUDE:\n" +
        "sin(α) = sin(φ) × sin(δ) + cos(φ) × cos(δ) × cos(h)\n\n" +
        "Where:\n" +
        "- α = Solar altitude\n" +
        "- φ = Observer's latitude\n" +
        "- δ = Solar declination\n" +
        "- h = Hour angle\n\n" +
        "SOLAR AZIMUTH:\n" +
        "tan(A) = sin(h) / (cos(h) × sin(φ) - tan(δ) × cos(φ))\n\n" +
        "BASE RADIUS CALCULATION:\n" +
        "R = max(S_equinox × 1.1, S_max × 1.15)\n\n" +
        "Where:\n" +
        "- S_equinox = Equinox shadow length\n" +
        "- S_max = Maximum shadow (winter solstice)\n\n" +
        "Purpose: Base must accommodate shadows on both faces",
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
      formula:
        "WALL HEIGHT AND RADIUS:\n" +
        "R = max(8, min(15, φ × 0.5))\n" +
        "H = R\n\n" +
        "Where:\n" +
        "- R = Radius of circular wall\n" +
        "- H = Wall height\n" +
        "- φ = Latitude\n\n" +
        "Purpose: Wall height equals radius for optimal shadow projection\n\n" +
        "SECTOR ANGLES:\n" +
        "Yantra A: 18° sectors (72 minutes)\n" +
        "Yantra B: 12° sectors (48 minutes)\n\n" +
        "Based on Earth's rotation: 15° per hour\n" +
        "- 18° = 72 minutes (1 hour 12 minutes)\n" +
        "- 12° = 48 minutes\n\n" +
        "SHADOW POSITION ON WALL:\n" +
        "For sun path angle θ (0-180°):\n" +
        "Altitude: α = 90° - |90° - θ|\n" +
        "Azimuth: A = 90° + θ\n\n" +
        "Where:\n" +
        "- θ = Sun path slider (0° = sunrise, 90° = noon, 180° = sunset)\n\n" +
        "RAYCASTING FOR SHADOW MARKER:\n" +
        "Origin: (-spacing/2, wallHeight, 0) for Yantra A\n" +
        "Direction: Normalized vector from sun position\n\n" +
        "SHADOW CALCULATION:\n" +
        "Shadow length on wall depends on:\n" +
        "- Wall height (H)\n" +
        "- Sun altitude (α)\n" +
        "- Pillar radius\n\n" +
        "Approximate shadow length:\n" +
        "S ≈ H / tan(α)\n\n" +
        "PILLAR DIMENSIONS:\n" +
        "Pillar radius = R × 0.13\n\n" +
        "Where:\n" +
        "- R = Main wall radius\n\n" +
        "Purpose: Pillar is approximately 13% of main radius",
      dimensions: "Height: Variable | Diameter: Variable",
      materials: "Stone, Masonry",
      accuracy: "2 Minutes",
    },
  },
  {
    id: "digamsa",
    name: "Digamsa Yantra",
    subtitle: "Azimuth Instrument",
    desc: "A circular double-wall instrument with a central pillar and sighting knob that lets observers measure the azimuth of celestial bodies using a simple string alignment method.",
    objective:
      "To determine the azimuth of a celestial body by standing in the passageway, aligning the star vertically above the central knob, and sliding a string on the outer wall until it bisects the observer’s line of sight.",
    tags: ["Azimuth", "Field Alignment"],
    img: "https://upload.wikimedia.org/wikipedia/commons/5/56/Jantar_Mantar%2C_Jaipur_-_Digamsa_Yantra.jpg",
    icon: Compass,
    time: "10 min sim",
    baseShadow: 0.9,
    baseAzimuth: 120,
    details: {
      theory:
        "The Digamsa Yantra uses concentric walls and a central knob to capture true azimuth. By aligning the observer opposite the star and sliding a cotton string on the outer wall until it bisects the star and knob, the azimuthal bearing is read directly from the graduated rim.",
      formula:
        "GEOMETRY (FIELD VALUES):\n" +
        "- Pillar height h_k ≈ 1.0 m (knob at top center)\n" +
        "- Inner wall radius r_i ≈ 2.3 m, height ≈ 1.0 m\n" +
        "- Outer wall radius r_o ≈ 3.8 m, height ≈ 2.0 m\n" +
        "- Passageway width w_p ≈ 0.6 m for sight line\n\n" +
        "OBSERVATION STEPS (OFFICIAL METHOD):\n" +
        "1) Stand in the passageway opposite the star.\n" +
        "2) Align the star vertically above the central knob (sight line).\n" +
        "3) Slide the cotton string on the outer wall until it bisects the star and knob.\n" +
        "4) Read azimuth A at the graduation where the string is anchored.\n\n" +
        "AZIMUTH MATH:\n" +
        "- Let θ_s be the string anchor angle measured from North (clockwise).\n" +
        "- Observer faces the star: θ_obs ≈ (θ_star + 180°) mod 360.\n" +
        "- When sight and string coincide, azimuth of the body is A = θ_s (string angle).\n" +
        "- Alignment quality can be checked via Δlook = |(θ_star - θ_obs - 180°)| and Δstring = |θ_s - θ_obs|.",
      dimensions: "Outer Ø: 7.6m | Inner Ø: 4.6m | Pillar: 1m | Wall: 2m",
      materials: "Red Sandstone, Marble scales, Cotton string",
      accuracy: "Arcminutes (azimuth focus)",
    },
  },
  {
    id: "chakra",
    name: "Chakra Yantra",
    subtitle: "Equatorial Brass Rings",
    desc: "Dual equatorial rings (Laghu & Vrihat) with a sighting tube to measure hour angle and declination along the celestial equator.",
    objective:
      "To read hour angle and declination of celestial bodies using intersecting brass rings aligned to the celestial equator, enabling timekeeping and coordinate measurement.",
    tags: ["Hour Angle", "Declination"],
    img: "https://upload.wikimedia.org/wikipedia/commons/6/6b/Chakra_Yantra_Jantar_Mantar.jpg",
    icon: Compass,
    time: "12 min sim",
    baseShadow: 1.0,
    baseAzimuth: 180,
    details: {
      theory:
        "The Chakra Yantra uses two graduated equatorial rings with a rotatable sighting tube. Rotating the south plate sets the hour angle, while tilting the tube reads declination. The axis is tilted to local latitude so the ring plane coincides with the celestial equator.",
      formula:
        "HOUR ANGLE (H): rotation of south plate, degrees from local meridian (15° per hour).\n" +
        "DECLINATION (δ): tube tilt read on the ring scale.\n" +
        "TIME FROM H: Solar Time ≈ 12 + H/15.\n" +
        "AXIS TILT: set to latitude φ so ring plane aligns with celestial equator.",
      dimensions: "Dual rings; tilt = latitude φ; tube spans ring diameter",
      materials: "Brass rings, stone base",
      accuracy: "Minutes (hour angle) & arcminutes (declination)",
    },
  },
  {
    id: "jai-prakash",
    name: "Jai Prakash Yantra",
    subtitle: "Hemispherical Coordinate Mapper",
    desc: "Twin marble bowls that project the celestial sphere onto the ground, letting observers read altitude and azimuth directly.",
    objective: "To measure altitude and azimuth of celestial bodies by mapping sky coordinates onto etched grid lines inside paired bowls.",
    tags: ["Altitude", "Azimuth"],
    img: "https://upload.wikimedia.org/wikipedia/commons/8/8b/Jantar_Mantar_Jaipur_Jai_Prakash_Yantra.jpg",
    icon: Compass,
    time: "14 min sim",
    baseShadow: 0.8,
    baseAzimuth: 180,
    details: {
      ...JAI_PRAKASH_DETAILS,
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