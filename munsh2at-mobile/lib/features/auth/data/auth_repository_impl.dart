import '../../../core/models/api_models.dart';
import '../domain/auth_repository.dart';
import 'auth_api.dart';

class AuthRepositoryImpl implements AuthRepository {
  final AuthApi api;
  AuthRepositoryImpl(this.api);

  @override
  Future<(SessionUser user, List<LeadModel> deals)> clientProfile(String token) => api.getClientProfile(token);

  @override
  Future<(String token, SessionUser user)> loginClient(String email, String password) =>
      api.loginClient(email: email, password: password);

  @override
  Future<(String token, SessionUser user)> loginSales(String email, String password) =>
      api.loginSales(email: email, password: password);

  @override
  Future<(String token, SessionUser user)> registerClient(String name, String email, String phone, String password) =>
      api.registerClient(name: name, email: email, phone: phone, password: password);
}
