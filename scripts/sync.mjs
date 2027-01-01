import { writeFileSync } from "node:fs";

import { readJson } from "./figcraft.mjs";
import { readComponentIndex } from "./served-markdown.mjs";

const { components } = readJson("metadata/exports.json");
const kit = readJson("metadata/kit.json");
const sources = new Map(
  readJson("metadata/upstream.json").map(({ name, source }) => [name, source]),
);
const references = await readComponentIndex();

const links = [];
const index = [
  `# Nuxt UI ${kit.ui} component index`,
  "",
  "Links open the current Markdown reference. Check the target version before using new props. Supply application data and slots in Vue.",
  "",
];

for (const { name, props, representation } of components) {
  const url = references.get(name);
  const source = sources.get(name);
  if (!url || !source)
    throw new Error(
      `Check the served reference and Vue source mapping for ${name}. No files were written.`,
    );

  const attributes = props.map((prop) => ` ${prop}="{${prop}}"`).join("");
  links.push({
    component: name,
    language: "vue",
    name,
    importPath: "",
    source,
    template: `<${name}${attributes} />`,
    notes: `Nuxt auto-import. ${url}`,
  });

  const details = [`- [${name}](${url})`];
  if (props.length) details.push(props.join(", "));
  if (representation === "slot") details.push("content placeholder");
  if (representation === "static") details.push("static preview");
  index.push(details.join(" · "));
}

const mapped = new Set(links.map((link) => link.name));
const withoutDesign = [...references.keys()].filter((name) => !mapped.has(name));

writeFileSync("figcraft.connect.json", JSON.stringify({ version: 1, links }, null, 2) + "\n");
writeFileSync("guidelines/components.md", index.join("\n") + "\n");
writeFileSync(
  "metadata/coverage.json",
  JSON.stringify({ mapped: links.length, withoutDesign }, null, 2) + "\n",
);
console.log(
  `Updated ${links.length} Vue mappings. ${withoutDesign.length} served components are missing designs.`,
);
