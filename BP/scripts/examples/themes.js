import { ChestUI } from "../chestui.js";
import {
  backButton,
  CUSTOM_THEMES,
  filler,
  named,
  withTheme,
} from "../common.js";

// Every built-in theme and the ones from this add-on's resource pack; picking one restyles the open screen.

const THEMES = [
  "default",
  "red",
  "orange",
  "yellow",
  "lime",
  "green",
  "cyan",
  "blue",
  "purple",
  "pink",
  "brown",
  ...CUSTOM_THEMES,
];
const KEYS = /** @type {const} */ ([
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
  "A",
  "B",
  "C",
  "D",
  "E",
]);

/**
 * @param {import("@minecraft/server").Player} player
 * @param {(player: import("@minecraft/server").Player) => void} back
 */
export function openThemes(player, back) {
  const ui = new ChestUI([
    "x########",
    "##12345##",
    "##67890##",
    "##ABCDE##",
  ]).title("Themes");
  withTheme(ui, "default").item("x", backButton(), ({ player }) =>
    back(player),
  );
  THEMES.forEach((theme, index) =>
    ui.item(
      KEYS[index],
      named(filler(theme), `${theme}`),
      { label: `${theme.charAt(0).toUpperCase()}` },
      () => withTheme(ui, theme),
    ),
  );
  ui.show(player);
}
