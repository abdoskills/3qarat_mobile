import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:google_fonts/google_fonts.dart';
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
    final scheme = ColorScheme.fromSeed(seedColor: const Color(0xFF0B7A75));
    final baseTextTheme = GoogleFonts.cairoTextTheme();
    final textTheme = baseTextTheme.copyWith(
      headlineLarge: baseTextTheme.headlineLarge?.copyWith(fontWeight: FontWeight.w800, height: 1.15),
      headlineMedium: baseTextTheme.headlineMedium?.copyWith(fontWeight: FontWeight.w800, height: 1.2),
      headlineSmall: baseTextTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700, height: 1.25),
      titleLarge: baseTextTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700, height: 1.25),
      bodyLarge: baseTextTheme.bodyLarge?.copyWith(height: 1.5),
      bodyMedium: baseTextTheme.bodyMedium?.copyWith(height: 1.45),
      labelLarge: baseTextTheme.labelLarge?.copyWith(fontWeight: FontWeight.w700),
    );

    return ChangeNotifierProvider<AppController>(
      create: (_) => AppController(
        tokenStorage: TokenStorage(const FlutterSecureStorage()),
        authRepository: AuthRepositoryImpl(AuthApi()),
        propertiesRepository: PropertiesRepositoryImpl(PropertiesApi()),
      )..bootstrap(),
      child: MaterialApp(
        debugShowCheckedModeBanner: false,
        title: 'Munsh2at Mobile',
        locale: const Locale('ar'),
        supportedLocales: const [Locale('ar'), Locale('en')],
        localizationsDelegates: const [
          GlobalMaterialLocalizations.delegate,
          GlobalWidgetsLocalizations.delegate,
          GlobalCupertinoLocalizations.delegate,
        ],
        theme: ThemeData(
          useMaterial3: true,
          colorScheme: scheme,
          fontFamily: GoogleFonts.cairo().fontFamily,
          textTheme: textTheme,
          scaffoldBackgroundColor: const Color(0xFFF7F9F9),
          appBarTheme: AppBarTheme(
            centerTitle: true,
            backgroundColor: scheme.surface,
            foregroundColor: const Color(0xFF0F172A),
            elevation: 0,
          ),
          cardTheme: CardThemeData(
            elevation: 0,
            color: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
            margin: EdgeInsets.zero,
          ),
          inputDecorationTheme: InputDecorationTheme(
            filled: true,
            fillColor: Colors.white,
            contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: BorderSide(color: scheme.outlineVariant),
            ),
            enabledBorder: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: BorderSide(color: scheme.outlineVariant),
            ),
          ),
          elevatedButtonTheme: ElevatedButtonThemeData(
            style: ElevatedButton.styleFrom(
              minimumSize: const Size.fromHeight(52),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            ),
          ),
        ),
        home: const RootNavScreen(),
      ),
    );
  }
}
