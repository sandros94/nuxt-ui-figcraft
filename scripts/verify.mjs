import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

import { strFromU8, unzipSync } from "fflate";

import { readJson, runFigCraft } from "./figcraft.mjs";
import { checksum, readPublication, resolveRelease } from "./release.mjs";

const product = process.argv[2];
const { archive, directory, version } = resolveRelease(product, {
  preview: process.argv[3] === "--preview",
  tag: process.env.RELEASE_TAG,
});
const path = join(directory, archive);
const bytes = readFileSync(path);

assert.equal(readFileSync(path + ".sha256", "utf8"), checksum(bytes) + "  " + archive + "\n");
const files = unzipSync(bytes);
const folder = mkdtempSync(join(tmpdir(), "figcraft-release-"));
try {
  assert.ok(files["README.md"]);
  if (product === "library") verifyLibrary(files, folder);
  else verifyPlugin(files, folder, version);
  console.log(`Verified ${archive} in a clean FigCraft session.`);
} finally {
  rmSync(folder, { recursive: true, force: true });
}

function verifyLibrary(files, folder) {
  assert.ok(!files["plugin/nuxt_ui_brand.wasm"]);
  const design = Buffer.from(files["design/nuxt-ui.figcraft"]);
  const kit = JSON.parse(strFromU8(files["metadata/kit.json"]));
  const publication = readPublication(design);
  assert.equal(publication.id, kit.libraryId);
  assert.equal(publication.version, kit.publication);

  const path = join(folder, "library.figcraft");
  const project = join(folder, "consumer.figcraft");
  writeFileSync(path, design);
  const [library, catalogue, button] = runFigCraft(
    [
      { command: "library.add", params: { path } },
      { command: "library.list", params: { documents: true } },
      { command: "library.place", params: { library: kit.libraryId, component: "UButton" } },
    ],
    { output: project },
  );

  const { components, icons } = readJson("metadata/exports.json");
  const exported = library.components.map((asset) => asset.name).sort();
  assert.deepEqual(exported, [...components, ...icons].map((asset) => asset.name).sort());
  const links = JSON.parse(strFromU8(files["figcraft.connect.json"])).links;
  assert.deepEqual(
    links.map((link) => link.component).sort(),
    components.map((asset) => asset.name).sort(),
  );

  const { documents } = catalogue.libraries.find((item) => item.id === kit.libraryId);
  assert.equal(documents.length, Object.keys(readJson("metadata/documents.json")).length);
  for (const doc of documents) {
    const bundled = strFromU8(files[`guidelines/${doc.name}.md`]);
    assert.equal(
      doc.markdown.replaceAll("\r\n", "\n").trim(),
      bundled.replaceAll("\r\n", "\n").trim(),
      `Republish ${doc.name} in FigCraft.`,
    );
  }

  const [vue] = runFigCraft(
    [{ command: "inspect.code", params: { id: button.id, language: "vue" } }],
    { input: project },
  );
  assert.equal(vue.connected, true);
  assert.match(vue.code, /<UButton\b/);
}

function verifyPlugin(files, folder, version) {
  assert.ok(!files["design/nuxt-ui.figcraft"]);
  assert.ok(files["LICENSE"] && files["THIRD-PARTY-NOTICES.txt"]);
  const wasm = Buffer.from(files["plugin/nuxt_ui_brand.wasm"]).toString("latin1");
  if (/[a-z]:[\\/][a-z0-9._ -]+[\\/]|\/(?:home|Users|mnt|tmp|root)\//i.test(wasm))
    throw new Error("Remove local build paths from the plugin.");
  const plugin = join(folder, "plugin");
  mkdirSync(plugin);
  for (const file of ["plugin/figcraft-plugin.json", "plugin/nuxt_ui_brand.wasm"]) {
    writeFileSync(join(plugin, basename(file)), files[file]);
  }

  const { id } = readJson(join(plugin, "figcraft-plugin.json"));
  const [installed, , , , variables] = runFigCraft(
    [
      { command: "plugin.import", params: { path: plugin } },
      { command: "plugin.run", params: { id, command: "brand" } },
      { command: "plugin.event", params: { id, control: "accent", value: "#005566" } },
      { command: "plugin.event", params: { id, control: "apply" } },
      { command: "variable.list" },
    ],
    {},
  );

  assert.equal(installed.version, version);
  assert.ok(installed.loaded);
  assert.equal(
    variables.variables.filter((item) => item.name.startsWith("Brand/custom-primary/")).length,
    11,
  );
}
