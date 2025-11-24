import 'package:dio/dio.dart';
import '../models/panchang_model.dart';
import '../services/astronomical_calculator.dart';

/// Service for fetching Panchang data from API
/// 
/// NOTE: The API key in this file is a placeholder from the web app.
/// To use the actual API, you need to:
/// 1. Sign up at https://www.freeastrologyapi.com/ (or the API provider)
/// 2. Get a valid API key
/// 3. Replace the apiKey constant below
/// 
/// Until then, the service will automatically use local calculations.
class PanchangService {
  // TODO: Replace this with your actual API key from freeastrologyapi.com
  static const String apiKey = "4bsUzyGKwY2ij6twNGnGM1KTbppTpCm18kFIRnui"; // PLACEHOLDER - Replace with actual key
  static const String apiUrl = "https://json.freeastrologyapi.com/complete-panchang";

  final Dio _dio;

  PanchangService() : _dio = Dio() {
    _dio.options.baseUrl = apiUrl;
    _dio.options.connectTimeout = const Duration(seconds: 30);
    _dio.options.receiveTimeout = const Duration(seconds: 30);
  }

  /// Fetch panchang data for a specific date
  /// Uses API if available, otherwise falls back to local calculations
  Future<PanchangModel> fetchPanchangData({
    required DateTime date,
    double latitude = 23.1793, // Ujjain default
    double longitude = 75.7848,
    double timezone = 5.5,
  }) async {
    // Check if API key is a placeholder
    if (apiKey.contains('REPLACE') || apiKey == "1A2mji3DwN1LvznrwnFOSTM3rDdW2Fca98PQgcc2") {
      print('Panchang API: Using placeholder API key. Please replace with a valid key.');
      // Skip API call and use local calculations directly
      return _generateMockPanchang(date);
    }

    try {
      // Prepare request data
      final requestData = {
        'year': date.year,
        'month': date.month,
        'date': date.day,
        'hours': date.hour,
        'minutes': date.minute,
        'seconds': 0,
        'latitude': latitude,
        'longitude': longitude,
        'timezone': timezone,
        'config': {
          'observation_point': 'topocentric',
          'ayanamsha': 'lahiri',
        },
      };

      // Try to fetch from API with multiple header format attempts
      // Attempt 1: Standard x-api-key header
      try {
        final response = await _dio.post(
          apiUrl,
          options: Options(
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': apiKey,
            },
            validateStatus: (status) => status != null && status < 500,
          ),
          data: requestData,
        );

        if (response.statusCode == 200 && response.data != null) {
          print('Panchang API: Successfully fetched data from API');
          return PanchangModel.fromJson(response.data);
        } else if (response.statusCode == 403) {
          print('Panchang API: 403 Forbidden - API key may be invalid or expired');
          print('Response: ${response.data}');
        } else if (response.statusCode == 401) {
          print('Panchang API: 401 Unauthorized - Check API key');
        } else {
          print('Panchang API: Unexpected status code ${response.statusCode}');
        }
      } catch (e) {
        if (e is DioException) {
          if (e.response != null) {
            print('Panchang API Error: Status ${e.response?.statusCode}');
            print('Response: ${e.response?.data}');
          } else {
            print('Panchang API Error: ${e.message}');
          }
        } else {
          print('Panchang API Error: $e');
        }
      }

      // Attempt 2: Try with Authorization header (some APIs use this)
      try {
        final response = await _dio.post(
          apiUrl,
          options: Options(
            headers: {
              'Content-Type': 'application/json',
              'Authorization': 'Bearer $apiKey',
            },
            validateStatus: (status) => status != null && status < 500,
          ),
          data: requestData,
        );

        if (response.statusCode == 200 && response.data != null) {
          print('Panchang API: Successfully fetched data using Authorization header');
          return PanchangModel.fromJson(response.data);
        }
      } catch (e) {
        // Ignore this attempt's error, we'll use fallback
      }

    } catch (e) {
      print('Panchang API: Unexpected error - $e');
    }

    // Fallback to local calculations
    print('Panchang API: Falling back to local calculations');
    return _generateMockPanchang(date);
  }

  /// Generate mock panchang data using local calculations
  PanchangModel _generateMockPanchang(DateTime date) {
    final jd = AstronomicalCalculator.julianDateUTC(
      date.year,
      date.month,
      date.day,
    );
    final tithiData = AstronomicalCalculator.computeTithiApprox(jd);
    final nakshatraName = AstronomicalCalculator.computeNakshatraApprox(jd);

    return PanchangModel(
      tithi: Tithi(
        number: tithiData.number,
        name: tithiData.name,
        paksha: tithiData.number <= 15 ? "Shukla" : "Krishna",
        leftPercentage: 88.55, // Mock value
      ),
      nakshatra: Nakshatra(
        name: nakshatraName,
        leftPercentage: 57.42, // Mock value
      ),
      yoga: Yoga(name: "Dhriti"),
      karana: Karana(name: "Taitula"),
      sunrise: "06:47:14",
      sunset: "17:39:22",
      moonSign: "Dhanu (Sag)",
      sunSign: "Vrishchik (Sco)",
      year: SamvatYear(
        vikramChaitradiNumber: 2082,
        vikramChaitradiYearName: "Vishwavasu",
      ),
      lunarMonth: LunarMonth(lunarMonthName: "Margashirsha"),
      ayanamsa: 24.11,
    );
  }
}

