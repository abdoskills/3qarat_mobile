import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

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
        TextField(
          controller: nameController,
          textInputAction: TextInputAction.next,
          decoration: const InputDecoration(labelText: 'اسم العميل'),
        ),
        const SizedBox(height: 10),
        TextField(
          controller: phoneController,
          keyboardType: TextInputType.phone,
          textInputAction: TextInputAction.next,
          decoration: const InputDecoration(labelText: 'هاتف العميل'),
        ),
        const SizedBox(height: 10),
        TextField(
          controller: noteController,
          minLines: 3,
          maxLines: 4,
          decoration: const InputDecoration(labelText: 'ملاحظة (اختياري)'),
        ),
        const SizedBox(height: 12),
        ElevatedButton.icon(
          onPressed: busy
              ? null
              : () {
                  HapticFeedback.lightImpact();
                  onSubmit();
                },
          icon: const Icon(Icons.send_rounded),
          label: const Text('إرسال الاستفسار'),
        ),
      ],
    );
  }
}
