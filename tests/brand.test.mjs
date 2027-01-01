import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";

import { readJson, runFigCraft } from "../scripts/figcraft.mjs";

const { id } = readJson("plugin/figcraft-plugin.json");
const { libraryId: library, publication } = readJson("metadata/kit.json");
const openPanel = [
  { command: "plugin.import", params: { path: resolve("plugin") } },
  { command: "plugin.run", params: { id, command: "brand" } },
];
const apply = [
  { command: "plugin.event", params: { id, control: "accent", value: "#cb2277" } },
  { command: "plugin.event", params: { id, control: "apply" } },
];
const place = { command: "library.place", params: { library, component: "UButton" } };
// Headless FigCraft delivers the pending editor notification on request.
const deliver = { command: "plugin.event", params: { id, changes: true } };

describe("Project brand", () => {
  it("allows choosing a primary color before the first component is placed", () => {
    const results = runFigCraft([...openPanel, ...apply, { command: "variable.list" }], {});
    const variables = results.at(-1).variables;
    const steps = variables.filter((variable) => variable.name.startsWith("Brand/custom-primary/"));

    assert.equal(steps.length, 11);
  });

  it("keeps new instances, variant switches and Code Connect working together", (test) => {
    const folder = mkdtempSync(join(tmpdir(), "nuxt-brand-test-"));
    test.after(() => rmSync(folder, { recursive: true, force: true }));
    const input = join(folder, "project.figcraft");
    const output = join(folder, "branded.figcraft");

    const [snapshot, button] = runFigCraft(
      [{ command: "library.add", params: { path: resolve("design/nuxt-ui.figcraft") } }, place],
      { output: input },
    );
    assert.equal(snapshot.version, publication);
    assert.equal(snapshot.id, library);

    const inspect = { command: "node.get", params: { id: button.id, depth: 0 } };
    const steps = {
      inspectPrimary: inspect,
      secondButton: place,
      afterPlacement: deliver,
      secondary: switchButton(button, { color: "secondary" }),
      afterSecondary: deliver,
      inspectSecondary: inspect,
      primary: switchButton(button, { color: "primary", size: "lg" }),
      afterPrimary: deliver,
      inspectReturn: inspect,
      vue: { command: "inspect.code", params: { id: button.id, language: "vue" } },
    };

    const setup = [...openPanel, ...apply];
    const results = runFigCraft([...setup, ...Object.values(steps)], { input, output });
    const observed = Object.fromEntries(
      Object.keys(steps).map((key, i) => [key, results[setup.length + i]]),
    );

    const primary = observed.inspectPrimary.boundVariables.fill;
    assert.ok(primary.startsWith("VariableID:"));
    assert.ok(observed.afterPlacement.output.bound > 0, "new instance needs a local binding");
    assert.ok(observed.inspectSecondary.boundVariables.fill.startsWith(library + ":"));
    assert.equal(observed.inspectReturn.boundVariables.fill, primary);
    assert.match(observed.vue.code, /size="lg"/);

    const [saved] = runFigCraft(
      [{ command: "node.get", params: { id: observed.secondButton.id, depth: 0 } }],
      { input: output },
    );
    assert.equal(saved.boundVariables.fill, primary);
    assert.equal(saved.fills[0].color.toLowerCase(), "#cb2277");
  });
});

function switchButton(button, properties) {
  return { command: "instance.setProperties", params: { ids: [button.id], properties } };
}
