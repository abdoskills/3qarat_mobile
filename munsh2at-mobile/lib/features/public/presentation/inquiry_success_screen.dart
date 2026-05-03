import 'package:flutter/material.dart';

class InquirySuccessScreen extends StatefulWidget {
  final int propertyId;
  const InquirySuccessScreen({super.key, required this.propertyId});

  @override
  State<InquirySuccessScreen> createState() => _InquirySuccessScreenState();
}

class _InquirySuccessScreenState extends State<InquirySuccessScreen> with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(vsync: this, duration: const Duration(milliseconds: 520))..forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final curve = CurvedAnimation(parent: _controller, curve: Curves.easeOutBack);

    return Scaffold(
      appBar: AppBar(title: const Text('تم الإرسال')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: FadeTransition(
            opacity: _controller,
            child: ScaleTransition(
              scale: Tween<double>(begin: 0.92, end: 1).animate(curve),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.check_circle, size: 78, color: Colors.green),
                  const SizedBox(height: 12),
                  const Text(
                    'تم إرسال استفسارك بنجاح',
                    style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 8),
                  Text('رقم العقار: #${widget.propertyId}', style: const TextStyle(color: Colors.black54)),
                  const SizedBox(height: 20),
                  ElevatedButton(
                    onPressed: () => Navigator.popUntil(context, (route) => route.isFirst),
                    child: const Text('العودة للرئيسية'),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
