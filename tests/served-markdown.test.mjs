import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseComponentIndex } from "../scripts/served-markdown.mjs";

describe("parseComponentIndex", () => {
  const button = "- [Button](https://ui.nuxt.com/raw/docs/components/button.md)";

  it("uses component links and skips navigation links", () => {
    const markdown = [button, "- [Home](https://ui.nuxt.com)"].join("\n");

    const components = parseComponentIndex(markdown);

    assert.equal(components.size, 1);
    assert.equal(components.get("UButton"), "https://ui.nuxt.com/raw/docs/components/button.md");
  });

  it("rejects HTML and duplicate names before writing guidelines", () => {
    assert.throws(() => parseComponentIndex("<html>Unavailable</html>"), /No component links/);
    assert.throws(() => parseComponentIndex(button + "\n" + button), /Duplicate UButton/);
  });
});
