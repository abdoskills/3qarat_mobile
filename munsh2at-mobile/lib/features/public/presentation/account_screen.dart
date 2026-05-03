import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'package:munsh2at_mobile/core/state/app_controller.dart';
import 'package:munsh2at_mobile/core/ui/smooth_page_route.dart';
import 'package:munsh2at_mobile/features/auth/presentation/login_screen.dart';

class AccountScreen extends StatefulWidget {
  const AccountScreen({super.key});

  @override
  State<AccountScreen> createState() => _AccountScreenState();
}

class _AccountScreenState extends State<AccountScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final app = context.read<AppController>();
      if (app.isClientUser) {
        app.loadClientProfile();
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();

    if (!app.isAuthenticated || !app.isClientUser) {
      return Scaffold(
        appBar: AppBar(title: const Text('الحساب')),
        body: Padding(
          padding: const EdgeInsets.all(16),
          child: Center(
            child: Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: ElevatedButton.icon(
                  onPressed: () => Navigator.push(context, buildSmoothRoute(const LoginScreen())),
                  icon: const Icon(Icons.login),
                  label: const Text('تسجيل الدخول أو إنشاء حساب'),
                ),
              ),
            ),
          ),
        ),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('الحساب'),
        actions: [IconButton(onPressed: app.logout, icon: const Icon(Icons.logout))],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(app.user?.name ?? 'مستخدم', style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
                  const SizedBox(height: 4),
                  Text(app.user?.email ?? '', style: const TextStyle(color: Color(0xFF64748B))),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              const Expanded(child: Text('صفقاتي', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16))),
              TextButton(onPressed: app.busy ? null : app.loadClientProfile, child: const Text('تحديث')),
            ],
          ),
          if (app.busy && app.clientDeals.isEmpty) const Center(child: CircularProgressIndicator()),
          if (!app.busy && app.clientDeals.isEmpty)
            const Card(
              child: Padding(
                padding: EdgeInsets.all(14),
                child: Text('لا توجد صفقات بعد.'),
              ),
            ),
          ...app.clientDeals.map(
            (d) => Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: Card(
                child: ListTile(
                  title: Text(d.propertyTitle ?? 'عقار #${d.id}'),
                  subtitle: Text('الحالة: ${d.status}'),
                ),
              ),
            ),
          ),
          if (app.error != null) ...[
            const SizedBox(height: 8),
            Text(app.error!, style: const TextStyle(color: Colors.red)),
          ],
        ],
      ),
    );
  }
}
