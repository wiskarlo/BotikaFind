// Put your keys in .env (see .env.example). EXPO_PUBLIC_* values are bundled into the app.
const KEY = process.env.GOOGLE_MAPS_API_KEY || "";
module.exports = {
  expo: {
    name: "BotikaFind",
    slug: "botikafind",
    version: "0.2.0",
    orientation: "portrait",
    userInterfaceStyle: "light",
    android: {
      package: "ph.botikafind.app",
      permissions: ["CAMERA", "ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION"],
      config: { googleMaps: { apiKey: KEY } },
    },
    ios: {
      bundleIdentifier: "ph.botikafind.app",
      config: { googleMapsApiKey: KEY },
    },
    plugins: [
      [
        "expo-camera",
        {
          cameraPermission:
            "BotikaFind needs the camera to scan your prescription.",
        },
      ],
      [
        "expo-image-picker",
        {
          photosPermission:
            "BotikaFind needs your photos to upload a prescription.",
        },
      ],
      [
        "expo-location",
        {
          locationWhenInUsePermission:
            "BotikaFind uses your location to show nearby botikas.",
        },
      ],
    ],
  },
};
