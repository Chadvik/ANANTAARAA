import React, { useState, useRef, Suspense, useEffect, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Grid, TransformControls, Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, Triangle, Maximize2, Minimize2, CheckCircle, Play, Pause, RotateCcw, X, Download } from "lucide-react";
import { exportToSTL } from "../utils/stlExporter.js";

// Mathematical relationships for Samrat Yantra
// Base Length = Gnomon Height / tan(latitude)
// Hypotenuse = Gnomon Height / sin(latitude)
// Dial Radius = Gnomon Height / (2 * sin(latitude)) if not provided
const FEET = 0.3048;

const calculateSamratDimensions = (latitudeDeg, gnomonHeight, dialRadius = null) => {
  const φ = THREE.MathUtils.degToRad(latitudeDeg);
  const H = gnomonHeight;
  const base = H / Math.tan(φ);
  const hyp = H / Math.sin(φ);
  const R = dialRadius || (H / (2 * Math.sin(φ)));
  
  return {
    baseLength: base,
    hypotenuseLength: hyp,
    dialRadius: R,
    dialTilt: 90 - latitudeDeg,
  };
};

// Shape Library Component
const ShapeLibrary = ({ onAddShape, placedComponents, constructionStep }) => {
  const shapes = [
    { 
      id: "podium", 
      name: "Base Podium", 
      icon: Triangle, 
      color: "#A65E3A", 
      description: "Foundation platform",
      step: 1,
      math: "Base for yantra"
    },
    { 
      id: "gnomon", 
      name: "Gnomon (Triangular Wall)", 
      icon: Triangle, 
      color: "#F4EAD4", 
      description: "Tilted triangular wall",
      step: 2,
      math: "Base = Height ÷ tan(latitude)"
    },
    { 
      id: "quadrantLeft", 
      name: "Left Quadrant", 
      icon: Triangle, 
      color: "#FFFCF5", 
      description: "Left curved dial",
      step: 3,
      math: "Radius = Height ÷ (2 × sin(latitude))"
    },
    { 
      id: "quadrantRight", 
      name: "Right Quadrant", 
      icon: Triangle, 
      color: "#FFFCF5", 
      description: "Right curved dial",
      step: 4,
      math: "Radius = Height ÷ (2 × sin(latitude))"
    },
  ];

  return (
    <div className="absolute left-4 top-20 bottom-4 z-10 w-72 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-white/10 overflow-y-auto">
      <h3 className="text-sm font-bold text-white mb-2">Samrat Yantra Builder</h3>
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
                  isPlaced ? "text-white/40" : isCurrentStep ? "text-[#FFBA4A]" : "text-white/60"
                }`}
              >
                {isPlaced ? (
                  <CheckCircle size={14} className="text-[#FFBA4A]" />
                ) : (
                  <div className={`w-3 h-3 rounded-full border-2 ${
                    isCurrentStep ? "border-[#FFBA4A] bg-[#FFBA4A]/20" : "border-white/30"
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
                  ? "border-[#FFBA4A]/50 bg-[#FFBA4A]/10 opacity-60 cursor-not-allowed"
                  : isAvailable
                  ? "border-[#FFBA4A] bg-[#FFBA4A]/20 hover:border-[#FFBA4A] hover:bg-[#FFBA4A]/30 cursor-pointer"
                  : "border-white/10 bg-white/5 opacity-40 cursor-not-allowed"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded flex items-center justify-center"
                  style={{ backgroundColor: shape.color + "40" }}
                >
                  {isPlaced ? (
                    <CheckCircle size={20} className="text-[#FFBA4A]" />
                  ) : (
                    <Icon size={20} style={{ color: shape.color }} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-white flex items-center gap-2">
                    {shape.name}
                    {isPlaced && <span className="text-[#FFBA4A] text-xs">✓ Placed</span>}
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
const DimensionLabel = ({ position, label, color = "#FFBA4A" }) => {
  const { camera } = useThree();
  const [visible, setVisible] = useState(true);

  useFrame(() => {
    if (camera) {
      const distance = camera.position.distanceTo(new THREE.Vector3(...position));
      setVisible(distance < 50);
    }
  });

  if (!visible) return null;

  return (
    <Text
      position={position}
      fontSize={0.3}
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

// Base Podium
const BasePodium = ({ baseLength, position = [0, 0, 0], isSelected, onSelect, onUpdate, mode, setDragging }) => {
  const meshRef = useRef();
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const plinthRise = 2 * FEET;
  const width = baseLength * 2.0;
  const depth = baseLength * 2.5;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...position);
    }
  });

  const handleTransformChange = () => {
    if (!meshRef.current || !isSelected) return;
    const { scale } = meshRef.current;
    const newBaseLength = baseLength * scale.x;
    onUpdate("baseLength", newBaseLength);
  };

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          onSelect("podium");
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[width, plinthRise, depth]} />
        <meshStandardMaterial
          color={isSelected ? "#FFBA4A" : hovered ? "#FFD59C" : 0xa65e3a}
          metalness={0.04}
          roughness={0.7}
        />
      </mesh>

      {isSelected && (
        <>
          <DimensionLabel
            position={[width / 2 + 1, plinthRise / 2, 0]}
            label={`W: ${width.toFixed(2)}m`}
          />
          <DimensionLabel
            position={[0, plinthRise / 2 + 0.5, 0]}
            label={`H: ${plinthRise.toFixed(2)}m`}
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

// Gnomon (Triangular Wall)
const Gnomon = ({ 
  gnomonHeight, 
  baseLength, 
  latitude, 
  position = [0, 0, 0], 
  isSelected, 
  onSelect, 
  onUpdate, 
  mode, 
  setDragging 
}) => {
  const meshRef = useRef();
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const gnomonWidth = 10 * FEET;
  const plinthRise = 2 * FEET;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...position);
    }
  });

  const handleTransformChange = () => {
    if (!meshRef.current || !isSelected) return;
    const { scale } = meshRef.current;
    const newHeight = gnomonHeight * scale.y;
    onUpdate("gnomonHeight", newHeight);
    const newBaseLength = newHeight / Math.tan(THREE.MathUtils.degToRad(latitude));
    onUpdate("baseLength", newBaseLength);
  };

  const shape = new THREE.Shape();
  shape.moveTo(-baseLength / 2, 0);
  shape.lineTo(baseLength / 2, 0);
  shape.lineTo(baseLength / 2, gnomonHeight);
  shape.closePath();

  const wallGeo = new THREE.ExtrudeGeometry(shape, {
    depth: gnomonWidth,
    bevelEnabled: false,
  });
  wallGeo.translate(0, 0, -gnomonWidth / 2);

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
        rotation={[0, Math.PI / 2, 0]}
        position={[0, plinthRise, 0]}
      >
        <primitive object={wallGeo} />
        <meshStandardMaterial
          color={isSelected ? "#FFBA4A" : hovered ? "#FFD59C" : 0xf4ead4}
          metalness={0.02}
          roughness={0.6}
        />
      </mesh>

      {isSelected && (
        <>
          <DimensionLabel
            position={[baseLength / 2 + 1, gnomonHeight / 2 + plinthRise, 0]}
            label={`H: ${gnomonHeight.toFixed(2)}m`}
          />
          <DimensionLabel
            position={[0, gnomonHeight + plinthRise + 1, 0]}
            label={`Base: ${baseLength.toFixed(2)}m`}
          />
          <DimensionLabel
            position={[0, plinthRise / 2, 0]}
            label={`Hyp: ${(gnomonHeight / Math.sin(THREE.MathUtils.degToRad(latitude))).toFixed(2)}m`}
            color="#4ECDC4"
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

// Quadrant (Curved Dial)
const Quadrant = ({ 
  dialRadius, 
  latitude, 
  isRightWing, 
  position = [0, 0, 0], 
  isSelected, 
  onSelect, 
  onUpdate, 
  mode, 
  setDragging 
}) => {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);
  const quadrantWidth = 10 * FEET;
  const plinthRise = 2 * FEET;
  const gnomonHeight = 74 * FEET; // Default, will be updated
  const baseLength = gnomonHeight / Math.tan(THREE.MathUtils.degToRad(latitude));
  
  const basePointOffset = baseLength * 0.2;
  const centerOffsetX = isRightWing ? -basePointOffset : basePointOffset;
  const baseAngle = -Math.PI / 2;
  const startAngle = isRightWing ? baseAngle : -Math.PI;
  const endAngle = isRightWing ? 0 : baseAngle;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.set(...position);
    }
  });

  // Create curved dial geometry
  const segments = 64;
  const depth = quadrantWidth * 0.8;
  const halfDepth = depth / 2;
  const outerRadius = dialRadius;
  const innerRadius = dialRadius - quadrantWidth;

  const vertices = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const angle = startAngle + (endAngle - startAngle) * (i / segments);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    vertices.push(
      centerOffsetX + outerRadius * cosA, outerRadius * sinA, halfDepth,
      centerOffsetX + outerRadius * cosA, outerRadius * sinA, -halfDepth,
      centerOffsetX + innerRadius * cosA, innerRadius * sinA, halfDepth,
      centerOffsetX + innerRadius * cosA, innerRadius * sinA, -halfDepth
    );
  }

  for (let i = 0; i < segments; i++) {
    const base = i * 4;
    const nextBase = (i + 1) * 4;

    indices.push(base, nextBase, base + 1);
    indices.push(base + 1, nextBase, nextBase + 1);
    indices.push(base + 2, base + 3, nextBase + 2);
    indices.push(base + 3, nextBase + 3, nextBase + 2);
    indices.push(base, base + 2, nextBase);
    indices.push(base + 2, nextBase + 2, nextBase);
    indices.push(base + 1, nextBase + 1, base + 3);
    indices.push(base + 3, nextBase + 1, nextBase + 3);
  }

  const dialGeo = new THREE.BufferGeometry();
  dialGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  dialGeo.setIndex(indices);
  dialGeo.computeVertexNormals();
  dialGeo.translate(0, 0, -quadrantWidth * 0.4);

  const centerY = plinthRise + gnomonHeight * 0.5;

  return (
    <group ref={groupRef}>
      <group
        position={[0, centerY, 0]}
        rotation={[Math.PI / 2 - THREE.MathUtils.degToRad(latitude), 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(isRightWing ? "quadrantRight" : "quadrantLeft");
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <mesh>
          <primitive object={dialGeo} />
          <meshStandardMaterial
            color={isSelected ? "#FFBA4A" : hovered ? "#FFD59C" : 0xfffcf5}
            metalness={0.05}
            roughness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {isSelected && (
        <DimensionLabel
          position={[centerOffsetX + dialRadius * 0.7, centerY + 2, 0]}
          label={`R: ${dialRadius.toFixed(2)}m`}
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
export const SamratYantra3DEditor = () => {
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
  const [hasPodium, setHasPodium] = useState(false);
  const [hasGnomon, setHasGnomon] = useState(false);
  const [hasQuadrantLeft, setHasQuadrantLeft] = useState(false);
  const [hasQuadrantRight, setHasQuadrantRight] = useState(false);
  
  // Animation state
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Dialog state
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);

  // Samrat Yantra specific state
  const [latitude, setLatitude] = useState(26.9239);
  const [gnomonHeight, setGnomonHeight] = useState(74 * FEET);
  const [dialRadius, setDialRadius] = useState(null);
  
  // Calculated dimensions
  const dimensions = useMemo(() => {
    return calculateSamratDimensions(latitude, gnomonHeight, dialRadius);
  }, [latitude, gnomonHeight, dialRadius]);

  const updateYantraProperty = (prop, value) => {
    if (prop === "gnomonHeight") {
      setGnomonHeight(value);
      const newDims = calculateSamratDimensions(latitude, value, dialRadius);
      setDialRadius(newDims.dialRadius);
    }
    if (prop === "baseLength") {
      const newHeight = value * Math.tan(THREE.MathUtils.degToRad(latitude));
      setGnomonHeight(newHeight);
      const newDims = calculateSamratDimensions(latitude, newHeight, dialRadius);
      setDialRadius(newDims.dialRadius);
    }
  };

  const addShape = (shapeId) => {
    if (placedComponents.includes(shapeId)) return;

    setPlacedComponents([...placedComponents, shapeId]);
    
    if (shapeId === "podium") {
      setHasPodium(true);
      setConstructionStep(2);
      setSelectedObjectId("podium");
    } else if (shapeId === "gnomon") {
      setHasGnomon(true);
      setConstructionStep(3);
      setSelectedObjectId("gnomon");
    } else if (shapeId === "quadrantLeft") {
      setHasQuadrantLeft(true);
      setConstructionStep(4);
      setSelectedObjectId("quadrantLeft");
    } else if (shapeId === "quadrantRight") {
      setHasQuadrantRight(true);
      setConstructionStep(5);
      setShowCompleteDialog(true);
    }
  };

  const isYantraComponent = selectedObjectId === "podium" || selectedObjectId === "gnomon" || 
                            selectedObjectId === "quadrantLeft" || selectedObjectId === "quadrantRight";

  const handleExportSTL = () => {
    if (sceneRef.current) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
      exportToSTL(sceneRef.current, `samrat_yantra_${timestamp}.stl`, {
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
            <h1 className="text-xl font-bold text-white">Samrat Yantra Builder</h1>
            <p className="text-sm text-white/60">Build the supreme equatorial sundial!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGuides(!showGuides)}
            className={`px-3 py-2 rounded-lg text-sm transition-colors ${
              showGuides ? "bg-[#FFBA4A] text-white" : "bg-white/5 text-white/60 hover:bg-white/10"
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
            className="px-3 py-2 rounded-lg text-sm bg-[#FFBA4A] hover:bg-[#F59E0B] text-white transition-colors flex items-center gap-2"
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
                ? "bg-[#FFBA4A] text-white"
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
        <Canvas camera={{ position: [90, 60, 100], fov: 50 }}>
          <Suspense fallback={null}>
            <SceneExporter onExportReady={(scene) => { sceneRef.current = scene; }} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
            <pointLight position={[-10, 10, -10]} intensity={0.5} />

            <Grid args={[200, 200]} cellColor="#6b7280" sectionColor="#4b5563" fadeDistance={100} fadeStrength={1} />

            {/* Ground */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
              <circleGeometry args={[300, 90]} />
              <meshStandardMaterial color={0x2b2218} roughness={0.95} metalness={0.05} />
            </mesh>

            {/* Base Podium */}
            {hasPodium && (
              <BasePodium
                baseLength={dimensions.baseLength}
                position={[0, 2 * FEET / 2, 0]}
                isSelected={selectedObjectId === "podium"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={selectedTool === "scale" ? "scale" : "select"}
                setDragging={setIsDragging}
              />
            )}

            {/* Gnomon */}
            {hasGnomon && (
              <Gnomon
                gnomonHeight={gnomonHeight}
                baseLength={dimensions.baseLength}
                latitude={latitude}
                position={[0, 0, 0]}
                isSelected={selectedObjectId === "gnomon"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={selectedTool === "scale" ? "scale" : "select"}
                setDragging={setIsDragging}
              />
            )}

            {/* Left Quadrant */}
            {hasQuadrantLeft && (
              <Quadrant
                dialRadius={dimensions.dialRadius}
                latitude={latitude}
                isRightWing={false}
                position={[0, 0, 0]}
                isSelected={selectedObjectId === "quadrantLeft"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={selectedTool === "scale" ? "scale" : "select"}
                setDragging={setIsDragging}
              />
            )}

            {/* Right Quadrant */}
            {hasQuadrantRight && (
              <Quadrant
                dialRadius={dimensions.dialRadius}
                latitude={latitude}
                isRightWing={true}
                position={[0, 0, 0]}
                isSelected={selectedObjectId === "quadrantRight"}
                onSelect={setSelectedObjectId}
                onUpdate={updateYantraProperty}
                mode={selectedTool === "scale" ? "scale" : "select"}
                setDragging={setIsDragging}
              />
            )}

            <OrbitControls
              enablePan={!isDragging}
              enableZoom={!isDragging}
              enableRotate={!isDragging}
              minDistance={20}
              maxDistance={300}
              maxPolarAngle={Math.PI * 0.49}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Properties Panel */}
      {isYantraComponent && (
        <div className="absolute bottom-4 right-4 z-10 w-80 bg-black/80 backdrop-blur-sm rounded-lg p-4 border border-white/10 text-white max-h-[60vh] overflow-y-auto">
          <h3 className="text-sm font-bold mb-3">
            {selectedObjectId === "gnomon" ? "Gnomon Properties" :
             selectedObjectId === "podium" ? "Podium Properties" :
             "Quadrant Properties"}
          </h3>
          
          {selectedObjectId === "gnomon" && (
            <>
              <div>
                <label className="text-xs text-white/60 mb-1 block">Gnomon Height: {gnomonHeight.toFixed(2)}m</label>
                <input
                  type="range"
                  min="10"
                  max="50"
                  step="0.5"
                  value={gnomonHeight}
                  onChange={(e) => {
                    const newHeight = parseFloat(e.target.value);
                    setGnomonHeight(newHeight);
                    const newDims = calculateSamratDimensions(latitude, newHeight, dialRadius);
                    setDialRadius(newDims.dialRadius);
                  }}
                  className="w-full mb-3"
                />
              </div>
              {showMath && (
                <div className="p-2 bg-[#F59E0B]/20 rounded text-xs mb-3">
                  <div className="font-bold mb-1">Math Relationships:</div>
                  <div>Base Length = {gnomonHeight.toFixed(2)} ÷ tan({latitude.toFixed(2)}°)</div>
                  <div className="text-[#FFBA4A] font-bold mt-1">
                    = {dimensions.baseLength.toFixed(2)}m
                  </div>
                  <div className="mt-2">Hypotenuse = {gnomonHeight.toFixed(2)} ÷ sin({latitude.toFixed(2)}°)</div>
                  <div className="text-[#4ECDC4] font-bold mt-1">
                    = {dimensions.hypotenuseLength.toFixed(2)}m
                  </div>
                </div>
              )}
            </>
          )}

          <div className="border-t border-white/10 pt-3 mt-3">
            <div>
              <label className="text-xs text-white/60 mb-1 block">Latitude: {latitude}°</label>
              <input
                type="range"
                min="0"
                max="90"
                step="0.1"
                value={latitude}
                onChange={(e) => {
                  const newLat = parseFloat(e.target.value);
                  setLatitude(newLat);
                  const newDims = calculateSamratDimensions(newLat, gnomonHeight, dialRadius);
                  setDialRadius(newDims.dialRadius);
                }}
                className="w-full mb-3"
              />
            </div>

            <div className="border-t border-white/10 pt-3 mt-3">
              <h5 className="text-xs font-bold text-white/80 mb-2">Calculated Dimensions:</h5>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-white/60">Base Length:</span>
                  <span className="text-white font-bold">{dimensions.baseLength.toFixed(2)}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Hypotenuse:</span>
                  <span className="text-white font-bold">{dimensions.hypotenuseLength.toFixed(2)}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Dial Radius:</span>
                  <span className="text-[#FFBA4A] font-bold">{dimensions.dialRadius.toFixed(2)}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/60">Dial Tilt:</span>
                  <span className="text-white font-bold">{dimensions.dialTilt.toFixed(2)}°</span>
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
          <div className="relative z-10 w-full max-w-md mx-4 bg-gradient-to-br from-[#FFBA4A] to-[#F59E0B] rounded-2xl shadow-2xl border-2 border-white/20 overflow-hidden">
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
                <h2 className="text-3xl font-bold mb-2">Samrat Yantra Complete! 🎉</h2>
                <p className="text-lg text-white/90">You've built the supreme equatorial sundial!</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4 mb-6 text-left">
                <h3 className="text-sm font-bold mb-3 text-white/90">What you've built:</h3>
                <ul className="space-y-2 text-sm text-white/80">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-white" />
                    <span>Triangular gnomon (tilted at latitude)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-white" />
                    <span>Two curved quadrants (left & right wings)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-white" />
                    <span>Equatorial dial for accurate time measurement</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => setShowCompleteDialog(false)}
                className="w-full px-6 py-3 bg-white text-[#FFBA4A] rounded-lg font-bold hover:bg-white/90 transition-colors shadow-lg"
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

