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
          Card(
            child: Padding(
              padding: EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('فريق المبيعات', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 18)),
                  SizedBox(height: 10),
                  Text('العنوان', style: TextStyle(fontWeight: FontWeight.w700)),
                  Text('القاهرة، جمهورية مصر العربية'),
                  SizedBox(height: 10),
                  Text('الهاتف', style: TextStyle(fontWeight: FontWeight.w700)),
                  Text('+20 111 111 1111'),
                  SizedBox(height: 10),
                  Text('البريد الإلكتروني', style: TextStyle(fontWeight: FontWeight.w700)),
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
