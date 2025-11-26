/**
 * Yantra calculation utilities
 * Based on Flutter implementation in yantra_detail_view_model.dart
 */

// Constants
const LATITUDE_JAIPUR = 26.9239 * Math.PI / 180; // Jaipur latitude in radians
const FEET_TO_METERS = 0.3048;
const GNOMON_HEIGHT = 74 * FEET_TO_METERS; // meters

/**
 * Calculate shadow length and azimuth based on solar time and declination
 * @param {number} solarTime - Time in hours (4-20)
 * @param {number} declination - Solar declination in radians
 * @param {number} latitude - Latitude in radians (default: Jaipur)
 * @returns {{shadowLen: number, azimuth: number, altitude: number}}
 */
export function calculateSamratYantra(solarTime, declination, latitude = LATITUDE_JAIPUR) {
  // Calculate hour angle (negative because sun moves west to east)
  const hourAngle = -((solarTime - 12) * 15) * Math.PI / 180;
  
  // Calculate altitude using spherical trigonometry
  const sinAlt = Math.sin(latitude) * Math.sin(declination) +
    Math.cos(latitude) * Math.cos(declination) * Math.cos(hourAngle);
  const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
  
  // Calculate azimuth
  const cosAlt = Math.cos(altitude);
  const sinAz = (Math.cos(declination) * Math.sin(hourAngle)) / Math.max(0.0001, cosAlt);
  const cosAz = (Math.sin(declination) - Math.sin(altitude) * Math.sin(latitude)) /
    (Math.max(0.0001, cosAlt) * Math.cos(latitude));
  
  let azimuth = (Math.atan2(sinAz, cosAz) * 180 / Math.PI + 360) % 360;
  
  // Calculate shadow length
  const shadowLen = GNOMON_HEIGHT / Math.max(0.01, Math.abs(Math.tan(altitude)));
  
  return {
    shadowLen: shadowLen,
    azimuth: azimuth,
    altitude: altitude * 180 / Math.PI, // Convert to degrees
  };
}

/**
 * Format time display (HH:MM)
 * @param {number} solarTime - Time in hours
 * @returns {string}
 */
export function formatTime(solarTime) {
  const hrs = Math.floor(solarTime);
  const mins = Math.round((solarTime - hrs) * 60);
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Format declination display
 * @param {number} declination - Declination in radians
 * @returns {string}
 */
export function formatDeclination(declination) {
  const deg = (declination * 180 / Math.PI).toFixed(1);
  return `${deg}°`;
}

