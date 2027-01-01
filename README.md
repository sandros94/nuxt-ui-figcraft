# Nuxt UI for FigCraft

Design with Nuxt UI v4 components in FigCraft, switch between light and dark themes and inspect Vue snippets for your app. This community library uses Tailwind CSS v4 palettes. The optional plugin lets you define custom brand colors.

[Download the library](https://github.com/sandros94/nuxt-ui-figcraft/releases/download/library-v0.1.0/nuxt-ui-figcraft-v0.1.0.zip) · [Release notes and earlier versions](https://github.com/sandros94/nuxt-ui-figcraft/releases)

![Linked Nuxt UI components in FigCraft with a calendar, accordion and form controls](docs/components.png)

## Add your first component

1. Extract the library ZIP to a folder you can keep. FigCraft uses the file path to find updates.
2. Open your own document. In **Assets → Libraries**, add `design/nuxt-ui.figcraft` and enable it.
3. Drag `UButton` from **Assets** onto a frame. Change the button's size or variant and switch the frame's **Tokens** mode between **Light** and **Dark**.
4. Select the button and choose **Vue** in **Developer Mode**. Use the snippet as a starting point. Add slots, event handlers and data in your app.

See the [library guide](docs/library.md) to match your app's palette, update linked components or roll back a change.

## Use custom brand colors

[Download the optional Project brand plugin](https://github.com/sandros94/nuxt-ui-figcraft/releases/download/plugin-v0.1.0/nuxt-ui-brand-v0.1.0.zip) to define a custom palette in your project. Keep the panel open to apply your colors to new instances and variant changes. Existing bindings still work after you close it.

Follow the [Project brand guide](docs/brand.md) to install the plugin and set up your palette.

## Reference

- [Guidelines for agents using the library](guidelines/guidelines.md), [component index](guidelines/components.md) and [Vue mappings](figcraft.connect.json)
- [Tested versions](metadata/kit.json)
- [Contributing](CONTRIBUTING.md) and [release process](docs/releases.md)

## Credits

Adapted from Nuxt UI v4 by Nuxt. Maintained by Sandro Circi. The [design](LICENSE-DESIGN.md) is CC BY 4.0. See [attribution and third-party credits](ATTRIBUTION.md). Original code and the plugin use the [MIT license](LICENSE).
