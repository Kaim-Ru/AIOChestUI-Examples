<h1 align="center">All-in-One ChestUI Examples</h1>

<p align="center">
  Examples of what you can make with <a href="https://github.com/Kaim-Ru/AIOChestUI">All-in-One ChestUI</a> for Minecraft Bedrock.
</p>

<p align="center">
  <img src="./.github/example_wheel.png" height="240" alt="Wheel example">
  <img src="./.github/example_shop.png" height="240" alt="Shop example">
  <br>
  <img src="./.github/example_bag.png" height="240" alt="Saved Bag example">
  <img src="./.github/example_pages.png" height="240" alt="Pages example">
</p>

## Try it

1. Add [All-in-One ChestUI](https://github.com/Kaim-Ru/AIOChestUI/releases) to your world.
2. Download `AIOChestUI_Examples_v*.mcaddon` from [Releases](../../releases), open it, and add both packs too.
   Keep the resource pack above the one of All-in-One ChestUI.
3. Use a clock, or run this command:

```
/scriptevent examples:open
```

## Examples

| Example                                          | What it shows                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| [Pages](BP/scripts/examples/pages.js)            | Changes the items without closing the screen, and clicks a slot from the script                        |
| [Shop](BP/scripts/examples/shop.js)              | Takes emeralds in an input slot, and updates the prices as they go in                                  |
| [Saved Bag](BP/scripts/examples/bag.js)          | Gives each player a bag that keeps its items after a restart                                           |
| [Themes](BP/scripts/examples/themes.js)          | Restyles the open screen with the built-in themes and custom ones                                      |
| [Locker](BP/scripts/examples/locker.js)          | Turns display slots into input slots and back                                                          |
| [Big Buttons](BP/scripts/examples/bigButtons.js) | Draws buttons that cover 3x3 slots                                                                     |
| [Wheel](BP/scripts/examples/wheel.js)            | Moves the slots into a circle with a theme, and spins the prizes in it                                 |
| [All Items](BP/scripts/examples/allItems.js)     | Lists every item of the world on pages, and gives a stack of the one clicked; use a compass to open it |

[hub.js](BP/scripts/hub.js) is the menu that opens them.
[chestui_theme.json](RP/ui/chestui_theme.json) shows how a resource pack adds its own themes.

## Develop

```sh
npm ci
npm run typecheck
npm run format
```

`BP/scripts/chestui.js` and `chestui.d.ts` are copied from the [release of All-in-One ChestUI](https://github.com/Kaim-Ru/AIOChestUI/releases).
Link `BP` and `RP` into `development_behavior_packs` and `development_resource_packs`.

## Release

Set the same version in `package.json`, `BP/manifest.json` and `RP/manifest.json`, then push a tag such as `v0.2.0`.

## License

MIT, except for the images of the `book`, `shop` and `bag` themes in `RP/textures`.
Those are made from textures of Minecraft, which belong to Mojang.
