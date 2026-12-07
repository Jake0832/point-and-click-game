// world.js — the state of Emberwick harbour and the rules of Pip's puzzle.
//
// The night runs on four flags, and every action in the game reads them:
//   metMarlow   — Pip has spoken to Old Marlow at least once.
//   doorOpen    — the brass key has turned in the lighthouse door.
//   hasOil     — Marlow has handed over his oil flask.
//   lampOiled  — the flask has been poured into the great lamp.
//   lampLit    — a struck match has lit the lamp. The night is won.
//
// The flags are the whole story: the door will not open without the key,
// the lamp will not take oil while the door is shut, and a match means
// nothing until the lamp is oiled. Marlow's memory (dialogue.js) reads the
// same flags, so he always answers from what Pip has already done.
import { HOTSPOTS, OIL_FLASK, PIP_START, START_ITEMS } from './config.js';

export function createWorld() {
  return {
    // Pip, the apprentice lamp-keeper, and where he is headed.
    pip: { x: PIP_START.x, y: PIP_START.y, targetX: null, facing: 1, walking: false, bob: 0 },
    metMarlow: false,
    doorOpen: false,
    hasOil: false,
    lampOiled: false,
    lampLit: false,
    // What Pip carries. The flask replaces the key once the door is open.
    items: START_ITEMS.map((item) => ({ ...item })),
    selectedItem: null,
    // The line shown in the dialogue bar, and who is speaking it.
    dialogue: {
      speaker: 'Pip',
      text: 'Festival night — and the great lamp is dark. The fleet comes home by its light. I have to relight it.',
    },
    // A short-lived toast above the dialogue bar ("The door is locked.").
    toast: '',
    toastUntil: 0,
    // Fireworks once the lamp is lit, and the win banner.
    fireworks: [],
    wonAt: 0,
    // Which hotspot the pointer is over right now (input.js sets this).
    hoveredHotspot: null,
    hoveredItem: null,
    // The lamp's glow, eased toward 1 once lit so the light blooms in.
    glow: 0,
  };
}

// The hotspots as the world sees them: the lamp room only answers once the
// door stands open, so the player learns the order by trying.
export function activeHotspots(world) {
  return HOTSPOTS;
}

export function hotspotAt(world, x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

// Pip walks to a hotspot's walk point, then the action runs: never a wait
// with nothing happening, the walk is short and the answer comes at once.
export function walkTo(world, x, onArrive) {
  world.pip.targetX = x;
  world.pip.onArrive = onArrive;
}

export function updatePip(world, dt) {
  const pip = world.pip;
  if (pip.targetX === null) {
    pip.walking = false;
    return;
  }
  const dx = pip.targetX - pip.x;
  const step = 260 * dt;
  if (Math.abs(dx) <= step) {
    pip.x = pip.targetX;
    pip.targetX = null;
    pip.walking = false;
    const arrive = pip.onArrive;
    pip.onArrive = null;
    if (arrive) arrive();
    return;
  }
  pip.facing = dx > 0 ? 1 : -1;
  pip.x += Math.sign(dx) * step;
  pip.walking = true;
  pip.bob += dt * 14;
}

// What happens when Pip reaches a hotspot and uses it bare-handed.
export function useHotspot(world, spot) {
  if (spot.id === 'marlow') return talkToMarlow(world);
  if (spot.id === 'door') return useDoor(world);
  if (spot.id === 'lamp') return useLamp(world);
  return null;
}

export function talkToMarlow(world) {
  const wasMet = world.metMarlow;
  world.metMarlow = true;
  // Marlow gives up his oil flask the first time Pip talks to him after
  // the door stands open — and only then. He remembers the door.
  if (world.doorOpen && !world.hasOil && !world.lampLit) {
    world.hasOil = true;
    const keyIndex = world.items.findIndex((item) => item.id === 'key');
    if (keyIndex >= 0) world.items[keyIndex] = { ...OIL_FLASK };
    world.selectedItem = 'oil';
    return { speaker: 'Old Marlow', memory: 'door-open-first-oil' };
  }
  if (world.lampLit) return { speaker: 'Old Marlow', memory: 'lit' };
  if (world.lampOiled) return { speaker: 'Old Marlow', memory: 'oiled' };
  if (world.doorOpen) return { speaker: 'Old Marlow', memory: 'door-open' };
  if (wasMet) return { speaker: 'Old Marlow', memory: 'met-again' };
  return { speaker: 'Old Marlow', memory: 'first' };
}

export function useDoor(world) {
  if (world.doorOpen) {
    return { speaker: 'Pip', memory: 'door-already-open' };
  }
  return { speaker: 'Pip', memory: 'door-locked' };
}

export function useLamp(world) {
  if (world.lampLit) return { speaker: 'Pip', memory: 'lamp-already-lit' };
  if (!world.doorOpen) return { speaker: 'Pip', memory: 'lamp-too-high' };
  if (!world.lampOiled) return { speaker: 'Pip', memory: 'lamp-dry' };
  return { speaker: 'Pip', memory: 'lamp-needs-fire' };
}

// What happens when Pip uses a selected inventory item on a hotspot.
// Returns the dialogue memory key the action produced, or null.
export function useItemOn(world, itemId, spot) {
  if (spot.id === 'door' && itemId === 'key') {
    if (world.doorOpen) return 'door-already-open';
    world.doorOpen = true;
    world.selectedItem = null;
    return 'door-unlocked';
  }
  if (spot.id === 'lamp' && itemId === 'oil') {
    if (!world.doorOpen) return 'lamp-too-high';
    if (world.lampOiled) return 'lamp-already-oiled';
    world.lampOiled = true;
    // The flask is spent: it leaves the strip, and the key's old slot
    // stays empty so the strip never pretends Pip still carries it.
    world.items = world.items.filter((item) => item.id !== 'oil');
    world.selectedItem = null;
    return 'lamp-oiled';
  }
  if (spot.id === 'lamp' && itemId === 'matches') {
    if (!world.doorOpen) return 'lamp-too-high';
    if (!world.lampOiled) return 'lamp-dry';
    if (world.lampLit) return 'lamp-already-lit';
    world.lampLit = true;
    world.wonAt = performance.now();
    world.selectedItem = null;
    return 'lamp-lit';
  }
  // Anything else: the game answers at once instead of staying silent.
  if (spot.id === 'marlow') return 'wrong-on-marlow';
  if (spot.id === 'door') return 'wrong-on-door';
  return 'wrong-on-lamp';
}

// A toast is a one-line reaction that fades after a few seconds.
export function setToast(world, text) {
  world.toast = text;
  world.toastUntil = performance.now() + 3200;
}

export function toastVisible(world) {
  return world.toast !== '' && performance.now() < world.toastUntil;
}
