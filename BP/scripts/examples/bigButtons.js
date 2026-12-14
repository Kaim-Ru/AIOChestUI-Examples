import { ItemStack } from "@minecraft/server";
import { ChestUI } from "../chestui.js";

// Three buttons that cover 3x3 slots each. Their item is drawn that large, and buttonSize lets them be clicked anywhere on it.
// The "pressed" theme draws a pressed button under every one, which shows while the button is held down.

/** The key of the slot at each button's centre, and its number. */
const BUTTONS = /** @type {const} */ ([
  ["A", 1],
  ["B", 2],
  ["C", 3],
]);

/** @param {import("@minecraft/server").Player} player */
export function openBigButtons(player) {
  const ui = new ChestUI(["#########", "#A##B##C#", "#########"])
    .title("Big Buttons")
    .theme("pressed")
    .item("#", undefined, { disabled: true, tooltip: false });
  for (const [key, number] of BUTTONS) {
    ui.item(
      key,
      new ItemStack("chestui:slot_blocker_big_3x3"),
      { buttonSize: [3, 3], tooltip: false },
      ({ player }) => player.sendMessage(`Button ${number} pressed`),
    );
  }
  ui.show(player);
}
