import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import * as THREE from 'three';

/**
 * Export a 3D scene or group to STL format
 * @param {THREE.Scene|THREE.Group|THREE.Object3D} object - The Three.js object to export
 * @param {string} filename - The filename for the exported STL file
 * @param {Object} options - Export options
 * @param {boolean} options.binary - Whether to export as binary STL (default: false, ASCII)
 * @param {boolean} options.includeHelpers - Whether to include helper objects (default: false)
 * @param {Function} options.filter - Optional filter function to include/exclude objects
 */
export function exportToSTL(object, filename = 'model.stl', options = {}) {
  const {
    binary = false,
    includeHelpers = false,
    filter = null
  } = options;

  // Create a temporary scene to collect all meshes
  const tempScene = new THREE.Scene();
  
  // Recursively collect all meshes from the object
  object.traverse((child) => {
    // Skip helpers unless explicitly included
    if (!includeHelpers && (
      child instanceof THREE.GridHelper ||
      child instanceof THREE.AxesHelper ||
      child instanceof THREE.ArrowHelper ||
      child.type === 'Line' ||
      child.type === 'Text'
    )) {
      return;
    }

    // Apply filter if provided
    if (filter && !filter(child)) {
      return;
    }

    // Clone meshes to export
    if (child instanceof THREE.Mesh) {
      // Create a clone to avoid modifying the original
      const clone = child.clone();
      
      // Apply world matrix to the clone
      clone.applyMatrix4(child.matrixWorld);
      clone.matrix.identity();
      clone.matrixWorld.identity();
      
      tempScene.add(clone);
    }
  });

  // If no meshes found, show error
  if (tempScene.children.length === 0) {
    console.warn('No meshes found to export. Make sure you have placed components in the scene.');
    alert('No 3D objects found to export. Please add components to the scene first.');
    return;
  }

  // Create exporter
  const exporter = new STLExporter();
  
  // Export the scene
  const result = exporter.parse(tempScene, { binary });

  // Create blob and download
  const blob = new Blob([result], { type: binary ? 'application/octet-stream' : 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.stl') ? filename : `${filename}.stl`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  console.log(`Exported ${tempScene.children.length} mesh(es) to ${filename}`);
}

/**
 * Export specific objects from a scene
 * @param {THREE.Scene} scene - The Three.js scene
 * @param {string[]} objectNames - Array of object names to export
 * @param {string} filename - The filename for the exported STL file
 * @param {Object} options - Export options
 */
export function exportObjectsToSTL(scene, objectNames, filename = 'model.stl', options = {}) {
  const tempScene = new THREE.Scene();
  
  scene.traverse((child) => {
    if (child instanceof THREE.Mesh && objectNames.includes(child.name)) {
      const clone = child.clone();
      clone.applyMatrix4(child.matrixWorld);
      clone.matrix.identity();
      clone.matrixWorld.identity();
      tempScene.add(clone);
    }
  });

  if (tempScene.children.length === 0) {
    console.warn('No matching objects found to export.');
    alert('No matching objects found to export.');
    return;
  }

  const exporter = new STLExporter();
  const result = exporter.parse(tempScene, { binary: options.binary || false });
  
  const blob = new Blob([result], { type: options.binary ? 'application/octet-stream' : 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.stl') ? filename : `${filename}.stl`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

