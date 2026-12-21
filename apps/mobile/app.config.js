const mapsKeys = {
  androidGoogleMapsApiKey: process.env.GOOGLE_MAPS_ANDROID_API_KEY,
  iosGoogleMapsApiKey: process.env.GOOGLE_MAPS_IOS_API_KEY,
};
const hasMapsKey = Object.values(mapsKeys).some(Boolean);

module.exports = {
  expo: {
    name: "Milo",
    slug: "milo-travel",
    scheme: "milo",
    version: "0.1.0",
    orientation: "portrait",
    userInterfaceStyle: "light",
    icon: "./assets/icon.png",
    plugins: [
      "expo-router",
      "expo-video",
      [
        "expo-splash-screen",
        {
          image: "./assets/splash.png",
          imageWidth: 180,
          resizeMode: "contain",
          backgroundColor: "#F8F5EF",
        },
      ],
      ...(hasMapsKey ? [["react-native-maps", mapsKeys]] : []),
    ],
    experiments: { typedRoutes: true },
    ios: {
      supportsTablet: false,
      bundleIdentifier: "com.travelnotalone.app",
    },
    android: {
      package: "com.travelnotalone.app",
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#344E41",
      },
    },
    extra: { googleMapsConfigured: hasMapsKey },
  },
};
