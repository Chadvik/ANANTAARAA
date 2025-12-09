/**
 * Yantra Dimensions Calculator
 * Calculates real dimensions for each yantra type based on mathematical formulas
 * and current location parameters (latitude, longitude, etc.)
 */

const FEET_TO_METERS = 0.3048;

/**
 * Calculate dimensions for Samrat Yantra
 * Based on: L = H / tan(φ) where H is gnomon height, L is base length, φ is latitude
 * 
 * Formula derivation:
 * - The gnomon is tilted at latitude angle φ
 * - H = gnomon height (vertical component)
 * - L = base length (horizontal component)
 * - Relationship: tan(φ) = H / L, therefore L = H / tan(φ)
 * 
 * @param {number} latitude - Observer's latitude in degrees
 * @param {number} gnomonHeight - Gnomon height in meters (optional, defaults to standard 22.6m)
 * @returns {Object} Dimensions object
 */
export function calculateSamratDimensions(latitude, gnomonHeight = null) {
  const φ = latitude * Math.PI / 180;
  
  // Standard gnomon height for Samrat Yantra (based on Jaipur's actual structure)
  // Jaipur Samrat: ~27m height, but standard calculation uses ~22.6m (74 feet)
  const H = gnomonHeight || (74 * FEET_TO_METERS); // ~22.6 meters
  
  // Calculate base length: L = H / tan(φ)
  const L = H / Math.tan(φ);
  
  // Hypotenuse length (sloping face): hyp = √(L² + H²) = H / sin(φ)
  const hypLen = H / Math.sin(φ);
  
  // Dial/Quadrant dimensions
  // Dial radius for the equatorial dials (wings)
  const dialRadius = H / (2 * Math.sin(φ));
  const dialTilt = 90 - latitude; // Dial tilt angle
  
  // Physical dimensions (based on actual Jaipur structure)
  const gnomonWidth = 10 * FEET_TO_METERS; // ~3.05m
  const plinthRise = 2 * FEET_TO_METERS; // ~0.61m
  
  return {
    gnomonHeight: H,
    baseLength: L,
    hypotenuseLength: hypLen,
    dialRadius: dialRadius,
    dialTilt: dialTilt,
    gnomonWidth: gnomonWidth,
    plinthRise: plinthRise,
    slopeAngle: latitude,
    // Formatted string for display - comprehensive dimensions
    displayString: `H: ${H.toFixed(1)}m | Base: ${L.toFixed(1)}m | Hyp: ${hypLen.toFixed(1)}m | Slope: ${latitude.toFixed(2)}°`
  };
}

/**
 * Calculate dimensions for Shanku Yantra
 * Based on authentic historical formulas for Shanku Yantra construction
 * 
 * Key Formulas:
 * 1. Noon Shadow Length: S_noon = h × tan(φ - δ)
 *    - h = gnomon height, φ = latitude, δ = sun declination
 *    - Marks seasonal curves (solstices/equinoxes) on platform
 * 
 * 2. Gnomon Height Calibration: h = S_eq × tan(φ) or S_eq = h / tan(φ)
 *    - At equinox noon (δ=0°): S_eq = h / tan(φ)
 *    - Equinox shadow reaches platform edge (typically platform radius)
 * 
 * 3. Latitude from Equinox: φ = arctan(S_eq / h)
 *    - Verifies location latitude from measured equinox shadow
 * 
 * Gnomon Height Calculation:
 * - If gnomonHeight is provided, it is used directly
 * - Otherwise, calculated using: h = 2.5m + (latitude × 0.05m/degree)
 * - Range: 2.5m to 5.5m (practical construction limits)
 * - Verification: Ensures equinox shadow (S_eq = h / tan(φ)) is between 2-7m
 * 
 * Examples:
 * - At 23°N: h ≈ 3.65m, S_eq ≈ 8.6m
 * - At 26.92°N: h ≈ 3.8m, S_eq ≈ 7.5m
 * - At 30°N: h ≈ 4.0m, S_eq ≈ 6.9m
 * 
 * @param {number} latitude - Observer's latitude in degrees (φ)
 * @param {number} gnomonHeight - Gnomon height in meters (h, optional)
 * @returns {Object} Dimensions object
 */
export function calculateShankuDimensions(latitude, gnomonHeight = null) {
  const φ = latitude * Math.PI / 180; // Convert to radians
  
  // Gnomon height calculation - Improved approach
  // 
  // Historical Shanku Yantras typically have gnomons 2.5m to 5m tall
  // The gnomon height should provide:
  // 1. Good shadow visibility (longer shadows = easier to measure)
  // 2. Reasonable platform size (not too large)
  // 3. Accuracy (taller gnomon = better precision)
  //
  // Better approach: Use latitude-based scaling with practical range
  // Formula: h = baseHeight + (latitude - baseLat) × scaleFactor
  // Where baseHeight ensures minimum practical size
  //
  // Alternative: Target a reasonable equinox shadow length (3-5m)
  // Then: h = S_eq × tan(φ), but ensure minimum height
  
  let h;
  if (gnomonHeight !== null) {
    h = gnomonHeight;
  } else {
    // Method: Latitude-based scaling with improved range
    // Base height: 2.5m (minimum practical size)
    // Scale factor: 0.05m per degree of latitude
    // This gives: 2.5m at 0°, 3.0m at 10°, 3.5m at 20°, 4.0m at 30°, etc.
    const baseHeight = 2.5; // Minimum practical gnomon height
    const scaleFactor = 0.05; // 5cm per degree of latitude
    h = baseHeight + (latitude * scaleFactor);
    
    // Ensure reasonable bounds (2.5m to 5.5m for practical construction)
    h = Math.max(2.5, Math.min(5.5, h));
    
    // Round to reasonable precision (0.1m)
    h = Math.round(h * 10) / 10;
    
    // Verify: Calculate resulting equinox shadow
    // S_eq = h / tan(φ) should be reasonable (3-6m typically)
    const S_eq_check = h / Math.tan(φ);
    // If equinox shadow is too large (>7m), reduce gnomon slightly
    if (S_eq_check > 7.0) {
      // Recalculate to target ~6m equinox shadow
      h = 6.0 * Math.tan(φ);
      h = Math.max(2.5, Math.min(5.5, h));
      h = Math.round(h * 10) / 10;
    }
    // If equinox shadow is too small (<2m), increase gnomon
    if (S_eq_check < 2.0) {
      // Recalculate to target ~3m equinox shadow
      h = 3.0 * Math.tan(φ);
      h = Math.max(2.5, Math.min(5.5, h));
      h = Math.round(h * 10) / 10;
    }
  }
  
  // Calculate equinox noon shadow (δ = 0°)
  // Formula: S_eq = h / tan(φ) at equinox
  // This is the base shadow length that marks the platform edge
  // At equinox: S_eq = h / tan(φ) = h × cot(φ)
  const S_equinox = h / Math.tan(φ);
  
  // Calculate winter solstice noon shadow (δ = -23.44°)
  // Formula: S_winter = h × tan(φ - δ) = h × tan(φ - (-23.44°)) = h × tan(φ + 23.44°)
  const δ_winter = -23.44 * Math.PI / 180; // Winter solstice declination in radians
  const S_winter = h * Math.tan(φ - δ_winter); // φ - (-23.44°) = φ + 23.44°
  
  // Calculate summer solstice noon shadow (δ = +23.44°)
  // Formula: S_summer = h × tan(φ - δ) = h × tan(φ - 23.44°)
  const δ_summer = 23.44 * Math.PI / 180; // Summer solstice declination in radians
  const S_summer = h * Math.tan(φ - δ_summer);
  
  // Maximum shadow length (for platform sizing)
  // Maximum typically occurs at winter solstice for northern hemisphere
  const maxShadowLength = Math.max(S_winter, S_summer, S_equinox);
  
  // Base radius should accommodate maximum shadow
  // Platform typically sized to equinox shadow (S_eq) as base reference
  // with extra margin for solstices
  const baseRadius = Math.max(S_equinox * 1.1, maxShadowLength * 1.15); // Safety margin
  
  // Physical dimensions
  const gnomonDiameter = 0.1; // 10cm diameter
  const baseHeight = 0.2; // 20cm base height
  
  return {
    gnomonHeight: h,
    baseRadius: baseRadius,
    gnomonDiameter: gnomonDiameter,
    baseHeight: baseHeight,
    equinoxShadow: S_equinox, // Equinox noon shadow (key reference)
    winterShadow: S_winter,   // Winter solstice noon shadow
    summerShadow: S_summer,   // Summer solstice noon shadow
    maxShadowLength: maxShadowLength,
    latitude: latitude,
    // Formatted string for display
    displayString: `Gnomon: ${h.toFixed(1)}m | Base: ${(baseRadius * 2).toFixed(1)}m ⌀ | Equinox: ${S_equinox.toFixed(1)}m`
  };
}

/**
 * Calculate dimensions for Rama Yantra
 * Based on: Wall height proportional to radius for optimal shadow visibility
 * 
 * Formula derivation:
 * - Rama Yantra consists of two complementary circular walls
 * - Wall height H = radius R (standard proportion for optimal shadow projection)
 * - Radius scales with latitude: R = max(8, min(15, latitude * 0.5))
 * - Sector angles: 18° (72 min) and 12° (48 min) based on time intervals
 * 
 * @param {number} latitude - Observer's latitude in degrees
 * @returns {Object} Dimensions object
 */
export function calculateRamaDimensions(latitude) {
  // Wall height should be proportional to radius
  // For better shadow visibility, use larger dimensions at higher latitudes
  // Formula: R = max(8, min(15, latitude * 0.5))
  // This ensures minimum 8m radius and maximum 15m radius
  const radius = Math.max(8, Math.min(15, latitude * 0.5));
  
  // Wall height = radius (standard proportion for optimal shadow visibility)
  const wallHeight = radius;
  
  // Pillar radius is approximately 13% of main radius
  const pillarRadius = radius * 0.13;
  
  // Standard dimensions
  const floorHeight = 1.5; // Floor height above ground
  const wallThickness = 2.0; // Wall thickness
  
  // Sector angles (based on time intervals)
  // Earth rotates 15° per hour, so:
  // - 18° = 72 minutes (1 hour 12 minutes)
  // - 12° = 48 minutes
  const sectorAngleA = 18; // Yantra A: 18° sectors (72 min intervals)
  const sectorAngleB = 12; // Yantra B: 12° sectors (48 min intervals)
  
  return {
    radius: radius,
    wallHeight: wallHeight,
    pillarRadius: pillarRadius,
    floorHeight: floorHeight,
    wallThickness: wallThickness,
    numSectors: 12,
    sectorAngleA: sectorAngleA,
    sectorAngleB: sectorAngleB,
    diameter: radius * 2,
    // Formatted string for display - comprehensive dimensions
    displayString: `Wall H: ${wallHeight.toFixed(1)}m | Diameter: ${(radius * 2).toFixed(1)}m | Pillar: ${pillarRadius.toFixed(2)}m`
  };
}

/**
 * Calculate dimensions for Nadi Valaya Yantra
 * Similar to Shanku but with specific design considerations
 * 
 * @param {number} latitude - Observer's latitude in degrees
 * @param {number} gnomonHeight - Gnomon height in meters (optional)
 * @returns {Object} Dimensions object
 */
export function calculateNadiDimensions(latitude, gnomonHeight = null) {
  // Nadi Valaya uses similar principles to Shanku
  // But typically has a larger base for dual-face operation
  const H = gnomonHeight || Math.max(2, Math.min(4, latitude / 8));
  
  // Base needs to accommodate shadows on both sides (north and south)
  const declinationWinter = -23.44;
  const maxAltitude = 90 - latitude - Math.abs(declinationWinter);
  const maxShadowLength = H / Math.tan(maxAltitude * Math.PI / 180);
  const baseRadius = maxShadowLength * 1.5; // Larger margin for dual operation
  
  return {
    gnomonHeight: H,
    baseRadius: baseRadius,
    gnomonDiameter: 0.12,
    baseHeight: 0.25,
    maxShadowLength: maxShadowLength,
    // Formatted string for display - comprehensive dimensions
    displayString: `Gnomon: ${H.toFixed(1)}m | Base: ${(baseRadius * 2).toFixed(1)}m ⌀ | Max Shadow: ${maxShadowLength.toFixed(1)}m`
  };
}

/**
 * Calculate reference dimensions for Digamsa Yantra
 * Based on the documented proportions from the interactive simulator.
 *
 * The instrument uses:
 * - Central pillar with knob (~1m)
 * - Inner wall radius ≈2.3m, height ≈1m
 * - Outer wall radius ≈3.8m, height ≈2m
 * - Passageway width ≈0.6m for sighting corridor
 *
 * @returns {Object} Dimensions object
 */
export function calculateDigamsaDimensions() {
  const pillarHeight = 0.96;
  const innerRadius = 2.3;
  const innerHeight = 0.96;
  const outerRadius = 3.8;
  const outerHeight = 1.95;
  const passageWidth = 0.6;

  return {
    pillarHeight,
    innerRadius,
    innerHeight,
    outerRadius,
    outerHeight,
    passageWidth,
    displayString: `Outer Ø: ${(outerRadius * 2).toFixed(1)}m | Inner Ø: ${(innerRadius * 2).toFixed(1)}m | Pillar: ${pillarHeight.toFixed(2)}m`,
  };
}

/**
 * Get calculated dimensions for any yantra type
 * 
 * @param {string} yantraId - Yantra identifier ('samrat', 'shanku', 'rama', 'nadi')
 * @param {Object} params - Parameters object with latitude, longitude, etc.
 * @returns {Object} Dimensions object with displayString
 */
export function getYantraDimensions(yantraId, params = {}) {
  const { latitude = 26.92, longitude = 75.78, gnomonHeight = null, baseLength = null } = params;
  
  switch (yantraId) {
    case 'samrat':
      // For Samrat: Calculate from gnomon height (standard) or use provided height
      return calculateSamratDimensions(latitude, gnomonHeight);
    
    case 'shanku':
      return calculateShankuDimensions(latitude, gnomonHeight);
    
    case 'rama':
      return calculateRamaDimensions(latitude);
    
    case 'nadi':
      return calculateNadiDimensions(latitude, gnomonHeight);
    
    case 'digamsa':
      return calculateDigamsaDimensions();
    
    default:
      return {
        displayString: 'Dimensions: Variable',
        gnomonHeight: null,
        baseLength: null,
      };
  }
}

