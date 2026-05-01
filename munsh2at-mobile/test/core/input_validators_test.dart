import 'package:flutter_test/flutter_test.dart';
import 'package:munsh2at_mobile/core/validators/input_validators.dart';

void main() {
  group('InputValidators', () {
    test('requiredText validates empty values', () {
      expect(InputValidators.requiredText('', 'Name'), 'Name is required');
      expect(InputValidators.requiredText('ok', 'Name'), isNull);
    });

    test('numeric validates numeric values', () {
      expect(InputValidators.numeric('12.5', 'Price'), isNull);
      expect(InputValidators.numeric('abc', 'Price'), 'Price must be numeric');
    });

    test('integer validates integer values', () {
      expect(InputValidators.integer('7', 'ID'), isNull);
      expect(InputValidators.integer('7.2', 'ID'), 'ID must be an integer');
    });

    test('month validates YYYY-MM', () {
      expect(InputValidators.month('2026-04'), isNull);
      expect(InputValidators.month('04/2026'), 'Month must be YYYY-MM');
    });
  });
}
