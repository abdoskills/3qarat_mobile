import 'package:flutter/material.dart';

import '../../features/admin/data/admin_api.dart';
import '../../features/admin/domain/admin_requests.dart';
import '../../features/auth/domain/auth_repository.dart';
import '../../features/properties/domain/properties_repository.dart';
import '../../features/sales/domain/sales_repository.dart';
import '../../features/sales/domain/sales_requests.dart';
import '../models/api_models.dart';
import '../storage/token_storage.dart';

class AppController extends ChangeNotifier {
  final ITokenStorage tokenStorage;
  final AuthRepository authRepository;
  final PropertiesRepository propertiesRepository;

  AppController({required this.tokenStorage, required this.authRepository, required this.propertiesRepository});

  String? salesToken;
  String? adminToken;
  String? clientToken;
  SessionUser? user;

  bool busy = false;
  String? error;

  List<PropertyModel> properties = <PropertyModel>[];
  PropertyModel? selectedProperty;
  SalesDashboardResponse? salesDashboard;
  List<SalesWorkspaceProperty> salesProperties = <SalesWorkspaceProperty>[];
  List<SalesWorkspaceActivity> salesActivity = <SalesWorkspaceActivity>[];
  MonthlySummary? monthlySummary;
  List<AdminUser> adminUsers = <AdminUser>[];
  List<LeadModel> clientDeals = <LeadModel>[];

  bool get isAuthenticated => salesToken != null || adminToken != null || clientToken != null;
  bool get isSalesUser => salesToken != null;
  bool get isAdmin => adminToken != null;
  bool get isClientUser => clientToken != null;

  Future<void> bootstrap() async {
    salesToken = await tokenStorage.readSalesToken();
    adminToken = await tokenStorage.readAdminToken();
    clientToken = await tokenStorage.readClientToken();
    notifyListeners();
  }

  Future<void> loginClient(String email, String password) async {
    await _run(() async {
      final (token, loggedUser) = await authRepository.loginClient(email, password);
      clientToken = token;
      user = loggedUser;
      await tokenStorage.saveClientToken(token);
    });
  }

  Future<void> registerClient(String name, String email, String phone, String password) async {
    await _run(() async {
      final (token, loggedUser) = await authRepository.registerClient(name, email, phone, password);
      clientToken = token;
      user = loggedUser;
      await tokenStorage.saveClientToken(token);
    });
  }

  Future<void> loginSales(String email, String password) async {
    await _run(() async {
      final (token, loggedUser) = await authRepository.loginSales(email, password);
      salesToken = token;
      user = loggedUser;
      await tokenStorage.saveSalesToken(token);
      if (loggedUser.role == 'admin' || loggedUser.role == 'super_admin') {
        adminToken = token;
        await tokenStorage.saveAdminToken(token);
      }
    });
  }

  Future<void> loadClientProfile() async {
    if (clientToken == null) return;
    await _run(() async {
      final (profileUser, deals) = await authRepository.clientProfile(clientToken!);
      user = profileUser;
      clientDeals = deals;
    });
  }

  Future<void> loadProperties() async => _run(() async => properties = await propertiesRepository.getProperties());
  Future<void> loadProperty(int id) async => _run(() async => selectedProperty = await propertiesRepository.getProperty(id));

  Future<void> submitLead({required int propertyId, required String name, required String phone, String? note}) async {
    await _run(() async {
      await propertiesRepository.createLead(clientName: name, clientPhone: phone, clientNote: note, propertyId: propertyId, clientToken: clientToken);
    });
  }

  Future<void> submitSoldFeedback({
    required int propertyId,
    required String clientName,
    required String clientPhone,
    required int rating,
    String? feedback,
  }) async {
    await _run(() async {
      await propertiesRepository.submitSoldFeedback(
        propertyId: propertyId,
        clientName: clientName,
        clientPhone: clientPhone,
        rating: rating,
        feedback: feedback,
      );
    });
  }

  Future<void> loadSalesDashboard(SalesRepository repo) async => _run(() async => salesDashboard = await repo.getDashboard());
  Future<void> loadSalesProperties(SalesRepository repo) async => _run(() async => salesProperties = await repo.getPropertiesList());
  Future<void> loadSalesActivity(SalesRepository repo) async => _run(() async => salesActivity = await repo.getActivityFeed());
  Future<void> loadMonthlySummary(SalesRepository repo, String month) async => _run(() async => monthlySummary = await repo.getMonthlySummary(month));
  Future<void> createSalesProperty(SalesRepository repo, CreatePropertyRequest request) async => _run(() async => repo.createProperty(request));
  Future<void> deleteSalesProperty(SalesRepository repo, int propertyId) async => _run(() async => repo.deleteProperty(propertyId));

  Future<List<String>> uploadSalesImages(SalesRepository repo, List<String> localPaths) async {
    List<String> urls = <String>[];
    await _run(() async {
      urls = await repo.uploadPropertyImages(localPaths);
    });
    return urls;
  }

  Future<void> updateSalesDeal(SalesRepository repo, int leadId, UpdateDealRequest request) async => _run(() async => repo.updateDeal(leadId, request));
  Future<void> trackSalesActivity(SalesRepository repo, TrackActivityRequest request) async => _run(() async => repo.trackActivity(request));

  Future<void> loadAdminUsers() async {
    if (adminToken == null) return;
    await _run(() async {
      adminUsers = await AdminApi(adminToken!).getUsers();
    });
  }

  Future<void> createAdminUser(CreateAdminUserRequest request) async {
    if (adminToken == null) return;
    await _run(() async {
      await AdminApi(adminToken!).createUser(request);
      adminUsers = await AdminApi(adminToken!).getUsers();
    });
  }

  Future<void> updateAdminUser(int id, UpdateAdminUserRequest request) async {
    if (adminToken == null) return;
    await _run(() async {
      await AdminApi(adminToken!).updateUser(id, request);
      adminUsers = await AdminApi(adminToken!).getUsers();
    });
  }

  Future<void> logout() async {
    await tokenStorage.clearAll();
    salesToken = null;
    adminToken = null;
    clientToken = null;
    user = null;
    clientDeals = <LeadModel>[];
    salesDashboard = null;
    error = null;
    notifyListeners();
  }

  Future<void> _run(Future<void> Function() action) async {
    busy = true;
    error = null;
    notifyListeners();
    try {
      await action();
    } catch (e) {
      error = e.toString();
    } finally {
      busy = false;
      notifyListeners();
    }
  }
}
