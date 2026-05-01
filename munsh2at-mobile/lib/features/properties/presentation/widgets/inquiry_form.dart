import 'package:flutter/material.dart';

class InquiryForm extends StatelessWidget {
  final TextEditingController nameController;
  final TextEditingController phoneController;
  final TextEditingController noteController;
  final bool busy;
  final VoidCallback onSubmit;

  const InquiryForm({
    super.key,
    required this.nameController,
    required this.phoneController,
    required this.noteController,
    required this.busy,
    required this.onSubmit,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('إرسال استفسار'),
        TextField(controller: nameController, decoration: const InputDecoration(labelText: 'اسم العميل')),
        TextField(controller: phoneController, decoration: const InputDecoration(labelText: 'هاتف العميل')),
        TextField(controller: noteController, decoration: const InputDecoration(labelText: 'ملاحظة (اختياري)')),
        const SizedBox(height: 8),
        ElevatedButton(onPressed: busy ? null : onSubmit, child: const Text('إرسال')),
      ],
    );
  }
}
