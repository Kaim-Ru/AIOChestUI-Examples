import { BlockTypes, ItemStack } from "@minecraft/server";

// Puts items into an order close to the creative inventory, from what the Script API can tell about them:
// a group first (blocks, tools, armour, food, the rest), then a family such as "wool" or "planks", then a variant such as "red".
// Families are compared by their last word first, so all stairs, slabs or spawn eggs come together, as in the creative inventory,
// and the items that share that word form a collapsible group there.

/** The groups, in the order they are shown. */
const GROUPS = /** @type {const} */ ([
  "block",
  "tool",
  "armor",
  "food",
  "other",
]);

// Variants in creative order. Longer names come first in each list, so "light_gray" is not read as "gray".
const COLORS = [
  "white",
  "light_gray",
  "gray",
  "black",
  "brown",
  "red",
  "orange",
  "yellow",
  "lime",
  "green",
  "cyan",
  "light_blue",
  "blue",
  "purple",
  "magenta",
  "pink",
];
const WOODS = [
  "oak",
  "spruce",
  "birch",
  "jungle",
  "acacia",
  "dark_oak",
  "mangrove",
  "cherry",
  "pale_oak",
  "bamboo",
  "crimson",
  "warped",
];
// Only for tools and armour, since "stone" or "iron" in other names is the thing itself, as in "stone_bricks".
const MATERIALS = [
  "leather",
  "wooden",
  "stone",
  "chainmail",
  "copper",
  "iron",
  "golden",
  "diamond",
  "netherite",
];

const ARMOR = /_(helmet|chestplate|leggings|boots)$/;

/** @typedef {{ name: string, ids: string[] }} ItemGroup */

/**
 * The IDs sorted as {@link sortItems} does, cut into runs that share the first word of their family key.
 * A generator for system.runJob, which pauses every 100 items.
 * @param {string[]} ids
 * @param {(id: string) => (typeof GROUPS)[number]} groupOf
 * @returns {Generator<void, ItemGroup[]>}
 */
export function* groupItems(ids, groupOf = groupOfItem) {
  /** @type {ItemGroup[]} */
  const groups = [];
  const sorted = yield* sortItems(ids, groupOf);
  for (const { id, key } of sorted) {
    const name = `${key.group} ${key.family.split(" ")[0]}`;
    const last = groups.at(-1);
    if (last?.name === name) last.ids.push(id);
    else groups.push({ name, ids: [id] });
  }
  return groups;
}

/**
 * The IDs with their sort keys, sorted into groups, then families, then variants.
 * @param {string[]} ids
 * @param {(id: string) => (typeof GROUPS)[number]} groupOf
 * @returns {Generator<void, { id: string, key: SortKey }[]>}
 */
export function* sortItems(ids, groupOf = groupOfItem) {
  /** @type {{ id: string, key: SortKey, order: string, name: string }[]} */
  const entries = [];
  for (const [index, id] of ids.entries()) {
    const group = groupOf(id);
    const { family, variant } = familyOf(id, group);
    const key = {
      group: GROUPS.indexOf(group),
      family: lastWordFirst(family),
      variant,
    };
    entries.push({ id, key, order: numbered(key.family), name: numbered(id) });
    if (index % 100 === 99) yield;
  }
  // Plain comparison of strings made once per item, which is far faster here than localeCompare.
  const byText = (/** @type {string} */ a, /** @type {string} */ b) =>
    a < b ? -1 : a > b ? 1 : 0;
  entries.sort(
    (a, b) =>
      a.key.group - b.key.group ||
      byText(a.order, b.order) ||
      a.key.variant - b.key.variant ||
      byText(a.name, b.name),
  );
  return entries.map(({ id, key }) => ({ id, key }));
}

/** @typedef {{ group: number, family: string, variant: number }} SortKey */

// Pads the numbers in an ID, so light_block_2 comes before light_block_10.
const numbered = (/** @type {string} */ id) =>
  id.replace(/\d+/g, (digits) => digits.padStart(4, "0"));

// Music discs end in their song's name and elements in their number, so they are kept together by their start instead.
const PREFIX_FAMILIES = ["music_disc_", "element_"];

/** @param {string} family */
function lastWordFirst(family) {
  const prefix = PREFIX_FAMILIES.find((start) => family.startsWith(start));
  if (prefix) return `${prefix} ${family}`;
  const words = family.split("_");
  return `${words.at(-1)} ${words.slice(0, -1).join("_")}`;
}

/** @param {string} id */
function groupOfItem(id) {
  if (BlockTypes.get(id)) return "block";
  const item = new ItemStack(id);
  if (ARMOR.test(id) || id === "minecraft:elytra") return "armor";
  if (item.getComponent("minecraft:durability")) return "tool";
  if (item.getComponent("minecraft:food")) return "food";
  return "other";
}

/**
 * The name without its variant word, and the variant's place; names without one come first in their family.
 * @param {string} id
 * @param {(typeof GROUPS)[number]} group
 */
function familyOf(id, group) {
  const name = id.slice(id.indexOf(":") + 1);
  const lists = [COLORS, WOODS];
  if (group === "tool" || group === "armor") lists.push(MATERIALS);
  let place = 0;
  for (const list of lists) {
    for (const word of longestFirst(list)) {
      const family = withoutWord(name, word);
      if (family) return { family, variant: place + list.indexOf(word) + 1 };
    }
    place += list.length;
  }
  return { family: name, variant: 0 };
}

/** @type {Map<string[], string[]>} */
const longestFirstLists = new Map();

/** The words of `list`, longest first, so "light_gray" is tried before "gray"; sorted once per list. */
function longestFirst(/** @type {string[]} */ list) {
  let sorted = longestFirstLists.get(list);
  if (!sorted) {
    sorted = [...list].sort((a, b) => b.length - a.length);
    longestFirstLists.set(list, sorted);
  }
  return sorted;
}

/**
 * The name with `word` taken out where it stands as whole parts, or undefined when it is not there or is the whole name.
 * @param {string} name
 * @param {string} word
 */
function withoutWord(name, word) {
  const parts = `_${name}_`.split(`_${word}_`);
  if (parts.length < 2) return undefined;
  const rest = parts.join("_").replace(/^_+|_+$/g, "");
  return rest || undefined;
}
