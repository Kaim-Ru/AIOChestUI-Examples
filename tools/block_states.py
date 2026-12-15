# Writes BP/structures/chestui_examples/block_states.mcstructure: chests along x holding block items whose Block tag
# carries one state value each. The order must match BLOCK_STATES in BP/scripts/examples/itemVariants.js.
# Run from the repository root: python tools/block_states.py
import struct

def _s(t):
    b = t.encode()
    return struct.pack("<H", len(b)) + b

class Tag:
    def __init__(self, kind, value): self.kind, self.value = kind, value

def byte(v): return Tag(1, v)
def short(v): return Tag(2, v)
def int_(v): return Tag(3, v)
def string(v): return Tag(8, v)
def lst(kind, items): return Tag(9, (kind, items))
def comp(d): return Tag(10, d)

def payload(tag):
    k, v = tag.kind, tag.value
    if k == 1: return struct.pack("<b", v)
    if k == 2: return struct.pack("<h", v)
    if k == 3: return struct.pack("<i", v)
    if k == 8: return _s(v)
    if k == 9:
        kind, items = v
        return struct.pack("<bi", kind, len(items)) + b"".join(payload(i) for i in items)
    if k == 10:
        out = b""
        for name, t in v.items():
            out += struct.pack("<b", t.kind) + _s(name) + payload(t)
        return out + b"\x00"
    raise ValueError(k)

import sys
DIRS = {"redstone_east": "none", "redstone_north": "none", "redstone_south": "none", "redstone_west": "none"}
# item ID, block ID, state, count, other states the block needs.
# item.wheat, item.beetroot and item.nether_wart are left out: a structure turns them into the harvest item.
BLOCK_STATES = [
    ("redstone_wire", "redstone_wire", "redstone_signal", 16, DIRS),
    ("carrots", "carrots", "growth", 8, {}),
    ("potatoes", "potatoes", "growth", 8, {}),
    ("melon_stem", "melon_stem", "growth", 8, {"facing_direction": 0}),
    ("pumpkin_stem", "pumpkin_stem", "growth", 8, {"facing_direction": 0}),
    ("cocoa", "cocoa", "age", 3, {"direction": 0}),
    ("sweet_berry_bush", "sweet_berry_bush", "growth", 8, {}),
    ("pitcher_crop", "pitcher_crop", "growth", 8, {"upper_block_bit": 0}),
    ("torchflower_crop", "torchflower_crop", "growth", 8, {}),
]
items = []
for item, block, state, count, other in BLOCK_STATES:
    for v in range(count):
        items.append((item, block, {**other, state: v}))
groups = [items[i:i + 27] for i in range(0, len(items), 27)]
positions = {}
for x, group in enumerate(groups):
    slots = []
    for i, (item, block, states) in enumerate(group):
        st = {}
        for k, v in states.items():
            st[k] = byte(v) if k == "upper_block_bit" else (int_(v) if isinstance(v, int) else string(v))
        slots.append(comp({"Count": byte(1), "Damage": short(0), "Name": string("minecraft:" + item), "Slot": byte(i),
                             "WasPickedUp": byte(0),
                             "Block": comp({"name": string("minecraft:" + block), "states": comp(st), "version": int_(18168865)})}))
    positions[str(x)] = comp({"block_entity_data": comp({"id": string("Chest"), "Items": lst(10, slots), "isMovable": byte(1),
                                                            "x": int_(x), "y": int_(0), "z": int_(0)})})
n = len(groups)
palette = comp({"default": comp({"block_palette": lst(10, [comp({"name": string("minecraft:chest"),
    "states": comp({"minecraft:cardinal_direction": string("north")}), "version": int_(18168865)})]),
    "block_position_data": comp(positions)})})
root = comp({"format_version": int_(1), "size": lst(3, [int_(n), int_(1), int_(1)]),
               "structure": comp({"block_indices": lst(9, [lst(3, [int_(0)] * n), lst(3, [int_(-1)] * n)]),
                                    "entities": lst(10, []), "palette": palette}),
               "structure_world_origin": lst(3, [int_(0)] * 3)})
out = "BP/structures/chestui_examples/block_states.mcstructure"
open(out, "wb").write(struct.pack("<b", 10) + _s("") + payload(root))
print(len(items), "items in", n, "chests")
