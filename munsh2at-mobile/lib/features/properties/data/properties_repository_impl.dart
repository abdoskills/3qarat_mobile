import '../../../core/models/api_models.dart';
import '../domain/properties_repository.dart';
import 'properties_api.dart';

class PropertiesRepositoryImpl implements PropertiesRepository {
  final PropertiesApi api;
  PropertiesRepositoryImpl(this.api);

  @override
  Future<void> createLead({
    required String clientName,
    required String clientPhone,
    String? clientNote,
    required int propertyId,
    String? clientToken,
  }) => api.createLead(
        clientName: clientName,
        clientPhone: clientPhone,
        clientNote: clientNote,
        propertyId: propertyId,
        clientToken: clientToken,
      );

  @override
  Future<PropertyModel> getProperty(int id) => api.getProperty(id);

  @override
  Future<List<PropertyModel>> getProperties() => api.getProperties();

  @override
  Future<void> submitSoldFeedback({
    required int propertyId,
    required String clientName,
    required String clientPhone,
    required int rating,
    String? feedback,
  }) =>
      api.submitSoldFeedback(
        propertyId: propertyId,
        clientName: clientName,
        clientPhone: clientPhone,
        rating: rating,
        feedback: feedback,
      );
}
