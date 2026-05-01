import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:provider/provider.dart';

import 'package:munsh2at_mobile/core/state/app_controller.dart';
import 'package:munsh2at_mobile/core/validators/input_validators.dart';
import 'package:munsh2at_mobile/features/sales/domain/sales_repository.dart';
import 'package:munsh2at_mobile/features/sales/domain/sales_requests.dart';

class SalesWorkspaceScreen extends StatefulWidget {
  final SalesRepository repository;
  const SalesWorkspaceScreen({super.key, required this.repository});

  @override
  State<SalesWorkspaceScreen> createState() => _SalesWorkspaceScreenState();
}

class _SalesWorkspaceScreenState extends State<SalesWorkspaceScreen> {
  final _month = TextEditingController(text: '${DateTime.now().year}-${DateTime.now().month.toString().padLeft(2, '0')}');
  final _title = TextEditingController();
  final _price = TextEditingController();
  final _location = TextEditingController();
  final _leadId = TextEditingController();
  final _saleAmount = TextEditingController();
  final _commissionRate = TextEditingController(text: '2.5');
  final _activityPropertyId = TextEditingController();
  final _activityVisitorName = TextEditingController();
  final _activityVisitorPhone = TextEditingController();

  String _leadStatus = 'in_progress';
  String _eventType = 'property_viewed';
  final _picker = ImagePicker();
  List<String> _uploadedImageUrls = <String>[];

  static const Map<String, String> _statusLabels = {
    'new': 'جديد',
    'in_progress': 'قيد المتابعة',
    'sold': 'تم البيع',
    'lost': 'مفقود',
    'available': 'متاح',
    'sold_out': 'مباع',
  };

  static const Map<String, String> _activityLabels = {
    'property_viewed': 'مشاهدة عقار',
    'inquiry_opened': 'فتح الاستفسار',
    'inquiry_submitted': 'إرسال استفسار',
    'property_link_visited': 'زيارة رابط العقار',
  };

  String _statusLabel(String value) => _statusLabels[value] ?? value;
  String _activityLabel(String value) => _activityLabels[value] ?? value;

  @override
  void dispose() {
    _month.dispose();
    _title.dispose();
    _price.dispose();
    _location.dispose();
    _leadId.dispose();
    _saleAmount.dispose();
    _commissionRate.dispose();
    _activityPropertyId.dispose();
    _activityVisitorName.dispose();
    _activityVisitorPhone.dispose();
    super.dispose();
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) async {
      final app = context.read<AppController>();
      await app.loadSalesDashboard(widget.repository);
      await app.loadSalesProperties(widget.repository);
      await app.loadSalesActivity(widget.repository);
    });
  }

  Future<void> _pickAndUploadImages(AppController app) async {
    final files = await _picker.pickMultiImage();
    if (files.isEmpty) return;
    final urls = await app.uploadSalesImages(widget.repository, files.map((f) => f.path).toList());
    if (!mounted) return;
    if (app.error == null) {
      setState(() => _uploadedImageUrls = urls);
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('تم رفع ${urls.length} صورة')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();

    return DefaultTabController(
      length: 4,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('مساحة المبيعات'),
          bottom: const TabBar(
            tabs: [
              Tab(text: 'لوحة التحكم'),
              Tab(text: 'العقارات'),
              Tab(text: 'النشاط'),
              Tab(text: 'شهري'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            ListView(
              padding: const EdgeInsets.all(16),
              children: [
                if (app.busy && app.salesDashboard == null) const LinearProgressIndicator(),
                Text('جديد: ${app.salesDashboard?.summary.newLeads ?? 0}'),
                Text('قيد المتابعة: ${app.salesDashboard?.summary.inProgressLeads ?? 0}'),
                Text('تم البيع: ${app.salesDashboard?.summary.soldLeads ?? 0}'),
                Text('مفقود: ${app.salesDashboard?.summary.lostLeads ?? 0}'),
                Text('قيمة المبيعات: ${app.salesDashboard?.summary.soldValue ?? 0}'),
                Text('العمولة: ${app.salesDashboard?.summary.commissionValue ?? 0}'),
                Text('نسبة التحويل: ${app.salesDashboard?.summary.conversionRate ?? 0}%'),
                Text('متوسط الصفقة: ${app.salesDashboard?.summary.averageTicket ?? 0}'),
                const SizedBox(height: 12),
                const Text('أحدث الإغلاقات', style: TextStyle(fontWeight: FontWeight.bold)),
                ...?app.salesDashboard?.recentSales.map(
                  (s) => ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text(s.clientName),
                    subtitle: Text('${s.propertyTitle ?? 'عقار غير محدد'} • ${s.saleAmount.toStringAsFixed(0)} جنيه'),
                  ),
                ),
                const SizedBox(height: 12),
                const Text('ملخص الصفقات', style: TextStyle(fontWeight: FontWeight.bold)),
                Text('الجديدة: ${app.salesDashboard?.groupedDeals['new']?.length ?? 0}'),
                Text('قيد المتابعة: ${app.salesDashboard?.groupedDeals['in_progress']?.length ?? 0}'),
                Text('المباعة: ${app.salesDashboard?.groupedDeals['sold']?.length ?? 0}'),
                Text('المفقودة: ${app.salesDashboard?.groupedDeals['lost']?.length ?? 0}'),
                if (app.error != null) ...[
                  const SizedBox(height: 8),
                  Text(app.error!, style: const TextStyle(color: Colors.red)),
                ],
              ],
            ),
            ListView(
              padding: const EdgeInsets.all(16),
              children: [
                const Text('قائمة العقارات', style: TextStyle(fontWeight: FontWeight.bold)),
                ...app.salesProperties.map(
                  (p) => ListTile(
                    title: Text(p.title),
                    subtitle: Text('${p.price} - ${_statusLabel(p.status)}'),
                    trailing: IconButton(
                      icon: const Icon(Icons.delete_outline, color: Colors.red),
                      onPressed: app.busy
                          ? null
                          : () async {
                              final shouldDelete = await showDialog<bool>(
                                context: context,
                                builder: (context) => AlertDialog(
                                  title: const Text('حذف العقار'),
                                  content: Text('هل تريد حذف "${p.title}"؟'),
                                  actions: [
                                    TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('إلغاء')),
                                    ElevatedButton(onPressed: () => Navigator.pop(context, true), child: const Text('حذف')),
                                  ],
                                ),
                              );
                              if (shouldDelete != true) return;
                              await app.deleteSalesProperty(widget.repository, p.id);
                              await app.loadSalesProperties(widget.repository);
                            },
                    ),
                  ),
                ),
                const Divider(),
                const Text('إضافة عقار', style: TextStyle(fontWeight: FontWeight.bold)),
                TextField(controller: _title, decoration: const InputDecoration(labelText: 'العنوان')),
                TextField(controller: _price, decoration: const InputDecoration(labelText: 'السعر'), keyboardType: TextInputType.number),
                TextField(controller: _location, decoration: const InputDecoration(labelText: 'الموقع')),
                const SizedBox(height: 8),
                OutlinedButton(onPressed: app.busy ? null : () => _pickAndUploadImages(app), child: const Text('اختيار ورفع الصور')),
                if (_uploadedImageUrls.isNotEmpty) Text('عدد الصور المرفوعة: ${_uploadedImageUrls.length}'),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: app.busy
                      ? null
                      : () async {
                          final titleError = InputValidators.requiredText(_title.text, 'العنوان');
                          final priceError = InputValidators.numeric(_price.text, 'السعر');
                          final message = titleError ?? priceError;
                          if (message != null) {
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
                            return;
                          }
                          await app.createSalesProperty(
                            widget.repository,
                            CreatePropertyRequest(
                              title: _title.text.trim(),
                              price: double.parse(_price.text.trim()),
                              location: _location.text.trim().isEmpty ? null : _location.text.trim(),
                              imageUrls: _uploadedImageUrls,
                            ),
                          );
                          await app.loadSalesProperties(widget.repository);
                        },
                  child: const Text('إضافة عقار'),
                ),
                const Divider(),
                const Text('تحديث الصفقة', style: TextStyle(fontWeight: FontWeight.bold)),
                TextField(controller: _leadId, decoration: const InputDecoration(labelText: 'رقم الاستفسار'), keyboardType: TextInputType.number),
                DropdownButton<String>(
                  value: _leadStatus,
                  items: const [
                    DropdownMenuItem(value: 'new', child: Text('جديد')),
                    DropdownMenuItem(value: 'in_progress', child: Text('قيد المتابعة')),
                    DropdownMenuItem(value: 'sold', child: Text('تم البيع')),
                    DropdownMenuItem(value: 'lost', child: Text('مفقود')),
                  ],
                  onChanged: (v) => setState(() => _leadStatus = v ?? 'in_progress'),
                ),
                TextField(controller: _saleAmount, decoration: const InputDecoration(labelText: 'مبلغ البيع (اختياري)'), keyboardType: TextInputType.number),
                TextField(controller: _commissionRate, decoration: const InputDecoration(labelText: 'نسبة العمولة'), keyboardType: TextInputType.number),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: app.busy
                      ? null
                      : () async {
                          final leadIdError = InputValidators.integer(_leadId.text, 'رقم الاستفسار');
                          if (leadIdError != null) {
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(leadIdError)));
                            return;
                          }
                          await app.updateSalesDeal(
                            widget.repository,
                            int.parse(_leadId.text.trim()),
                            UpdateDealRequest(
                              status: _leadStatus,
                              saleAmount: _saleAmount.text.trim().isEmpty ? null : double.tryParse(_saleAmount.text.trim()),
                              commissionRate: _commissionRate.text.trim().isEmpty ? null : double.tryParse(_commissionRate.text.trim()),
                            ),
                          );
                          await app.loadSalesDashboard(widget.repository);
                        },
                  child: const Text('تحديث الصفقة'),
                ),
              ],
            ),
            ListView(
              padding: const EdgeInsets.all(16),
              children: [
                const Text('سجل النشاط', style: TextStyle(fontWeight: FontWeight.bold)),
                ...app.salesActivity.map(
                  (a) => ListTile(
                    title: Text(_activityLabel(a.eventType)),
                    subtitle: Text('${a.propertyTitle ?? 'نشاط عقار'} | ${a.visitorName ?? 'زائر'}'),
                  ),
                ),
                const Divider(),
                const Text('تسجيل نشاط', style: TextStyle(fontWeight: FontWeight.bold)),
                TextField(controller: _activityPropertyId, decoration: const InputDecoration(labelText: 'رقم العقار'), keyboardType: TextInputType.number),
                DropdownButton<String>(
                  value: _eventType,
                  items: const [
                    DropdownMenuItem(value: 'property_viewed', child: Text('property_viewed')),
                    DropdownMenuItem(value: 'property_link_visited', child: Text('property_link_visited')),
                    DropdownMenuItem(value: 'inquiry_opened', child: Text('inquiry_opened')),
                    DropdownMenuItem(value: 'inquiry_submitted', child: Text('inquiry_submitted')),
                  ],
                  onChanged: (v) => setState(() => _eventType = v ?? 'property_viewed'),
                ),
                TextField(controller: _activityVisitorName, decoration: const InputDecoration(labelText: 'اسم الزائر (اختياري)')),
                TextField(controller: _activityVisitorPhone, decoration: const InputDecoration(labelText: 'هاتف الزائر (اختياري)')),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: app.busy
                      ? null
                      : () async {
                          final propertyIdError = InputValidators.integer(_activityPropertyId.text, 'رقم العقار');
                          if (propertyIdError != null) {
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(propertyIdError)));
                            return;
                          }
                          await app.trackSalesActivity(
                            widget.repository,
                            TrackActivityRequest(
                              propertyId: int.parse(_activityPropertyId.text.trim()),
                              eventType: _eventType,
                              visitorName: _activityVisitorName.text.trim().isEmpty ? null : _activityVisitorName.text.trim(),
                              visitorPhone: _activityVisitorPhone.text.trim().isEmpty ? null : _activityVisitorPhone.text.trim(),
                            ),
                          );
                          await app.loadSalesActivity(widget.repository);
                        },
                  child: const Text('تسجيل نشاط'),
                ),
              ],
            ),
            ListView(
              padding: const EdgeInsets.all(16),
              children: [
                TextField(controller: _month, decoration: const InputDecoration(labelText: 'الشهر (YYYY-MM)')),
                const SizedBox(height: 8),
                ElevatedButton(
                  onPressed: app.busy
                      ? null
                      : () {
                          final monthError = InputValidators.month(_month.text);
                          if (monthError != null) {
                            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(monthError)));
                            return;
                          }
                          app.loadMonthlySummary(widget.repository, _month.text.trim());
                        },
                  child: const Text('تحميل الملخص الشهري'),
                ),
                if (app.monthlySummary != null) ...[
                  const SizedBox(height: 12),
                  Text('الشهر: ${app.monthlySummary!.month}'),
                  Text('العنوان: ${app.monthlySummary!.label}'),
                  Text('الاستفسارات الجديدة: ${app.monthlySummary!.newInquiries}'),
                  Text('تم نقلها لقيد المتابعة: ${app.monthlySummary!.movedInProgress}'),
                  Text('عدد المبيعات: ${app.monthlySummary!.soldCount}'),
                  Text('قيمة المبيعات: ${app.monthlySummary!.soldValue.toStringAsFixed(0)} جنيه'),
                  Text('عدد المفقود: ${app.monthlySummary!.lostCount}'),
                  Text('العقارات المضافة: ${app.monthlySummary!.apartmentsAdded}'),
                  Text('مشاهدات العقارات: ${app.monthlySummary!.propertyViews}'),
                  Text('الاستفسارات المرسلة: ${app.monthlySummary!.inquirySubmissions}'),
                  if (app.monthlySummary!.highlights.isNotEmpty) ...[
                    const SizedBox(height: 12),
                    const Text('ملخص', style: TextStyle(fontWeight: FontWeight.bold)),
                    ...app.monthlySummary!.highlights.map((h) => Text('• $h')),
                  ],
                  if (app.monthlySummary!.activityBreakdown != null) ...[
                    const SizedBox(height: 12),
                    const Text('توزيع النشاط', style: TextStyle(fontWeight: FontWeight.bold)),
                    Text('مشاهدة عقار: ${app.monthlySummary!.activityBreakdown!.propertyViewed}'),
                    Text('زيارة رابط: ${app.monthlySummary!.activityBreakdown!.propertyLinkVisited}'),
                    Text('فتح استفسار: ${app.monthlySummary!.activityBreakdown!.inquiryOpened}'),
                    Text('إرسال استفسار: ${app.monthlySummary!.activityBreakdown!.inquirySubmitted}'),
                  ],
                ],
              ],
            ),
          ],
        ),
      ),
    );
  }
}
