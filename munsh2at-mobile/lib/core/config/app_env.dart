class AppEnv {
  // Replace with your Laravel API host.
  // Example: http://10.0.2.2:8000 for Android emulator.
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:8000',
  );
}
