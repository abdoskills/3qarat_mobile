import 'package:flutter/material.dart';

class AboutScreen extends StatelessWidget {
  const AboutScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('من نحن')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          Text('من نحن', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
          SizedBox(height: 12),
          Text('نحن منصة عقارية تربط بين الباحثين عن السكن وفِرق المبيعات المتخصصة، مع تجربة بسيطة وسريعة لاستعراض العقارات وإرسال الاستفسارات.'),
        ],
      ),
    );
  }
}
