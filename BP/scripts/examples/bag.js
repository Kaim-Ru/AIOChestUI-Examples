import { ChestUI } from "../chestui.js";
import { backButton, withTheme } from "../common.js";

// A saved UI keeps what its input slots hold when the world closes; one bag per player, made on first use.

/** @type {Map<string, ChestUI>} */
const bags = new Map();

/**
 * @param {import("@minecraft/server").Player} player
 * @param {(player: import("@minecraft/server").Player) => void} back
 */
export function openBag(player, back) {
  let bag = bags.get(player.id);
  if (!bag) {
    bag = new ChestUI(
      [
        "_________",
        "_________",
        "_________",
        "_________",
        "_________",
        "x########",
      ],
      {
        id: `bag.${player.id}`,
        saved: true,
      },
    ).title("§fSaved Bag");
    withTheme(bag, "bag").item("x", backButton(), ({ player }) => back(player));
    bags.set(player.id, bag);
  }
  bag.show(player);
}
