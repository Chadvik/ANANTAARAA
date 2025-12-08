const API_KEY = "RdUl3iN8uwc2toueDwXuWbVjPEvf90QixDA78siw";

export const fetchNASAData = async () => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    // 1. APOD (Image) - thumbs=true for videos
    const apodPromise = fetch(`https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&thumbs=true`);
    
    // 2. NeoWs (Asteroids)
    const neoPromise = fetch(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${API_KEY}`);
    
    // 3. DONKI (Solar Flares)
    const solarPromise = fetch(`https://api.nasa.gov/DONKI/FLR?startDate=${lastWeek}&endDate=${today}&api_key=${API_KEY}`);

    // 4. DONKI (Geomagnetic Storms)
    const gstPromise = fetch(`https://api.nasa.gov/DONKI/GST?startDate=${lastWeek}&endDate=${today}&api_key=${API_KEY}`);

    const [apodRes, neoRes, solarRes, gstRes] = await Promise.all([
        apodPromise, neoPromise, solarPromise, gstPromise
    ]);

    const apod = await apodRes.json();
    const neoData = await neoRes.json();
    
    // Helper to safely parse DONKI text responses
    const safeParse = async (res) => {
        try {
            const text = await res.text();
            return text ? JSON.parse(text) : [];
        } catch (e) { return []; }
    };

    const solarData = await safeParse(solarRes);
    const gstData = await safeParse(gstRes);

    // -- Process Solar Data --
    let solarActivity = "Low (Quiet)";
    let solarColor = "#38bdf8"; 
    if (solarData.length > 0 && !solarData.error) {
        const lastFlare = solarData[solarData.length - 1];
        const type = lastFlare.classType || "";
        if (type.startsWith("X")) { solarActivity = `Extreme (${type})`; solarColor = "#ef4444"; }
        else if (type.startsWith("M")) { solarActivity = `High (${type})`; solarColor = "#f59e0b"; }
        else if (type.startsWith("C")) { solarActivity = `Moderate (${type})`; solarColor = "#fbbf24"; }
    }

    // -- Process Asteroid Data --
    const asteroids = neoData.near_earth_objects?.[today] || [];
    const closestAsteroid = asteroids.sort((a, b) => 
      parseFloat(a.close_approach_data[0].miss_distance.kilometers) - 
      parseFloat(b.close_approach_data[0].miss_distance.kilometers)
    )[0];

    // -- Process Geomagnetic Storm Data --
    let recentStorm = { kpIndex: "No Storm", startTime: "None Detected" };
    if (gstData.length > 0 && !gstData.error) {
        const storm = gstData[gstData.length - 1];
        const maxKp = storm.allKpIndex ? Math.max(...storm.allKpIndex.map(k => k.kpIndex)) : 0;
        recentStorm = {
            kpIndex: `Kp ${maxKp}`,
            startTime: new Date(storm.startTime).toLocaleDateString()
        };
    }

    return {
      apod: {
        title: apod.title || "Astronomy Picture",
        url: apod.url || "",
        copyright: apod.copyright || "",
        media_type: apod.media_type,
        thumbnail_url: apod.thumbnail_url || null
      },
      solar: {
        status: solarActivity,
        color: solarColor
      },
      asteroid: closestAsteroid ? {
        name: closestAsteroid.name,
        missDistance: Math.round(closestAsteroid.close_approach_data[0].miss_distance.kilometers).toLocaleString() + " km",
        size: Math.round(closestAsteroid.estimated_diameter.meters.estimated_diameter_max) + "m"
      } : { name: "None detected", missDistance: "-", size: "-" },
      storm: recentStorm
    };

  } catch (error) {
    console.error("NASA API Error:", error);
    return null;
  }
};