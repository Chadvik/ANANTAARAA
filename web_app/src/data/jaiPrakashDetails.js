export const JAI_PRAKASH_DETAILS = {
  theory:
    "A paired marble bowl yantra that maps the celestial sphere onto the ground. It lets observers read both altitude and azimuth directly from the projected coordinates of the sun or a star.",
  formula:
    "ALTITUDE (alt):\\n" +
    "sin(alt) = sin(δ) × sin(φ) + cos(δ) × cos(φ) × cos(H)\\n" +
    "alt = arcsin( ... )  // Angle above the horizon\\n\\n" +
    "AZIMUTH (sine form):\\n" +
    "sin(Az) = cos(δ) × sin(H) / cos(alt)\\n\\n" +
    "AZIMUTH (cosine form):\\n" +
    "cos(Az) = (sin(δ) - sin(alt) × sin(φ)) / (cos(alt) × cos(φ))\\n\\n" +
    "FINAL AZIMUTH (0–360° from North, increasing East):\\n" +
    "Az = atan2(sin(Az), cos(Az))",
  dimensions: "Twin bowls | Radius: 3–6m | Rim at ground level",
  materials: "Marble, Brass inlay",
  accuracy: "Arcminutes (celestial coordinates)",
};


