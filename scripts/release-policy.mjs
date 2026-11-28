export const GOOGLE_TEST_PUBLISHER = "3940256099942544";

export function validateAdmobIds(ids) {
  const errors = [];
  const publishers = new Set();

  for (const platform of Object.keys(ids)) {
    for (const kind of ["app", "banner", "interstitial"]) {
      const value = ids[platform]?.[kind];
      const separator = kind === "app" ? "~" : "/";
      const pattern = new RegExp(`^ca-app-pub-(\\d{16})\\${separator}\\d{10}$`);
      const match = typeof value === "string" ? value.match(pattern) : null;

      if (!match) {
        errors.push(`${platform} ${kind}: missing or malformed AdMob ID`);
      } else if (match[1] === GOOGLE_TEST_PUBLISHER) {
        errors.push(`${platform} ${kind}: Google's test ID is not a production ID`);
      } else {
        publishers.add(match[1]);
      }
    }
  }

  if (publishers.size > 1) {
    errors.push("All AdMob IDs must use the same publisher account");
  }

  return errors;
}

export function signingErrors(env, exists) {
  const names = [
    "ANDROID_KEYSTORE_PATH",
    "ANDROID_KEYSTORE_PASSWORD",
    "ANDROID_KEY_ALIAS",
    "ANDROID_KEY_PASSWORD"
  ];

  const errors = names
    .filter((name) => !env[name])
    .map((name) => `${name} is missing`);

  if (
    env["ANDROID_KEYSTORE_PATH"] &&
    !exists(env["ANDROID_KEYSTORE_PATH"])
  ) {
    errors.push("Android upload keystore file does not exist");
  }

  return errors;
}
