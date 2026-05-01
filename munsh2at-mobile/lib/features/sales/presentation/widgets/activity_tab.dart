import 'package:flutter/material.dart';

import '../../../../core/models/api_models.dart';

class ActivityTab extends StatelessWidget {
  final List<SalesWorkspaceActivity> items;
  final bool busy;
  final TextEditingController propertyIdController;
  final TextEditingController visitorNameController;
  final TextEditingController visitorPhoneController;
  final String eventType;
  final ValueChanged<String?> onEventChanged;
  final VoidCallback onSubmit;

  const ActivityTab({
    super.key,
    required this.items,
    required this.busy,
    required this.propertyIdController,
    required this.visitorNameController,
    required this.visitorPhoneController,
    required this.eventType,
    required this.onEventChanged,
    required this.onSubmit,
  });

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Activity Feed', style: TextStyle(fontWeight: FontWeight.bold)),
        ...items.map((a) => ListTile(
              title: Text(a.eventType),
              subtitle: Text('${a.propertyTitle ?? '-'} | ${a.visitorName ?? '-'}'),
            )),
        const Divider(),
        const Text('Track Activity', style: TextStyle(fontWeight: FontWeight.bold)),
        TextField(controller: propertyIdController, decoration: const InputDecoration(labelText: 'Property ID'), keyboardType: TextInputType.number),
        DropdownButton<String>(
          value: eventType,
          items: const [
            DropdownMenuItem(value: 'property_viewed', child: Text('property_viewed')),
            DropdownMenuItem(value: 'property_link_visited', child: Text('property_link_visited')),
            DropdownMenuItem(value: 'inquiry_opened', child: Text('inquiry_opened')),
            DropdownMenuItem(value: 'inquiry_submitted', child: Text('inquiry_submitted')),
          ],
          onChanged: onEventChanged,
        ),
        TextField(controller: visitorNameController, decoration: const InputDecoration(labelText: 'Visitor Name (optional)')),
        TextField(controller: visitorPhoneController, decoration: const InputDecoration(labelText: 'Visitor Phone (optional)')),
        const SizedBox(height: 8),
        ElevatedButton(onPressed: busy ? null : onSubmit, child: const Text('Track Activity')),
      ],
    );
  }
}
