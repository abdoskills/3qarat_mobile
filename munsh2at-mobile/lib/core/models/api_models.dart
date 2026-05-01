class SessionUser {
  final int id;
  final String name;
  final String email;
  final String? phone;
  final String role;
  SessionUser({required this.id, required this.name, required this.email, this.phone, required this.role});
  factory SessionUser.fromJson(Map<String, dynamic> json) => SessionUser(
        id: json['id'] as int,
        name: json['name'] as String,
        email: json['email'] as String,
        phone: json['phone'] as String?,
        role: json['role'] as String,
      );
}

class SalesContact {
  final int id;
  final String name;
  final String? phone;
  final String? email;
  SalesContact({required this.id, required this.name, this.phone, this.email});
  factory SalesContact.fromJson(Map<String, dynamic> json) => SalesContact(
        id: json['id'] as int,
        name: json['name'] as String,
        phone: json['phone'] as String?,
        email: json['email'] as String?,
      );
}

class SoldFeedback {
  final String buyerName;
  final int? rating;
  final String? comment;
  final String? ratedAt;
  SoldFeedback({required this.buyerName, this.rating, this.comment, this.ratedAt});
  factory SoldFeedback.fromJson(Map<String, dynamic> json) => SoldFeedback(
        buyerName: json['buyer_name'] as String,
        rating: json['rating'] as int?,
        comment: json['comment'] as String?,
        ratedAt: json['rated_at'] as String?,
      );
}

class PropertyModel {
  final int id;
  final String title;
  final double price;
  final String? location;
  final String? area;
  final int? bedrooms;
  final int? bathrooms;
  final int? garage;
  final String? description;
  final String status;
  final String? coverImage;
  final List<String> imageUrls;
  final SalesContact? salesContact;
  final SoldFeedback? soldFeedback;
  PropertyModel({required this.id, required this.title, required this.price, this.location, this.area, this.bedrooms, this.bathrooms, this.garage, this.description, required this.status, this.coverImage, required this.imageUrls, this.salesContact, this.soldFeedback});
  factory PropertyModel.fromJson(Map<String, dynamic> json) => PropertyModel(
        id: json['id'] as int,
        title: json['title'] as String,
        price: (json['price'] as num).toDouble(),
        location: json['location'] as String?,
        area: json['area'] as String?,
        bedrooms: json['bedrooms'] as int?,
        bathrooms: json['bathrooms'] as int?,
        garage: json['garage'] as int?,
        description: json['description'] as String?,
        status: json['status'] as String,
        coverImage: json['cover_image'] as String?,
        imageUrls: (json['image_urls'] as List<dynamic>? ?? <dynamic>[]).cast<String>(),
        salesContact: json['sales_contact'] is Map<String, dynamic> ? SalesContact.fromJson(json['sales_contact'] as Map<String, dynamic>) : null,
        soldFeedback: json['sold_feedback'] is Map<String, dynamic> ? SoldFeedback.fromJson(json['sold_feedback'] as Map<String, dynamic>) : null,
      );
}

class LeadModel {
  final int id;
  final String clientName;
  final String clientPhone;
  final String? propertyTitle;
  final String status;
  final String? assignedSalesName;
  final double? saleAmount;
  final double? commissionValue;
  final String? createdAt;
  final String? closedAt;
  LeadModel({
    required this.id,
    required this.clientName,
    required this.clientPhone,
    this.propertyTitle,
    required this.status,
    this.assignedSalesName,
    this.saleAmount,
    this.commissionValue,
    this.createdAt,
    this.closedAt,
  });
  factory LeadModel.fromJson(Map<String, dynamic> json) => LeadModel(
        id: json['id'] as int,
        clientName: json['client_name'] as String,
        clientPhone: json['client_phone'] as String,
        propertyTitle: json['property_title'] as String?,
        status: json['status'] as String,
        assignedSalesName: json['assigned_sales_name'] as String?,
        saleAmount: (json['sale_amount'] as num?)?.toDouble(),
        commissionValue: (json['commission_value'] as num?)?.toDouble(),
        createdAt: json['created_at'] as String?,
        closedAt: json['closed_at'] as String?,
      );
}

class SalesDashboardSummary {
  final int newLeads;
  final int inProgressLeads;
  final int soldLeads;
  final int lostLeads;
  final double soldValue;
  final int availableProperties;
  final double commissionValue;
  final double conversionRate;
  final double averageTicket;
  SalesDashboardSummary({
    required this.newLeads,
    required this.inProgressLeads,
    required this.soldLeads,
    required this.lostLeads,
    required this.soldValue,
    this.availableProperties = 0,
    this.commissionValue = 0,
    this.conversionRate = 0,
    this.averageTicket = 0,
  });
  factory SalesDashboardSummary.fromJson(Map<String, dynamic> json) => SalesDashboardSummary(
        newLeads: json['new_leads'] as int,
        inProgressLeads: json['in_progress_leads'] as int,
        soldLeads: json['sold_leads'] as int,
        lostLeads: json['lost_leads'] as int,
        soldValue: (json['sold_value'] as num).toDouble(),
        availableProperties: json['available_properties'] as int? ?? 0,
        commissionValue: (json['commission_value'] as num?)?.toDouble() ?? 0,
        conversionRate: (json['conversion_rate'] as num?)?.toDouble() ?? 0,
        averageTicket: (json['average_ticket'] as num?)?.toDouble() ?? 0,
      );
}

class SalesWorkspaceProperty {
  final int id;
  final String title;
  final double price;
  final String? location;
  final String status;
  SalesWorkspaceProperty({required this.id, required this.title, required this.price, this.location, required this.status});
  factory SalesWorkspaceProperty.fromJson(Map<String, dynamic> json) => SalesWorkspaceProperty(
        id: json['id'] as int,
        title: json['title'] as String,
        price: (json['price'] as num).toDouble(),
        location: json['location'] as String?,
        status: json['status'] as String,
      );
}

class SalesWorkspaceActivity {
  final int id;
  final String eventType;
  final String? propertyTitle;
  final String? visitorName;
  final String? visitorPhone;
  final String? happenedAt;
  SalesWorkspaceActivity({required this.id, required this.eventType, this.propertyTitle, this.visitorName, this.visitorPhone, this.happenedAt});
  factory SalesWorkspaceActivity.fromJson(Map<String, dynamic> json) => SalesWorkspaceActivity(
        id: json['id'] as int,
        eventType: json['event_type'] as String,
        propertyTitle: json['property_title'] as String?,
        visitorName: json['visitor_name'] as String?,
        visitorPhone: json['visitor_phone'] as String?,
        happenedAt: json['happened_at'] as String?,
      );
}

class SalesDashboardSale {
  final int id;
  final String clientName;
  final String? propertyTitle;
  final String? assignedSalesName;
  final double saleAmount;
  final double commissionValue;
  final String? closedAt;
  SalesDashboardSale({
    required this.id,
    required this.clientName,
    this.propertyTitle,
    this.assignedSalesName,
    required this.saleAmount,
    required this.commissionValue,
    this.closedAt,
  });
  factory SalesDashboardSale.fromJson(Map<String, dynamic> json) => SalesDashboardSale(
        id: json['id'] as int,
        clientName: json['client_name'] as String? ?? '-',
        propertyTitle: json['property_title'] as String?,
        assignedSalesName: json['assigned_sales_name'] as String?,
        saleAmount: (json['sale_amount'] as num?)?.toDouble() ?? 0,
        commissionValue: (json['commission_value'] as num?)?.toDouble() ?? 0,
        closedAt: json['closed_at'] as String?,
      );
}

class SalesActivityBreakdown {
  final int propertyViewed;
  final int propertyLinkVisited;
  final int inquiryOpened;
  final int inquirySubmitted;
  SalesActivityBreakdown({
    required this.propertyViewed,
    required this.propertyLinkVisited,
    required this.inquiryOpened,
    required this.inquirySubmitted,
  });
  factory SalesActivityBreakdown.fromJson(Map<String, dynamic> json) => SalesActivityBreakdown(
        propertyViewed: json['property_viewed'] as int? ?? 0,
        propertyLinkVisited: json['property_link_visited'] as int? ?? 0,
        inquiryOpened: json['inquiry_opened'] as int? ?? 0,
        inquirySubmitted: json['inquiry_submitted'] as int? ?? 0,
      );
}

class SalesStatusChange {
  final int id;
  final String? clientName;
  final String? propertyTitle;
  final String? actorName;
  final String? fromStatus;
  final String? toStatus;
  final String? changedAt;
  SalesStatusChange({
    required this.id,
    this.clientName,
    this.propertyTitle,
    this.actorName,
    this.fromStatus,
    this.toStatus,
    this.changedAt,
  });
  factory SalesStatusChange.fromJson(Map<String, dynamic> json) => SalesStatusChange(
        id: json['id'] as int? ?? 0,
        clientName: json['client_name'] as String?,
        propertyTitle: json['property_title'] as String?,
        actorName: json['actor_name'] as String?,
        fromStatus: json['from_status'] as String?,
        toStatus: json['to_status'] as String?,
        changedAt: json['changed_at'] as String?,
      );
}

class AddedProperty {
  final int id;
  final String title;
  final String? location;
  final double price;
  final String? salesName;
  final String? createdAt;
  AddedProperty({
    required this.id,
    required this.title,
    this.location,
    required this.price,
    this.salesName,
    this.createdAt,
  });
  factory AddedProperty.fromJson(Map<String, dynamic> json) => AddedProperty(
        id: json['id'] as int,
        title: json['title'] as String? ?? '-',
        location: json['location'] as String?,
        price: (json['price'] as num?)?.toDouble() ?? 0,
        salesName: json['sales_name'] as String?,
        createdAt: json['created_at'] as String?,
      );
}

class MonthlySummary {
  final String month;
  final String label;
  final String? generatedAt;
  final int newInquiries;
  final int movedInProgress;
  final int soldCount;
  final double soldValue;
  final int lostCount;
  final int apartmentsAdded;
  final int propertyViews;
  final int inquirySubmissions;
  final List<String> highlights;
  final List<LeadModel> newDeals;
  final List<LeadModel> closings;
  final List<LeadModel> losses;
  final List<SalesStatusChange> statusChanges;
  final SalesActivityBreakdown? activityBreakdown;
  final List<AddedProperty> propertiesAdded;
  MonthlySummary({
    required this.month,
    required this.label,
    this.generatedAt,
    required this.newInquiries,
    required this.movedInProgress,
    required this.soldCount,
    required this.soldValue,
    required this.lostCount,
    required this.apartmentsAdded,
    required this.propertyViews,
    required this.inquirySubmissions,
    required this.highlights,
    required this.newDeals,
    required this.closings,
    required this.losses,
    required this.statusChanges,
    this.activityBreakdown,
    required this.propertiesAdded,
  });
  factory MonthlySummary.fromJson(Map<String, dynamic> json) => MonthlySummary(
        month: (json['period'] as Map<String, dynamic>)['month'] as String,
        label: (json['period'] as Map<String, dynamic>)['label'] as String? ?? '',
        generatedAt: (json['period'] as Map<String, dynamic>)['generated_at'] as String?,
        newInquiries: (json['summary'] as Map<String, dynamic>)['new_inquiries'] as int,
        movedInProgress: (json['summary'] as Map<String, dynamic>)['moved_in_progress'] as int? ?? 0,
        soldCount: (json['summary'] as Map<String, dynamic>)['sold_count'] as int,
        soldValue: ((json['summary'] as Map<String, dynamic>)['sold_value'] as num).toDouble(),
        lostCount: (json['summary'] as Map<String, dynamic>)['lost_count'] as int? ?? 0,
        apartmentsAdded: (json['summary'] as Map<String, dynamic>)['apartments_added'] as int? ?? 0,
        propertyViews: (json['summary'] as Map<String, dynamic>)['property_views'] as int? ?? 0,
        inquirySubmissions: (json['summary'] as Map<String, dynamic>)['inquiry_submissions'] as int? ?? 0,
        highlights: (json['highlights'] as List<dynamic>? ?? const <dynamic>[]).map((e) => e.toString()).toList(),
        newDeals: (json['new_deals'] as List<dynamic>? ?? const <dynamic>[]).map((e) => LeadModel.fromJson(e as Map<String, dynamic>)).toList(),
        closings: (json['closings'] as List<dynamic>? ?? const <dynamic>[]).map((e) => LeadModel.fromJson(e as Map<String, dynamic>)).toList(),
        losses: (json['losses'] as List<dynamic>? ?? const <dynamic>[]).map((e) => LeadModel.fromJson(e as Map<String, dynamic>)).toList(),
        statusChanges: (json['status_changes'] as List<dynamic>? ?? const <dynamic>[]).map((e) => SalesStatusChange.fromJson(e as Map<String, dynamic>)).toList(),
        activityBreakdown: (json['activity_breakdown'] is Map<String, dynamic>)
            ? SalesActivityBreakdown.fromJson(json['activity_breakdown'] as Map<String, dynamic>)
            : null,
        propertiesAdded: (json['properties_added'] as List<dynamic>? ?? const <dynamic>[]).map((e) => AddedProperty.fromJson(e as Map<String, dynamic>)).toList(),
      );
}

class SalesDashboardResponse {
  final SalesDashboardSummary summary;
  final Map<String, List<LeadModel>> groupedDeals;
  final List<LeadModel> inquiries;
  final List<SalesDashboardSale> recentSales;
  final List<SalesWorkspaceActivity> propertyActivity;
  final List<SalesWorkspaceProperty> properties;
  SalesDashboardResponse({
    required this.summary,
    required this.groupedDeals,
    required this.inquiries,
    required this.recentSales,
    required this.propertyActivity,
    required this.properties,
  });
  factory SalesDashboardResponse.fromJson(Map<String, dynamic> json) => SalesDashboardResponse(
        summary: SalesDashboardSummary.fromJson(json['summary'] as Map<String, dynamic>),
        groupedDeals: <String, List<LeadModel>>{
          'new': ((json['grouped_deals'] as Map<String, dynamic>?)?['new'] as List<dynamic>? ?? const <dynamic>[])
              .map((e) => LeadModel.fromJson(e as Map<String, dynamic>))
              .toList(),
          'in_progress': ((json['grouped_deals'] as Map<String, dynamic>?)?['in_progress'] as List<dynamic>? ?? const <dynamic>[])
              .map((e) => LeadModel.fromJson(e as Map<String, dynamic>))
              .toList(),
          'sold': ((json['grouped_deals'] as Map<String, dynamic>?)?['sold'] as List<dynamic>? ?? const <dynamic>[])
              .map((e) => LeadModel.fromJson(e as Map<String, dynamic>))
              .toList(),
          'lost': ((json['grouped_deals'] as Map<String, dynamic>?)?['lost'] as List<dynamic>? ?? const <dynamic>[])
              .map((e) => LeadModel.fromJson(e as Map<String, dynamic>))
              .toList(),
        },
        inquiries: (json['inquiries'] as List<dynamic>? ?? <dynamic>[]).map((e) => LeadModel.fromJson(e as Map<String, dynamic>)).toList(),
        recentSales: (json['recent_sales'] as List<dynamic>? ?? const <dynamic>[])
            .map((e) => SalesDashboardSale.fromJson(e as Map<String, dynamic>))
            .toList(),
        propertyActivity: (json['property_activity'] as List<dynamic>? ?? const <dynamic>[])
            .map((e) => SalesWorkspaceActivity.fromJson(e as Map<String, dynamic>))
            .toList(),
        properties: (json['properties'] as List<dynamic>? ?? const <dynamic>[])
            .map((e) => SalesWorkspaceProperty.fromJson(e as Map<String, dynamic>))
            .toList(),
      );
}

class AdminUser {
  final int id;
  final String name;
  final String email;
  final String? phone;
  final String role;
  final bool isActive;
  AdminUser({required this.id, required this.name, required this.email, this.phone, required this.role, required this.isActive});
  factory AdminUser.fromJson(Map<String, dynamic> json) => AdminUser(
        id: json['id'] as int,
        name: json['name'] as String,
        email: json['email'] as String,
        phone: json['phone'] as String?,
        role: json['role'] as String,
        isActive: json['is_active'] as bool,
      );
}
