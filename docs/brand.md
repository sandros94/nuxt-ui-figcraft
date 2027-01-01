# Project brand

```text
Project palette → local role variables → linked instance fills and strokes
                                   ↑
                 FigCraft editor changes while the panel is open
```

## Use the plugin

Extract the plugin ZIP. If building from source, run `pnpm build:plugin` first.

1. Keep the `plugin/figcraft-plugin.json` manifest and compiled WebAssembly file together. In FigCraft 0.21.0 or later, choose **Plugins → Development → Import plugin from manifest** and select the manifest. Import once on each machine.
2. Open a downstream project. Add the separate Nuxt UI v4 library through **Assets → Libraries**. Leave the master file alone.
3. Choose **Plugins → Nuxt UI · Project brand → Project brand**. Select a role, choose its seed color and press **Apply palette**. Repeat for other roles. Primary, secondary, neutral, success, info, warning and error are supported.
4. Place a linked UButton. Try switching its color from primary to secondary and back. The open panel handles document changes after the edit settles. A role you have not configured keeps its library palette.
5. In **Variables → Project brand**, adjust the generated shades. The selected color is exactly step 500. The other ten steps are sRGB tints and shades. Applying a seed again resets that role's generated ramp. Check contrast and refine each shade before shipping.
6. Use **Light** or **Dark** in the panel to set both collections on the project pages. A more specific frame mode can override a page. Check both modes.

The colors and bindings are saved with the document. Reopen the panel after closing it or ending a session. Opening the panel or pressing **Refresh all** checks every page. While open, it checks the current page on document and page notifications. After changes made by a collaborator, undo or redo, use **Refresh all** if needed. The host can deliver read-only callbacks. No polling, background service or network permission is used.

## Import an exact palette

Choose **Import brand JSON** and paste a configuration like this one. Then open the panel to follow future changes. Keep your configuration as the source for Nuxt and Tailwind. A project can name its palettes freely using lowercase letters, digits and hyphens, starting with a letter. Several roles can share one ramp. Supply all eleven six-digit sRGB hex colors per palette.

```json
{
  "roles": {
    "primary": "lagoon",
    "secondary": "iris"
  },
  "palettes": {
    "lagoon": {
      "50": "#eefbf8",
      "100": "#d6f5ee",
      "200": "#b1ebdf",
      "300": "#7bdccc",
      "400": "#41c3b4",
      "500": "#08796f",
      "600": "#07665e",
      "700": "#08544f",
      "800": "#0a4642",
      "900": "#0c3936",
      "950": "#042624"
    },
    "iris": {
      "50": "#f5f4ff",
      "100": "#edeaff",
      "200": "#dad5ff",
      "300": "#bfb5ff",
      "400": "#a596ff",
      "500": "#7051d6",
      "600": "#6040bc",
      "700": "#51349c",
      "800": "#412c7d",
      "900": "#352961",
      "950": "#21173e"
    }
  }
}
```

To process a saved copy from the extracted plugin folder or repository root, use Node 24 and FigCraft CLI 0.21.0. Set `FIGCRAFT_CLI` if it is outside Program Files on Windows or PATH elsewhere.

```sh
node scripts/brand.mjs input.figcraft brand.json output.figcraft
```

Use a new output filename. The command invokes the same native plugin. It does not update the source or keep a session open.

## Update or roll back

Save a copy of the project and keep your palette JSON. Close the plugin panel, extract the desired plugin release into a separate folder and import its `plugin/figcraft-plugin.json` manifest. Keep the matching Wasm file beside the manifest.

Open the panel in a project copy and check a linked instance before resuming work. Switching plugin versions leaves saved project colors and bindings in place. Import the earlier JSON to restore a palette or restore the project backup to recover earlier bindings as well.

## Limits

Only first fills and strokes with supported Nuxt UI color tokens are rebound. Unrelated local variables, hard-coded artwork, gradients and effects fall outside this pass. Check nested component swaps and manual overrides on a copy. The panel reads up to 64 levels and is subject to the plugin host's memory, reply size and execution limits. It does not generate application code or rewrite your Nuxt theme.

See [FigCraft's plugin documentation for API 16](https://git.aesthetiful.com/storytold/figcraft/src/commit/8484515ecdaaeb1da86e4a452cad52b4d9bd5857/docs/plugins.md?display=source).
