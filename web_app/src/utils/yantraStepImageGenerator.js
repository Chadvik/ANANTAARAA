import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';

/**
 * Render a 3D scene to image (canvas)
 */
function renderSceneToImage(scene, camera, width = 800, height = 600) {
  return new Promise((resolve) => {
    try {
      // Create a temporary canvas element
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      
      const renderer = new THREE.WebGLRenderer({ 
        canvas: canvas,
        antialias: true, 
        alpha: true,
        preserveDrawingBuffer: true // Important for toDataURL
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(2);
      
      // Render the scene
      renderer.render(scene, camera);
      
      // Get the image data
      const dataURL = canvas.toDataURL('image/png', 0.95);
      
      // Cleanup
      renderer.dispose();
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(mat => mat.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      
      resolve(dataURL);
    } catch (error) {
      console.error('Error rendering scene to image:', error);
      // Return a placeholder if rendering fails
      resolve(null);
    }
  });
}

/**
 * Generate step-by-step images for Shanku Yantra construction
 */
export async function generateShankuStepImages(dimensions, latitude) {
  const images = [];
  const width = 800;
  const height = 600;
  
  // Camera setup
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
  camera.position.set(5, 5, 5);
  camera.lookAt(0, 0, 0);
  
  // Step 1: Base only
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);
    
    // Grid
    const gridHelper = new THREE.GridHelper(20, 20, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Base circle
    const baseGeometry = new THREE.CylinderGeometry(
      dimensions.baseRadius,
      dimensions.baseRadius,
      dimensions.baseHeight,
      64
    );
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xA0A0A0 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = dimensions.baseHeight / 2;
    scene.add(base);
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 1, title: 'Step 1: Base Circle', image: imageData });
  }
  
  // Step 2: Base + Gnomon
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(20, 20, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Base
    const baseGeometry = new THREE.CylinderGeometry(
      dimensions.baseRadius,
      dimensions.baseRadius,
      dimensions.baseHeight,
      64
    );
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xA0A0A0 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = dimensions.baseHeight / 2;
    scene.add(base);
    
    // Gnomon
    const gnomonGeometry = new THREE.CylinderGeometry(
      dimensions.gnomonDiameter / 2,
      dimensions.gnomonDiameter / 2,
      dimensions.gnomonHeight,
      16
    );
    const gnomonMaterial = new THREE.MeshStandardMaterial({ color: 0x8B7355 });
    const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    gnomon.position.y = dimensions.baseHeight + dimensions.gnomonHeight / 2;
    scene.add(gnomon);
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 2, title: 'Step 2: Base + Gnomon', image: imageData });
  }
  
  // Step 3: Base + Gnomon + Hour Markers
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(20, 20, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Base
    const baseGeometry = new THREE.CylinderGeometry(
      dimensions.baseRadius,
      dimensions.baseRadius,
      dimensions.baseHeight,
      64
    );
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0xA0A0A0 });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = dimensions.baseHeight / 2;
    scene.add(base);
    
    // Gnomon
    const gnomonGeometry = new THREE.CylinderGeometry(
      dimensions.gnomonDiameter / 2,
      dimensions.gnomonDiameter / 2,
      dimensions.gnomonHeight,
      16
    );
    const gnomonMaterial = new THREE.MeshStandardMaterial({ color: 0x8B7355 });
    const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    gnomon.position.y = dimensions.baseHeight + dimensions.gnomonHeight / 2;
    scene.add(gnomon);
    
    // Hour markers (radial lines)
    const markerMaterial = new THREE.LineBasicMaterial({ color: 0xF59E0B });
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const points = [
        new THREE.Vector3(0, dimensions.baseHeight + 0.01, 0),
        new THREE.Vector3(
          Math.cos(angle) * dimensions.baseRadius,
          dimensions.baseHeight + 0.01,
          Math.sin(angle) * dimensions.baseRadius
        ),
      ];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geometry, markerMaterial);
      scene.add(line);
    }
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 3, title: 'Step 3: With Hour Markers', image: imageData });
  }
  
  return images;
}

/**
 * Generate step-by-step images for Rama Yantra construction
 */
export async function generateRamaStepImages(dimensions) {
  const images = [];
  const width = 800;
  const height = 600;
  
  const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
  camera.position.set(0, 45, 70);
  camera.lookAt(0, 15, 0);
  
  // Step 1: Foundation Base
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(200, 200, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Foundation base
    const baseGeometry = new THREE.CylinderGeometry(
      dimensions.radius + 2,
      dimensions.radius + 2,
      0.4,
      64
    );
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x5C5C5C });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.2;
    scene.add(base);
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 1, title: 'Step 1: Foundation Base', image: imageData });
  }
  
  // Step 2: Foundation + Central Pillar
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(200, 200, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Foundation
    const baseGeometry = new THREE.CylinderGeometry(
      dimensions.radius + 2,
      dimensions.radius + 2,
      0.4,
      64
    );
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x5C5C5C });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.2;
    scene.add(base);
    
    // Central pillar
    const pillarGeometry = new THREE.CylinderGeometry(
      dimensions.pillarRadius,
      dimensions.pillarRadius,
      dimensions.wallHeight,
      48
    );
    const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0xE0E0E0 });
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    pillar.position.y = dimensions.wallHeight / 2;
    scene.add(pillar);
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 2, title: 'Step 2: Central Pillar', image: imageData });
  }
  
  // Step 3: Foundation + Pillar + Walls (Yantra A)
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(200, 200, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Foundation
    const baseGeometry = new THREE.CylinderGeometry(
      dimensions.radius + 2,
      dimensions.radius + 2,
      0.4,
      64
    );
    const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x5C5C5C });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.2;
    scene.add(base);
    
    // Pillar
    const pillarGeometry = new THREE.CylinderGeometry(
      dimensions.pillarRadius,
      dimensions.pillarRadius,
      dimensions.wallHeight,
      48
    );
    const pillarMaterial = new THREE.MeshStandardMaterial({ color: 0xE0E0E0 });
    const pillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    pillar.position.y = dimensions.wallHeight / 2;
    scene.add(pillar);
    
    // Walls (simplified - show a few sectors)
    const numPairs = dimensions.numSectors;
    const unitAngle = (30 * Math.PI) / 180;
    const solidWidthRad = (dimensions.sectorAngleA * Math.PI) / 180;
    
    for (let i = 0; i < numPairs; i++) {
      const unitStart = i * unitAngle;
      const startAngle = unitStart;
      
      const wallShape = new THREE.Shape();
      const segments = 8;
      for (let j = 0; j <= segments; j++) {
        const angle = startAngle + (solidWidthRad * j) / segments;
        const x = Math.cos(angle) * dimensions.radius;
        const y = Math.sin(angle) * dimensions.radius;
        if (j === 0) wallShape.moveTo(x, y);
        else wallShape.lineTo(x, y);
      }
      for (let j = segments; j >= 0; j--) {
        const angle = startAngle + (solidWidthRad * j) / segments;
        const x = Math.cos(angle) * (dimensions.radius + dimensions.wallThickness);
        const y = Math.sin(angle) * (dimensions.radius + dimensions.wallThickness);
        wallShape.lineTo(x, y);
      }
      wallShape.closePath();
      
      const wallGeometry = new THREE.ExtrudeGeometry(wallShape, {
        depth: dimensions.wallHeight,
        bevelEnabled: false,
      });
      wallGeometry.rotateX(-Math.PI / 2);
      wallGeometry.translate(0, dimensions.wallHeight / 2, 0);
      
      const wallMaterial = new THREE.MeshStandardMaterial({ color: 0xD68A74 });
      const wall = new THREE.Mesh(wallGeometry, wallMaterial);
      scene.add(wall);
    }
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 3, title: 'Step 3: With Wall Sectors (Yantra A)', image: imageData });
  }
  
  return images;
}

/**
 * Generate step-by-step images for Samrat Yantra construction
 */
export async function generateSamratStepImages(dimensions) {
  const images = [];
  const width = 800;
  const height = 600;
  
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 500);
  camera.position.set(90, 60, 100);
  camera.lookAt(0, 15, 0);
  
  // Step 1: Base Podium
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(200, 200, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Base podium
    const podiumGeometry = new THREE.BoxGeometry(
      dimensions.podiumWidth,
      dimensions.plinthRise,
      dimensions.podiumDepth
    );
    const podiumMaterial = new THREE.MeshStandardMaterial({ color: 0xA65E3A });
    const podium = new THREE.Mesh(podiumGeometry, podiumMaterial);
    podium.position.y = dimensions.plinthRise / 2;
    scene.add(podium);
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 1, title: 'Step 1: Base Podium', image: imageData });
  }
  
  // Step 2: Podium + Gnomon
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(200, 200, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Podium
    const podiumGeometry = new THREE.BoxGeometry(
      dimensions.podiumWidth,
      dimensions.plinthRise,
      dimensions.podiumDepth
    );
    const podiumMaterial = new THREE.MeshStandardMaterial({ color: 0xA65E3A });
    const podium = new THREE.Mesh(podiumGeometry, podiumMaterial);
    podium.position.y = dimensions.plinthRise / 2;
    scene.add(podium);
    
    // Triangular gnomon (simplified as a box for visualization)
    const gnomonShape = new THREE.Shape();
    gnomonShape.moveTo(-dimensions.baseLength / 2, 0);
    gnomonShape.lineTo(dimensions.baseLength / 2, 0);
    gnomonShape.lineTo(dimensions.baseLength / 2, dimensions.gnomonHeight);
    gnomonShape.closePath();
    
    const gnomonGeometry = new THREE.ExtrudeGeometry(gnomonShape, {
      depth: dimensions.gnomonWidth,
      bevelEnabled: false,
    });
    gnomonGeometry.translate(0, 0, -dimensions.gnomonWidth / 2);
    gnomonGeometry.rotateY(Math.PI / 2);
    
    const gnomonMaterial = new THREE.MeshStandardMaterial({ color: 0xF4EAD4 });
    const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    gnomon.position.y = dimensions.plinthRise;
    scene.add(gnomon);
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 2, title: 'Step 2: Podium + Gnomon', image: imageData });
  }
  
  // Step 3: Podium + Gnomon + Left Quadrant
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(200, 200, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Podium
    const podiumGeometry = new THREE.BoxGeometry(
      dimensions.podiumWidth,
      dimensions.plinthRise,
      dimensions.podiumDepth
    );
    const podiumMaterial = new THREE.MeshStandardMaterial({ color: 0xA65E3A });
    const podium = new THREE.Mesh(podiumGeometry, podiumMaterial);
    podium.position.y = dimensions.plinthRise / 2;
    scene.add(podium);
    
    // Gnomon
    const gnomonShape = new THREE.Shape();
    gnomonShape.moveTo(-dimensions.baseLength / 2, 0);
    gnomonShape.lineTo(dimensions.baseLength / 2, 0);
    gnomonShape.lineTo(dimensions.baseLength / 2, dimensions.gnomonHeight);
    gnomonShape.closePath();
    
    const gnomonGeometry = new THREE.ExtrudeGeometry(gnomonShape, {
      depth: dimensions.gnomonWidth,
      bevelEnabled: false,
    });
    gnomonGeometry.translate(0, 0, -dimensions.gnomonWidth / 2);
    gnomonGeometry.rotateY(Math.PI / 2);
    
    const gnomonMaterial = new THREE.MeshStandardMaterial({ color: 0xF4EAD4 });
    const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    gnomon.position.y = dimensions.plinthRise;
    scene.add(gnomon);
    
    // Left quadrant (simplified as a curved surface)
    const quadrantGroup = new THREE.Group();
    const quadrantGeometry = new THREE.RingGeometry(
      dimensions.dialRadius - dimensions.gnomonWidth,
      dimensions.dialRadius,
      32,
      1,
      -Math.PI,
      -Math.PI / 2
    );
    const quadrantMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xFFFCF5,
      side: THREE.DoubleSide 
    });
    const quadrant = new THREE.Mesh(quadrantGeometry, quadrantMaterial);
    quadrant.rotation.x = Math.PI / 2 - (dimensions.dialTilt * Math.PI / 180);
    quadrant.position.y = dimensions.plinthRise + dimensions.gnomonHeight * 0.5;
    quadrantGroup.add(quadrant);
    scene.add(quadrantGroup);
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 3, title: 'Step 3: With Left Quadrant', image: imageData });
  }
  
  // Step 4: Complete with both quadrants
  {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1E293B);
    
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(10, 20, 10);
    scene.add(directionalLight);
    
    const gridHelper = new THREE.GridHelper(200, 200, 0x6b7280, 0x4b5563);
    scene.add(gridHelper);
    
    // Podium
    const podiumGeometry = new THREE.BoxGeometry(
      dimensions.podiumWidth,
      dimensions.plinthRise,
      dimensions.podiumDepth
    );
    const podiumMaterial = new THREE.MeshStandardMaterial({ color: 0xA65E3A });
    const podium = new THREE.Mesh(podiumGeometry, podiumMaterial);
    podium.position.y = dimensions.plinthRise / 2;
    scene.add(podium);
    
    // Gnomon
    const gnomonShape = new THREE.Shape();
    gnomonShape.moveTo(-dimensions.baseLength / 2, 0);
    gnomonShape.lineTo(dimensions.baseLength / 2, 0);
    gnomonShape.lineTo(dimensions.baseLength / 2, dimensions.gnomonHeight);
    gnomonShape.closePath();
    
    const gnomonGeometry = new THREE.ExtrudeGeometry(gnomonShape, {
      depth: dimensions.gnomonWidth,
      bevelEnabled: false,
    });
    gnomonGeometry.translate(0, 0, -dimensions.gnomonWidth / 2);
    gnomonGeometry.rotateY(Math.PI / 2);
    
    const gnomonMaterial = new THREE.MeshStandardMaterial({ color: 0xF4EAD4 });
    const gnomon = new THREE.Mesh(gnomonGeometry, gnomonMaterial);
    gnomon.position.y = dimensions.plinthRise;
    scene.add(gnomon);
    
    // Left quadrant
    const leftQuadrantGeometry = new THREE.RingGeometry(
      dimensions.dialRadius - dimensions.gnomonWidth,
      dimensions.dialRadius,
      32,
      1,
      -Math.PI,
      -Math.PI / 2
    );
    const quadrantMaterial = new THREE.MeshStandardMaterial({ 
      color: 0xFFFCF5,
      side: THREE.DoubleSide 
    });
    const leftQuadrant = new THREE.Mesh(leftQuadrantGeometry, quadrantMaterial);
    leftQuadrant.rotation.x = Math.PI / 2 - (dimensions.dialTilt * Math.PI / 180);
    leftQuadrant.position.y = dimensions.plinthRise + dimensions.gnomonHeight * 0.5;
    scene.add(leftQuadrant);
    
    // Right quadrant
    const rightQuadrantGeometry = new THREE.RingGeometry(
      dimensions.dialRadius - dimensions.gnomonWidth,
      dimensions.dialRadius,
      32,
      1,
      -Math.PI / 2,
      0
    );
    const rightQuadrant = new THREE.Mesh(rightQuadrantGeometry, quadrantMaterial);
    rightQuadrant.rotation.x = Math.PI / 2 - (dimensions.dialTilt * Math.PI / 180);
    rightQuadrant.position.y = dimensions.plinthRise + dimensions.gnomonHeight * 0.5;
    scene.add(rightQuadrant);
    
    const imageData = await renderSceneToImage(scene, camera, width, height);
    images.push({ step: 4, title: 'Step 4: Complete with Both Quadrants', image: imageData });
  }
  
  return images;
}

