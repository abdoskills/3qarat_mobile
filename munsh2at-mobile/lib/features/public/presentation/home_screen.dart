import 'package:flutter/material.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Munsh2at')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          Text('عقارات مميزة', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
          SizedBox(height: 8),
          Text('تصفح فرص عقارية مختارة وتواصل مع فريق المبيعات خلال دقائق.'),
          SizedBox(height: 16),
          Card(
            child: Padding(
              padding: EdgeInsets.all(14),
              child: Text('استخدم تبويب العقارات لاستعراض الوحدات وإرسال الاستفسارات.'),
            ),
          ),
        ],
      ),
    );
  }
}
