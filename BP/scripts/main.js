import { Player, system, world } from "@minecraft/server";
import { openHub } from "./hub.js";

// Use a clock, or run /scriptevent examples:open, to open the examples.

world.afterEvents.itemUse.subscribe(({ source, itemStack }) => {
  if (itemStack.typeId === "minecraft:clock") openHub(source);
});

system.afterEvents.scriptEventReceive.subscribe(
  ({ id, sourceEntity }) => {
    if (id === "examples:open" && sourceEntity instanceof Player)
      openHub(sourceEntity);
  },
  { namespaces: ["examples"] },
);
