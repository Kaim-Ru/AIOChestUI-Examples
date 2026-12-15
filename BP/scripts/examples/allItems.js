import { ItemStack, ItemTypes, system } from "@minecraft/server";
import { ChestUI } from "../chestui.js";
import { give } from "../common.js";
import { HIDDEN_ITEMS } from "./hiddenItems.js";
import { groupItems } from "./itemOrder.js";
import { javaCreativeGroups } from "./javaCreativeOrder.js";
import { prepareVariants, stackOf, variantKeysOf } from "./itemVariants.js";

// Every item of the world, 45 to a page, like the creative inventory. A click gives a full stack.
// Related items share a group, shown as its first item with a "+" in the count's place; clicking it opens the group in place, and "-" closes it.
// The allitems theme draws the bottom row, so its "#" slots stay empty, and the page buttons pressed under the real ones.

/** One key for each of the 45 item slots, filled row by row; none is a key of the bottom row. */
const KEYS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghi"];
const LAYOUT = [
  "ABCDEFGHI",
  "JKLMNOPQR",
  "STUVWXYZ0",
  "123456789",
  "abcdefghi",
  "<###p###>",
];

// Drawn over the slots around it, so it would cover its neighbours here.
const LEFT_OUT = ["chestui:slot_blocker_big_3x3"];

/** @type {import("./itemOrder.js").ItemGroup[] | undefined} */
let itemGroups;
let preparing = false;

/**
 * Starts working out the list in the background, a little in each tick, since all of it at once
 * would hold the game up for a moment. Call it once the world has loaded.
 */
export function prepareAllItems() {
  if (preparing) return;
  preparing = true;
  system.runJob(buildItemGroups());
}

/**
 * Every item that can be made into an ItemStack, in groups:
 * first in the order of the Java creative inventory, then what Java does not have, such as items of add-ons
 * and the hidden ones that getAll() leaves out. An item with variants, such as a bed, is replaced by all of them.
 */
function* buildItemGroups() {
  const listed = ItemTypes.getAll().map(({ id }) => id);
  /** @type {string[]} */
  const ids = [];
  for (const [index, id] of [
    ...new Set([...listed, ...HIDDEN_ITEMS]),
  ].entries()) {
    if (!LEFT_OUT.includes(id) && canMakeStack(id)) ids.push(id);
    if (index % 200 === 199) yield;
  }
  const javaGroups = (yield* javaCreativeGroups(new Set(ids))).map(
    (group, index) => ({ name: `java ${index}`, ids: group }),
  );
  const placed = new Set(javaGroups.flatMap((group) => group.ids));
  const otherGroups = yield* groupItems(ids.filter((id) => !placed.has(id)));
  itemGroups = [...javaGroups, ...otherGroups].map((group) => ({
    ...group,
    ids: group.ids.flatMap(variantKeysOf),
  }));
}

/**
 * What the slots show in turn: an item, or the head of a group of two or more, followed by its items while open.
 * @typedef {{ id: string, group?: import("./itemOrder.js").ItemGroup }} Entry
 * @param {Set<string>} openGroups
 * @returns {Entry[]}
 */
function entriesOf(
  /** @type {import("./itemOrder.js").ItemGroup[]} */ groups,
  openGroups,
) {
  return groups.flatMap((group) => {
    if (group.ids.length < 2) return [{ id: group.ids[0] }];
    const head = { id: group.ids[0], group };
    if (!openGroups.has(group.name)) return [head];
    return [head, ...group.ids.map((id) => ({ id }))];
  });
}

// Some registered types, such as air, cannot be made into an item.
function canMakeStack(/** @type {string} */ id) {
  try {
    new ItemStack(id);
    return true;
  } catch {
    return false;
  }
}

/** @param {import("@minecraft/server").Player} player */
export function openAllItems(player) {
  prepareAllItems();
  prepareVariants(player);
  const groups = itemGroups;
  if (!groups) {
    player.sendMessage(
      "§7All Items is still getting ready. Try again in a moment.",
    );
    return;
  }
  /** @type {Set<string>} */
  const openGroups = new Set();
  let entries = entriesOf(groups, openGroups);
  const pageCount = () => Math.ceil(entries.length / KEYS.length);
  let page = 0;
  const ui = new ChestUI(LAYOUT)
    .title("All Items")
    .theme("allitems")
    .item("#", undefined, { disabled: true, tooltip: false });
  const turn = (/** @type {number} */ by) => {
    page = (page + by + pageCount()) % pageCount();
    showPage();
  };
  ui.item(
    "<",
    new ItemStack("chestui_examples:page_previous"),
    { hideWhilePressed: true },
    () => turn(-1),
  ).item(
    ">",
    new ItemStack("chestui_examples:page_next"),
    { hideWhilePressed: true },
    () => turn(1),
  );

  const showPage = () => {
    KEYS.forEach((key, index) => {
      const entry = entries[page * KEYS.length + index];
      const slot =
        /** @type {import("../chestui.js").ChestUIKey<typeof LAYOUT>} */ (key);
      if (!entry) {
        ui.item(slot, undefined, { disabled: true, tooltip: false });
        return;
      }
      const { id, group } = entry;
      if (group) {
        const open = openGroups.has(group.name);
        const head = stackOf(id);
        head.setLore([
          `§7${group.ids.length} items; click to ${open ? "close" : "open"}`,
        ]);
        ui.item(
          slot,
          head,
          { label: open ? "§e-" : "§e+", labelShadow: false },
          () => toggle(group.name),
        );
        return;
      }
      ui.item(slot, stackOf(id), ({ player }) => {
        const stack = stackOf(id);
        stack.amount = Math.min(64, stack.maxAmount);
        give(player, [stack]);
      });
    });
    ui.item("p", new ItemStack("chestui:dummyitem"), {
      label: `§f§l${page + 1}/${pageCount()}`,
      labelShadow: false,
      labelAlign: "center",
      disabled: true,
      tooltip: false,
    });
  };
  // Opening or closing changes how many pages there are, so the page is kept within them.
  const toggle = (/** @type {string} */ name) => {
    if (!openGroups.delete(name)) openGroups.add(name);
    entries = entriesOf(groups, openGroups);
    page = Math.min(page, pageCount() - 1);
    showPage();
  };
  showPage();
  ui.show(player);
}
