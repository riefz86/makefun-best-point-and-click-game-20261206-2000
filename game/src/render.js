// Everything the eye sees, painted on one canvas: the two scenes, Ember and Marlow, the
// hotspot glows, the dialogue box, the inventory strip, the objective line, and the cursor
// label that says what a click would do. All art is drawn from shapes and gradients here —
// the game ships no image files at all.
import { FLOOR_Y, HOTSPOTS, ITEMS, PALETTE, SCENE_COTTAGE, VIEW } from './config.js';
import { fixedTable } from './random.js';
import { SCREEN_ENDING, SCREEN_TITLE } from './world.js';

const STARS = fixedTable(7, 48);
const SHIMMER = fixedTable(21, 24);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  let fakeCursor = null;

  function setFakeCursor(x, y, label) {
    fakeCursor = { x, y, label };
  }

  function clearFakeCursor() {
    fakeCursor = null;
  }

  // ---- scenery ----

  function drawDuskSky(ctx2, x, y, w, h) {
    const sky = ctx2.createLinearGradient(0, y, 0, y + h);
    sky.addColorStop(0, PALETTE.skyDuskTop);
    sky.addColorStop(0.55, PALETTE.skyDuskMid);
    sky.addColorStop(1, PALETTE.skyDuskLow);
    ctx2.fillStyle = sky;
    ctx2.fillRect(x, y, w, h);
    // Stars in the violet top.
    ctx2.fillStyle = 'rgba(255,255,240,0.9)';
    for (let i = 0; i < 18; i += 1) {
      ctx2.fillRect(x + STARS[i * 2] * w, y + STARS[i * 2 + 1] * h * 0.45, 2, 2);
    }
    // Moon.
    ctx2.fillStyle = '#f6ead0';
    ctx2.beginPath();
    ctx2.arc(x + w * 0.72, y + h * 0.24, 16, 0, Math.PI * 2);
    ctx2.fill();
    // Sea band.
    ctx2.fillStyle = PALETTE.seaNight;
    ctx2.fillRect(x, y + h * 0.68, w, h * 0.32);
    ctx2.strokeStyle = 'rgba(232,163,92,0.5)';
    ctx2.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const yy = y + h * (0.74 + i * 0.06);
      ctx2.beginPath();
      ctx2.moveTo(x + 12 + SHIMMER[i * 3] * 30, yy);
      ctx2.lineTo(x + w * 0.5 + SHIMMER[i * 3 + 1] * 60, yy);
      ctx2.stroke();
    }
  }

  function drawCottage(state, time) {
    // Walls and floor.
    const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    wall.addColorStop(0, PALETTE.wallTop);
    wall.addColorStop(1, PALETTE.wallBottom);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
    ctx.fillStyle = PALETTE.floorDark;
    ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
    ctx.strokeStyle = PALETTE.floorLine;
    ctx.lineWidth = 2;
    for (let y = FLOOR_Y + 34; y < VIEW.height; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, FLOOR_Y - 8, VIEW.width, 8);

    // Window with the dusk over the bay.
    ctx.fillStyle = '#3a2416';
    ctx.fillRect(840, 80, 322, 230);
    drawDuskSky(ctx, 852, 92, 298, 206);
    ctx.strokeStyle = '#3a2416';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(1001, 92);
    ctx.lineTo(1001, 298);
    ctx.moveTo(852, 195);
    ctx.lineTo(1150, 195);
    ctx.stroke();

    // Portrait of Old Keeper Anselm.
    ctx.fillStyle = '#2e1c10';
    ctx.fillRect(572, 90, 108, 146);
    ctx.fillStyle = '#c9a86a';
    ctx.fillRect(580, 98, 92, 130);
    ctx.fillStyle = '#3d2c1e';
    ctx.beginPath();
    ctx.arc(626, 152, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8d9b0';
    ctx.beginPath();
    ctx.arc(626, 146, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d2c1e';
    ctx.beginPath();
    ctx.arc(626, 196, 34, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#7a7a7a';
    ctx.beginPath();
    ctx.arc(626, 168, 12, 0, Math.PI * 2);
    ctx.fill();

    // Fireplace with a living fire.
    ctx.fillStyle = '#4a4a52';
    ctx.fillRect(52, 240, 218, 232);
    ctx.fillStyle = '#241812';
    ctx.beginPath();
    ctx.arc(161, 472, 78, Math.PI, 0);
    ctx.fill();
    const glow = ctx.createRadialGradient(161, 430, 10, 161, 430, 190);
    glow.addColorStop(0, 'rgba(255,140,46,0.45)');
    glow.addColorStop(1, 'rgba(255,140,46,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 240, 380, 260);
    for (let i = 0; i < 3; i += 1) {
      const flick = Math.sin(time * 7 + i * 2.1) * 8;
      const fx = 128 + i * 33;
      const fh = 52 + flick + (i === 1 ? 18 : 0);
      ctx.fillStyle = i === 1 ? PALETTE.fireCore : PALETTE.fireMid;
      ctx.beginPath();
      ctx.moveTo(fx - 16, 472);
      ctx.quadraticCurveTo(fx - 20, 472 - fh * 0.6, fx, 472 - fh);
      ctx.quadraticCurveTo(fx + 20, 472 - fh * 0.6, fx + 16, 472);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#5e3a22';
    ctx.fillRect(52, 232, 218, 16);

    // Rug under Marlow's chair.
    ctx.fillStyle = '#7a2e2e';
    ctx.beginPath();
    ctx.ellipse(371, 500, 130, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8b23a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(371, 500, 104, 18, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Marlow's armchair.
    ctx.fillStyle = '#5a2e1e';
    roundRect(ctx, 296, 330, 150, 150, 18);
    ctx.fill();
    ctx.fillStyle = '#6e3a26';
    roundRect(ctx, 310, 316, 122, 60, 14);
    ctx.fill();

    // Round table with candle and (while they are there) spectacles.
    ctx.fillStyle = '#4a2e18';
    ctx.fillRect(576, 470, 10, 40);
    ctx.fillRect(646, 470, 10, 40);
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.ellipse(582, 462, 88, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.fillRect(612, 424, 10, 30);
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.arc(617, 418, 6, 0, Math.PI * 2);
    ctx.fill();
    if (!state.flags.spectaclesTaken) {
      ctx.strokeStyle = '#2e2118';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(556, 452, 9, 0, Math.PI * 2);
      ctx.arc(578, 452, 9, 0, Math.PI * 2);
      ctx.moveTo(565, 452);
      ctx.lineTo(569, 452);
      ctx.stroke();
    }

    // Wooden chest, open once the oil is taken.
    ctx.fillStyle = '#6e4a2a';
    ctx.fillRect(716, 500, 168, 80);
    ctx.fillStyle = '#54371e';
    ctx.fillRect(716, 500, 168, 10);
    ctx.fillStyle = '#e8b23a';
    ctx.fillRect(790, 528, 20, 14);
    if (state.flags.chestOpen) {
      // The lid stands open behind the chest, hinged at its back edge.
      ctx.fillStyle = '#8a5f38';
      ctx.fillRect(722, 392, 156, 104);
      ctx.fillStyle = '#54371e';
      ctx.fillRect(722, 392, 156, 8);
      ctx.fillRect(722, 488, 156, 8);
      const inner = ctx.createRadialGradient(800, 500, 4, 800, 500, 46);
      inner.addColorStop(0, 'rgba(255,215,106,0.4)');
      inner.addColorStop(1, 'rgba(255,215,106,0)');
      ctx.fillStyle = inner;
      ctx.fillRect(716, 454, 168, 56);
    } else {
      ctx.fillStyle = '#8a5f38';
      ctx.beginPath();
      ctx.arc(800, 500, 84, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#54371e';
      ctx.fillRect(716, 496, 168, 8);
    }

    // Old boot by the door.
    ctx.fillStyle = '#3a2416';
    ctx.beginPath();
    ctx.moveTo(1000, 640);
    ctx.lineTo(1000, 600);
    ctx.lineTo(1024, 600);
    ctx.lineTo(1024, 626);
    ctx.lineTo(1076, 626);
    ctx.quadraticCurveTo(1084, 640, 1070, 640);
    ctx.closePath();
    ctx.fill();

    // Arched door to the lamp room stairs.
    ctx.fillStyle = '#2e1c10';
    ctx.beginPath();
    ctx.moveTo(1140, 472);
    ctx.lineTo(1140, 220);
    ctx.quadraticCurveTo(1201, 148, 1262, 220);
    ctx.lineTo(1262, 472);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a2e18';
    ctx.fillRect(1196, 300, 10, 172);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LAMP ROOM', 1201, 252);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('↑', 1201, 282);
  }

  function drawLampRoom(state, time) {
    const lit = state.flags.lampLit;
    const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    wall.addColorStop(0, lit ? '#3a2a4a' : '#16233d');
    wall.addColorStop(1, lit ? '#6e4426' : '#0e1830');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
    ctx.fillStyle = lit ? '#7a5230' : '#1c2733';
    ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    for (let y = FLOOR_Y + 34; y < VIEW.height; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }

    // Tall windows on the night (or dawn) sea.
    for (const [wx, dawn] of [[110, false], [910, true]]) {
      ctx.fillStyle = '#0a1220';
      ctx.fillRect(wx, 110, 260, 240);
      if (lit && dawn) {
        const dawnSky = ctx.createLinearGradient(0, 110, 0, 350);
        dawnSky.addColorStop(0, '#7a3a68');
        dawnSky.addColorStop(0.6, '#e8825a');
        dawnSky.addColorStop(1, '#f6c453');
        ctx.fillStyle = dawnSky;
        ctx.fillRect(wx + 8, 118, 244, 224);
        ctx.fillStyle = '#f6ead0';
        ctx.beginPath();
        ctx.arc(wx + 130, 300, 22, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const night = ctx.createLinearGradient(0, 110, 0, 350);
        night.addColorStop(0, '#0e1830');
        night.addColorStop(1, '#1d2f4d');
        ctx.fillStyle = night;
        ctx.fillRect(wx + 8, 118, 244, 224);
        ctx.fillStyle = 'rgba(255,255,240,0.9)';
        for (let i = 0; i < 10; i += 1) {
          ctx.fillRect(wx + 20 + STARS[i * 2] * 220, 130 + STARS[i * 2 + 1] * 90, 2, 2);
        }
        ctx.fillStyle = PALETTE.seaNight;
        ctx.fillRect(wx + 8, 290, 244, 52);
      }
      ctx.strokeStyle = '#0a1220';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(wx + 130, 118);
      ctx.lineTo(wx + 130, 342);
      ctx.stroke();
    }

    // Stairs down.
    ctx.fillStyle = '#2e1c10';
    ctx.beginPath();
    ctx.moveTo(52, 560);
    ctx.lineTo(52, 340);
    ctx.quadraticCurveTo(112, 290, 172, 340);
    ctx.lineTo(172, 560);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DOWN', 112, 330);

    // The great lamp on its pedestal.
    ctx.fillStyle = '#3a2c1a';
    ctx.fillRect(580, 520, 120, 60);
    ctx.fillStyle = '#6e4a2a';
    ctx.fillRect(560, 500, 160, 22);
    ctx.fillStyle = '#8a6a2a';
    ctx.beginPath();
    ctx.arc(640, 330, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lit ? '#ffe9a8' : '#2a2f38';
    ctx.beginPath();
    ctx.arc(640, 330, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lit ? '#e8b23a' : '#5a5a5a';
    ctx.lineWidth = 5;
    for (let r = 30; r <= 90; r += 30) {
      ctx.beginPath();
      ctx.arc(640, 330, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(640, 330, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = lit ? '#fff3c4' : '#3a3a3a';
    ctx.beginPath();
    ctx.arc(640, 330, 16, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      const beam = ctx.createRadialGradient(640, 330, 20, 640, 330, 420);
      beam.addColorStop(0, 'rgba(255,220,120,0.55)');
      beam.addColorStop(1, 'rgba(255,220,120,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(200, 0, 880, 560);
      const sweep = Math.sin(time * 0.6) * 0.35;
      ctx.save();
      ctx.translate(640, 330);
      ctx.rotate(sweep);
      ctx.fillStyle = 'rgba(255,230,150,0.16)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(430, -38);
      ctx.lineTo(430, 38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // ---- people ----

  function drawMarlow(state, time) {
    const doze = Math.sin(time * 1.2) * 3;
    // Shawl and body, seated.
    ctx.fillStyle = PALETTE.marlowShawl;
    ctx.beginPath();
    ctx.moveTo(322, 470);
    ctx.quadraticCurveTo(310, 400, 348, 372);
    ctx.lineTo(420, 372);
    ctx.quadraticCurveTo(448, 410, 436, 470);
    ctx.closePath();
    ctx.fill();
    // Head with grey beard.
    ctx.fillStyle = '#f0c8a0';
    ctx.beginPath();
    ctx.arc(384, 352 + doze, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(384, 368 + doze, 18, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(384, 332 + doze, 22, Math.PI, 0);
    ctx.fill();
    // Closed, dozing eyes.
    ctx.strokeStyle = '#2e2118';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(374, 350 + doze);
    ctx.lineTo(380, 350 + doze);
    ctx.moveTo(388, 350 + doze);
    ctx.lineTo(394, 350 + doze);
    ctx.stroke();
    // Spectacles, once returned.
    if (state.flags.gaveSpectacles) {
      ctx.strokeStyle = '#2e2118';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(377, 350 + doze, 6, 0, Math.PI * 2);
      ctx.arc(391, 350 + doze, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function drawEmber(state) {
    const p = state.player;
    const bob = p.moving ? Math.abs(Math.sin(p.bob)) * 4 : 0;
    const legSwing = p.moving ? Math.sin(p.bob) * 8 : 0;
    ctx.save();
    ctx.translate(p.x, p.y - bob);
    ctx.scale(p.facing, 1);
    // Legs.
    ctx.strokeStyle = '#1e2a44';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    // Coat.
    ctx.fillStyle = PALETTE.emberCoat;
    ctx.beginPath();
    ctx.moveTo(-16, -30);
    ctx.lineTo(-12, -72);
    ctx.lineTo(12, -72);
    ctx.lineTo(16, -30);
    ctx.closePath();
    ctx.fill();
    // Red scarf, streaming behind.
    ctx.fillStyle = PALETTE.emberScarf;
    ctx.beginPath();
    ctx.moveTo(-10, -70);
    ctx.quadraticCurveTo(-34, -66 + bob, -30, -52);
    ctx.quadraticCurveTo(-16, -58, -8, -60);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-12, -72, 24, 8);
    // Head and hair.
    ctx.fillStyle = '#f0c8a0';
    ctx.beginPath();
    ctx.arc(2, -84, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3a22';
    ctx.beginPath();
    ctx.arc(0, -88, 13, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-13, -88, 6, 16);
    // Hand lantern, warm and lit.
    ctx.fillStyle = '#2e2118';
    ctx.fillRect(14, -52, 10, 14);
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.arc(19, -45, 5, 0, Math.PI * 2);
    ctx.fill();
    const lampGlow = ctx.createRadialGradient(19, -45, 2, 19, -45, 34);
    lampGlow.addColorStop(0, 'rgba(255,215,106,0.5)');
    lampGlow.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.arc(19, -45, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---- interface ----

  function drawHotspotGlows(state, time, hovered) {
    const spots = HOTSPOTS[state.scene];
    spots.forEach((spot, index) => {
      const [x, y, w, h] = spot.rect;
      const isHover = hovered && hovered.id === spot.id;
      const pulse = 0.35 + 0.25 * Math.sin(time * 2 + index * 1.3);
      ctx.strokeStyle = isHover
        ? 'rgba(255,215,106,0.95)'
        : `rgba(255,215,106,${pulse.toFixed(3)})`;
      ctx.lineWidth = isHover ? 4 : 2;
      roundRect(ctx, x, y, w, h, 12);
      ctx.stroke();
      if (isHover) {
        ctx.fillStyle = 'rgba(255,215,106,0.12)';
        roundRect(ctx, x, y, w, h, 12);
        ctx.fill();
      }
    });
  }

  function drawObjective(state) {
    const f = state.flags;
    let goal = 'Talk to Old Marlow.';
    if (f.lampLit) goal = 'The lantern burns! Dawn is breaking.';
    else if (f.oiledLamp) goal = 'Strike the flint on the great lamp.';
    else if (f.tookFlint) goal = 'Oil the great lamp, then strike the flint.';
    else if (f.gaveSpectacles) goal = 'The flint is in Marlow’s old boot.';
    else if (f.tookOil) goal = 'Marlow cannot remember where the flint is...';
    else if (f.metMarlow) goal = 'Find lamp oil — Marlow says it is in the chest.';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(20,12,6,0.55)';
    roundRect(ctx, 14, 12, ctx.measureText(goal).width + 92, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#f2e3c2';
    ctx.fillText(`✦ ${goal}`, 28, 33);
  }

  function drawItemIcon(item, x, y, size) {
    const s = size / 64;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (item === 'oil') {
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath();
      ctx.moveTo(26, 8);
      ctx.lineTo(38, 8);
      ctx.lineTo(38, 18);
      ctx.lineTo(48, 30);
      ctx.lineTo(48, 52);
      ctx.quadraticCurveTo(48, 58, 42, 58);
      ctx.lineTo(22, 58);
      ctx.quadraticCurveTo(16, 58, 16, 52);
      ctx.lineTo(16, 30);
      ctx.lineTo(26, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8a6a2a';
      ctx.fillRect(24, 4, 16, 6);
      ctx.fillStyle = '#e8b23a';
      ctx.fillRect(22, 34, 20, 4);
    } else if (item === 'flint') {
      ctx.fillStyle = '#8a8f96';
      ctx.beginPath();
      ctx.moveTo(14, 44);
      ctx.lineTo(26, 12);
      ctx.lineTo(46, 16);
      ctx.lineTo(52, 40);
      ctx.lineTo(34, 54);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6a6f76';
      ctx.beginPath();
      ctx.moveTo(26, 12);
      ctx.lineTo(46, 16);
      ctx.lineTo(38, 34);
      ctx.lineTo(22, 30);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.strokeStyle = '#2e2118';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(22, 34, 11, 0, Math.PI * 2);
      ctx.arc(42, 34, 11, 0, Math.PI * 2);
      ctx.moveTo(33, 34);
      ctx.lineTo(31, 34);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawInventory(state) {
    ctx.fillStyle = PALETTE.uiBar;
    ctx.fillRect(0, 648, VIEW.width, 72);
    ctx.fillStyle = PALETTE.uiBarEdge;
    ctx.fillRect(0, 648, VIEW.width, 3);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c9a86a';
    ctx.fillText('PACK', 24, 672);
    const slots = Math.max(2, state.inventory.length);
    for (let i = 0; i < slots; i += 1) {
      const x = 84 + i * 76;
      const item = state.inventory[i];
      ctx.strokeStyle = state.selectedItem === item ? PALETTE.gold : '#6e5636';
      ctx.lineWidth = state.selectedItem === item ? 3 : 1.5;
      if (!item) ctx.setLineDash([5, 4]);
      roundRect(ctx, x, 656, 56, 56, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      if (item) {
        drawItemIcon(item, x + 6, 658, 44);
        ctx.font = '11px Georgia, serif';
        ctx.fillStyle = '#f2e3c2';
        ctx.textAlign = 'center';
        ctx.fillText(ITEMS[item].name, x + 28, 706);
      }
    }
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = '#c9a86a';
    ctx.textAlign = 'right';
    ctx.fillText('Click an object, then click where to use it.', VIEW.width - 24, 690);
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    if (!d) return;
    ctx.fillStyle = 'rgba(20,12,6,0.88)';
    roundRect(ctx, 90, 540, 1100, 100, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    roundRect(ctx, 90, 540, 1100, 100, 12);
    ctx.stroke();
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(d.speaker, 116, 568);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#f2e3c2';
    const lines = wrapText(ctx, d.text, 1048);
    lines.forEach((line, i) => ctx.fillText(line, 116, 596 + i * 24));
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = '#c9a86a';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', 1172, 626);
  }

  function drawCursorLabel(pointer, label) {
    if (!label || !pointer) return;
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(label).width + 24;
    const x = Math.min(pointer.x + 18, VIEW.width - w - 8);
    const y = Math.max(pointer.y - 34, 8);
    ctx.fillStyle = 'rgba(20,12,6,0.85)';
    roundRect(ctx, x, y, w, 28, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, w, 28, 14);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 12, y + 19);
    // The pointer dot itself.
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e2118';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, 7, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawTitle(state, time) {
    ctx.fillStyle = 'rgba(10,6,20,0.62)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // A dark card behind the title, so the words never fight the painting behind them.
    ctx.fillStyle = 'rgba(10,6,20,0.55)';
    roundRect(ctx, 150, 120, 980, 350, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,178,58,0.6)';
    ctx.lineWidth = 2;
    roundRect(ctx, 150, 120, 980, 350, 18);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('Ember & the Last Lantern', 640, 250);
    ctx.fillStyle = '#f2e3c2';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('A point-and-click tale of one last light', 640, 300);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#c9a86a';
    ctx.fillText('The great lamp must burn before dawn — and only Ember can light it.', 640, 340);
    const blink = 0.6 + 0.4 * Math.sin(time * 3);
    ctx.fillStyle = `rgba(255,233,168,${blink.toFixed(3)})`;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('— Click to begin —', 640, 440);
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('An original game · painted in code · no network needed', 640, 690);
  }

  function drawEnding(state) {
    ctx.fillStyle = 'rgba(60,30,0,0.35)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const glow = ctx.createRadialGradient(640, 330, 20, 640, 330, 500);
    glow.addColorStop(0, 'rgba(255,220,120,0.5)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = 'rgba(20,12,6,0.85)';
    roundRect(ctx, 190, 150, 900, 260, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    roundRect(ctx, 190, 150, 900, 260, 16);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('The lantern burns bright.', 640, 220);
    ctx.fillStyle = '#f2e3c2';
    ctx.font = '22px Georgia, serif';
    ctx.fillText('Dawn breaks over Grey Gull Bay. The ships are safe —', 640, 268);
    ctx.fillText('and so is the light, thanks to Ember.', 640, 300);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('— THE END —', 640, 360);
    ctx.fillStyle = '#c9a86a';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillText('Click to play again', 640, 392);
  }

  function draw(state, input, time) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (state.scene === SCENE_COTTAGE) drawCottage(state, time);
    else drawLampRoom(state, time);
    const hovered = input ? input.pointer.hover : null;
    if (state.screen !== SCREEN_TITLE) drawHotspotGlows(state, time, hovered);
    if (state.scene === SCENE_COTTAGE) drawMarlow(state, time);
    drawEmber(state);
    if (state.screen === SCREEN_TITLE) {
      drawTitle(state, time);
      return;
    }
    drawObjective(state);
    drawDialogue(state);
    drawInventory(state);
    if (state.screen === SCREEN_ENDING) drawEnding(state);
    if (fakeCursor) drawCursorLabel(fakeCursor, fakeCursor.label);
    else if (input && input.pointer.inside) drawCursorLabel(input.pointer, input.cursorLabel());
  }

  return { draw, setFakeCursor, clearFakeCursor, drawItemIcon };
}
