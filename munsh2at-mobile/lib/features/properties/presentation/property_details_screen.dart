import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../../../core/state/app_controller.dart';
import '../../../core/ui/smooth_page_route.dart';
import '../../../core/widgets/pulse_skeleton.dart';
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
      Navigator.push(context, buildSmoothRoute(InquirySuccessScreen(propertyId: propertyId)));
    } else {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(app.error!)));
    }
  }

  Widget _buildRatingStars() {
    return Row(
      children: List.generate(5, (index) {
        final value = index + 1;
        final selected = _rating >= value;
        return IconButton(
          onPressed: () => setState(() => _rating = value),
          icon: Icon(
            selected ? Icons.star_rounded : Icons.star_border_rounded,
            color: selected ? const Color(0xFFF59E0B) : const Color(0xFF94A3B8),
            size: 32,
          ),
          tooltip: '$value',
        );
      }),
    );
  }

  String _starText(int? rating) {
    final value = (rating ?? 0).clamp(0, 5).toInt();
    return '${'★' * value}${'☆' * (5 - value)}';
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();
    final p = app.selectedProperty;

    return Scaffold(
      appBar: AppBar(title: const Text('تفاصيل العقار')),
      body: AnimatedSwitcher(
        duration: const Duration(milliseconds: 260),
        child: _buildBody(app, p),
      ),
    );
  }

  Widget _buildBody(AppController app, dynamic p) {
    if (app.busy && p == null) {
      return ListView(
        key: const ValueKey('loading'),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
        children: const [
          Card(child: Padding(padding: EdgeInsets.all(14), child: PulseSkeleton(height: 220))),
          SizedBox(height: 12),
          Card(
            child: Padding(
              padding: EdgeInsets.all(14),
              child: Column(
                children: [
                  PulseSkeleton(height: 48),
                  SizedBox(height: 10),
                  PulseSkeleton(height: 48),
                  SizedBox(height: 10),
                  PulseSkeleton(height: 84),
                ],
              ),
            ),
          ),
        ],
      );
    }
    if (app.error != null && p == null) {
      return Center(key: const ValueKey('error'), child: Text(app.error!, style: const TextStyle(color: Colors.red)));
    }
    if (p == null) {
      return const Center(key: ValueKey('missing'), child: Text('العقار غير موجود.'));
    }

    final isSoldOut = p.status == 'sold_out';
    return ListView(
      key: const ValueKey('content'),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      children: [
        PropertySummaryCard(property: p),
        const SizedBox(height: 12),
        if (!isSoldOut)
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('إرسال استفسار', style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 10),
                  InquiryForm(
                    nameController: _name,
                    phoneController: _phone,
                    noteController: _note,
                    busy: app.busy,
                    onSubmit: () => _submitInquiry(app, p.id),
                  ),
                ],
              ),
            ),
          ),
        if (isSoldOut) ...[
          const Card(
            child: Padding(
              padding: EdgeInsets.all(14),
              child: Text('العقار مباع حالياً، يمكنك إرسال تقييم المشتري فقط.', style: TextStyle(fontWeight: FontWeight.w700)),
            ),
          ),
          const SizedBox(height: 10),
          if (p.salesContact != null)
            Card(
              child: ListTile(
                title: Text('مسؤول المبيعات: ${p.salesContact!.name}'),
                subtitle: Text('${p.salesContact!.phone ?? 'لا يوجد هاتف'}\n${p.salesContact!.email ?? ''}'),
              ),
            ),
          if (p.soldFeedback != null) ...[
            const SizedBox(height: 10),
            Card(
              child: ListTile(
                title: Text('تقييم المشتري: ${_starText(p.soldFeedback!.rating)}'),
                subtitle: Text('${p.soldFeedback!.buyerName}\n${p.soldFeedback!.comment ?? 'بدون تعليق'}'),
              ),
            ),
          ],
          const SizedBox(height: 10),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('أرسل تقييمك', style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 10),
                  TextField(controller: _ratingName, decoration: const InputDecoration(labelText: 'الاسم الكامل')),
                  const SizedBox(height: 10),
                  TextField(controller: _ratingPhone, decoration: const InputDecoration(labelText: 'رقم الهاتف')),
                  const SizedBox(height: 10),
                  const Text('التقييم'),
                  _buildRatingStars(),
                  const SizedBox(height: 10),
                  TextField(
                    controller: _ratingComment,
                    minLines: 2,
                    maxLines: 4,
                    decoration: const InputDecoration(labelText: 'تعليق (اختياري)'),
                  ),
                  const SizedBox(height: 12),
                  ElevatedButton(
                    onPressed: app.busy ? null : () { HapticFeedback.lightImpact(); _submitSoldFeedback(app, p.id); },
                    child: const Text('إرسال التقييم'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ],
    );
  }
}
