import { Player, system, world } from "@minecraft/server";
import { openAllItems, prepareAllItems } from "./examples/allItems.js";
import { prepareVariants } from "./examples/itemVariants.js";
import { openHub } from "./hub.js";

// Use a clock, or run /scriptevent examples:open, to open the examples. A compass opens every item of the world.

// The compass screen works out its list of every item in the background, so it opens at once.
world.afterEvents.worldLoad.subscribe(() => prepareAllItems());
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
  if (initialSpawn) prepareVariants(player);
});

world.afterEvents.itemUse.subscribe(({ source, itemStack }) => {
  if (itemStack.typeId === "minecraft:clock") openHub(source);
  if (itemStack.typeId === "minecraft:compass") openAllItems(source);
});

system.afterEvents.scriptEventReceive.subscribe(
  ({ id, sourceEntity }) => {
    if (id === "examples:open" && sourceEntity instanceof Player)
      openHub(sourceEntity);
  },
  { namespaces: ["examples"] },
);
