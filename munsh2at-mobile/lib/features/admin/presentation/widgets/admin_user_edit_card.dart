import 'package:flutter/material.dart';

import '../../../../core/models/api_models.dart';
import '../../domain/admin_requests.dart';

class AdminUserEditCard extends StatefulWidget {
  final AdminUser user;
  final bool busy;
  final Future<void> Function(UpdateAdminUserRequest request) onUpdate;

  const AdminUserEditCard({
    super.key,
    required this.user,
    required this.busy,
    required this.onUpdate,
  });

  @override
  State<AdminUserEditCard> createState() => _AdminUserEditCardState();
}

class _AdminUserEditCardState extends State<AdminUserEditCard> {
  late final TextEditingController _name;
  late final TextEditingController _email;
  late String _role;
  late bool _active;

  @override
  void initState() {
    super.initState();
    _name = TextEditingController(text: widget.user.name);
    _email = TextEditingController(text: widget.user.email);
    _role = widget.user.role == 'admin' || widget.user.role == 'sales' ? widget.user.role : 'sales';
    _active = widget.user.isActive;
  }

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('المعرف: ${widget.user.id}'),
            TextField(controller: _name, decoration: const InputDecoration(labelText: 'الاسم')),
            TextField(controller: _email, decoration: const InputDecoration(labelText: 'البريد الإلكتروني')),
            DropdownButton<String>(
              value: _role,
              items: const [
                DropdownMenuItem(value: 'sales', child: Text('sales')),
                DropdownMenuItem(value: 'admin', child: Text('admin')),
              ],
              onChanged: (v) => setState(() => _role = v ?? 'sales'),
            ),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              value: _active,
              onChanged: (v) => setState(() => _active = v),
              title: const Text('نشط'),
            ),
            ElevatedButton(
              onPressed: widget.busy
                  ? null
                  : () => widget.onUpdate(
                        UpdateAdminUserRequest(
                          name: _name.text.trim(),
                          email: _email.text.trim(),
                          role: _role,
                          isActive: _active,
                        ),
                      ),
              child: const Text('تحديث المستخدم'),
            ),
          ],
        ),
      ),
    );
  }
}
