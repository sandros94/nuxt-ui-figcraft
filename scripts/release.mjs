import { createHash } from "node:crypto";

import { unzipSync } from "fflate";

import { readJson } from "./figcraft.mjs";

const names = new Map([
  ["library", "nuxt-ui-figcraft"],
  ["plugin", "nuxt-ui-brand"],
]);

export function resolveRelease(product, { version, tag, preview = false } = {}) {
  const name = names.get(product);
  if (!name) throw new RangeError("Choose library or plugin.");

  const metadata = product === "library" ? "metadata/kit.json" : "plugin/figcraft-plugin.json";
  const current = version ?? readJson(metadata).version;
  if (typeof current !== "string" || !/^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/.test(current)) {
    throw new TypeError(`Use a stable version (X.Y.Z) in ${metadata}.`);
  }

  const expected = `${product}-v${current}`;
  if (tag !== undefined && tag !== expected)
    throw new Error(`Expected ${expected}. Check the tag and ${metadata}.`);

  return {
    version: current,
    tag: expected,
    archive: `${name}-v${current}.zip`,
    directory: `dist/${product}` + (preview ? "/preview" : ""),
  };
}

export function readPublication(design) {
  if (design.subarray(0, 80).toString().startsWith("version https://git-lfs.github.com/spec/")) {
    throw new Error("The design is a pointer. Run git lfs pull to download the library.");
  }

  const filename = "library/manifest.json";
  const members = unzipSync(design, { filter: (entry) => entry.name === filename });
  if (!members[filename])
    throw new Error("Publish the library in FigCraft and save it before packaging.");
  return JSON.parse(new TextDecoder().decode(members[filename]));
}

export function checksum(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}
