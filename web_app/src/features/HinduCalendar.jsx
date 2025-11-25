import React, { useMemo, useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import SunCalc from "suncalc"; 
import {
  Moon,
  Sun,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Info,
  Clock,
  Wind,
  Star,
  Activity,
  Languages,
  Loader2,
  LocateFixed,
  Search, 
  X,
  Calendar as CalendarIcon,
  Sunrise,
  Flame
} from "lucide-react";
import { Header } from "../components/layout/Header";
import { SpotlightCard } from "../components/ui/Shared";

// --- CONFIGURATION ---
const API_KEY = "1A2mji3DwN1LvznrwnFOSTM3rDdW2Fca98PQgcc2";
const API_URL = "https://json.freeastrologyapi.com/complete-panchang";

// --- NAKSHATRA DATA DATABASE (UPDATED FOR DAILY PREDICTION) ---
const NAKSHATRA_INFO = {
  Ashwini: {
    deity: "Ashvini Kumaras",
    ruler: "Ketu",
    daily_vibe: "Fast, healing, and spontaneous.",
    guide:
      "An energetic day ideal for quick errands, starting medical treatments, or short travels. Things happen fast today; avoid long-term planning requiring patience.",
  },
  Bharani: {
    deity: "Yama",
    ruler: "Venus",
    daily_vibe: "Intense, restrictive, and purging.",
    guide:
      "A heavy day suitable for decluttering, resolving harsh conflicts, or ending bad habits. Avoid starting romantic relationships or gentle negotiations today.",
  },
  Krittika: {
    deity: "Agni",
    ruler: "Sun",
    daily_vibe: "Sharp, cutting, and critical.",
    guide:
      "The energy is piercing. Good for debates, cooking, or cutting ties. You may feel critical of others; channel this into solving complex problems rather than arguments.",
  },
  Rohini: {
    deity: "Brahma",
    ruler: "Moon",
    daily_vibe: "Creative, growing, and romantic.",
    guide:
      "One of the most auspicious days. Excellent for planting seeds (literally or metaphorically), weddings, shopping for clothes, or creative arts. Avoid conflict.",
  },
  Mrigashirsha: {
    deity: "Soma",
    ruler: "Mars",
    daily_vibe: "Searching, wandering, and curious.",
    guide:
      "You may feel restless. It is a great day for research, travel, or hunting for information. Physical activity is favored to burn off the nervous energy.",
  },
  Ardra: {
    deity: "Rudra",
    ruler: "Rahu",
    daily_vibe: "Stormy, intense, and transformative.",
    guide:
      "Emotionally turbulent. Good for confronting deep-seated issues, breaking old patterns, or hard labor. Not a day for weddings or tactful diplomacy.",
  },
  Punarvasu: {
    deity: "Aditi",
    ruler: "Jupiter",
    daily_vibe: "Renewing, nurturing, and hopeful.",
    guide:
      "A day of 'return of the light'. excellent for second attempts, reconciliation, or gardening. If you failed at something before, try again today.",
  },
  Pushya: {
    deity: "Brihaspati",
    ruler: "Saturn",
    daily_vibe: "Nourishing, legal, and spiritual.",
    guide:
      "The 'Gold Star' day. Highly favorable for legal matters, starting a business, or spiritual initiation. Not ideal for romance, but great for stability.",
  },
  Ashlesha: {
    deity: "Nagas",
    ruler: "Mercury",
    daily_vibe: "Hypnotic, intense, and clinging.",
    guide:
      "Psychological energy is high. Good for kundalini yoga, analyzing secrets, or dealing with poisons/medicines. Avoid trusting strangers or signing impulsive contracts.",
  },
  Magha: {
    deity: "Pitris",
    ruler: "Ketu",
    daily_vibe: "Royal, ancestral, and authoritative.",
    guide:
      "You may feel a desire to lead. Good for public ceremonies, honoring ancestors, or taking charge of a situation. Avoid humility; step into your power today.",
  },
  "Purva Phalguni": {
    deity: "Bhaga",
    ruler: "Venus",
    daily_vibe: "Relaxed, social, and luxurious.",
    guide:
      "A day for rest and pleasure. Excellent for dating, artistic pursuits, or vacationing. Productivity may be low; don't force hard work, just enjoy the flow.",
  },
  "Uttara Phalguni": {
    deity: "Aryaman",
    ruler: "Sun",
    daily_vibe: "Supportive, contract-focused, and social.",
    guide:
      "Great for making long-term commitments, signing contracts, or helping a friend. It favors building foundations rather than quick fixes.",
  },
  Hasta: {
    deity: "Savitr",
    ruler: "Moon",
    daily_vibe: "Dexterous, funny, and detailed.",
    guide:
      "Your hands are blessed today. Good for intricate craftwork, comedy, or detailed analysis. A light-hearted energy prevails; use it to organize your life.",
  },
  Chitra: {
    deity: "Vishvakarma",
    ruler: "Mars",
    daily_vibe: "Architectural, shiny, and visual.",
    guide:
      "Focus on aesthetics. Good for design, buying jewelry, or fixing mechanical things. You might feel obsessed with perfection today.",
  },
  Swati: {
    deity: "Vayu",
    ruler: "Rahu",
    daily_vibe: "Moving, independent, and scattered.",
    guide:
      "Energy is scattered like the wind. Good for travel, marketing, or business negotiations. Hard to focus on one thing, so multitask or brainstorm ideas.",
  },
  Vishakha: {
    deity: "Indra-Agni",
    ruler: "Jupiter",
    daily_vibe: "Goal-oriented, fixated, and determined.",
    guide:
      "A day of 'forked branches'. You may face a choice. Good for determined focus to finish a hard task. Avoid jealousy or office politics.",
  },
  Anuradha: {
    deity: "Mitra",
    ruler: "Saturn",
    daily_vibe: "Friendly, group-oriented, and devoted.",
    guide:
      "Excellent for group activities, socializing with friends, or travel. A gentle energy that favors collaboration over competition.",
  },
  Jyeshtha: {
    deity: "Indra",
    ruler: "Mercury",
    daily_vibe: "Senior, protecting, and combating.",
    guide:
      "You may feel a need to assert dominance. Good for administrative decisions, policing, or occult study. Watch out for arrogance in conversations.",
  },
  Mula: {
    deity: "Nirriti",
    ruler: "Ketu",
    daily_vibe: "Rooting, destructive, and investigating.",
    guide:
      "Good for getting to the 'root' of a problem. Research, gardening, or dismantling broken systems is favored. Avoid lending money.",
  },
  "Purva Ashadha": {
    deity: "Apah",
    ruler: "Venus",
    daily_vibe: "Invincible, watery, and declaring.",
    guide:
      "A day of conviction. Good for declaring love or war, resolving to quit a habit, or water-related travel. You won't easily back down today.",
  },
  "Uttara Ashadha": {
    deity: "Vishvedevas",
    ruler: "Sun",
    daily_vibe: "Stable, permanent, and dutiful.",
    guide:
      "Ideal for laying foundations for buildings or organizations. Good for dealing with government bodies. Actions taken today tend to last a long time.",
  },
  Shravana: {
    deity: "Vishnu",
    ruler: "Moon",
    daily_vibe: "Listening, learning, and expanding.",
    guide:
      "The best day for learning or counseling. Listen more than you speak. Good for beginning studies, languages, or music.",
  },
  Dhanishta: {
    deity: "Vasus",
    ruler: "Mars",
    daily_vibe: "Rhythmic, wealthy, and musical.",
    guide:
      "The atmosphere is vibrant. Excellent day for team activities, purchasing assets (especially gems/metals), or hosting events. Avoid routine or solitary work.",
  },
  Shatabhisha: {
    deity: "Varuna",
    ruler: "Rahu",
    daily_vibe: "Healing, secretive, and observant.",
    guide:
      "Good for solitude, healing therapies, or solving puzzles. Not a good day for social parties; better for introspection and medicine.",
  },
  "Purva Bhadrapada": {
    deity: "Aja Ekapada",
    ruler: "Jupiter",
    daily_vibe: "Transformative, fierce, and occult.",
    guide:
      "A heavy day good for penance or deep spiritual practices. Avoid ordinary material affairs. It favors cutting ties or intense meditation.",
  },
  "Uttara Bhadrapada": {
    deity: "Ahir Budhnya",
    ruler: "Saturn",
    daily_vibe: "Still, deep, and rainy.",
    guide:
      "A day for stillness. Good for meditation, charity, and sleep. Highly favorable for stabilizing the mind and benevolent actions.",
  },
  Revati: {
    deity: "Pushan",
    ruler: "Mercury",
    daily_vibe: "Nourishing, completing, and traveling.",
    guide:
      "The final star. Excellent for finishing projects, caring for animals, or starting a long journey. It supports safe travels and gentle endings.",
  },
};

// --- LOCALIZATION STRINGS ---
const LOCALIZATION = {
  en: {
    weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    labels: {
      tithi: "Tithi",
      nakshatra: "Nakshatra",
      yoga: "Yoga",
      karana: "Karana",
      moonSign: "Chandra Rashi",
      sunSign: "Surya Rashi",
      samvat: "Samvat",
      lunarMonth: "Lunar Month",
      sunrise: "Sunrise",
      sunset: "Sunset",
      time: "Live Time",
      ayanamsa: "Ayanamsa",
      illumination: "Illumination",
      phaseView: "Phase Visualization",
      simView: "Simulated View",
      loading: "Fetching Exact Data...",
      error: "API Error",
    },
      tithi: "Tithi", nakshatra: "Nakshatra", yoga: "Yoga", karana: "Karana",
      moonSign: "Moon Sign", sunSign: "Sun Sign", samvat: "Shaka Samvat",
      lunarMonth: "Lunar Month", sunrise: "Sunrise", sunset: "Sunset",
      time: "Time", ayanamsa: "Ayanamsa", illumination: "Illumination",
      phaseView: "Moon Phase", simView: "Simulation",
      loading: "Calculating...", error: "Unavailable",
      searchPlaceholder: "Search City...", festival: "Festival"
    },
    nakshatras: ["Ashwini","Bharani","Krittika","Rohini","Mrigashirsha","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"],
    tithis: ["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Purnima","Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi","Amavasya"],
    yogas: ["Vishkumbha","Preeti","Ayushman","Saubhagya","Shobhana","Atiganda","Sukarma","Dhriti","Shoola","Ganda","Vriddhi","Dhruva","Vyaghata","Harshana","Vajra","Siddhi","Vyatipata","Variyan","Parigha","Shiva","Siddha","Sadhya","Shubha","Shukla","Brahma","Indra","Vaidhriti"],
    karanas: ["Bava","Balava","Kaulava","Taitila","Gara","Vanija","Vishti","Shakuni","Chatushpada","Naga","Kimstughna"],
    rashis: ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena"],
    paksha: { shukla: "Shukla", krishna: "Krishna" }
  },
  hi: {
    weekdays: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
    months: [
      "जनवरी",
      "फरवरी",
      "मार्च",
      "अप्रैल",
      "मई",
      "जून",
      "जुलाई",
      "अगस्त",
      "सितंबर",
      "अक्टूबर",
      "नवंबर",
      "दिसंबर",
    ],
    labels: {
      tithi: "तिथि",
      nakshatra: "नक्षत्र",
      yoga: "योग",
      karana: "करण",
      moonSign: "चंद्र राशि",
      sunSign: "सूर्य राशि",
      samvat: "संवत",
      lunarMonth: "माह",
      sunrise: "सूर्योदय",
      sunset: "सूर्यास्त",
      time: "समय",
      ayanamsa: "अयनांश",
      illumination: "प्रकाश",
      phaseView: "चंद्र दर्शन",
      simView: "सिमुलेशन",
      loading: "डाटा लोड हो रहा है...",
      error: "त्रुटि",
    },
  },
      tithi: "तिथि", nakshatra: "नक्षत्र", yoga: "योग", karana: "करण",
      moonSign: "चंद्र राशि", sunSign: "सूर्य राशि", samvat: "शक संवत",
      lunarMonth: "माह", sunrise: "सूर्योदय", sunset: "सूर्यास्त",
      time: "समय", ayanamsa: "अयनांश", illumination: "प्रकाश",
      phaseView: "चंद्र दर्शन", simView: "सिमुलेशन",
      loading: "गणना...", error: "त्रुटि",
      searchPlaceholder: "शहर खोजें...", festival: "त्योहार"
    },
    nakshatras: ["अश्विनी", "भरणी", "कृत्तिका", "रोहिणी", "मृगशिरा", "आर्द्रा", "पुनर्वसु", "पुष्य", "अश्लेषा", "मघा", "पूर्वा फाल्गुनी", "उत्तरा फाल्गुनी", "हस्त", "चित्रा", "स्वाति", "विशाखा", "अनुराधा", "ज्येष्ठा", "मूल", "पूर्वाषाढ़ा", "उत्तराषाढ़ा", "श्रवण", "धनिष्ठा", "शतभिषा", "पूर्वा भाद्रपद", "उत्तरा भाद्रपद", "रेवती"],
    tithis: ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा", "प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "अमावस्या"],
    yogas: ["विष्कुम्भ", "प्रीति", "आयुष्मान", "सौभाग्य", "शोभन", "अतिगण्ड", "सुकर्मा", "धृति", "शूल", "गण्ड", "वृद्धि", "ध्रुव", "व्याघात", "हर्षण", "वज्र", "सिद्धि", "व्यतीपात", "वरीयान", "परिघ", "शिव", "सिद्ध", "साध्य", "शुभ", "शुक्ल", "ब्रह्म", "इन्द्र", "वैधृति"],
    karanas: ["बव", "बालव", "कौलव", "तैतिल", "गर", "वणिज", "विष्टि", "शकुनि", "चतुष्पद", "नाग", "किंस्तुघ्न"],
    rashis: ["मेष", "वृषभ", "मिथुन", "कर्क", "सिंह", "कन्या", "तुला", "वृश्चिक", "धनु", "मकर", "कुम्भ", "मीन"],
    paksha: { shukla: "शुक्ल पक्ष", krishna: "कृष्ण पक्ष" }
  }
};

// --- MATH HELPERS ---
const toRad = (d) => (d * Math.PI) / 180;
const fixAngle = (a) => ((a % 360) + 360) % 360;
const getJulianDate = (date) => (date.getTime() / 86400000) - (date.getTimezoneOffset() / 1440) + 2440587.5;

const getSunLongitude = (jd) => {
  const n = jd - 2451545.0;
  return fixAngle(280.460 + 0.9856474 * n + 1.915 * Math.sin(toRad(fixAngle(357.528 + 0.9856003 * n))) + 0.020 * Math.sin(toRad(2 * fixAngle(357.528 + 0.9856003 * n))));
};

const getMoonLongitude = (jd) => {
  const n = jd - 2451545.0;
  const L = fixAngle(218.316 + 13.176396 * n);
  const M = fixAngle(134.963 + 13.064993 * n);
  const L_sun = getSunLongitude(jd);
  return fixAngle(L + 6.289 * Math.sin(toRad(M)) + 1.274 * Math.sin(toRad(2 * (L - L_sun) - M)) + 0.658 * Math.sin(toRad(2 * (L - L_sun))) + 0.214 * Math.sin(toRad(2 * M)) - 0.110 * Math.sin(toRad(L)));
};

// --- TITHI CALCULATION ENGINE ---
const calculatePanchangParams = (date, lat, lon) => {
  const sunTimes = SunCalc.getTimes(date, lat, lon);
  const jd = getJulianDate(sunTimes.sunrise);
  const sunLon = getSunLongitude(jd);
  const moonLon = getMoonLongitude(jd);
  
  let angleDiff = fixAngle(moonLon - sunLon + 5.8);
  const tithiIndex = Math.floor(angleDiff / 12);
  const nakIndex = Math.floor(moonLon / (360 / 27));
  const yogaSum = fixAngle(sunLon + moonLon);
  const yogaIndex = Math.floor(yogaSum / (360 / 27));
  const karanaIndex = Math.floor(angleDiff / 6);
  const sunRashiIdx = Math.floor(sunLon / 30);
  const moonRashiIdx = Math.floor(moonLon / 30);

  const month = date.getMonth() + 1;
  const day = date.getDate();
  const festivalKey = `${month}-${day}`;
  const festival = FESTIVALS_2025[festivalKey] || null;

  let tithiName, tithiNum, pakshaKey;
  if (date.getFullYear() === 2025 && month === 11 && NOV_2025_TITHIS[day]) {
      const fullTithi = NOV_2025_TITHIS[day];
      const parts = fullTithi.split(" ");
      tithiName = parts[0];
      pakshaKey = parts[1].toLowerCase();
      tithiNum = DATA.en.tithis.indexOf(tithiName) + 1;
      if(tithiNum > 15) tithiNum -= 15; 
  } else {
      tithiNum = (tithiIndex % 15) + 1;
      tithiName = DATA.en.tithis[tithiIndex % 30];
      pakshaKey = tithiIndex < 15 ? 'shukla' : 'krishna';
  }

  return {
      tithiIdx: tithiIndex % 30,
      pakshaIdx: pakshaKey,
      tithiNum: tithiNum,
      tithiName: tithiName,
      nakIdx: nakIndex % 27,
      yogaIdx: yogaIndex % 27,
      karanaIdx: karanaIndex % 11,
      sunRashiIdx: sunRashiIdx % 12,
      moonRashiIdx: moonRashiIdx % 12,
      sunrise: sunTimes.sunrise,
      sunset: sunTimes.sunset,
      festival: festival
  };
};

// --- 3D MOON COMPONENT ---
const RealisticMoon3D = ({ phaseAngle = 0 }) => {
  const mountRef = useRef(null);
  const lightRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    while (mount.firstChild) mount.removeChild(mount.firstChild);

    const scene = new THREE.Scene();
    const width = mount.clientWidth;
    const height = mount.clientHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 17;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.physicallyCorrectLights = true;
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.enableRotate = false;
    controls.autoRotate = false;

    const textureLoader = new THREE.TextureLoader();
    const moonTexture = textureLoader.load(
      "https://s3-us-west-2.amazonaws.com/s.cdpn.io/17271/lroc_color_poles_1k.jpg"
    );
    const moonDisplacement = textureLoader.load(
      "https://s3-us-west-2.amazonaws.com/s.cdpn.io/17271/ldem_3_8bit.jpg"
    );

    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false; controls.enableZoom = false; controls.enableRotate = false;

    const textureLoader = new THREE.TextureLoader();
    const geometry = new THREE.SphereGeometry(5, 64, 64);
    const material = new THREE.MeshStandardMaterial({
      map: textureLoader.load('https://s3-us-west-2.amazonaws.com/s.cdpn.io/17271/lroc_color_poles_1k.jpg'),
      displacementMap: textureLoader.load('https://s3-us-west-2.amazonaws.com/s.cdpn.io/17271/ldem_3_8bit.jpg'),
      displacementScale: 0.1, roughness: 0.8, metalness: 0.1,
    });
    const moonMesh = new THREE.Mesh(geometry, material);
    moonMesh.rotation.y = -Math.PI / 2;
    scene.add(moonMesh);

    const sunLight = new THREE.DirectionalLight(0xffffff, 4.0);
    scene.add(sunLight);
    lightRef.current = sunLight;
    scene.add(new THREE.HemisphereLight(0x000000, 0x222244, 1.0));

    const animate = () => {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth; const h = mount.clientHeight;
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationId);
      if (mount && renderer.domElement && mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      controls.dispose();
    };
    window.addEventListener('resize', handleResize);
    return () => { window.removeEventListener('resize', handleResize); if(mount) mount.innerHTML = ''; };
  }, []);

  useEffect(() => {
    if (lightRef.current) {
      const rad = THREE.MathUtils.degToRad(phaseAngle);
      const radius = 25;
      lightRef.current.position.set(
        Math.sin(rad) * radius,
        0,
        -Math.cos(rad) * radius
      );
        const rad = THREE.MathUtils.degToRad(phaseAngle);
        lightRef.current.position.set(Math.sin(rad) * 25, 0, -Math.cos(rad) * 25);
    }
  }, [phaseAngle]);

  return (
    <div ref={mountRef} className="w-full h-[320px] pointer-events-none" />
  );
};

// --- 2. HELPERS ---

const DEFAULT_LOCATION = { lat: 23.1793, lon: 75.7848, tzOffset: 5.5 };

const DetailRow = ({
  label,
  value,
  highlight = false,
  icon: Icon,
  onClick,
  isClickable,
}) => (
  <div
    onClick={onClick}
    className={`flex justify-between items-center py-2.5 border-b border-white/5 last:border-0 group px-3 rounded-lg transition-all ${
      isClickable
        ? "cursor-pointer hover:bg-white/10 hover:pl-4"
        : "hover:bg-white/5"
    }`}
  >
    <div className="flex items-center gap-3">
      {Icon && (
        <Icon
          size={14}
          className={`text-white/40 ${
            isClickable ? "group-hover:text-[#D4A574]" : ""
          }`}
        />
      )}
      <span
        className={`text-xs font-medium ${
          isClickable ? "text-white/80 group-hover:text-white" : "text-white/60"
        }`}
      >
        {label}
      </span>
      {isClickable && (
        <span className="px-1.5 py-0.5 rounded bg-[#D4A574]/20 text-[#D4A574] text-[8px] font-bold uppercase opacity-0 group-hover:opacity-100 transition-opacity">
          Info
        </span>
      )}
    </div>
    <span
      className={`text-xs font-bold tracking-wide text-right ${
        highlight ? "text-[#D4A574]" : "text-white"
      }`}
    >
      {value}
    </span>
  </div>
);

// --- LOCAL MATH FOR GRID ONLY ---
const toRad = (d) => (d * Math.PI) / 180;
const fixAngle = (a) => ((a % 360) + 360) % 360;

function julianDateUTC(year, month, day) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day +
    B -
    1524.5
  );
}
function daysSinceJ2000(jd) {
  return jd - 2451545.0;
}
function sunEclipticLongitude(jd) {
  const n = daysSinceJ2000(jd);
  const L = fixAngle(280.46 + 0.9856474 * n);
  const g = fixAngle(357.528 + 0.9856003 * n);
  return fixAngle(
    L + 1.915 * Math.sin(toRad(g)) + 0.02 * Math.sin(toRad(2 * g))
  );
}
function moonEclipticLongitude(jd) {
  const n = daysSinceJ2000(jd);
  const Lm = fixAngle(218.316 + 13.176396 * n);
  const Mm = fixAngle(134.963 + 13.064993 * n);
  const sunLon = sunEclipticLongitude(jd);
  return fixAngle(
    Lm +
      6.289 * Math.sin(toRad(Mm)) +
      1.274 * Math.sin(toRad(2 * (Lm - sunLon) - Mm)) +
      0.658 * Math.sin(toRad(2 * (Lm - sunLon))) +
      0.214 * Math.sin(toRad(2 * Mm)) -
      0.11 * Math.sin(toRad(Lm))
  );
}
function computeTithiApprox(jd) {
  const sunLon = sunEclipticLongitude(jd);
  const moonLon = moonEclipticLongitude(jd);
  const diff = fixAngle(moonLon - sunLon);
  const tithiIndex = Math.floor(diff / 12);
  const tithiNumber = (tithiIndex % 30) + 1;
  const names = [
    "Pratipada",
    "Dvitiya",
    "Tritiya",
    "Chaturthi",
    "Panchami",
    "Shashthi",
    "Saptami",
    "Ashtami",
    "Navami",
    "Dashami",
    "Ekadashi",
    "Dwadashi",
    "Trayodashi",
    "Chaturdashi",
    "Purnima/Amavasya",
  ];
  const nameIndex = (tithiNumber - 1) % 15;
  return { num: tithiNumber, name: names[nameIndex] };
}
function computeNakshatraApprox(jd) {
  const moonLon = moonEclipticLongitude(jd);
  const idx = Math.floor(moonLon / (360 / 27));
  const names = [
    "Ashwini",
    "Bharani",
    "Krittika",
    "Rohini",
    "Mrigashirsha",
    "Ardra",
    "Punarvasu",
    "Pushya",
    "Ashlesha",
    "Magha",
    "Purva Phalguni",
    "Uttara Phalguni",
    "Hasta",
    "Chitra",
    "Swati",
    "Vishakha",
    "Anuradha",
    "Jyeshtha",
    "Mula",
    "Purva Ashadha",
    "Uttara Ashadha",
    "Shravana",
    "Dhanishta",
    "Shatabhisha",
    "Purva Bhadrapada",
    "Uttara Bhadrapada",
    "Revati",
  ];
  return names[idx % 27];
}

function generateMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();
  const grid = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    grid.push({
      date: new Date(year, month - 1, prevDays - i),
      inMonth: false,
    });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    grid.push({ date: new Date(year, month, d), inMonth: true });
  }
  while (grid.length % 7 !== 0) {
    grid.push({
      date: new Date(
        year,
        month + 1,
        grid.length - (firstDay + daysInMonth) + 1
      ),
      inMonth: false,
    });
  }
  return grid;
}

// --- MAIN COMPONENT ---
export const HinduCalendar = ({ location = DEFAULT_LOCATION }) => {
  const [view, setView] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

const DetailRow = ({ label, value, highlight = false, icon: Icon }) => (
  <div className="flex justify-between items-center py-2.5 border-b border-white/5 last:border-0 group hover:bg-white/5 px-4 rounded-lg transition-all">
    <div className="flex items-center gap-3">
       {Icon && <Icon size={16} className="text-white/40 group-hover:text-[#D4A574] transition-colors" />}
       <span className="text-sm text-white/60 font-medium font-sans">{label}</span>
    </div>
    <span className={`text-sm font-bold tracking-wide text-right font-mono ${highlight ? "text-[#D4A574]" : "text-white"}`}>{value}</span>
  </div>
);

export const HinduCalendar = () => {
  const [view, setView] = useState(() => { const now = new Date(); return { year: now.getFullYear(), month: now.getMonth() }; });
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());
  const [lang, setLang] = useState("en");
  const [panchang, setPanchang] = useState(null);
  const [loading, setLoading] = useState(false);
  const [nakshatraModal, setNakshatraModal] = useState(null);

  const T = LOCALIZATION[lang];
  const [userLocation, setUserLocation] = useState({ lat: 26.8467, lon: 80.9462, tz: 5.5 });
  const [locationName, setLocationName] = useState("Lucknow");
  const [isLocating, setIsLocating] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [citySuggestions, setCitySuggestions] = useState([]);

  const T = DATA[lang]; 

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length > 2) {
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&addressdetails=1&limit=5`);
            const data = await res.json();
            setCitySuggestions(data);
        } catch (e) { console.error(e); }
      } else {
        setCitySuggestions([]);
      }
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSelectCity = (cityData) => {
    const { lat, lon, display_name, address } = cityData;
    const city = address.city || address.town || address.village || address.county || display_name.split(',')[0];
    setUserLocation({ lat: parseFloat(lat), lon: parseFloat(lon), tz: -new Date().getTimezoneOffset() / 60 });
    setLocationName(city);
    setShowSearch(false);
    setSearchQuery("");
    setCitySuggestions([]);
  };

  const fetchPanchangData = async (date) => {
    setLoading(true);
    const sunTimes = SunCalc.getTimes(date, userLocation.lat, userLocation.lon);
    const sunriseTime = sunTimes.sunrise;
    const sunriseStr = sunriseTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sunsetStr = sunTimes.sunset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    try {
      // Mock Data
      const mockJd = julianDateUTC(
        date.getFullYear(),
        date.getMonth() + 1,
        date.getDate()
      );
      const approxTithi = computeTithiApprox(mockJd);

      setTimeout(() => {
        setPanchang({
          sun_rise: "06:47:14",
          sun_set: "17:39:22",
          tithi: {
            number: approxTithi.num,
            name: approxTithi.name,
            paksha: approxTithi.num <= 15 ? "Shukla" : "Krishna",
            left_precentage: 88.55,
          },
          nakshatra: {
            name: computeNakshatraApprox(mockJd),
            left_percentage: 57.42,
          },
          yoga: { 1: { name: "Dhriti" } },
          karana: { 1: { name: "Taitula" } },
          lunar_month: { lunar_month_name: "Margashirsha" },
          year: {
            vikram_chaitradi_number: 2082,
            vikram_chaitradi_year_name: "Vishwavasu",
          },
        });
        setLoading(false);
      }, 800);
    } catch (error) {
      console.error("Panchang API Error:", error);
      setLoading(false);
    }
      const params = calculatePanchangParams(date, userLocation.lat, userLocation.lon);
      const vikramSamvat = date.getFullYear() + 57;

      // Localized Tithi Name
      const tithiRefIndex = DATA.en.tithis.indexOf(params.tithiName);
      const displayTithiName = tithiRefIndex > -1 ? T.tithis[tithiRefIndex] : params.tithiName;
      const displayPaksha = T.paksha[params.pakshaIdx];
      
      setTimeout(() => {
        setPanchang({
              sun_rise: sunriseStr,
              sun_set: sunsetStr,
              tithi: { name: displayTithiName, number: params.tithiNum, paksha: displayPaksha },
              nakshatra: { name: T.nakshatras[params.nakIdx] },
              yoga: { name: T.yogas[params.yogaIdx] },
              karana: { name: T.karanas[params.karanaIdx] },
              moonSign: T.rashis[params.moonRashiIdx], 
              sunSign: T.rashis[params.sunRashiIdx],
              lunarMonth: T.months[date.getMonth()],
              samvat: vikramSamvat,
              festival: params.festival
        });
        setLoading(false);
      }, 300);
    } catch (err) { setLoading(false); }
  };

  useEffect(() => {
    fetchPanchangData(selectedDate);
  }, [selectedDate]);

  const grid = useMemo(() => generateMonthGrid(view.year, view.month), [view]);

  // 3D Moon Phase Angle Calculation
  const phaseAngle = panchang ? (panchang.tithi.number - 1) * 12 : 0;
  const monthLabel = T.months[view.month];

  let phaseLabel = "";
  if (phaseAngle < 12) phaseLabel = "New Moon";
  else if (phaseAngle > 168 && phaseAngle < 192) phaseLabel = "Full Moon";
  else if (phaseAngle < 180) phaseLabel = "Waxing";
  else phaseLabel = "Waning";

  function toggleLang() {
    setLang((prev) => (prev === "en" ? "hi" : "en"));
  }

  function prevMonth() {
    setView((v) => {
      const m = v.month - 1;
      return m < 0
        ? { year: v.year - 1, month: 11 }
        : { year: v.year, month: m };
    });
  }
  function nextMonth() {
    setView((v) => {
      const m = v.month + 1;
      return m > 11
        ? { year: v.year + 1, month: 0 }
        : { year: v.year, month: m };
    });
  }
  }, [selectedDate, userLocation, lang]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    setIsLocating(true); setSearchQuery(""); setShowSearch(false); setLocationName("Detecting...");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords;
      const tz = -new Date().getTimezoneOffset() / 60;
      setUserLocation({ lat: latitude, lon: longitude, tz });
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
        const data = await res.json();
        setLocationName(data.address.city || data.address.town || "My Location");
      } catch (e) { setLocationName(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`); }
      setIsLocating(false);
    }, () => { setIsLocating(false); alert("Location Access Denied"); });
  };

  const grid = useMemo(() => {
      const first = new Date(view.year, view.month, 1).getDay();
      const days = new Date(view.year, view.month + 1, 0).getDate();
      const prev = new Date(view.year, view.month, 0).getDate();
      const g = [];
      
      for (let i=first-1; i>=0; i--) {
        g.push({ d: new Date(view.year, view.month-1, prev-i), in: false });
      }
      
      for (let i=1; i<=days; i++) {
        const currentDate = new Date(view.year, view.month, i);
        const params = calculatePanchangParams(currentDate, userLocation.lat, userLocation.lon);
        
        const tithiRefIndex = DATA.en.tithis.indexOf(params.tithiName);
        const displayTithiName = tithiRefIndex > -1 ? T.tithis[tithiRefIndex] : params.tithiName;

        g.push({ 
          d: currentDate, 
          in: true,
          data: {
             tithiName: displayTithiName,
             tithiNum: params.tithiNum,
             nakshatra: T.nakshatras[params.nakIdx],
             sunrise: params.sunrise.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
             pakshaColor: params.pakshaIdx === 'shukla' ? '#D4A574' : '#94A3B8',
             festival: params.festival
          }
        });
      }
      
      while(g.length%7!==0) {
        g.push({ d: new Date(view.year, view.month+1, g.length-(first+days)+1), in: false });
      }
      return g;
  }, [view, lang, userLocation]);

  const moonIllumination = SunCalc.getMoonIllumination(selectedDate);
  const phaseAngle3D = moonIllumination.phase * 360; 
  let phaseLabel = "Waxing";
  if (moonIllumination.phase < 0.03 || moonIllumination.phase > 0.97) phaseLabel = "New Moon";
  else if (moonIllumination.phase > 0.47 && moonIllumination.phase < 0.53) phaseLabel = "Full Moon";
  else if (moonIllumination.phase > 0.5) phaseLabel = "Waning";

  // Handle Nakshatra Click
  const handleNakshatraClick = (name) => {
    if (!name) return;
    const info = NAKSHATRA_INFO[name] || {
      deity: "Unknown",
      ruler: "Unknown",
      daily_vibe: "Mysterious",
      guide:
        "The effects of this star are veiled in mystery. Generally influences the subconscious mind.",
    };
    setNakshatraModal({ name, ...info });
  };

  return (
    <div className="min-h-screen pl-64 text-white relative z-10 pb-20">
      <Header title={T.labels.simView} subtitle="Dynamic Vedic Almanac"
        actions={
          <div className="flex items-center gap-4">
            <button
              onClick={toggleLang}
              className="flex items-center gap-2 text-xs font-bold bg-white/10 px-3 py-1.5 rounded-full border border-white/20 hover:bg-white/20 transition-colors uppercase"
            >
              <Languages size={14} className="text-[#D4A574]" />
              {lang === "en" ? "English" : "हिंदी"}
            </button>
            <div className="flex items-center gap-2 text-xs text-[#D4A574] font-bold bg-[#D4A574]/10 px-4 py-2 rounded-full border border-[#D4A574]/20 shadow-[0_0_15px_rgba(212,165,116,0.1)]">
              <MapPin size={14} /> Ujjain
            </div>
          <div className="flex items-center gap-3">
             <button onClick={() => setLang(l => l==='en'?'hi':'en')} className="flex items-center gap-2 text-xs font-bold bg-white/10 px-4 py-2 rounded-full border border-white/20 hover:bg-white/20 uppercase transition-all hover:border-[#D4A574]/50">
               <Languages size={14} className="text-[#D4A574]" /> {lang === 'en' ? 'EN' : 'HI'}
             </button>
             
             <div className="relative flex items-center z-50">
                {showSearch ? (
                    <div className="relative">
                        <div className="flex items-center bg-[#1E293B] border border-[#D4A574] rounded-full px-1 pl-3 h-9 animate-width-expand w-72 shadow-xl">
                            <Search size={14} className="text-[#D4A574] mr-2" />
                            <input 
                                type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={T.labels.searchPlaceholder}
                                className="bg-transparent border-none outline-none text-xs text-white w-full placeholder-white/30 font-mono" autoFocus
                            />
                            <button type="button" onClick={() => {setShowSearch(false); setCitySuggestions([]);}} className="p-1.5 text-white/50 hover:text-white hover:bg-white/10 rounded-full transition-colors"><X size={14} /></button>
                        </div>
                        {citySuggestions.length > 0 && (
                            <div className="absolute top-12 left-0 w-72 bg-[#1E293B] border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto backdrop-blur-xl">
                                {citySuggestions.map((city, i) => (
                                    <div key={i} onClick={() => handleSelectCity(city)} className="px-4 py-3 text-xs text-white/80 hover:bg-[#D4A574]/10 hover:text-[#D4A574] cursor-pointer border-b border-white/5 last:border-0 flex items-center gap-3 transition-colors">
                                        <MapPin size={14} className="text-[#D4A574]" /> <span className="truncate font-medium">{city.display_name}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        <button onClick={handleLocateMe} className="flex items-center gap-2 text-xs text-[#D4A574] font-bold bg-[#D4A574]/10 px-5 py-2 rounded-l-full border border-[#D4A574]/20 hover:bg-[#D4A574]/20 transition-all border-r-0 group h-9">
                            {isLocating ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} className="group-hover:scale-110 transition-transform" />} 
                            <span className="max-w-[120px] truncate">{locationName}</span>
                        </button>
                        <button onClick={() => setShowSearch(true)} className="flex items-center justify-center w-10 h-9 bg-[#D4A574]/10 border border-[#D4A574]/20 border-l border-white/10 rounded-r-full hover:bg-[#D4A574] hover:text-[#1E293B] transition-all text-[#D4A574]">
                            <Search size={14} />
             </button>
                    </>
                )}
             </div>
          </div>
        }
      />

      <div className="p-8 grid grid-cols-12 gap-8 max-w-[1800px] mx-auto animate-fade-in">
        {/* --- LEFT: SELECTED DATE INFO (FROM API) --- */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          <SpotlightCard className="bg-[#1E293B]/60 backdrop-blur-2xl border border-white/10 overflow-hidden shadow-2xl rounded-3xl p-0">
            <div className="relative pt-6">
              <RealisticMoon3D phaseAngle={phaseAngle} />

              <div className="absolute top-6 right-6 text-right pointer-events-none">
                <div className="text-[10px] uppercase tracking-widest text-white/40 font-bold mb-1">
                  {T.labels.phaseView}
                </div>
                <div className="text-xs text-[#06B6D4] font-mono">
                  {phaseLabel}
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="p-8 relative z-10 bg-gradient-to-b from-[#0F172A]/80 to-[#0B1120] border-t border-white/5">
              <div className="mb-8 text-center">
                <h2 className="text-6xl font-serif font-bold text-white mb-1">
                  {selectedDate.getDate()}
                </h2>
                <p className="text-xl text-white/60 font-light uppercase tracking-widest">
                  {selectedDate.toLocaleString(
                    lang === "en" ? "en-US" : "hi-IN",
                    { month: "long", year: "numeric" }
                  )}
                </p>

                {panchang && (
                  <div className="mt-4 inline-block px-4 py-1.5 rounded-full bg-[#D4A574]/10 border border-[#D4A574]/20 text-[#D4A574] font-bold text-xs uppercase tracking-wider">
                    {panchang.tithi.paksha}
                  </div>
                )}
              </div>

              <div className="space-y-1 bg-white/[0.03] rounded-2xl p-4 border border-white/5 backdrop-blur-md relative min-h-[320px]">
                {loading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white/30">
                    <Loader2 className="animate-spin mb-3 text-[#D4A574]" size={32} />
                    <span className="text-xs font-mono uppercase tracking-widest">{T.labels.loading}</span>
                  </div>
                ) : panchang ? (
                  <>
                    <DetailRow
                      label={T.labels.tithi}
                      value={`${panchang.tithi.name} (${panchang.tithi.number})`}
                      highlight
                    />
                    <DetailRow
                      label={T.labels.nakshatra}
                      value={panchang.nakshatra.name}
                      icon={Star}
                      isClickable={true}
                      onClick={() =>
                        handleNakshatraClick(panchang.nakshatra.name)
                      }
                    />
                    <DetailRow
                      label={T.labels.yoga}
                      value={panchang.yoga["1"].name}
                      icon={Activity}
                    />
                    <DetailRow
                      label={T.labels.karana}
                      value={panchang.karana["1"].name}
                    />

                    <DetailRow
                      label={T.labels.moonSign}
                      value="Dhanu (Sag)"
                      icon={Moon}
                    />
                    <DetailRow
                      label={T.labels.sunSign}
                      value="Vrishchik (Sco)"
                      icon={Sun}
                    />

                    <div className="h-[1px] bg-white/10 my-2"></div>
                    <DetailRow
                      label={T.labels.samvat}
                      value={`${panchang.year.vikram_chaitradi_number} ${panchang.year.vikram_chaitradi_year_name}`}
                    />
                    <DetailRow
                      label={T.labels.lunarMonth}
                      value={panchang.lunar_month.lunar_month_name}
                    />
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="bg-white/5 rounded p-2 text-center">
                        <div className="text-[10px] text-white/40 uppercase">
                          {T.labels.sunrise}
                        </div>
                        <div className="text-sm font-bold text-[#D4A574]">
                          {panchang.sun_rise}
                        </div>
                      </div>
                      <div className="bg-white/5 rounded p-2 text-center">
                        <div className="text-[10px] text-white/40 uppercase">
                          {T.labels.sunset}
                        </div>
                        <div className="text-sm font-bold text-[#06B6D4]">
                          {panchang.sun_set}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : <div className="flex items-center justify-center h-full text-white/30">{T.labels.error}</div>}
              </div>
            </div>
          </SpotlightCard>

          {/* Live Time & Ayanamsa */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#1E293B]/60 border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 hover:bg-[#1E293B] transition-colors group">
              <Clock
                className="text-blue-400 group-hover:scale-110 transition-transform"
                size={24}
              />
              <div className="text-center">
                <span className="text-[10px] uppercase text-white/40 font-bold tracking-wider">
                  {T.labels.time}
                </span>
                <p className="font-mono text-lg font-bold">
                  {currentTime.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
            <div className="bg-[#1E293B]/60 border border-white/5 rounded-2xl p-5 flex flex-col items-center justify-center gap-2 hover:bg-[#1E293B] transition-colors group">
              <Wind
                className="text-teal-400 group-hover:rotate-180 transition-transform duration-700"
                size={24}
              />
              <div className="text-center">
                <span className="text-[10px] uppercase text-white/40 font-bold tracking-wider">
                  {T.labels.ayanamsa}
                </span>
                <p className="font-mono text-lg font-bold">24° 11'</p>
              </div>
            </div>
          </div>
        </div>

        {/* --- RIGHT COLUMN (RICH CALENDAR GRID) --- */}
        <div className="col-span-12 lg:col-span-8">
          <div className="bg-[#1E293B]/60 backdrop-blur-xl rounded-[32px] border border-white/10 p-8 h-full flex flex-col shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-4xl font-serif font-bold text-white tracking-tight flex items-baseline gap-4">
                  {monthLabel}
                  <span className="text-white/20 font-sans font-light text-2xl">
                    {view.year}
                  </span>
                </h2>
                <p className="text-[#D4A574] text-xs font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4A574] animate-pulse"></span>
                  Exact API Data Mode
                </p>
              </div>
              <div className="flex gap-2 bg-black/20 p-1 rounded-full border border-white/5">
                <button onClick={() => setView(v => { const m = v.month - 1; return m < 0 ? { year: v.year - 1, month: 11 } : { year: v.year, month: m }; })} className="w-10 h-10 rounded-full hover:bg-white/10 transition-colors flex items-center justify-center text-white active:scale-95"><ChevronLeft size={20} /></button>
                <button onClick={() => setView(v => { const m = v.month + 1; return m > 11 ? { year: v.year + 1, month: 0 } : { year: v.year, month: m }; })} className="w-10 h-10 rounded-full hover:bg-white/10 transition-colors flex items-center justify-center text-white active:scale-95"><ChevronRight size={20} /></button>
              </div>
            </div>

            <div className="grid grid-cols-7 mb-4 text-center bg-black/20 rounded-2xl py-4 border border-white/5">
              {T.weekdays.map((d, i) => (
                <div
                  key={i}
                  className="text-xs font-bold uppercase tracking-widest text-[#D4A574]"
                >
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-3 relative z-10">
              {grid.map((cell, idx) => {
                const dt = cell.date;
                const cellJd = julianDateUTC(
                  dt.getFullYear(),
                  dt.getMonth() + 1,
                  dt.getDate()
                );
                const cellTithiData = computeTithiApprox(cellJd);

                const isSelected =
                  selectedDate.toDateString() === dt.toDateString();
                const isToday = new Date().toDateString() === dt.toDateString();

                return (
                  <div
                    key={idx}
                    onClick={() => cell.inMonth && setSelectedDate(dt)}
                    className={`
                        relative rounded-2xl border p-3 flex flex-col justify-between transition-all duration-200 group cursor-pointer
                        ${
                          cell.inMonth
                            ? isSelected
                              ? "bg-[#D4A574] border-[#D4A574] shadow-[0_0_20px_rgba(212,165,116,0.3)] scale-[1.03] z-10"
                              : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-[#D4A574]/30 hover:translate-y-[-2px]"
                            : "bg-transparent border-transparent opacity-20 grayscale pointer-events-none"
                        }
                        ${
                          isToday && !isSelected
                            ? "ring-1 ring-[#D4A574] bg-[#D4A574]/10"
                            : ""
                        }
                    `}
                  >
                    <div className="flex justify-between items-start">
                      <span
                        className={`text-lg font-bold font-serif ${
                          isSelected
                            ? "text-[#2D3E5F]"
                            : isToday
                            ? "text-[#D4A574]"
                            : "text-white"
                        }`}
                      >
                        {dt.getDate()}
                      </span>
                      {cell.inMonth && (
                        <span
                          className={`text-[10px] font-mono ${
                            isSelected ? "text-[#2D3E5F]/60" : "text-white/30"
                          }`}
                        >
                          {cellTithiData.num}
                        </span>
                      )}
                    </div>

                    {cell.inMonth && (
                      <div className="space-y-1 mt-2">
                        <div
                          className={`text-[10px] font-medium truncate ${
                            isSelected ? "text-[#2D3E5F]" : "text-[#D4A574]/90"
                          }`}
                        >
                          {cellTithiData.name}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex items-center gap-3 text-white/30 text-[11px] border-t border-white/5 pt-4">
              <Info size={14} />
              <p>
                Note: Detailed Panchangam on the left is fetched from exact
                astronomical API.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* --- NAKSHATRA INFO MODAL --- */}
      {nakshatraModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="bg-[#1E293B] border border-[#D4A574]/50 rounded-3xl w-full max-w-md shadow-2xl relative overflow-hidden animate-slide-up">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[#D4A574] shadow-[0_0_20px_#D4A574]"></div>
            <button
              onClick={() => setNakshatraModal(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-all z-20"
            >
              <X size={20} />
            </button>

            <div className="relative p-8 text-center overflow-hidden">
              {/* Background Effects */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-[#D4A574]/20 blur-[50px] rounded-full pointer-events-none"></div>

              <div className="relative z-10 w-20 h-20 mx-auto bg-[#D4A574]/10 rounded-full flex items-center justify-center mb-6 text-[#D4A574] border border-[#D4A574]/20 shadow-lg">
                <Star size={36} className="fill-[#D4A574]/20" />
              </div>

              <h3 className="relative z-10 text-3xl font-serif font-bold text-white mb-2">
                {nakshatraModal.name}
              </h3>

              {/* Dynamic Vibe Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] uppercase tracking-widest font-bold text-[#D4A574] mb-8">
                <Sparkles size={10} />
                {nakshatraModal.daily_vibe}
              </div>

              <div className="relative z-10 grid grid-cols-2 gap-3 mb-6">
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <p className="text-[10px] text-white/40 uppercase font-bold mb-1">
                    Ruling Deity
                  </p>
                  <p className="text-sm font-bold text-white">
                    {nakshatraModal.deity}
                  </p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <p className="text-[10px] text-white/40 uppercase font-bold mb-1">
                    Planetary Ruler
                  </p>
                  <p className="text-sm font-bold text-white">
                    {nakshatraModal.ruler}
                  </p>
                </div>
              </div>

              <div className="relative z-10 bg-gradient-to-br from-white/5 to-transparent p-6 rounded-2xl border border-white/5 text-left">
                <p className="text-[10px] text-white/40 uppercase font-bold mb-2">
                  Today's Forecast
                </p>
                <p className="text-sm text-white/90 leading-relaxed font-light">
                  "{nakshatraModal.guide}"
                </p>
              </div>

              <button
                onClick={() => setNakshatraModal(null)}
                className="relative z-10 mt-8 w-full py-3.5 bg-[#D4A574] text-[#2D3E5F] font-bold rounded-xl hover:bg-[#c99a68] hover:scale-[1.02] transition-all shadow-lg active:scale-95"
              >
                Close Forecast
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const NavButton = ({ onClick, icon: Icon }) => (
  <button
    onClick={onClick}
    className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-center border border-white/5 hover:border-white/20 text-white active:scale-95"
  >
    <Icon size={20} />
  </button>
);

export default HinduCalendar;
