# Web to Mobile Parity Checklist

## Public Routes
- `/` Home: Done
- `/properties`: Done
- `/properties/[id]`: Done
- `/inquiry-success`: Done
- `/about`: Done
- `/contact`: Done

## Client Account Routes
- `/account/login`: Done
- `/account/register`: Done
- `/account/profile`: Done

## Sales Routes
- `/sales/login`: Done
- `/sales` workspace summary: Done
- `/sales/properties`: Done
- `/sales/activity`: Done
- `/sales/reports/monthly`: Done (summary-level data shown)
- `/sales/apartments/new`: Done (create property flow integrated)

## Admin Routes
- `/admin/login`: Done
- `/admin`: Done (summary-level via shared sales dashboard data)
- `/admin/users`: Done
- `/admin/properties`: Done (via shared workspace list)
- `/admin/activity`: Done (via shared workspace activity)
- `/admin/reports/monthly`: Done (via shared workspace monthly)
- `/admin/apartments/new`: Done (create property flow integrated)

## Endpoint Parity
- `GET /api/properties`: Done
- `GET /api/properties/{id}`: Done
- `POST /api/leads`: Done
- `POST /api/properties/{id}/sold-feedback`: Done
- `POST /api/client-auth/register`: Done
- `POST /api/client-auth/login`: Done
- `GET /api/client-auth/profile`: Done
- `POST /api/sales-auth/login`: Done
- `GET /api/sales-dashboard`: Done
- `GET /api/sales-properties-list`: Done
- `GET /api/sales-activity-feed`: Done
- `GET /api/sales-monthly-summary?month=YYYY-MM`: Done
- `POST /api/sales-properties`: Done
- `DELETE /api/properties/{id}`: Done
- `POST /api/sales-property-images`: Done
- `PATCH /api/sales-deals/{lead}`: Done
- `POST /api/sales-activity`: Done
- `GET /api/admin-users`: Done
- `POST /api/admin-users`: Done
- `PATCH /api/admin-users/{user}`: Done

## Remaining Non-Blocking Cleanup
- Legacy duplicate files under `lib/app/*`: Pending removal (filesystem permission denied).
- Legacy duplicate sales presentation files under `lib/features/sales/presentation/*.dart`: Pending removal (filesystem permission denied).
