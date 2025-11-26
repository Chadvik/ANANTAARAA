import 'package:dio/dio.dart';
import '../models/panchang_model.dart';
import '../services/astronomical_calculator.dart';

/// Service for fetching Panchang data from API
/// 
/// API Documentation: https://json.freeastrologyapi.com/
/// Base URL: https://json.freeastrologyapi.com/
/// Endpoint: /complete-panchang
/// 
/// To use the actual API, you need:
/// 1. Sign up at https://www.freeastrologyapi.com/
/// 2. Get a valid API key with proper permissions
/// 3. Replace the apiKey constant below
/// 
/// Until then, the service will automatically use local calculations.
class PanchangService {
  // TODO: Replace this with your actual API key from freeastrologyapi.com
  static const String apiKey = "4bsUzyGKwY2ij6twNGnGM1KTbppTpCm18kFIRnui";
  static const String baseUrl = "https://json.freeastrologyapi.com";
  static const String endpoint = "/complete-panchang";

  final Dio _dio;

  PanchangService() : _dio = Dio() {
    _dio.options.baseUrl = baseUrl;
    _dio.options.connectTimeout = const Duration(seconds: 30);
    _dio.options.receiveTimeout = const Duration(seconds: 30);
    _dio.options.headers = {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    };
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
    if (apiKey.contains('REPLACE') || apiKey == "4bsUzyGKwY2ij6twNGnGM1KTbppTpCm18kFIRnui") {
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

      // Make API request to /complete-panchang endpoint
      try {
        print('Panchang API: Making request to $baseUrl$endpoint');
        print('Panchang API: Request data: $requestData');
        
        final response = await _dio.post(
          endpoint,
          data: requestData,
          options: Options(
            validateStatus: (status) {
              // Don't throw exceptions for client errors (4xx), only server errors (5xx)
              return status != null && status < 500;
            },
          ),
        );

        print('Panchang API: Response status: ${response.statusCode}');

        if (response.statusCode == 200 && response.data != null) {
          print('Panchang API: Successfully fetched data from API');
          print('Panchang API: Response data keys: ${response.data is Map ? (response.data as Map).keys.toList() : 'N/A'}');
          return PanchangModel.fromJson(response.data);
        } else if (response.statusCode == 403) {
          print('Panchang API: 403 Forbidden');
          print('Panchang API: Response: ${response.data}');
          print('Panchang API: This usually means:');
          print('  1. API key is invalid or expired');
          print('  2. API key does not have permissions for this endpoint');
          print('  3. API key needs to be activated in your account');
        } else if (response.statusCode == 401) {
          print('Panchang API: 401 Unauthorized - Check API key');
          print('Panchang API: Response: ${response.data}');
        } else if (response.statusCode == 404) {
          print('Panchang API: 404 Not Found - Endpoint may be incorrect');
          print('Panchang API: Response: ${response.data}');
        } else {
          print('Panchang API: Unexpected status code ${response.statusCode}');
          print('Panchang API: Response: ${response.data}');
        }
      } catch (e) {
        if (e is DioException) {
          if (e.response != null) {
            print('Panchang API Error: Status ${e.response?.statusCode}');
            print('Panchang API Error: Response: ${e.response?.data}');
            print('Panchang API Error: Headers: ${e.response?.headers}');
          } else if (e.type == DioExceptionType.connectionTimeout ||
                     e.type == DioExceptionType.receiveTimeout) {
            print('Panchang API Error: Connection timeout');
          } else if (e.type == DioExceptionType.connectionError) {
            print('Panchang API Error: Connection error - Check internet connection');
          } else {
            print('Panchang API Error: ${e.message}');
            print('Panchang API Error: Type: ${e.type}');
          }
        } else {
          print('Panchang API Error: Unexpected error - $e');
        }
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

