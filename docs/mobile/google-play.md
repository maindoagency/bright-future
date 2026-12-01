# BrightFuture — Google Play submission

This Expo app is packaged as `com.brightfuture.app`.

## What you need (outside this repo)

1. A [Google Play Console](https://play.google.com/console) developer account.
2. An Expo account with EAS enabled (`npx eas-cli login`).
3. A Play Console app created with package name `com.brightfuture.app`.
4. Store listing assets: icon, feature graphic, screenshots, short/full description, privacy policy URL.
5. A Google Cloud **service account** with Play Console API access, JSON key saved locally (never commit it).

## Build and submit

```bash
cd mobile
npx eas-cli login
npx eas-cli build:configure   # links a real EAS projectId into app.json
npx eas-cli build --platform android --profile production
npx eas-cli submit --platform android --profile production --latest \
  --key path/to/play-service-account.json
```

The production profile builds an **AAB** and submits as a **draft** on the **internal** testing track so you can review before promoting to production.

## Notes

- Real Google Sign-In on Android needs `GOOGLE_OAUTH_ANDROID_CLIENT_ID` on the API and matching OAuth clients in Google Cloud.
- Do not commit keystores or Play service-account JSON files.
