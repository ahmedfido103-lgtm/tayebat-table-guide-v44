const TEST_IDS = {
  android: {
    banner: "ca-app-pub-3940256099942544/9214589741",
    interstitial: "ca-app-pub-3940256099942544/1033173712",
  },
  ios: {
    banner: "ca-app-pub-3940256099942544/2435281174",
    interstitial: "ca-app-pub-3940256099942544/4411468910",
  },
} as const;

const PRODUCTION_IDS = {
  android: {
    banner: "ca-app-pub-4358085692054742/4688725946",
    interstitial: "ca-app-pub-4358085692054742/2363065065",
  },
  ios: {
    banner: "ca-app-pub-4358085692054742/7844677790",
    interstitial: "ca-app-pub-4358085692054742/5361984684",
  },
} as const;

// Test is the safe default.
// Production IDs are selected only when explicitly requested.
const adsMode = import.meta.env.VITE_TAYEBAT_ADS_MODE;

export const USE_TEST_ADS = adsMode !== "production";

export const ADMOB_UNITS = USE_TEST_ADS
  ? TEST_IDS
  : PRODUCTION_IDS;
