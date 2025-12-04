import 'package:home_widget/home_widget.dart';
import 'widget_service.dart';

/// Callback dispatcher for home widget updates
/// This is called by the native platform when the widget needs to update
@pragma('vm:entry-point')
void callbackDispatcher(Uri? uri) async {
  if (uri != null) {
    // Handle widget click/tap if needed
    HomeWidget.launchApp();
  }
  
  // Update widget data
  final service = WidgetService();
  await service.updateWidget();
}

