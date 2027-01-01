import { mkdtempSync, rmSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { readJson, runFigCraft } from "./figcraft.mjs";
import { readPublication, resolveRelease } from "./release.mjs";

function updateJson(path, fields) {
  writeFileSync(path, JSON.stringify({ ...readJson(path), ...fields }, null, 2) + "\n");
}

function replaceOnce(path, search, replacement) {
  const text = readFileSync(path, "utf8");
  if (text.split(search).length !== 2) throw new Error("Expected one matching version in " + path);
  writeFileSync(path, text.replace(search, replacement));
}

export function publishSnapshot(version) {
  const input = "design/nuxt-ui.figcraft";
  const kit = readJson("metadata/kit.json");
  const folder = mkdtempSync(join(tmpdir(), "nuxt-publication-"));
  try {
    const output = join(folder, "preview.figcraft");
    runFigCraft(
      [
        {
          command: "library.publish",
          params: { description: "Nuxt UI v4 for FigCraft " + version },
        },
      ],
      { input, output },
    );
    const next = readFileSync(output);
    const publication = readPublication(next);
    if (publication.id !== kit.libraryId || publication.version !== kit.publication + 1)
      throw new Error("Check the library identity and publication before releasing.");
    return { design: next, kit: { ...kit, version, publication: publication.version } };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

function preparePlugin(version, previous) {
  updateJson("plugin/figcraft-plugin.json", { version });
  const prefix = 'name = "nuxt-ui-brand"\nversion = "';
  for (const path of ["plugin/Cargo.toml", "plugin/Cargo.lock"])
    replaceOnce(path, prefix + previous + '"', prefix + version + '"');
}

export function prepareDraft(product, { version }) {
  const current = resolveRelease(product);
  const next = resolveRelease(product, { version });
  if (product === "library") {
    const { design, kit } = publishSnapshot(version);
    writeFileSync("design/nuxt-ui.figcraft", design);
    updateJson("metadata/kit.json", kit);
  } else preparePlugin(version, current.version);
  const readme = readFileSync("README.md", "utf8");
  if (!readme.includes(current.tag) || !readme.includes(current.archive))
    throw new Error("Check the current download link in README.md.");
  writeFileSync(
    "README.md",
    readme.replaceAll(current.tag, next.tag).replaceAll(current.archive, next.archive),
  );
}
