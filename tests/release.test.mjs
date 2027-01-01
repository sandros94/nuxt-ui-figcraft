import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { resolveRelease, readPublication } from "../scripts/release.mjs";

describe("resolveRelease", () => {
  it("keeps local publication previews separate from release downloads", () => {
    assert.equal(resolveRelease("library", { preview: true }).directory, "dist/library/preview");
    assert.equal(resolveRelease("library").directory, "dist/library");
  });

  it("uses the selected product's version and namespace", () => {
    const library = resolveRelease("library", { version: "0.3.2", tag: "library-v0.3.2" });
    const plugin = resolveRelease("plugin", { version: "1.2.0", tag: "plugin-v1.2.0" });

    assert.equal(library.archive, "nuxt-ui-figcraft-v0.3.2.zip");
    assert.equal(plugin.archive, "nuxt-ui-brand-v1.2.0.zip");
  });

  it("rejects cross-product tags and version drift", () => {
    const version = "0.1.0";

    assert.doesNotThrow(() => resolveRelease("library", { version }));
    for (const tag of ["plugin-v0.1.0", "library-v0.1.1", "library-v0.1.0-rc.1", ""]) {
      assert.throws(() => resolveRelease("library", { version, tag }), /Expected library-v0.1.0/);
    }
    assert.throws(() => resolveRelease("plugin", { version: "01.0.0" }), /stable version/);
    assert.throws(() => resolveRelease("other", { version }), /library or plugin/);
  });
});

describe("readPublication", () => {
  it("identifies an unhydrated Git LFS checkout before opening FigCraft", () => {
    const pointer = Buffer.from("version https://git-lfs.github.com/spec/v1\n");

    assert.throws(() => readPublication(pointer), /git lfs pull/);
  });
});
