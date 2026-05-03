import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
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
      body: Stack(
        children: [
          Positioned.fill(
            child: Image.network(
              'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
              fit: BoxFit.cover,
              errorBuilder: (_, __, ___) => const ColoredBox(color: Color(0xFF101010)),
            ),
          ),
          Positioned.fill(
            child: DecoratedBox(
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [Colors.black.withValues(alpha: 0.25), Colors.black.withValues(alpha: 0.78)],
                ),
              ),
            ),
          ),
          const Positioned(
            left: 20,
            top: 56,
            child: Text('Munsh2at', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 20)),
          ),
          const Positioned(
            left: 20,
            right: 20,
            top: 160,
            child: Text(
              'اكتشف عقارك القادم بسهولة',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 38, height: 1.1),
            ),
          ),
          Align(
            alignment: Alignment.bottomCenter,
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: FilledButton(
                            onPressed: () => setState(() => registerMode = false),
                            style: FilledButton.styleFrom(backgroundColor: !registerMode ? Colors.black : const Color(0xFFF1F1F1)),
                            child: Text('دخول', style: TextStyle(color: !registerMode ? Colors.white : Colors.black)),
                          ),
                        ),
                        const SizedBox(width: 10),
                        Expanded(
                          child: OutlinedButton(
                            onPressed: () => setState(() => registerMode = true),
                            style: OutlinedButton.styleFrom(
                              side: BorderSide(color: registerMode ? Colors.black : const Color(0xFFBDBDBD)),
                            ),
                            child: const Text('تسجيل جديد', style: TextStyle(color: Colors.black)),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    AnimatedSize(
                      duration: const Duration(milliseconds: 220),
                      curve: Curves.easeOut,
                      child: Column(
                        children: [
                          if (registerMode) ...[
                            TextField(controller: _name, textInputAction: TextInputAction.next, decoration: const InputDecoration(labelText: 'الاسم')),
                            const SizedBox(height: 10),
                            TextField(controller: _phone, keyboardType: TextInputType.phone, textInputAction: TextInputAction.next, decoration: const InputDecoration(labelText: 'الهاتف')),
                            const SizedBox(height: 10),
                          ],
                        ],
                      ),
                    ),
                    TextField(controller: _email, keyboardType: TextInputType.emailAddress, textInputAction: TextInputAction.next, decoration: const InputDecoration(labelText: 'البريد الإلكتروني')),
                    const SizedBox(height: 10),
                    TextField(controller: _password, decoration: const InputDecoration(labelText: 'كلمة المرور'), obscureText: true),
                    const SizedBox(height: 12),
                    ElevatedButton.icon(
                      onPressed: app.busy
                          ? null
                          : () async {
                              HapticFeedback.mediumImpact();
                              final navigator = Navigator.of(context);
                              if (registerMode) {
                                await app.registerClient(_name.text.trim(), _email.text.trim(), _phone.text.trim(), _password.text);
                              } else {
                                await app.loginClient(_email.text.trim(), _password.text);
                              }
                              if (!mounted) return;
                              if (app.error == null) navigator.pop();
                            },
                      style: ElevatedButton.styleFrom(backgroundColor: Colors.black, foregroundColor: Colors.white),
                      icon: app.busy
                          ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2))
                          : const Icon(Icons.login),
                      label: Text(registerMode ? 'إنشاء حساب عميل' : 'دخول عميل'),
                    ),
                    if (app.error != null) ...[
                      const SizedBox(height: 8),
                      Text(app.error!, style: const TextStyle(color: Colors.red)),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
