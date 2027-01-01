import { mkdtempSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { readJson, runFigCraft } from "./figcraft.mjs";

const input = "design/nuxt-ui.figcraft";
const documents = readJson("metadata/documents.json");
const mappings = readJson("figcraft.connect.json");
const files = readdirSync("guidelines")
  .filter((file) => file.endsWith(".md"))
  .sort();

if (
  files.length !== Object.keys(documents).length ||
  files.some((file) => !Object.hasOwn(documents, file))
) {
  throw new Error(
    "Match the Markdown files in guidelines/ to layer IDs in metadata/documents.json.",
  );
}

const inspect = files.map((file) => ({
  command: "node.get",
  params: { id: documents[file], depth: 0 },
}));
const layers = runFigCraft(inspect, { input });
const updates = files.map((file, index) => {
  if (layers[index].name !== file.slice(0, -3))
    throw new Error(`Check the layer ID for ${file} before editing the design.`);

  const markdown = readFileSync(join("guidelines", file), "utf8").replaceAll("\r\n", "\n");
  return { command: "node.set", params: { ids: [documents[file]], markdown } };
});

updates.push({ command: "codeConnect.import", params: { json: mappings } });
mkdirSync(".work", { recursive: true });
const output = join(mkdtempSync(".work/review-"), "review.figcraft");
runFigCraft(updates, { input, output, validate: validateMappings });
console.log("Review the updated layers and connections in", output);

function validateMappings(results) {
  const { warnings, linked } = results.at(-1);
  if (warnings.length || linked !== mappings.links.length) {
    throw new Error(
      `Expected ${mappings.links.length} connections, linked ${linked}. Check figcraft.connect.json. ${JSON.stringify(warnings)}`,
    );
  }
}
