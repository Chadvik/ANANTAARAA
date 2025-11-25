// shankuLogic.js

export const analyzeShankuStatus = (latitude, declination, shadowLength, sunAltitude, dayOfYear) => {
  // 1. Determine Season / Date Significance
  let dateStatus = "Normal Day";
  // Allow a small buffer (±2 days) for "exact" dates
  if (dayOfYear >= 79 && dayOfYear <= 83) dateStatus = "Spring Equinox (Day ≈ Night)";
  else if (dayOfYear >= 264 && dayOfYear <= 268) dateStatus = "Autumn Equinox (Day ≈ Night)";
  else if (dayOfYear >= 170 && dayOfYear <= 174) dateStatus = "Summer Solstice (Longest Day)";
  else if (dayOfYear >= 353 && dayOfYear <= 357) dateStatus = "Winter Solstice (Shortest Day)";

  // 2. Determine Shadow Direction (North vs South)
  // Simple logic: If Latitude > Declination, Sun is South, Shadow is North.
  // If Latitude < Declination, Sun is North, Shadow is South.
  let shadowDirection = "";
  const latDiff = latitude - declination;
  
  if (Math.abs(latDiff) < 0.5 && sunAltitude > 85) {
     shadowDirection = "Zero Shadow Moment (Sun Overhead)";
  } else if (latDiff > 0) {
     shadowDirection = "Shadow Points NORTH (Sun is South)";
  } else {
     shadowDirection = "Shadow Points SOUTH (Sun is North)";
  }

  // 3. Uttarayan / Dakshinayan
  // Rough approximation: Dec 22 to June 21 is Uttarayan (Northward)
  const isUttarayan = dayOfYear < 172 || dayOfYear > 355;
  const ayana = isUttarayan ? "Uttarayan (Sun moving North)" : "Dakshinayan (Sun moving South)";

  return { dateStatus, shadowDirection, ayana };
};

// Helper to calculate Declination (approximate) for the logic
export const getDeclination = (dayOfYear) => {
  return 23.45 * Math.sin((360 / 365) * (dayOfYear - 81) * (Math.PI / 180));
};

// Calculate sun altitude and shadow length for Shanku
export const calculateShankuYantra = (latitude, longitude, dayOfYear, timeOfDay) => {
  const latitudeRad = latitude * Math.PI / 180;
  const declination = getDeclination(dayOfYear) * Math.PI / 180;
  
  // Calculate hour angle
  const hourAngle = (timeOfDay - 12) * 15 * Math.PI / 180;
  
  // Calculate altitude
  const sinAlt = Math.sin(latitudeRad) * Math.sin(declination) +
    Math.cos(latitudeRad) * Math.cos(declination) * Math.cos(hourAngle);
  const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt))) * 180 / Math.PI;
  
  // Calculate azimuth
  const cosAlt = Math.cos(altitude * Math.PI / 180);
  const sinAz = (Math.cos(declination) * Math.sin(hourAngle)) / Math.max(0.0001, cosAlt);
  const cosAz = (Math.sin(declination) - Math.sin(altitude * Math.PI / 180) * Math.sin(latitudeRad)) /
    (Math.max(0.0001, cosAlt) * Math.cos(latitudeRad));
  
  let azimuth = (Math.atan2(sinAz, cosAz) * 180 / Math.PI + 360) % 360;
  
  // Calculate shadow length (assuming gnomon height of 1m for simplicity)
  const gnomonHeight = 1.0; // meters
  const shadowLen = altitude > 0 ? gnomonHeight / Math.tan(altitude * Math.PI / 180) : 0;
  
  return {
    shadowLen,
    azimuth,
    altitude,
    declination: declination * 180 / Math.PI,
  };
};

