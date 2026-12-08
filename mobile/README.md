# BotikaFind Mobile (React Native + Expo)
1. npm install
2. npx expo install --fix      (aligns package versions with your Expo SDK)
3. npx expo start              (scan the QR code with Expo Go on your phone)
Installable Android APK: npm i -g eas-cli && eas login && eas build -p android --profile preview
Screens: src/screens/{Login,Home,Search,Scan,Map,Profile}Screen.js. Navigation in App.js. Mock data in src/data.js.
Scan Rx already opens the real camera/gallery; OCR results are still mock (see TODO).
