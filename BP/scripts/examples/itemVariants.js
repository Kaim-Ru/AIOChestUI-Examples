import { ItemStack, StructureSaveMode, system, world } from "@minecraft/server";

// Items that come in several kinds the Script API cannot make, found in Bedrock 1.26.70:
// - Data values, which pick the colour of a bed or a balloon, a potion or a compound. Commands refuse education items in
//   most worlds, but a loot table's set_data works for all of them. The loot tables in loot_tables/chestui_examples/variants
//   fill a chest minecart for a moment, and the items are taken out of it; each holds at most 27 items, as the minecart does.
// - Block states, which show how far a crop has grown or how strong redstone dust is. They are kept in the item's Block tag,
//   which neither loot tables nor the Script API set, so structures/chestui_examples/block_states.mcstructure holds them
//   in chests, placed for a moment where nothing is lost.

/** How many data values each item has; each starts at 0. */
const DATA_COUNTS = /** @type {Record<string, number>} */ ({
  "minecraft:bed": 16,
  "minecraft:banner": 16,
  "minecraft:sparkler": 16,
  "minecraft:glow_stick": 16,
  "minecraft:balloon": 16,
  "minecraft:board": 3,
  "minecraft:compound": 38,
  "minecraft:medicine": 4,
  "minecraft:arrow": 49,
  "minecraft:potion": 48,
  "minecraft:splash_potion": 48,
  "minecraft:lingering_potion": 48,
});

/**
 * The state that varies and how many values it has, in the order the structure holds them.
 * tools/block_states.py makes the structure from the same list, so the two must change together.
 * The crop items item.wheat, item.beetroot and item.nether_wart are missing, as a structure turns them into the harvest item.
 */
const BLOCK_STATES = /** @type {[string, string, number][]} */ ([
  ["minecraft:redstone_wire", "redstone_signal", 16],
  ["minecraft:carrots", "growth", 8],
  ["minecraft:potatoes", "growth", 8],
  ["minecraft:melon_stem", "growth", 8],
  ["minecraft:pumpkin_stem", "growth", 8],
  ["minecraft:cocoa", "age", 3],
  ["minecraft:sweet_berry_bush", "growth", 8],
  ["minecraft:pitcher_crop", "growth", 8],
  ["minecraft:torchflower_crop", "growth", 8],
]);

const CHEST_SIZE = 27;
const STRUCTURE = "chestui_examples:block_states";
const BACKUP = "chestui_examples:block_states_backup";

/**
 * The keys that take the place of `id`, such as "minecraft:bed#3" or "minecraft:carrots#growth=7",
 * or `id` itself when it has no kinds.
 * @param {string} id
 */
export function variantKeysOf(id) {
  const count = DATA_COUNTS[id];
  if (count) return Array.from({ length: count }, (_, data) => `${id}#${data}`);
  const states = BLOCK_STATES.find(([item]) => item === id);
  if (states) {
    const [, state, values] = states;
    return Array.from(
      { length: values },
      (_, value) => `${id}#${state}=${value}`,
    );
  }
  return [id];
}

/** @type {Map<string, ItemStack>} */
const variants = new Map();
let started = false;

/**
 * Starts making every kind once, near the player, a little in each tick; until then {@link stackOf} gives plain items.
 * Each step leaves the world as it was within the same tick.
 * @param {import("@minecraft/server").Player} player
 */
export function prepareVariants(player) {
  if (started) return;
  started = true;
  system.runJob(loadVariants(player));
}

/** @param {import("@minecraft/server").Player} player */
function* loadVariants(player) {
  yield* loadDataValues(player);
  // The player may have left while the data values were made.
  if (player.isValid) loadBlockStates(player);
}

/** @param {import("@minecraft/server").Player} player */
function* loadDataValues(player) {
  for (const [id, count] of Object.entries(DATA_COUNTS)) {
    const name = id.slice(id.indexOf(":") + 1);
    for (let start = 0; start < count; start += CHEST_SIZE) {
      if (!player.isValid) return;
      const table = `chestui_examples/variants/${name}_${start / CHEST_SIZE}`;
      takeFromLootTable(player, table, (item, slot) =>
        variants.set(`${id}#${start + slot}`, item),
      );
      yield;
    }
  }
}

/**
 * Fills a chest minecart from a loot table and hands each item out. The minecart is gone again in the same tick,
 * so nobody sees it.
 * @param {import("@minecraft/server").Player} player
 * @param {string} table
 * @param {(item: ItemStack, slot: number) => void} take
 */
function takeFromLootTable(player, table, take) {
  const cart = player.dimension.spawnEntity(
    "minecraft:chest_minecart",
    player.location,
  );
  try {
    const container = cart.getComponent("minecraft:inventory")?.container;
    if (!container) return;
    cart.runCommand(`loot replace entity @s slot.inventory 0 loot "${table}"`);
    for (let slot = 0; slot < container.size; slot++) {
      const item = container.getItem(slot);
      if (item) take(item, slot);
    }
    // Emptied first, so removing it drops nothing.
    container.clearAll();
  } finally {
    cart.remove();
  }
}

/** @param {import("@minecraft/server").Player} player */
function loadBlockStates(player) {
  const keys = BLOCK_STATES.flatMap(([id]) => variantKeysOf(id));
  const chests = Math.ceil(keys.length / CHEST_SIZE);
  const { dimension } = player;
  // High above the player, where the blocks are most likely air, and saved first all the same.
  const from = {
    x: Math.floor(player.location.x),
    y: Math.min(
      Math.floor(player.location.y) + 32,
      dimension.heightRange.max - 1,
    ),
    z: Math.floor(player.location.z),
  };
  const to = { x: from.x + chests - 1, y: from.y, z: from.z };
  const manager = world.structureManager;
  manager.delete(BACKUP);
  const backup = manager.createFromWorld(BACKUP, dimension, from, to, {
    saveMode: StructureSaveMode.Memory,
    includeEntities: false,
  });
  try {
    manager.place(STRUCTURE, dimension, from);
    keys.forEach((key, index) => {
      const chest = dimension.getBlock({
        x: from.x + Math.floor(index / CHEST_SIZE),
        y: from.y,
        z: from.z,
      });
      const container = chest?.getComponent("minecraft:inventory")?.container;
      const item = container?.getItem(index % CHEST_SIZE);
      if (item) variants.set(key, item);
    });
    for (let x = 0; x < chests; x++) {
      dimension
        .getBlock({ x: from.x + x, y: from.y, z: from.z })
        ?.getComponent("minecraft:inventory")
        ?.container?.clearAll();
    }
  } finally {
    manager.place(backup, dimension, from);
    manager.delete(BACKUP);
  }
}

/**
 * A new stack for a key from {@link variantKeysOf}.
 * @param {string} key
 */
export function stackOf(key) {
  return variants.get(key)?.clone() ?? new ItemStack(key.split("#")[0]);
}
