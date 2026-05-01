import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../core/state/app_controller.dart';
import '../../../core/validators/input_validators.dart';
import '../domain/admin_requests.dart';
import 'widgets/admin_user_edit_card.dart';
import 'widgets/create_admin_user_form.dart';

class AdminUsersScreen extends StatefulWidget {
  const AdminUsersScreen({super.key});

  @override
  State<AdminUsersScreen> createState() => _AdminUsersScreenState();
}

class _AdminUsersScreenState extends State<AdminUsersScreen> {
  final _name = TextEditingController();
  final _email = TextEditingController();
  final _password = TextEditingController();
  String _role = 'sales';

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => context.read<AppController>().loadAdminUsers());
  }

  Future<void> _createUser(AppController app) async {
    final message = InputValidators.requiredText(_name.text, 'الاسم') ??
        InputValidators.requiredText(_email.text, 'البريد الإلكتروني') ??
        InputValidators.requiredText(_password.text, 'كلمة المرور');

    if (message != null) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
      return;
    }

    await app.createAdminUser(
      CreateAdminUserRequest(
        name: _name.text.trim(),
        email: _email.text.trim(),
        password: _password.text,
        role: _role,
        isActive: true,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();

    return Scaffold(
      appBar: AppBar(title: const Text('مستخدمو الإدارة')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          CreateAdminUserForm(
            nameController: _name,
            emailController: _email,
            passwordController: _password,
            role: _role,
            onRoleChanged: (v) => setState(() => _role = v ?? 'sales'),
            busy: app.busy,
            onCreate: () => _createUser(app),
          ),
          const Divider(),
          const Text('المستخدمون', style: TextStyle(fontWeight: FontWeight.bold)),
          if (app.busy && app.adminUsers.isEmpty) const Padding(padding: EdgeInsets.only(top: 8), child: LinearProgressIndicator()),
          if (!app.busy && app.adminUsers.isEmpty) const Padding(padding: EdgeInsets.only(top: 8), child: Text('لا يوجد مستخدمون إداريون.')),
          ...app.adminUsers.map(
            (u) => AdminUserEditCard(
              user: u,
              busy: app.busy,
              onUpdate: (request) => app.updateAdminUser(u.id, request),
            ),
          ),
          if (app.error != null) Text(app.error!, style: const TextStyle(color: Colors.red)),
        ],
      ),
    );
  }
}
