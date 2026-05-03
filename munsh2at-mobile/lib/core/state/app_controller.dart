import 'package:flutter/material.dart';

import '../../features/auth/domain/auth_repository.dart';
import '../../features/properties/domain/properties_repository.dart';
import '../models/api_models.dart';
import '../storage/token_storage.dart';

class AppController extends ChangeNotifier {
  final ITokenStorage tokenStorage;
  final AuthRepository authRepository;
  final PropertiesRepository propertiesRepository;

  AppController({required this.tokenStorage, required this.authRepository, required this.propertiesRepository});

  String? clientToken;
  SessionUser? user;

  bool busy = false;
  String? error;

  List<PropertyModel> properties = <PropertyModel>[];
  PropertyModel? selectedProperty;
  List<LeadModel> clientDeals = <LeadModel>[];

  bool get isAuthenticated => clientToken != null;
  bool get isClientUser => clientToken != null;

  Future<void> bootstrap() async {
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

  Future<void> logout() async {
    await tokenStorage.clearAll();
    clientToken = null;
    user = null;
    clientDeals = <LeadModel>[];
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
      error = _toArabicError(e.toString());
    } finally {
      busy = false;
      notifyListeners();
    }
  }

  String _toArabicError(String message) {
    final lower = message.toLowerCase();
    if (lower.contains('socket') || lower.contains('network') || lower.contains('connection')) {
      return 'تعذر الاتصال بالشبكة. يرجى التحقق من الإنترنت والمحاولة مرة أخرى.';
    }
    if (lower.contains('timeout')) {
      return 'انتهت مهلة الطلب. حاول مرة أخرى.';
    }
    if (lower.contains('unauthorized') || lower.contains('401')) {
      return 'بيانات الدخول غير صحيحة أو انتهت صلاحية الجلسة.';
    }
    if (lower.contains('forbidden') || lower.contains('403')) {
      return 'ليس لديك صلاحية لتنفيذ هذا الإجراء.';
    }
    if (lower.contains('404') || lower.contains('not found')) {
      return 'المورد المطلوب غير موجود.';
    }
    if (lower.contains('422') || lower.contains('validation')) {
      return 'البيانات المدخلة غير صحيحة. يرجى مراجعتها.';
    }
    if (lower.contains('500') || lower.contains('server')) {
      return 'حدث خطأ في الخادم. يرجى المحاولة لاحقاً.';
    }
    return 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.';
  }
}
