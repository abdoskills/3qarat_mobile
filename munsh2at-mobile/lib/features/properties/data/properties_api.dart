import '../../../core/models/api_models.dart';
import '../../../core/network/api_client.dart';

class PropertiesApi {
  Future<List<PropertyModel>> getProperties() async {
    final list = await ApiClient(null).getList('/api/properties');
    return list.map((e) => PropertyModel.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<PropertyModel> getProperty(int id) async {
    final data = await ApiClient(null).getMap('/api/properties/$id');
    return PropertyModel.fromJson(data);
  }

  Future<void> createLead({
    required String clientName,
    required String clientPhone,
    String? clientNote,
    required int propertyId,
    String? clientToken,
  }) async {
    await ApiClient(clientToken).post('/api/leads', data: {
      'client_name': clientName,
      'client_phone': clientPhone,
      'client_note': clientNote,
      'property_id': propertyId,
    });
  }

  Future<void> submitSoldFeedback({
    required int propertyId,
    required String clientName,
    required String clientPhone,
    required int rating,
    String? feedback,
  }) async {
    await ApiClient(null).post('/api/properties/$propertyId/sold-feedback', data: {
      'client_name': clientName,
      'client_phone': clientPhone,
      'rating': rating,
      'feedback': feedback,
    });
  }
}
