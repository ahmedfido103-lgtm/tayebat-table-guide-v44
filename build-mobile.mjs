#!/usr/bin/env node

// Builds the native Android/iOS web bundle.
// Test ads are the safe default. Production ads require an explicit flag.

import { execSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

const root = process.cwd();
const outDir = join(root, "mobile-web");
const distDir = join(root, "dist");

const cacheDir = join(
  root,
  "node_modules",
  ".cache",
  "tayebat-offline-photos"
);

const assetOrigin =
  process.env.TAYEBAT_ASSET_ORIGIN ||
  "https://tayebat-table-guide.lovable.app";

// Usage:
// node scripts/build-mobile.mjs --ads-mode=test
// node scripts/build-mobile.mjs --ads-mode=production

const modeArg = process.argv.find((arg) =>
  arg.startsWith("--ads-mode=")
);

const adsMode = modeArg
  ? modeArg.split("=")[1]
  : "test";

if (!["test", "production"].includes(adsMode)) {
  throw new Error(
    'Invalid ads mode. Use "--ads-mode=test" or "--ads-mode=production".'
  );
}

console.log(`AdMob build mode: ${adsMode}`);

console.log("1/3 Building the mobile app pages...");

rmSync(distDir, { recursive: true, force: true });

execSync("npx vite build --config vite.config.mobile.ts", {
  stdio: "inherit",
  env: {
    ...process.env,
    VITE_TAYEBAT_ADS_MODE: adsMode,
  },
});

const clientDir = join(distDir, "client");
const indexFile = join(clientDir, "index.html");

if (!existsSync(indexFile)) {
  throw new Error(
    "Mobile build did not produce dist/client/index.html"
  );
}

rmSync(outDir, { recursive: true, force: true });
cpSync(clientDir, outDir, { recursive: true });

for (const webOnly of ["ads.txt", "app-ads.txt", "robots.txt"]) {
  rmSync(join(outDir, webOnly), { force: true });
}

console.log("2/3 Bundling food and recipe photos for offline use...");

function assetPointers(dir) {
  if (!existsSync(dir)) return [];

  return readdirSync(dir).flatMap((name) => {
    const filePath = join(dir, name);

    if (statSync(filePath).isDirectory()) {
      return assetPointers(filePath);
    }

    return name.endsWith(".asset.json") ? [filePath] : [];
  });
}

const pointers = assetPointers(join(root, "src", "assets"));

let downloaded = 0;
let cached = 0;

const failed = [];

for (const file of pointers) {
  const { url } = JSON.parse(readFileSync(file, "utf8"));

  if (typeof url !== "string" || !url.startsWith("/")) {
    continue;
  }

  const target = join(outDir, url);
  const cacheFile = join(cacheDir, url);

  mkdirSync(dirname(target), { recursive: true });

  if (existsSync(cacheFile)) {
    cpSync(cacheFile, target);
    cached++;
    continue;
  }

  try {
    const response = await fetch(assetOrigin + url);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const bytes = Buffer.from(await response.arrayBuffer());

    writeFileSync(target, bytes);

    mkdirSync(dirname(cacheFile), { recursive: true });
    writeFileSync(cacheFile, bytes);

    downloaded++;
  } catch (error) {
    failed.push(`${url} (${error.message})`);
  }
}

if (failed.length > 0) {
  throw new Error(
    `Could not download ${failed.length} photo(s) from ${assetOrigin}:\n` +
      failed.join("\n")
  );
}

console.log(
  `${pointers.length} photos bundled ` +
    `(${downloaded} downloaded, ${cached} from cache).`
);

console.log("3/3 Checking the mobile bundle...");

const html = readFileSync(join(outDir, "index.html"), "utf8");

const remote = [
  ...html.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g),
].map((match) => match[1]);

if (remote.length > 0) {
  throw new Error(
    "index.html still loads files from the internet:\n" +
      remote.join("\n")
  );
}

console.log(`Done: ${outDir}`);
console.log(`AdMob mode used: ${adsMode}`);
