class CreatePropertyRequest {
  final String title;
  final double price;
  final String? location;
  final List<String> imageUrls;

  CreatePropertyRequest({
    required this.title,
    required this.price,
    this.location,
    this.imageUrls = const <String>[],
  });

  Map<String, dynamic> toJson() => {
        'title': title,
        'price': price,
        'location': location,
        'image_urls': imageUrls,
      };
}

class UpdateDealRequest {
  final String status;
  final double? saleAmount;
  final double? commissionRate;

  UpdateDealRequest({required this.status, this.saleAmount, this.commissionRate});

  Map<String, dynamic> toJson() => {
        'status': status,
        if (saleAmount != null) 'sale_amount': saleAmount,
        if (commissionRate != null) 'commission_rate': commissionRate,
      };
}

class TrackActivityRequest {
  final int propertyId;
  final String eventType;
  final String? visitorName;
  final String? visitorPhone;

  TrackActivityRequest({
    required this.propertyId,
    required this.eventType,
    this.visitorName,
    this.visitorPhone,
  });

  Map<String, dynamic> toJson() => {
        'property_id': propertyId,
        'event_type': eventType,
        'visitor_name': visitorName,
        'visitor_phone': visitorPhone,
      };
}
