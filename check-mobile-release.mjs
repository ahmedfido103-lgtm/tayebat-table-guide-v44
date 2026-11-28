import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { signingErrors, validateAdmobIds } from "./release-policy.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

const read = (path) =>
  readFileSync(resolve(root, path), "utf8");

const units = read("src/lib/native/admob-ids.ts");
const target = process.argv[2];

// Read only the production IDs, not the test IDs.
const productionMatch = units.match(
  /const PRODUCTION_IDS\s*=\s*\{([\s\S]*?)\n\};/
);

const errors = [];

if (!productionMatch) {
  errors.push("PRODUCTION_IDS block was not found");
}

const productionUnits = productionMatch?.[1] ?? "";

const platformIds = (platform) => {
  const block =
    productionUnits.match(
      new RegExp(`${platform}:\\s*\\{([^}]+)\\}`)
    )?.[1] ?? "";

  return {
    app:
      platform === "android"
        ? read("android/app/src/main/res/values/strings.xml")
            .match(/name="admob_app_id">([^<]+)</)?.[1]
        : read("ios/App/App/Info.plist")
            .match(
              /<key>GADApplicationIdentifier<\/key>\s*<string>([^<]+)<\/string>/
            )?.[1],

    banner: block.match(/banner:\s*"([^"]+)"/)?.[1],

    interstitial: block.match(/interstitial:\s*"([^"]+)"/)?.[1],
  };
};

const platforms =
  target === "android" || target === "ios"
    ? [target]
    : ["android", "ios"];

const ids = Object.fromEntries(
  platforms.map((platform) => [
    platform,
    platformIds(platform),
  ])
);

errors.push(...validateAdmobIds(ids));

// Verify that production mode is explicitly selected for release builds.
if (!/adsMode\s*!==\s*"production"/.test(units)) {
  errors.push("Production/test ads mode configuration is incorrect");
}

if (!/VITE_TAYEBAT_ADS_MODE/.test(units)) {
  errors.push("VITE_TAYEBAT_ADS_MODE configuration is missing");
}

if (target === "android") {
  errors.push(...signingErrors(process.env, existsSync));
}

if (target === "ios" && !process.env["IOS_DEVELOPMENT_TEAM"]) {
  errors.push("IOS_DEVELOPMENT_TEAM is missing");
}

if (errors.length) {
  console.error(
    `Production release blocked:\n${errors
      .map((error) => `- ${error}`)
      .join("\n")}`
  );

  process.exitCode = 1;
} else {
  console.log(
    "Production AdMob IDs and release configuration passed."
  );

  console.log(
    "Account ownership, AdMob approval, consent configuration, signing and live ad delivery still require verification."
  );
}
