# Contributing

For a design change, describe the component, its Nuxt UI props and the expected result in both modes. For a plugin bug, include the FigCraft version, platform and a minimal palette. Use a disposable document with invented content. Keep real projects, edit links and credentials private.

## Set up

Use Git LFS, Node 24, pnpm 11.28.11, rustup and FigCraft CLI 0.21.0. Run these commands from the repository root. Set `FIGCRAFT_CLI` to the executable if it is outside Program Files on Windows or PATH elsewhere.

```sh
git lfs install --local
git lfs pull
pnpm install --frozen-lockfile
pnpm build:plugin
pnpm lint
pnpm test
```

The build uses [the pinned Rust toolchain](plugin/rust-toolchain.toml) and writes the Wasm beside the manifest. See [plugin development](plugin/README.md) for Rust checks. For JavaScript unit tests alone, use `pnpm test:unit`.

## Change the library

Coordinate binary edits before starting. Git LFS tracks the file but cannot merge simultaneous FigCraft edits. Work on a copy, preserve the library identity and review the published component list. Keep the optional plugin out of the library.

Check a fresh consumer document and an existing instance. Test variant changes, both modes and Vue inspection. Include the relevant metadata in the same review. Use a scoped commit such as `fix(library): align button icons` or `feat(plugin): support another role` so [release planning](docs/releases.md) picks up your work.

Run `pnpm preview:library` for unpublished library edits. It tests a temporary native snapshot in `dist/library/preview/` without changing the source. For releases, run the [package checks](docs/releases.md). Include the tests you ran and any desktop behavior that still needs review.

## Edit the agent guidelines

Edit [the guide](guidelines/guidelines.md) for changes to theming, instance usage or Vue handoff. Keep the generated component index separate. Each filename in [the document map](metadata/documents.json) identifies one Markdown layer in the editable library. Keep its layer ID stable.

For guide-only edits, run `pnpm docs:embed` without running the upstream sync. Review the copy and include the updated editable document in your change. The release draft publishes the next snapshot.

## Update the component reference

```text
Served Markdown index → match exported component names → guidelines and Vue mappings
```

From the repository root with Node 24, run `pnpm docs:check` to compare the [served index](https://ui.nuxt.com/docs/components) to the design exports. The script requests Markdown. It reports missing designs, missing documentation and changed component URLs. The weekly upstream workflow runs the same check without editing the repository.

When intentionally refreshing `guidelines/components.md`, run `pnpm docs:sync` to regenerate the linked Markdown index, coverage report and Code Connect file. The script reads only the served component index from Nuxt UI. The returned links point directly to served Markdown such as [Button](https://ui.nuxt.com/raw/docs/components/button.md). No local Nuxt UI checkout or documentation build is required.

The design owns the supported properties in [exports](metadata/exports.json). The [Vue mapping inventory](metadata/upstream.json) supplies source file paths for Code Connect. Served references follow the current site and can move ahead of the version in [kit metadata](metadata/kit.json). Review changed names before publishing.

Run `pnpm docs:embed` to create a separate local review copy. This updates editable layers and Vue links. It leaves the original library and its published snapshot untouched. Review the copy before any publication.

The 134 mappings count named design components in the served reference. A static preview or content slot describes design intent. It does not supply runtime behavior, application data or every Vue variant.
