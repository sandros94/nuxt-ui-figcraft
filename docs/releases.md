# Release the library and plugin

```text
First release     Actions → Releases → library or plugin → checks → GitHub Release
Later releases    scoped commits → draft PR → review → merge → checks → GitHub Release
```

Each product has its own version, tag, ZIP and SHA-256 checksum. Neither product uses npm publishing or the shared Latest label. [GitHub Releases](https://github.com/sandros94/nuxt-ui-figcraft/releases) holds the published changelogs.

## Configure the repository once

1. Use `sandros94/nuxt-ui-figcraft` or change the download URLs in the README. Check that `git lfs ls-files` includes `design/nuxt-ui.figcraft` after staging. Push the LFS object with the first commit.
2. In **Settings → Actions → General → Workflow permissions**, enable **Allow GitHub Actions to create and approve pull requests**. The workflow creates PRs and never approves them. Check [GitHub's Actions settings](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository).
3. Enable [private vulnerability reporting](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/configure-vulnerability-reporting/configure-for-a-repository). Require checks on main and reserve `release/library` and `release/plugin` for the bot. Restrict changes to existing release tags. Allow Actions to create tags and refresh its two branches.
4. Review the first **Releases** run on main. Before either product has a tag, a push runs checks without publishing.

## Publish the first downloads

On **Actions → Releases → Run workflow**, select `main` and choose `library`. Review the library assets. Run the workflow again with `plugin` for the plugin. Either can go first. The default `refresh` choice never starts a first release.

The first release takes its version from [kit metadata](../metadata/kit.json) or the [plugin manifest](../plugin/figcraft-plugin.json) and generates a short installation note. It preserves the native publication number. Download links work once the corresponding assets exist. Let each run finish before merging unrelated changes. Manually pushing a tag does not start publication.

## Review a subsequent release

Use Conventional Commits on main. When squash merging, keep the product scope in the final commit title.

| Commit on main | Draft |
| --- | --- |
| `feat(library): add new variants` | Library minor |
| `fix(plugin): preserve layer overrides` | Plugin patch |
| `perf(plugin): reduce repeated reads` | Plugin patch |
| `feat(library)!: replace a public component` | Library minor before 1.0, major afterwards |
| `docs: explain themes` or `ci: update checks` | None |

Use a separate scoped commit for each product. The planner also recognizes scoped reverts and breaking change footers. If a change should ship, use a supported scope and type. Unscoped commits do not independently trigger drafts.

The planner uses [pinned uppt functions](https://github.com/danielroe/uppt/blob/0f9d6bbd73c650b48f24f402c23c729cd7662be0/scripts/update-changelog.ts#L557-L615) for changelogs, revert pairs and version selection. Features advance the minor even during 0.x. Repository workflows manage the two PRs and release assets. Test the planner when updating the pinned revision because those functions are internal to uppt.

1. Open the bot's draft. Follow the preview link and download the artifact named after the proposed tag. Extract the artifact and then the product ZIP.
2. For the library, inspect the new publication in a separate project. Confirm the library ID, exported components, themes, guidelines and Vue mappings. For the plugin, install the preview and test new instances and variant changes.
3. Make corrections on main. The bot regenerates the branch from main and updates the PR. Direct edits on the bot branch can block regeneration. To retry planning after a failure, run **Releases → refresh**.
4. Add highlights or upgrade instructions above the first `## 👉` heading. [uppt preserves this introduction](https://github.com/danielroe/uppt/blob/0f9d6bbd73c650b48f24f402c23c729cd7662be0/scripts/update-changelog.ts#L1128-L1137) when refreshing the draft. Edit generated entries after the last refresh. The next refresh replaces that section.
5. Mark the reviewed PR ready and squash merge it. Wait for the main checks. The workflow creates the tag at the checked commit and uploads only the selected ZIP and checksum. The merged PR description becomes the release notes after uppt removes the preview block. A failed publication can be retried from its original run. Check for an existing tag or partial release first.

The library draft uses FigCraft CLI to publish a new snapshot inside its checkout. Preserve the existing library ID and edit the source document on main. Leave the publication step, metadata version and download link to the bot. The plugin draft updates the manifest, Cargo.toml and Cargo.lock. Generated Wasm and ZIP files stay outside Git.

## Verify locally

After [setup](../CONTRIBUTING.md), run the matching pair from the repository root.

```sh
pnpm pack:library
pnpm verify:library

pnpm pack:plugin
pnpm verify:plugin
```

Inspect `dist/library/` or `dist/plugin/`. Each contains the ZIP and checksum. Verification tests the actual archive in FigCraft CLI. The library check compares exports and embedded guides, places a button and inspects Vue. The plugin check loads the packaged Wasm and generates a palette.

To verify a download, put both assets in a directory and run `sha256sum -c *.zip.sha256` on Linux. On Windows compare the output of `Get-FileHash .\*.zip` with the matching checksum file.

For rollback instructions, see the [library guide](library.md#update-or-roll-back) or [plugin guide](brand.md#update-or-roll-back).
