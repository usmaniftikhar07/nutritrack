import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

import '../config.dart';

class ApiException implements Exception {
  final String message;
  ApiException(this.message);
  @override
  String toString() => message;
}

class Api {
  static String? token;
  static Map<String, dynamic>? user;

  static bool get isAdmin => user?['role'] == 'admin';

  // Called once when app starts: loads saved token from phone storage
  static Future<void> init() async {
    final p = await SharedPreferences.getInstance();
    token = p.getString('token');
    final u = p.getString('user');
    if (u != null) user = jsonDecode(u);
  }

  static Future<void> _saveLogin(Map<String, dynamic> data) async {
    token = data['token'];
    user = Map<String, dynamic>.from(data['user']);
    final p = await SharedPreferences.getInstance();
    await p.setString('token', token!);
    await p.setString('user', jsonEncode(user));
  }

  static Future<void> logout() async {
    token = null;
    user = null;
    final p = await SharedPreferences.getInstance();
    await p.remove('token');
    await p.remove('user');
  }

  static Map<String, String> get _headers => {
    'Content-Type': 'application/json',
    if (token != null) 'Authorization': 'Bearer $token',
  };

  static dynamic _handle(http.Response r) {
    dynamic body;
    try {
      body = jsonDecode(r.body);
    } catch (_) {
      throw ApiException('Server error (${r.statusCode})');
    }
    if (r.statusCode >= 400) {
      throw ApiException(
        body is Map && body['message'] != null
            ? '${body['message']}'
            : 'Something went wrong',
      );
    }
    return body;
  }

  static Future<dynamic> _send(Future<http.Response> Function() request) async {
    try {
      final r = await request().timeout(const Duration(seconds: 10));
      return _handle(r);
    } on ApiException {
      rethrow;
    } catch (e) {
      throw ApiException('Cannot connect: $e');
    }
  }

  static Future<dynamic> get(String path) =>
      _send(() => http.get(Uri.parse('$baseUrl$path'), headers: _headers));

  static Future<dynamic> post(String path, Map<String, dynamic> body) => _send(
    () => http.post(
      Uri.parse('$baseUrl$path'),
      headers: _headers,
      body: jsonEncode(body),
    ),
  );

  static Future<dynamic> put(String path, Map<String, dynamic> body) => _send(
    () => http.put(
      Uri.parse('$baseUrl$path'),
      headers: _headers,
      body: jsonEncode(body),
    ),
  );

  static Future<dynamic> delete(String path) =>
      _send(() => http.delete(Uri.parse('$baseUrl$path'), headers: _headers));

  // ---- Auth ----
  static Future<void> login(String email, String password) async {
    final data = await post('/auth/login', {
      'email': email,
      'password': password,
    });
    await _saveLogin(Map<String, dynamic>.from(data));
  }

  static Future<void> register(
    String name,
    String email,
    String password,
  ) async {
    final data = await post('/auth/register', {
      'name': name,
      'email': email,
      'password': password,
    });
    await _saveLogin(Map<String, dynamic>.from(data));
  }
}
