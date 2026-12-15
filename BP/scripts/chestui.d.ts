import { Entity, ItemStack, Player } from "@minecraft/server";
/**
 * Why a screen closed. `"Replaced"` means another ChestUI was opened for the player,
 * and `"OpenFailed"` that the screen could not be opened; the others come from VirtualContainer.
 */
type ChestUICloseReason = "PlayerClosed" | "PlayerDied" | "PlayerLeft" | "PlayerSpectating" | "ServerClosed" | "Replaced" | "OpenFailed";
/** The longest `label` in UTF-8 bytes. */
export declare const MAX_LABEL_BYTES: number;
/** The farthest `labelOffset` moves a label, in pixels; the RP reads each offset plus this as two digits. */
export declare const MAX_LABEL_OFFSET = 49;
/** The point of the slot that the same point of the label sits on. */
type LabelAlign = "bottom_right" | "top_right" | "bottom_left" | "top_left" | "center";
/** Options for a display slot, which shows an item that players cannot take. */
interface DisplaySlotOptions {
  input?: false;
  /**
   * Text shown in the count area instead of the amount, up to {@link MAX_LABEL_BYTES} UTF-8 bytes.
   * An item without a name tag shows its default name in the tooltip.
   */
  label?: string;
  /** Ignores clicks and focus, while still showing the tooltip. */
  disabled?: boolean;
  /** Shows the tooltip on hover or tap. Defaults to true. */
  tooltip?: boolean;
  /** Hides the item until the player lets go of the button, so a pressed button can be drawn behind it. Touch does not use this. */
  hideWhilePressed?: boolean;
  /**
   * Makes the slot a button of `[width, height]` slots around itself, up to 9 wide and 6 high, for an item drawn that large.
   * It lies over the slots it reaches, which cannot be clicked there, and hides while pressed as with `hideWhilePressed`.
   * It spreads the same distance to every side, so an even number ends halfway across slots; a theme that moves the slot
   * by 9 pixels (`$chestui_slot_<n>_x` and `_y`) lines it up with them.
   * Does nothing while `disabled`.
   */
  buttonSize?: readonly [number, number];
  /** Draws the label with a shadow, as item counts have. Defaults to true. */
  labelShadow?: boolean;
  /**
   * Which point of the slot the label is lined up with, by the same point of the label: `"bottom_right"` (the count's place,
   * the default), `"top_right"`, `"bottom_left"`, `"top_left"` or `"center"`.
   */
  labelAlign?: LabelAlign;
  /** Moves the label from where `labelAlign` puts it by `[x, y]` pixels, right and down; whole numbers from -{@link MAX_LABEL_OFFSET} to {@link MAX_LABEL_OFFSET}. */
  labelOffset?: readonly [number, number];
  /** The sound ID played to the player who clicks, `"random.click"` unless set; `false` plays nothing. */
  sound?: string | false;
}
/** Options for an input slot, which players can put items into and take them out of; the item is what it starts with. */
interface InputSlotOptions {
  input: true;
}
type SlotOptions = DisplaySlotOptions | InputSlotOptions;
/** 1-6 rows of 9 characters; each character is a key, `" "` an empty slot and `"_"` an empty input slot. */
type ChestUIRows = readonly string[];
/** One layout, or named layouts that `ChestUI.layout` switches between. */
type ChestUILayouts = ChestUIRows | {
  readonly [name: string]: ChestUIRows;
};
type CharsOf<S extends string> = string extends S ? string : S extends `${infer Head}${infer Rest}` ? (Head extends " " ? never : Head) | CharsOf<Rest> : never;
type RowsOf<L> = L extends ChestUIRows ? L : L[keyof L];
/** The keys the layouts use. */
type ChestUIKey<L extends ChestUILayouts> = CharsOf<RowsOf<L>[number] & string>;
/** The names of the layouts; none when there is only one. */
type ChestUILayoutName<L extends ChestUILayouts> = L extends ChestUIRows ? never : keyof L & string;
interface ChestUIClickEvent {
  ui: ChestUI;
  player: Player;
  key: string;
  slot: number;
}
interface ChestUIInputEvent {
  ui: ChestUI;
  player: Player;
  key: string;
  slot: number;
  /** What the slot holds now. */
  item?: ItemStack;
}
interface ChestUICloseEvent {
  ui: ChestUI;
  /** Missing when the player has left the world. */
  player?: Player;
  playerId: string;
  reason: ChestUICloseReason;
}
/**
 * An ID lets `/chestui:open <players> <id>` open the UI.
 * A saved UI stays after its last viewer closes it and after the world closes; only a UI with an ID can be saved.
 * Making a ChestUI with the ID of a UI that is still there takes that one over:
 * its input slots keep what they hold, and everything the script does not set stays as it was.
 * Only one ChestUI in a script can use an ID at a time, so making a second one throws until the first is removed.
 */
type ChestUIOptions = {
  id?: undefined;
  saved?: false;
} | {
  id: string;
  saved?: boolean;
};
type AnyLayoutsSoBareChestUIAcceptsEveryChestUI = any;
type ClickHandler = (event: ChestUIClickEvent) => void;
type InputHandler = (event: ChestUIInputEvent) => void;
type CloseHandler = (event: ChestUICloseEvent) => void;
/**
 * A clickable chest screen, written the way ActionFormData is.
 * Every method can also be called while the screen is open; changes in the same tick reopen the screen at most once.
 * All viewers share the same input slots.
 *
 * - A layout is 1-6 rows of 9 characters, and each character is a key that {@link ChestUI.item} defines.
 * - `" "` is an empty slot that nothing can be put into.
 * - `"_"` starts out as an empty input slot.
 * - Unless saved, the UI is removed once its last viewer closes it, and showing it again throws.
 *
 * @example
 * const ui = new ChestUI({
 *   main: ["a   b   >", "s________"],
 *   more: ["<   c    ", "s________"],
 * })
 *   .title("Shop")
 *   .layout("main")
 *   .item("a", new ItemStack("minecraft:diamond"), { label: "x64" })
 *   .item("s", new ItemStack("minecraft:iron_sword"), { input: true })
 *   .item(">", new ItemStack("minecraft:arrow"), () => ui.layout("more"))
 *   .item("<", new ItemStack("minecraft:arrow"), () => ui.layout("main"))
 *   .onClose(({ player }) => player && ui.returnInputItems(player));
 * ui.show(player);
 */
export declare class ChestUI<const L extends ChestUILayouts = AnyLayoutsSoBareChestUIAcceptsEveryChestUI> {
  /** The ID that `/chestui:open` and the `chestui:id:<id>` tag of the UI entity use. */
  readonly id: string;
  private readonly layouts;
  private readonly saved;
  private lifecycle;
  private rows?;
  private currentTitle?;
  private currentTheme?;
  private readonly definitions;
  private assignedEntity?;
  /** The chestui:ui entity of this UI while it exists; its inventory holds the slots, and writing to it changes the screen. */
  get entity(): Entity | undefined;
  private readonly shownPlayerIdsNotYetClosed;
  private clickHandler?;
  private inputHandler?;
  private closeHandler?;
  private readonly keyClickHandlers;
  private readonly keyInputHandlers;
  /** With one layout it is used at once; with named layouts, choose one with {@link ChestUI.layout} before showing. */
  constructor(layouts: L, options?: ChestUIOptions);
  /** The heading; write a translation key as `%key`, such as `"%container.inventory"`, to show it translated. */
  title(text: string): this;
  /**
   * The background, `"default"` unless set.
   * Built in: default, red, orange, yellow, lime, green, cyan, blue, purple, pink and brown; resource packs can add more.
   */
  theme(name: string): this;
  /** Switches to one of the named layouts; slots that are input slots before and after keep what they hold. */
  layout(name: ChestUILayoutName<L>): this;
  /**
   * Sets what every slot with `key` is: the item shown in a display slot, or the item an input slot starts with.
   * The slots change at once, so an input slot loses what it held.
   * The handler runs before the one of {@link ChestUI.onClick} or {@link ChestUI.onInput}:
   * on a click for a display slot, and on a change for an input slot.
   */
  item(key: ChestUIKey<L>, item?: ItemStack, onClick?: ClickHandler): this;
  item(key: ChestUIKey<L>, item: ItemStack | undefined, options: DisplaySlotOptions, onClick?: ClickHandler): this;
  item(key: ChestUIKey<L>, item: ItemStack | undefined, options: InputSlotOptions, onInput?: InputHandler): this;
  item(key: ChestUIKey<L>, item: ItemStack | undefined, options: SlotOptions): this;
  /** Sets the one click handler for every key, replacing the previous one; disabled and empty slots never fire it. */
  onClick(handler: ClickHandler): this;
  /** Sets the one handler for changes to input slots, replacing the previous one. */
  onInput(handler: InputHandler): this;
  /**
   * Sets the one handler called once per viewer whenever their screen closes or fails to show.
   * Unless saved, the UI is removed with its input slots after its last viewer's handler, so return their items here.
   */
  onClose(handler: CloseHandler): this;
  /** Shows the screen; the player's current ChestUI screen is reused when the title, theme and rows match. */
  show(player: Player): this;
  /** Closes the screen for `player`, or for every viewer when omitted. */
  close(player?: Player): this;
  /**
   * Clicks `slot` for `player` as if they had: the item vanishes for a moment, the sound plays and onClick fires.
   * An empty slot only plays the sound.
   * Does nothing unless the player has this screen open and the slot is a clickable display slot.
   */
  click(player: Player, slot: number): this;
  /**
   * Closes the screen for every viewer without calling onClose and removes the UI with its input slots.
   * Only a saved UI needs this; any other is removed once its last viewer closes it.
   */
  dispose(): void;
  /** Whether `player` has this screen open now. */
  isOpenFor(player: Player): boolean;
  /** Returns what the input slots hold, by slot; with `key`, only that key's slots. */
  getInputItems(key?: string): Map<number, ItemStack>;
  /** Empties the input slots, or only `key`'s, and returns what they held. */
  takeInputItems(key?: string): ItemStack[];
  /** Empties the input slots, or only `key`'s, into `player`'s inventory; what does not fit drops at their feet. */
  returnInputItems(player: Player, key?: string): this;
  private assignEntity;
  private reportClosedBeforeOpening;
  private requestOpen;
  private assertAlive;
  private define;
  private setRows;
  private isStillViewed;
  private removeIfNoLongerViewed;
  private slots;
  private dispatch;
  private handleClose;
  private handleClick;
  private handleInput;
}
export type { ChestUIClickEvent, ChestUICloseEvent, ChestUICloseReason, ChestUIInputEvent, ChestUIKey, ChestUILayoutName, ChestUILayouts, ChestUIOptions, ChestUIRows, DisplaySlotOptions, InputSlotOptions, LabelAlign, SlotOptions };