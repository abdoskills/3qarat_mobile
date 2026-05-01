import 'package:flutter_test/flutter_test.dart';
import 'package:munsh2at_mobile/features/admin/domain/admin_requests.dart';
import 'package:munsh2at_mobile/features/sales/domain/sales_requests.dart';

void main() {
  test('CreatePropertyRequest toJson', () {
    final dto = CreatePropertyRequest(title: 'A', price: 123, location: 'Cairo', imageUrls: const ['u1']);
    expect(dto.toJson()['title'], 'A');
    expect(dto.toJson()['price'], 123);
    expect(dto.toJson()['image_urls'], ['u1']);
  });

  test('UpdateDealRequest toJson optional fields', () {
    final dto = UpdateDealRequest(status: 'sold', saleAmount: 500, commissionRate: 2.5);
    expect(dto.toJson()['status'], 'sold');
    expect(dto.toJson()['sale_amount'], 500);
    expect(dto.toJson()['commission_rate'], 2.5);
  });

  test('CreateAdminUserRequest toJson', () {
    final dto = CreateAdminUserRequest(name: 'N', email: 'e@test.com', password: 'secret', role: 'admin', isActive: true);
    expect(dto.toJson()['role'], 'admin');
    expect(dto.toJson()['is_active'], true);
  });
}
