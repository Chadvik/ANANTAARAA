package com.example.anantara

import android.content.Context
import android.content.SharedPreferences
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private val CHANNEL = "com.example.anantara/widget_data"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, CHANNEL).setMethodCallHandler { call, result ->
            if (call.method == "saveWidgetData") {
                try {
                    val key = call.argument<String>("key") ?: ""
                    val value = call.argument<String>("value") ?: ""
                    
                    // Save to home_widget SharedPreferences file (what the widget reads from)
                    val prefs = getSharedPreferences("home_widget", Context.MODE_PRIVATE)
                    prefs.edit().putString(key, value).apply()
                    
                    // Trigger widget update after saving data
                    try {
                        val intent = android.content.Intent(this, PanchangWidgetProvider::class.java)
                        intent.action = android.appwidget.AppWidgetManager.ACTION_APPWIDGET_UPDATE
                        val ids = android.appwidget.AppWidgetManager.getInstance(this)
                            .getAppWidgetIds(android.content.ComponentName(this, PanchangWidgetProvider::class.java))
                        intent.putExtra(android.appwidget.AppWidgetManager.EXTRA_APPWIDGET_IDS, ids)
                        sendBroadcast(intent)
                    } catch (e: Exception) {
                        android.util.Log.e("MainActivity", "Error triggering widget update: ${e.message}")
                    }
                    
                    result.success(true)
                } catch (e: Exception) {
                    result.error("SAVE_ERROR", "Failed to save widget data: ${e.message}", null)
                }
            } else {
                result.notImplemented()
            }
        }
    }
}
