import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../core/state/app_controller.dart';
import '../../public/presentation/inquiry_success_screen.dart';
import 'widgets/inquiry_form.dart';
import 'widgets/property_summary_card.dart';

class PropertyDetailsScreen extends StatefulWidget {
  final int propertyId;
  const PropertyDetailsScreen({super.key, required this.propertyId});

  @override
  State<PropertyDetailsScreen> createState() => _PropertyDetailsScreenState();
}

class _PropertyDetailsScreenState extends State<PropertyDetailsScreen> {
  final _name = TextEditingController();
  final _phone = TextEditingController();
  final _note = TextEditingController();
  final _ratingName = TextEditingController();
  final _ratingPhone = TextEditingController();
  final _ratingComment = TextEditingController();
  int _rating = 0;

  @override
  void dispose() {
    _name.dispose();
    _phone.dispose();
    _note.dispose();
    _ratingName.dispose();
    _ratingPhone.dispose();
    _ratingComment.dispose();
    super.dispose();
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AppController>().loadProperty(widget.propertyId);
    });
  }

  Future<void> _submitSoldFeedback(AppController app, int propertyId) async {
    if (_rating < 1 || _rating > 5) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('اختر تقييماً من 1 إلى 5')));
      return;
    }
    await app.submitSoldFeedback(
      propertyId: propertyId,
      clientName: _ratingName.text.trim(),
      clientPhone: _ratingPhone.text.trim(),
      rating: _rating,
      feedback: _ratingComment.text.trim().isEmpty ? null : _ratingComment.text.trim(),
    );

    if (!mounted) return;
    if (app.error == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('تم إرسال التقييم بنجاح')));
      _ratingName.clear();
      _ratingPhone.clear();
      _ratingComment.clear();
      setState(() => _rating = 0);
      await app.loadProperty(propertyId);
    } else {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(app.error!)));
    }
  }

  Future<void> _submitInquiry(AppController app, int propertyId) async {
    await app.submitLead(
      propertyId: propertyId,
      name: _name.text.trim(),
      phone: _phone.text.trim(),
      note: _note.text.trim().isEmpty ? null : _note.text.trim(),
    );

    if (!mounted) return;
    if (app.error == null) {
      _name.clear();
      _phone.clear();
      _note.clear();
      Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => InquirySuccessScreen(propertyId: propertyId)),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(app.error!)));
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();
    final p = app.selectedProperty;

    return Scaffold(
      appBar: AppBar(title: const Text('تفاصيل العقار')),
      body: Builder(
        builder: (context) {
          if (app.busy && p == null) {
            return const Center(child: CircularProgressIndicator());
          }
          if (app.error != null && p == null) {
            return Center(child: Text(app.error!, style: const TextStyle(color: Colors.red)));
          }
          if (p == null) {
            return const Center(child: Text('العقار غير موجود.'));
          }

          final isSoldOut = p.status == 'sold_out';
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              PropertySummaryCard(property: p),
              const Divider(),
              if (!isSoldOut)
                InquiryForm(
                  nameController: _name,
                  phoneController: _phone,
                  noteController: _note,
                  busy: app.busy,
                  onSubmit: () => _submitInquiry(app, p.id),
                ),
              if (isSoldOut) ...[
                const Text('العقار مباع، يمكنك فقط إرسال تقييم المشتري.'),
                if (p.salesContact != null) ...[
                  const SizedBox(height: 8),
                  Card(
                    child: ListTile(
                      title: Text('مسؤول المبيعات: ${p.salesContact!.name}'),
                      subtitle: Text('${p.salesContact!.phone ?? 'لا يوجد هاتف'}\n${p.salesContact!.email ?? ''}'),
                    ),
                  ),
                ],
                if (p.soldFeedback != null) ...[
                  const SizedBox(height: 8),
                  Card(
                    child: ListTile(
                      title: Text('تقييم المشتري: ${p.soldFeedback!.rating ?? '-'} / 5'),
                      subtitle: Text('${p.soldFeedback!.buyerName}\n${p.soldFeedback!.comment ?? 'بدون تعليق'}'),
                    ),
                  ),
                ],
                const SizedBox(height: 8),
                TextField(controller: _ratingName, decoration: const InputDecoration(labelText: 'الاسم الكامل')),
                TextField(controller: _ratingPhone, decoration: const InputDecoration(labelText: 'رقم الهاتف')),
                const SizedBox(height: 8),
                DropdownButtonFormField<int>(
                  initialValue: _rating == 0 ? null : _rating,
                  decoration: const InputDecoration(labelText: 'التقييم'),
                  items: const [
                    DropdownMenuItem(value: 1, child: Text('1')),
                    DropdownMenuItem(value: 2, child: Text('2')),
                    DropdownMenuItem(value: 3, child: Text('3')),
                    DropdownMenuItem(value: 4, child: Text('4')),
                    DropdownMenuItem(value: 5, child: Text('5')),
                  ],
                  onChanged: (value) => setState(() => _rating = value ?? 0),
                ),
                TextField(
                  controller: _ratingComment,
                  minLines: 2,
                  maxLines: 4,
                  decoration: const InputDecoration(labelText: 'تعليق (اختياري)'),
                ),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: app.busy ? null : () => _submitSoldFeedback(app, p.id),
                  child: const Text('إرسال التقييم'),
                ),
              ],
            ],
          );
        },
      ),
    );
  }
}
