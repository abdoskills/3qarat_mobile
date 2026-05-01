# Munsh2at Mobile (Flutter)

Flutter frontend for your existing Munsh2at backend APIs. Backend stays unchanged.

## Current Implementation
- Clean split by layers:
  - `core/` (network, storage, app state, validators)
  - `features/*/data` (API + repository implementations)
  - `features/*/domain` (repository contracts + request DTOs)
  - `features/*/presentation` (screens/widgets)
- Token auth with `flutter_secure_storage`
- REST integration using `dio`
- Implemented flows:
  - Public properties listing
  - Property details
  - Submit inquiry (`POST /api/leads`)
  - Client login/register
  - Sales/Admin login
  - Sales dashboard + properties/activity/monthly summary
  - Create property
  - Update deal
  - Track sales activity
  - Admin users list/create/update
  - Pick & upload property images (`POST /api/sales-property-images`) via `image_picker`

## Quality Additions
- Input validators utility: `core/validators/input_validators.dart`
- Typed request DTOs:
  - `features/sales/domain/sales_requests.dart`
  - `features/admin/domain/admin_requests.dart`
- Lightweight tests:
  - `test/core/input_validators_test.dart`
  - `test/features/request_dto_test.dart`
  - `test/core/app_controller_test.dart`

## API Base URL
Set base URL with `--dart-define`:

```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000
```

## Setup
```bash
flutter create .
flutter pub get
```

## Run Tests
```bash
flutter test
```

## Google Play Release
See full release guide:
- `docs/GOOGLE_PLAY_RELEASE.md`
- `docs/WEB_MOBILE_PARITY_CHECKLIST.md`

Templates:
- `release_templates/key.properties.example`
- `release_templates/gradle-signing-snippet.gradle.kts`
- `release_templates/gitignore-release-snippet.txt`

## Exact Endpoints Used
- `GET /api/properties`
- `GET /api/properties/{id}`
- `POST /api/leads`
- `POST /api/properties/{id}/sold-feedback`
- `POST /api/client-auth/register`
- `POST /api/client-auth/login`
- `GET /api/client-auth/profile`
- `POST /api/sales-auth/login`
- `GET /api/sales-dashboard`
- `GET /api/sales-properties-list`
- `GET /api/sales-activity-feed`
- `GET /api/sales-monthly-summary?month=YYYY-MM`
- `POST /api/sales-properties`
- `DELETE /api/properties/{id}`
- `POST /api/sales-property-images`
- `PATCH /api/sales-deals/{lead}`
- `POST /api/sales-activity`
- `GET /api/admin-users`
- `POST /api/admin-users`
- `PATCH /api/admin-users/{user}`
