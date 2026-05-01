# Google Play Release Guide (Munsh2at Mobile)

## 0) Generate Native Android Project (Required)
From project root (`munsh2at-mobile`):

```bash
flutter create .
```

This creates:
- `android/`
- `ios/`
- platform build files needed for release.

## 1) Set Application Id and App Name
- File: `android/app/build.gradle.kts` (or `build.gradle`)
- Set unique `applicationId` (example: `com.munsh2at.mobile`)
- File: `android/app/src/main/AndroidManifest.xml`
- Set app label if needed.

## 2) Configure Signing
1. Create keystore:
```bash
keytool -genkey -v -keystore upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```
2. Put file under: `android/app/upload-keystore.jks`
3. Create `android/key.properties` from `release_templates/key.properties.example`
4. Add signing config from `release_templates/gradle-signing-snippet.gradle.kts`.

## 3) Build Config for Play
- Ensure modern SDK versions in app Gradle:
  - `minSdk` >= 23
  - `targetSdk` latest stable supported by Flutter/Android Gradle plugin
- Ensure release uses:
  - `isMinifyEnabled = true` (optional but recommended)
  - `isShrinkResources = true` (optional)

## 4) Permissions and Privacy
- Keep only required permissions in `AndroidManifest.xml`
- If using storage/media/camera/location, justify in Play Data Safety
- Publish a privacy policy URL.

## 5) Build Release Artifact
```bash
flutter pub get
flutter test
flutter build appbundle --release --dart-define=API_BASE_URL=https://YOUR_PROD_API
```
Output: `build/app/outputs/bundle/release/app-release.aab`

## 6) Play Console Submission
- Create app in Play Console
- Upload `app-release.aab` to Internal Testing first
- Fill:
  - App content
  - Data safety
  - Privacy policy
  - Store listing assets

## 7) Mandatory Pre-Prod Checks
- Login flows: client/sales/admin
- Properties list/details
- Lead submit
- Sales dashboard tabs
- Image upload flow
- Admin users create/update

## 8) Recommended Production Additions
- Crash reporting: Firebase Crashlytics or Sentry
- Analytics events for critical actions
- API timeout/retry strategy review
- Empty/error/offline UI polish

## 9) Versioning Discipline
For each release:
- increment Android `versionCode`
- update Flutter `version` in `pubspec.yaml`

## 10) Security
- Never commit real keystore/passwords
- Keep `key.properties` and `*.jks` out of git
- Use production API URL only in release build command.
