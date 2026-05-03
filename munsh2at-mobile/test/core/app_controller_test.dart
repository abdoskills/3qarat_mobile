import 'package:flutter_test/flutter_test.dart';
import 'package:munsh2at_mobile/core/models/api_models.dart';
import 'package:munsh2at_mobile/core/state/app_controller.dart';
import 'package:munsh2at_mobile/core/storage/token_storage.dart';
import 'package:munsh2at_mobile/features/auth/domain/auth_repository.dart';
import 'package:munsh2at_mobile/features/properties/domain/properties_repository.dart';

class FakeTokenStorage implements ITokenStorage {
  String? sales;
  String? admin;
  String? client;

  @override
  Future<void> clearAdminToken() async => admin = null;

  @override
  Future<void> clearAll() async {
    sales = null;
    admin = null;
    client = null;
  }

  @override
  Future<void> clearClientToken() async => client = null;

  @override
  Future<void> clearSalesToken() async => sales = null;

  @override
  Future<String?> readAdminToken() async => admin;

  @override
  Future<String?> readClientToken() async => client;

  @override
  Future<String?> readSalesToken() async => sales;

  @override
  Future<void> saveAdminToken(String token) async => admin = token;

  @override
  Future<void> saveClientToken(String token) async => client = token;

  @override
  Future<void> saveSalesToken(String token) async => sales = token;
}

class FakeAuthRepository implements AuthRepository {
  @override
  Future<(SessionUser user, List<LeadModel> deals)> clientProfile(String token) async =>
      (SessionUser(id: 1, name: 'u', email: 'e', role: 'client'), <LeadModel>[]);

  @override
  Future<(String token, SessionUser user)> loginClient(String email, String password) async =>
      ('client-token', SessionUser(id: 1, name: 'Client', email: email, role: 'client'));

  @override
  Future<(String token, SessionUser user)> loginSales(String email, String password) async =>
      ('sales-token', SessionUser(id: 2, name: 'Sales', email: email, role: 'sales'));

  @override
  Future<(String token, SessionUser user)> registerClient(String name, String email, String phone, String password) async =>
      ('client-token', SessionUser(id: 3, name: name, email: email, role: 'client'));
}

class FakePropertiesRepository implements PropertiesRepository {
  @override
  Future<void> createLead({required String clientName, required String clientPhone, String? clientNote, required int propertyId, String? clientToken}) async {}

  @override
  Future<PropertyModel> getProperty(int id) async => PropertyModel(
        id: id,
        title: 't',
        price: 1,
        status: 'available',
        imageUrls: const <String>[],
      );

  @override
  Future<List<PropertyModel>> getProperties() async => <PropertyModel>[];

  @override
  Future<void> submitSoldFeedback({
    required int propertyId,
    required String clientName,
    required String clientPhone,
    required int rating,
    String? feedback,
  }) async {}
}

void main() {
  test('AppController loginClient saves token and user', () async {
    final controller = AppController(
      tokenStorage: FakeTokenStorage(),
      authRepository: FakeAuthRepository(),
      propertiesRepository: FakePropertiesRepository(),
    );

    await controller.loginClient('client@test.com', '123456');

    expect(controller.clientToken, 'client-token');
    expect(controller.user?.role, 'client');
    expect(controller.error, isNull);
  });
}
