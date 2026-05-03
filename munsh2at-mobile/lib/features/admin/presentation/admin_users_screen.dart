import 'package:flutter/material.dart';

class AdminUsersScreen extends StatelessWidget {
  const AdminUsersScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('لوحة الإدارة غير متاحة')),
      body: const Center(
        child: Padding(
          padding: EdgeInsets.all(24),
          child: Text('هذا الإصدار من التطبيق مخصص للعملاء فقط.'),
        ),
      ),
    );
  }
}
