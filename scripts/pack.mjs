import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { strToU8, zipSync } from "fflate";

import { readJson } from "./figcraft.mjs";
import { publishSnapshot } from "./prepare-draft.mjs";
import { checksum, readPublication, resolveRelease } from "./release.mjs";

const product = process.argv[2];
const { archive, directory, version } = resolveRelease(product, {
  preview: process.argv[3] === "--preview",
  tag: process.env.RELEASE_TAG,
});

const files = new Map([
  ["README.md", readFileSync(product === "library" ? "docs/library.md" : "docs/brand.md")],
]);

if (product === "library") {
  const preview = process.argv[3] === "--preview" ? publishSnapshot(version) : undefined;
  const design = preview?.design ?? readFileSync("design/nuxt-ui.figcraft");
  const publication = readPublication(design);
  if (!publication.description.split(/\s+/).includes(version)) {
    throw new Error(`Include ${version} in the FigCraft publication description before packaging.`);
  }

  files.set("design/nuxt-ui.figcraft", design);
  for (const file of [
    "ATTRIBUTION.md",
    "LICENSE-DESIGN.md",
    "metadata/kit.json",
    "figcraft.connect.json",
  ]) {
    files.set(file, readFileSync(file));
  }
  if (preview) files.set("metadata/kit.json", strToU8(JSON.stringify(preview.kit, null, 2) + "\n"));
  for (const file of Object.keys(readJson("metadata/documents.json"))) {
    files.set("guidelines/" + file, readFileSync(join("guidelines", file)));
  }
} else {
  await import("./build-plugin.mjs");
  const { readNotices } = await import("./notices.mjs");

  for (const file of [
    "LICENSE",
    "plugin/figcraft-plugin.json",
    "plugin/nuxt_ui_brand.wasm",
    "scripts/figcraft.mjs",
    "scripts/brand.mjs",
    "brand.example.json",
  ]) {
    files.set(file, readFileSync(file));
  }
  files.set("THIRD-PARTY-NOTICES.txt", strToU8(readNotices()));
}

// The design is already a ZIP. Store it without a second compression pass.
const entries = [...files].map(([name, data]) => [
  name,
  [data, { level: name.endsWith(".figcraft") ? 0 : 6, mtime: new Date(2020, 0, 1) }],
]);
const bytes = zipSync(Object.fromEntries(entries));

mkdirSync(directory, { recursive: true });
writeFileSync(join(directory, archive), bytes);
writeFileSync(join(directory, archive + ".sha256"), checksum(bytes) + "  " + archive + "\n");
console.log(`Prepared ${directory}/${archive}`);
