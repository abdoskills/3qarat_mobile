import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../core/state/app_controller.dart';
import 'property_details_screen.dart';

class PropertiesScreen extends StatefulWidget {
  const PropertiesScreen({super.key});

  @override
  State<PropertiesScreen> createState() => _PropertiesScreenState();
}

class _PropertiesScreenState extends State<PropertiesScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AppController>().loadProperties();
    });
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();

    return Scaffold(
      appBar: AppBar(title: const Text('العقارات')),
      body: RefreshIndicator(
        onRefresh: () => app.loadProperties(),
        child: Builder(
          builder: (context) {
            if (app.busy && app.properties.isEmpty) {
              return const Center(child: CircularProgressIndicator());
            }
            if (app.error != null && app.properties.isEmpty) {
              return ListView(
                children: [
                  const SizedBox(height: 120),
                  Center(child: Text(app.error!, style: const TextStyle(color: Colors.red))),
                ],
              );
            }
            if (app.properties.isEmpty) {
              return ListView(
                children: const [
                  SizedBox(height: 120),
                  Center(child: Text('لا توجد عقارات متاحة حالياً.')),
                ],
              );
            }

            return ListView.separated(
              itemCount: app.properties.length,
              separatorBuilder: (context, index) => const Divider(height: 1),
              itemBuilder: (context, index) {
                final p = app.properties[index];
                return ListTile(
                  title: Text(p.title),
                  subtitle: Text('${p.price} - ${p.status}'),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => PropertyDetailsScreen(propertyId: p.id))),
                );
              },
            );
          },
        ),
      ),
    );
  }
}
