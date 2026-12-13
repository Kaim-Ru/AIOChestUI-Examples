import { ItemStack } from "@minecraft/server";
import { ChestUI } from "../chestui.js";
import { backButton, named } from "../common.js";

// Changing the items of the same layout updates the open screen without closing it.

const PAGES = [
  {
    name: "Ores",
    items: [
      "coal",
      "raw_iron",
      "raw_copper",
      "raw_gold",
      "redstone",
      "lapis_lazuli",
      "diamond",
    ],
  },
  {
    name: "Food",
    items: [
      "apple",
      "bread",
      "cooked_beef",
      "baked_potato",
      "golden_carrot",
      "pumpkin_pie",
      "cake",
    ],
  },
  {
    name: "Tools",
    items: [
      "wooden_pickaxe",
      "stone_pickaxe",
      "iron_pickaxe",
      "golden_pickaxe",
      "diamond_pickaxe",
      "netherite_pickaxe",
      "shears",
    ],
  },
];
const KEYS = /** @type {const} */ (["a", "b", "c", "d", "e", "f", "g"]);
// The slot of "a"; the other keys follow it in the same row.
const FIRST_SLOT = 10;

/**
 * @param {import("@minecraft/server").Player} player
 * @param {(player: import("@minecraft/server").Player) => void} back
 */
export function openPages(player, back) {
  let page = 0;
  // The book theme draws no slot frames over the container, so "#" is left empty, and disabled so it does not react.
  const ui = new ChestUI(["x########", "#abcdefg#", "<#r#p###>"])
    .title("Pages")
    .theme("book");
  const turn = (/** @type {number} */ by) => {
    page = (page + by + PAGES.length) % PAGES.length;
    showPage();
  };
  ui.item("#", undefined, { disabled: true, tooltip: false })
    .item("x", backButton(), ({ player }) => back(player))
    .item("<", named("minecraft:arrow", "§fPrevious page"), () => turn(-1))
    .item(">", named("minecraft:arrow", "§fNext page"), () => turn(1))
    // ui.click shows the slot being clicked and then calls its handler.
    .item(
      "r",
      named(
        "minecraft:ender_eye",
        "§dPick at random",
        "§7Clicks one of the items for you",
      ),
      ({ player }) =>
        ui.click(player, FIRST_SLOT + Math.floor(Math.random() * KEYS.length)),
    );

  const showPage = () => {
    const { items } = PAGES[page];
    KEYS.forEach((key, index) =>
      ui.item(key, new ItemStack(`minecraft:${items[index]}`), ({ player }) =>
        player.sendMessage(`You picked ${items[index]}.`),
      ),
    );
    // The host's invisible dummy item, so only the label shows.
    ui.item("p", new ItemStack("chestui:dummyitem"), {
      label: `§f§l${page + 1}/${PAGES.length}`,
      labelShadow: false,
      labelOffset: [1, 1],
      disabled: true,
      tooltip: false,
    });
  };
  showPage();
  ui.show(player);
}
