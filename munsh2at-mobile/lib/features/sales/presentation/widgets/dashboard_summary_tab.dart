import 'package:flutter/material.dart';

import '../../../../core/models/api_models.dart';

class DashboardSummaryTab extends StatelessWidget {
  final SalesDashboardResponse? dashboard;
  const DashboardSummaryTab({super.key, required this.dashboard});

  @override
  Widget build(BuildContext context) {
    final dash = dashboard;
    if (dash == null) {
      return const Center(child: CircularProgressIndicator());
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('New: ${dash.summary.newLeads}'),
        Text('In Progress: ${dash.summary.inProgressLeads}'),
        Text('Sold: ${dash.summary.soldLeads}'),
        Text('Lost: ${dash.summary.lostLeads}'),
        Text('Sold Value: ${dash.summary.soldValue}'),
        const SizedBox(height: 12),
        const Text('Recent Inquiries', style: TextStyle(fontWeight: FontWeight.bold)),
        if (dash.inquiries.isEmpty) const Text('No inquiries yet.'),
        ...dash.inquiries.map((lead) => ListTile(
              contentPadding: EdgeInsets.zero,
              title: Text(lead.clientName),
              subtitle: Text('${lead.clientPhone} • ${lead.status}'),
            )),
      ],
    );
  }
}
