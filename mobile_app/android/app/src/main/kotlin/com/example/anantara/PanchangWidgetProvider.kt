package com.example.anantara

import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.SharedPreferences
import android.widget.RemoteViews

/**
 * Widget provider for displaying Hindu Panchang information on the home screen
 */
class PanchangWidgetProvider : AppWidgetProvider() {
    
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        android.util.Log.d("PanchangWidget", "onUpdate called with ${appWidgetIds.size} widget(s)")
        for (appWidgetId in appWidgetIds) {
            try {
                updateAppWidget(context, appWidgetManager, appWidgetId)
            } catch (e: Exception) {
                android.util.Log.e("PanchangWidget", "Exception in onUpdate for widget $appWidgetId: ${e.message}")
                android.util.Log.e("PanchangWidget", "Stack trace: ${android.util.Log.getStackTraceString(e)}")
            }
        }
    }

    override fun onEnabled(context: Context) {
        // Widget enabled - update immediately when first added
        val appWidgetManager = AppWidgetManager.getInstance(context)
        val appWidgetIds = appWidgetManager.getAppWidgetIds(
            android.content.ComponentName(context, PanchangWidgetProvider::class.java)
        )
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onDisabled(context: Context) {
        // Widget disabled
    }
    
    override fun onReceive(context: Context, intent: android.content.Intent) {
        super.onReceive(context, intent)
        // Handle manual update requests
        if (intent.action == AppWidgetManager.ACTION_APPWIDGET_UPDATE) {
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val appWidgetIds = appWidgetManager.getAppWidgetIds(
                android.content.ComponentName(context, PanchangWidgetProvider::class.java)
            )
            for (appWidgetId in appWidgetIds) {
                updateAppWidget(context, appWidgetManager, appWidgetId)
            }
        }
    }
}

internal fun updateAppWidget(
    context: Context,
    appWidgetManager: AppWidgetManager,
    appWidgetId: Int
) {
    android.util.Log.d("PanchangWidget", "=== Starting widget update for ID: $appWidgetId ===")
    try {
        // Read data from SharedPreferences (used by home_widget package)
        // home_widget package stores data in FlutterSharedPreferences
        val prefsFlutter = context.getSharedPreferences("FlutterSharedPreferences", Context.MODE_PRIVATE)
        val prefsHomeWidget = context.getSharedPreferences("home_widget", Context.MODE_PRIVATE)
        
        // Log all available keys for debugging
        android.util.Log.d("PanchangWidget", "FlutterSharedPreferences keys: ${prefsFlutter.all.keys}")
        android.util.Log.d("PanchangWidget", "home_widget keys: ${prefsHomeWidget.all.keys}")
        
        // Helper function to read string values from SharedPreferences
        // Try multiple key formats to find the data
        fun getString(key: String, defaultValue: String): String {
            try {
                // Method 1: Try home_widget direct storage (our backup method)
                val directKey = "home_widget_$key"
                val directValue = prefsHomeWidget.getString(directKey, null)
                if (directValue != null && directValue.isNotEmpty()) {
                    android.util.Log.d("PanchangWidget", "Found $key via direct storage: $directValue")
                    return directValue
                }
                
                // Method 2: Try Flutter SharedPreferences with home_widget format
                val homeWidgetKey = "flutter.home_widget_$key"
                val flutterValue = prefsFlutter.getString(homeWidgetKey, null)
                if (flutterValue != null && flutterValue.isNotEmpty()) {
                    // Flutter SharedPreferences stores as JSON string, parse it
                    try {
                        var parsed = flutterValue.trim()
                        if (parsed.startsWith("\"") && parsed.endsWith("\"")) {
                            parsed = parsed.substring(1, parsed.length - 1)
                        }
                        parsed = parsed.replace("\\\"", "\"")
                        android.util.Log.d("PanchangWidget", "Found $key via flutter.home_widget: $parsed")
                        return parsed
                    } catch (e: Exception) {
                        android.util.Log.e("PanchangWidget", "Error parsing $key: ${e.message}")
                        return flutterValue
                    }
                }
                
                // Method 3: Try direct flutter key
                val directFlutterKey = "flutter.$key"
                val directFlutterValue = prefsFlutter.getString(directFlutterKey, null)
                if (directFlutterValue != null && directFlutterValue.isNotEmpty()) {
                    var parsed = directFlutterValue.trim()
                    if (parsed.startsWith("\"") && parsed.endsWith("\"")) {
                        parsed = parsed.substring(1, parsed.length - 1)
                    }
                    android.util.Log.d("PanchangWidget", "Found $key via flutter: $parsed")
                    return parsed
                }
                
                // Method 4: Try in home_widget preferences without prefix
                val simpleValue = prefsHomeWidget.getString(key, null)
                if (simpleValue != null && simpleValue.isNotEmpty()) {
                    android.util.Log.d("PanchangWidget", "Found $key via simple key: $simpleValue")
                    return simpleValue
                }
            } catch (e: Exception) {
                android.util.Log.e("PanchangWidget", "Error reading $key: ${e.message}")
            }
            
            android.util.Log.d("PanchangWidget", "Using default for $key: $defaultValue")
            return defaultValue
        }
        
        // Get widget data with safe defaults - always show something
        val date = getString("date", "")
        val tithi = getString("tithi", "")
        val paksha = getString("paksha", "")
        val nakshatra = getString("nakshatra", "")
        val sunrise = getString("sunrise", "")
        val location = getString("location", "")
        
        // If no data available, show default placeholder content
        val hasData = date.isNotEmpty() || tithi.isNotEmpty()
        
        // Use current date if no date available
        val displayDate = if (date.isEmpty()) {
            val today = java.util.Calendar.getInstance()
            val dayOfWeek = when (today.get(java.util.Calendar.DAY_OF_WEEK)) {
                java.util.Calendar.SUNDAY -> "Sunday"
                java.util.Calendar.MONDAY -> "Monday"
                java.util.Calendar.TUESDAY -> "Tuesday"
                java.util.Calendar.WEDNESDAY -> "Wednesday"
                java.util.Calendar.THURSDAY -> "Thursday"
                java.util.Calendar.FRIDAY -> "Friday"
                java.util.Calendar.SATURDAY -> "Saturday"
                else -> ""
            }
            val month = when (today.get(java.util.Calendar.MONTH)) {
                0 -> "Jan"
                1 -> "Feb"
                2 -> "Mar"
                3 -> "Apr"
                4 -> "May"
                5 -> "Jun"
                6 -> "Jul"
                7 -> "Aug"
                8 -> "Sep"
                9 -> "Oct"
                10 -> "Nov"
                11 -> "Dec"
                else -> ""
            }
            "$dayOfWeek, $month ${today.get(java.util.Calendar.DAY_OF_MONTH)}, ${today.get(java.util.Calendar.YEAR)}"
        } else {
            date
        }
        
        val displayTithi = if (tithi.isEmpty()) "Tap to load" else tithi
        val displayNakshatra = if (nakshatra.isEmpty()) "Nakshatra: --" else "Nakshatra: $nakshatra"
        val displaySunrise = if (sunrise.isEmpty()) "Sunrise: --:--" else "Sunrise: $sunrise"
        val displayPaksha = if (paksha.isEmpty()) "" else paksha
        val displayLocation = if (location.isEmpty()) "" else location
        
        android.util.Log.d("PanchangWidget", "Widget data - date: $displayDate, tithi: $displayTithi, location: $displayLocation, hasData: $hasData")

        // Construct the layout with error handling - use simplified layout
        val layoutId: Int
        try {
            layoutId = R.layout.widget_panchang_ultra_simple
            android.util.Log.d("PanchangWidget", "Layout ID: $layoutId")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Layout not found: ${e.message}")
            android.util.Log.e("PanchangWidget", "Stack trace: ${android.util.Log.getStackTraceString(e)}")
            return // Exit early if layout not found
        }
        
        val views: RemoteViews
        try {
            views = RemoteViews(context.packageName, layoutId)
            android.util.Log.d("PanchangWidget", "RemoteViews created successfully")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Error creating RemoteViews: ${e.message}")
            android.util.Log.e("PanchangWidget", "Stack trace: ${android.util.Log.getStackTraceString(e)}")
            return // Exit early if RemoteViews creation fails
        }
        
        // Set text values safely with individual error handling - always show something
        try {
            views.setTextViewText(R.id.widget_date, displayDate)
            android.util.Log.d("PanchangWidget", "Set date successfully: $displayDate")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Error setting date: ${e.message}")
            try {
                views.setTextViewText(R.id.widget_date, "Tap to open app")
            } catch (e2: Exception) {
                android.util.Log.e("PanchangWidget", "Critical error setting date: ${e2.message}")
            }
        }
        
        try {
            // Show/hide location based on whether it exists
            if (displayLocation.isNotEmpty()) {
                views.setTextViewText(R.id.widget_location, displayLocation)
                views.setViewVisibility(R.id.widget_location, android.view.View.VISIBLE)
            } else {
                views.setViewVisibility(R.id.widget_location, android.view.View.GONE)
            }
            android.util.Log.d("PanchangWidget", "Set location successfully: $displayLocation")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Error setting location: ${e.message}")
            try {
                views.setViewVisibility(R.id.widget_location, android.view.View.GONE)
            } catch (e2: Exception) {
                android.util.Log.e("PanchangWidget", "Error hiding location: ${e2.message}")
            }
        }
        
        try {
            views.setTextViewText(R.id.widget_tithi, displayTithi)
            android.util.Log.d("PanchangWidget", "Set tithi successfully: $displayTithi")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Error setting tithi: ${e.message}")
            try {
                views.setTextViewText(R.id.widget_tithi, "Tap to load")
            } catch (e2: Exception) {
                android.util.Log.e("PanchangWidget", "Critical error setting tithi: ${e2.message}")
            }
        }
        
        try {
            // Show/hide paksha based on whether it exists
            if (displayPaksha.isNotEmpty()) {
                views.setTextViewText(R.id.widget_paksha, displayPaksha)
                views.setViewVisibility(R.id.widget_paksha, android.view.View.VISIBLE)
            } else {
                views.setViewVisibility(R.id.widget_paksha, android.view.View.GONE)
            }
            android.util.Log.d("PanchangWidget", "Set paksha successfully: $displayPaksha")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Error setting paksha: ${e.message}")
            try {
                views.setViewVisibility(R.id.widget_paksha, android.view.View.GONE)
            } catch (e2: Exception) {
                android.util.Log.e("PanchangWidget", "Error hiding paksha: ${e2.message}")
            }
        }
        
        try {
            views.setTextViewText(R.id.widget_nakshatra, displayNakshatra)
            android.util.Log.d("PanchangWidget", "Set nakshatra successfully: $displayNakshatra")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Error setting nakshatra: ${e.message}")
            try {
                views.setTextViewText(R.id.widget_nakshatra, "Nakshatra: --")
            } catch (e2: Exception) {
                android.util.Log.e("PanchangWidget", "Critical error setting nakshatra: ${e2.message}")
            }
        }
        
        try {
            views.setTextViewText(R.id.widget_sunrise, displaySunrise)
            android.util.Log.d("PanchangWidget", "Set sunrise successfully: $displaySunrise")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Error setting sunrise: ${e.message}")
            try {
                views.setTextViewText(R.id.widget_sunrise, "Sunrise: --:--")
            } catch (e2: Exception) {
                android.util.Log.e("PanchangWidget", "Critical error setting sunrise: ${e2.message}")
            }
        }
        
        try {
            // Add click action to open the app - use try-catch for Android version compatibility
            try {
                val intent = android.content.Intent(context, com.example.anantara.MainActivity::class.java)
                intent.flags = android.content.Intent.FLAG_ACTIVITY_NEW_TASK or android.content.Intent.FLAG_ACTIVITY_CLEAR_TOP
                
                // Use FLAG_IMMUTABLE for Android 12+ (API 31+), FLAG_MUTABLE for older versions
                val flags = if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.S) {
                    android.app.PendingIntent.FLAG_UPDATE_CURRENT or android.app.PendingIntent.FLAG_IMMUTABLE
                } else {
                    android.app.PendingIntent.FLAG_UPDATE_CURRENT
                }
                
                val pendingIntent = android.app.PendingIntent.getActivity(
                    context,
                    0,
                    intent,
                    flags
                )
                
                // Set click on the root layout
                views.setOnClickPendingIntent(R.id.widget_root_layout, pendingIntent)
                android.util.Log.d("PanchangWidget", "Set click intent successfully")
            } catch (e: Exception) {
                android.util.Log.w("PanchangWidget", "Could not set click intent: ${e.message}")
                // Continue without click intent - widget will still display
            }
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "Error setting click intent: ${e.message}")
        }

        // Instruct the widget manager to update the widget
        android.util.Log.d("PanchangWidget", "About to call updateAppWidget for ID: $appWidgetId")
        try {
            appWidgetManager.updateAppWidget(appWidgetId, views)
            android.util.Log.d("PanchangWidget", "✅ Widget updated successfully for widget ID: $appWidgetId")
        } catch (e: Exception) {
            android.util.Log.e("PanchangWidget", "❌ Error updating widget manager: ${e.message}")
            android.util.Log.e("PanchangWidget", "Stack trace: ${android.util.Log.getStackTraceString(e)}")
            // Don't throw - try to show at least something with default content
            try {
                android.util.Log.d("PanchangWidget", "Attempting to show fallback state")
                val errorViews = RemoteViews(context.packageName, layoutId)
                val today = java.util.Calendar.getInstance()
                val dayOfWeek = when (today.get(java.util.Calendar.DAY_OF_WEEK)) {
                    java.util.Calendar.SUNDAY -> "Sunday"
                    java.util.Calendar.MONDAY -> "Monday"
                    java.util.Calendar.TUESDAY -> "Tuesday"
                    java.util.Calendar.WEDNESDAY -> "Wednesday"
                    java.util.Calendar.THURSDAY -> "Thursday"
                    java.util.Calendar.FRIDAY -> "Friday"
                    java.util.Calendar.SATURDAY -> "Saturday"
                    else -> ""
                }
                val month = when (today.get(java.util.Calendar.MONTH)) {
                    0 -> "Jan"
                    1 -> "Feb"
                    2 -> "Mar"
                    3 -> "Apr"
                    4 -> "May"
                    5 -> "Jun"
                    6 -> "Jul"
                    7 -> "Aug"
                    8 -> "Sep"
                    9 -> "Oct"
                    10 -> "Nov"
                    11 -> "Dec"
                    else -> ""
                }
                val fallbackDate = "$dayOfWeek, $month ${today.get(java.util.Calendar.DAY_OF_MONTH)}, ${today.get(java.util.Calendar.YEAR)}"
                errorViews.setTextViewText(R.id.widget_date, fallbackDate)
                errorViews.setTextViewText(R.id.widget_tithi, "Tap to load")
                errorViews.setTextViewText(R.id.widget_nakshatra, "Nakshatra: --")
                errorViews.setTextViewText(R.id.widget_sunrise, "Sunrise: --:--")
                errorViews.setViewVisibility(R.id.widget_location, android.view.View.GONE)
                errorViews.setViewVisibility(R.id.widget_paksha, android.view.View.GONE)
                appWidgetManager.updateAppWidget(appWidgetId, errorViews)
                android.util.Log.d("PanchangWidget", "Fallback state displayed")
            } catch (e2: Exception) {
                android.util.Log.e("PanchangWidget", "❌ Critical error showing fallback state: ${e2.message}")
                android.util.Log.e("PanchangWidget", "Critical stack trace: ${android.util.Log.getStackTraceString(e2)}")
            }
        }
        android.util.Log.d("PanchangWidget", "=== Widget update completed for ID: $appWidgetId ===")
    } catch (e: Exception) {
        android.util.Log.e("PanchangWidget", "❌❌❌ FATAL ERROR in updateAppWidget: ${e.message}")
        android.util.Log.e("PanchangWidget", "Fatal stack trace: ${android.util.Log.getStackTraceString(e)}")
        // Try to show at least something with default content
        try {
            android.util.Log.d("PanchangWidget", "Attempting minimal recovery")
            val views = RemoteViews(context.packageName, R.layout.widget_panchang_ultra_simple)
            val today = java.util.Calendar.getInstance()
            val dayOfWeek = when (today.get(java.util.Calendar.DAY_OF_WEEK)) {
                java.util.Calendar.SUNDAY -> "Sunday"
                java.util.Calendar.MONDAY -> "Monday"
                java.util.Calendar.TUESDAY -> "Tuesday"
                java.util.Calendar.WEDNESDAY -> "Wednesday"
                java.util.Calendar.THURSDAY -> "Thursday"
                java.util.Calendar.FRIDAY -> "Friday"
                java.util.Calendar.SATURDAY -> "Saturday"
                else -> ""
            }
            val month = when (today.get(java.util.Calendar.MONTH)) {
                0 -> "Jan"
                1 -> "Feb"
                2 -> "Mar"
                3 -> "Apr"
                4 -> "May"
                5 -> "Jun"
                6 -> "Jul"
                7 -> "Aug"
                8 -> "Sep"
                9 -> "Oct"
                10 -> "Nov"
                11 -> "Dec"
                else -> ""
            }
            val fallbackDate = "$dayOfWeek, $month ${today.get(java.util.Calendar.DAY_OF_MONTH)}, ${today.get(java.util.Calendar.YEAR)}"
            views.setTextViewText(R.id.widget_date, fallbackDate)
            views.setTextViewText(R.id.widget_tithi, "Tap to load")
            views.setTextViewText(R.id.widget_nakshatra, "Nakshatra: --")
            views.setTextViewText(R.id.widget_sunrise, "Sunrise: --:--")
            views.setViewVisibility(R.id.widget_location, android.view.View.GONE)
            views.setViewVisibility(R.id.widget_paksha, android.view.View.GONE)
            appWidgetManager.updateAppWidget(appWidgetId, views)
            android.util.Log.d("PanchangWidget", "Minimal recovery successful")
        } catch (e2: Exception) {
            android.util.Log.e("PanchangWidget", "❌❌❌ COMPLETE FAILURE: ${e2.message}")
            android.util.Log.e("PanchangWidget", "Complete failure stack trace: ${android.util.Log.getStackTraceString(e2)}")
        }
    }
}

