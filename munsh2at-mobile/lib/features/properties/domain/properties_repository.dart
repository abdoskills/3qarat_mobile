import '../../../core/models/api_models.dart';

abstract class PropertiesRepository {
  Future<List<PropertyModel>> getProperties();
  Future<PropertyModel> getProperty(int id);
  Future<void> createLead({
    required String clientName,
    required String clientPhone,
    String? clientNote,
    required int propertyId,
    String? clientToken,
  });
  Future<void> submitSoldFeedback({
    required int propertyId,
    required String clientName,
    required String clientPhone,
    required int rating,
    String? feedback,
  });
}
