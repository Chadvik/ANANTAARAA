import React, { useState, useRef, Suspense, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid, TransformControls, Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, Circle, Cylinder as CylinderIcon, Maximize2, Minimize2, CheckCircle, Play, Pause, RotateCcw, X, Download, Box } from "lucide-react";
import { calculateShankuYantra } from "../utils/shankuLogic.js";
import { exportToSTL } from "../utils/stlExporter.js";

// Mathematical relationships for Nadi Valaya Yantra
// Drum radius and length are independent
// Base width = Drum Length + 4 cm (for stability)
// Base height = 14 cm (standard)
const BASE_WIDTH_OFFSET = 4; // Extra width beyond drum length
const BASE_HEIGHT_STANDARD = 14;

// Shape Library Component - Nadi Valaya Components
const ShapeLibrary = ({ onAddShape, placedComponents, constructionStep }) => {
  const shapes = [
    { 
      id: "base", 
      name: "Base Platform", 
      icon: Box, 
      color: "#A04030", 
      description: "Rectangular stone base",
      step: 1,
      math: "Width = Drum Length + 4 cm"
    },
    { 
      id: "drum", 
      name: "Cylindrical Drum", 
      icon: CylinderIcon, 
      color: "#A04030", 
      description: "Main cylindrical body (sheared by latitude)",
      step: 2,
      math: "Shear = Length × tan(λ)"
    },
    { 
      id: "northDial", 
      name: "North Dial Face", 
      icon: Circle, 
      color: "#F8FAFC", 
      description: "Northern equinoctial dial",
      step: 3,
      math: "Ellipse Scale = 1 / cos(λ)"
    },
    { 
      id: "southDial", 
      name: "South Dial Face", 
      icon: Circle, 
      color: "#F8FAFC", 
      description: "Southern equinoctial dial",
      step: 4,
      math: "Rotated 180° from North"
    },
    { 
      id: "gnomons", 
      name: "Gnomon Pins", 
      icon: CylinderIcon, 
      color: "#64748B", 
      description: "Two shadow-casting pins",
      step: 5,
      math: "Length = 5 cm, ⊥ to dial face"
    },
  ];

  return (
    <div className="absolute left-4 top-20 bottom-4 z-10 w-72 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-white/10 overflow-y-auto">
      <h3 className="text-sm font-bold text-white mb-2">Nadi Valaya Yantra Builder</h3>
      <p className="text-xs text-white/60 mb-4">Build step by step! Each piece can only be used once.</p>
      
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
                  isPlaced ? "text-white/40" : isCurrentStep ? "text-[#D4AF37]" : "text-white/60"
                }`}
              >
                {isPlaced ? (
                  <CheckCircle size={14} className="text-[#D4AF37]" />
                ) : (
                  <div className={`w-3 h-3 rounded-full border-2 ${
                    isCurrentStep ? "border-[#D4AF37] bg-[#D4AF37]/20" : "border-white/30"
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
                  ? "border-[#D4AF37]/50 bg-[#D4AF37]/10 opacity-60 cursor-not-allowed"
                  : isAvailable
                  ? "border-[#D4AF37] bg-[#D4AF37]/20 hover:border-[#D4AF37] hover:bg-[#D4AF37]/30 cursor-pointer"
                  : "border-white/10 bg-white/5 opacity-40 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded flex items-center justify-center"
                  style={{ backgroundColor: shape.color + "40" }}
                >
                  {isPlaced ? (
                    <CheckCircle size={20} className="text-[#D4AF37]" />
                  ) : (
                    <Icon size={20} style={{ color: shape.color }} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white flex items-center gap-2">
                    {shape.name}
                    {isPlaced && <span className="text-[#D4AF37] text-xs">✓ Placed</span>}
                  </div>
                  <div className="text-xs text-white/50">{shape.description}</div>
                  {!isPlaced && isAvailable && (
                    <div className="text-xs text-[#D4AF37] mt-1 font-mono">{shape.math}</div>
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
const DimensionLabel = ({ position, label, color = "#D4AF37" }) => {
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

// Base Platform Component
const NadiBase = ({ width, height, position, isSelected, onSelect, onUpdate, mode, setDragging, latitude, drumLength }) => {
  const meshRef = useRef();
  const [localWidth, setLocalWidth] = useState(width);
  const [localHeight, setLocalHeight] = useState(height);

  useEffect(() => {
    setLocalWidth(width);
    setLocalHeight(height);
  }, [width, height]);

  return (
    <group position={position}>
      <TransformControls
        object={meshRef}
        mode={mode === "scale" ? "scale" : "translate"}
        enabled={isSelected && mode !== "select"}
        onMouseDown={() => setDragging(true)}
        onMouseUp={() => setDragging(false)}
        onObjectChange={(e) => {
          if (mode === "scale" && meshRef.current) {
            const scale = meshRef.current.scale;
            const newWidth = localWidth * scale.x;
            const newHeight = localHeight * scale.y;
            setLocalWidth(newWidth);
            setLocalHeight(newHeight);
            onUpdate("baseWidth", newWidth);
            onUpdate("baseHeight", newHeight);
            meshRef.current.scale.set(1, 1, 1);
          }
        }}
      />
      <mesh
        ref={meshRef}
        position={[0, height / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("base");
        }}
        onPointerMissed={() => onSelect(null)}
      >
        <boxGeometry args={[localWidth, localHeight, 2.5]} />
        <meshStandardMaterial 
          color={0xa04030} 
          roughness={0.8}
          metalness={0.0}
        />
      </mesh>
      {isSelected && (
        <DimensionLabel
          position={[0, localHeight + 0.5, 0]}
          label={`Base: ${localWidth.toFixed(1)} × ${localHeight.toFixed(1)} cm`}
          color="#D4AF37"
        />
      )}
    </group>
  );
};

// Cylindrical Drum Component (with shear)
const NadiDrum = ({ radius, length, position, isSelected, onSelect, onUpdate, mode, setDragging, latitude }) => {
  const meshRef = useRef();
  const [localRadius, setLocalRadius] = useState(radius);
  const [localLength, setLocalLength] = useState(length);
  const latRad = (latitude * Math.PI) / 180;
  const shear = localLength * Math.tan(latRad);

  useEffect(() => {
    setLocalRadius(radius);
    setLocalLength(length);
  }, [radius, length]);

  // Create sheared cylinder geometry
  const geometry = useMemo(() => {
    const geo = new THREE.CylinderGeometry(localRadius, localRadius, localLength, 64, 1, false);
    const positions = geo.attributes.position;
    const origPositions = positions.clone();
    
    // Apply shear transformation
    for (let i = 0; i < positions.count; i++) {
      const y = origPositions.getY(i);
      const z = origPositions.getZ(i);
      const shearOffset = -z * Math.tan(latRad);
      positions.setY(i, y + shearOffset);
    }
    positions.needsUpdate = true;
    geo.computeVertexNormals();
    
    return geo;
  }, [localRadius, localLength, latRad]);

  return (
    <group position={position} rotation={[Math.PI / 2, 0, 0]}>
      <TransformControls
        object={meshRef}
        mode={mode === "scale" ? "scale" : "translate"}
        enabled={isSelected && mode !== "select"}
        onMouseDown={() => setDragging(true)}
        onMouseUp={() => setDragging(false)}
        onObjectChange={(e) => {
          if (mode === "scale" && meshRef.current) {
            const scale = meshRef.current.scale;
            const newRadius = localRadius * scale.x;
            const newLength = localLength * scale.y;
            setLocalRadius(newRadius);
            setLocalLength(newLength);
            onUpdate("drumRadius", newRadius);
            onUpdate("drumLength", newLength);
            meshRef.current.scale.set(1, 1, 1);
          }
        }}
      />
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("drum");
        }}
        onPointerMissed={() => onSelect(null)}
        geometry={geometry}
      >
        <meshStandardMaterial 
          color={0xa04030} 
          roughness={0.8}
          metalness={0.0}
        />
      </mesh>
      {isSelected && (
        <>
          <DimensionLabel
            position={[0, localLength / 2 + 1, 0]}
            label={`Drum: R=${localRadius.toFixed(1)} L=${localLength.toFixed(1)} cm`}
            color="#D4AF37"
          />
          <DimensionLabel
            position={[0, -localLength / 2 - 1, 0]}
            label={`Shear: ${shear.toFixed(1)} cm (tan(${latitude.toFixed(1)}°))`}
            color="#3B82F6"
          />
        </>
      )}
    </group>
  );
};

// Dial Face Component
const NadiDial = ({ radius, position, rotation, isSelected, onSelect, isNorth, latitude }) => {
  const latRad = (latitude * Math.PI) / 180;
  const ellipseScale = 1 / Math.max(0.01, Math.cos(latRad));

  return (
    <group position={position} rotation={rotation}>
      <mesh
        onClick={(e) => {
          e.stopPropagation();
          onSelect(isNorth ? "northDial" : "southDial");
        }}
        onPointerMissed={() => onSelect(null)}
        scale={[1, 1, ellipseScale]}
      >
        <cylinderGeometry args={[radius, radius, 0.1, 64]} />
        <meshStandardMaterial 
          color={0xf8fafc} 
          roughness={0.2}
          metalness={0.1}
        />
      </mesh>
      
      {/* Hour marks */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 15 - 90) * Math.PI / 180;
        const isMainHour = i % 3 === 0;
        const markLength = isMainHour ? 0.3 : 0.15;
        const x1 = radius * 0.9 * Math.cos(angle);
        const z1 = radius * 0.9 * Math.sin(angle);
        const x2 = radius * Math.cos(angle);
        const z2 = radius * Math.sin(angle);
        
        return (
          <group key={i}>
            <Line
              points={[
                new THREE.Vector3(x1, 0.05, z1),
                new THREE.Vector3(x2, 0.05, z2)
              ]}
              color={isMainHour ? "#1E293B" : "#94A3B8"}
              lineWidth={isMainHour ? 2 : 1}
            />
            {isMainHour && (
              <Text
                position={[radius * 0.75 * Math.cos(angle), 0.06, radius * 0.75 * Math.sin(angle)]}
                fontSize={0.15}
                color="#1E293B"
                anchorX="center"
                anchorY="middle"
              >
                {i === 0 ? 12 : i / 3}
              </Text>
            )}
          </group>
        );
      })}
      
      {isSelected && (
        <DimensionLabel
          position={[0, 0.2, 0]}
          label={`${isNorth ? 'North' : 'South'} Dial: R=${radius.toFixed(1)} cm, Scale=${ellipseScale.toFixed(2)}`}
          color="#D4AF37"
        />
      )}
    </group>
  );
};

// Gnomon Pin Component
const NadiGnomon = ({ length, position, rotation, isSelected, onSelect, onUpdate, mode, setDragging, isNorth }) => {
  const meshRef = useRef();
  const [localLength, setLocalLength] = useState(length);

  useEffect(() => {
    setLocalLength(length);
  }, [length]);

  return (
    <group position={position} rotation={rotation}>
      <TransformControls
        object={meshRef}
        mode={mode === "scale" ? "scale" : "translate"}
        enabled={isSelected && mode !== "select"}
        onMouseDown={() => setDragging(true)}
        onMouseUp={() => setDragging(false)}
        onObjectChange={(e) => {
          if (mode === "scale" && meshRef.current) {
            const scale = meshRef.current.scale;
            const newLength = localLength * scale.y;
            setLocalLength(newLength);
            onUpdate(isNorth ? "northGnomonLength" : "southGnomonLength", newLength);
            meshRef.current.scale.set(1, 1, 1);
          }
        }}
      />
      <mesh
        ref={meshRef}
        position={[0, localLength / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(isNorth ? "northGnomon" : "southGnomon");
        }}
        onPointerMissed={() => onSelect(null)}
      >
        <cylinderGeometry args={[0.08, 0.08, localLength, 16]} />
        <meshStandardMaterial 
          color={0x64748b} 
          roughness={0.3}
          metalness={0.8}
        />
      </mesh>
      {isSelected && (
        <DimensionLabel
          position={[0, localLength + 0.3, 0]}
          label={`${isNorth ? 'North' : 'South'} Gnomon: ${localLength.toFixed(1)} cm`}
          color="#D4AF37"
        />
      )}
    </group>
  );
};

// Scene Exporter Component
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
export const NadiValaya3DEditor = () => {
  const [selectedTool, setSelectedTool] = useState("select");
  const [selectedObjectId, setSelectedObjectId] = useState(null);
  const [placedComponents, setPlacedComponents] = useState([]);
  const [constructionStep, setConstructionStep] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [showMath, setShowMath] = useState(true);
  const sceneRef = useRef(null);

  // Nadi Valaya specific state
  const [drumRadius, setDrumRadius] = useState(4);
  const [drumLength, setDrumLength] = useState(15);
  const [baseWidth, setBaseWidth] = useState(drumLength + BASE_WIDTH_OFFSET);
  const [baseHeight, setBaseHeight] = useState(BASE_HEIGHT_STANDARD);
  const [gnomonLength, setGnomonLength] = useState(5);
  
  // Component placement tracking
  const [hasBase, setHasBase] = useState(false);
  const [hasDrum, setHasDrum] = useState(false);
  const [hasNorthDial, setHasNorthDial] = useState(false);
  const [hasSouthDial, setHasSouthDial] = useState(false);
  const [hasGnomons, setHasGnomons] = useState(false);
  
  // Animation state
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Dialog state
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  
  // Simulation parameters
  const [latitude, setLatitude] = useState(26.92);
  const [longitude, setLongitude] = useState(75.78);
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

  // Update simulation calculations
  useEffect(() => {
    const results = calculateShankuYantra(latitude, longitude, dayOfYear, timeOfDay);
    setSimulationResults({
      shadowLen: results.shadowLen || 1.5,
      azimuth: results.azimuth || 180,
      altitude: results.altitude > 0 ? results.altitude : 45,
      declination: results.declination || 0,
    });
  }, [latitude, longitude, dayOfYear, timeOfDay]);

  // Auto-update base width when drum length changes
  useEffect(() => {
    setBaseWidth(drumLength + BASE_WIDTH_OFFSET);
  }, [drumLength]);

  // Auto-play animation
  useEffect(() => {
    if (!isPlaying || !hasGnomons) return;
    
    const interval = setInterval(() => {
      setTimeOfDay((prev) => {
        const next = prev + 0.1;
        return next > 24 ? 0.0 : next;
      });
    }, 100);
    
    return () => clearInterval(interval);
  }, [isPlaying, hasGnomons]);
  
  const handleReset = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    setDayOfYear(Math.floor((now - start) / (1000 * 60 * 60 * 24)));
    setTimeOfDay(now.getHours() + now.getMinutes() / 60);
    setIsPlaying(false);
  };

  const addShape = (shapeId) => {
    if (placedComponents.includes(shapeId)) {
      return;
    }

    setPlacedComponents([...placedComponents, shapeId]);
    
    if (shapeId === "base") {
      setHasBase(true);
      setConstructionStep(2);
      setSelectedObjectId("base");
    } else if (shapeId === "drum") {
      setHasDrum(true);
      setConstructionStep(3);
      setSelectedObjectId("drum");
    } else if (shapeId === "northDial") {
      setHasNorthDial(true);
      setConstructionStep(4);
      setSelectedObjectId("northDial");
    } else if (shapeId === "southDial") {
      setHasSouthDial(true);
      setConstructionStep(5);
      setSelectedObjectId("southDial");
    } else if (shapeId === "gnomons") {
      setHasGnomons(true);
      setConstructionStep(6);
      setShowCompleteDialog(true);
    }
  };

  const updateYantraProperty = (prop, value) => {
    if (prop === "drumRadius") {
      setDrumRadius(value);
    } else if (prop === "drumLength") {
      setDrumLength(value);
    } else if (prop === "baseWidth") {
      setBaseWidth(value);
    } else if (prop === "baseHeight") {
      setBaseHeight(value);
    } else if (prop === "northGnomonLength" || prop === "southGnomonLength") {
      setGnomonLength(value);
    }
  };

  const transformMode = selectedTool === "scale" ? "scale" : "select";

  const handleExportSTL = () => {
    if (sceneRef.current) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      exportToSTL(sceneRef.current, `nadi_valaya_yantra_${timestamp}.stl`, {
        includeHelpers: false,
        filter: (child) => {
          return !(child instanceof THREE.GridHelper || 
                   child.name === 'ground' ||
                   child.type === 'Line' ||
                   child.type === 'Text');
        }
      });
    }
  };

  // Calculate dial positions and rotations based on latitude
  const latRad = (latitude * Math.PI) / 180;
  const commonTilt = latRad - Math.PI / 2;
  const zOffset = 0.06;
  const drumCenterY = baseHeight + drumLength / 2;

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
            <h1 className="text-xl font-bold text-white">Nadi Valaya Yantra Builder</h1>
            <p className="text-sm text-white/60">Build an equinoctial dial step by step!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGuides(!showGuides)}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              showGuides ? "bg-[#D4AF37] text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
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
            className="px-3 py-2 rounded-lg text-sm bg-[#D4AF37] hover:bg-[#B5952F] text-white transition-colors flex items-center gap-2"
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

      {/* Parameters Panel */}
      <div className="absolute right-4 top-20 bottom-4 z-10 w-80 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-white/10 overflow-y-auto">
        <h3 className="text-sm font-bold text-white mb-4">Parameters</h3>
        
        <div className="space-y-4">
          <div>
            <label className="text-xs text-white/60 mb-1 block">Latitude (°)</label>
            <input
              type="number"
              value={latitude}
              onChange={(e) => setLatitude(parseFloat(e.target.value) || 26.92)}
              step="0.1"
              className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-white"
            />
          </div>

          {hasDrum && (
            <>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Drum Radius (cm)</label>
                <input
                  type="number"
                  value={drumRadius}
                  onChange={(e) => setDrumRadius(parseFloat(e.target.value) || 4)}
                  step="0.5"
                  className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Drum Length (cm)</label>
                <input
                  type="number"
                  value={drumLength}
                  onChange={(e) => setDrumLength(parseFloat(e.target.value) || 15)}
                  step="1"
                  className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-white"
                />
              </div>
            </>
          )}

          {hasBase && (
            <>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Base Width (cm)</label>
                <input
                  type="number"
                  value={baseWidth}
                  onChange={(e) => setBaseWidth(parseFloat(e.target.value) || drumLength + 4)}
                  step="1"
                  className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Base Height (cm)</label>
                <input
                  type="number"
                  value={baseHeight}
                  onChange={(e) => setBaseHeight(parseFloat(e.target.value) || 14)}
                  step="1"
                  className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-white"
                />
              </div>
            </>
          )}

          {hasGnomons && (
            <div>
              <label className="text-xs text-white/60 mb-1 block">Gnomon Length (cm)</label>
              <input
                type="number"
                value={gnomonLength}
                onChange={(e) => setGnomonLength(parseFloat(e.target.value) || 5)}
                step="0.5"
                className="w-full bg-white/5 border border-white/10 rounded px-2 py-1 text-sm text-white"
              />
            </div>
          )}

          {/* Simulation Controls */}
          {hasGnomons && (
            <div className="pt-4 border-t border-white/10">
              <h4 className="text-xs font-bold text-white/80 mb-2">Simulation</h4>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Time of Day</label>
                  <input
                    type="range"
                    min="6"
                    max="18"
                    step="0.1"
                    value={timeOfDay}
                    onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-xs text-white/40 mt-1">
                    {Math.floor(timeOfDay)}:{Math.floor((timeOfDay % 1) * 60).toString().padStart(2, '0')}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-white/60 mb-1 block">Day of Year</label>
                  <input
                    type="range"
                    min="0"
                    max="364"
                    step="1"
                    value={dayOfYear}
                    onChange={(e) => setDayOfYear(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="flex-1 px-2 py-1 bg-[#D4AF37] hover:bg-[#B5952F] text-white rounded text-xs"
                  >
                    {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-2 py-1 bg-white/5 hover:bg-white/10 text-white rounded"
                  >
                    <RotateCcw size={12} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Math Display */}
          {showMath && (
            <div className="pt-4 border-t border-white/10">
              <h4 className="text-xs font-bold text-white/80 mb-2">Formulas</h4>
              <div className="space-y-1 text-xs text-white/60 font-mono">
                <div>Shear = L × tan(λ)</div>
                <div>Ellipse = 1 / cos(λ)</div>
                <div>Base W = L + 4</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="absolute top-20 left-80 z-10 bg-black/80 backdrop-blur-sm rounded-lg p-2 flex flex-col gap-2 border border-white/10">
        {[
          { id: "select", label: "Select" },
          { id: "scale", label: "Resize" },
        ].map((tool) => (
          <button
            key={tool.id}
            onClick={() => setSelectedTool(tool.id)}
            className={`p-2 rounded transition-all ${
              selectedTool === tool.id
                ? "bg-[#D4AF37] text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
            }`}
            title={tool.label}
          >
            {tool.label}
          </button>
        ))}
      </div>

      {/* 3D Canvas */}
      <div className="absolute top-16 left-80 right-80 bottom-0">
        <Canvas camera={{ position: [10, 10, 10], fov: 50 }}>
          <Suspense fallback={null}>
            <SceneExporter onExportReady={(scene) => { sceneRef.current = scene; }} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 10, 5]} intensity={1} />
            <pointLight position={[-10, -10, -5]} intensity={0.5} />

            <Grid args={[20, 20]} cellColor="#6b7280" sectionColor="#4b5563" fadeDistance={25} fadeStrength={1} />

            {hasBase && (
              <NadiBase
                width={baseWidth}
                height={baseHeight}
                position={[0, baseHeight / 2, 0]}
                isSelected={selectedObjectId === "base"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={transformMode}
                setDragging={setIsDragging}
                latitude={latitude}
                drumLength={drumLength}
              />
            )}

            {hasDrum && (
              <NadiDrum
                radius={drumRadius}
                length={drumLength}
                position={[0, drumCenterY, 0]}
                isSelected={selectedObjectId === "drum"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={transformMode}
                setDragging={setIsDragging}
                latitude={latitude}
              />
            )}

            {hasNorthDial && hasDrum && (
              <NadiDial
                radius={drumRadius}
                position={[
                  0,
                  drumCenterY + zOffset * Math.sin(latRad),
                  -drumLength / 2 - zOffset * Math.cos(latRad)
                ]}
                rotation={[commonTilt, Math.PI, 0]}
                isSelected={selectedObjectId === "northDial"}
                onSelect={setSelectedObjectId}
                isNorth={true}
                latitude={latitude}
              />
            )}

            {hasSouthDial && hasDrum && (
              <NadiDial
                radius={drumRadius}
                position={[
                  0,
                  drumCenterY - zOffset * Math.sin(latRad),
                  drumLength / 2 + zOffset * Math.cos(latRad)
                ]}
                rotation={[Math.PI / 2 + latRad, 0, 0]}
                isSelected={selectedObjectId === "southDial"}
                onSelect={setSelectedObjectId}
                isNorth={false}
                latitude={latitude}
              />
            )}

            {hasGnomons && hasNorthDial && (
              <NadiGnomon
                length={gnomonLength}
                position={[
                  0,
                  drumCenterY + zOffset * Math.sin(latRad) + (gnomonLength / 2) * Math.sin(latRad),
                  -drumLength / 2 - zOffset * Math.cos(latRad) - (gnomonLength / 2) * Math.cos(latRad)
                ]}
                rotation={[commonTilt, 0, 0]}
                isSelected={selectedObjectId === "northGnomon"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={transformMode}
                setDragging={setIsDragging}
                isNorth={true}
              />
            )}

            {hasGnomons && hasSouthDial && (
              <NadiGnomon
                length={gnomonLength}
                position={[
                  0,
                  drumCenterY - zOffset * Math.sin(latRad) - (gnomonLength / 2) * Math.sin(latRad),
                  drumLength / 2 + zOffset * Math.cos(latRad) + (gnomonLength / 2) * Math.cos(latRad)
                ]}
                rotation={[Math.PI / 2 + latRad, 0, 0]}
                isSelected={selectedObjectId === "southGnomon"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={transformMode}
                setDragging={setIsDragging}
                isNorth={false}
              />
            )}

            <OrbitControls
              enableDamping
              dampingFactor={0.05}
              minDistance={2}
              maxDistance={50}
              maxPolarAngle={Math.PI}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Completion Dialog */}
      {showCompleteDialog && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-[#1E293B] rounded-lg p-6 max-w-md border border-white/10">
            <h3 className="text-xl font-bold text-white mb-2">🎉 Nadi Valaya Complete!</h3>
            <p className="text-white/70 mb-4">
              You've successfully built the Nadi Valaya Yantra! This equinoctial dial can tell time using shadows on both faces.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCompleteDialog(false)}
                className="flex-1 px-4 py-2 bg-[#D4AF37] hover:bg-[#B5952F] text-white rounded-lg font-semibold"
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

