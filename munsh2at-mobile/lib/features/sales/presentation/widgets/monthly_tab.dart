import 'package:flutter/material.dart';

import '../../../../core/models/api_models.dart';

class MonthlyTab extends StatelessWidget {
  final TextEditingController monthController;
  final MonthlySummary? monthly;
  final bool busy;
  final String? error;
  final VoidCallback onLoad;

  const MonthlyTab({
    super.key,
    required this.monthController,
    required this.monthly,
    required this.busy,
    required this.error,
    required this.onLoad,
  });

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        TextField(controller: monthController, decoration: const InputDecoration(labelText: 'Month (YYYY-MM)')),
        const SizedBox(height: 8),
        ElevatedButton(onPressed: busy ? null : onLoad, child: const Text('Load Monthly Summary')),
        if (monthly != null) ...[
          const SizedBox(height: 12),
          Text('Month: ${monthly!.month}'),
          Text('New Inquiries: ${monthly!.newInquiries}'),
          Text('Sold Count: ${monthly!.soldCount}'),
          Text('Sold Value: ${monthly!.soldValue}'),
        ],
        if (error != null) Text(error!, style: const TextStyle(color: Colors.red)),
      ],
    );
  }
}
