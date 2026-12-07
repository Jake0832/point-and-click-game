// input.js — mouse, touch and keyboard for Emberwick.
//
// A click on a hotspot sends Pip walking to it; the action fires the
// moment he arrives, so the answer is never more than a short stroll away.
// A click on an inventory slot takes the object in hand, and a click on
// the scene with an object in hand uses it there. Hovering a hotspot
// turns the cursor into a pointer and lights its ring. The keyboard
// mirrors it all: Tab cycles the hotspots, Enter uses the focused one,
// 1 and 2 take the satchel's objects in hand, R restarts the night.
import { HOTSPOTS, STAGE_H, STAGE_W } from './config.js';
import { hotspotAt, setToast, useHotspot, useItemOn, walkTo } from './world.js';
import { say } from './dialogue.js';
import { slotAt, toggleSelect, selectedItem } from './inventory.js';

export function installInput(canvas, world, onRestart) {
  const state = { hoveredSpot: null, focusedSpot: 0 };

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
      y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
    };
  }

  function refreshHover(event) {
    const { x, y } = toStage(event);
    const spot = hotspotAt(world, x, y);
    world.hoveredHotspot = spot ? spot.id : null;
    const slot = slotAt(world, x, y);
    world.hoveredItem = slot ? slot.item.id : null;
    canvas.style.cursor = spot || slot ? 'pointer' : 'default';
  }

  // Do the thing Pip was sent to do, once he has walked up to it.
  function arriveAt(spot) {
    const held = selectedItem(world);
    if (held) {
      const memory = useItemOn(world, held.id, spot);
      say(world, 'Pip', memory);
      if (memory === 'lamp-lit') setToast(world, 'The great lamp burns again!');
      if (memory === 'door-unlocked') setToast(world, 'The lighthouse door stands open.');
      if (memory === 'lamp-oiled') setToast(world, 'The lamp is oiled and ready for fire.');
      return;
    }
    const result = useHotspot(world, spot);
    if (result) say(world, result.speaker, result.memory);
  }

  canvas.addEventListener('pointermove', refreshHover);

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toStage(event);
    // The satchel first: a click on a slot never walks Pip anywhere.
    const slot = slotAt(world, x, y);
    if (slot) {
      toggleSelect(world, slot.item.id);
      const held = selectedItem(world);
      setToast(world, held ? `${held.name} in hand.` : 'Hands empty.');
      return;
    }
    const spot = hotspotAt(world, x, y);
    if (!spot) {
      // Clicking empty sand just sends Pip strolling over to look.
      walkTo(world, Math.max(60, Math.min(STAGE_W - 60, x)), null);
      return;
    }
    walkTo(world, spot.walkX, () => arriveAt(spot));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      state.focusedSpot = (state.focusedSpot + 1) % HOTSPOTS.length;
      const spot = HOTSPOTS[state.focusedSpot];
      world.hoveredHotspot = spot.id;
      setToast(world, `${spot.label} — press Enter to use it.`);
      return;
    }
    if (event.key === 'Enter') {
      const spot = HOTSPOTS[state.focusedSpot];
      walkTo(world, spot.walkX, () => arriveAt(spot));
      return;
    }
    if (event.key === '1' || event.key === '2') {
      const item = world.items[Number(event.key) - 1];
      if (item) {
        toggleSelect(world, item.id);
        const held = selectedItem(world);
        setToast(world, held ? `${held.name} in hand.` : 'Hands empty.');
      }
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (world.lampLit) onRestart();
      return;
    }
    if (event.key === 'Escape') {
      world.selectedItem = null;
      world.hoveredHotspot = null;
    }
  });

  return state;
}
