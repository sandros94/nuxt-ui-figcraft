# Nuxt UI · Project brand

[Installation, palettes and limits](../docs/brand.md)

The manifest loads `nuxt_ui_brand.wasm`. The plugin uses FigCraft API 16. The Rust SDK is pinned in Cargo.toml. The manifest limits calls to reading pages, layers and variables, updating bindings and palette values, changing modes and keeping the role map in the document.

- `src/lib.rs` handles panel actions and editor notifications.
- `src/palette.rs` checks imported palettes and builds eleven shades from a seed.
- `src/bindings.rs` resolves source tokens, finds paint bindings and applies changes. Library identity and the project collection name are defined here.

## Build and test

Run `pnpm build:plugin` from the repository root. The build uses rustup and copies the Wasm beside the manifest. Then run these checks inside `plugin/`.

```sh
cargo fmt --check
cargo test --locked
cargo clippy --locked --all-targets -- -D warnings
```

From the repository root run `pnpm test`. Integration tests load the built plugin in an isolated FigCraft CLI session and deliver editor notifications.
