# Nuxt UI for FigCraft

A community-maintained design library for Nuxt UI v4 and Tailwind CSS v4.

```text
Nuxt UI library → linked instances → Vue starter snippets
                        ↑
            optional Project brand plugin
```

![Linked Nuxt UI components in FigCraft with a calendar, accordion and form controls](docs/components.png)

## Start a project

Download the library ZIP below. The branding plugin is optional. For earlier versions and changelogs, see [GitHub Releases](https://github.com/sandros94/nuxt-ui-figcraft/releases).

| Download | What you get |
| --- | --- |
| [Download library](https://github.com/sandros94/nuxt-ui-figcraft/releases/download/library-v0.1.0/nuxt-ui-figcraft-v0.1.0.zip) | 134 component mappings, 1,571 icons, themes, agent guidelines and a component index |
| [Download plugin](https://github.com/sandros94/nuxt-ui-figcraft/releases/download/plugin-v0.1.0/nuxt-ui-brand-v0.1.0.zip) | Optional project palettes and automatic rebinding while the panel is open |

1. Extract the library to a stable location. In **your own document**, open **Assets → Libraries** and add `design/nuxt-ui.figcraft`.
2. Place a linked `UButton`. Switch its variants, pick a palette and test Light and Dark modes. **All of this works without a plugin.**
3. Open Developer Mode and select Vue. Use the snippet as a starting point. Implement slots, events, data and runtime behavior in your app.

For custom brand colors, follow the [Project brand guide](docs/brand.md). Saved colors and bindings survive closing the panel. Reopen it to follow new instances and variant changes.

## Share your own library

For personal use, keep the library at a stable local path. To share a customized copy across a team, you can publish it on your own FigCraft server.

1. Follow [FigCraft's server setup guide](https://git.aesthetiful.com/storytold/figcraft/src/commit/8484515ecdaaeb1da86e4a452cad52b4d9bd5857/docs/server.md?display=source#L19-L61). Keep the management key private.
2. Open your copy of the library, choose **Assets → Libraries → Publish to server** and review the assets you want to share.
3. Give consumers a **view link**. They can paste it into **Assets → Libraries** in their own documents. A saved project can pass this access on to anyone who receives it.
4. To distribute changes, open the same server document with edit access and publish the library again. Consumers can review updates before accepting them.

See [FigCraft's team library guide](https://git.aesthetiful.com/storytold/figcraft/src/commit/8484515ecdaaeb1da86e4a452cad52b4d9bd5857/docs/server.md?display=source#L340-L365) for permissions, update checks and offline behavior.

## Explore

- [Using and updating the library](docs/library.md)
- [Agent guidelines](guidelines/guidelines.md), [component index](guidelines/components.md) and [Vue mappings](figcraft.connect.json)
- [Contributing](CONTRIBUTING.md) and [release process](docs/releases.md)

See [kit metadata](metadata/kit.json) for the exact versions used to test this library.

## Credits

Adapted from Nuxt UI v4 by Nuxt. Maintained by Sandro Circi. The [design](LICENSE-DESIGN.md) is CC BY 4.0. See [attribution and third-party credits](ATTRIBUTION.md). Original code and the plugin use the [MIT license](LICENSE).
