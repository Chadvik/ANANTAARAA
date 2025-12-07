# Hindu Panchang Widget Setup Guide

This guide explains how to set up and use the Hindu Panchang widget feature in the mobile app.

## Overview

The widget displays today's Panchang information on your home screen, including:
- Current date
- Tithi (lunar day) with Paksha (phase)
- Nakshatra (lunar mansion)
- Sunrise time
- Location

## Features

- **Automatic Updates**: The widget updates when the app is opened or when the date changes
- **Location Aware**: Uses your saved location preferences from the Hindu Calendar screen
- **No Internet Required**: Panchang calculations are done locally using astronomical math

## How to Add the Widget

### Android

1. Long press on your home screen
2. Tap "Widgets" or "Add widget"
3. Find "Anantaaraa" or "Panchang Widget"
4. Tap and hold the widget, then drag it to your desired location
5. Release to place the widget

## Widget Updates

The widget automatically updates:
- When you open the Hindu Calendar screen
- When you change your location in the app
- Periodically (every 30 minutes via system updates)

## Location Settings

The widget uses the location you've set in the Hindu Calendar screen. To change it:
1. Open the Hindu Calendar screen in the app
2. Use the location picker to select your city
3. The widget will automatically update with the new location

## Technical Details

- **Package Used**: `home_widget` (^0.7.1)
- **Data Storage**: SharedPreferences (managed by home_widget)
- **Widget Provider**: Custom Android AppWidgetProvider
- **Update Frequency**: Manual updates via app + periodic system updates (30 min)

## Files Structure

- `lib/services/widget_service.dart` - Widget data management service
- `lib/services/widget_callback.dart` - Widget update callback handler
- `android/app/src/main/kotlin/.../PanchangWidgetProvider.kt` - Android widget provider
- `android/app/src/main/res/layout/widget_panchang_layout.xml` - Widget layout
- `android/app/src/main/res/xml/widget_panchang_info.xml` - Widget configuration

## Troubleshooting

If the widget doesn't update:
1. Make sure you've opened the Hindu Calendar screen at least once
2. Check that location permissions are granted (if using GPS)
3. Remove and re-add the widget if needed
4. Restart the app to trigger an initial update

## Future Enhancements

- iOS widget support (requires WidgetKit configuration)
- Multiple widget sizes (small, medium, large)
- Tap widget to open app to specific date
- Customizable display options

