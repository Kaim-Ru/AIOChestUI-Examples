import { ItemStack } from "@minecraft/server";
import { ChestUI } from "../chestui.js";
import { backButton, give, named } from "../common.js";

/** Each good's key, item and price in emeralds. */
const GOODS = /** @type {const} */ ([
  ["d", "minecraft:diamond", 8],
  ["g", "minecraft:gold_ingot", 3],
  ["i", "minecraft:iron_ingot", 2],
  ["b", "minecraft:bread", 1],
]);

/**
 * @param {import("@minecraft/server").Player} player
 * @param {(player: import("@minecraft/server").Player) => void} back
 */
export function openShop(player, back) {
  const ui = new ChestUI(["x########", "#d#g#i#b#", "####e####"])
    .title("Shop")
    .theme("shop");
  ui.item("#", undefined, { disabled: true, tooltip: false })
    .item("x", backButton(), ({ player }) => back(player))
    .item("e", undefined, { input: true });

  const payment = () => {
    const [slot, coins] = [...ui.getInputItems("e")][0] ?? [];
    return {
      slot,
      coins,
      emeralds: coins?.typeId === "minecraft:emerald" ? coins.amount : 0,
    };
  };

  let shownEmeralds = 0;

  const showGoods = () => {
    const { emeralds } = payment();
    shownEmeralds = emeralds;
    for (const [key, typeId, price] of GOODS) {
      const affordable = emeralds >= price;
      const color = affordable ? "§a" : "§7";
      const lore =
        emeralds === 0
          ? "§7Put emeralds in the slot below"
          : affordable
            ? "§qYou have enough emeralds"
            : `§vNot enough emeralds (${price - emeralds} more)`;
      ui.item(
        key,
        named(typeId, `${color}Buy for ${price} emeralds`, lore),
        { label: `${color}${price}`, sound: false },
        ({ player }) => buy(player, typeId, price),
      );
    }
  };

  /**
   * @param {import("@minecraft/server").Player} player
   * @param {string} typeId
   * @param {number} price
   */
  const buy = (player, typeId, price) => {
    const { slot, coins, emeralds } = payment();
    if (slot === undefined || !coins || emeralds < price) {
      player.playSound("note.bass");
      return player.sendMessage(`§cPut ${price} emeralds in the slot below.`);
    }
    const container =
      /** @type {import("@minecraft/server").EntityInventoryComponent} */ (
        ui.entity?.getComponent("minecraft:inventory")
      )?.container;
    const left = emeralds - price;
    if (left > 0) coins.amount = left;
    container?.setItem(slot, left > 0 ? coins : undefined);
    give(player, [new ItemStack(typeId)]);
    player.playSound("random.orb");
    showGoods();
  };
  showGoods();

  ui.onInput(({ player }) => {
    if (payment().emeralds > shownEmeralds) player.playSound("random.pop");
    showGoods();
  })
    // An unsaved UI goes away after this, so what the payment slot holds goes back first.
    .onClose(({ player }) => {
      if (player) ui.returnInputItems(player);
    })
    .show(player);
}
