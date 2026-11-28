import { describe, expect, it } from "vitest";
import { shouldShowInterstitial } from "@/lib/native/interstitial-policy";

const launchedAt = 1_000_000;
const minutes = (n: number) => n * 60_000;

describe("full-screen ads in the phone apps", () => {
  it("never shows one during the first minute after launch", () => {
    expect(shouldShowInterstitial({ launchedAt, lastShownAt: null, opensSinceLast: 5 }, launchedAt + 30_000)).toBe(false);
  });

  it("waits for the 3rd recipe view", () => {
    const now = launchedAt + minutes(5);
    expect(shouldShowInterstitial({ launchedAt, lastShownAt: null, opensSinceLast: 2 }, now)).toBe(false);
    expect(shouldShowInterstitial({ launchedAt, lastShownAt: null, opensSinceLast: 3 }, now)).toBe(true);
  });

  it("keeps at least 3 minutes between two full-screen ads", () => {
    const lastShownAt = launchedAt + minutes(5);
    const state = { launchedAt, lastShownAt, opensSinceLast: 3 };
    expect(shouldShowInterstitial(state, lastShownAt + minutes(2))).toBe(false);
    expect(shouldShowInterstitial(state, lastShownAt + minutes(3))).toBe(true);
  });
});
