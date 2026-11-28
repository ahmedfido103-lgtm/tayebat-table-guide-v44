// Phone-app setup (Android/iOS via Capacitor). Called once from the root layout after hydration.
// On the website every function here returns immediately.
import { startAds } from "./ads";
import { isNativeApp } from "./platform";

let initialized = false;

function closeOpenSheet(): boolean {
  const open = document.querySelector('[role="dialog"][data-state="open"]');
  if (!open) return false;
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  return true;
}

export async function initNativeApp(): Promise<void> {
  if (initialized || typeof window === "undefined" || !isNativeApp()) return;
  initialized = true;
  document.documentElement.classList.add("native-app");

  const [{ App }, { SplashScreen }, { StatusBar, Style }] = await Promise.all([
    import("@capacitor/app"),
    import("@capacitor/splash-screen"),
    import("@capacitor/status-bar"),
  ]);

  // Dark status-bar text on the app's light background.
  StatusBar.setStyle({ style: Style.Light }).catch(() => undefined);

  // Android back button: close an open food/recipe sheet first, then go back, then leave the app.
  await App.addListener("backButton", ({ canGoBack }) => {
    if (closeOpenSheet()) return;
    if (canGoBack && window.location.pathname !== "/") window.history.back();
    else void App.exitApp();
  });

  await SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => undefined);

  // Ads start after the app is visible, never before the first screen.
  window.setTimeout(() => void startAds(), 800);
}
