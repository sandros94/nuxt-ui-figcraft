# Use Nuxt UI in FigCraft

The library works on its own. You can use its components, icons, themes and Vue snippets without installing the Project brand plugin.

## Link the library

1. Extract the library ZIP to a location you can keep. The file you need is `design/nuxt-ui.figcraft`.
2. Open a separate project document. Under **Assets → Libraries**, add the file and enable it.
3. Place a linked `UButton` from Assets. Change its size and variant on the instance. Keep the instance linked to receive updates.

If your team publishes a library, paste its FigCraft view link into **Assets → Libraries** instead. A project saved with a view link can pass library access on to recipients. Check who can open the project before sharing it.

## Move a project with branches

Keep the project and library in the same relative locations when you move or share their folder. For example, if `projects/shop.figcraft` links to `../libraries/Nuxt UI/design/nuxt-ui.figcraft`, move the parent folder that contains both `projects/` and `libraries/`.

In FigCraft 0.21.0, the main document can find the library after a move while a branch still points to the old location. If the branch reports a missing library, open **Assets → Libraries** in that branch and add the same `design/nuxt-ui.figcraft` from its new location. Place a linked `UButton` to check the connection.

If you also want changes from the main document, **Update from main** can restore the link. Review the changes before merging. If FigCraft reports a library conflict, reconnect the library directly before deciding which changes to keep.

## Match your app

Select a page or frame. Choose the same palettes as your Nuxt app for `ui.colors.primary` and `ui.colors.neutral`. Switch the Tokens collection between Light and Dark. If an instance looks different from the rest of the page, check the nearest frame for mode overrides.

For a custom palette, the optional Project brand plugin lets you define shades in the project document. Its separate download includes setup and palette instructions.

In Developer Mode select Vue and inspect the button. Use the snippet as a starting point. Check the component reference for required props and supply slots, events and data in your application.

The library embeds two documents. Read `guidelines` for design and implementation guidance and `components` for the Vue reference. Both are also in the ZIP under `guidelines/`. The tested versions are in `metadata/kit.json`. See `ATTRIBUTION.md` for credits.

## Update or roll back

1. Save a project checkpoint and back up your current library. Keep a separate copy of any edits you made to the library itself.
2. Extract the desired release into a new folder. For a local library, replace the file at the original path with the extracted `design/nuxt-ui.figcraft`. For a hosted library, ask its publisher to make the desired revision available.
3. Open a copy of the project and review pending changes in Libraries. Check linked instances, overrides and both color modes before updating your working document.

Restoring the library file leaves previously accepted project edits in place. To reverse those edits, restore the project checkpoint too.
