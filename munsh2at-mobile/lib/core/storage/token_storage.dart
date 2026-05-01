import 'package:flutter_secure_storage/flutter_secure_storage.dart';

abstract class ITokenStorage {
  Future<void> saveSalesToken(String token);
  Future<void> saveAdminToken(String token);
  Future<void> saveClientToken(String token);

  Future<String?> readSalesToken();
  Future<String?> readAdminToken();
  Future<String?> readClientToken();

  Future<void> clearSalesToken();
  Future<void> clearAdminToken();
  Future<void> clearClientToken();
  Future<void> clearAll();
}

class TokenStorage implements ITokenStorage {
  static const _salesKey = 'sales_workspace_token';
  static const _adminKey = 'admin_workspace_token';
  static const _clientKey = 'client_account_token';

  final FlutterSecureStorage _storage;

  TokenStorage(this._storage);

  @override
  Future<void> saveSalesToken(String token) => _storage.write(key: _salesKey, value: token);

  @override
  Future<void> saveAdminToken(String token) => _storage.write(key: _adminKey, value: token);

  @override
  Future<void> saveClientToken(String token) => _storage.write(key: _clientKey, value: token);

  @override
  Future<String?> readSalesToken() => _storage.read(key: _salesKey);

  @override
  Future<String?> readAdminToken() => _storage.read(key: _adminKey);

  @override
  Future<String?> readClientToken() => _storage.read(key: _clientKey);

  @override
  Future<void> clearSalesToken() => _storage.delete(key: _salesKey);

  @override
  Future<void> clearAdminToken() => _storage.delete(key: _adminKey);

  @override
  Future<void> clearClientToken() => _storage.delete(key: _clientKey);

  @override
  Future<void> clearAll() => _storage.deleteAll();
}
