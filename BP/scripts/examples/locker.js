import { ChestUI } from "../chestui.js";
import { backButton, named, withTheme } from "../common.js";

// The same slots switch between display slots and input slots while the screen stays open.

/**
 * @param {import("@minecraft/server").Player} player
 * @param {(player: import("@minecraft/server").Player) => void} back
 */
export function openLocker(player, back) {
  let locked = true;
  const ui = new ChestUI(["x###t####", "##sssss##", "#########"]).title(
    "Locker",
  );
  withTheme(ui, "mint").item("x", backButton(), ({ player }) => back(player));
  const toggle = () => {
    locked = !locked;
    update();
  };

  const update = () => {
    if (locked) {
      // item() replaces the slots, so whatever they held goes back to the player first.
      ui.returnInputItems(player, "s");
      ui.item("s", named("minecraft:iron_bars", "§7Locked")).item(
        "t",
        named(
          "minecraft:tripwire_hook",
          "§aUnlock",
          "§7Turns the bars into input slots",
        ),
        toggle,
      );
    } else {
      ui.item("s", undefined, { input: true }).item(
        "t",
        named(
          "minecraft:iron_bars",
          "§cLock",
          "§7Gives back the items and locks the slots",
        ),
        toggle,
      );
    }
  };
  update();

  // An unsaved UI goes away after this, so the items go back first.
  ui.onClose(({ player }) => {
    if (player) ui.returnInputItems(player, "s");
  }).show(player);
}
