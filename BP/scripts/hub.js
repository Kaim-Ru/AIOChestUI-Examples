import { ChestUI } from "./chestui.js";
import { named, withTheme } from "./common.js";
import { openBag } from "./examples/bag.js";
import { openBigButtons } from "./examples/bigButtons.js";
import { openLocker } from "./examples/locker.js";
import { openPages } from "./examples/pages.js";
import { openShop } from "./examples/shop.js";
import { openThemes } from "./examples/themes.js";
import { openWheel } from "./examples/wheel.js";

/** @type {Record<string, (player: import("@minecraft/server").Player, back: typeof openHub) => void>} */
const EXAMPLES = {
  a: openPages,
  b: openShop,
  c: openBag,
  d: openThemes,
  e: openLocker,
  f: openBigButtons,
  g: openWheel,
};

/** A new ChestUI for each player, like a new ActionFormData each time; it goes away once closed. */
export function openHub(
  /** @type {import("@minecraft/server").Player} */ player,
) {
  const hub = new ChestUI(["###f#g###", "a#b#c#d#e", "####x####"]).title(
    "ChestUI Examples",
  );
  withTheme(hub, "mint")
    .item(
      "a",
      named(
        "minecraft:book",
        "§ePages",
        "§7Switch pages without closing the screen",
      ),
    )
    .item(
      "b",
      named(
        "minecraft:emerald",
        "§aShop",
        "§7Pay with emeralds put into an input slot",
      ),
    )
    .item(
      "c",
      named(
        "minecraft:chest",
        "§6Saved Bag",
        "§7Keeps its items when the world closes",
      ),
    )
    .item(
      "d",
      named(
        "minecraft:amethyst_shard",
        "§dThemes",
        "§7Built-in themes and a custom one",
      ),
    )
    .item(
      "e",
      named(
        "minecraft:iron_bars",
        "§7Locker",
        "§7Turns display slots into input slots",
      ),
    )
    .item(
      "f",
      named(
        "minecraft:stone_button",
        "§fBig Buttons",
        "§7Buttons that cover 3x3 slots",
      ),
    )
    .item(
      "g",
      named("minecraft:nether_star", "§eWheel", "§7Slots placed in a circle"),
    )
    .item("x", named("minecraft:barrier", "§cClose"), ({ player }) =>
      hub.close(player),
    )
    .onClick(({ player, key }) => EXAMPLES[key]?.(player, openHub))
    .show(player);
}
