# Yantra Integration Plan

## Overview
Integrate yantra features into the web app's scientist mode. Currently supporting Samrat Yantra, Shanku Yantra, and Rama Yantra.

## Current Yantras
1. **Samrat Yantra** - Supreme Sun Dial (with calculations)
2. **Shanku Yantra** - Gnomon Instrument (visualization ready)
3. **Rama Yantra** - Cylindrical Sundial (visualization ready)

## Todo List

### Phase 1: Samrat Yantra ✅ COMPLETED
- [x] Create yantra.md planning document
- [x] Update YANTRAS constants with full card details (theory, formula, dimensions, materials, accuracy)
- [x] Create SamratYantraDetail component with:
  - [x] Full card details display
  - [x] HTML illustration integration (iframe component)
  - [x] Findings/results section below illustration
  - [x] Simulation controls (solarTime, declination, play/pause, reset)
  - [x] Replace "Real-time Data" with "Simulation & Control" panel
  - [x] Add PDF download button (placeholder - needs backend implementation)
  - [x] Add 3D STL file download button (placeholder - needs backend implementation)
- [x] Create HTML illustration component wrapper (YantraIllustration.jsx)
- [x] Create placeholder HTML file (samrat_yantra_standalone.html)
- [x] Add state management for simulation variables (solarTime, declination, isPlaying)
- [x] Calculate and display shadow length and azimuth based on inputs
- [x] Style components to match existing design system
- [x] Integrate with ScientistDashboard to show detail view when Samrat Yantra is selected

### Phase 2: Shanku Yantra ✅ COMPLETED
- [x] Add Shanku Yantra to constants with full details
- [x] Create shanku_illustration.html file
- [x] Update YantraIllustration to support Shanku parameters (latitude, longitude, dayOfYear, timeOfDay)
- [x] Integrate with ScientistDashboard
- [ ] Add calculation utilities for Shanku (if needed)
- [ ] Add simulation controls (if needed)

### Phase 3: Rama Yantra ✅ COMPLETED
- [x] Add Rama Yantra to constants with full details
- [x] Create rama_samrat_yantra.html file
- [x] Update YantraIllustration to support Rama
- [x] Integrate with ScientistDashboard
- [ ] Add calculation utilities for Rama (if needed)
- [ ] Add simulation controls (if needed)

### Phase 4: Additional Features ✅ COMPLETED
- [x] Create reusable YantraIllustration component
- [x] Create reusable SimulationControls component
- [x] Create reusable YantraDetail component for all yantras
- [x] Update ScientistDashboard with Heritage mode style layout
- [ ] Add animation transitions between yantras
- [ ] Optimize performance for 3D rendering
- [ ] Implement PDF download functionality (backend API)
- [ ] Implement 3D STL file download functionality (backend API)

## Variables Reference (from Flutter)

### Samrat Yantra & Rama Yantra
- `solarTime`: 4-20 hours (default: 9.0)
- `declination`: Solar declination in radians (default: 0.0, equinox)
- `isPlaying`: Boolean for animation state
- `shadowLen`: Calculated shadow length in meters
- `azimuth`: Calculated azimuth angle in degrees

### Shanku Yantra
- `latitude`: Location latitude (default: 26.92 for Jaipur)
- `longitude`: Location longitude (default: 75.78 for Jaipur)
- `dayOfYear`: Day of the year (1-365)
- `timeOfDay`: Time in hours (0-24)

### Common
- `isPlaying`: Boolean for animation state

## File Structure
```
web_app/
├── yantra.md (planning document) ✅
├── public/
│   ├── samrat_yantra_standalone.html ✅
│   ├── shanku_illustration.html ✅
│   └── rama_samrat_yantra.html ✅
├── src/
│   ├── features/
│   │   ├── ScientistDashboard.jsx (Heritage mode style layout) ✅
│   │   ├── YantraDetail.jsx (reusable for all yantras) ✅
│   │   └── SamratYantraDetail.jsx (legacy - can be removed) ✅
│   ├── components/
│   │   ├── yantra/
│   │   │   ├── YantraIllustration.jsx (supports all yantras) ✅
│   │   │   ├── SimulationControls.jsx (for Samrat) ✅
│   │   │   └── YantraFindings.jsx ✅
│   │   └── ...
│   ├── data/
│   │   └── constants.js (Samrat, Shanku, Rama) ✅
│   └── utils/
│       └── yantraCalculations.js (Samrat calculations) ✅
```

## Implementation Status

### ✅ Completed (Phase 1 - Samrat Yantra)
1. **Planning & Structure**
   - Created yantra.md with comprehensive todo list
   - Defined file structure and component architecture

2. **Data Layer**
   - Updated YANTRAS constants with full details (theory, formula, dimensions, materials, accuracy)
   - Created yantraCalculations.js utility with calculation functions matching Flutter implementation

3. **Components**
   - **SamratYantraDetail.jsx**: Main detail view component with full layout
   - **YantraIllustration.jsx**: Iframe wrapper for HTML illustrations
   - **SimulationControls.jsx**: Interactive controls for solar time, declination, play/pause
   - **YantraFindings.jsx**: Display calculated results (shadow length, azimuth, altitude)

4. **Integration**
   - Updated ScientistDashboard to show SamratYantraDetail when Samrat Yantra is selected
   - Created placeholder HTML file for illustration

5. **Features**
   - Real-time calculation of shadow length and azimuth
   - Auto-play animation that cycles through solar time
   - Responsive layout matching existing design system
   - Download buttons for PDF and STL (placeholders ready for backend)

### ✅ Completed (All Phases)
1. **All Three Yantras Integrated**
   - Samrat Yantra with full calculations and simulation controls
   - Shanku Yantra with visualization (latitude, longitude, dayOfYear, timeOfDay)
   - Rama Yantra with visualization (solarTime, declination)

2. **UI/UX Improvements**
   - Heritage mode style layout in ScientistDashboard
   - Inline preview with "Click to Open" functionality
   - Clean, organized layout matching Heritage Explorer

3. **HTML Illustrations**
   - All three HTML files created and working
   - Proper parameter passing via postMessage
   - Canvas-based visualizations with real-time updates

### 🔄 Next Steps
1. Replace placeholder HTML visualizations with actual Three.js models (when provided)
2. Implement PDF download functionality (backend API)
3. Implement 3D STL file download functionality (backend API)
4. Add calculation utilities for Shanku and Rama (if needed)
5. Add simulation controls for Shanku and Rama (if needed)
6. Test and refine the integration

