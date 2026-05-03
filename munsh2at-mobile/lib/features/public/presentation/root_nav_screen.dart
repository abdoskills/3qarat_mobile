import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../../../core/state/app_controller.dart';
import '../../../core/ui/smooth_page_route.dart';
import '../../auth/presentation/login_screen.dart';
import '../../properties/presentation/properties_screen.dart';
import 'about_screen.dart';
import 'account_screen.dart';
import 'contact_screen.dart';
import 'home_screen.dart';

class RootNavScreen extends StatefulWidget {
  const RootNavScreen({super.key});

  @override
  State<RootNavScreen> createState() => _RootNavScreenState();
}

class _RootNavScreenState extends State<RootNavScreen> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final isAuthenticated = context.watch<AppController>().isAuthenticated;
    final pages = <Widget>[
      HomeScreen(
        onExplorePressed: () => setState(() => _index = 1),
        onContactPressed: () => setState(() => _index = 3),
      ),
      const PropertiesScreen(),
      const AboutScreen(),
      const ContactScreen(),
      const AccountScreen(),
    ];

    return Scaffold(
      body: SafeArea(child: IndexedStack(index: _index, children: pages)),
      bottomNavigationBar: NavigationBar(
        height: 74,
        selectedIndex: _index,
        onDestinationSelected: (value) {
          HapticFeedback.selectionClick();
          setState(() => _index = value);
        },
        labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'الرئيسية'),
          NavigationDestination(icon: Icon(Icons.apartment_outlined), selectedIcon: Icon(Icons.apartment), label: 'العقارات'),
          NavigationDestination(icon: Icon(Icons.info_outline), selectedIcon: Icon(Icons.info), label: 'من نحن'),
          NavigationDestination(icon: Icon(Icons.contact_phone_outlined), selectedIcon: Icon(Icons.contact_phone), label: 'تواصل'),
          NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'الحساب'),
        ],
      ),
      floatingActionButton: _index == 4 || isAuthenticated
          ? null
          : FloatingActionButton.extended(
              onPressed: () {
                HapticFeedback.lightImpact();
                Navigator.push(context, buildSmoothRoute(const LoginScreen()));
              },
              icon: const Icon(Icons.login),
              label: const Text('تسجيل الدخول'),
            ),
    );
  }
}
