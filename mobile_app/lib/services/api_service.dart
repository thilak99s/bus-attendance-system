import 'package:http/http.dart' as http;
import 'dart:convert';
import 'dart:async';
import 'dart:io';
import '../models/bus_model.dart';
import '../models/bus_log_model.dart';

// IMPORTANT: For physical device, use your PC's IP address
// Run 'ipconfig' in CMD to find your IPv4 address (e.g., 192.168.1.100)
class ApiService {
  static const String baseUrl = 'http://192.168.1.100:5000/api';
  // For Android emulator, use 'http://10.0.2.2:5000/api';
  static String? token;
  // Network timeout for all requests
  static const Duration _timeout = Duration(seconds: 10);

  // Set Authorization Token
  static void setToken(String? authToken) {
    token = authToken;
  }

  // Get headers with auth
  static Map<String, String> _getHeaders() {
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  // Authentication APIs
  static Future<Map<String, dynamic>> login(String username, String password) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/auth/login'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({
              'username': username,
              'password': password,
            }),
          )
          .timeout(_timeout);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        setToken(data['token']);
        return data;
      } else {
        return {'success': false, 'message': 'Login failed'};
      }
    } catch (e) {
      if (e is TimeoutException) {
        return {'success': false, 'message': 'Connection timed out'};
      }
      if (e is SocketException) {
        return {'success': false, 'message': 'Network unreachable'};
      }
      return {'success': false, 'message': e.toString()};
    }
  }

  // Get all buses
  static Future<List<Bus>> getBuses() async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/bus'), headers: _getHeaders())
          .timeout(_timeout);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        List<Bus> buses = (data['data'] as List)
            .map((bus) => Bus.fromJson(bus))
            .toList();
        return buses;
      } else {
        return <Bus>[];
      }
    } catch (e) {
      if (e is TimeoutException || e is SocketException) {
        return <Bus>[];
      }
      return <Bus>[];
    }
  }

  // Record scan (entry/exit)
  static Future<Map<String, dynamic>> recordScan(
    String busId,
    String securityId,
    String? gateId,
  ) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/logs/scan'),
            headers: _getHeaders(),
            body: jsonEncode({
              'bus_id': busId,
              'security_id': securityId,
              'gate_id': gateId,
            }),
          )
          .timeout(_timeout);

      if (response.statusCode == 200 || response.statusCode == 201) {
        return jsonDecode(response.body);
      } else {
        return {'success': false, 'message': 'Scan failed'};
      }
    } catch (e) {
      if (e is TimeoutException) return {'success': false, 'message': 'Connection timed out'};
      if (e is SocketException) return {'success': false, 'message': 'Network unreachable'};
      return {'success': false, 'message': e.toString()};
    }
  }

  // Get all logs
  static Future<List<BusLog>> getLogs() async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/logs'), headers: _getHeaders())
          .timeout(_timeout);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        List<BusLog> logs = (data['data'] as List)
            .map((log) => BusLog.fromJson(log))
            .toList();
        return logs;
      } else {
        return <BusLog>[];
      }
    } catch (e) {
      if (e is TimeoutException || e is SocketException) {
        return <BusLog>[];
      }
      return <BusLog>[];
    }
  }

  // Get logs by date
  static Future<List<BusLog>> getLogsByDate(String date) async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/logs/date?date=$date'), headers: _getHeaders())
          .timeout(_timeout);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        List<BusLog> logs = (data['data'] as List)
            .map((log) => BusLog.fromJson(log))
            .toList();
        return logs;
      } else {
        return <BusLog>[];
      }
    } catch (e) {
      if (e is TimeoutException || e is SocketException) {
        return <BusLog>[];
      }
      return <BusLog>[];
    }
  }

  // Generate QR Code
  static Future<Map<String, dynamic>> generateQR(String busId) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/bus/generate-qr'),
            headers: _getHeaders(),
            body: jsonEncode({'bus_id': busId}),
          )
          .timeout(_timeout);

      if (response.statusCode == 200 || response.statusCode == 201) {
        return jsonDecode(response.body);
      } else {
        return {'success': false, 'message': 'QR generation failed'};
      }
    } catch (e) {
      if (e is TimeoutException) return {'success': false, 'message': 'Connection timed out'};
      if (e is SocketException) return {'success': false, 'message': 'Network unreachable'};
      return {'success': false, 'message': e.toString()};
    }
  }

  // Update bus (change driver, route, status)
  static Future<Map<String, dynamic>> updateBus(String busId, Map<String, dynamic> busData) async {
    try {
      final response = await http
          .put(
            Uri.parse('$baseUrl/bus/$busId'),
            headers: _getHeaders(),
            body: jsonEncode(busData),
          )
          .timeout(_timeout);

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      } else {
        return {'success': false, 'message': 'Update failed'};
      }
    } catch (e) {
      if (e is TimeoutException) return {'success': false, 'message': 'Connection timed out'};
      if (e is SocketException) return {'success': false, 'message': 'Network unreachable'};
      return {'success': false, 'message': e.toString()};
    }
  }

  // Delete bus
  static Future<Map<String, dynamic>> deleteBus(String busId) async {
    try {
      final response = await http
          .delete(
            Uri.parse('$baseUrl/bus/$busId'),
            headers: _getHeaders(),
          )
          .timeout(_timeout);

      if (response.statusCode == 200) {
        return {'success': true, 'message': 'Bus deleted'};
      } else {
        return {'success': false, 'message': 'Delete failed'};
      }
    } catch (e) {
      if (e is TimeoutException) return {'success': false, 'message': 'Connection timed out'};
      if (e is SocketException) return {'success': false, 'message': 'Network unreachable'};
      return {'success': false, 'message': e.toString()};
    }
  }

  // Record manual scan from QR code (used by scanner screen)
  static Future<Map<String, dynamic>> recordManualScan(
    String qrCode,
    String securityId,
    String? gateId,
    String scanType,
  ) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/logs/scan'),
            headers: _getHeaders(),
            body: jsonEncode({
              'qr_code': qrCode,
              'security_id': securityId,
              'gate_id': gateId,
              'scan_type': scanType,
            }),
          )
          .timeout(_timeout);

      if (response.statusCode == 200 || response.statusCode == 201) {
        return jsonDecode(response.body);
      } else {
        return {'success': false, 'message': 'Scan failed'};
      }
    } catch (e) {
      if (e is TimeoutException) return {'success': false, 'message': 'Connection timed out'};
      if (e is SocketException) return {'success': false, 'message': 'Network unreachable'};
      return {'success': false, 'message': e.toString()};
    }
  }

  // Fetch bus details from scanned QR URL
  // QR code format: http://YOUR_PC_IP/api/bus/scan/{bus_id}/{unique_token}
  static Future<Map<String, dynamic>> fetchBusDetailsFromQR(String scannedUrl) async {
    try {
      // Validate URL format - accepts both localhost and IP addresses
      final urlPattern = RegExp(r'^http://[\d.]+/api/bus/scan/(\d+)/(.+)$');
      final match = urlPattern.firstMatch(scannedUrl);
      
      if (match == null) {
        throw Exception('Invalid QR code format');
      }

      final busId = match.group(1)!;
      final token = match.group(2)!;

      // Make GET request to the scanned URL
      final response = await http.get(Uri.parse(scannedUrl), headers: _getHeaders()).timeout(_timeout);

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return {
          'success': true,
          'bus_id': busId,
          'driver_name': data['driver_name'] ?? 'Unknown',
          'route': data['route'] ?? 'Unknown',
          'students': data['students'] ?? [],
        };
      } else {
        return {'success': false, 'message': 'Failed to fetch bus details'};
      }
    } catch (e) {
      if (e is TimeoutException) return {'success': false, 'message': 'Connection timed out'};
      if (e is SocketException) return {'success': false, 'message': 'Network unreachable'};
      return {
        'success': false,
        'message': 'Unable to fetch bus details.',
      };
    }
  }
}
