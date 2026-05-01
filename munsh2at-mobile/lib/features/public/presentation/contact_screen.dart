import 'package:flutter/material.dart';

class ContactScreen extends StatelessWidget {
  const ContactScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('تواصل معنا')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: const [
          Text('تواصل معنا', style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
          SizedBox(height: 12),
          Text('يسعدنا التواصل معك لأي استفسار عن العقارات أو المبيعات أو خدمات المنصة. فريقنا جاهز لمساعدتك.'),
          SizedBox(height: 16),
          Card(
            child: Padding(
              padding: EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('العنوان', style: TextStyle(fontWeight: FontWeight.bold)),
                  Text('القاهرة، جمهورية مصر العربية'),
                  SizedBox(height: 10),
                  Text('الهاتف', style: TextStyle(fontWeight: FontWeight.bold)),
                  Text('+20 111 111 1111'),
                  SizedBox(height: 10),
                  Text('البريد الإلكتروني', style: TextStyle(fontWeight: FontWeight.bold)),
                  Text('sales@munsh2at.com'),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
