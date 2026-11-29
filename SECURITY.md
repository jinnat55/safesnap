# Security and privacy notes

## What SafeSnap stores
Nothing. Photos are read in the browser tab, resized in memory and discarded. There is no account, database, analytics or cookie.

## When a photo leaves the device
Only after you press the per-photo consent button for the cloud check. The on-device check never calls the cloud, and there is no silent fallback (`src/scanner`, `src/describe`). The result screen always shows which engine ran.

## Firebase configuration
- The Firebase web config values and the reCAPTCHA **site** key in `.env.production` are public identifiers, not secrets. Every Firebase web app ships them to the browser. They are restricted to this app's domain in Google Cloud, and App Check blocks requests from other origins.
- No secret keys, service accounts or tokens are in this repository. The reCAPTCHA secret key lives only in the Firebase console.
- Firebase AI Logic requests are protected by **App Check** (reCAPTCHA Enterprise).

## Hosting headers
`firebase.json` sets `nosniff`, `Referrer-Policy: strict-origin` (only the site origin is sent, which the Firebase API key referrer restriction needs), a restrictive `Permissions-Policy` and `X-Frame-Options: DENY`.

## Dependencies
CI runs type checks, 19 unit tests and a production build on every push. `npm audit` reports advisories in `@grpc/grpc-js`, reached only through the Firestore package that the `firebase` bundle pulls in. SafeSnap does not import Firestore, so that code is not in the shipped app.

## Reporting a problem
Open a GitHub issue at https://github.com/jinnat55/safesnap/issues.
