import jsPDF from 'jspdf';
import { calculateSamratYantra } from './yantraCalculations';
import { calculateShankuYantra, getDeclination, analyzeShankuStatus } from './shankuLogic';
import { 
  generateShankuStepImages, 
  generateRamaStepImages, 
  generateSamratStepImages 
} from './yantraStepImageGenerator';

/**
 * Calculate dimensions for Shanku Yantra based on latitude
 */
function calculateShankuDimensions(latitude, gnomonHeight = null) {
  // Recommended gnomon height based on latitude
  // For higher latitudes, taller gnomon is better
  const recommendedHeight = gnomonHeight || Math.max(1.5, Math.min(3, latitude / 10));
  const baseRadius = recommendedHeight * 1.5; // Base should accommodate all shadows
  
  return {
    gnomonHeight: recommendedHeight,
    baseRadius: baseRadius,
    gnomonDiameter: 0.1, // 10cm diameter
    baseHeight: 0.2, // 20cm base height
    recommendedScale: `1:${Math.round(recommendedHeight)}`,
  };
}

/**
 * Calculate dimensions for Rama Yantra based on latitude
 */
function calculateRamaDimensions(latitude) {
  // Wall height should be proportional to radius
  // For better shadow visibility, use larger dimensions
  const radius = Math.max(8, Math.min(15, latitude * 0.5));
  const wallHeight = radius; // Wall height = radius
  const pillarRadius = radius * 0.13; // Pillar is ~13% of radius
  const floorHeight = 1.5;
  const wallThickness = 2.0;
  
  return {
    radius: radius,
    wallHeight: wallHeight,
    pillarRadius: pillarRadius,
    floorHeight: floorHeight,
    wallThickness: wallThickness,
    numSectors: 12,
    sectorAngleA: 18, // Yantra A: 18° sectors
    sectorAngleB: 12, // Yantra B: 12° sectors
  };
}

/**
 * Calculate dimensions for Samrat Yantra based on latitude
 */
function calculateSamratDimensions(latitude) {
  const FEET = 0.3048;
  const φ = latitude * Math.PI / 180;
  
  // Standard gnomon height (can be adjusted)
  const gnomonHeight = 74 * FEET; // ~22.6 meters
  const baseLength = gnomonHeight / Math.tan(φ);
  const hypotenuseLength = gnomonHeight / Math.sin(φ);
  const dialRadius = gnomonHeight / (2 * Math.sin(φ));
  const dialTilt = 90 - latitude;
  const gnomonWidth = 10 * FEET;
  const plinthRise = 2 * FEET;
  
  return {
    gnomonHeight: gnomonHeight,
    baseLength: baseLength,
    hypotenuseLength: hypotenuseLength,
    dialRadius: dialRadius,
    dialTilt: dialTilt,
    gnomonWidth: gnomonWidth,
    plinthRise: plinthRise,
    podiumWidth: baseLength * 2.0,
    podiumDepth: baseLength * 2.5,
  };
}

/**
 * Helper function to load image and convert to base64 for PDF
 */
async function loadImageAsBase64(imgUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const dataURL = canvas.toDataURL('image/jpeg', 0.8);
        resolve(dataURL);
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };
    
    img.src = imgUrl;
  });
}

/**
 * Helper function to add image to PDF (handles async loading with CORS)
 */
async function addImageToPDF(doc, imgUrl, x, y, width, height) {
  try {
    // Try to load image as base64 to avoid CORS issues
    const base64Image = await loadImageAsBase64(imgUrl);
    doc.addImage(base64Image, 'JPEG', x, y, width, height, undefined, 'FAST');
  } catch (error) {
    // If image fails to load, add placeholder with instructions
    doc.setFontSize(9);
    doc.setTextColor(150, 150, 150);
    doc.setFont(undefined, 'italic');
    const placeholderText = '📷 Reference Image\n(Load from: ' + imgUrl.substring(0, 40) + '...)';
    const lines = doc.splitTextToSize(placeholderText, width);
    doc.text(lines, x, y + height / 2);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(0, 0, 0);
    // Draw a border to show where image should be
    doc.setDrawColor(200, 200, 200);
    doc.rect(x, y, width, height);
  }
}

/**
 * Generate comprehensive PDF guide for any yantra
 */
export async function generateYantraPDF(yantra, params = {}) {
  const {
    latitude = 26.92,
    longitude = 75.78,
    dayOfYear = null,
    timeOfDay = null,
    solarTime = 9.0,
    declination = 0.0,
  } = params;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let yPos = margin;

  // Helper function to add new page if needed
  const checkNewPage = (requiredSpace = 20) => {
    if (yPos + requiredSpace > pageHeight - margin) {
      doc.addPage();
      yPos = margin;
      return true;
    }
    return false;
  };

  // Helper function to add section title
  const addSectionTitle = (text, fontSize = 16) => {
    checkNewPage(30);
    yPos += 10;
    doc.setFontSize(fontSize);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(6, 182, 212); // #06B6D4
    doc.text(text, margin, yPos);
    yPos += 8;
    doc.setTextColor(0, 0, 0);
  };

  // Helper function to add text
  const addText = (text, fontSize = 11, isBold = false) => {
    checkNewPage(15);
    doc.setFontSize(fontSize);
    doc.setFont(undefined, isBold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, pageWidth - 2 * margin);
    doc.text(lines, margin, yPos);
    yPos += lines.length * (fontSize * 0.4) + 3;
  };

  // Helper function to add key-value pair
  const addKeyValue = (key, value, indent = 0) => {
    checkNewPage(10);
    doc.setFontSize(10);
    doc.setFont(undefined, 'bold');
    doc.text(key + ':', margin + indent, yPos);
    doc.setFont(undefined, 'normal');
    const valueLines = doc.splitTextToSize(value, pageWidth - 2 * margin - indent - 40);
    doc.text(valueLines, margin + indent + 30, yPos);
    yPos += valueLines.length * 4 + 3;
  };

  // Cover Page
  doc.setFillColor(45, 62, 95); // #2D3E5F
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  
  // Add main yantra image on cover
  if (yantra.img) {
    try {
      await addImageToPDF(doc, yantra.img, pageWidth / 2 - 60, 30, 120, 80);
    } catch (e) {
      // Continue if image fails
    }
  }
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont(undefined, 'bold');
  doc.text('JANTAR MANTAR', pageWidth / 2, 130, { align: 'center' });
  doc.text('INSTRUMENT GUIDE', pageWidth / 2, 150, { align: 'center' });
  
  doc.setFontSize(20);
  doc.text(yantra.name.toUpperCase(), pageWidth / 2, 170, { align: 'center' });
  
  doc.setFontSize(14);
  doc.setFont(undefined, 'normal');
  doc.text(yantra.subtitle, pageWidth / 2, 190, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(`Location: ${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E`, pageWidth / 2, 210, { align: 'center' });
  
  const date = new Date();
  doc.setFontSize(10);
  doc.text(`Generated: ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`, pageWidth / 2, 225, { align: 'center' });
  
  doc.setTextColor(212, 165, 116); // #D4A574
  doc.setFontSize(11);
  doc.text('Step-by-Step Construction Guide', pageWidth / 2, 240, { align: 'center' });
  doc.text('with Calculated Dimensions & Photos', pageWidth / 2, 252, { align: 'center' });
  
  doc.addPage();
  yPos = margin;

  // Page 1: Overview
  addSectionTitle('1. INSTRUMENT OVERVIEW', 18);
  
  // Add overview image
  if (yantra.img) {
    checkNewPage(90);
    try {
      await addImageToPDF(doc, yantra.img, margin, yPos, pageWidth - 2 * margin, 60);
      yPos += 65;
    } catch (e) {
      // Continue if image fails
    }
  }
  
  addText(yantra.desc, 11);
  yPos += 5;
  addText(`Objective: ${yantra.objective}`, 11);
  yPos += 5;
  
  if (yantra.details) {
    addText(`Theory: ${yantra.details.theory}`, 11);
    yPos += 5;
    addText(`Accuracy: ${yantra.details.accuracy}`, 11, true);
  }

  // Page 2: Calculated Dimensions
  addSectionTitle('2. CALCULATED DIMENSIONS FOR YOUR LOCATION', 16);
  addText(`Based on your coordinates: ${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`, 11, true);
  yPos += 3;
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  addText('⚠️ IMPORTANT: Use a GPS device to verify your exact location. Small errors in coordinates can affect accuracy.', 9);
  doc.setTextColor(0, 0, 0);
  yPos += 5;

  let dimensions = {};
  if (yantra.id === 'shanku') {
    dimensions = calculateShankuDimensions(latitude);
    addKeyValue('Gnomon Height', `${dimensions.gnomonHeight.toFixed(2)} meters`, 0);
    addKeyValue('Base Radius', `${dimensions.baseRadius.toFixed(2)} meters`, 0);
    addKeyValue('Gnomon Diameter', `${dimensions.gnomonDiameter.toFixed(2)} meters (10 cm)`, 0);
    addKeyValue('Base Height', `${dimensions.baseHeight.toFixed(2)} meters (20 cm)`, 0);
    addKeyValue('Recommended Scale', dimensions.recommendedScale, 0);
  } else if (yantra.id === 'rama') {
    dimensions = calculateRamaDimensions(latitude);
    addKeyValue('Yantra Radius', `${dimensions.radius.toFixed(2)} meters`, 0);
    addKeyValue('Wall Height', `${dimensions.wallHeight.toFixed(2)} meters`, 0);
    addKeyValue('Pillar Radius', `${dimensions.pillarRadius.toFixed(2)} meters`, 0);
    addKeyValue('Floor Height', `${dimensions.floorHeight.toFixed(2)} meters`, 0);
    addKeyValue('Wall Thickness', `${dimensions.wallThickness.toFixed(2)} meters`, 0);
    addKeyValue('Number of Sectors', `${dimensions.numSectors} pairs`, 0);
    addKeyValue('Yantra A Sector Angle', `${dimensions.sectorAngleA}° (72 min shadow)`, 0);
    addKeyValue('Yantra B Sector Angle', `${dimensions.sectorAngleB}° (48 min shadow)`, 0);
  } else if (yantra.id === 'samrat') {
    dimensions = calculateSamratDimensions(latitude);
    addKeyValue('Gnomon Height', `${dimensions.gnomonHeight.toFixed(2)} meters (~74 feet)`, 0);
    addKeyValue('Base Length', `${dimensions.baseLength.toFixed(2)} meters`, 0);
    addKeyValue('Hypotenuse Length', `${dimensions.hypotenuseLength.toFixed(2)} meters`, 0);
    addKeyValue('Dial Radius', `${dimensions.dialRadius.toFixed(2)} meters`, 0);
    addKeyValue('Dial Tilt Angle', `${dimensions.dialTilt.toFixed(2)}° (90° - latitude)`, 0);
    addKeyValue('Gnomon Width', `${dimensions.gnomonWidth.toFixed(2)} meters (~10 feet)`, 0);
    addKeyValue('Plinth Rise', `${dimensions.plinthRise.toFixed(2)} meters (~2 feet)`, 0);
    addKeyValue('Podium Width', `${dimensions.podiumWidth.toFixed(2)} meters`, 0);
    addKeyValue('Podium Depth', `${dimensions.podiumDepth.toFixed(2)} meters`, 0);
  }

  // Mathematical Formulas
  yPos += 5;
  addSectionTitle('3. MATHEMATICAL FORMULAS', 16);
  if (yantra.details?.formula) {
    doc.setFont('courier');
    doc.setFontSize(10);
    const formulaLines = yantra.details.formula.split('\n');
    formulaLines.forEach(line => {
      checkNewPage(8);
      doc.text(line, margin + 5, yPos);
      yPos += 6;
    });
    doc.setFont('helvetica');
  }

  // Step-by-Step Construction Guide
  yPos += 5;
  addSectionTitle('4. STEP-BY-STEP CONSTRUCTION GUIDE', 16);

  if (yantra.id === 'shanku') {
    // Generate step-by-step 3D images
    let stepImages = [];
    try {
      stepImages = await generateShankuStepImages(dimensions, latitude);
    } catch (error) {
      console.warn('Failed to generate step images, using fallback:', error);
    }
    
    const steps = [
      {
        step: 1,
        title: 'Prepare the Base',
        description: `Create a circular base with radius ${dimensions.baseRadius.toFixed(2)}m and height ${dimensions.baseHeight.toFixed(2)}m. Use stone or concrete for durability. Mark the center point clearly.`,
      },
      {
        step: 2,
        title: 'Install the Gnomon',
        description: `Place a vertical gnomon at the center with height ${dimensions.gnomonHeight.toFixed(2)}m and diameter ${dimensions.gnomonDiameter.toFixed(2)}m. Ensure it is perfectly vertical using a plumb line.`,
      },
      {
        step: 3,
        title: 'Mark Hour Lines',
        description: 'Divide the base into 24 equal sectors (one per hour). Mark radial lines from center to edge. Label them from 0 to 23 hours.',
      },
      {
        step: 4,
        title: 'Calibrate and Test',
        description: 'On a clear day, observe the shadow at different times. Verify that shadow length and direction match calculations for your latitude.',
      },
    ];
    
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      const stepImage = stepImages.find(img => img.step === s.step);
      
      checkNewPage(90);
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`Step ${s.step}: ${s.title}`, margin, yPos);
      yPos += 6;
      
      // Add 3D step image
      if (stepImage && stepImage.image) {
        try {
          doc.addImage(stepImage.image, 'PNG', margin, yPos, pageWidth - 2 * margin, 60);
          yPos += 65;
        } catch (e) {
          // If 3D image fails, try to use reference image
          if (yantra.img) {
            try {
              await addImageToPDF(doc, yantra.img, margin, yPos, pageWidth - 2 * margin, 50);
              yPos += 55;
            } catch (e2) {
              // Continue if both fail
            }
          }
        }
      } else if (yantra.img) {
        // Fallback to reference image if step image not available
        try {
          await addImageToPDF(doc, yantra.img, margin, yPos, pageWidth - 2 * margin, 50);
          yPos += 55;
        } catch (e) {
          // Continue if image fails
        }
      }
      
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const descLines = doc.splitTextToSize(s.description, pageWidth - 2 * margin);
      doc.text(descLines, margin + 5, yPos);
      yPos += descLines.length * 4 + 8;
    }
  } else if (yantra.id === 'rama') {
    // Generate step-by-step 3D images
    let stepImages = [];
    try {
      stepImages = await generateRamaStepImages(dimensions);
    } catch (error) {
      console.warn('Failed to generate step images, using fallback:', error);
    }
    
    const steps = [
      {
        step: 1,
        title: 'Prepare Foundation',
        description: `Dig a circular foundation pit with radius ${(dimensions.radius + 2).toFixed(2)}m. Fill with concrete base at depth ${dimensions.floorHeight.toFixed(2)}m.`,
      },
      {
        step: 2,
        title: 'Build Central Pillar',
        description: `Construct central pillar with radius ${dimensions.pillarRadius.toFixed(2)}m and height ${dimensions.wallHeight.toFixed(2)}m. Ensure it is perfectly vertical.`,
      },
      {
        step: 3,
        title: 'Construct Wall Sectors (Yantra A)',
        description: `Build ${dimensions.numSectors} wall sectors, each ${dimensions.sectorAngleA}° wide. Walls should be ${dimensions.wallThickness.toFixed(2)}m thick and ${dimensions.wallHeight.toFixed(2)}m high.`,
      },
      {
        step: 4,
        title: 'Construct Wall Sectors (Yantra B)',
        description: `Build second yantra with ${dimensions.sectorAngleB}° sectors, offset by 18° from Yantra A. This provides finer time resolution (48 min vs 72 min).`,
      },
      {
        step: 5,
        title: 'Mark Floor Sectors',
        description: 'Mark corresponding floor sectors beneath each wall. These help track shadow position when sun is lower.',
      },
    ];
    
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      const stepImage = stepImages.find(img => img.step === s.step);
      
      checkNewPage(90);
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`Step ${s.step}: ${s.title}`, margin, yPos);
      yPos += 6;
      
      // Add 3D step image
      if (stepImage && stepImage.image) {
        try {
          doc.addImage(stepImage.image, 'PNG', margin, yPos, pageWidth - 2 * margin, 60);
          yPos += 65;
        } catch (e) {
          // If 3D image fails, try to use reference image
          if (yantra.img) {
            try {
              await addImageToPDF(doc, yantra.img, margin, yPos, pageWidth - 2 * margin, 50);
              yPos += 55;
            } catch (e2) {
              // Continue if both fail
            }
          }
        }
      } else if (yantra.img) {
        // Fallback to reference image if step image not available
        try {
          await addImageToPDF(doc, yantra.img, margin, yPos, pageWidth - 2 * margin, 50);
          yPos += 55;
        } catch (e) {
          // Continue if image fails
        }
      }
      
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const descLines = doc.splitTextToSize(s.description, pageWidth - 2 * margin);
      doc.text(descLines, margin + 5, yPos);
      yPos += descLines.length * 4 + 8;
    }
  } else if (yantra.id === 'samrat') {
    // Generate step-by-step 3D images
    let stepImages = [];
    try {
      stepImages = await generateSamratStepImages(dimensions);
    } catch (error) {
      console.warn('Failed to generate step images, using fallback:', error);
    }
    
    const steps = [
      {
        step: 1,
        title: 'Build Base Podium',
        description: `Construct rectangular podium: width ${dimensions.podiumWidth.toFixed(2)}m, depth ${dimensions.podiumDepth.toFixed(2)}m, height ${dimensions.plinthRise.toFixed(2)}m. Use stone or concrete.`,
      },
      {
        step: 2,
        title: 'Construct Triangular Gnomon',
        description: `Build triangular wall (gnomon) with height ${dimensions.gnomonHeight.toFixed(2)}m, base length ${dimensions.baseLength.toFixed(2)}m, and width ${dimensions.gnomonWidth.toFixed(2)}m. Tilt angle = ${dimensions.dialTilt.toFixed(2)}° (90° - latitude).`,
      },
      {
        step: 3,
        title: 'Install Left Quadrant',
        description: `Create left curved dial with radius ${dimensions.dialRadius.toFixed(2)}m. Tilt at ${dimensions.dialTilt.toFixed(2)}° to match equatorial plane.`,
      },
      {
        step: 4,
        title: 'Install Right Quadrant',
        description: `Create right curved dial matching left quadrant. Both quadrants form a semicircle on the equatorial plane.`,
      },
      {
        step: 5,
        title: 'Mark Time Scales',
        description: 'Mark hour lines on both quadrants. Each hour represents 15° of rotation. Calibrate using known solar times.',
      },
    ];
    
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      const stepImage = stepImages.find(img => img.step === s.step);
      
      checkNewPage(90);
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text(`Step ${s.step}: ${s.title}`, margin, yPos);
      yPos += 6;
      
      // Add 3D step image
      if (stepImage && stepImage.image) {
        try {
          doc.addImage(stepImage.image, 'PNG', margin, yPos, pageWidth - 2 * margin, 60);
          yPos += 65;
        } catch (e) {
          // If 3D image fails, try to use reference image
          if (yantra.img) {
            try {
              await addImageToPDF(doc, yantra.img, margin, yPos, pageWidth - 2 * margin, 50);
              yPos += 55;
            } catch (e2) {
              // Continue if both fail
            }
          }
        }
      } else if (yantra.img) {
        // Fallback to reference image if step image not available
        try {
          await addImageToPDF(doc, yantra.img, margin, yPos, pageWidth - 2 * margin, 50);
          yPos += 55;
        } catch (e) {
          // Continue if image fails
        }
      }
      
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const descLines = doc.splitTextToSize(s.description, pageWidth - 2 * margin);
      doc.text(descLines, margin + 5, yPos);
      yPos += descLines.length * 4 + 8;
    }
  }

  // Analysis and Simulation Data
  yPos += 5;
  addSectionTitle('5. ANALYSIS & SIMULATION DATA', 16);
  
  if (yantra.id === 'shanku' && dayOfYear && timeOfDay !== null) {
    const calc = calculateShankuYantra(latitude, longitude, dayOfYear, timeOfDay);
    const declination = getDeclination(dayOfYear);
    const analysis = analyzeShankuStatus(latitude, declination, calc.shadowLen, calc.altitude, dayOfYear);
    
    addKeyValue('Current Day of Year', dayOfYear.toString(), 0);
    addKeyValue('Time of Day', `${Math.floor(timeOfDay)}:${Math.floor((timeOfDay % 1) * 60).toString().padStart(2, '0')}`, 0);
    addKeyValue('Sun Altitude', `${calc.altitude.toFixed(2)}°`, 0);
    addKeyValue('Sun Azimuth', `${calc.azimuth.toFixed(2)}°`, 0);
    addKeyValue('Shadow Length', `${calc.shadowLen.toFixed(2)} meters`, 0);
    addKeyValue('Solar Declination', `${declination.toFixed(2)}°`, 0);
    yPos += 3;
    addText(`Seasonal Status: ${analysis.dateStatus}`, 10, true);
    addText(`Shadow Direction: ${analysis.shadowDirection}`, 10);
    addText(`Ayana: ${analysis.ayana}`, 10);
  } else if (yantra.id === 'samrat') {
    const calc = calculateSamratYantra(solarTime, declination, latitude * Math.PI / 180);
    addKeyValue('Solar Time', `${solarTime.toFixed(1)} hours`, 0);
    addKeyValue('Declination', `${(declination * 180 / Math.PI).toFixed(2)}°`, 0);
    addKeyValue('Sun Altitude', `${calc.altitude.toFixed(2)}°`, 0);
    addKeyValue('Sun Azimuth', `${calc.azimuth.toFixed(2)}°`, 0);
    addKeyValue('Shadow Length', `${calc.shadowLen.toFixed(2)} meters`, 0);
  }

  // Materials and Tools
  yPos += 5;
  addSectionTitle('6. MATERIALS & TOOLS REQUIRED', 16);
  
  const materials = yantra.details?.materials || 'Stone, Concrete, Marble';
  addText(`Materials: ${materials}`, 11);
  yPos += 5;
  
  const toolsList = [
    'Measuring tape (minimum 10m)',
    'Level and plumb line',
    'Compass for orientation',
    'Protractor for angles',
    'Concrete mixer (if using concrete)',
    'Masonry tools',
    'GPS device for accurate location',
  ];
  
  addText('Essential Tools:', 11, true);
  toolsList.forEach(tool => {
    checkNewPage(8);
    doc.setFontSize(10);
    doc.text('• ' + tool, margin + 5, yPos);
    yPos += 5;
  });

  // Tips and Notes
  yPos += 5;
  addSectionTitle('7. IMPORTANT TIPS & NOTES', 16);
  
  const tips = [
    'Use a GPS device or smartphone app to get your exact latitude and longitude coordinates',
    'Ensure the instrument is oriented correctly (North-South alignment is critical)',
    'The dimensions provided are optimized specifically for your location coordinates',
    'Test the instrument on clear sunny days for best results',
    'Regular maintenance ensures accuracy over time',
    'Consider local weather patterns when choosing materials',
    'For best results, verify dimensions with a professional surveyor if building a permanent structure',
  ];
  
  tips.forEach((tip, idx) => {
    checkNewPage(10);
    doc.setFontSize(10);
    doc.text(`${idx + 1}. ${tip}`, margin + 5, yPos);
    yPos += 6;
  });

  // Final page with reference image
  yPos += 10;
  checkNewPage(100);
  addSectionTitle('8. REFERENCE IMAGES', 16);
  addText('Below are reference images of the completed instrument for visual guidance:', 11);
  yPos += 5;
  
  if (yantra.img) {
    try {
      await addImageToPDF(doc, yantra.img, margin, yPos, pageWidth - 2 * margin, 70);
      yPos += 75;
    } catch (e) {
      // Continue if image fails
    }
  }
  
  // Save PDF
  const filename = `${yantra.id}_yantra_construction_guide_${new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5)}.pdf`;
  doc.save(filename);
  
  return filename;
}

