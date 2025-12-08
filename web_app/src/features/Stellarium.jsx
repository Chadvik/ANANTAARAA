import React, { useEffect, useState, useRef } from "react";
import { X, MessageSquare, Send, Star, Crosshair, RefreshCw, Wand2, Settings2, ChevronLeft } from "lucide-react";
import "./Stellarium.css";

// Read from env so keys aren't hardcoded in the bundle
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ""; 
const PLANET_NAMES = ["Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Sun", "Moon"];

export default function Stellarium() {
  const [loaded, setLoaded] = useState(false);
  const [selectedObject, setSelectedObject] = useState(null);
  const [showChat, setShowChat] = useState(false);
  const [showControls, setShowControls] = useState(true); 
  const [chatMessages, setChatMessages] = useState([
    { sender: "ai", text: "Systems online. I am your AI co-pilot. Select any star or planet to begin analysis." }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState("Select an object to initiate scan...");
  
  // --- VISUALIZATION SETTINGS ---
  const [projection, setProjection] = useState("stereo");
  const [dateTime, setDateTime] = useState(""); 
  const [displayTime, setDisplayTime] = useState(""); 
  
  // Overlays
  const [showConstellations, setShowConstellations] = useState(true);
  const [showConstellationLabels, setShowConstellationLabels] = useState(true);
  const [showConstellationBoundaries, setShowConstellationBoundaries] = useState(false); // NEW
  const [showStarLabels, setShowStarLabels] = useState(true);
  
  // Grids & Lines
  const [showGrid, setShowGrid] = useState(false); // Equatorial
  const [showAzGrid, setShowAzGrid] = useState(false); // Azimuthal
  const [showGalacticGrid, setShowGalacticGrid] = useState(false); // NEW
  const [showEcliptic, setShowEcliptic] = useState(false); // NEW
  const [showMeridian, setShowMeridian] = useState(false); // NEW
  const [freeView, setFreeView] = useState(false);
  
  // Objects
  const [showGalaxy, setShowGalaxy] = useState(true);
  const [showOrbits, setShowOrbits] = useState(false);
  const [showMeteorShowers, setShowMeteorShowers] = useState(false);
  const [showCardinalPoints, setShowCardinalPoints] = useState(true);
  const [starMagnitude, setStarMagnitude] = useState(6); // NEW: Default magnitude limit
  const [liveMode, setLiveMode] = useState(false);
  
  const [location, setLocation] = useState({ lat: 23.1793, lon: 75.7848 }); 

  const planetariumRef = useRef(null);
  const containerRef = useRef(null); 

  useEffect(() => {
    const loadScript = (src) => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });
    };

    Promise.all([
      loadScript("https://slowe.github.io/VirtualSky/virtualsky.min.js"),
      loadScript("https://cdn.jsdelivr.net/npm/marked/marked.min.js")
    ])
    .then(() => {
        const checkS = setInterval(() => {
            if (window.S) {
                clearInterval(checkS);
                setLoaded(true);
                const now = new Date();
                now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
                const iso = now.toISOString().slice(0, 16);
                setDateTime(iso);
                formatDisplayTime(now); 
            }
        }, 100);
    })
    .catch(err => console.error("Failed to load scripts", err));
  }, []);

  // Resize Observer
  useEffect(() => {
    if (!loaded) return;

    const handleResize = () => {
      if (planetariumRef.current) {
        if (typeof planetariumRef.current.resize === 'function') {
          planetariumRef.current.resize();
        } else {
          initPlanetarium(); 
        }
      }
    };

    const resizeObserver = new ResizeObserver(() => {
        window.requestAnimationFrame(() => {
            handleResize();
        });
    });

    if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
    }

    return () => resizeObserver.disconnect();
  }, [loaded, projection, location, showConstellations, showGrid, freeView]);

  useEffect(() => {
    if (loaded && window.S && window.S.virtualsky) {
      initPlanetarium();
    }
  }, [loaded]);

  useEffect(() => {
    let interval;
    if (liveMode) {
        interval = setInterval(() => {
            if (planetariumRef.current && planetariumRef.current.clock) {
                formatDisplayTime(planetariumRef.current.clock);
            } else {
                formatDisplayTime(new Date());
            }
        }, 1000);
    } else {
        if (dateTime) formatDisplayTime(new Date(dateTime));
    }
    return () => clearInterval(interval);
  }, [liveMode, dateTime]);

  const formatDisplayTime = (dateObj) => {
      if (!dateObj || isNaN(dateObj)) return;
      const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
      setDisplayTime(dateObj.toLocaleDateString('en-US', opts));
  };

  const initPlanetarium = () => {
    const container = document.getElementById("starmap");
    if (!container) return;
    
    container.innerHTML = ""; 

    const dateObj = dateTime ? new Date(dateTime) : new Date();
    formatDisplayTime(dateObj);

    const config = {
      id: "starmap",
      projection: projection,
      latitude: location.lat,
      longitude: location.lon,
      clock: dateObj,
      ground: !freeView,
      constellations: showConstellations,
      constellationlabels: showConstellationLabels,
      constellationboundaries: showConstellationBoundaries, // NEW
      gridlines_eq: showGrid,
      gridlines_az: showAzGrid,
      gridlines_gal: showGalacticGrid, // NEW
      ecliptic: showEcliptic, // NEW
      meridian: showMeridian, // NEW
      showstarlabels: showStarLabels,
      showplanetlabels: true,
      showplanets: true,
      showgalaxy: showGalaxy,
      showorbits: showOrbits,
      meteorshowers: showMeteorShowers,
      cardinalpoints: showCardinalPoints,
      magnitude: parseFloat(starMagnitude), // NEW
      showdate: false, 
      showposition: false,
      showlocation: false,
      showcredit: false,
      live: liveMode,
      lang: "en",
      mouse: true,
      keyboard: true,
      gradient: !freeView,
      callback: { click: (e) => handleObjectClick(e) }
    };

    try {
      planetariumRef.current = window.S.virtualsky(config);
    } catch (e) {
      console.error("VirtualSky Init Error:", e);
    }
  };

  const handleObjectClick = (data) => {
    if (data && data.pick && data.pick.length > 0) {
      let obj = data.pick[0];
      const planetMatch = data.pick.find(p => PLANET_NAMES.includes(p.label || p.name));
      if (planetMatch) obj = planetMatch;

      const name = (obj.label || obj.name || obj.id || "Unknown").replace(/HIP\s\d+/, "").trim();
      
      setSelectedObject({
        name,
        type: PLANET_NAMES.includes(name) ? "Solar Object" : "Star",
        mag: obj.mag ? obj.mag.toFixed(2) : "N/A",
        con: obj.con || "N/A",
        ra: obj.ra ? obj.ra.toFixed(2) : "--",
        dec: obj.dec ? obj.dec.toFixed(2) : "--"
      });
      setAiAnalysis("Press the button below to scan this object.");
    } else {
      setSelectedObject(null);
    }
  };

  const updateSky = () => { if (planetariumRef.current) initPlanetarium(); };

  const handleGeoLocate = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setTimeout(updateSky, 100);
      });
    } else {
      alert("Geolocation not supported");
    }
  };

  const analyzeObject = () => {
    if (!selectedObject) return;
    setAiAnalysis('<div class="st-typing"><span></span><span></span><span></span></div>');
    const prompt = `I am looking at the ${selectedObject.type} "${selectedObject.name}" in the constellation ${selectedObject.con}. Provide a short, engaging scientific fact or mythological story about it. Keep it under 60 words.`;
    
    fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    })
    .then(res => res.json())
    .then(data => {
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No data available.";
        setAiAnalysis(window.marked ? window.marked.parse(text) : text);
    })
    .catch(() => setAiAnalysis("Connection failed."));
  };

  const sendChatMessage = () => {
    if (!chatInput.trim()) return;
    const newMsg = { sender: "user", text: chatInput };
    setChatMessages(prev => [...prev, newMsg]);
    const prompt = chatInput;
    setChatInput("");
    
    const loadingId = Date.now();
    setChatMessages(prev => [...prev, { sender: "ai", text: "...", id: loadingId, loading: true }]);

    fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: { parts: [{ text: "You are an AI Astronomer. Keep answers concise, scientific, yet accessible." }] }
        })
    })
    .then(res => res.json())
    .then(data => {
        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Signal lost.";
        setChatMessages(prev => prev.map(msg => msg.id === loadingId ? { sender: "ai", text: window.marked ? window.marked.parse(reply) : reply } : msg));
    })
    .catch(() => {
        setChatMessages(prev => prev.map(msg => msg.id === loadingId ? { sender: "ai", text: "Error connecting." } : msg));
    });
  };

  return (
    <div ref={containerRef} className="stellarium-container w-full h-full relative">
      
      <div id="starmap"></div>

      <div className="st-hud-clock">
        {displayTime || "CALCULATING..."}
      </div>

      <div className="st-controls-wrapper">
        <button className="st-controls-toggle" onClick={() => setShowControls(!showControls)}>
            {showControls ? <ChevronLeft size={24} /> : <Settings2 size={24} />}
        </button>

        {showControls && (
            <div className="st-controls st-panel">
                <h2><Star size={20} fill="#4facfe" /> StellarView</h2>
                
                <div className="st-group">
                    <label className="st-label">Location (Lat / Lon)</label>
                    <div style={{display:'flex', gap:'8px', marginBottom:'8px'}}>
                        <input type="number" className="st-input" value={location.lat} onChange={e => setLocation({...location, lat: e.target.value})} />
                        <input type="number" className="st-input" value={location.lon} onChange={e => setLocation({...location, lon: e.target.value})} />
                    </div>
                    <button className="st-btn st-btn-secondary" onClick={handleGeoLocate}>
                        <Crosshair size={14} /> Use Current GPS
                    </button>
                </div>

                <div className="st-group">
                    <label className="st-label">Projection</label>
                    <select className="st-select" value={projection} onChange={(e) => setProjection(e.target.value)}>
                        <option value="stereo">Stereographic</option>
                        <option value="ortho">Orthographic (3D)</option>
                        <option value="equirectangular">Equirectangular</option>
                        <option value="gnomic">Gnomonic</option>
                        <option value="polar">Polar</option>
                        <option value="lambert">Lambert</option>
                        <option value="mollweide">Mollweide</option>
                        <option value="planechart">Plane Chart</option>
                        <option value="fisheye">Fisheye</option>
                    </select>
                </div>

                <div className="st-group">
                    <label className="st-label">Time Travel</label>
                    <input type="datetime-local" className="st-input" value={dateTime} onChange={(e) => setDateTime(e.target.value)} />
                </div>

                <div className="st-group">
                    <label className="st-label">Visibility Limit (Mag: {starMagnitude})</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="8" 
                      step="0.1" 
                      value={starMagnitude} 
                      onChange={(e) => setStarMagnitude(e.target.value)} 
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>

                <div className="st-group">
                    <label className="st-label">Overlays</label>
                    <div className="st-toggle-grid">
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={showConstellations} onChange={e => setShowConstellations(e.target.checked)} /> Constellations</label>
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={showConstellationBoundaries} onChange={e => setShowConstellationBoundaries(e.target.checked)} /> Boundaries</label>
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={showStarLabels} onChange={e => setShowStarLabels(e.target.checked)} /> Stars</label>
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} /> Eq. Grid</label>
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={showAzGrid} onChange={e => setShowAzGrid(e.target.checked)} /> Az. Grid</label>
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={showGalacticGrid} onChange={e => setShowGalacticGrid(e.target.checked)} /> Gal. Grid</label>
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={showEcliptic} onChange={e => setShowEcliptic(e.target.checked)} /> Ecliptic</label>
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={showMeridian} onChange={e => setShowMeridian(e.target.checked)} /> Meridian</label>
                        <label className="st-checkbox-wrapper"><input type="checkbox" checked={freeView} onChange={e => setFreeView(e.target.checked)} /> Free View</label>
                    </div>
                </div>

                <button className="st-btn st-btn-primary" onClick={updateSky}>
                    <RefreshCw size={16} /> Update Sky
                </button>
            </div>
        )}
      </div>

      {selectedObject && (
        <div className="st-info-panel st-panel">
            <div className="st-info-header">
                <h3>{selectedObject.name}</h3>
                <button onClick={() => setSelectedObject(null)} style={{background:'none', border:'none', color:'#64748b', cursor:'pointer'}}>
                    <X size={24} />
                </button>
            </div>
            <div className="st-info-grid">
                <div className="st-stat"><span className="st-stat-label">Type</span><span className="st-stat-value">{selectedObject.type}</span></div>
                <div className="st-stat"><span className="st-stat-label">Mag</span><span className="st-stat-value">{selectedObject.mag}</span></div>
                <div className="st-stat"><span className="st-stat-label">Constellation</span><span className="st-stat-value">{selectedObject.con}</span></div>
            </div>
            <div id="st-ai-content" dangerouslySetInnerHTML={{__html: aiAnalysis}}></div>
            <button className="st-btn st-ai-btn" onClick={analyzeObject}>
                <Wand2 size={16} style={{marginRight:'8px'}} /> Analyze Object
            </button>
        </div>
      )}

      <button className="st-fab" onClick={() => setShowChat(!showChat)}>
        <MessageSquare size={24} />
      </button>

      {showChat && (
        <div className="st-chat-panel st-panel">
            <div className="st-chat-header">
                <span style={{fontWeight:600, color:'#4facfe'}}>AI Co-Pilot</span>
                <button onClick={() => setShowChat(false)} style={{background:'none',border:'none',color:'#fff',cursor:'pointer'}}><X size={18} /></button>
            </div>
            <div className="st-chat-history">
                {chatMessages.map((msg, idx) => (
                    <div key={idx} className={`st-chat-msg ${msg.sender === 'user' ? 'st-chat-user' : 'st-chat-ai'}`}>
                        {msg.loading ? <div className="st-typing"><span></span><span></span><span></span></div> : <span dangerouslySetInnerHTML={{__html: msg.text}} />}
                    </div>
                ))}
            </div>
            <div className="st-chat-input-area">
                <input 
                    type="text" value={chatInput} onChange={e => setChatInput(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && sendChatMessage()}
                    placeholder="Command..." className="st-chat-input"
                />
                <button onClick={sendChatMessage} className="st-chat-send"><Send size={16} /></button>
            </div>
        </div>
      )}
    </div>
  );
};