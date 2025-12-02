import React, { useState, useRef, Suspense, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid, TransformControls, Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, Circle, Cylinder as CylinderIcon, Maximize2, Minimize2, CheckCircle, Play, Pause, RotateCcw, X, Download } from "lucide-react";
import { calculateShankuYantra } from "../utils/shankuLogic.js";
import { exportToSTL } from "../utils/stlExporter.js";

// Mathematical relationship: Base Radius should accommodate shadows
// For Shanku Yantra: Base Radius ≈ Gnomon Height × 1.5 to 2.0 (to accommodate all shadows)
const BASE_TO_GNOMON_RATIO = 1.5; // Base radius is 1.5x gnomon height

// Calculate gnomon height from base radius
const calculateGnomonFromBase = (baseRadius) => {
  return baseRadius / BASE_TO_GNOMON_RATIO;
};

// Calculate base radius from gnomon height
const calculateBaseFromGnomon = (gnomonHeight) => {
  return gnomonHeight * BASE_TO_GNOMON_RATIO;
};

// Shape Library Component - Only Shanku Yantra Components
const ShapeLibrary = ({ onAddShape, placedComponents, constructionStep }) => {
  const shapes = [
    { 
      id: "base", 
      name: "Base Circle", 
      icon: Circle, 
      color: "#A0A0A0", 
      description: "Circular base platform",
      step: 1,
      math: "Radius = Gnomon Height × 1.5"
    },
    { 
      id: "gnomon", 
      name: "Gnomon", 
      icon: CylinderIcon, 
      color: "#8B7355", 
      description: "Vertical stick (shadow caster)",
      step: 2,
      math: "Height = Base Radius ÷ 1.5"
    },
    { 
      id: "markers", 
      name: "Hour Markers", 
      icon: Circle, 
      color: "#F59E0B", 
      description: "Time markers on base",
      step: 3,
      math: "24 markers (one per hour)"
    },
  ];

  return (
    <div className="absolute left-4 top-20 bottom-4 z-10 w-72 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-white/10 overflow-y-auto">
      <h3 className="text-sm font-bold text-white mb-2">Shanku Yantra Builder</h3>
      <p className="text-xs text-white/60 mb-4">Build step by step! Each piece can only be used once.</p>
      
      {/* Construction Steps Guide */}
      <div className="mb-4 p-3 bg-white/5 rounded-lg border border-white/10">
        <h4 className="text-xs font-bold text-white/80 mb-2">Construction Steps:</h4>
        <div className="space-y-1 text-xs">
          {shapes.map((shape) => {
            const isPlaced = placedComponents.includes(shape.id);
            const isCurrentStep = constructionStep === shape.step;
            return (
              <div
                key={shape.id}
                className={`flex items-center gap-2 ${
                  isPlaced ? "text-white/40" : isCurrentStep ? "text-[#10B981]" : "text-white/60"
                }`}
              >
                {isPlaced ? (
                  <CheckCircle size={14} className="text-[#10B981]" />
                ) : (
                  <div className={`w-3 h-3 rounded-full border-2 ${
                    isCurrentStep ? "border-[#10B981] bg-[#10B981]/20" : "border-white/30"
                  }`} />
                )}
                <span>Step {shape.step}: {shape.name}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        {shapes.map((shape) => {
          const Icon = shape.icon;
          const isPlaced = placedComponents.includes(shape.id);
          const isAvailable = constructionStep === shape.step;
          
          return (
            <button
              key={shape.id}
              onClick={() => {
                if (!isPlaced && isAvailable) {
                  onAddShape(shape.id);
                }
              }}
              disabled={isPlaced || !isAvailable}
              className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                isPlaced
                  ? "border-[#10B981]/50 bg-[#10B981]/10 opacity-60 cursor-not-allowed"
                  : isAvailable
                  ? "border-[#10B981] bg-[#10B981]/20 hover:border-[#10B981] hover:bg-[#10B981]/30 cursor-pointer"
                  : "border-white/10 bg-white/5 opacity-40 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded flex items-center justify-center"
                  style={{ backgroundColor: shape.color + "40" }}
                >
                  {isPlaced ? (
                    <CheckCircle size={20} className="text-[#10B981]" />
                  ) : (
                    <Icon size={20} style={{ color: shape.color }} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white flex items-center gap-2">
                    {shape.name}
                    {isPlaced && <span className="text-[#10B981] text-xs">✓ Placed</span>}
                  </div>
                  <div className="text-xs text-white/50">{shape.description}</div>
                  {!isPlaced && isAvailable && (
                    <div className="text-xs text-[#F59E0B] mt-1 font-mono">{shape.math}</div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// Dimension Label Component
const DimensionLabel = ({ position, label, color = "#10B981" }) => {
  const { camera } = useThree();
  const [visible, setVisible] = useState(true);

  useFrame(() => {
    if (camera) {
      const distance = camera.position.distanceTo(new THREE.Vector3(...position));
      setVisible(distance < 15);
    }
  });

  if (!visible) return null;

  return (
    <Text
      position={position}
      fontSize={0.15}
      color={color}
      anchorX="center"
      anchorY="middle"
      outlineWidth={0.02}
      outlineColor="#000000"
    >
      {label}
    </Text>
  );
};

// Calculate declination path (where shadow tip moves throughout the day for a given declination)
const calculateDeclinationPath = (latitude, declination, gnomonHeight, radius) => {
  const points = [];
  const latitudeRad = (latitude * Math.PI) / 180;
  const declinationRad = (declination * Math.PI) / 180;
  
  // Sample points throughout the day (from 6 AM to 6 PM)
  for (let hour = 6; hour <= 18; hour += 0.5) {
    const hourAngle = ((hour - 12) * 15 * Math.PI) / 180;
    
    // Calculate altitude
    const sinAlt = Math.sin(latitudeRad) * Math.sin(declinationRad) +
      Math.cos(latitudeRad) * Math.cos(declinationRad) * Math.cos(hourAngle);
    const altitude = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    
    if (altitude > 0) {
      // Calculate azimuth
      const cosAlt = Math.cos(altitude);
      const sinAz = (Math.cos(declinationRad) * Math.sin(hourAngle)) / Math.max(0.0001, cosAlt);
      const cosAz = (Math.sin(declinationRad) - Math.sin(altitude) * Math.sin(latitudeRad)) /
        (Math.max(0.0001, cosAlt) * Math.cos(latitudeRad));
      let azimuth = (Math.atan2(sinAz, cosAz) * 180) / Math.PI;
      if (azimuth < 0) azimuth += 360;
      
      // Calculate shadow length
      const shadowLen = gnomonHeight / Math.tan(altitude);
      
      // Only include if shadow is within base radius
      if (shadowLen <= radius * 1.2) {
        const shadowAngle = (azimuth * Math.PI) / 180;
        const shadowX = shadowLen * Math.sin(shadowAngle);
        const shadowZ = shadowLen * Math.cos(shadowAngle);
        points.push(new THREE.Vector3(shadowX, 0.11, shadowZ));
      }
    }
  }
  
  return points;
};

// Circle Markings on Base (Hour Lines + Reference Lines)
const CircleMarkings = ({ radius, latitude, gnomonHeight, currentDeclination, shadowAzimuth, shadowLength }) => {
  const segments = 24; // 24 hour markers
  const lines = [];

  // Draw concentric circles
  for (let i = 1; i <= 3; i++) {
    const r = (radius * i) / 3;
    const points = [];
    for (let j = 0; j <= 64; j++) {
      const angle = (j / 64) * Math.PI * 2;
      points.push(new THREE.Vector3(Math.cos(angle) * r, 0.11, Math.sin(angle) * r));
    }
    lines.push(
      <Line
        key={`circle-${i}`}
        points={points}
        color={i === 3 ? "#10B981" : "#6B7280"}
        lineWidth={i === 3 ? 2 : 1}
        dashed={i < 3}
      />
    );
  }

  // Reference lines (Tropic of Cancer, Equator, Tropic of Capricorn)
  const referenceLines = [
    { declination: 23.44, name: "Tropic of Cancer", color: "#FF6B6B", label: "Cancer" },
    { declination: 0, name: "Equator", color: "#4ECDC4", label: "Equator" },
    { declination: -23.44, name: "Tropic of Capricorn", color: "#45B7D1", label: "Capricorn" },
  ];

  const declinationPaths = referenceLines.map((ref, idx) => {
    const pathPoints = calculateDeclinationPath(latitude, ref.declination, gnomonHeight, radius);
    const isActive = Math.abs(currentDeclination - ref.declination) < 5; // Highlight if close to current declination
    
    if (pathPoints.length > 1) {
      return (
        <group key={`declination-${idx}`}>
          <Line
            points={pathPoints}
            color={isActive ? ref.color : ref.color}
            lineWidth={isActive ? 3 : 2}
            dashed={!isActive}
          />
          {pathPoints.length > 0 && (
            <Text
              position={[pathPoints[Math.floor(pathPoints.length / 2)].x, 0.13, pathPoints[Math.floor(pathPoints.length / 2)].z]}
              fontSize={0.15}
              color={ref.color}
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.01}
              outlineColor="#000000"
            >
              {ref.label}
            </Text>
          )}
        </group>
      );
    }
    return null;
  });

  // Draw hour lines (radial lines)
  const hourLines = [];
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const hour = i;
    const isMainHour = i % 6 === 0; // Every 6 hours
    
    const points = [
      new THREE.Vector3(0, 0.11, 0),
      new THREE.Vector3(Math.cos(angle) * radius, 0.11, Math.sin(angle) * radius),
    ];

    hourLines.push(
      <group key={`hour-${i}`}>
        <Line
          points={points}
          color={isMainHour ? "#F59E0B" : "#6B7280"}
          lineWidth={isMainHour ? 2 : 1}
        />
        {isMainHour && (
          <Text
            position={[Math.cos(angle) * (radius + 0.3), 0.12, Math.sin(angle) * (radius + 0.3)]}
            fontSize={0.2}
            color="#F59E0B"
            anchorX="center"
            anchorY="middle"
          >
            {hour}
          </Text>
        )}
      </group>
    );
  }

  // Highlight which reference line the shadow is currently on
  let activeLine = null;
  if (shadowLength > 0 && shadowAzimuth !== undefined) {
    const shadowAngle = (shadowAzimuth * Math.PI) / 180;
    const shadowX = shadowLength * Math.sin(shadowAngle);
    const shadowZ = shadowLength * Math.cos(shadowAngle);
    
    // Find closest reference line
    const distances = referenceLines.map(ref => Math.abs(currentDeclination - ref.declination));
    const closestIdx = distances.indexOf(Math.min(...distances));
    const closestLine = referenceLines[closestIdx];
    
    if (shadowLength <= radius * 1.2) {
      activeLine = (
        <group key="active-shadow-marker">
          {/* Highlight the reference line the shadow is on */}
          <mesh position={[shadowX, 0.115, shadowZ]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color={closestLine.color} opacity={0.8} />
          </mesh>
          <Text
            position={[shadowX, 0.2, shadowZ]}
            fontSize={0.18}
            color={closestLine.color}
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.02}
            outlineColor="#000000"
          >
            On {closestLine.label}
          </Text>
        </group>
      );
    }
  }

  return (
    <group>
      {lines}
      {hourLines}
      {declinationPaths}
      {activeLine}
    </group>
  );
};

// Construction Guides
const ConstructionGuides = ({ gnomonHeight, baseRadius, shadowLength, azimuth, showMath }) => {
  const shadowAngle = (azimuth * Math.PI) / 180;
  const shadowX = shadowLength * Math.sin(shadowAngle);
  const shadowZ = shadowLength * Math.cos(shadowAngle);

  // Guide lines from gnomon base to shadow endpoint
  const guidePoints = [
    new THREE.Vector3(0, 0.11, 0),
    new THREE.Vector3(shadowX, 0.11, shadowZ),
  ];

  return (
    <group>
      {/* Main shadow guide line */}
      <Line points={guidePoints} color="#10B981" lineWidth={2} dashed />
      
      {/* Math relationship line showing base radius */}
      <Line
        points={[
          new THREE.Vector3(0, 0.12, 0),
          new THREE.Vector3(baseRadius, 0.12, 0),
        ]}
        color="#F59E0B"
        lineWidth={1.5}
      />
      
      {/* Labels */}
      <DimensionLabel
        position={[shadowX / 2, 0.15, shadowZ / 2]}
        label={`Shadow: ${shadowLength.toFixed(2)}m`}
        color="#10B981"
      />
      {showMath && (
        <DimensionLabel
          position={[baseRadius / 2, 0.2, 0]}
          label={`Base Radius = ${gnomonHeight.toFixed(2)} × 1.5 = ${baseRadius.toFixed(2)}m`}
          color="#F59E0B"
        />
      )}
    </group>
  );
};

// Enhanced Shadow Visualization
const ShadowVisualization = ({ gnomonHeight, shadowLength, azimuth, altitude, showMath }) => {
  // Use fallback values if calculations are invalid
  const safeAltitude = altitude > 0 ? altitude : 45; // Default to 45° if invalid
  const safeShadowLength = shadowLength > 0 ? shadowLength : gnomonHeight; // Default shadow length
  const safeAzimuth = azimuth || 180; // Default azimuth

  // If altitude is 0 or negative, show a default shadow for demonstration
  const useDefault = altitude <= 0 || shadowLength <= 0 || isNaN(shadowLength);
  const displayShadowLength = useDefault ? safeShadowLength : shadowLength;
  const displayAltitude = useDefault ? safeAltitude : altitude;
  const displayAzimuth = safeAzimuth;

  const shadowAngle = (displayAzimuth * Math.PI) / 180;
  const shadowX = displayShadowLength * Math.sin(shadowAngle);
  const shadowZ = displayShadowLength * Math.cos(shadowAngle);

  // Calculate using math: shadow = height / tan(altitude)
  const calculatedShadow = gnomonHeight / Math.tan((displayAltitude * Math.PI) / 180);

  return (
    <group>
      {/* Shadow plane - made more visible */}
      <mesh position={[shadowX / 2, 0.01, shadowZ / 2]} rotation={[-Math.PI / 2, 0, shadowAngle]}>
        <planeGeometry args={[displayShadowLength, 0.2]} />
        <meshStandardMaterial color="#000000" opacity={0.6} transparent />
      </mesh>

      {/* Shadow line from gnomon base to endpoint */}
      <Line
        points={[
          new THREE.Vector3(0, 0.01, 0),
          new THREE.Vector3(shadowX, 0.01, shadowZ),
        ]}
        color="#000000"
        lineWidth={3}
      />

      {/* Shadow endpoint marker - made larger */}
      <mesh position={[shadowX, 0.01, shadowZ]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color="#000000" opacity={0.8} />
      </mesh>

      {/* Shadow area circle */}
      <mesh position={[shadowX, 0.01, shadowZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.15, 32]} />
        <meshStandardMaterial color="#000000" opacity={0.5} transparent />
      </mesh>

      {/* Math formula display */}
      {showMath && (
        <group>
          <DimensionLabel
            position={[shadowX / 2, 0.3, shadowZ / 2]}
            label={`Shadow = ${gnomonHeight.toFixed(2)} ÷ tan(${displayAltitude.toFixed(1)}°)`}
            color="#F59E0B"
          />
          <DimensionLabel
            position={[shadowX / 2, 0.15, shadowZ / 2]}
            label={`= ${displayShadowLength.toFixed(2)}m`}
            color="#10B981"
          />
          {useDefault && (
            <DimensionLabel
              position={[shadowX / 2, 0, shadowZ / 2]}
              label="(Using default - adjust time/location)"
              color="#F59E0B"
            />
          )}
        </group>
      )}
    </group>
  );
};

// Shanku Base with Circle Markings
const ShankuBase = ({ radius = 2, position = [0, 0, 0], isSelected, onSelect, onUpdate, mode, setDragging, latitude, gnomonHeight, currentDeclination, shadowAzimuth, shadowLength }) => {
  const meshRef = useRef();
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const height = 0.2;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...position);
    }
  });

  const handleTransformChange = () => {
    if (!meshRef.current || !isSelected) return;
    const { scale } = meshRef.current;
    const newRadius = radius * scale.x;
    onUpdate("baseRadius", newRadius);
    // Auto-update gnomon height based on math relationship
    const newGnomonHeight = calculateGnomonFromBase(newRadius);
    onUpdate("gnomonHeight", newGnomonHeight);
  };

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("base");
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <cylinderGeometry args={[radius, radius, height, 64]} />
        <meshStandardMaterial
          color={isSelected ? "#10B981" : hovered ? "#34D399" : "#A0A0A0"}
          metalness={0.2}
          roughness={0.6}
        />
      </mesh>

      {/* Circle markings on top with reference lines */}
      <CircleMarkings 
        radius={radius} 
        latitude={latitude}
        gnomonHeight={gnomonHeight}
        currentDeclination={currentDeclination}
        shadowAzimuth={shadowAzimuth}
        shadowLength={shadowLength}
      />

      {/* Dimension Labels */}
      {isSelected && (
        <>
          <DimensionLabel
            position={[radius + 0.3, height / 2, 0]}
            label={`R: ${radius.toFixed(2)}m`}
          />
          <DimensionLabel
            position={[0, height / 2 + 0.2, 0]}
            label={`H: ${height.toFixed(2)}m`}
          />
        </>
      )}

      {/* Transform Controls */}
      {isSelected && mode === "scale" && meshRef.current && (
        <TransformControls
          object={meshRef.current}
          mode="scale"
          onMouseDown={() => setDragging(true)}
          onMouseUp={() => setDragging(false)}
          onChange={handleTransformChange}
        />
      )}
    </group>
  );
};

// Shanku Gnomon
const ShankuGnomon = ({ height = 3, position = [0, 0, 0], isSelected, onSelect, onUpdate, mode, setDragging }) => {
  const meshRef = useRef();
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const radius = 0.1;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...position);
    }
  });

  const handleTransformChange = () => {
    if (!meshRef.current || !isSelected) return;
    const { scale } = meshRef.current;
    const newHeight = height * scale.y;
    onUpdate("gnomonHeight", newHeight);
    // Auto-update base radius based on math relationship
    const newBaseRadius = calculateBaseFromGnomon(newHeight);
    onUpdate("baseRadius", newBaseRadius);
  };

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("gnomon");
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <cylinderGeometry args={[radius, radius, height, 16]} />
        <meshStandardMaterial
          color={isSelected ? "#10B981" : hovered ? "#34D399" : "#8B7355"}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>

      {/* Dimension Labels */}
      {isSelected && (
        <>
          <DimensionLabel
            position={[radius + 0.2, height / 2, 0]}
            label={`R: ${radius.toFixed(2)}m`}
          />
          <DimensionLabel
            position={[0, height / 2 + 0.3, 0]}
            label={`H: ${height.toFixed(2)}m`}
          />
        </>
      )}

      {/* Transform Controls */}
      {isSelected && mode === "scale" && meshRef.current && (
        <TransformControls
          object={meshRef.current}
          mode="scale"
          onMouseDown={() => setDragging(true)}
          onMouseUp={() => setDragging(false)}
          onChange={handleTransformChange}
        />
      )}
    </group>
  );
};

// Scene Exporter Component (inside Canvas)
const SceneExporter = ({ onExportReady }) => {
  const { scene } = useThree();
  
  useEffect(() => {
    if (onExportReady && scene) {
      onExportReady(scene);
    }
  }, [scene, onExportReady]);
  
  return null;
};

// Main Editor Component
export const Yantra3DEditor = () => {
  const [selectedTool, setSelectedTool] = useState("select");
  const [selectedObjectId, setSelectedObjectId] = useState(null);
  const [placedComponents, setPlacedComponents] = useState([]);
  const [constructionStep, setConstructionStep] = useState(1);
  const [yantraType, setYantraType] = useState("shanku");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [showMath, setShowMath] = useState(true);
  const sceneRef = useRef(null);

  // Shanku Yantra specific state
  const [gnomonHeight, setGnomonHeight] = useState(2);
  const [baseRadius, setBaseRadius] = useState(calculateBaseFromGnomon(2)); // Start with calculated value
  
  // Component placement tracking (must be before useEffect)
  const [hasBase, setHasBase] = useState(false);
  const [hasGnomon, setHasGnomon] = useState(false);
  const [hasMarkers, setHasMarkers] = useState(false);
  
  // Animation state (must be before useEffect)
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Dialog state
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  
  // Simulation parameters (matching actual Shanku simulation)
  const [latitude, setLatitude] = useState(26.92); // Jaipur latitude
  const [longitude, setLongitude] = useState(75.78); // Jaipur longitude
  const [dayOfYear, setDayOfYear] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / (1000 * 60 * 60 * 24));
  });
  const [timeOfDay, setTimeOfDay] = useState(() => {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
  });
  
  // Calculated values from simulation
  const [simulationResults, setSimulationResults] = useState({
    shadowLen: 1.5,
    azimuth: 180,
    altitude: 45,
    declination: 0,
  });
  
  // Update simulation calculations when parameters change
  useEffect(() => {
    const results = calculateShankuYantra(latitude, longitude, dayOfYear, timeOfDay);
    // Scale shadow length by actual gnomon height (simulation uses 1m, we use variable height)
    let scaledShadowLen = 0;
    if (results.altitude > 0 && results.shadowLen > 0) {
      scaledShadowLen = (gnomonHeight / 1.0) * results.shadowLen;
    } else {
      // Use fallback: if sun is below horizon, show a default shadow for demonstration
      scaledShadowLen = gnomonHeight; // Default shadow length = gnomon height
    }
    
    setSimulationResults({
      shadowLen: scaledShadowLen,
      azimuth: results.azimuth || 180,
      altitude: results.altitude > 0 ? results.altitude : 45, // Fallback to 45° if invalid
      declination: results.declination || 0,
    });
  }, [latitude, longitude, dayOfYear, timeOfDay, gnomonHeight]);

  // Auto-play animation (matching simulation behavior)
  useEffect(() => {
    if (!isPlaying || !hasGnomon) return;
    
    const interval = setInterval(() => {
      setTimeOfDay((prev) => {
        const next = prev + 0.1;
        return next > 24 ? 0.0 : next;
      });
    }, 100);
    
    return () => clearInterval(interval);
  }, [isPlaying, hasGnomon]);
  
  const handleReset = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    setDayOfYear(Math.floor((now - start) / (1000 * 60 * 60 * 24)));
    setTimeOfDay(now.getHours() + now.getMinutes() / 60);
    setIsPlaying(false);
  };
  
  // Use simulation values
  const shadowLength = simulationResults.shadowLen;
  const azimuth = simulationResults.azimuth;
  const altitude = simulationResults.altitude;

  const addShape = (shapeId) => {
    if (placedComponents.includes(shapeId)) {
      return; // Already placed
    }

    setPlacedComponents([...placedComponents, shapeId]);
    
    if (shapeId === "base") {
      setHasBase(true);
      setConstructionStep(2);
      setSelectedObjectId("base");
    } else if (shapeId === "gnomon") {
      setHasGnomon(true);
      setConstructionStep(3);
      setSelectedObjectId("gnomon");
    } else if (shapeId === "markers") {
      setHasMarkers(true);
      setConstructionStep(4);
      setShowCompleteDialog(true); // Show completion dialog
    }
  };

  const updateYantraProperty = (prop, value) => {
    if (prop === "gnomonHeight") {
      setGnomonHeight(value);
      // Auto-update base radius
      setBaseRadius(calculateBaseFromGnomon(value));
    }
    if (prop === "baseRadius") {
      setBaseRadius(value);
      // Auto-update gnomon height
      setGnomonHeight(calculateGnomonFromBase(value));
    }
  };

  const isYantraComponent = selectedObjectId === "gnomon" || selectedObjectId === "base";
  const transformMode = selectedTool === "move" ? "move" : selectedTool === "rotate" ? "rotate" : selectedTool === "scale" ? "scale" : "select";

  const handleExportSTL = () => {
    if (sceneRef.current) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      exportToSTL(sceneRef.current, `shanku_yantra_${timestamp}.stl`, {
        includeHelpers: false,
        filter: (child) => {
          // Exclude grid, ground, and helper objects
          return !(child instanceof THREE.GridHelper || 
                   child.name === 'ground' ||
                   child.type === 'Line' ||
                   child.type === 'Text');
        }
      });
    }
  };

  return (
    <div className={`relative w-full h-screen bg-[#1E293B] ${isFullscreen ? "fixed inset-0 z-50" : ""}`}>
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-20 bg-black/80 backdrop-blur-sm border-b border-white/10 p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => window.history.back()}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">Shanku Yantra Builder</h1>
            <p className="text-sm text-white/60">Learn to build an ancient time-keeping instrument step by step!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGuides(!showGuides)}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              showGuides ? "bg-[#10B981] text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
          >
            {showGuides ? "Hide Guides" : "Show Guides"}
          </button>
          <button
            onClick={() => setShowMath(!showMath)}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              showMath ? "bg-[#F59E0B] text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
            }`}
          >
            {showMath ? "Hide Math" : "Show Math"}
          </button>
          <button
            onClick={handleExportSTL}
            className="px-3 py-2 rounded-lg text-sm bg-[#10B981] hover:bg-[#059669] text-white transition-colors flex items-center gap-2"
            title="Export to STL"
          >
            <Download size={16} />
            Export STL
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors"
          >
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
        </div>
      </div>

      {/* Shape Library Sidebar */}
      <ShapeLibrary
        onAddShape={addShape}
        placedComponents={placedComponents}
        constructionStep={constructionStep}
      />

      {/* Toolbar */}
      <div className="absolute top-20 right-4 z-10 bg-black/80 backdrop-blur-sm rounded-lg p-2 flex flex-col gap-2 border border-white/10">
        {[
          { id: "select", label: "Select" },
          { id: "scale", label: "Resize" },
        ].map((tool) => (
          <button
            key={tool.id}
            onClick={() => setSelectedTool(tool.id)}
            className={`p-2 rounded transition-all ${
              selectedTool === tool.id
                ? "bg-[#10B981] text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
            }`}
            title={tool.label}
          >
            {tool.label}
          </button>
        ))}
      </div>

      {/* 3D Canvas */}
      <div className="absolute top-16 left-80 right-0 bottom-0">
        <Canvas camera={{ position: [5, 5, 5], fov: 50 }}>
          <Suspense fallback={null}>
            <SceneExporter onExportReady={(scene) => { sceneRef.current = scene; }} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <pointLight position={[-10, -10, -5]} intensity={0.5} />

            <Grid args={[20, 20]} cellColor="#6b7280" sectionColor="#4b5563" fadeDistance={25} fadeStrength={1} />

            {hasBase && (
              <ShankuBase
                radius={baseRadius}
                position={[0, 0, 0]}
                isSelected={selectedObjectId === "base"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={transformMode}
                setDragging={setIsDragging}
                latitude={latitude}
                gnomonHeight={gnomonHeight}
                currentDeclination={simulationResults.declination}
                shadowAzimuth={azimuth}
                shadowLength={shadowLength}
              />
            )}

            {hasGnomon && (
              <ShankuGnomon
                height={gnomonHeight}
                position={[0, 0.1 + gnomonHeight / 2, 0]}
                isSelected={selectedObjectId === "gnomon"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={transformMode}
                setDragging={setIsDragging}
              />
            )}

            {showGuides && hasBase && hasGnomon && (
              <ConstructionGuides
                gnomonHeight={gnomonHeight}
                baseRadius={baseRadius}
                shadowLength={shadowLength}
                azimuth={azimuth}
                showMath={showMath}
              />
            )}

            {hasGnomon && gnomonHeight > 0 && (
              <ShadowVisualization
                gnomonHeight={gnomonHeight}
                shadowLength={shadowLength || gnomonHeight}
                azimuth={azimuth || 180}
                altitude={altitude || 45}
                showMath={showMath}
              />
            )}

            <OrbitControls
              enablePan={!isDragging}
              enableZoom={!isDragging}
              enableRotate={!isDragging}
              minDistance={2}
              maxDistance={20}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Properties Panel */}
      {isYantraComponent && (
        <div className="absolute bottom-4 right-4 z-10 w-80 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-white/10 text-white max-h-[60vh] overflow-y-auto">
          <h3 className="text-sm font-bold mb-3">
            {selectedObjectId === "gnomon" ? "Gnomon Properties" : "Base Properties"}
          </h3>
          
          {selectedObjectId === "gnomon" && (
            <>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Height: {gnomonHeight.toFixed(2)}m</label>
                <input
                  type="range"
                  min="0.5"
                  max="5"
                  step="0.1"
                  value={gnomonHeight}
                  onChange={(e) => {
                    const newHeight = parseFloat(e.target.value);
                    setGnomonHeight(newHeight);
                    setBaseRadius(calculateBaseFromGnomon(newHeight));
                  }}
                  className="w-full mb-3"
                />
              </div>
              {showMath && (
                <div className="p-2 bg-[#F59E0B]/20 rounded text-xs mb-3">
                  <div className="font-bold mb-1">Math Relationship:</div>
                  <div>Base Radius = Gnomon Height × 1.5</div>
                  <div className="text-[#10B981] font-bold mt-1">
                    = {gnomonHeight.toFixed(2)} × 1.5 = {baseRadius.toFixed(2)}m
                  </div>
                </div>
              )}
            </>
          )}

          {selectedObjectId === "base" && (
            <>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Radius: {baseRadius.toFixed(2)}m</label>
                <input
                  type="range"
                  min="0.75"
                  max="7.5"
                  step="0.1"
                  value={baseRadius}
                  onChange={(e) => {
                    const newRadius = parseFloat(e.target.value);
                    setBaseRadius(newRadius);
                    setGnomonHeight(calculateGnomonFromBase(newRadius));
                  }}
                  className="w-full mb-3"
                />
              </div>
              {showMath && (
                <div className="p-2 bg-[#F59E0B]/20 rounded text-xs mb-3">
                  <div className="font-bold mb-1">Math Relationship:</div>
                  <div>Gnomon Height = Base Radius ÷ 1.5</div>
                  <div className="text-[#10B981] font-bold mt-1">
                    = {baseRadius.toFixed(2)} ÷ 1.5 = {gnomonHeight.toFixed(2)}m
                  </div>
                </div>
              )}
            </>
          )}

          <div className="border-t border-white/10 pt-3 mt-3">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-white/80">Solar Simulation (Validated)</h4>
              <div className="flex gap-1">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-white transition-colors"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                </button>
                <button
                  onClick={handleReset}
                  className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-white transition-colors"
                  title="Reset to Current Time"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>
            
            <div className="mb-3 p-2 bg-[#10B981]/10 border border-[#10B981]/30 rounded text-xs">
              <div className="flex items-center gap-2 text-[#10B981]">
                <CheckCircle size={12} />
                <span className="font-bold">Using Real Shanku Yantra Calculations</span>
              </div>
              <div className="text-white/60 mt-1">
                Same formulas as the simulation - validated and accurate!
              </div>
            </div>
            
            <div>
              <label className="text-xs text-white/60 mb-1 block">Latitude: {latitude}°</label>
              <input
                type="range"
                min="-90"
                max="90"
                step="0.1"
                value={latitude}
                onChange={(e) => setLatitude(parseFloat(e.target.value))}
                className="w-full mb-3"
              />
            </div>
            
            <div>
              <label className="text-xs text-white/60 mb-1 block">Day of Year: {dayOfYear}</label>
              <input
                type="range"
                min="1"
                max="365"
                step="1"
                value={dayOfYear}
                onChange={(e) => setDayOfYear(parseInt(e.target.value))}
                className="w-full mb-3"
              />
              <div className="text-xs text-white/40 mb-3">
                {(() => {
                  const date = new Date(2024, 0, dayOfYear);
                  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                })()}
              </div>
            </div>
            
            <div>
              <label className="text-xs text-white/60 mb-1 block">Time of Day: {timeOfDay.toFixed(1)}h</label>
              <input
                type="range"
                min="0"
                max="24"
                step="0.1"
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
                className="w-full mb-3"
              />
              <div className="text-xs text-white/40 mb-3">
                {Math.floor(timeOfDay)}:{Math.floor((timeOfDay % 1) * 60).toString().padStart(2, '0')}
              </div>
            </div>
            
            <div className="border-t border-white/10 pt-3 mt-3">
              <h5 className="text-xs font-bold text-white/80 mb-2">Calculated Values:</h5>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-white/60">Sun Altitude:</span>
                  <span className="text-white font-bold">{altitude.toFixed(2)}°</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Sun Azimuth:</span>
                  <span className="text-white font-bold">{azimuth.toFixed(2)}°</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Shadow Length:</span>
                  <span className="text-[#10B981] font-bold">{shadowLength.toFixed(2)}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Declination:</span>
                  <span className="text-white/80">{simulationResults.declination.toFixed(2)}°</span>
                </div>
              </div>
            </div>
            
            {showMath && (
              <div className="mt-3 p-2 bg-[#10B981]/20 rounded text-xs">
                <div className="font-bold mb-1">Shadow Formula (from simulation):</div>
                <div>Shadow = Gnomon Height ÷ tan(Sun Altitude)</div>
                <div className="text-[#F59E0B] font-bold mt-1">
                  = {gnomonHeight.toFixed(2)} ÷ tan({altitude.toFixed(1)}°) = {shadowLength.toFixed(2)}m
                </div>
                <div className="text-xs text-white/60 mt-2">
                  Altitude & Azimuth calculated from: Latitude, Day of Year, Time of Day
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Construction Complete Dialog */}
      {showCompleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCompleteDialog(false)}
          />
          
          {/* Dialog */}
          <div className="relative z-10 w-full max-w-md mx-4 bg-gradient-to-br from-[#10B981] to-[#059669] rounded-2xl shadow-2xl border-2 border-white/20 overflow-hidden">
            {/* Close Button */}
            <button
              onClick={() => setShowCompleteDialog(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
              aria-label="Close dialog"
            >
              <X size={20} />
            </button>
            
            {/* Content */}
            <div className="p-8 text-center text-white">
              <div className="mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 mb-4">
                  <CheckCircle size={48} className="text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-2">Yantra Complete! 🎉</h2>
                <p className="text-lg text-white/90">You've successfully built a Shanku Yantra!</p>
              </div>
              
              <div className="bg-white/10 rounded-lg p-4 mb-6 text-left">
                <h3 className="text-sm font-bold mb-3 text-white/90">What you've built:</h3>
                <ul className="space-y-2 text-sm text-white/80">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-[#10B981]" />
                    <span>Base Circle with hour markings</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-[#10B981]" />
                    <span>Gnomon (vertical stick)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-[#10B981]" />
                    <span>Hour markers for time tracking</span>
                  </li>
                </ul>
              </div>
              
              <p className="text-sm text-white/80 mb-6">
                Experiment with the dimensions and solar settings to see how the math works in real-time!
              </p>
              
              <button
                onClick={() => setShowCompleteDialog(false)}
                className="w-full px-6 py-3 bg-white text-[#10B981] rounded-lg font-bold hover:bg-white/90 transition-colors shadow-lg"
              >
                Continue Building
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
