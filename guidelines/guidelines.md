# Nuxt UI for FigCraft

Use the Nuxt UI v4 library in a separate project document. Read the components document for the Vue reference before implementing a design. The links follow the live Nuxt UI documentation. Check the project's installed version before using a newer API.

## Place and customize instances

Choose a linked component in Assets. For UButton, set color, variant and size on the instance. Use text overrides for labels and compose project patterns with linked instances. Keep the link to receive updates. If a design is missing, consult the Vue documentation and create a local pattern in the project.

## Set the project theme

Choose built-in Tailwind CSS v4 palettes with ui.colors.primary and ui.colors.neutral on a page or frame. Switch Tokens between Light and Dark. Radius controls bound corners. Font selects the typeface where supported. Match the palette names in app.config.ts.

```ts
export default defineAppConfig({
  ui: {
    colors: {
      primary: 'sky',
      neutral: 'zinc',
    },
  },
})
```

For custom colors, register the ramps in Tailwind and use their names in app.config.ts. The optional Project brand plugin can apply the same ramps in FigCraft. Import exact shades with Import brand JSON or choose a role and seed with Apply palette. The seed becomes shade 500. Refine the generated shades in Project brand.

Keep the panel open to bind new instances and variant changes on the current page. Reopen it after closing the document. Refresh all checks every page. The panel's Light and Dark actions switch both Tokens and Project brand.

Review the first fill and stroke on linked instances. Only supported token bindings participate. Check fixed paints, gradients, effects and manual overrides separately. FigCraft uses sRGB approximations of Tailwind colors. Check derived colors and alpha steps after changing a primitive.

## Implement in Vue

Select Vue in Developer Mode. Code Connect provides starter snippets for Nuxt auto-imported components. Check required props, v-model, events and slots against the component reference. Replace sample text and decorative placeholders with application content.

Map disabled to the component prop. Hover and focus previews describe browser interactions. Use app.config.ts for shared defaults and the ui prop for component styling. Prefer semantic colors and theme utilities over copying measured pixels.

## Check interaction and accessibility

Test both modes and each brand palette. Check text contrast, visible focus, target sizes and accessible names for fields and icon buttons. Cover disabled, loading, empty and error states. Verify keyboard navigation, focus return and screen reader behavior in the application. Prototype transitions can differ from browser behavior.

## Review updates

Save a project checkpoint before accepting changes. Keep local library paths and the library ID stable. Review pending changes and verify overrides after updating. The kit release, native publication number and upstream versions are independent.

Design adapted from [Nuxt UI v4 by Nuxt](https://www.figma.com/community/file/1544369209862884086/nuxt-ui-v4) by Sandro Circi under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See Credits & Licenses for changes and third-party notices.
