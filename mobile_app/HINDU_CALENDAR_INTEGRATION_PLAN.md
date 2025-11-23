# Hindu Calendar Feature Integration Plan

## Overview
This document outlines the plan to integrate the Hindu Calendar (Panchang) feature from the web app into the Flutter mobile app.

---

## 1. Feature Analysis from Web App

### 1.1 Core Features Identified

#### **Calendar Grid**
- Monthly calendar view with 7-day week layout
- Date selection with visual feedback
- Month/year navigation (prev/next)
- Tithi number display on each date cell
- Today's date highlighting
- Selected date highlighting

#### **Panchang Data Display**
- **Tithi**: Name and number (1-30), Paksha (Shukla/Krishna)
- **Nakshatra**: Current nakshatra with remaining percentage
- **Yoga**: Current yoga
- **Karana**: Current karana
- **Moon Sign (Chandra Rashi)**: Zodiac sign of moon
- **Sun Sign (Surya Rashi)**: Zodiac sign of sun
- **Samvat**: Vikram Samvat year number and name
- **Lunar Month**: Current lunar month name
- **Sunrise/Sunset**: Time display

#### **3D Moon Phase Visualization**
- Realistic 3D moon model using Three.js
- Dynamic lighting based on tithi phase angle
- Phase label (New Moon, Full Moon, Waxing, Waning)
- Interactive 3D rendering

#### **Additional Features**
- Live clock display
- Ayanamsa display
- Location display (Ujjain default)
- Language toggle (English/Hindi)
- API integration for exact panchang data
- Local calculations for calendar grid (approximations)

---

## 2. Flutter Implementation Strategy

### 2.1 Architecture Components

#### **A. Data Models** (`lib/models/`)

**File: `panchang_model.dart`**
```dart
class PanchangModel {
  final Tithi tithi;
  final Nakshatra nakshatra;
  final Yoga yoga;
  final Karana karana;
  final String sunrise;
  final String sunset;
  final String moonSign;
  final String sunSign;
  final SamvatYear year;
  final LunarMonth lunarMonth;
  final double ayanamsa;
}

class Tithi {
  final int number; // 1-30
  final String name;
  final String paksha; // "Shukla" or "Krishna"
  final double leftPercentage;
}

class Nakshatra {
  final String name;
  final double leftPercentage;
}

class Yoga {
  final String name;
}

class Karana {
  final String name;
}

class SamvatYear {
  final int vikramChaitradiNumber;
  final String vikramChaitradiYearName;
}

class LunarMonth {
  final String lunarMonthName;
}
```

**File: `calendar_date_model.dart`**
```dart
class CalendarDateModel {
  final DateTime date;
  final bool inMonth;
  final TithiData? tithiData; // Approximate for grid
  
  CalendarDateModel({
    required this.date,
    required this.inMonth,
    this.tithiData,
  });
}

class TithiData {
  final int number;
  final String name;
}
```

#### **B. Services** (`lib/services/`)

**File: `panchang_service.dart`**
- API integration with Free Astrology API
- Fallback to local calculations
- Caching mechanism
- Error handling

**File: `astronomical_calculator.dart`**
- Julian date calculations
- Sun/Moon ecliptic longitude
- Tithi approximation
- Nakshatra approximation
- Month grid generation

#### **C. View Models** (`lib/view_models/`)

**File: `hindu_calendar_view_model.dart`**
- State management for calendar
- Selected date management
- Month/year navigation
- Panchang data fetching
- Language toggle
- Live clock updates

#### **D. Screens** (`lib/screens/`)

**File: `hindu_calendar_screen.dart`**
- Main calendar screen
- Layout similar to web app
- Responsive design for mobile

#### **E. Widgets** (`lib/widgets/`)

**File: `calendar_grid_widget.dart`**
- Monthly calendar grid
- Date cells with tithi numbers
- Selection handling

**File: `panchang_details_widget.dart`**
- Panchang data display cards
- Detail rows with icons
- Loading states

**File: `moon_phase_widget.dart`**
- 3D moon visualization (using Flutter 3D or alternative)
- Phase angle visualization
- Phase label display

**File: `live_clock_widget.dart`**
- Real-time clock display
- Updates every second

---

## 3. Technical Implementation Details

### 3.1 Dependencies to Add

Add to `pubspec.yaml`:
```yaml
dependencies:
  # 3D Graphics (choose one)
  flutter_3d_controller: ^0.1.0  # OR
  # flutter_gl: ^0.0.1  # For WebGL support
  
  # Date/Time utilities
  intl: ^0.19.0  # For date formatting and localization
  
  # State management (already have provider)
  # provider: ^6.1.1  # Already exists
  
  # HTTP (already have dio)
  # dio: ^5.4.0  # Already exists
  
  # Localization
  flutter_localizations:
    sdk: flutter
```

### 3.2 API Integration

**API Endpoint**: `https://json.freeastrologyapi.com/complete-panchang`

**Request Format**:
```dart
{
  "year": 2024,
  "month": 12,
  "date": 15,
  "hours": 10,
  "minutes": 30,
  "seconds": 0,
  "latitude": 23.1793,
  "longitude": 75.7848,
  "timezone": 5.5,
  "config": {
    "observation_point": "topocentric",
    "ayanamsha": "lahiri"
  }
}
```

**Response Structure** (from web app):
```dart
{
  "sun_rise": "06:47:14",
  "sun_set": "17:39:22",
  "tithi": {
    "number": 11,
    "name": "Ekadashi",
    "paksha": "Shukla",
    "left_precentage": 88.55
  },
  "nakshatra": {
    "name": "Rohini",
    "left_percentage": 57.42
  },
  "yoga": {
    "1": {"name": "Dhriti"}
  },
  "karana": {
    "1": {"name": "Taitula"}
  },
  "lunar_month": {
    "lunar_month_name": "Margashirsha"
  },
  "year": {
    "vikram_chaitradi_number": 2082,
    "vikram_chaitradi_year_name": "Vishwavasu"
  }
}
```

### 3.3 Astronomical Calculations

**Key Functions to Port from JavaScript**:

1. **Julian Date Calculation**
   ```dart
   double julianDateUTC(int year, int month, int day)
   ```

2. **Sun Ecliptic Longitude**
   ```dart
   double sunEclipticLongitude(double jd)
   ```

3. **Moon Ecliptic Longitude**
   ```dart
   double moonEclipticLongitude(double jd)
   ```

4. **Tithi Approximation**
   ```dart
   TithiData computeTithiApprox(double jd)
   ```

5. **Nakshatra Approximation**
   ```dart
   String computeNakshatraApprox(double jd)
   ```

6. **Month Grid Generation**
   ```dart
   List<CalendarDateModel> generateMonthGrid(int year, int month)
   ```

### 3.4 3D Moon Visualization

**Options for Flutter**:

1. **Option A: Flutter 3D Controller** (Recommended for simplicity)
   - Use `flutter_3d_controller` package
   - Load 3D moon model (GLB/GLTF)
   - Control lighting based on phase angle

2. **Option B: Custom Canvas/Shader**
   - Use Flutter's `CustomPainter` with shaders
   - Render moon sphere with lighting
   - More control but more complex

3. **Option C: WebView with Three.js** (Fallback)
   - Embed web view with Three.js code
   - Similar to web app implementation
   - Less native feel

**Recommended**: Start with Option A, fallback to Option C if needed.

### 3.5 Localization

**Implementation**:
- Use Flutter's `intl` package
- Create `lib/l10n/` directory
- Add `app_en.arb` and `app_hi.arb` files
- Support English and Hindi translations

**Key Strings to Localize**:
- Weekday names
- Month names
- Panchang labels (Tithi, Nakshatra, Yoga, etc.)
- Phase labels (New Moon, Full Moon, etc.)
- UI labels

---

## 4. UI/UX Design

### 4.1 Screen Layout

**Mobile-Optimized Layout**:
```
┌─────────────────────────────┐
│  Header (Title + Language)  │
├─────────────────────────────┤
│                             │
│   3D Moon Visualization     │
│      (Top Section)          │
│                             │
├─────────────────────────────┤
│  Selected Date Display      │
│  (Large Date + Month)       │
├─────────────────────────────┤
│  Panchang Details Card      │
│  - Tithi                    │
│  - Nakshatra                │
│  - Yoga, Karana             │
│  - Moon/Sun Signs           │
│  - Samvat, Lunar Month      │
│  - Sunrise/Sunset           │
├─────────────────────────────┤
│  Live Clock + Ayanamsa      │
│  (Side by side cards)       │
├─────────────────────────────┤
│  Calendar Grid              │
│  (Month view with dates)    │
│  [Prev] [Month Year] [Next] │
├─────────────────────────────┤
│  Weekday Headers            │
│  [Sun Mon Tue ... Sat]      │
├─────────────────────────────┤
│  Date Cells Grid            │
│  (7 columns, multiple rows) │
└─────────────────────────────┘
```

### 4.2 Color Scheme

Use existing app theme:
- **Background**: `AppColors.deepNavy` (#2D3E5F)
- **Accent**: `AppColors.gold` (#D4A574)
- **Text**: White with opacity variations
- **Cards**: Glass morphism effect (white/10 opacity)

### 4.3 Responsive Design

- **Portrait**: Stack layout (vertical)
- **Landscape**: Consider side-by-side layout
- **Tablet**: Use more horizontal space

---

## 5. Implementation Steps

### Phase 1: Foundation (Week 1)
1. ✅ Create data models (`panchang_model.dart`, `calendar_date_model.dart`)
2. ✅ Implement astronomical calculator (`astronomical_calculator.dart`)
3. ✅ Create panchang service with API integration (`panchang_service.dart`)
4. ✅ Set up localization files

### Phase 2: Core Features (Week 2)
5. ✅ Create view model (`hindu_calendar_view_model.dart`)
6. ✅ Build calendar grid widget (`calendar_grid_widget.dart`)
7. ✅ Build panchang details widget (`panchang_details_widget.dart`)
8. ✅ Implement month navigation

### Phase 3: Visual Features (Week 3)
9. ✅ Implement 3D moon visualization (`moon_phase_widget.dart`)
10. ✅ Create live clock widget (`live_clock_widget.dart`)
11. ✅ Add loading states and error handling
12. ✅ Implement date selection

### Phase 4: Polish (Week 4)
13. ✅ Add animations and transitions
14. ✅ Implement language toggle
15. ✅ Add location display
16. ✅ Testing and bug fixes
17. ✅ Performance optimization

---

## 6. File Structure

```
mobile_app/lib/
├── models/
│   ├── panchang_model.dart          [NEW]
│   └── calendar_date_model.dart     [NEW]
├── services/
│   ├── panchang_service.dart        [NEW]
│   └── astronomical_calculator.dart [NEW]
├── view_models/
│   └── hindu_calendar_view_model.dart [NEW]
├── screens/
│   └── hindu_calendar_screen.dart   [NEW]
├── widgets/
│   ├── calendar_grid_widget.dart    [NEW]
│   ├── panchang_details_widget.dart [NEW]
│   ├── moon_phase_widget.dart       [NEW]
│   └── live_clock_widget.dart       [NEW]
└── l10n/
    ├── app_en.arb                   [NEW]
    └── app_hi.arb                   [NEW]
```

---

## 7. Testing Considerations

### Unit Tests
- Astronomical calculations accuracy
- Date grid generation
- Tithi/Nakshatra calculations

### Integration Tests
- API service calls
- View model state management
- Date selection flow

### UI Tests
- Calendar navigation
- Date selection
- Language toggle
- Loading states

---

## 8. Performance Optimization

1. **Caching**: Cache panchang data for dates
2. **Lazy Loading**: Load month data on demand
3. **Approximations**: Use local calculations for grid, API for selected date
4. **3D Rendering**: Optimize moon visualization performance
5. **Memory**: Dispose resources properly (3D models, timers)

---

## 9. Future Enhancements

1. **Offline Mode**: Store calculated panchang data locally
2. **Notifications**: Alert for important tithis/festivals
3. **Festival Calendar**: Highlight important Hindu festivals
4. **Multiple Locations**: Allow user to set custom location
5. **Export**: Share panchang data
6. **Widget**: Home screen widget for daily panchang

---

## 10. Notes

- **API Key**: The web app uses a placeholder API key. Replace with actual key in production.
- **3D Moon**: Consider using a simpler 2D visualization initially if 3D proves complex.
- **Localization**: Start with English, add Hindi support incrementally.
- **Approximations**: Grid uses approximations to avoid 30+ API calls per month. Only selected date uses exact API data.

---

## 11. References

- Web App Implementation: `web_app/src/features/HinduCalendar.jsx`
- Free Astrology API: `https://json.freeastrologyapi.com/complete-panchang`
- Flutter 3D: `https://pub.dev/packages/flutter_3d_controller`
- Flutter Localization: `https://docs.flutter.dev/development/accessibility-and-localization/internationalization`

---

**Document Version**: 1.0  
**Last Updated**: 2024-12-19  
**Status**: Planning Phase

