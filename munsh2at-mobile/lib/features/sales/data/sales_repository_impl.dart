import '../../../core/models/api_models.dart';
import '../domain/sales_repository.dart';
import '../domain/sales_requests.dart';
import 'sales_api.dart';

class SalesRepositoryImpl implements SalesRepository {
  final SalesApi api;
  SalesRepositoryImpl(this.api);

  @override
  Future<void> createProperty(CreatePropertyRequest request) => api.createProperty(request.toJson());

  @override
  Future<void> deleteProperty(int propertyId) => api.deleteProperty(propertyId);

  @override
  Future<List<SalesWorkspaceActivity>> getActivityFeed() async {
    final json = await api.activityFeed();
    return (json['property_activity'] as List<dynamic>? ?? <dynamic>[])
        .map((e) => SalesWorkspaceActivity.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  @override
  Future<SalesDashboardResponse> getDashboard() async {
    final json = await api.dashboard();
    return SalesDashboardResponse.fromJson(json);
  }

  @override
  Future<MonthlySummary> getMonthlySummary(String month) async {
    final json = await api.monthlySummary(month);
    return MonthlySummary.fromJson(json);
  }

  @override
  Future<List<SalesWorkspaceProperty>> getPropertiesList() async {
    final json = await api.propertiesList();
    return (json['properties'] as List<dynamic>? ?? <dynamic>[])
        .map((e) => SalesWorkspaceProperty.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  @override
  Future<void> trackActivity(TrackActivityRequest request) => api.trackActivity(request.toJson());

  @override
  Future<void> updateDeal(int leadId, UpdateDealRequest request) => api.updateDeal(leadId, request.toJson());

  @override
  Future<List<String>> uploadPropertyImages(List<String> localPaths) => api.uploadPropertyImages(localPaths);
}
