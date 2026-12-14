import { ItemStack, system } from "@minecraft/server";
import { ChestUI } from "../chestui.js";
import { give, named } from "../common.js";

// A wheel of prizes. The "wheel" theme moves the slots: the first eight form a ring, clockwise from the top,
// and the ninth is its centre. Spinning only passes the items on from slot to slot.

const PRIZES = [
  "minecraft:diamond",
  "minecraft:bread",
  "minecraft:emerald",
  "minecraft:apple",
  "minecraft:gold_ingot",
  "minecraft:cookie",
  "minecraft:iron_ingot",
  "minecraft:coal",
];
const RING = /** @type {const} */ (["1", "2", "3", "4", "5", "6", "7", "8"]);

/** @param {import("@minecraft/server").Player} player */
export function openWheel(player) {
  const ui = new ChestUI(["12345678s"]).title("Wheel").theme("wheel");
  let turned = 0;
  /** @type {number | undefined} */
  let nextTurn;

  /** The prize at a place of the ring; 0 is the top, under the pointer. */
  const prizeAt = (/** @type {number} */ place) =>
    PRIZES[(place - turned + PRIZES.length) % PRIZES.length];

  const showPrizes = () => {
    RING.forEach((key, place) =>
      ui.item(key, new ItemStack(prizeAt(place)), { disabled: true }),
    );
  };

  const turn = (/** @type {number} */ turnsLeft) => {
    if (turnsLeft === 0) {
      nextTurn = undefined;
      give(player, [new ItemStack(prizeAt(0))]);
      player.playSound("random.levelup");
      return;
    }
    turned = (turned + 1) % PRIZES.length;
    showPrizes();
    player.playSound("random.click");
    // Slows down over the last turns.
    const ticks = 2 + Math.max(0, 8 - turnsLeft);
    nextTurn = system.runTimeout(() => turn(turnsLeft - 1), ticks);
  };

  const spin = () => {
    if (nextTurn !== undefined) return;
    turn(2 * PRIZES.length + Math.floor(Math.random() * PRIZES.length));
  };

  showPrizes();
  // The theme draws a pressed button under this one, so it shows while the button is held down.
  ui.item(
    "s",
    named("chestui_examples:spin_button", "§aSpin"),
    { hideWhilePressed: true },
    spin,
  )
    .onClose(() => {
      if (nextTurn !== undefined) system.clearRun(nextTurn);
    })
    .show(player);
}
