import 'package:flutter/material.dart';

import '../../../../core/models/api_models.dart';

class PropertySummaryCard extends StatelessWidget {
  final PropertyModel property;
  const PropertySummaryCard({super.key, required this.property});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(property.title, style: Theme.of(context).textTheme.titleLarge),
        Text('السعر: ${property.price}'),
        Text('الحالة: ${property.status}'),
        if (property.location != null) Text('الموقع: ${property.location}'),
        if (property.description != null) Text(property.description!),
      ],
    );
  }
}
