import 'package:dio/dio.dart';

import '../config/app_env.dart';
import 'api_exception.dart';

class ApiClient {
  final Dio _dio;

  ApiClient(String? token)
      : _dio = Dio(
          BaseOptions(
            baseUrl: AppEnv.baseUrl,
            connectTimeout: const Duration(seconds: 8),
            receiveTimeout: const Duration(seconds: 20),
            headers: {
              'Accept': 'application/json',
              if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
            },
          ),
        ) {
    _dio.interceptors.add(
      InterceptorsWrapper(
        onError: (error, handler) {
          final response = error.response;
          final status = response?.statusCode;
          final data = response?.data;

          if (error.type == DioExceptionType.connectionTimeout ||
              error.type == DioExceptionType.receiveTimeout ||
              error.type == DioExceptionType.sendTimeout ||
              error.type == DioExceptionType.connectionError) {
            handler.reject(
              DioException(
                requestOptions: error.requestOptions,
                error: ApiException(
                  'انتهت مهلة الاتصال بالخادم. تأكد من تشغيل الـ backend وضبط API_BASE_URL بشكل صحيح.',
                  statusCode: 0,
                ),
                response: response,
              ),
            );
            return;
          }

          final message = (data is Map<String, dynamic> && data['message'] is String)
              ? data['message'] as String
              : 'Request failed';

          if (status != null && status >= 400) {
            handler.reject(
              DioException(
                requestOptions: error.requestOptions,
                error: ApiException(message, statusCode: status),
                response: response,
              ),
            );
            return;
          }

          handler.next(error);
        },
      ),
    );
  }

  Future<Map<String, dynamic>> getMap(String path, {Map<String, dynamic>? query}) async {
    final res = await _dio.get(path, queryParameters: query);
    if (res.data is Map<String, dynamic>) return res.data as Map<String, dynamic>;
    return <String, dynamic>{};
  }

  Future<List<dynamic>> getList(String path) async {
    final res = await _dio.get(path);
    if (res.data is List) return res.data as List<dynamic>;
    return <dynamic>[];
  }

  Future<Map<String, dynamic>> post(String path, {Object? data}) async {
    final res = await _dio.post(path, data: data);
    if (res.data is Map<String, dynamic>) return res.data as Map<String, dynamic>;
    return <String, dynamic>{};
  }

  Future<Map<String, dynamic>> patch(String path, {Object? data}) async {
    final res = await _dio.patch(path, data: data);
    if (res.data is Map<String, dynamic>) return res.data as Map<String, dynamic>;
    return <String, dynamic>{};
  }

  Future<Map<String, dynamic>> delete(String path) async {
    final res = await _dio.delete(path);
    if (res.data is Map<String, dynamic>) return res.data as Map<String, dynamic>;
    return <String, dynamic>{};
  }

  Future<Map<String, dynamic>> uploadImages(String path, List<String> localPaths) async {
    final form = FormData.fromMap({
      'images[]': [
        for (final p in localPaths) await MultipartFile.fromFile(p),
      ],
    });

    final res = await _dio.post(path, data: form);
    if (res.data is Map<String, dynamic>) return res.data as Map<String, dynamic>;
    return <String, dynamic>{};
  }
}
