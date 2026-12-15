import { EntityComponentTypes, Player, system, world } from "@minecraft/server";
// src/shared/compat.ts
/** `isValid` is a method in 1.x and a property from 2.0. */
function isValid(entity) {
	const member = entity.isValid;
	return typeof member === "function" ? member.call(entity) : member === true;
}
/** `system.sendScriptEvent` exists from 1.18; before that the command does the same. */
function sendScriptEvent(id, message) {
	const { sendScriptEvent } = system;
	if (sendScriptEvent) sendScriptEvent.call(system, id, message);
	else world.getDimension("overworld").runCommand(`scriptevent ${id} ${message}`);
}
/** 2.x types `spawnEntity` to vanilla IDs unless given a type argument, which 1.x does not take. */
function spawnEntity(id, location) {
	const dimension = world.getDimension("overworld");
	return dimension.spawnEntity.call(dimension, id, location);
}
/** 1.x types `getComponent` as a plain component. */
function inventoryOf(entity) {
	const container = entity.getComponent(EntityComponentTypes.Inventory)?.container;
	if (!container) throw new Error(`${entity.typeId} has no inventory.`);
	return container;
}
/** `isChunkLoaded` exists from 2.3; `getBlock` gives nothing or throws in a chunk that is not loaded. */
function isChunkLoaded(location) {
	try {
		return world.getDimension("overworld").getBlock(location) !== void 0;
	} catch {
		return false;
	}
}
// src/shared/bus.ts
const REQUEST_EVENT = "chestui:request";
const scriptEventBus = {
	request(request) {
		sendScriptEvent(REQUEST_EVENT, JSON.stringify(request));
	},
	listen(handler) {
		system.afterEvents.scriptEventReceive.subscribe(({ id, message }) => {
			if (id === "chestui:event") handler(JSON.parse(message));
		}, { namespaces: ["chestui"] });
	}
};
// src/chestui/connection.ts
let bus;
/** Routes each message from the host to the ChestUI with its ID. */
const dispatchers = /* @__PURE__ */ new Map();
function useBus(next) {
	bus = next;
	bus.listen((message) => dispatchers.get(message.ui)?.(message));
}
function getBus() {
	if (!bus) throw new Error("ChestUI is not connected to the host.");
	return bus;
}
function assertRows(rows) {
	if (rows.length < 1 || rows.length > 6) throw new Error(`A layout needs 1-6 rows.`);
	for (const [index, row] of rows.entries()) if (row.length !== 9) throw new Error(`Layout row ${index} must be 9 characters long, not ${row.length}.`);
}
function assertKey(key) {
	if (key.length !== 1 || key === " ") throw new Error(`Invalid key "${key}": use one character other than a space.`);
}
function keyAt(rows, slot) {
	return rows[Math.floor(slot / 9)]?.[slot % 9] ?? " ";
}
function slotsOf(rows, key) {
	return allSlots(rows).filter((slot) => keyAt(rows, slot) === key);
}
function allSlots(rows) {
	return [...Array(rows.length * 9).keys()];
}
// src/shared/text.ts
function utf8Length(text) {
	let length = 0;
	for (const ch of text) {
		const code = ch.codePointAt(0);
		length += code < 128 ? 1 : code < 2048 ? 2 : code < 65536 ? 3 : 4;
	}
	return length;
}
/** The longest `label` in UTF-8 bytes. */
const MAX_LABEL_BYTES = 99 - utf8Length("§r");
/** The farthest `labelOffset` moves a label, in pixels; the RP reads each offset plus this as two digits. */
const MAX_LABEL_OFFSET = 49;
const LABEL_ALIGNS = [
	"bottom_right",
	"top_right",
	"bottom_left",
	"top_left",
	"center"
];
function assertSlotOptions(options) {
	if (options.input) assertInputSlotOptions(options);
	else assertDisplaySlotOptions(options);
}
function assertInputSlotOptions(options) {
	if (Object.entries(options).some(([name, value]) => name !== "input" && value !== void 0)) throw new Error("label, labelShadow, labelAlign, labelOffset, disabled, tooltip, hideWhilePressed, buttonSize and sound only apply to display slots, not to input slots.");
}
function assertDisplaySlotOptions(options) {
	const { label, labelAlign, labelOffset, buttonSize } = options;
	if (label !== void 0 && utf8Length(label) > MAX_LABEL_BYTES) throw new Error(`label must be at most ${MAX_LABEL_BYTES} UTF-8 bytes.`);
	if (labelAlign !== void 0 && !LABEL_ALIGNS.includes(labelAlign)) throw new Error(`labelAlign must be one of ${LABEL_ALIGNS.join(", ")}.`);
	const isOffsetInRange = (value) => Number.isInteger(value) && Math.abs(value) <= 49;
	if (labelOffset !== void 0 && !(labelOffset.length === 2 && labelOffset.every(isOffsetInRange))) throw new Error(`labelOffset must be two whole numbers from -49 to 49.`);
	if (buttonSize !== void 0 && !isButtonSize(buttonSize)) throw new Error(`buttonSize must be [width, height] in whole slots, up to 9 wide and 6 high.`);
}
function isButtonSize(size) {
	const [width = 0, height = 0] = size;
	const isCount = (value, max) => Number.isInteger(value) && value >= 1 && value <= max;
	return size.length === 2 && isCount(width, 9) && isCount(height, 6);
}
// src/shared/displayItem.ts
const MAX_LORE_LINES = 19;
function assertDisplayLore(lore) {
	if (lore.length > MAX_LORE_LINES) throw new Error(`Display items can have at most ${MAX_LORE_LINES} lore lines.`);
}
// src/shared/players.ts
function playerById(id) {
	const entity = world.getEntity(id);
	return entity instanceof Player ? entity : void 0;
}
const THEME_NAME = /^[a-z0-9]{1,16}$/;
function isTheme(name) {
	return THEME_NAME.test(name) && !name.includes("rcht");
}
function assertTheme(name) {
	if (!isTheme(name)) throw new Error(`Invalid theme "${name}": use 1-16 lowercase letters or digits, without "rcht".`);
}
function themeToken(name) {
	return `§r§c§h§t${[...name].map((character) => `§${character}`).join("")}§r`;
}
function assertTitle(title, theme) {
	if (utf8Length(title + themeToken(theme)) > 256) throw new Error(`title must be at most 256 UTF-8 bytes including the theme token.`);
}
// src/shared/slotTags.ts
const SLOT_TAG = /^chestui:(?<slot>\d+):(?<name>input|disabled|notooltip|noshadow|hidepressed|size|align|offset|label|sound)(?::(?<value>[\s\S]*))?$/;
const DEFAULT_SOUND = "random.click";
const slotTagPrefix = (slot) => `chestui:${slot}:`;
/** The flags of every slot; tags that are not about slots are ignored. */
function parseSlotTags(tags) {
	const flags = Array.from({ length: 54 }, defaultSlotFlags);
	for (const tag of tags) {
		const { slot, name, value } = tag.match(SLOT_TAG)?.groups ?? {};
		const slotFlags = flags[Number(slot)];
		if (slotFlags) applySlotTag(slotFlags, name, value);
	}
	return flags;
}
function defaultSlotFlags() {
	return {
		input: false,
		disabled: false,
		tooltip: true,
		labelShadow: true,
		hideWhilePressed: false,
		buttonSize: [1, 1],
		labelAlign: "bottom_right",
		labelOffset: [0, 0],
		sound: DEFAULT_SOUND
	};
}
function applySlotTag(flags, name, value = "") {
	switch (name) {
		case "input":
			flags.input = true;
			break;
		case "disabled":
			flags.disabled = true;
			break;
		case "notooltip":
			flags.tooltip = false;
			break;
		case "noshadow":
			flags.labelShadow = false;
			break;
		case "hidepressed":
			flags.hideWhilePressed = true;
			break;
		case "size":
			flags.buttonSize = parseButtonSize(value);
			break;
		case "align":
			flags.labelAlign = parseLabelAlign(value);
			break;
		case "offset":
			flags.labelOffset = parseOffset(value);
			break;
		case "label":
			flags.label = value;
			break;
		case "sound": flags.sound = value;
	}
}
function parseLabelAlign(text) {
	return LABEL_ALIGNS.find((align) => align === text) ?? "bottom_right";
}
function parseOffset(text) {
	const [x, y] = text.split(",").map((part) => Math.round(Number(part)) || 0);
	const clamp = (value = 0) => Math.max(-49, Math.min(49, value));
	return [clamp(x), clamp(y)];
}
function parseButtonSize(text) {
	const [width = 1, height = 1, ...rest] = text.split(",").map(Number);
	return isButtonSize([
		width,
		height,
		...rest
	]) ? [width, height] : [1, 1];
}
/** The tags that {@link parseSlotTags} reads `options` of `slot` back from. */
function slotTagsOf(slot, options) {
	return settingsOf(options).map((setting) => slotTagPrefix(slot) + setting);
}
function settingsOf(options) {
	if (options.input) return ["input"];
	const { disabled, tooltip, labelShadow, hideWhilePressed, buttonSize, labelAlign, labelOffset, sound, label } = options;
	const settings = [];
	if (disabled) settings.push("disabled");
	if (tooltip === false) settings.push("notooltip");
	if (labelShadow === false) settings.push("noshadow");
	if (hideWhilePressed) settings.push("hidepressed");
	if (buttonSize) settings.push(`size:${buttonSize.join(",")}`);
	if (labelAlign) settings.push(`align:${labelAlign}`);
	if (labelOffset) settings.push(`offset:${labelOffset.join(",")}`);
	if (sound !== void 0) settings.push(`sound:${sound || ""}`);
	if (label !== void 0) settings.push(`label:${label}`);
	return settings;
}
// src/shared/uiEntityOperations.ts
const UI_ENTITY = "chestui:ui";
const UI_ENTITY_LOCATION = {
	x: 8,
	y: 310,
	z: 8
};
const SAVED_TAG = "chestui:saved";
const ID_PREFIX = "chestui:id:";
const THEME_PREFIX = "chestui:theme:";
const ROWS_PREFIX = "chestui:rows:";
const LAYOUT_PREFIX = "chestui:layout:";
const VIEWER_PREFIX = "chestui:viewer:";
const LOCATION_CHECK_TICKS = 10;
const locationLoaded = new Promise((resolve) => {
	const check = () => {
		if (isChunkLoaded(UI_ENTITY_LOCATION)) resolve();
		else system.runTimeout(check, LOCATION_CHECK_TICKS);
	};
	system.run(check);
});
function whenLocationLoaded(run) {
	locationLoaded.then(() => system.run(run));
}
function spawnUIEntity(id) {
	const entity = spawnEntity(UI_ENTITY, UI_ENTITY_LOCATION);
	entity.addTag(ID_PREFIX + id);
	return entity;
}
/** Hands over the UI entity with `id`, made when there is none yet. */
function findOrSpawnUIEntity(id, found) {
	whenLocationLoaded(() => found(findUIEntity(id) ?? spawnUIEntity(id)));
}
function findUIEntity(id) {
	return queryUIEntities([ID_PREFIX + id])[0];
}
function queryUIEntities(tags) {
	return world.getDimension("overworld").getEntities({
		type: UI_ENTITY,
		tags
	});
}
function tagValue(entity, prefix) {
	return entity.getTags().find((tag) => tag.startsWith(prefix))?.slice(prefix.length);
}
function removeTags(entity, prefix) {
	for (const tag of entity.getTags()) if (tag.startsWith(prefix)) entity.removeTag(tag);
}
function setTagValue(entity, prefix, value) {
	removeTags(entity, prefix);
	entity.addTag(prefix + value);
}
function writeFlag(entity, tag, value) {
	if (value) entity.addTag(tag);
	else entity.removeTag(tag);
}
function writeSaved(entity, saved) {
	writeFlag(entity, SAVED_TAG, saved);
}
function clearViewers(entity) {
	removeTags(entity, VIEWER_PREFIX);
}
function isViewer(entity, playerName) {
	return entity.hasTag(VIEWER_PREFIX + playerName);
}
function hasViewers(entity) {
	return tagValue(entity, VIEWER_PREFIX) !== void 0;
}
function writeTitle(entity, title) {
	entity.nameTag = title;
}
function writeTheme(entity, theme) {
	setTagValue(entity, THEME_PREFIX, theme);
}
function readSlotFlags(entity) {
	return parseSlotTags(entity.getTags());
}
function writeSlotTags(entity, slot, options) {
	removeTags(entity, slotTagPrefix(slot));
	for (const tag of slotTagsOf(slot, options)) entity.addTag(tag);
}
/** What a slot is until its key is defined. */
const undefinedSlot = (key) => ({ options: key === "_" ? { input: true } : {} });
/**
* Writes the slots; those that are input slots before and after keep what they hold.
* When `entity` already has this layout, slots whose key is not defined stay as they are.
*/
function writeLayout(entity, rows, definitions) {
	const layout = rows.join("");
	const hadThisLayout = tagValue(entity, LAYOUT_PREFIX) === layout;
	if (!hadThisLayout) {
		setTagValue(entity, LAYOUT_PREFIX, layout);
		setTagValue(entity, ROWS_PREFIX, String(rows.length));
	}
	const inventory = inventoryOf(entity);
	readSlotFlags(entity).forEach(({ input: wasInput }, slot) => {
		const key = keyAt(rows, slot);
		const definition = definitions.get(key);
		if (!definition && hadThisLayout) return;
		const { item, options } = definition ?? undefinedSlot(key);
		writeSlotTags(entity, slot, options);
		if (!(wasInput && options.input)) inventory.setItem(slot, item?.clone());
	});
}
function writeSlots(entity, slots, { item, options }) {
	for (const slot of slots) {
		writeSlotTags(entity, slot, options);
		inventoryOf(entity).setItem(slot, item?.clone());
	}
}
function readSlotItem(entity, slot) {
	return inventoryOf(entity).getItem(slot);
}
/** What the input slots among `slots` hold, by slot. */
function readInputItems(entity, slots) {
	const flags = readSlotFlags(entity);
	const inventory = inventoryOf(entity);
	const items = /* @__PURE__ */ new Map();
	for (const slot of slots) {
		const item = flags[slot]?.input ? inventory.getItem(slot) : void 0;
		if (item) items.set(slot, item);
	}
	return items;
}
function takeInputItems(entity, slots) {
	const items = readInputItems(entity, slots);
	const inventory = inventoryOf(entity);
	for (const slot of items.keys()) inventory.setItem(slot);
	return [...items.values()];
}
// src/shared/uiId.ts
const ID_PATTERN = /^[A-Za-z0-9_][A-Za-z0-9_\-.]{0,63}$/;
const RANDOM_ID_CHARS = 8;
const ID_RADIX = 36;
let idCount = 0;
function randomIdPart() {
	return Array.from({ length: RANDOM_ID_CHARS }, () => Math.floor(Math.random() * ID_RADIX).toString(ID_RADIX)).join("");
}
function newUIId() {
	return `_${Date.now().toString(ID_RADIX)}${(idCount++).toString(ID_RADIX)}${randomIdPart()}`;
}
function assertUIId(id) {
	if (!ID_PATTERN.test(id)) throw new Error(`Invalid ID "${id}": IDs start with a letter, digit or _ and use up to 64 letters, digits, _, - and .`);
}
// src/chestui/layouts.ts
function isSingleLayout(layouts) {
	return Array.isArray(layouts);
}
function everyLayout(layouts) {
	return isSingleLayout(layouts) ? [layouts] : Object.values(layouts);
}
// src/chestui/ChestUI.ts
function splitOptionsAndHandler(optionsOrHandler, handler) {
	if (typeof optionsOrHandler === "function") return {
		options: {},
		handler: optionsOrHandler
	};
	return {
		options: optionsOrHandler ?? {},
		handler
	};
}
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
var ChestUI = class {
	/** The chestui:ui entity of this UI while it exists; its inventory holds the slots, and writing to it changes the screen. */
	get entity() {
		return this.assignedEntity && isValid(this.assignedEntity) ? this.assignedEntity : void 0;
	}
	/** With one layout it is used at once; with named layouts, choose one with {@link ChestUI.layout} before showing. */
	constructor(layouts, options = {}) {
		this.lifecycle = "alive";
		this.definitions = /* @__PURE__ */ new Map();
		this.shownPlayerIdsNotYetClosed = /* @__PURE__ */ new Set();
		this.keyClickHandlers = /* @__PURE__ */ new Map();
		this.keyInputHandlers = /* @__PURE__ */ new Map();
		const { id, saved = false } = options;
		if (id !== void 0) {
			assertUIId(id);
			if (dispatchers.has(id)) throw new Error(`Another ChestUI in this script already uses the ID "${id}".`);
		}
		for (const rows of everyLayout(layouts)) assertRows(rows);
		this.layouts = layouts;
		this.saved = saved;
		this.id = id ?? newUIId();
		dispatchers.set(this.id, (message) => this.dispatch(message));
		findOrSpawnUIEntity(this.id, (entity) => this.assignEntity(entity));
		if (isSingleLayout(layouts)) this.setRows(layouts);
	}
	/** The heading; write a translation key as `%key`, such as `"%container.inventory"`, to show it translated. */
	title(text) {
		this.assertAlive();
		assertTitle(text, this.currentTheme ?? "default");
		this.currentTitle = text;
		if (this.entity) writeTitle(this.entity, text);
		return this;
	}
	/**
	* The background, `"default"` unless set.
	* Built in: default, red, orange, yellow, lime, green, cyan, blue, purple, pink and brown; resource packs can add more.
	*/
	theme(name) {
		this.assertAlive();
		assertTheme(name);
		assertTitle(this.currentTitle ?? "", name);
		this.currentTheme = name;
		if (this.entity) writeTheme(this.entity, name);
		return this;
	}
	/** Switches to one of the named layouts; slots that are input slots before and after keep what they hold. */
	layout(name) {
		this.assertAlive();
		if (isSingleLayout(this.layouts)) throw new Error("This ChestUI has only one layout.");
		if (!Object.hasOwn(this.layouts, name)) throw new Error(`No layout named "${name}".`);
		this.setRows(this.layouts[name]);
		return this;
	}
	item(key, item, optionsOrHandler, onClickOrInput) {
		this.assertAlive();
		assertKey(key);
		const { options, handler } = splitOptionsAndHandler(optionsOrHandler, onClickOrInput);
		assertSlotOptions(options);
		if (!options.input && item) assertDisplayLore(item.getLore());
		this.define(key, {
			item: item?.clone(),
			options: { ...options }
		});
		if (options.input) {
			this.keyClickHandlers.delete(key);
			this.keyInputHandlers.set(key, handler);
		} else {
			this.keyInputHandlers.delete(key);
			this.keyClickHandlers.set(key, handler);
		}
		return this;
	}
	/** Sets the one click handler for every key, replacing the previous one; disabled and empty slots never fire it. */
	onClick(handler) {
		this.clickHandler = handler;
		return this;
	}
	/** Sets the one handler for changes to input slots, replacing the previous one. */
	onInput(handler) {
		this.inputHandler = handler;
		return this;
	}
	/**
	* Sets the one handler called once per viewer whenever their screen closes or fails to show.
	* Unless saved, the UI is removed with its input slots after its last viewer's handler, so return their items here.
	*/
	onClose(handler) {
		this.closeHandler = handler;
		return this;
	}
	/** Shows the screen; the player's current ChestUI screen is reused when the title, theme and rows match. */
	show(player) {
		this.assertAlive();
		if (!this.rows) throw new Error("Choose a layout with layout() before showing the ChestUI.");
		this.shownPlayerIdsNotYetClosed.add(player.id);
		if (this.assignedEntity) this.requestOpen(player.id);
		return this;
	}
	/** Closes the screen for `player`, or for every viewer when omitted. */
	close(player) {
		this.assertAlive();
		if (this.assignedEntity) getBus().request({
			type: "close",
			ui: this.id,
			player: player?.id
		});
		else this.reportClosedBeforeOpening(player);
		return this;
	}
	/**
	* Clicks `slot` for `player` as if they had: the item vanishes for a moment, the sound plays and onClick fires.
	* An empty slot only plays the sound.
	* Does nothing unless the player has this screen open and the slot is a clickable display slot.
	*/
	click(player, slot) {
		this.assertAlive();
		if (this.entity) getBus().request({
			type: "click",
			ui: this.id,
			player: player.id,
			slot
		});
		return this;
	}
	/**
	* Closes the screen for every viewer without calling onClose and removes the UI with its input slots.
	* Only a saved UI needs this; any other is removed once its last viewer closes it.
	*/
	dispose() {
		if (this.lifecycle !== "alive") return;
		this.lifecycle = "disposed";
		dispatchers.delete(this.id);
		if (this.entity) {
			getBus().request({
				type: "close",
				ui: this.id
			});
			this.entity.remove();
		}
	}
	/** Whether `player` has this screen open now. */
	isOpenFor(player) {
		const { entity } = this;
		return entity ? isViewer(entity, player.name) : false;
	}
	/** Returns what the input slots hold, by slot; with `key`, only that key's slots. */
	getInputItems(key) {
		const { entity } = this;
		return entity ? readInputItems(entity, this.slots(key)) : /* @__PURE__ */ new Map();
	}
	/** Empties the input slots, or only `key`'s, and returns what they held. */
	takeInputItems(key) {
		const { entity } = this;
		return entity ? takeInputItems(entity, this.slots(key)) : [];
	}
	/** Empties the input slots, or only `key`'s, into `player`'s inventory; what does not fit drops at their feet. */
	returnInputItems(player, key) {
		const inventory = inventoryOf(player);
		for (const item of this.takeInputItems(key)) {
			const rest = inventory.addItem(item);
			if (rest) player.dimension.spawnItem(rest, player.location);
		}
		return this;
	}
	assignEntity(entity) {
		this.assignedEntity = entity;
		if (this.lifecycle !== "alive") {
			entity.remove();
			return;
		}
		writeSaved(entity, this.saved);
		clearViewers(entity);
		if (this.currentTitle !== void 0) writeTitle(entity, this.currentTitle);
		if (this.currentTheme) writeTheme(entity, this.currentTheme);
		if (this.rows) writeLayout(entity, this.rows, this.definitions);
		this.shownPlayerIdsNotYetClosed.forEach((playerId) => this.requestOpen(playerId));
	}
	reportClosedBeforeOpening(player) {
		for (const playerId of [...this.shownPlayerIdsNotYetClosed]) if (!player || player.id === playerId) this.handleClose(playerId, "ServerClosed");
	}
	requestOpen(playerId) {
		getBus().request({
			type: "open",
			ui: this.id,
			player: playerId
		});
	}
	assertAlive() {
		switch (this.lifecycle) {
			case "removedAfterClose": throw new Error("This ChestUI was removed after its last viewer closed it; make a new one, or save it to keep it.");
			case "disposed": throw new Error("This ChestUI has been disposed.");
		}
	}
	define(key, definition) {
		this.definitions.set(key, definition);
		if (this.entity && this.rows) writeSlots(this.entity, slotsOf(this.rows, key), definition);
	}
	setRows(rows) {
		this.rows = [...rows];
		if (this.entity) writeLayout(this.entity, this.rows, this.definitions);
	}
	isStillViewed() {
		if (this.shownPlayerIdsNotYetClosed.size > 0) return true;
		const { entity } = this;
		return entity ? hasViewers(entity) : false;
	}
	removeIfNoLongerViewed() {
		if (this.saved || this.lifecycle !== "alive" || this.isStillViewed()) return;
		this.lifecycle = "removedAfterClose";
		dispatchers.delete(this.id);
		this.entity?.remove();
	}
	slots(key) {
		if (!this.rows) return [];
		return key === void 0 ? allSlots(this.rows) : slotsOf(this.rows, key);
	}
	dispatch(message) {
		switch (message.type) {
			case "close": return this.handleClose(message.player, message.reason);
			case "click": return this.handleClick(message);
			case "input": return this.handleInput(message);
		}
	}
	handleClose(playerId, reason) {
		this.shownPlayerIdsNotYetClosed.delete(playerId);
		try {
			this.closeHandler?.({
				ui: this,
				player: playerById(playerId),
				playerId,
				reason
			});
		} finally {
			this.removeIfNoLongerViewed();
		}
	}
	handleClick({ player: playerId, slot }) {
		const player = playerById(playerId);
		if (!player || !this.rows) return;
		const key = keyAt(this.rows, slot);
		const event = {
			ui: this,
			player,
			key,
			slot
		};
		this.keyClickHandlers.get(key)?.(event);
		this.clickHandler?.(event);
	}
	handleInput({ player: playerId, slot }) {
		const player = playerById(playerId);
		if (!player || !this.rows) return;
		const key = keyAt(this.rows, slot);
		const { entity } = this;
		const item = entity && readSlotItem(entity, slot);
		const event = {
			ui: this,
			player,
			key,
			slot,
			item
		};
		this.keyInputHandlers.get(key)?.(event);
		this.inputHandler?.(event);
	}
};
// src/client.ts
useBus(scriptEventBus);
export { ChestUI, MAX_LABEL_BYTES, MAX_LABEL_OFFSET };
