// dialogue.js — every spoken line in Emberwick, and Old Marlow's memory.
//
// Marlow never repeats his first greeting: what he says is chosen from
// what Pip has already done (the flags in world.js), so the player can
// hear the story move. Pip's own lines are short reactions, never lectures.
const LINES = {
  // Old Marlow, first meeting: the problem, the locked door, the lost key.
  'first': 'The lamp’s gone dark on festival night, Pip. Door’s locked, lamp’s dry — and I lost the key years ago. You’ve got the spare, haven’t you?',
  // Asked again before the door is open: a nudge, not a repeat.
  'met-again': 'The spare brass key, Pip — it turns the lighthouse door. Then we’ll see about the lamp.',
  // The door stands open and Marlow remembers it: the oil flask changes hands.
  'door-open-first-oil': 'You got her open! Here — take my oil flask. The lamp’s dry as a bone; pour it in slow, then strike a match.',
  // Door open, flask already handed over, lamp still dry.
  'door-open': 'Pour the oil in slow, Pip. A flooded lamp smokes; a dry one just stares at you.',
  // The lamp is oiled but unlit.
  'oiled': 'Oil’s in! Now strike a match, lad — quick, before the wind changes her mind.',
  // The lamp burns: Marlow's memory of the whole night, in one line.
  'lit': 'She burns! Look at her, Pip — the fleet will see us home tonight. You did what three keepers couldn’t.',
  // Pip's own reactions.
  'door-locked': 'Locked tight. The spare brass key should turn this — if I select it first.',
  'door-unlocked': 'The key turns! The door swings open — and there she is, the great lamp, dark and waiting.',
  'door-already-open': 'The door stands open, key still in the lock. The lamp room is mine now.',
  'lamp-too-high': 'The lamp room is high above me, behind a locked door. I can’t reach her from down here.',
  'lamp-dry': 'The lamp is dry as a bone. No oil, no light — I need oil first.',
  'lamp-needs-fire': 'She’s oiled and waiting. One dry match is all she needs now.',
  'lamp-oiled': 'Glug, glug… the flask empties into the lamp. She smells of oil and possibility.',
  'lamp-lit': 'The match catches — and the great lamp ROARS awake! Light spills over the whole harbour!',
  'lamp-already-lit': 'She burns bright enough to read by on the far shore. Festival saved.',
  'lamp-already-oiled': 'She’s already full of oil. A match is all that’s missing.',
  'wrong-on-marlow': 'Marlow just chuckles. “Save it for the lamp, Pip.”',
  'wrong-on-door': 'That won’t open a lighthouse door. The brass key is the thing for this lock.',
  'wrong-on-lamp': 'That won’t light the great lamp. She needs oil first, then fire.',
};

// Pick Marlow's or Pip's line for a memory key and put it in the dialogue bar.
export function say(world, speaker, memory) {
  const text = LINES[memory] || LINES['met-again'];
  world.dialogue = { speaker, text };
  announce(world, speaker, text);
  return world.dialogue;
}

// The screen-reader line, kept in sync with the visible dialogue bar.
export function announce(world, speaker, text) {
  const status = document.getElementById('status');
  if (status) status.textContent = `${speaker}: ${text}`;
}

// The objective line at the top of the screen, which changes as the night
// moves: the player always knows the next step without opening a menu.
export function objectiveFor(world) {
  if (world.lampLit) return 'The lamp burns — the fleet is coming home!';
  if (world.lampOiled) return 'The lamp is oiled. Strike a match on it!';
  if (world.hasOil) return 'Pour the oil flask into the great lamp.';
  if (world.doorOpen) return 'The door is open. Ask Old Marlow about the lamp.';
  if (world.metMarlow) return 'Unlock the lighthouse door with the brass key.';
  return 'Talk to Old Marlow, then relight the great lamp.';
}
