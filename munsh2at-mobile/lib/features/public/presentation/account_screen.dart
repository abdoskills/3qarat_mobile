import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'package:munsh2at_mobile/core/state/app_controller.dart';
import 'package:munsh2at_mobile/features/admin/presentation/admin_users_screen.dart';
import 'package:munsh2at_mobile/features/auth/presentation/login_screen.dart';
import 'package:munsh2at_mobile/features/sales/data/sales_api.dart';
import 'package:munsh2at_mobile/features/sales/data/sales_repository_impl.dart';
import 'sales_workspace_screen.dart';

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

    if (!app.isAuthenticated) {
      return Scaffold(
        appBar: AppBar(title: const Text('الحساب')),
        body: Center(
          child: ElevatedButton.icon(
            onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const LoginScreen())),
            icon: const Icon(Icons.login),
            label: const Text('تسجيل الدخول أو إنشاء حساب'),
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
          Text(app.user?.name ?? 'مستخدم', style: Theme.of(context).textTheme.titleLarge),
          Text(app.user?.email ?? ''),
          if (app.isClientUser) ...[
            const SizedBox(height: 16),
            Row(
              children: [
                const Expanded(child: Text('صفقاتي', style: TextStyle(fontWeight: FontWeight.bold))),
                TextButton(onPressed: app.busy ? null : app.loadClientProfile, child: const Text('تحديث')),
              ],
            ),
            if (app.busy && app.clientDeals.isEmpty) const Center(child: CircularProgressIndicator()),
            if (!app.busy && app.clientDeals.isEmpty) const Text('لا توجد صفقات بعد.'),
            ...app.clientDeals.map(
              (d) => Card(
                child: ListTile(
                  title: Text(d.propertyTitle ?? 'عقار #${d.id}'),
                  subtitle: Text('الحالة: ${d.status}'),
                ),
              ),
            ),
          ],
          if (app.isSalesUser) ...[
            const SizedBox(height: 16),
            ElevatedButton(
              onPressed: () {
                final token = app.salesToken;
                if (token == null) return;
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => SalesWorkspaceScreen(
                      repository: SalesRepositoryImpl(SalesApi(token)),
                    ),
                  ),
                );
              },
              child: const Text('فتح مساحة المبيعات'),
            ),
          ],
          if (app.isAdmin) ...[
            const SizedBox(height: 8),
            OutlinedButton(
              onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const AdminUsersScreen())),
              child: const Text('فتح مستخدمي الإدارة'),
            ),
          ],
          if (app.error != null) ...[
            const SizedBox(height: 8),
            Text(app.error!, style: const TextStyle(color: Colors.red)),
          ],
        ],
      ),
    );
  }
}


