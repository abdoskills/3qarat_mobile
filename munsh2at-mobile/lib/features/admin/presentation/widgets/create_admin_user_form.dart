import 'package:flutter/material.dart';

class CreateAdminUserForm extends StatelessWidget {
  final TextEditingController nameController;
  final TextEditingController emailController;
  final TextEditingController passwordController;
  final String role;
  final ValueChanged<String?> onRoleChanged;
  final bool busy;
  final VoidCallback onCreate;

  const CreateAdminUserForm({
    super.key,
    required this.nameController,
    required this.emailController,
    required this.passwordController,
    required this.role,
    required this.onRoleChanged,
    required this.busy,
    required this.onCreate,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const Text('إنشاء مستخدم', style: TextStyle(fontWeight: FontWeight.bold)),
        TextField(controller: nameController, decoration: const InputDecoration(labelText: 'الاسم')),
        TextField(controller: emailController, decoration: const InputDecoration(labelText: 'البريد الإلكتروني')),
        TextField(controller: passwordController, decoration: const InputDecoration(labelText: 'كلمة المرور')),
        DropdownButton<String>(
          value: role,
          items: const [
            DropdownMenuItem(value: 'sales', child: Text('sales')),
            DropdownMenuItem(value: 'admin', child: Text('admin')),
          ],
          onChanged: onRoleChanged,
        ),
        ElevatedButton(onPressed: busy ? null : onCreate, child: const Text('إنشاء')),
      ],
    );
  }
}
