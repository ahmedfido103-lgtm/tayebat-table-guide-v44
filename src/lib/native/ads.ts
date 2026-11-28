// Google AdMob in the phone apps only: privacy consent first, then a small banner at the top
// and occasional full-screen ads between recipes. Nothing here runs on the website.
import { ADMOB_UNITS, USE_TEST_ADS } from "./admob-ids";
import { shouldShowInterstitial, type InterstitialState } from "./interstitial-policy";
import { isNativeApp, nativePlatform } from "./platform";

type AdMobModule = typeof import("@capacitor-community/admob");

let admob: AdMobModule | null = null;
let started = false;
let adsReady = false;
let interstitialReady = false;
let privacyOptionsRequired = false;
const privacyListeners = new Set<(required: boolean) => void>();

const interstitialState: InterstitialState = { launchedAt: Date.now(), lastShownAt: null, opensSinceLast: 0 };

function units() {
  return nativePlatform() === "ios" ? ADMOB_UNITS.ios : ADMOB_UNITS.android;
}

function setBannerHeight(height: number) {
  document.documentElement.style.setProperty("--ad-banner-height", `${Math.max(0, Math.round(height))}px`);
}

function setPrivacyRequired(required: boolean) {
  privacyOptionsRequired = required;
  privacyListeners.forEach((fn) => fn(required));
}

async function prepareInterstitial() {
  if (!admob || !adsReady) return;
  try {
    await admob.AdMob.prepareInterstitial({ adId: units().interstitial, isTesting: USE_TEST_ADS });
    interstitialReady = true;
  } catch {
    interstitialReady = false;
  }
}

export async function startAds(): Promise<void> {
  if (!isNativeApp() || started) return;
  started = true;
  try {
    admob = await import("@capacitor-community/admob");
    const {
      AdMob,
      AdmobConsentStatus,
      BannerAdPluginEvents,
      BannerAdPosition,
      BannerAdSize,
      InterstitialAdPluginEvents,
      MaxAdContentRating,
    } = admob;

    // 1) Google privacy consent (UMP): shown where the law requires it (EU/UK etc.).
    let consent = await AdMob.requestConsentInfo();
    if (consent.isConsentFormAvailable && consent.status === AdmobConsentStatus.REQUIRED) {
      consent = await AdMob.showConsentForm();
    }
    setPrivacyRequired(String(consent.privacyOptionsRequirementStatus) === "REQUIRED");
    if (!consent.canRequestAds) return;

    // 2) iOS App Tracking Transparency prompt (skipped automatically if already answered).
    if (nativePlatform() === "ios") {
      const tracking = await AdMob.trackingAuthorizationStatus();
      if (tracking.status === "notDetermined") await AdMob.requestTrackingAuthorization();
    }

    // 3) Family-safe ads only.
    await AdMob.initialize({ maxAdContentRating: MaxAdContentRating.General, initializeForTesting: USE_TEST_ADS });
    adsReady = true;

    await AdMob.addListener(BannerAdPluginEvents.SizeChanged, (size) => setBannerHeight(size.height));
    await AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => setBannerHeight(0));
    await AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => {
      interstitialReady = false;
      void prepareInterstitial();
    });
    await AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, () => {
      interstitialReady = false;
      void prepareInterstitial();
    });

    await AdMob.showBanner({
      adId: units().banner,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.TOP_CENTER,
      margin: 0,
      isTesting: USE_TEST_ADS,
    });
    void prepareInterstitial();
  } catch (error) {
    console.warn("Ads unavailable", error);
    setBannerHeight(0);
  }
}

/** Call when the user closes a recipe (a natural break); shows a full-screen ad only when the policy allows it. */
export function onRecipeViewFinished(): void {
  if (!isNativeApp() || !admob || !adsReady) return;
  interstitialState.opensSinceLast += 1;
  const now = Date.now();
  if (!interstitialReady || !shouldShowInterstitial(interstitialState, now)) return;
  interstitialState.lastShownAt = now;
  interstitialState.opensSinceLast = 0;
  interstitialReady = false;
  admob.AdMob.showInterstitial().catch(() => void prepareInterstitial());
}

/** Lets the user review or change their ad privacy choices (required by Google where applicable). */
export async function openAdPrivacyOptions(): Promise<void> {
  if (!isNativeApp()) return;
  const mod = admob ?? (await import("@capacitor-community/admob"));
  await mod.AdMob.showPrivacyOptionsForm();
}

export function subscribePrivacyOptions(fn: (required: boolean) => void): () => void {
  privacyListeners.add(fn);
  fn(privacyOptionsRequired);
  return () => privacyListeners.delete(fn);
}
