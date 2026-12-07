// Shared constants for The Last Lamp of Emberwick: the stage size, the dusk
// palette, the three hotspot shapes and the two starting inventory items.
// Nothing here draws anything; render.js owns all drawing.
export const STAGE_W = 1280;
export const STAGE_H = 800;

// The painted dusk palette: deep indigo sky, ember orange lamp-light,
// teal sea, warm sand. One voice, used by every draw call.
export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a3f6e',
  skyLow: '#b65f45',
  horizonGlow: '#e8a35c',
  seaDeep: '#16324a',
  seaLight: '#2e5d7d',
  cliff: '#4a3a52',
  cliffDark: '#332839',
  sand: '#c9a06a',
  sandDark: '#a37f52',
  houseWall: '#e8d9b0',
  houseRoof: '#8a4a3c',
  windowGlow: '#ffd98a',
  lighthouseWall: '#f2e8d5',
  lighthouseBand: '#b8452f',
  lampGlass: '#3c2a18',
  lampDark: '#241a10',
  lampLit: '#ffe9a8',
  beam: 'rgba(255, 214, 120, 0.28)',
  wood: '#6b4a2f',
  woodDark: '#4a3120',
  pipCoat: '#2f6db3',
  pipScarf: '#d84a35',
  pipSkin: '#f2c79b',
  marlowCoat: '#5d6b52',
  marlowBeard: '#e8e2d2',
  dialogueBg: 'rgba(16, 20, 38, 0.92)',
  dialogueBorder: '#e8a35c',
  textMain: '#f5edd8',
  textDim: '#c9bda1',
  hotspotRing: '#ffd98a',
  inventoryBg: 'rgba(16, 20, 38, 0.92)',
  inventoryBorder: '#5d6b8a',
  selectedRing: '#ffd23e',
};

// The three hotspots, in the order the game teaches them. Each one names
// the point Pip walks to when it is clicked (walkX, walkY on the ground).
export const HOTSPOTS = [
  {
    id: 'marlow',
    label: 'Old Marlow',
    hint: 'Talk to Old Marlow',
    // The old sailor, standing by his barrel on the sand.
    x: 300, y: 470, w: 120, h: 190,
    walkX: 380, walkY: 648,
  },
  {
    id: 'door',
    label: 'Lighthouse door',
    hint: 'The lighthouse door',
    // The arched wooden door at the foot of the lighthouse.
    x: 872, y: 500, w: 110, h: 160,
    walkX: 880, walkY: 660,
  },
  {
    id: 'lamp',
    label: 'The great lamp',
    hint: 'The great lamp',
    // The lamp room at the top of the lighthouse tower.
    x: 892, y: 128, w: 150, h: 92,
    walkX: 880, walkY: 660,
  },
];

// Where Pip starts, and how fast he walks (pixels per second).
export const PIP_START = { x: 620, y: 648 };
export const PIP_WALK_SPEED = 260;

// The two objects Pip carries at the start of the night.
export const START_ITEMS = [
  { id: 'key', name: 'Brass Key', blurb: 'The spare key to the lighthouse door.' },
  { id: 'matches', name: 'Matches', blurb: 'A box of dry matches. Strike one and hope.' },
];

// The oil flask Old Marlow hands over once the door stands open. It takes
// the brass key's slot: the key stays behind in the door's lock.
export const OIL_FLASK = { id: 'oil', name: 'Oil Flask', blurb: "Marlow's oil flask, full to the brim." };

// Ground line Pip walks along, and the dialogue / inventory layout.
export const GROUND_Y = 648;
export const DIALOGUE_BOX = { x: 40, y: 656, w: 1200, h: 70 };
export const INVENTORY_BAR = { x: 40, y: 734, w: 1200, h: 52 };
export const OBJECTIVE = 'Relight the great lamp before the fleet comes home.';
