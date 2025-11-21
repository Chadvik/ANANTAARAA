# Flutter Implementation - ANANTAARAA

This Flutter application has been converted from the React/JSX version with MVVM architecture.

## Architecture

### MVVM Structure
- **Models**: Data classes (`lib/models/`)
  - `yantra_model.dart` - Yantra data models
  - `community_post_model.dart` - Community post models
  - `daily_panchangam_model.dart` - Daily panchangam data
  - `app_mode.dart` - App mode enum

- **ViewModels**: State management (`lib/view_models/`)
  - `app_view_model.dart` - Main app state (navigation, mode, posts)
  - `yantra_detail_view_model.dart` - Yantra detail screen state

- **Views/Screens**: UI screens (`lib/screens/`)
  - `onboarding_screen.dart` - Initial onboarding
  - `heritage_explorer_screen.dart` - Heritage mode home
  - `scientist_mode_screen.dart` - Scientist mode home
  - `yantra_detail_screen.dart` - Yantra detail with tabs
  - `community_screen.dart` - Community feed
  - `loading_screen.dart` - Loading overlay
  - `placeholder_screens.dart` - AR/VR, Classroom, Compare, Profile, Docs

- **Widgets**: Reusable components (`lib/widgets/`)
  - `glass_card.dart` - Glass morphism card
  - `tilt_card.dart` - 3D tilt effect card
  - `animated_number.dart` - Animated number counter
  - `gold_logo.dart` - Animated logo
  - `star_field.dart` - Animated star background
  - `section_header.dart` - Section headers
  - `feature_button.dart` - Feature buttons
  - `side_menu.dart` - Side navigation menu
  - `nav_button.dart` - Bottom nav buttons

- **Core**: Theme and constants (`lib/core/`)
  - `app_theme.dart` - Colors, theme, enums

## Features Implemented

✅ Onboarding screen with mode selection
✅ Heritage Explorer mode with:
  - Hero tilt card
  - Feature buttons
  - Daily Panchangam display
✅ Scientist Mode with:
  - Lab interface header
  - Yantra carousel
  - Quick config panel
✅ Yantra Detail screen with:
  - Simulation tab (interactive sliders)
  - Theory & Math tab
  - Structure tab with downloads
✅ Community screen with posts and likes
✅ Side menu navigation
✅ Bottom navigation bar
✅ Mode switching (Heritage/Scientist)
✅ Loading states
✅ All animations and interactions

## Dependencies

- `provider` - State management
- `cached_network_image` - Image caching
- `flutter_svg` - SVG support
- `animations` - Animation utilities

## Running the App

```bash
cd mobile_app
flutter pub get
flutter run
```

## Notes

- Old screens in `lib/screens/` have been commented out (home_screen.dart)
- The app uses Provider for state management
- All UI matches the React version's design and interactions
- Theme colors and styles are preserved from the original

