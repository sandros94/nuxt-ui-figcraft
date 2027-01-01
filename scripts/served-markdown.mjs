const indexUrl = "https://ui.nuxt.com/docs/components";

export async function readComponentIndex() {
  const response = await fetch(indexUrl, {
    headers: { Accept: "text/markdown" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok)
    throw new Error(
      `Nuxt UI returned HTTP ${response.status} for ${indexUrl}. Retry before syncing.`,
    );

  return parseComponentIndex(await response.text());
}

export function parseComponentIndex(markdown) {
  const links =
    /^- \[([A-Za-z][A-Za-z0-9]*)\]\((https:\/\/ui\.nuxt\.com\/raw\/docs\/components\/[a-z0-9-]+\.md)\)/gm;
  const components = new Map();

  for (const [, label, url] of markdown.matchAll(links)) {
    const name = "U" + label;
    if (components.has(name))
      throw new Error(`Duplicate ${name} in the served component index. Check ${indexUrl}.`);

    components.set(name, url);
  }

  if (!components.size) throw new Error(`No component links found. Check Markdown at ${indexUrl}.`);
  return components;
}
