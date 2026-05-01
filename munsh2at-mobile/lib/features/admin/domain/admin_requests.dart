class CreateAdminUserRequest {
  final String name;
  final String email;
  final String password;
  final String role;
  final bool isActive;

  CreateAdminUserRequest({
    required this.name,
    required this.email,
    required this.password,
    required this.role,
    required this.isActive,
  });

  Map<String, dynamic> toJson() => {
        'name': name,
        'email': email,
        'password': password,
        'role': role,
        'is_active': isActive,
      };
}

class UpdateAdminUserRequest {
  final String name;
  final String email;
  final String role;
  final bool isActive;

  UpdateAdminUserRequest({
    required this.name,
    required this.email,
    required this.role,
    required this.isActive,
  });

  Map<String, dynamic> toJson() => {
        'name': name,
        'email': email,
        'role': role,
        'is_active': isActive,
      };
}
