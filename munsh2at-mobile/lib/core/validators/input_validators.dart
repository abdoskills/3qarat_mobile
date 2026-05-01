class InputValidators {
  static String? requiredText(String value, String label) {
    if (value.trim().isEmpty) {
      return '$label is required';
    }
    return null;
  }

  static String? numeric(String value, String label) {
    if (value.trim().isEmpty) {
      return '$label is required';
    }
    if (double.tryParse(value.trim()) == null) {
      return '$label must be numeric';
    }
    return null;
  }

  static String? integer(String value, String label) {
    if (value.trim().isEmpty) {
      return '$label is required';
    }
    if (int.tryParse(value.trim()) == null) {
      return '$label must be an integer';
    }
    return null;
  }

  static String? month(String value) {
    final v = value.trim();
    final match = RegExp(r'^\d{4}-\d{2}$').hasMatch(v);
    return match ? null : 'Month must be YYYY-MM';
  }
}
