import React, { useState, useRef, Suspense, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid, TransformControls, Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, Circle, Cylinder as CylinderIcon, Maximize2, Minimize2, CheckCircle, Play, Pause, RotateCcw, X, Download } from "lucide-react";
import { calculateShankuYantra } from "../utils/shankuLogic.js";
import { exportToSTL } from "../utils/stlExporter.js";

// Mathematical relationships for Rama Yantra
// Yantra A: 18° wall sectors, Yantra B: 12° wall sectors
// Wall height should be proportional to radius
const WALL_HEIGHT_TO_RADIUS_RATIO = 1.0; // Wall height = radius

const calculateWallHeightFromRadius = (radius) => radius * WALL_HEIGHT_TO_RADIUS_RATIO;
const calculateRadiusFromWallHeight = (height) => height / WALL_HEIGHT_TO_RADIUS_RATIO;

// Shape Library Component - Only Rama Yantra Components
const ShapeLibrary = ({ onAddShape, placedComponents, constructionStep }) => {
  const shapes = [
    { 
      id: "base", 
      name: "Foundation Base", 
      icon: Circle, 
      color: "#A0A0A0", 
      description: "Circular foundation pit",
      step: 1,
      math: "Base for both yantras"
    },
    { 
      id: "yantraA", 
      name: "Yantra A (18° walls)", 
      icon: CylinderIcon, 
      color: "#8B5CF6", 
      description: "First yantra with broad sectors",
      step: 2,
      math: "18° wall sectors, 72 min shadow"
    },
    { 
      id: "yantraB", 
      name: "Yantra B (12° walls)", 
      icon: CylinderIcon, 
      color: "#4ECDC4", 
      description: "Second yantra with narrow sectors",
      step: 3,
      math: "12° wall sectors, 48 min shadow"
    },
    { 
      id: "path", 
      name: "Connecting Path", 
      icon: Circle, 
      color: "#F59E0B", 
      description: "Path between yantras",
      step: 4,
      math: "Connects A and B"
    },
  ];

  return (
    <div className="absolute left-4 top-20 bottom-4 z-10 w-72 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-white/10 overflow-y-auto">
      <h3 className="text-sm font-bold text-white mb-2">Rama Yantra Builder</h3>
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
                  isPlaced ? "text-white/40" : isCurrentStep ? "text-[#8B5CF6]" : "text-white/60"
                }`}
              >
                {isPlaced ? (
                  <CheckCircle size={14} className="text-[#8B5CF6]" />
                ) : (
                  <div className={`w-3 h-3 rounded-full border-2 ${
                    isCurrentStep ? "border-[#8B5CF6] bg-[#8B5CF6]/20" : "border-white/30"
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
                  ? "border-[#8B5CF6]/50 bg-[#8B5CF6]/10 opacity-60 cursor-not-allowed"
                  : isAvailable
                  ? "border-[#8B5CF6] bg-[#8B5CF6]/20 hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/30 cursor-pointer"
                  : "border-white/10 bg-white/5 opacity-40 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded flex items-center justify-center"
                  style={{ backgroundColor: shape.color + "40" }}
                >
                  {isPlaced ? (
                    <CheckCircle size={20} className="text-[#8B5CF6]" />
                  ) : (
                    <Icon size={20} style={{ color: shape.color }} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white flex items-center gap-2">
                    {shape.name}
                    {isPlaced && <span className="text-[#8B5CF6] text-xs">✓ Placed</span>}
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
const DimensionLabel = ({ position, label, color = "#8B5CF6" }) => {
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


// Foundation Base
const FoundationBase = ({ radius = 15, position = [0, 0, 0], isSelected, onSelect, onUpdate, mode, setDragging }) => {
  const meshRef = useRef();
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const height = 0.4;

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
          color={isSelected ? "#8B5CF6" : hovered ? "#A78BFA" : "#5C5C5C"}
          metalness={0.2}
          roughness={0.8}
        />
      </mesh>

      {isSelected && (
        <>
          <DimensionLabel
            position={[radius + 1, height / 2, 0]}
            label={`R: ${radius.toFixed(1)}m`}
          />
          <DimensionLabel
            position={[0, height / 2 + 0.5, 0]}
            label={`H: ${height.toFixed(2)}m`}
          />
        </>
      )}

      {isSelected && mode === "scale" && (
        <TransformControls
          object={meshRef}
          mode="scale"
          onMouseDown={() => setDragging(true)}
          onMouseUp={() => setDragging(false)}
          onChange={handleTransformChange}
        />
      )}
    </group>
  );
};

// Single Rama Yantra (A or B)
const RamaYantra = ({ 
  offsetX, 
  radius = 12, 
  wallHeight = 12, 
  pillarRadius = 1.6, 
  floorHeight = 1.5,
  wallThickness = 2.0,
  isTypeA = true,
  isSelected,
  onSelect,
  onUpdate,
  mode,
  setDragging,
  shadowAzimuth,
  shadowLength,
  altitude
}) => {
  const groupRef = useRef();
  const pillarRef = useRef();
  const [hovered, setHovered] = useState(false);
  
  const numPairs = 12;
  const unitAngle = (30 * Math.PI) / 180; // 30° per pair
  const solidWidthDeg = isTypeA ? 18 : 12;
  const solidWidthRad = (solidWidthDeg * Math.PI) / 180;
  const startOffsetRad = isTypeA ? 0 : (18 * Math.PI) / 180;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.set(offsetX, 0, 0);
    }
  });

  const handlePillarTransformChange = () => {
    if (!pillarRef.current || !isSelected) return;
    const { scale } = pillarRef.current;
    const newHeight = wallHeight * scale.y;
    onUpdate("wallHeight", newHeight);
    const newRadius = calculateRadiusFromWallHeight(newHeight);
    onUpdate("radius", newRadius);
  };


  // Calculate which wall the shadow hits
  const getActiveWall = () => {
    if (!shadowAzimuth || shadowLength <= 0) return null;
    
    const shadowAngle = ((shadowAzimuth * Math.PI) / 180) - Math.PI / 2; // Convert to math angle
    const normalizedAngle = ((shadowAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    
    for (let i = 0; i < numPairs; i++) {
      const unitStart = i * unitAngle;
      const startAngle = unitStart + startOffsetRad;
      const endAngle = startAngle + solidWidthRad;
      
      // Check if shadow angle is within this wall's sector
      if (normalizedAngle >= startAngle && normalizedAngle < endAngle) {
        return i;
      }
    }
    return null;
  };

  const activeWallIndex = getActiveWall();

  return (
    <group ref={groupRef}>
      {/* Central Pillar */}
      <mesh
        ref={pillarRef}
        position={[0, wallHeight / 2, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(isTypeA ? "yantraA" : "yantraB");
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <cylinderGeometry args={[pillarRadius, pillarRadius, wallHeight, 48]} />
        <meshStandardMaterial 
          color={isSelected ? 0x8B5CF6 : hovered ? 0xA78BFA : 0xe0e0e0} 
          metalness={0.4} 
          roughness={0.5} 
        />
      </mesh>

      {/* Pillar Cap */}
      <mesh position={[0, wallHeight + 0.2, 0]}>
        <cylinderGeometry args={[pillarRadius, pillarRadius, 0.4, 48]} />
        <meshStandardMaterial color={0xD68A74} metalness={0.3} roughness={0.6} />
      </mesh>

      {/* Floor and Walls */}
      {Array.from({ length: numPairs }, (_, i) => {
        const unitStart = i * unitAngle;
        const startAngle = unitStart + startOffsetRad;
        const isActive = activeWallIndex === i;

        return (
          <group key={`sector-${i}`}>
            {/* Floor Sector */}
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[0, floorHeight, 0]}
            >
              <ringGeometry args={[pillarRadius + 0.1, radius, 10, 1, startAngle, solidWidthRad]} />
              <meshStandardMaterial 
                color={isActive ? 0xFF8C00 : 0xE0E0E0} 
                opacity={isActive ? 0.8 : 0.6}
                transparent
              />
            </mesh>

            {/* Wall Sector */}
            <mesh
              rotation={[0, 0, 0]}
              position={[0, wallHeight / 2, 0]}
            >
              <cylinderGeometry 
                args={[radius, radius + wallThickness, wallHeight, 16, 1, true, startAngle, solidWidthRad]} 
              />
              <meshStandardMaterial 
                color={isActive ? 0xFF8C00 : (isTypeA ? 0xD68A74 : 0xE0E0E0)}
                opacity={isActive ? 0.9 : 0.7}
                transparent
                side={THREE.DoubleSide}
              />
            </mesh>

            {/* Highlight active wall */}
            {isActive && (
              <mesh
                rotation={[0, 0, 0]}
                position={[0, wallHeight / 2, 0]}
              >
                <cylinderGeometry 
                  args={[radius + 0.1, radius + wallThickness + 0.1, wallHeight, 16, 1, true, startAngle, solidWidthRad]} 
                />
                <meshStandardMaterial 
                  color={0xFF8C00}
                  wireframe
                  opacity={0.5}
                  transparent
                />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Dimension Labels */}
      {isSelected && (
        <>
          <DimensionLabel
            position={[radius + 1, wallHeight / 2, 0]}
            label={`R: ${radius.toFixed(1)}m`}
          />
          <DimensionLabel
            position={[0, wallHeight / 2 + 1, 0]}
            label={`H: ${wallHeight.toFixed(1)}m`}
          />
          <DimensionLabel
            position={[pillarRadius + 0.3, wallHeight / 2, 0]}
            label={`Pillar R: ${pillarRadius.toFixed(2)}m`}
            color="#4ECDC4"
          />
          <DimensionLabel
            position={[0, floorHeight + 0.2, 0]}
            label={`Floor: ${floorHeight.toFixed(1)}m`}
            color="#F59E0B"
          />
        </>
      )}

      {/* Transform Controls for Pillar Height */}
      {isSelected && mode === "scale" && (
        <TransformControls
          object={pillarRef}
          mode="scale"
          onMouseDown={() => setDragging(true)}
          onMouseUp={() => setDragging(false)}
          onChange={handlePillarTransformChange}
        />
      )}

      {/* Shadow visualization */}
      {shadowLength > 0 && shadowAzimuth && (
        <ShadowMarker
          shadowAzimuth={shadowAzimuth}
          shadowLength={shadowLength}
          altitude={altitude}
          pillarHeight={wallHeight}
          radius={radius}
          isTypeA={isTypeA}
        />
      )}
    </group>
  );
};

// Shadow Marker Component
const ShadowMarker = ({ shadowAzimuth, shadowLength, altitude, pillarHeight, radius, isTypeA }) => {
  const shadowAngle = ((shadowAzimuth * Math.PI) / 180) - Math.PI / 2;
  const shadowX = shadowLength * Math.sin(shadowAngle);
  const shadowZ = shadowLength * Math.cos(shadowAngle);
  
  // Calculate height where shadow hits (on wall or floor)
  const shadowHitHeight = pillarHeight - (shadowLength * Math.tan((altitude * Math.PI) / 180));
  const shadowHitRadius = Math.sqrt(shadowX * shadowX + shadowZ * shadowZ);
  
  const hitsWall = shadowHitRadius >= radius && shadowHitRadius <= radius + 2.0;
  const hitsFloor = shadowHitRadius < radius && shadowHitHeight >= 1.5 && shadowHitHeight <= 1.6;

  return (
    <group>
      {/* Shadow line from pillar top */}
      <Line
        points={[
          new THREE.Vector3(0, pillarHeight, 0),
          new THREE.Vector3(shadowX, shadowHitHeight, shadowZ),
        ]}
        color="#000000"
        lineWidth={4}
      />

      {/* Shadow endpoint marker */}
      <mesh position={[shadowX, shadowHitHeight, shadowZ]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color={hitsWall || hitsFloor ? 0xFF8C00 : 0x000000} opacity={0.8} />
      </mesh>

      {/* Label showing which yantra and measurements */}
      {(hitsWall || hitsFloor) && (
        <DimensionLabel
          position={[shadowX, shadowHitHeight + 0.5, shadowZ]}
          label={`${isTypeA ? 'A' : 'B'}: Alt ${altitude.toFixed(1)}° Az ${shadowAzimuth.toFixed(1)}°`}
          color={0xFF8C00}
        />
      )}
    </group>
  );
};

// Connecting Path
const ConnectingPath = ({ length = 30, width = 5, position = [0, 0, 0] }) => {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[length, width]} />
      <meshStandardMaterial color={0x1a2b4b} roughness={0.8} />
    </mesh>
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
export const RamaYantra3DEditor = () => {
  const [selectedTool, setSelectedTool] = useState("select");
  const [selectedObjectId, setSelectedObjectId] = useState(null);
  const [placedComponents, setPlacedComponents] = useState([]);
  const [constructionStep, setConstructionStep] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showGuides, setShowGuides] = useState(true);
  const [showMath, setShowMath] = useState(true);
  const sceneRef = useRef(null);

  // Component placement tracking
  const [hasBase, setHasBase] = useState(false);
  const [hasYantraA, setHasYantraA] = useState(false);
  const [hasYantraB, setHasYantraB] = useState(false);
  const [hasPath, setHasPath] = useState(false);
  
  // Animation state
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Dialog state
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);

  // Rama Yantra specific state
  const [radius, setRadius] = useState(12);
  const [wallHeight, setWallHeight] = useState(calculateWallHeightFromRadius(12));
  const [pillarRadius] = useState(1.6);
  const [spacing] = useState(60);
  
  // Simulation parameters
  const [latitude, setLatitude] = useState(26.92);
  const [dayOfYear, setDayOfYear] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / (1000 * 60 * 60 * 24));
  });
  const [timeOfDay, setTimeOfDay] = useState(() => {
    const now = new Date();
    return now.getHours() + now.getMinutes() / 60;
  });
  
  // Calculated values from simulation (derived state)
  const simulationResults = useMemo(() => {
    const results = calculateShankuYantra(latitude, 75.78, dayOfYear, timeOfDay);
    let scaledShadowLen = 0;
    if (results.altitude > 0 && results.shadowLen > 0) {
      scaledShadowLen = (wallHeight / 1.0) * results.shadowLen;
    } else {
      scaledShadowLen = wallHeight;
    }
    
    return {
      shadowLen: scaledShadowLen,
      azimuth: results.azimuth || 180,
      altitude: results.altitude > 0 ? results.altitude : 45,
      declination: results.declination || 0,
    };
  }, [latitude, dayOfYear, timeOfDay, wallHeight]);

  // Auto-play animation
  useEffect(() => {
    if (!isPlaying || (!hasYantraA && !hasYantraB)) return;
    
    const interval = setInterval(() => {
      setTimeOfDay((prev) => {
        const next = prev + 0.1;
        return next > 24 ? 0.0 : next;
      });
    }, 100);
    
    return () => clearInterval(interval);
  }, [isPlaying, hasYantraA, hasYantraB]);
  
  const handleReset = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    setDayOfYear(Math.floor((now - start) / (1000 * 60 * 60 * 24)));
    setTimeOfDay(now.getHours() + now.getMinutes() / 60);
    setIsPlaying(false);
  };

  const addShape = (shapeId) => {
    if (placedComponents.includes(shapeId)) return;

    setPlacedComponents([...placedComponents, shapeId]);
    
    if (shapeId === "base") {
      setHasBase(true);
      setConstructionStep(2);
      setSelectedObjectId("base");
    } else if (shapeId === "yantraA") {
      setHasYantraA(true);
      setConstructionStep(3);
      setSelectedObjectId("yantraA");
    } else if (shapeId === "yantraB") {
      setHasYantraB(true);
      setConstructionStep(4);
      setSelectedObjectId("yantraB");
    } else if (shapeId === "path") {
      setHasPath(true);
      setConstructionStep(5);
      setShowCompleteDialog(true);
    }
  };

  const updateYantraProperty = (prop, value) => {
    if (prop === "radius") {
      setRadius(value);
      setWallHeight(calculateWallHeightFromRadius(value));
    }
    if (prop === "wallHeight") {
      setWallHeight(value);
      setRadius(calculateRadiusFromWallHeight(value));
    }
    if (prop === "baseRadius") {
      setRadius(value - 2); // Foundation is radius + 2
      setWallHeight(calculateWallHeightFromRadius(value - 2));
    }
  };

  const isYantraComponent = selectedObjectId === "yantraA" || selectedObjectId === "yantraB" || selectedObjectId === "base";
  const shadowLength = simulationResults.shadowLen;
  const azimuth = simulationResults.azimuth;
  const altitude = simulationResults.altitude;

  const handleExportSTL = () => {
    if (sceneRef.current) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      exportToSTL(sceneRef.current, `rama_yantra_${timestamp}.stl`, {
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
            <h1 className="text-xl font-bold text-white">Rama Yantra Builder</h1>
            <p className="text-sm text-white/60">Build dual-pillar observatory with radial wall sectors!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGuides(!showGuides)}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              showGuides ? "bg-[#8B5CF6] text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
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
            className="px-3 py-2 rounded-lg text-sm bg-[#8B5CF6] hover:bg-[#7C3AED] text-white transition-colors flex items-center gap-2"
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
                ? "bg-[#8B5CF6] text-white"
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
        <Canvas camera={{ position: [0, 45, 70], fov: 55 }}>
          <Suspense fallback={null}>
            <SceneExporter onExportReady={(scene) => { sceneRef.current = scene; }} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
            <pointLight position={[-10, 10, -10]} intensity={0.5} />

            <Grid args={[200, 200]} cellColor="#6b7280" sectionColor="#4b5563" fadeDistance={100} fadeStrength={1} />

            {/* Ground */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.4, 0]} receiveShadow>
              <planeGeometry args={[300, 300]} />
              <meshStandardMaterial color={0x5C8C45} roughness={0.8} />
            </mesh>

            {/* Foundation Base */}
            {hasBase && (
              <FoundationBase
                radius={radius + 2}
                position={[-spacing / 2, -0.2, 0]}
                isSelected={selectedObjectId === "base"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={selectedTool === "scale" ? "scale" : "select"}
                setDragging={setIsDragging}
              />
            )}

            {/* Yantra A (18° walls) */}
            {hasYantraA && (
              <RamaYantra
                offsetX={-spacing / 2}
                radius={radius}
                wallHeight={wallHeight}
                pillarRadius={pillarRadius}
                isTypeA={true}
                isSelected={selectedObjectId === "yantraA"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={selectedTool === "scale" ? "scale" : "select"}
                setDragging={setIsDragging}
                shadowAzimuth={azimuth}
                shadowLength={shadowLength}
                altitude={altitude}
              />
            )}

            {/* Yantra B (12° walls) */}
            {hasYantraB && (
              <RamaYantra
                offsetX={spacing / 2}
                radius={radius}
                wallHeight={wallHeight}
                pillarRadius={pillarRadius}
                isTypeA={false}
                isSelected={selectedObjectId === "yantraB"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={selectedTool === "scale" ? "scale" : "select"}
                setDragging={setIsDragging}
                shadowAzimuth={azimuth}
                shadowLength={shadowLength}
                altitude={altitude}
              />
            )}

            {/* Connecting Path */}
            {hasPath && hasYantraA && hasYantraB && (
              <ConnectingPath
                length={spacing - (radius + 2) * 2}
                width={5}
                position={[0, 0.01, 0]}
              />
            )}

            <OrbitControls
              enablePan={!isDragging}
              enableZoom={!isDragging}
              enableRotate={!isDragging}
              minDistance={20}
              maxDistance={200}
              maxPolarAngle={Math.PI / 2 - 0.02}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Properties Panel */}
      {isYantraComponent && (
        <div className="absolute bottom-4 right-4 z-10 w-80 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-white/10 text-white max-h-[60vh] overflow-y-auto">
          <h3 className="text-sm font-bold mb-3">
            {selectedObjectId === "yantraA" ? "Yantra A Properties (18° walls)" :
             selectedObjectId === "yantraB" ? "Yantra B Properties (12° walls)" :
             "Foundation Properties"}
          </h3>
          
          {(selectedObjectId === "yantraA" || selectedObjectId === "yantraB") && (
            <>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Radius: {radius.toFixed(1)}m</label>
                <input
                  type="range"
                  min="5"
                  max="20"
                  step="0.5"
                  value={radius}
                  onChange={(e) => {
                    const newRadius = parseFloat(e.target.value);
                    setRadius(newRadius);
                    setWallHeight(calculateWallHeightFromRadius(newRadius));
                  }}
                  className="w-full mb-3"
                />
              </div>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Wall Height: {wallHeight.toFixed(1)}m</label>
                <input
                  type="range"
                  min="5"
                  max="20"
                  step="0.5"
                  value={wallHeight}
                  onChange={(e) => {
                    const newHeight = parseFloat(e.target.value);
                    setWallHeight(newHeight);
                    setRadius(calculateRadiusFromWallHeight(newHeight));
                  }}
                  className="w-full mb-3"
                />
              </div>
              {showMath && (
                <div className="p-2 bg-[#F59E0B]/20 rounded text-xs mb-3">
                  <div className="font-bold mb-1">Math Relationship:</div>
                  <div>Wall Height = Radius × 1.0</div>
                  <div className="text-[#8B5CF6] font-bold mt-1">
                    = {radius.toFixed(1)} × 1.0 = {wallHeight.toFixed(1)}m
                  </div>
                  <div className="mt-2 text-xs text-white/70">
                    {selectedObjectId === "yantraA" 
                      ? "Yantra A: 18° wall sectors (72 min shadow duration)"
                      : "Yantra B: 12° wall sectors (48 min shadow duration)"}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="border-t border-white/10 pt-3 mt-3">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-white/80">Solar Simulation</h4>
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
                  title="Reset"
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>
            
            <div className="mb-3 p-2 bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 rounded text-xs">
              <div className="flex items-center gap-2 text-[#8B5CF6]">
                <CheckCircle size={12} />
                <span className="font-bold">Using Real Calculations</span>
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
            </div>
            
            <div>
              <label className="text-xs text-white/60 mb-1 block">Time: {timeOfDay.toFixed(1)}h</label>
              <input
                type="range"
                min="0"
                max="24"
                step="0.1"
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(parseFloat(e.target.value))}
                className="w-full mb-3"
              />
            </div>

            <div className="border-t border-white/10 pt-3 mt-3">
              <h5 className="text-xs font-bold text-white/80 mb-2">Calculated:</h5>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-white/60">Altitude:</span>
                  <span className="text-white font-bold">{altitude.toFixed(2)}°</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Azimuth:</span>
                  <span className="text-white font-bold">{azimuth.toFixed(2)}°</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Shadow Length:</span>
                  <span className="text-[#8B5CF6] font-bold">{shadowLength.toFixed(2)}m</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Construction Complete Dialog */}
      {showCompleteDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowCompleteDialog(false)}
          />
          <div className="relative z-10 w-full max-w-md mx-4 bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] rounded-2xl shadow-2xl border-2 border-white/20 overflow-hidden">
            <button
              onClick={() => setShowCompleteDialog(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors"
            >
              <X size={20} />
            </button>
            <div className="p-8 text-center text-white">
              <div className="mb-6">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/20 mb-4">
                  <CheckCircle size={48} className="text-white" />
                </div>
                <h2 className="text-3xl font-bold mb-2">Rama Yantra Complete! 🎉</h2>
                <p className="text-lg text-white/90">You've built a dual-pillar observatory!</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4 mb-6 text-left">
                <h3 className="text-sm font-bold mb-3 text-white/90">What you've built:</h3>
                <ul className="space-y-2 text-sm text-white/80">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-[#8B5CF6]" />
                    <span>Yantra A: 18° wall sectors (72 min coverage)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-[#8B5CF6]" />
                    <span>Yantra B: 12° wall sectors (48 min coverage)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-[#8B5CF6]" />
                    <span>Full 360° daily sun tracking</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => setShowCompleteDialog(false)}
                className="w-full px-6 py-3 bg-white text-[#8B5CF6] rounded-lg font-bold hover:bg-white/90 transition-colors shadow-lg"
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
