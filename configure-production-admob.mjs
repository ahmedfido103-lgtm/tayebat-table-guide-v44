// IDs are public identifiers; signing passwords must never be written by this script.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateAdmobIds } from "./release-policy.mjs";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const ids = Object.fromEntries(["android", "ios"].map((platform) => [platform,
  Object.fromEntries(["app", "banner", "interstitial"].map((kind) => [kind,
    process.env[`ADMOB_${platform.toUpperCase()}_${kind.toUpperCase()}_ID`],
  ])),
]));
const errors = validateAdmobIds(ids);
if (errors.length) {
  console.error(`No files changed:\n${errors.join("\n")}`);
  process.exitCode = 1;
} else {
  const paths = {
    units: resolve(root, "src/lib/native/admob-ids.ts"),
    strings: resolve(root, "android/app/src/main/res/values/strings.xml"),
    plist: resolve(root, "ios/App/App/Info.plist"),
  };
  const strings = readFileSync(paths.strings, "utf8").replace(/(<string name="admob_app_id">)[^<]+(<\/string>)/, `$1${ids.android.app}$2`);
  const plist = readFileSync(paths.plist, "utf8").replace(/(<key>GADApplicationIdentifier<\/key>\s*<string>)[^<]+(<\/string>)/, `$1${ids.ios.app}$2`);
  writeFileSync(paths.units, `// Production AdMob identifiers. Configure with bun run mobile:configure-ads.\nexport const USE_TEST_ADS = false;\nexport const ADMOB_UNITS = ${JSON.stringify({
    android: { banner: ids.android.banner, interstitial: ids.android.interstitial },
    ios: { banner: ids.ios.banner, interstitial: ids.ios.interstitial },
  }, null, 2).replace(/"(android|ios|banner|interstitial)":/g, "$1:")} as const;\n`);
  writeFileSync(paths.strings, strings);
  writeFileSync(paths.plist, plist);
  console.log("Production IDs configured for both platforms. Rebuild and sync before archiving.");
}