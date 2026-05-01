import '../../../core/models/api_models.dart';
import 'sales_requests.dart';

abstract class SalesRepository {
  Future<SalesDashboardResponse> getDashboard();
  Future<List<SalesWorkspaceProperty>> getPropertiesList();
  Future<List<SalesWorkspaceActivity>> getActivityFeed();
  Future<MonthlySummary> getMonthlySummary(String month);
  Future<void> createProperty(CreatePropertyRequest request);
  Future<void> deleteProperty(int propertyId);
  Future<List<String>> uploadPropertyImages(List<String> localPaths);
  Future<void> updateDeal(int leadId, UpdateDealRequest request);
  Future<void> trackActivity(TrackActivityRequest request);
}
