import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:provider/provider.dart';

import 'core/state/app_controller.dart';
import 'core/storage/token_storage.dart';
import 'features/auth/data/auth_api.dart';
import 'features/auth/data/auth_repository_impl.dart';
import 'features/properties/data/properties_api.dart';
import 'features/properties/data/properties_repository_impl.dart';
import 'features/public/presentation/root_nav_screen.dart';

void main() {
  runApp(const Munsh2atApp());
}

class Munsh2atApp extends StatelessWidget {
  const Munsh2atApp({super.key});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider<AppController>(
      create: (_) => AppController(
        tokenStorage: TokenStorage(const FlutterSecureStorage()),
        authRepository: AuthRepositoryImpl(AuthApi()),
        propertiesRepository: PropertiesRepositoryImpl(PropertiesApi()),
      )..bootstrap(),
      child: MaterialApp(
        debugShowCheckedModeBanner: false,
        title: 'Munsh2at Mobile',
        theme: ThemeData(colorSchemeSeed: Colors.teal, useMaterial3: true),
        locale: const Locale('ar'),
        supportedLocales: const [Locale('ar'), Locale('en')],
        localizationsDelegates: const [
          GlobalMaterialLocalizations.delegate,
          GlobalWidgetsLocalizations.delegate,
          GlobalCupertinoLocalizations.delegate,
        ],
        home: const RootNavScreen(),
      ),
    );
  }
}
