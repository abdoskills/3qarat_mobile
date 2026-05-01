import '../../../core/network/api_client.dart';

class SalesApi {
  final String token;
  SalesApi(this.token);

  Future<Map<String, dynamic>> dashboard() => ApiClient(token).getMap('/api/sales-dashboard');
  Future<Map<String, dynamic>> propertiesList() => ApiClient(token).getMap('/api/sales-properties-list');
  Future<Map<String, dynamic>> activityFeed() => ApiClient(token).getMap('/api/sales-activity-feed');
  Future<Map<String, dynamic>> monthlySummary(String month) => ApiClient(token).getMap('/api/sales-monthly-summary', query: {'month': month});

  Future<void> createProperty(Map<String, dynamic> payload) async {
    await ApiClient(token).post('/api/sales-properties', data: payload);
  }

  Future<void> deleteProperty(int propertyId) async {
    await ApiClient(token).delete('/api/properties/$propertyId');
  }

  Future<List<String>> uploadPropertyImages(List<String> localPaths) async {
    final data = await ApiClient(token).uploadImages('/api/sales-property-images', localPaths);
    return (data['image_urls'] as List<dynamic>? ?? <dynamic>[]).cast<String>();
  }

  Future<void> updateDeal(int leadId, Map<String, dynamic> payload) async {
    await ApiClient(token).patch('/api/sales-deals/$leadId', data: payload);
  }

  Future<void> trackActivity(Map<String, dynamic> payload) async {
    await ApiClient(token).post('/api/sales-activity', data: payload);
  }
}
