import type { CapacitorConfig } from "@capacitor/cli";

// Android + iOS apps for "دليل الطيبات". The web part is built by `bun run mobile:build`
// into mobile-web/ (fully bundled, works offline), then copied into the native projects by `cap sync`.
const config: CapacitorConfig = {
  appId: "app.tayebat.guide",
  appName: "دليل الطيبات",
  webDir: "mobile-web",
  backgroundColor: "#f8faf6",
  android: {
    allowMixedContent: false,
    webContentsDebuggingEnabled: false,
  },
  ios: {
    contentInset: "never",
    scrollEnabled: true,
    backgroundColor: "#f8faf6",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000,
      launchAutoHide: true,
      launchFadeOutDuration: 250,
      backgroundColor: "#0b6b51",
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
      splashFullScreen: false,
      splashImmersive: false,
    },
    SystemBars: {
      // Gives the page correct safe-area values on Android (edge-to-edge) as --safe-area-inset-* variables.
      insetsHandling: "css",
    },
  },
};

export default config;
