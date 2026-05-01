import '../../../core/models/api_models.dart';
import '../../../core/network/api_client.dart';
import '../domain/admin_requests.dart';

class AdminApi {
  final String token;
  AdminApi(this.token);

  Future<List<AdminUser>> getUsers() async {
    final data = await ApiClient(token).getMap('/api/admin-users');
    return (data['users'] as List<dynamic>? ?? <dynamic>[])
        .map((e) => AdminUser.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<void> createUser(CreateAdminUserRequest request) async {
    await ApiClient(token).post('/api/admin-users', data: request.toJson());
  }

  Future<void> updateUser(int id, UpdateAdminUserRequest request) async {
    await ApiClient(token).patch('/api/admin-users/$id', data: request.toJson());
  }
}
