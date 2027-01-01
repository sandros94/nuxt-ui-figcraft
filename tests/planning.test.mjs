import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { readChanges, releaseAction } from "../scripts/planning.mjs";

describe("release planning", () => {
  it("separates scopes and skips maintenance commits", () => {
    const log = [
      "abcd",
      "feat(plugin): support palettes",
      "",
      "bcde",
      "fix(library): update slots",
      "",
      "cdef",
      "docs(library): guide",
      "",
      "defa",
      "fix(plugin)!: rename role",
      "",
      "",
    ].join("\0");
    assert.deepEqual(
      readChanges(log, "library").map((c) => c.description),
      ["update slots"],
    );
    assert.deepEqual(
      readChanges(log, "plugin").map((c) => c.isBreaking),
      [false, true],
    );
  });

  it("requires explicit first release and merged drafts for updates", () => {
    assert.equal(releaseAction({ initial: true }), "wait");
    assert.equal(releaseAction({ initial: true, requested: true }), "publish");
    assert.equal(releaseAction({ initial: false, tagged: true }), "plan");
    assert.equal(releaseAction({ initial: false, tagged: false, merged: true }), "publish");
    assert.equal(releaseAction({ initial: false, tagged: false }), "wait");
    assert.equal(releaseAction({ initial: false, tagged: true, requested: true }), "wait");
  });
});
