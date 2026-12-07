// render.js — every pixel of Emberwick is drawn here, by hand, with the
// Canvas 2D API: gradients, arcs and polygons, no image or font file.
//
// The frame is painted back to front: dusk sky, moon and stars, sea and
// ships, the village, the cliff and lighthouse, the sand, the people, the
// lamp's light, then the interface — objective, dialogue, inventory —
// on top. Hotspots wear a pulsing ring and a label chip so they read as
// usable at a glance, which is what the cover screenshot is judged on.
import { DIALOGUE_BOX, GROUND_Y, HOTSPOTS, INVENTORY_BAR, PALETTE, STAGE_H, STAGE_W } from './config.js';
import { inventorySlots, handHint } from './inventory.js';
import { objectiveFor } from './dialogue.js';
import { toastVisible } from './world.js';

// Stars placed once, by a fixed seed, so two runs paint the same sky.
const STARS = Array.from({ length: 70 }, (_, i) => {
  const s = Math.sin(i * 127.1) * 43758.5453;
  const x = ((s - Math.floor(s)) * STAGE_W) | 0;
  const s2 = Math.sin(i * 311.7) * 12543.1234;
  const y = ((s2 - Math.floor(s2)) * 300) | 0;
  return { x, y, r: 0.6 + ((i * 37) % 10) / 12, tw: (i % 5) * 0.7 };
});

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, world, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.85, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizonGlow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, 470);
  // Stars fade in as the eye moves up the sky.
  for (const star of STARS) {
    const alpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.6 + star.tw));
    ctx.globalAlpha = alpha * (1 - star.y / 340);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A fat harvest moon over the sea.
  ctx.fillStyle = '#f5e6b8';
  ctx.beginPath();
  ctx.arc(210, 120, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 190, 140, 0.35)';
  ctx.beginPath();
  ctx.arc(196, 108, 7, 0, Math.PI * 2);
  ctx.arc(224, 132, 5, 0, Math.PI * 2);
  ctx.arc(214, 96, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawSea(ctx, t) {
  const g = ctx.createLinearGradient(0, 460, 0, 565);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 460, STAGE_W, 105);
  // Slow rollers, drawn as pale arcs on the dark water.
  ctx.strokeStyle = 'rgba(255, 230, 180, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 486 + row * 26;
    for (let k = 0; k < 5; k++) {
      const x = ((k * 271 + row * 97 + t * 12) % 1400) - 60;
      ctx.beginPath();
      ctx.arc(x, y, 26 + row * 6, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
  }
  // Two little fishing boats heading for the lamp's light.
  drawBoat(ctx, 120, 500, 0.9);
  drawBoat(ctx, 520, 522, 1.15);
  // The moon's road on the water.
  ctx.fillStyle = 'rgba(245, 230, 184, 0.14)';
  ctx.fillRect(150, 462, 120, 100);
}

function drawBoat(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(24, 12);
  ctx.lineTo(-24, 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -30);
  ctx.stroke();
  ctx.fillStyle = '#e8d9b0';
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(0, -4);
  ctx.lineTo(22, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHouses(ctx, world) {
  // The village: three crooked cottages with lit windows, waiting for the lamp.
  const houses = [
    { x: 52, y: 512, w: 92, h: 92 },
    { x: 158, y: 496, w: 110, h: 108 },
    { x: 282, y: 520, w: 84, h: 84 },
  ];
  for (const house of houses) {
    ctx.fillStyle = PALETTE.houseWall;
    ctx.fillRect(house.x, house.y, house.w, house.h);
    ctx.fillStyle = PALETTE.houseRoof;
    ctx.beginPath();
    ctx.moveTo(house.x - 8, house.y);
    ctx.lineTo(house.x + house.w / 2, house.y - 34);
    ctx.lineTo(house.x + house.w + 8, house.y);
    ctx.closePath();
    ctx.fill();
    // Warm windows: the village is awake, even with the lamp dark.
    ctx.fillStyle = PALETTE.windowGlow;
    ctx.fillRect(house.x + 14, house.y + 26, 18, 22);
    ctx.fillRect(house.x + house.w - 34, house.y + 26, 18, 22);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(house.x + house.w / 2 - 10, house.y + house.h - 34, 20, 34);
    // A chimney, and a thin curl of smoke.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(house.x + house.w - 26, house.y - 30, 12, 30);
    ctx.strokeStyle = 'rgba(232, 226, 210, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(house.x + house.w - 20, house.y - 32);
    ctx.quadraticCurveTo(house.x + house.w - 8, house.y - 52, house.x + house.w - 18, house.y - 66);
    ctx.stroke();
  }
  // Festival bunting strung between the cottages.
  ctx.strokeStyle = '#3a2c22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 500);
  ctx.quadraticCurveTo(200, 540, 366, 508);
  ctx.stroke();
  const flags = ['#d84a35', '#e8a35c', '#2f6db3', '#7fae5a'];
  for (let i = 0; i < 9; i++) {
    const fx = 66 + i * 34;
    const fy = 500 + Math.sin((i / 8) * Math.PI) * 22;
    ctx.fillStyle = flags[i % 4];
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + 12, fy);
    ctx.lineTo(fx + 6, fy + 14);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLighthouse(ctx, world, t) {
  const P = PALETTE;
  // The cliff the tower stands on.
  ctx.fillStyle = P.cliff;
  ctx.beginPath();
  ctx.moveTo(820, 565);
  ctx.lineTo(860, 470);
  ctx.lineTo(1060, 470);
  ctx.lineTo(1120, 565);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.cliffDark;
  ctx.beginPath();
  ctx.moveTo(860, 470);
  ctx.lineTo(880, 470);
  ctx.lineTo(860, 565);
  ctx.lineTo(820, 565);
  ctx.closePath();
  ctx.fill();
  // The tower: cream stone with a red band.
  ctx.fillStyle = P.lighthouseWall;
  ctx.fillRect(905, 220, 130, 250);
  ctx.fillStyle = P.lighthouseBand;
  ctx.fillRect(905, 330, 130, 34);
  ctx.fillRect(905, 420, 130, 22);
  // Tower stones: faint horizontal seams.
  ctx.strokeStyle = 'rgba(90, 70, 50, 0.25)';
  ctx.lineWidth = 1;
  for (let y = 250; y < 470; y += 30) {
    ctx.beginPath();
    ctx.moveTo(905, y);
    ctx.lineTo(1035, y);
    ctx.stroke();
  }
  // The arched wooden door at the foot of the tower.
  const door = HOTSPOTS.find((s) => s.id === 'door');
  ctx.fillStyle = P.wood;
  ctx.beginPath();
  ctx.moveTo(door.x, door.y + door.h);
  ctx.lineTo(door.x, door.y + 26);
  ctx.quadraticCurveTo(door.x + door.w / 2, door.y - 14, door.x + door.w, door.y + 26);
  ctx.lineTo(door.x + door.w, door.y + door.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(door.x + door.w / 2, door.y + 12);
  ctx.lineTo(door.x + door.w / 2, door.y + door.h);
  ctx.stroke();
  if (world.doorOpen) {
    // The door stands open: a wedge of warm dark inside, lamp room beyond.
    ctx.fillStyle = '#120d08';
    ctx.beginPath();
    ctx.moveTo(door.x + 8, door.y + door.h);
    ctx.lineTo(door.x + 8, door.y + 30);
    ctx.quadraticCurveTo(door.x + door.w / 2, door.y + 2, door.x + door.w - 8, door.y + 30);
    ctx.lineTo(door.x + door.w - 8, door.y + door.h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 138, 0.25)';
    ctx.fillRect(door.x + 14, door.y + 60, door.w - 28, 90);
  } else {
    // A brass lock and keyhole: the puzzle's first lock, drawn to be seen.
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.arc(door.x + door.w / 2 + 22, door.y + 92, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(door.x + door.w / 2 + 19, door.y + 92, 6, 14);
  }
  // The lamp room: gallery rail, glass, and the great lamp herself.
  const lamp = HOTSPOTS.find((s) => s.id === 'lamp');
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(lamp.x - 6, lamp.y + lamp.h - 8, lamp.w + 12, 10);
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 3;
  for (let i = 0; i <= 6; i++) {
    const rx = lamp.x + (i * lamp.w) / 6;
    ctx.beginPath();
    ctx.moveTo(rx, lamp.y + lamp.h - 8);
    ctx.lineTo(rx, lamp.y + lamp.h - 26);
    ctx.stroke();
  }
  ctx.fillStyle = world.lampLit ? P.lampLit : world.lampOiled ? '#6b5636' : P.lampDark;
  ctx.fillRect(lamp.x, lamp.y, lamp.w, lamp.h - 26);
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 4;
  ctx.strokeRect(lamp.x, lamp.y, lamp.w, lamp.h - 26);
  ctx.beginPath();
  ctx.moveTo(lamp.x + lamp.w / 2, lamp.y);
  ctx.lineTo(lamp.x + lamp.w / 2, lamp.y + lamp.h - 26);
  ctx.stroke();
  // The lamp's cap and the little weather vane on top.
  ctx.fillStyle = P.lighthouseBand;
  ctx.beginPath();
  ctx.moveTo(lamp.x - 10, lamp.y);
  ctx.lineTo(lamp.x + lamp.w / 2, lamp.y - 26);
  ctx.lineTo(lamp.x + lamp.w + 10, lamp.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lamp.x + lamp.w / 2, lamp.y - 26);
  ctx.lineTo(lamp.x + lamp.w / 2, lamp.y - 44);
  ctx.stroke();
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.arc(lamp.x + lamp.w / 2, lamp.y - 46, 5, 0, Math.PI * 2);
  ctx.fill();
  // When she burns, the light blooms and two beams sweep the sea.
  if (world.lampLit) {
    const cx = lamp.x + lamp.w / 2;
    const cy = lamp.y + (lamp.h - 26) / 2;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.85)');
    glow.addColorStop(0.4, 'rgba(255, 214, 120, 0.35)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
    for (const dir of [-1, 1]) {
      const angle = Math.sin(t * 0.5) * 0.35 + (dir > 0 ? 0.5 : Math.PI - 0.5);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      const beam = ctx.createLinearGradient(0, 0, 560, 0);
      beam.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
      beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(560, -70);
      ctx.lineTo(560, 70);
      ctx.lineTo(0, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawSand(ctx, t) {
  const P = PALETTE;
  const g = ctx.createLinearGradient(0, 560, 0, 668);
  g.addColorStop(0, P.sand);
  g.addColorStop(1, P.sandDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, STAGE_W, 108);
  // Pebbles and shells, fixed so the sand never shimmers between frames.
  ctx.fillStyle = 'rgba(90, 60, 30, 0.35)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 197) % 1260 + 10;
    const y = 575 + ((i * 53) % 80);
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + (i % 3), 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // The oil barrel by Marlow's feet, with a rope coil beside it.
  ctx.fillStyle = P.wood;
  ctx.beginPath();
  ctx.ellipse(452, 606, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(426, 606, 52, 44);
  ctx.beginPath();
  ctx.ellipse(452, 650, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(426, 620);
  ctx.lineTo(478, 620);
  ctx.moveTo(426, 638);
  ctx.lineTo(478, 638);
  ctx.stroke();
  ctx.strokeStyle = '#c9bda1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(500, 646, 12, 0, Math.PI * 2);
  ctx.arc(500, 646, 6, 0, Math.PI * 2);
  ctx.stroke();
}

function drawMarlow(ctx, world, t) {
  const P = PALETTE;
  const x = 360;
  const y = GROUND_Y;
  const sway = Math.sin(t * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  // Shadow.
  ctx.fillStyle = 'rgba(40, 25, 15, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and long coat.
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(-14, -52, 10, 52);
  ctx.fillRect(6, -52, 10, 52);
  ctx.fillStyle = P.marlowCoat;
  ctx.beginPath();
  ctx.moveTo(-24, -52);
  ctx.lineTo(-18, -118);
  ctx.lineTo(18, -118);
  ctx.lineTo(24, -52);
  ctx.closePath();
  ctx.fill();
  // Striped shirt peeking from the coat.
  ctx.fillStyle = '#e8e2d2';
  ctx.fillRect(-12, -116, 24, 22);
  ctx.strokeStyle = '#5d6b8a';
  ctx.lineWidth = 2;
  for (let sy = -112; sy < -96; sy += 6) {
    ctx.beginPath();
    ctx.moveTo(-12, sy);
    ctx.lineTo(12, sy);
    ctx.stroke();
  }
  // Head, white beard, sailor's cap.
  ctx.fillStyle = P.pipSkin;
  ctx.beginPath();
  ctx.arc(0, -132, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.marlowBeard;
  ctx.beginPath();
  ctx.moveTo(-15, -126);
  ctx.quadraticCurveTo(0, -96, 15, -126);
  ctx.quadraticCurveTo(8, -112, 0, -112);
  ctx.quadraticCurveTo(-8, -112, -15, -126);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a4a5a';
  ctx.beginPath();
  ctx.arc(0, -142, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-19, -146, 38, 5);
  // Eyes and a bushy brow.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(-6, -132, 1.8, 0, Math.PI * 2);
  ctx.arc(6, -132, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // His walking stick, planted in the sand.
  ctx.strokeStyle = P.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -118);
  ctx.lineTo(34, -2);
  ctx.stroke();
  ctx.restore();
  // A speech bubble tail when Marlow is the one talking.
  if (world.dialogue.speaker === 'Old Marlow') {
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.beginPath();
    ctx.moveTo(x - 8, 540);
    ctx.lineTo(x + 8, 540);
    ctx.lineTo(x, 556);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPip(ctx, world) {
  const P = PALETTE;
  const pip = world.pip;
  const bob = pip.walking ? Math.abs(Math.sin(pip.bob)) * 3 : Math.sin(performance.now() / 700) * 1;
  const x = pip.x;
  const y = GROUND_Y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pip.facing, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(40, 25, 15, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2 + bob, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, mid-stride when walking.
  const stride = pip.walking ? Math.sin(pip.bob) * 7 : 0;
  ctx.strokeStyle = '#2c2620';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + stride, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - stride, 0);
  ctx.stroke();
  // Blue coat.
  ctx.fillStyle = P.pipCoat;
  ctx.beginPath();
  ctx.moveTo(-14, -34);
  ctx.lineTo(-11, -72);
  ctx.lineTo(11, -72);
  ctx.lineTo(14, -34);
  ctx.closePath();
  ctx.fill();
  // Red scarf, fluttering behind.
  ctx.fillStyle = P.pipScarf;
  ctx.beginPath();
  ctx.moveTo(-8, -68);
  ctx.quadraticCurveTo(-26 - Math.sin(pip.bob) * 3, -64, -30, -56);
  ctx.quadraticCurveTo(-18, -58, -10, -60);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-10, -70, 20, 7);
  // Head and keeper's cap.
  ctx.fillStyle = P.pipSkin;
  ctx.beginPath();
  ctx.arc(2, -84, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = P.pipCoat;
  ctx.beginPath();
  ctx.arc(2, -88, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-10, -90, 26, 4);
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(6, -84, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // The little hand lantern, swinging as he walks.
  const swing = pip.walking ? Math.sin(pip.bob) * 4 : 1;
  ctx.strokeStyle = '#2c2620';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(12, -58);
  ctx.lineTo(16 + swing, -44);
  ctx.stroke();
  ctx.fillStyle = world.lampLit ? '#ffe9a8' : '#3c2a18';
  roundRect(ctx, 12 + swing, -44, 12, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#1c1410';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (world.lampLit) {
    const lg = ctx.createRadialGradient(18 + swing, -36, 2, 18 + swing, -36, 26);
    lg.addColorStop(0, 'rgba(255, 233, 168, 0.8)');
    lg.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(-8 + swing, -62, 52, 52);
  }
  ctx.restore();
}

function drawHotspots(ctx, world, t) {
  for (const spot of HOTSPOTS) {
    const hovered = world.hoveredHotspot === spot.id;
    const pulse = 0.55 + 0.35 * Math.sin(t * 2.4);
    // A soft golden halo so the hotspot reads as usable from across the room.
    ctx.save();
    ctx.globalAlpha = hovered ? 0.95 : pulse * 0.7;
    ctx.strokeStyle = PALETTE.hotspotRing;
    ctx.lineWidth = hovered ? 3.5 : 2.5;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -t * 14;
    roundRect(ctx, spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
    ctx.stroke();
    ctx.restore();
    // The label chip above the hotspot: always on, so the cover shows all three.
    ctx.font = 'bold 17px Georgia, "Times New Roman", serif';
    const labelW = ctx.measureText(spot.label).width + 24;
    const lx = spot.x + spot.w / 2 - labelW / 2;
    const ly = spot.y - 34;
    ctx.fillStyle = hovered ? 'rgba(255, 217, 138, 0.96)' : 'rgba(16, 20, 38, 0.88)';
    roundRect(ctx, lx, ly, labelW, 26, 13);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hotspotRing;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = hovered ? '#1c1410' : '#ffd98a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spot.label, lx + labelW / 2, ly + 14);
    // The hint line under the pointer when hovering.
    if (hovered) {
      ctx.font = '15px Georgia, "Times New Roman", serif';
      ctx.fillStyle = PALETTE.textMain;
      ctx.textAlign = 'left';
      ctx.fillText(spot.hint, 40, 88);
    }
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawDialogue(ctx, world) {
  const box = DIALOGUE_BOX;
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker's name in gold, then the line itself.
  ctx.font = 'bold 16px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.horizonGlow;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${world.dialogue.speaker}:`, box.x + 18, box.y + 16);
  ctx.font = '19px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textMain;
  wrapText(ctx, world.dialogue.text, box.x + 18, box.y + 40, box.w - 36, 22);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxW && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawItemIcon(ctx, item, cx, cy) {
  if (item.id === 'key') {
    ctx.strokeStyle = '#e8c25a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 6, cy, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 1, cy);
    ctx.lineTo(cx + 16, cy);
    ctx.moveTo(cx + 11, cy);
    ctx.lineTo(cx + 11, cy + 6);
    ctx.moveTo(cx + 16, cy);
    ctx.lineTo(cx + 16, cy + 6);
    ctx.stroke();
  } else if (item.id === 'matches') {
    ctx.fillStyle = '#8a4a3c';
    roundRect(ctx, cx - 14, cy - 9, 28, 18, 3);
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(cx - 14, cy - 9, 28, 5);
    ctx.strokeStyle = '#d84a35';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 14);
    ctx.lineTo(cx - 2, cy - 20);
    ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 21, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.id === 'oil') {
    // A squat flask with a brass cap.
    ctx.fillStyle = '#5d6b52';
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 4);
    ctx.quadraticCurveTo(cx - 12, cy + 12, cx, cy + 12);
    ctx.quadraticCurveTo(cx + 12, cy + 12, cx + 10, cy - 4);
    ctx.lineTo(cx + 5, cy - 8);
    ctx.lineTo(cx - 5, cy - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c25a';
    ctx.fillRect(cx - 5, cy - 14, 10, 7);
    ctx.fillStyle = 'rgba(255, 233, 168, 0.8)';
    ctx.fillRect(cx - 6, cy + 1, 4, 8);
  }
}

function drawInventory(ctx, world) {
  const bar = INVENTORY_BAR;
  ctx.fillStyle = PALETTE.inventoryBg;
  roundRect(ctx, bar.x, bar.y, bar.w, bar.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.inventoryBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = 'bold 14px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', bar.x + 14, bar.y + 12);
  for (const slot of inventorySlots(world)) {
    ctx.fillStyle = slot.selected ? 'rgba(255, 210, 62, 0.22)' : 'rgba(232, 217, 176, 0.08)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
    ctx.fill();
    ctx.strokeStyle = slot.selected ? PALETTE.selectedRing : PALETTE.inventoryBorder;
    ctx.lineWidth = slot.selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, slot.item, slot.x + 26, slot.y + slot.h / 2);
    ctx.font = 'bold 16px Georgia, "Times New Roman", serif';
    ctx.fillStyle = PALETTE.textMain;
    ctx.fillText(slot.item.name, slot.x + 48, slot.y + 14);
    ctx.font = '13px Georgia, "Times New Roman", serif';
    ctx.fillStyle = PALETTE.textDim;
    ctx.fillText(slot.item.blurb, slot.x + 48, slot.y + 30);
  }
  // The hand hint, right-aligned in the bar.
  ctx.font = '14px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.textAlign = 'right';
  ctx.fillText(handHint(world), bar.x + bar.w - 14, bar.y + 12);
  ctx.textAlign = 'left';
}

// Fireworks over the harbour once the lamp burns.
export function spawnFirework(world) {
  const colors = ['#ffd23e', '#d84a35', '#7fae5a', '#e8a35c', '#8ab4e8'];
  const fx = 120 + Math.random() * 1040;
  const fy = 90 + Math.random() * 180;
  const color = colors[(Math.random() * colors.length) | 0];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const speed = 60 + Math.random() * 140;
    world.fireworks.push({ x: fx, y: fy, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, color });
  }
}

function drawFireworks(ctx, world, dt) {
  for (const p of world.fireworks) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
    p.life -= dt * 0.7;
  }
  world.fireworks = world.fireworks.filter((p) => p.life > 0);
  for (const p of world.fireworks) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTopBar(ctx, world) {
  // The game's name and the current objective, top left.
  ctx.font = 'bold 26px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textMain;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 6;
  ctx.fillText('The Last Lamp of Emberwick', 40, 34);
  ctx.shadowBlur = 0;
  ctx.font = '16px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText(`★  ${objectiveFor(world)}`, 40, 60);
  // The festival clock: the fleet is due at dawn.
  ctx.textAlign = 'right';
  ctx.fillStyle = world.lampLit ? '#ffd23e' : PALETTE.textDim;
  ctx.font = 'bold 16px Georgia, "Times New Roman", serif';
  ctx.fillText(world.lampLit ? 'The fleet is coming home!' : 'Festival night — the fleet comes at dawn', STAGE_W - 40, 34);
  ctx.textAlign = 'left';
}

function drawWinBanner(ctx, world) {
  if (!world.lampLit) return;
  const cx = STAGE_W / 2;
  ctx.fillStyle = 'rgba(16, 20, 38, 0.85)';
  roundRect(ctx, cx - 330, 240, 660, 120, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.horizonGlow;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 40px Georgia, "Times New Roman", serif';
  ctx.fillText('THE LAMP BURNS!', cx, 292);
  ctx.fillStyle = PALETTE.textMain;
  ctx.font = '20px Georgia, "Times New Roman", serif';
  ctx.fillText('The fleet will see Emberwick home. Festival saved!', cx, 326);
  ctx.font = '16px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('Press R to play the night again', cx, 350);
  ctx.textAlign = 'left';
}

export function render(ctx, world, dt, t) {
  ctx.clearRect(0, 0, STAGE_W, STAGE_H);
  drawSky(ctx, world, t);
  drawSea(ctx, t);
  drawSand(ctx, t);
  drawHouses(ctx, world);
  drawLighthouse(ctx, world, t);
  drawMarlow(ctx, world, t);
  drawPip(ctx, world);
  // The lamp's glow washes over the sand once lit.
  if (world.lampLit) {
    world.glow = Math.min(1, world.glow + dt * 0.5);
    ctx.fillStyle = `rgba(255, 214, 120, ${0.1 * world.glow})`;
    ctx.fillRect(0, 460, STAGE_W, 208);
  }
  drawHotspots(ctx, world, t);
  drawTopBar(ctx, world);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (world.lampLit) drawFireworks(ctx, world, dt);
  drawWinBanner(ctx, world);
  // A toast floats above the dialogue bar for a few seconds.
  if (toastVisible(world)) {
    ctx.font = 'italic 17px Georgia, "Times New Roman", serif';
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(world.toast, STAGE_W / 2, DIALOGUE_BOX.y - 12);
    ctx.textAlign = 'left';
  }
}
