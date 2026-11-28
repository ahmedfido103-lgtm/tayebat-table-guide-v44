import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const run = (command, args) => {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exit(result.status ?? 1);
};
run(process.execPath, ["scripts/check-mobile-release.mjs", "ios"]);
if (process.platform !== "darwin") {
  console.error("An iOS archive requires macOS with Xcode and the iOS SDK.");
  process.exit(1);
}
run(process.execPath, ["scripts/build-mobile.mjs"]);
run("bunx", ["cap", "sync", "ios"]);
run("xcodebuild", ["-project", "ios/App/App.xcodeproj", "-scheme", "App", "-configuration", "Release", "-destination", "generic/platform=iOS", "-archivePath", "/tmp/tayebat-release/App.xcarchive", `DEVELOPMENT_TEAM=${process.env["IOS_DEVELOPMENT_TEAM"]}`, "archive"]);
run("xcodebuild", ["-exportArchive", "-archivePath", "/tmp/tayebat-release/App.xcarchive", "-exportOptionsPlist", "ios/ExportOptions.plist", "-exportPath", "/tmp/tayebat-release/export"]);
console.log("Archive and local IPA export completed in /tmp/tayebat-release. Nothing was uploaded.");