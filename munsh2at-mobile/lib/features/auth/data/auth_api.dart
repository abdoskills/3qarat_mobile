import '../../../core/models/api_models.dart';
import '../../../core/network/api_client.dart';

class AuthApi {
  Future<(String token, SessionUser user)> loginClient({
    required String email,
    required String password,
  }) async {
    final data = await ApiClient(null).post('/api/client-auth/login', data: {
      'email': email,
      'password': password,
    });
    return (data['token'] as String, SessionUser.fromJson(data['user'] as Map<String, dynamic>));
  }

  Future<(String token, SessionUser user)> registerClient({
    required String name,
    required String email,
    required String phone,
    required String password,
  }) async {
    final data = await ApiClient(null).post('/api/client-auth/register', data: {
      'name': name,
      'email': email,
      'phone': phone,
      'password': password,
    });
    return (data['token'] as String, SessionUser.fromJson(data['user'] as Map<String, dynamic>));
  }

  Future<(String token, SessionUser user)> loginSales({
    required String email,
    required String password,
  }) async {
    final data = await ApiClient(null).post('/api/sales-auth/login', data: {
      'email': email,
      'password': password,
    });
    return (data['token'] as String, SessionUser.fromJson(data['user'] as Map<String, dynamic>));
  }

  Future<(SessionUser user, List<LeadModel> deals)> getClientProfile(String token) async {
    final data = await ApiClient(token).getMap('/api/client-auth/profile');
    final dealsRaw = (data['deals'] as List<dynamic>? ?? <dynamic>[]);
    return (
      SessionUser.fromJson(data['user'] as Map<String, dynamic>),
      dealsRaw.map((e) => LeadModel.fromJson(e as Map<String, dynamic>)).toList(),
    );
  }
}
