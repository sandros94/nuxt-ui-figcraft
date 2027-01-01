import { readFileSync } from "node:fs";

import { readJson } from "./figcraft.mjs";
import { readComponentIndex } from "./served-markdown.mjs";

const { components } = readJson("metadata/exports.json");
const exported = new Set(components.map((component) => component.name));
const served = await readComponentIndex();

const index = readFileSync("guidelines/components.md", "utf8");
const saved = new Map(
  [...index.matchAll(/^- \[(U\w+)\]\(([^)]+)\)/gm)].map(([, name, url]) => [name, url]),
);
const changed = [...served]
  .filter(([name, url]) => exported.has(name) && saved.get(name) !== url)
  .map(([name]) => name);

const missingDesigns = [...served.keys()].filter((name) => !exported.has(name));
const missingDocs = [...exported].filter((name) => !served.has(name));

console.log(`${served.size} served references, ${exported.size} design components`);
if (missingDesigns.length) console.error("Missing designs", missingDesigns);
if (missingDocs.length) console.error("Missing documentation", missingDocs);
if (changed.length) console.error("Changed or missing reference links", changed);
if (missingDesigns.length || missingDocs.length || changed.length) process.exitCode = 1;
