# BotikaFind Mobile (React Native + Expo)
1. npm install && npx expo install --fix
2. cp .env.example .env  and fill in the 3 keys (see below)
3. npx expo start -c   (Expo Go on Android works; for iOS Google Maps or a shareable APK use a dev build: eas build --profile preview)

## Database (Supabase)
Run supabase/schema.sql in the Supabase SQL Editor. It creates the tables, indexes, read-only policies, the
`search_medicines(q)` and `nearby_pharmacies(lat,lng,radius_m)` functions, and sample rows.
Without keys in .env the app still runs on demo data (src/data.js). All data access lives in src/api.js.

## Google Maps
Enable "Maps SDK for Android" and "Maps SDK for iOS" in Google Cloud, create an API key, put it in GOOGLE_MAPS_API_KEY.
Restart with `npx expo start -c` so app.config.js picks it up.

## Camera
Scan uses expo-camera (live view, flash, capture) and expo-image-picker (gallery). Permissions are set in app.config.js.
Screens: src/screens/{Login,Home,Search,Scan,Map,Profile}Screen.js. Shared header/tab bar: src/ui.js.
