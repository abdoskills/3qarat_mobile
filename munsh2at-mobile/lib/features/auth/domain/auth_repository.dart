import '../../../core/models/api_models.dart';

abstract class AuthRepository {
  Future<(String token, SessionUser user)> loginClient(String email, String password);
  Future<(String token, SessionUser user)> registerClient(String name, String email, String phone, String password);
  Future<(String token, SessionUser user)> loginSales(String email, String password);
  Future<(SessionUser user, List<LeadModel> deals)> clientProfile(String token);
}
