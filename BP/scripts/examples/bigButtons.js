import { ItemStack } from "@minecraft/server";
import { ChestUI } from "../chestui.js";

// Three buttons drawn over 3x3 slots each. The "pressed" theme draws a pressed button under every one,
// so it shows while the clicked button vanishes. Clicking any slot of a button clicks its centre with ui.click.

/** Each button's key and number. */
const BUTTONS = /** @type {const} */ ([
  ["A", 1],
  ["B", 2],
  ["C", 3],
]);
/** The key of the slots around each button, and the slot of its centre. */
const CENTRES = /** @type {const} */ ([
  ["a", 10],
  ["b", 13],
  ["c", 16],
]);

/** @param {import("@minecraft/server").Player} player */
export function openBigButtons(player) {
  const ui = new ChestUI(["aaabbbccc", "aAabBbcCc", "aaabbbccc"])
    .title("Big Buttons")
    .theme("pressed");
  for (const [key, number] of BUTTONS) {
    ui.item(
      key,
      new ItemStack("chestui:slot_blocker_big_3x3"),
      { tooltip: false },
      ({ player }) => player.sendMessage(`Button ${number} pressed`),
    );
  }
  // A clear item, so the slots around a centre can be clicked without hiding the button.
  for (const [key, centre] of CENTRES) {
    ui.item(
      key,
      new ItemStack("chestui:dummyitem"),
      { tooltip: false },
      ({ player }) => ui.click(player, centre),
    );
  }
  ui.show(player);
}
