import * as THREE from 'three';
import { exportToSTL } from './stlExporter.js';

/**
 * Generate STL for Shanku Yantra
 */
export function generateShankuYantraSTL(gnomonHeight = 2, baseRadius = null) {
  const scene = new THREE.Scene();
  
  // Calculate base radius if not provided
  const radius = baseRadius || (gnomonHeight * 1.5);
  
  // Base circle
  const baseGeometry = new THREE.CylinderGeometry(radius, radius, 0.2, 64);
  const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xA0A0A0 });
  const base = new THREE.Mesh(baseGeometry, baseMaterial);
  base.position.y = 0.1;
  scene.add(base);
  
  // Gnomon (vertical stick)
  const gnomonRadius = 0.1;
  const gnomonGeometry = new THREE.CylinderGeometry(gnomonRadius, gnomonRadius, gnomonHeight, 16);
  const gnomonMaterial = new THREE.MeshStandardMaterial({ color: 0x8B7355 });
  const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
  gnomon.position.y = 0.1 + gnomonHeight / 2;
  scene.add(gnomon);
  
  return scene;
}

/**
 * Generate STL for Rama Yantra
 */
export function generateRamaYantraSTL(radius = 12, wallHeight = 12, pillarRadius = 1.6) {
  const scene = new THREE.Scene();
  
  const numPairs = 12;
  const unitAngle = (30 * Math.PI) / 180;
  const wallThickness = 2.0;
  const floorHeight = 1.5;
  
  // Central pillar
  const pillarGeometry = new THREE.CylinderGeometry(pillarRadius, pillarRadius, wallHeight, 48);
  const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0xE0E0E0 });
  const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
  pillar.position.y = wallHeight / 2;
  scene.add(pillar);
  
  // Pillar cap
  const capGeometry = new THREE.CylinderGeometry(pillarRadius, pillarRadius, 0.4, 48);
  const capMaterial = new THREE.MeshStandardMaterial({ color: 0xD68A74 });
  const cap = new THREE.Mesh(capGeometry, capMaterial);
  cap.position.y = wallHeight + 0.2;
  scene.add(cap);
  
  // Walls (simplified - create solid sectors)
  for (let i = 0; i < numPairs; i++) {
    const unitStart = i * unitAngle;
    const solidWidthRad = (18 * Math.PI) / 180; // 18° for Yantra A
    
    // Create wall sector using cylinder segment
    const wallShape = new THREE.Shape();
    const segments = 16;
    for (let j = 0; j <= segments; j++) {
      const angle = unitStart + (solidWidthRad * j) / segments;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (j === 0) wallShape.moveTo(x, y);
      else wallShape.lineTo(x, y);
    }
    for (let j = segments; j >= 0; j--) {
      const angle = unitStart + (solidWidthRad * j) / segments;
      const x = Math.cos(angle) * (radius + wallThickness);
      const y = Math.sin(angle) * (radius + wallThickness);
      wallShape.lineTo(x, y);
    }
    wallShape.closePath();
    
    const wallGeometry = new THREE.ExtrudeGeometry(wallShape, {
      depth: wallHeight,
      bevelEnabled: false,
    });
    wallGeometry.rotateX(-Math.PI / 2);
    wallGeometry.translate(0, wallHeight / 2, 0);
    
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xD68A74 });
    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
    scene.add(wall);
  }
  
  return scene;
}

/**
 * Generate STL for Samrat Yantra
 */
export function generateSamratYantraSTL(latitude = 26.92, gnomonHeight = 22.6) {
  const scene = new THREE.Scene();
  const FEET = 0.3048;
  
  const φ = THREE.MathUtils.degToRad(latitude);
  const H = gnomonHeight;
  const baseLength = H / Math.tan(φ);
  const dialRadius = H / (2 * Math.sin(φ));
  const gnomonWidth = 10 * FEET;
  const plinthRise = 2 * FEET;
  
  // Base podium
  const width = baseLength * 2.0;
  const depth = baseLength * 2.5;
  const podiumGeometry = new THREE.BoxGeometry(width, plinthRise, depth);
  const podiumMaterial = new THREE.MeshStandardMaterial({ color: 0xA65E3A });
  const podium = new THREE.Mesh(podiumGeometry, podiumMaterial);
  podium.position.y = plinthRise / 2;
  scene.add(podium);
  
  // Gnomon (triangular wall)
  const shape = new THREE.Shape();
  shape.moveTo(-baseLength / 2, 0);
  shape.lineTo(baseLength / 2, 0);
  shape.lineTo(baseLength / 2, H);
  shape.closePath();
  
  const wallGeometry = new THREE.ExtrudeGeometry(shape, {
    depth: gnomonWidth,
    bevelEnabled: false,
  });
  wallGeometry.translate(0, 0, -gnomonWidth / 2);
  wallGeometry.rotateY(Math.PI / 2);
  
  const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xF4EAD4 });
  const wall = new THREE.Mesh(wallGeometry, wallMaterial);
  wall.position.y = plinthRise;
  scene.add(wall);
  
  // Left quadrant (simplified curved dial)
  const leftQuadrant = createQuadrant(dialRadius, gnomonWidth, latitude, false);
  leftQuadrant.position.y = plinthRise + H * 0.5;
  scene.add(leftQuadrant);
  
  // Right quadrant
  const rightQuadrant = createQuadrant(dialRadius, gnomonWidth, latitude, true);
  rightQuadrant.position.y = plinthRise + H * 0.5;
  scene.add(rightQuadrant);
  
  return scene;
}

/**
 * Helper function to create quadrant geometry
 */
function createQuadrant(radius, width, latitude, isRight) {
  const group = new THREE.Group();
  const segments = 32;
  const depth = width * 0.8;
  const halfDepth = depth / 2;
  const outerRadius = radius;
  const innerRadius = radius - width;
  
  const baseAngle = -Math.PI / 2;
  const startAngle = isRight ? baseAngle : -Math.PI;
  const endAngle = isRight ? 0 : baseAngle;
  
  const basePointOffset = (radius / Math.tan(THREE.MathUtils.degToRad(latitude))) * 0.2;
  const centerOffsetX = isRight ? -basePointOffset : basePointOffset;
  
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
    
    // Outer surface
    indices.push(base, nextBase, base + 1);
    indices.push(base + 1, nextBase, nextBase + 1);
    // Inner surface
    indices.push(base + 2, base + 3, nextBase + 2);
    indices.push(base + 3, nextBase + 3, nextBase + 2);
    // Top
    indices.push(base, base + 2, nextBase);
    indices.push(base + 2, nextBase + 2, nextBase);
    // Bottom
    indices.push(base + 1, nextBase + 1, base + 3);
    indices.push(base + 3, nextBase + 1, nextBase + 3);
  }
  
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.translate(0, 0, -width * 0.4);
  
  const material = new THREE.MeshStandardMaterial({ color: 0xFFFCF5 });
  const mesh = new THREE.Mesh(geometry, material);
  
  mesh.rotation.x = Math.PI / 2 - THREE.MathUtils.degToRad(latitude);
  
  group.add(mesh);
  return group;
}

/**
 * Export yantra STL based on type and parameters
 */
export function exportYantraSTL(yantraId, params = {}) {
  let scene;
  let filename;
  
  switch (yantraId) {
    case 'shanku':
      scene = generateShankuYantraSTL(
        params.gnomonHeight || 2,
        params.baseRadius
      );
      filename = `shanku_yantra_${new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)}.stl`;
      break;
      
    case 'rama':
      scene = generateRamaYantraSTL(
        params.radius || 12,
        params.wallHeight || 12,
        params.pillarRadius || 1.6
      );
      filename = `rama_yantra_${new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)}.stl`;
      break;
      
    case 'samrat':
      scene = generateSamratYantraSTL(
        params.latitude || 26.92,
        params.gnomonHeight || 22.6
      );
      filename = `samrat_yantra_${new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)}.stl`;
      break;
      
    default:
      console.warn(`STL generation not yet implemented for yantra: ${yantraId}`);
      alert(`STL export is not yet available for ${yantraId}. Please use the 3D Editor to export.`);
      return;
  }
  
  if (scene) {
    exportToSTL(scene, filename, {
      includeHelpers: false,
    });
  }
}

