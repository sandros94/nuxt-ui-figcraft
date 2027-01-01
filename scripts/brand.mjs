import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { readJson, runFigCraft } from "./figcraft.mjs";

const [input, palette, output] = process.argv.slice(2);
if (!input || !palette || !output) {
  throw new Error("Run node scripts/brand.mjs input.figcraft brand.json new-output.figcraft");
}

const path = fileURLToPath(new URL("../plugin/", import.meta.url));
const { id } = readJson(new URL("../plugin/figcraft-plugin.json", import.meta.url));
const config = readFileSync(palette, "utf8");

const [, applied] = runFigCraft(
  [
    { command: "plugin.import", params: { path } },
    { command: "plugin.run", params: { id, command: "import", params: { config } } },
  ],
  { input, output },
);

console.log(`Updated ${applied.output.bound} paint bindings in ${output}`);
