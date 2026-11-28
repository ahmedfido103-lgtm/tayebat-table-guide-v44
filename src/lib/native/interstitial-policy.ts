// When a full-screen ad may appear in the phone apps. Pure logic so it can be tested.
// Ads never appear on app launch; they appear only between recipe views, and rarely.
export const INTERSTITIAL_POLICY = {
  /** No full-screen ad during the first minute after the app opens. */
  graceAfterLaunchMs: 60_000,
  /** At least 3 minutes between two full-screen ads. */
  minGapMs: 3 * 60_000,
  /** Only on every 3rd recipe the user opens. */
  everyNthOpen: 3,
} as const;

export type InterstitialState = {
  launchedAt: number;
  lastShownAt: number | null;
  /** Recipe opens since the last full-screen ad, including the current one. */
  opensSinceLast: number;
};

export function shouldShowInterstitial(state: InterstitialState, now: number): boolean {
  if (now - state.launchedAt < INTERSTITIAL_POLICY.graceAfterLaunchMs) return false;
  if (state.opensSinceLast < INTERSTITIAL_POLICY.everyNthOpen) return false;
  if (state.lastShownAt !== null && now - state.lastShownAt < INTERSTITIAL_POLICY.minGapMs) return false;
  return true;
}
