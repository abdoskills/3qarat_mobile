import 'package:flutter/material.dart';

import '../../../../core/models/api_models.dart';

class PropertiesTab extends StatelessWidget {
  final List<SalesWorkspaceProperty> properties;
  final bool busy;
  final TextEditingController titleController;
  final TextEditingController priceController;
  final TextEditingController locationController;
  final List<String> uploadedImageUrls;
  final TextEditingController leadIdController;
  final TextEditingController saleAmountController;
  final TextEditingController commissionRateController;
  final String leadStatus;
  final ValueChanged<String?> onLeadStatusChanged;
  final VoidCallback onPickImages;
  final VoidCallback onCreateProperty;
  final VoidCallback onUpdateDeal;

  const PropertiesTab({
    super.key,
    required this.properties,
    required this.busy,
    required this.titleController,
    required this.priceController,
    required this.locationController,
    required this.uploadedImageUrls,
    required this.leadIdController,
    required this.saleAmountController,
    required this.commissionRateController,
    required this.leadStatus,
    required this.onLeadStatusChanged,
    required this.onPickImages,
    required this.onCreateProperty,
    required this.onUpdateDeal,
  });

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Properties List', style: TextStyle(fontWeight: FontWeight.bold)),
        if (busy && properties.isEmpty) const Padding(padding: EdgeInsets.only(top: 8), child: LinearProgressIndicator()),
        if (!busy && properties.isEmpty) const Padding(padding: EdgeInsets.only(top: 8), child: Text('No properties found in workspace.')),
        ...properties.map((p) => ListTile(title: Text(p.title), subtitle: Text('${p.price} - ${p.status}'))),
        const Divider(),
        const Text('Create Property', style: TextStyle(fontWeight: FontWeight.bold)),
        TextField(controller: titleController, decoration: const InputDecoration(labelText: 'Title')),
        TextField(controller: priceController, decoration: const InputDecoration(labelText: 'Price'), keyboardType: TextInputType.number),
        TextField(controller: locationController, decoration: const InputDecoration(labelText: 'Location')),
        const SizedBox(height: 8),
        OutlinedButton(onPressed: busy ? null : onPickImages, child: const Text('Pick & Upload Images')),
        if (uploadedImageUrls.isNotEmpty) Text('Uploaded images: ${uploadedImageUrls.length}'),
        const SizedBox(height: 8),
        ElevatedButton(onPressed: busy ? null : onCreateProperty, child: const Text('Create Property')),
        const Divider(),
        const Text('Update Deal', style: TextStyle(fontWeight: FontWeight.bold)),
        TextField(controller: leadIdController, decoration: const InputDecoration(labelText: 'Lead ID'), keyboardType: TextInputType.number),
        DropdownButton<String>(
          value: leadStatus,
          items: const [
            DropdownMenuItem(value: 'new', child: Text('new')),
            DropdownMenuItem(value: 'in_progress', child: Text('in_progress')),
            DropdownMenuItem(value: 'sold', child: Text('sold')),
            DropdownMenuItem(value: 'lost', child: Text('lost')),
          ],
          onChanged: onLeadStatusChanged,
        ),
        TextField(controller: saleAmountController, decoration: const InputDecoration(labelText: 'Sale Amount (optional)'), keyboardType: TextInputType.number),
        TextField(controller: commissionRateController, decoration: const InputDecoration(labelText: 'Commission Rate'), keyboardType: TextInputType.number),
        const SizedBox(height: 8),
        ElevatedButton(onPressed: busy ? null : onUpdateDeal, child: const Text('Update Deal')),
      ],
    );
  }
}
