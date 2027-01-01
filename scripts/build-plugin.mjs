import { execFileSync } from "node:child_process";
import { copyFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { readJson } from "./figcraft.mjs";

const { main, version } = readJson("plugin/figcraft-plugin.json");
const target = "wasm32-unknown-unknown";
const options = { cwd: "plugin", encoding: "utf8" };
const metadata = JSON.parse(
  execFileSync("cargo", ["metadata", "--format-version", "1", "--locked"], options),
);
const crate = metadata.packages.find((pkg) => pkg.id === metadata.resolve.root);

if (crate.version !== version)
  throw new Error("Match the plugin manifest version to Cargo.toml and update Cargo.lock.");
if (main !== "nuxt_ui_brand.wasm")
  throw new Error("Expected nuxt_ui_brand.wasm as the plugin entry point.");

// Rust panic locations can embed the entire checkout or Cargo registry path.
const remaps = metadata.packages.map((pkg) => {
  const root = dirname(pkg.manifest_path);
  return "--remap-path-prefix=" + root + "=" + pkg.name;
});
const flags =
  process.env.CARGO_ENCODED_RUSTFLAGS?.split("\x1f") ??
  process.env.RUSTFLAGS?.split(/\s+/).filter(Boolean) ??
  [];
const env = { ...process.env, CARGO_ENCODED_RUSTFLAGS: [...flags, ...remaps].join("\x1f") };

execFileSync("cargo", ["build", "--locked", "--release", "--target", target], {
  ...options,
  env,
  stdio: "inherit",
});
copyFileSync(join(metadata.target_directory, target, "release", main), join("plugin", main));
