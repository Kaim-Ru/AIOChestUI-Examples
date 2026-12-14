import { ItemStack } from "@minecraft/server";

/** The themes this add-on's resource pack adds. */
export const CUSTOM_THEMES = ["mint", "book", "shop", "bag"];

/**
 * The slot blocker of a theme: a flat square in the colour of its panel, so filled slots blend into the background.
 * @param {string} theme
 */
export function filler(theme) {
  if (CUSTOM_THEMES.includes(theme))
    return new ItemStack(`chestui_examples:slot_blocker_${theme}`);
  return new ItemStack(
    theme === "default"
      ? "chestui:slot_blocker"
      : `chestui:slot_blocker_${theme}`,
  );
}

/**
 * Sets the theme and fills the "#" slots with its slot blocker.
 * @param {import("./chestui.js").ChestUI} ui
 * @param {string} theme
 */
export function withTheme(ui, theme) {
  return ui
    .theme(theme)
    .item("#", filler(theme), { tooltip: false, disabled: true });
}

/**
 * @param {ItemStack | string} item
 * @param {string} name
 * @param {string[]} lore
 */
export function named(item, name, ...lore) {
  const stack = typeof item === "string" ? new ItemStack(item) : item;
  stack.nameTag = name;
  if (lore.length > 0) stack.setLore(lore);
  return stack;
}

/**
 * @param {import("@minecraft/server").Player} player
 * @param {ItemStack[]} items
 */
export function give(player, items) {
  const inventory =
    /** @type {import("@minecraft/server").EntityInventoryComponent} */ (
      player.getComponent("minecraft:inventory")
    ).container;
  for (const item of items) {
    const rest = inventory ? inventory.addItem(item) : item;
    if (rest) player.dimension.spawnItem(rest, player.location);
  }
}

export const backButton = () => named("minecraft:dark_oak_door", "§fBack");
