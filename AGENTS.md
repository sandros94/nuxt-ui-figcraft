# Maintaining Nuxt UI for FigCraft

Keep the library usable on its own. The optional Project brand plugin applies colors in a consumer's document. Test it there, using invented content.

## Before editing

| When you change | Read |
| --- | --- |
| The library or its embedded guides | [Contributing](CONTRIBUTING.md#change-the-library) |
| The branding plugin | [Plugin development](plugin/README.md) |
| Packaging, versioning or download links | [Release process](docs/releases.md) |

Coordinate edits to `design/nuxt-ui.figcraft` and work on a copy. Preserve the library ID so existing projects can receive updates. Git LFS stores the binary but cannot merge competing edits.

For guidance shown inside FigCraft, edit `guidelines/guidelines.md` and run `pnpm docs:embed`. Review the copy it creates in `.work/`. Replace `design/nuxt-ui.figcraft` with the reviewed copy and include it in the same PR. Run `pnpm docs:sync` only when refreshing the upstream component index and Vue mappings.

## Before opening a PR

- Run `pnpm lint` and `pnpm test:unit` after [setup](CONTRIBUTING.md#set-up). For library changes, also run `pnpm preview:library` and test a new instance and an existing one.
- Use a short Conventional Commit title. Scope product changes to `library` or `plugin` so the release workflow picks them up after the squash merge.
- Leave version bumps, library publication and README download URL updates to the release workflow. It releases each product separately.
