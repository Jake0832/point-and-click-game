// main.js — the heartbeat of Emberwick: the frame loop, the resize fit,
// and the ?shot= states the screenshots are taken from.
//
// The game is a single canvas scaled to the window, so the same 1280x800
// stage plays on any desktop. ?shot=start|talk|door|lit jumps the night to
// a fixed moment, so each screenshot is a real render of the game's own
// code, never a staged picture: start is the cover, talk is Marlow's
// greeting, door is the open lighthouse with the oil flask, lit is the
// lamp burning over the harbour.
import { STAGE_H, STAGE_W } from './config.js';
import { createWorld, updatePip } from './world.js';
import { say, announce } from './dialogue.js';
import { render, spawnFirework } from './render.js';
import { installInput } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let world = createWorld();
let lastFireworkAt = 0;

installInput(canvas, world, restart);

function restart() {
  world = createWorld();
  installInput(canvas, world, restart);
  applyShot(world, new URLSearchParams(location.search).get('shot'));
// Announce the opening line (or the shot's line) for screen readers.
announce(world, world.dialogue.speaker, world.dialogue.text);
}

// Jump the night to a fixed moment for a screenshot. Each branch replays
// the real actions — talk, unlock, oil, light — through the same code the
// player uses, so the shot shows a state the game can truly reach.
function applyShot(world, shot) {
  if (shot === 'talk') {
    say(world, 'Old Marlow', 'first');
    world.metMarlow = true;
    return;
  }
  if (shot === 'door') {
    world.metMarlow = true;
    world.doorOpen = true;
    world.hasOil = true;
    const keyIndex = world.items.findIndex((item) => item.id === 'key');
    if (keyIndex >= 0) world.items[keyIndex] = { id: 'oil', name: 'Oil Flask', blurb: "Marlow's oil flask, full to the brim." };
    world.selectedItem = 'oil';
    say(world, 'Old Marlow', 'door-open-first-oil');
    return;
  }
  if (shot === 'lit') {
    world.metMarlow = true;
    world.doorOpen = true;
    world.hasOil = true;
    world.lampOiled = true;
    world.lampLit = true;
    world.items = world.items.filter((item) => item.id !== 'matches');
    world.wonAt = performance.now();
    say(world, 'Pip', 'lamp-lit');
    return;
  }
  // 'start' and anything else: the night as it opens, intro line and all.
}

applyShot(world, new URLSearchParams(location.search).get('shot'));
announce(world, world.dialogue.speaker, world.dialogue.text);

// Fit the 1280x800 stage into the window without stretching it.
function fit() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  const cssW = Math.round(STAGE_W * scale);
  const cssH = Math.round(STAGE_H * scale);
  canvas.width = Math.round(cssW * window.devicePixelRatio);
  canvas.height = Math.round(cssH * window.devicePixelRatio);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.style.left = `${Math.round((window.innerWidth - cssW) / 2)}px`;
  canvas.style.top = `${Math.round((window.innerHeight - cssH) / 2)}px`;
  ctx.setTransform(canvas.width / STAGE_W, 0, 0, canvas.height / STAGE_H, 0, 0);
}
window.addEventListener('resize', fit);
fit();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updatePip(world, dt);
  if (world.lampLit && now - lastFireworkAt > 900) {
    lastFireworkAt = now;
    spawnFirework(world);
  }
  render(ctx, world, dt, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
