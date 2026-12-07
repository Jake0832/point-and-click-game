// inventory.js — the strip at the bottom of the screen: what Pip carries,
// which object is in his hand, and what a click on a slot does.
//
// The strip always shows exactly two slots while the night is young: the
// brass key and the matches. When the key is spent in the door's lock,
// Marlow's oil flask takes its place, so the strip still reads at a glance.
import { INVENTORY_BAR } from './config.js';

const SLOT_W = 300;
const SLOT_H = 40;
const SLOT_GAP = 16;

export function inventorySlots(world) {
  const bar = INVENTORY_BAR;
  // Slots start past the 'Satchel' label so the label never sits on a slot.
  return world.items.map((item, i) => ({
    item,
    x: bar.x + 90 + i * (SLOT_W + SLOT_GAP),
    y: bar.y + 6,
    w: SLOT_W,
    h: SLOT_H,
    selected: world.selectedItem === item.id,
  }));
}

export function slotAt(world, x, y) {
  for (const slot of inventorySlots(world)) {
    if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) return slot;
  }
  return null;
}

// Click a slot to take the object in hand; click it again to put it down.
// Only one object can be in hand at a time.
export function toggleSelect(world, itemId) {
  world.selectedItem = world.selectedItem === itemId ? null : itemId;
  return world.selectedItem;
}

export function selectedItem(world) {
  if (!world.selectedItem) return null;
  return world.items.find((item) => item.id === world.selectedItem) || null;
}

// The one-line hint under the strip: what is in hand, and what it is for.
export function handHint(world) {
  const item = selectedItem(world);
  if (!item) return 'Click an object to take it in hand, then click the scene to use it.';
  return `${item.name} in hand — ${item.blurb}`;
}
