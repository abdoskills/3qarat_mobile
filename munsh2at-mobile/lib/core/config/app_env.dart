class AppEnv {
  // Replace with your Laravel API host.
  // Use your machine LAN IP when running on a physical phone.
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://192.168.1.3:8000',
  );
}
