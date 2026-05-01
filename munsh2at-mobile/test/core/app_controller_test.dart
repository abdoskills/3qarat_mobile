import 'package:flutter_test/flutter_test.dart';
import 'package:munsh2at_mobile/core/models/api_models.dart';
import 'package:munsh2at_mobile/core/state/app_controller.dart';
import 'package:munsh2at_mobile/core/storage/token_storage.dart';
import 'package:munsh2at_mobile/features/auth/domain/auth_repository.dart';
import 'package:munsh2at_mobile/features/properties/domain/properties_repository.dart';
import 'package:munsh2at_mobile/features/sales/domain/sales_repository.dart';
import 'package:munsh2at_mobile/features/sales/domain/sales_requests.dart';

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

class FakeSalesRepository implements SalesRepository {
  CreatePropertyRequest? createReq;

  @override
  Future<void> createProperty(CreatePropertyRequest request) async {
    createReq = request;
  }

  @override
  Future<void> deleteProperty(int propertyId) async {}

  @override
  Future<List<SalesWorkspaceActivity>> getActivityFeed() async => <SalesWorkspaceActivity>[];

  @override
  Future<SalesDashboardResponse> getDashboard() async => SalesDashboardResponse(
        summary: SalesDashboardSummary(newLeads: 0, inProgressLeads: 0, soldLeads: 0, lostLeads: 0, soldValue: 0),
        groupedDeals: <String, List<LeadModel>>{
          'new': <LeadModel>[],
          'in_progress': <LeadModel>[],
          'sold': <LeadModel>[],
          'lost': <LeadModel>[],
        },
        inquiries: <LeadModel>[],
        recentSales: <SalesDashboardSale>[],
        propertyActivity: <SalesWorkspaceActivity>[],
        properties: <SalesWorkspaceProperty>[],
      );

  @override
  Future<MonthlySummary> getMonthlySummary(String month) async => MonthlySummary(
        month: month,
        label: month,
        newInquiries: 0,
        movedInProgress: 0,
        soldCount: 0,
        soldValue: 0,
        lostCount: 0,
        apartmentsAdded: 0,
        propertyViews: 0,
        inquirySubmissions: 0,
        highlights: <String>[],
        newDeals: <LeadModel>[],
        closings: <LeadModel>[],
        losses: <LeadModel>[],
        statusChanges: <SalesStatusChange>[],
        propertiesAdded: <AddedProperty>[],
      );

  @override
  Future<List<SalesWorkspaceProperty>> getPropertiesList() async => <SalesWorkspaceProperty>[];

  @override
  Future<void> trackActivity(TrackActivityRequest request) async {}

  @override
  Future<void> updateDeal(int leadId, UpdateDealRequest request) async {}

  @override
  Future<List<String>> uploadPropertyImages(List<String> localPaths) async => <String>['/storage/a.jpg'];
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

  test('AppController createSalesProperty passes DTO to repository', () async {
    final controller = AppController(
      tokenStorage: FakeTokenStorage(),
      authRepository: FakeAuthRepository(),
      propertiesRepository: FakePropertiesRepository(),
    );
    final salesRepo = FakeSalesRepository();

    final req = CreatePropertyRequest(title: 'P', price: 10, location: 'Cairo', imageUrls: const <String>['/storage/x.jpg']);
    await controller.createSalesProperty(salesRepo, req);

    expect(salesRepo.createReq?.title, 'P');
    expect(salesRepo.createReq?.imageUrls.length, 1);
  });
}
