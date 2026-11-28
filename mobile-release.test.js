import { describe, expect, it } from "vitest";
import { signingErrors, validateAdmobIds } from "../../scripts/release-policy.mjs";

const ids = {
  android: { app: "ca-app-pub-1234567890123456~1234567890", banner: "ca-app-pub-1234567890123456/1234567891", interstitial: "ca-app-pub-1234567890123456/1234567892" },
  ios: { app: "ca-app-pub-1234567890123456~1234567893", banner: "ca-app-pub-1234567890123456/1234567894", interstitial: "ca-app-pub-1234567890123456/1234567895" },
};

describe("production mobile release safeguards", () => {
  it("rejects Google's test publisher on every app and ad unit", () => {
    for (const platform of ["android", "ios"]) {
      for (const kind of ["app", "banner", "interstitial"]) {
        const changed = structuredClone(ids);
        changed[platform][kind] = changed[platform][kind].replace("1234567890123456", "3940256099942544");
        expect(validateAdmobIds(changed)).toContain(`${platform} ${kind}: Google's test ID is not a production ID`);
      }
    }
  });
  it("requires app IDs with a tilde and ad units with a slash", () => {
    const changed = structuredClone(ids);
    changed.android.app = changed.android.banner;
    expect(validateAdmobIds(changed)).toContain("android app: missing or malformed AdMob ID");
    expect(validateAdmobIds(ids)).toEqual([]);
  });
  it("requires all four signing credentials and an existing upload keystore", () => {
    expect(signingErrors({}, () => false)).toHaveLength(4);
    const credentials = { ANDROID_KEYSTORE_PATH: "/tmp/upload.jks", ANDROID_KEYSTORE_PASSWORD: "test-only", ANDROID_KEY_ALIAS: "upload", ANDROID_KEY_PASSWORD: "test-only" };
    expect(signingErrors(credentials, () => false)).toEqual(["Android upload keystore file does not exist"]);
    expect(signingErrors(credentials, () => true)).toEqual([]);
  });
});