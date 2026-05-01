import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../core/state/app_controller.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _email = TextEditingController();
  final _password = TextEditingController();
  final _name = TextEditingController();
  final _phone = TextEditingController();
  bool registerMode = false;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    _name.dispose();
    _phone.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();

    return Scaffold(
      appBar: AppBar(title: const Text('تسجيل الدخول / إنشاء حساب')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          SwitchListTile(
            value: registerMode,
            onChanged: (v) => setState(() => registerMode = v),
            title: const Text('وضع إنشاء حساب عميل'),
          ),
          if (registerMode) TextField(controller: _name, decoration: const InputDecoration(labelText: 'الاسم')),
          if (registerMode) TextField(controller: _phone, decoration: const InputDecoration(labelText: 'الهاتف')),
          TextField(controller: _email, decoration: const InputDecoration(labelText: 'البريد الإلكتروني')),
          TextField(controller: _password, decoration: const InputDecoration(labelText: 'كلمة المرور'), obscureText: true),
          const SizedBox(height: 12),
          ElevatedButton(
            onPressed: app.busy
                ? null
                : () async {
                    final navigator = Navigator.of(context);
                    if (registerMode) {
                      await app.registerClient(_name.text.trim(), _email.text.trim(), _phone.text.trim(), _password.text);
                    } else {
                      await app.loginClient(_email.text.trim(), _password.text);
                    }
                    if (!mounted) return;
                    if (app.error == null) navigator.pop();
                  },
            child: Text(registerMode ? 'إنشاء حساب عميل' : 'دخول عميل'),
          ),
          const SizedBox(height: 8),
          OutlinedButton(
            onPressed: app.busy
                ? null
                : () async {
                    final navigator = Navigator.of(context);
                    await app.loginSales(_email.text.trim(), _password.text);
                    if (!mounted) return;
                    if (app.error == null) navigator.pop();
                  },
            child: const Text('دخول مبيعات / إدارة'),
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
