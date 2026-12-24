// Canvas painting for Embervale: pre-rendered terrain plus every actor.
// All art is drawn with paths at run time, so the game ships no image files.

import { WORLD, ALL_ROADS, seededRandom } from "./world.js";

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function blob(ctx, cx, cy, rx, ry, wobble, rand) {
  ctx.beginPath();
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const k = 1 + Math.sin(a * 3 + cx * 0.01) * wobble + (rand() - 0.5) * wobble;
    const x = cx + Math.cos(a) * rx * k;
    const y = cy + Math.sin(a) * ry * k;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function strokeRoad(ctx, points, width, color, dash = []) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.setLineDash(dash);
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.restore();
}

// Paint the whole valley once onto an offscreen canvas. Each frame then
// copies only the camera window, which keeps driving smooth.
export function makeTerrain() {
  const c = document.createElement("canvas");
  c.width = WORLD.w;
  c.height = WORLD.h;
  const ctx = c.getContext("2d");
  const rand = seededRandom(987654);

  const base = ctx.createLinearGradient(0, 0, WORLD.w, WORLD.h);
  base.addColorStop(0, "#6fae52");
  base.addColorStop(0.45, "#7fbc5a");
  base.addColorStop(1, "#93c465");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);

  // Meadow mottling.
  for (let i = 0; i < 700; i++) {
    const x = rand() * WORLD.w;
    const y = rand() * WORLD.h;
    ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,190,0.07)" : "rgba(30,90,40,0.08)";
    ctx.beginPath();
    ctx.ellipse(x, y, 40 + rand() * 130, 24 + rand() * 70, rand() * 3, 0, 6.29);
    ctx.fill();
  }

  // Biomes: pine forest floor, snowfield, ember dunes.
  ctx.fillStyle = "#4c8a4e";
  blob(ctx, 850, 800, 950, 700, 0.1, rand); ctx.fill();
  ctx.fillStyle = "#57975a";
  blob(ctx, 700, 700, 700, 520, 0.12, rand); ctx.fill();
  ctx.fillStyle = "#eef4f4";
  blob(ctx, 2450, 330, 980, 430, 0.1, rand); ctx.fill();
  ctx.fillStyle = "#e2eef2";
  blob(ctx, 2350, 430, 700, 330, 0.12, rand); ctx.fill();
  ctx.fillStyle = "#eac37e";
  blob(ctx, 2580, 1560, 620, 500, 0.1, rand); ctx.fill();
  ctx.fillStyle = "#f2d191";
  blob(ctx, 2500, 1500, 440, 340, 0.14, rand); ctx.fill();
  // Dune ridges.
  ctx.strokeStyle = "rgba(190,140,70,0.45)";
  ctx.lineWidth = 7;
  for (let i = 0; i < 16; i++) {
    const y = 1180 + i * 52;
    ctx.beginPath();
    for (let x = 2050; x < 3120; x += 40) {
      const yy = y + Math.sin(x / 190 + i) * 22;
      if (x === 2050) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Snow sparkle and mountain teeth along the north edge.
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillRect(1650 + rand() * 1650, rand() * 650, 3, 3);
  }
  for (let i = 0; i < 9; i++) {
    const x = 1750 + i * 190;
    const peak = 60 + rand() * 90;
    ctx.fillStyle = "#b9cdd6";
    ctx.beginPath();
    ctx.moveTo(x - 130, 230); ctx.lineTo(x, peak); ctx.lineTo(x + 130, 230); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(x - 42, peak + 58); ctx.lineTo(x, peak); ctx.lineTo(x + 42, peak + 58);
    ctx.lineTo(x + 14, peak + 42); ctx.lineTo(x, peak + 62); ctx.lineTo(x - 16, peak + 42);
    ctx.closePath(); ctx.fill();
  }

  // Farm fields around the village and mill.
  const fields = [
    [330, 1480, 300, 170, "#d9b95c"], [360, 1980, 330, 180, "#a8c256"],
    [980, 1820, 320, 190, "#c9a94e"], [1420, 1080, 300, 170, "#9fbf57"],
    [2050, 2050, 340, 190, "#d9b95c"],
  ];
  for (const [x, y, w, h, color] of fields) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, w, h, 18); ctx.fill();
    ctx.strokeStyle = "rgba(120,90,40,0.20)";
    ctx.lineWidth = 5;
    for (let row = y + 22; row < y + h - 8; row += 26) {
      ctx.beginPath(); ctx.moveTo(x + 14, row); ctx.lineTo(x + w - 14, row); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(120,90,40,0.4)";
    ctx.lineWidth = 4;
    roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  }

  // Mirror Lake, the river east, and the sea.
  const water = ctx.createRadialGradient(1720, 1780, 60, 1780, 1850, 520);
  water.addColorStop(0, "#6fc7d8");
  water.addColorStop(1, "#2f8fb5");
  ctx.fillStyle = "#e6d29a";
  blob(ctx, 1780, 1850, 465, 305, 0.05, rand); ctx.fill();
  ctx.fillStyle = water;
  blob(ctx, 1780, 1850, 430, 270, 0.05, rand); ctx.fill();
  ctx.strokeStyle = "#3fa7c4";
  ctx.lineWidth = 54;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(2160, 1920);
  ctx.bezierCurveTo(2450, 2020, 2750, 1980, 3220, 2080);
  ctx.stroke();
  ctx.fillStyle = "#2f8fb5";
  ctx.beginPath();
  ctx.moveTo(3180, 0);
  for (let y = 0; y <= WORLD.h; y += 80) ctx.lineTo(3180 - Math.sin(y / 300) * 60, y);
  ctx.lineTo(WORLD.w, WORLD.h); ctx.lineTo(WORLD.w, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let y = 30; y < WORLD.h; y += 64) {
    ctx.beginPath();
    ctx.ellipse(3172 - Math.sin(y / 300) * 60, y, 26, 7, 0.4, 0, 6.29);
    ctx.fill();
  }

  // Roads on top of the land, under the actors.
  for (const road of ALL_ROADS) {
    strokeRoad(ctx, road, 58, "#a97f4a");
    strokeRoad(ctx, road, 46, "#dec08a");
    strokeRoad(ctx, road, 5, "rgba(255,250,230,0.75)", [26, 30]);
  }
  // Village plaza and harbor planks.
  ctx.fillStyle = "#d8bd8a";
  ctx.beginPath(); ctx.ellipse(700, 1760, 190, 130, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "rgba(140,105,60,0.5)"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(700, 1760, 150, 98, 0, 0, 6.29); ctx.stroke();
  ctx.fillStyle = "#9a6b40";
  ctx.fillRect(2880, 2180, 300, 120);
  ctx.strokeStyle = "rgba(70,45,25,0.55)"; ctx.lineWidth = 3;
  for (let x = 2896; x < 3180; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, 2180); ctx.lineTo(x, 2300); ctx.stroke();
  }
  // World edge: a hedge of dark green so the border reads as a place.
  ctx.strokeStyle = "rgba(24,64,34,0.85)";
  ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, WORLD.w - 26, WORLD.h - 26);
  return c;
}

export function drawTree(ctx, tree, x, y, t) {
  const s = tree.s;
  const sway = Math.sin(t * 1.3 + tree.phase) * 2;
  ctx.fillStyle = "rgba(20,50,25,0.25)";
  ctx.beginPath(); ctx.ellipse(x + 8 * s, y + 4, 26 * s, 9 * s, 0, 0, 6.29); ctx.fill();
  if (tree.kind === "cactus") {
    ctx.fillStyle = "#3e8e5a";
    roundRect(ctx, x - 8 * s, y - 58 * s, 16 * s, 58 * s, 8 * s); ctx.fill();
    roundRect(ctx, x - 26 * s, y - 42 * s, 12 * s, 26 * s, 6 * s); ctx.fill();
    roundRect(ctx, x + 14 * s, y - 48 * s, 12 * s, 30 * s, 6 * s); ctx.fill();
    ctx.fillStyle = "#ef7aa0";
    ctx.beginPath(); ctx.arc(x, y - 62 * s, 6 * s, 0, 6.29); ctx.fill();
    return;
  }
  ctx.fillStyle = "#6b4527";
  ctx.fillRect(x - 5 * s, y - 26 * s, 10 * s, 28 * s);
  if (tree.kind === "pine") {
    const layers = [[46, -18], [38, -52], [28, -84]];
    layers.forEach(([w, top], i) => {
      ctx.fillStyle = ["#2e6b3e", "#357a46", "#3f8a50"][i];
      ctx.beginPath();
      ctx.moveTo(x - w * s + sway * i * 0.4, y + top * s + 34 * s);
      ctx.lineTo(x + sway * (i + 1) * 0.4, y + top * s - 26 * s);
      ctx.lineTo(x + w * s + sway * i * 0.4, y + top * s + 34 * s);
      ctx.closePath(); ctx.fill();
      if (tree.snow) {
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        ctx.beginPath();
        ctx.moveTo(x - w * 0.45 * s, y + top * s + 2 * s);
        ctx.lineTo(x, y + top * s - 26 * s);
        ctx.lineTo(x + w * 0.45 * s, y + top * s + 2 * s);
        ctx.closePath(); ctx.fill();
      }
    });
  } else {
    const blobs = [[0, -62, 40], [-30, -42, 29], [30, -42, 29], [0, -34, 34]];
    blobs.forEach(([dx, dy, r], i) => {
      ctx.fillStyle = ["#4d9a4c", "#57a854", "#57a854", "#65b95e"][i];
      ctx.beginPath(); ctx.arc(x + dx * s + sway, y + dy * s, r * s, 0, 6.29); ctx.fill();
    });
    ctx.fillStyle = "rgba(255,255,190,0.35)";
    ctx.beginPath(); ctx.arc(x - 14 * s + sway, y - 74 * s, 15 * s, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#e4572e";
    [[-18, -52], [16, -66], [4, -38]].forEach(([dx, dy]) => {
      ctx.beginPath(); ctx.arc(x + dx * s + sway, y + dy * s, 4.5 * s, 0, 6.29); ctx.fill();
    });
  }
}

export function drawHouse(ctx, house, x, y, t) {
  const [, , wall, roof] = house;
  ctx.fillStyle = "rgba(20,50,25,0.25)";
  ctx.beginPath(); ctx.ellipse(x + 10, y + 42, 78, 16, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = wall;
  roundRect(ctx, x - 58, y - 34, 116, 76, 8); ctx.fill();
  ctx.strokeStyle = "rgba(90,60,35,0.5)"; ctx.lineWidth = 3;
  roundRect(ctx, x - 58, y - 34, 116, 76, 8); ctx.stroke();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 72, y - 30); ctx.lineTo(x, y - 92); ctx.lineTo(x + 72, y - 30);
  ctx.lineTo(x + 52, y - 30); ctx.lineTo(x, y - 72); ctx.lineTo(x - 52, y - 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8a8f94";
  ctx.fillRect(x + 30, y - 84, 16, 34);
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  for (let i = 0; i < 3; i++) {
    const rise = ((t * 14 + i * 22) % 66);
    ctx.beginPath();
    ctx.arc(x + 38 + Math.sin(t + i) * 4, y - 92 - rise, 6 + rise * 0.16, 0, 6.29);
    ctx.fill();
  }
  ctx.fillStyle = "#6b4527";
  roundRect(ctx, x - 13, y - 2, 26, 44, 10); ctx.fill();
  ctx.fillStyle = "#ffd166";
  ctx.beginPath(); ctx.arc(x + 6, y + 20, 3, 0, 6.29); ctx.fill();
  for (const dx of [-38, 38]) {
    ctx.fillStyle = "#ffe9a8";
    roundRect(ctx, x + dx - 11, y - 16, 22, 24, 4); ctx.fill();
    ctx.strokeStyle = "#6b4527"; ctx.lineWidth = 3;
    roundRect(ctx, x + dx - 11, y - 16, 22, 24, 4); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + dx, y - 16); ctx.lineTo(x + dx, y + 8);
    ctx.moveTo(x + dx - 11, y - 4); ctx.lineTo(x + dx + 11, y - 4);
    ctx.stroke();
  }
}

export function drawLandmark(ctx, place, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(20,50,25,0.25)";
  ctx.beginPath(); ctx.ellipse(10, 46, 74, 15, 0, 0, 6.29); ctx.fill();
  if (place.kind === "tower") {
    ctx.fillStyle = "#b8b0a0";
    ctx.beginPath();
    ctx.moveTo(-34, 46); ctx.lineTo(-26, -110); ctx.lineTo(26, -110); ctx.lineTo(34, 46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(90,80,65,0.6)"; ctx.lineWidth = 3;
    for (let row = -80; row < 40; row += 30) {
      ctx.beginPath(); ctx.moveTo(-31, row); ctx.lineTo(31, row); ctx.stroke();
    }
    ctx.fillStyle = "#2f7d4a";
    ctx.beginPath();
    ctx.moveTo(-46, -106); ctx.lineTo(0, -176); ctx.lineTo(46, -106); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#5b3a22"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -176); ctx.lineTo(0, -206); ctx.stroke();
    ctx.fillStyle = "#ffb703";
    const wave = Math.sin(t * 5) * 5;
    ctx.beginPath();
    ctx.moveTo(0, -206); ctx.lineTo(38, -196 + wave); ctx.lineTo(0, -184); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    roundRect(ctx, -12, -92, 24, 30, 10); ctx.fill();
    ctx.fillStyle = "#5b3a22";
    roundRect(ctx, -14, 4, 28, 42, 12); ctx.fill();
  } else if (place.kind === "mill") {
    drawHouse(ctx, [0, 0, "#f7ecd2", "#8c5a2b"], 0, 6, t);
    ctx.save();
    ctx.translate(0, -64);
    ctx.rotate(t * 0.55);
    ctx.fillStyle = "#fff6dd";
    ctx.strokeStyle = "#8c5a2b"; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(12, -18); ctx.lineTo(14, -86); ctx.lineTo(-4, -86);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#6b4527";
    ctx.beginPath(); ctx.arc(0, -64, 10, 0, 6.29); ctx.fill();
    // Water wheel beside the mill race.
    ctx.strokeStyle = "#7a5230"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(86, 26, 30, 0, 6.29); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = t * 0.8 + (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(86, 26);
      ctx.lineTo(86 + Math.cos(a) * 30, 26 + Math.sin(a) * 30);
      ctx.stroke();
    }
  } else if (place.kind === "lighthouse") {
    const beam = Math.sin(t * 0.45) * 0.5;
    ctx.save();
    ctx.translate(0, -168);
    ctx.rotate(beam);
    const grad = ctx.createLinearGradient(0, 0, -430, 0);
    grad.addColorStop(0, "rgba(255,240,170,0.55)");
    grad.addColorStop(1, "rgba(255,240,170,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-430, -58); ctx.lineTo(-430, 58); ctx.closePath(); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#f4f1e6" : "#d64541";
      const topW = 24 - i * 1.6;
      const botW = 27 - i * 1.6;
      const yy = 46 - i * 38;
      ctx.beginPath();
      ctx.moveTo(-botW, yy); ctx.lineTo(-topW, yy - 38);
      ctx.lineTo(topW, yy - 38); ctx.lineTo(botW, yy);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#33414e";
    roundRect(ctx, -24, -168, 48, 28, 6); ctx.fill();
    ctx.fillStyle = "#ffe66d";
    ctx.beginPath(); ctx.arc(0, -154, 13, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#d64541";
    ctx.beginPath();
    ctx.moveTo(-30, -168); ctx.lineTo(0, -198); ctx.lineTo(30, -168); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#5b3a22";
    roundRect(ctx, -12, 10, 24, 36, 10); ctx.fill();
  } else if (place.kind === "shrine") {
    ctx.fillStyle = "#8fa3ad";
    roundRect(ctx, -78, -96, 20, 142, 6); ctx.fill();
    roundRect(ctx, 58, -96, 20, 142, 6); ctx.fill();
    ctx.fillStyle = "#b5502f";
    roundRect(ctx, -104, -126, 208, 24, 10); ctx.fill();
    roundRect(ctx, -84, -82, 168, 16, 8); ctx.fill();
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, -104, -134, 208, 12, 6); ctx.fill();
    ctx.fillStyle = "#6b7f8a";
    roundRect(ctx, -34, 18, 68, 28, 6); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(0, 4, 12 + Math.sin(t * 3) * 2, 0, 6.29); ctx.fill();
  } else if (place.kind === "harbor") {
    // Two fishing boats with striped sails.
    for (const [dx, sail] of [[150, "#ef7aa0"], [235, "#ffd166"]]) {
      const bob = Math.sin(t * 1.6 + dx) * 4;
      ctx.fillStyle = "#7a4a2b";
      ctx.beginPath();
      ctx.moveTo(dx - 52, 30 + bob); ctx.lineTo(dx + 52, 30 + bob);
      ctx.lineTo(dx + 34, 56 + bob); ctx.lineTo(dx - 34, 56 + bob);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#5b3a22"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(dx, 28 + bob); ctx.lineTo(dx, -74 + bob); ctx.stroke();
      ctx.fillStyle = sail;
      ctx.beginPath();
      ctx.moveTo(dx + 4, -70 + bob); ctx.lineTo(dx + 48, 22 + bob); ctx.lineTo(dx + 4, 22 + bob);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(dx - 4, -58 + bob); ctx.lineTo(dx - 36, 22 + bob); ctx.lineTo(dx - 4, 22 + bob);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#a97f4a";
    roundRect(ctx, -70, 6, 44, 40, 4); ctx.fill();
    roundRect(ctx, -22, 16, 38, 32, 4); ctx.fill();
    ctx.strokeStyle = "#6b4527"; ctx.lineWidth = 3;
    roundRect(ctx, -70, 6, 44, 40, 4); ctx.stroke();
  } else if (place.kind === "village") {
    // Post house with a big lantern sign, plus market stalls.
    drawHouse(ctx, [0, 0, "#fff3d6", "#b5502f"], 0, -6, t);
    ctx.strokeStyle = "#5b3a22"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(66, -66); ctx.lineTo(66, 44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(66, -66); ctx.lineTo(104, -66); ctx.stroke();
    const glow = ctx.createRadialGradient(104, -38, 4, 104, -38, 54);
    glow.addColorStop(0, "rgba(255,205,90,0.9)");
    glow.addColorStop(1, "rgba(255,205,90,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(104, -38, 54, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#ffb703";
    roundRect(ctx, 92, -56, 24, 34, 9); ctx.fill();
    ctx.strokeStyle = "#8c5a2b"; ctx.lineWidth = 3;
    roundRect(ctx, 92, -56, 24, 34, 9); ctx.stroke();
    for (const [dx, color] of [[-150, "#2f7d6b"], [150, "#c94f6d"]]) {
      ctx.fillStyle = "#8a5a34";
      ctx.fillRect(dx - 46, 12, 92, 34);
      ctx.fillStyle = color;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(dx - 56 + i * 24, 14);
        ctx.lineTo(dx - 44 + i * 24, -26);
        ctx.lineTo(dx - 32 + i * 24, 14);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "#ffd166";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.arc(dx - 34 + i * 14, 26, 6, 0, 6.29); ctx.fill();
      }
    }
  } else if (place.kind === "dunes") {
    // A half buried bell arch marks the dune crossing.
    ctx.strokeStyle = "#b98a52"; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(0, 42, 72, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#d9a441";
    ctx.beginPath();
    ctx.moveTo(-22, -34); ctx.quadraticCurveTo(0, -66, 22, -34);
    ctx.lineTo(28, -8); ctx.lineTo(-28, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8c5a2b";
    ctx.beginPath(); ctx.arc(0, -4, 8, 0, 6.29); ctx.fill();
  } else if (place.kind === "lake") {
    ctx.strokeStyle = "#5d8a4a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 26, 30);
      ctx.quadraticCurveTo(i * 26 + Math.sin(t * 2 + i) * 7, -14, i * 26 + Math.sin(t * 2 + i) * 12, -42);
      ctx.stroke();
      ctx.fillStyle = "#8c5a2b";
      ctx.beginPath(); ctx.ellipse(i * 26 + Math.sin(t * 2 + i) * 12, -48, 5, 12, 0.2, 0, 6.29); ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(96, 18 + Math.sin(t * 1.8) * 3, 26, 13, 0, 0, 6.29); ctx.fill();
    ctx.beginPath(); ctx.arc(118, 6 + Math.sin(t * 1.8) * 3, 10, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#f2a541";
    ctx.beginPath();
    ctx.moveTo(126, 6 + Math.sin(t * 1.8) * 3);
    ctx.lineTo(142, 10 + Math.sin(t * 1.8) * 3);
    ctx.lineTo(126, 14 + Math.sin(t * 1.8) * 3);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawPerson(ctx, x, y, color, t, moving, facing = 1, isCourier = false) {
  const bob = moving ? Math.abs(Math.sin(t * 11)) * 4 : Math.sin(t * 2.2) * 1.2;
  const step = moving ? Math.sin(t * 11) * 9 : 0;
  ctx.fillStyle = "rgba(20,50,25,0.3)";
  ctx.beginPath(); ctx.ellipse(x, y + 4, 17, 6, 0, 0, 6.29); ctx.fill();
  // Legs and boots.
  ctx.strokeStyle = "#3a3f4a"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 5, y - 16 - bob); ctx.lineTo(x - 5 + step, y - 1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y - 16 - bob); ctx.lineTo(x + 5 - step, y - 1); ctx.stroke();
  // Cloak or coat.
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 12 - bob);
  ctx.quadraticCurveTo(x - 17, y - 46 - bob, x, y - 50 - bob);
  ctx.quadraticCurveTo(x + 17, y - 46 - bob, x + 15, y - 12 - bob);
  ctx.quadraticCurveTo(x, y - 5 - bob, x - 15, y - 12 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 12 - bob);
  ctx.quadraticCurveTo(x - 16, y - 42 - bob, x - 4, y - 49 - bob);
  ctx.lineTo(x - 4, y - 10 - bob);
  ctx.closePath(); ctx.fill();
  // Arms.
  ctx.strokeStyle = color; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x - 12, y - 42 - bob); ctx.lineTo(x - 18, y - 22 - bob - step * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 42 - bob); ctx.lineTo(x + 18, y - 22 - bob + step * 0.5); ctx.stroke();
  // Head, hair and face.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(x, y - 60 - bob, 12, 0, 6.29); ctx.fill();
  ctx.fillStyle = isCourier ? "#5b3a22" : "#3a2c22";
  ctx.beginPath(); ctx.arc(x, y - 64 - bob, 12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#26303a";
  ctx.beginPath(); ctx.arc(x + facing * 4 - 4, y - 59 - bob, 1.8, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + facing * 4 + 4, y - 59 - bob, 1.8, 0, 6.29); ctx.fill();
  if (isCourier) {
    // Amber scarf, satchel and a lit hand lantern: the courier silhouette.
    ctx.fillStyle = "#ffb703";
    roundRect(ctx, x - 12, y - 52 - bob, 24, 8, 4); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 46 - bob);
    ctx.lineTo(x - 22 - (moving ? 6 : 0), y - 30 - bob + Math.sin(t * 7) * 3);
    ctx.lineTo(x - 8, y - 34 - bob);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8c5a2b";
    roundRect(ctx, x + 8, y - 34 - bob, 17, 15, 4); ctx.fill();
    ctx.fillStyle = "#ffd166";
    roundRect(ctx, x + 8, y - 34 - bob, 17, 6, 3); ctx.fill();
    const glow = ctx.createRadialGradient(x + 24, y - 18 - bob, 3, x + 24, y - 18 - bob, 58);
    glow.addColorStop(0, "rgba(255,210,100,0.75)");
    glow.addColorStop(1, "rgba(255,210,100,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + 24, y - 18 - bob, 58, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#ffcf5c";
    roundRect(ctx, x + 18, y - 28 - bob, 12, 17, 4); ctx.fill();
    ctx.strokeStyle = "#6b4527"; ctx.lineWidth = 2.5;
    roundRect(ctx, x + 18, y - 28 - bob, 12, 17, 4); ctx.stroke();
  }
}

export function drawTrike(ctx, x, y, angle, t, speed, occupied) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "rgba(20,50,25,0.3)";
  ctx.beginPath(); ctx.ellipse(4, 16, 52, 14, 0, 0, 6.29); ctx.fill();
  ctx.rotate(angle);
  const bounce = speed > 12 ? Math.sin(t * 26) * 1.6 : 0;
  ctx.translate(0, bounce);
  // Wheels.
  for (const [wx, wy] of [[34, 0], [-30, -24], [-30, 24]]) {
    ctx.fillStyle = "#26303a";
    ctx.beginPath(); ctx.arc(wx, wy, 13, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#cfd8dc";
    ctx.beginPath(); ctx.arc(wx, wy, 6, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "#7a8a94"; ctx.lineWidth = 2.5;
    const spin = t * speed * 0.09;
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(spin) * 10, wy + Math.sin(spin) * 10);
    ctx.lineTo(wx - Math.cos(spin) * 10, wy - Math.sin(spin) * 10);
    ctx.stroke();
  }
  // Body: a teal moth shaped cargo trike with a parcel crate.
  ctx.fillStyle = "#17877b";
  ctx.beginPath();
  ctx.moveTo(-46, -24);
  ctx.quadraticCurveTo(6, -34, 40, -12);
  ctx.quadraticCurveTo(54, 0, 40, 12);
  ctx.quadraticCurveTo(6, 34, -46, 24);
  ctx.quadraticCurveTo(-56, 0, -46, -24);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1fae9d";
  ctx.beginPath();
  ctx.moveTo(-40, -18);
  ctx.quadraticCurveTo(4, -27, 34, -9);
  ctx.quadraticCurveTo(10, -2, -40, -2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffb703";
  ctx.beginPath(); ctx.ellipse(-6, -22, 20, 8, -0.5, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-6, 22, 20, 8, 0.5, 0, 6.29); ctx.fill();
  // Parcel crate at the back.
  ctx.fillStyle = "#a97f4a";
  roundRect(ctx, -52, -17, 28, 34, 5); ctx.fill();
  ctx.strokeStyle = "#6b4527"; ctx.lineWidth = 3;
  roundRect(ctx, -52, -17, 28, 34, 5); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-52, 0); ctx.lineTo(-24, 0);
  ctx.moveTo(-38, -17); ctx.lineTo(-38, 17);
  ctx.stroke();
  ctx.fillStyle = "#fff3d6";
  roundRect(ctx, -46, -9, 16, 11, 2); ctx.fill();
  // Seat, bars and headlamp.
  ctx.fillStyle = "#5b3a22";
  ctx.beginPath(); ctx.ellipse(2, 0, 15, 11, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = "#33414e"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(28, -14); ctx.lineTo(36, 0); ctx.lineTo(28, 14); ctx.stroke();
  const lamp = ctx.createRadialGradient(48, 0, 3, 48, 0, 62);
  lamp.addColorStop(0, "rgba(255,235,160,0.85)");
  lamp.addColorStop(1, "rgba(255,235,160,0)");
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.moveTo(44, 0); ctx.lineTo(112, -30); ctx.lineTo(112, 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe66d";
  ctx.beginPath(); ctx.arc(46, 0, 8, 0, 6.29); ctx.fill();
  if (occupied) {
    // Driver torso and head above the seat, scarf streaming.
    ctx.fillStyle = "#147d8c";
    ctx.beginPath(); ctx.ellipse(0, 0, 15, 13, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#f2c49b";
    ctx.beginPath(); ctx.arc(6, 0, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#5b3a22";
    ctx.beginPath(); ctx.arc(3, 0, 11, Math.PI * 0.6, Math.PI * 1.5); ctx.fill();
    ctx.fillStyle = "#ffb703";
    const flutter = Math.sin(t * 13) * 4;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.quadraticCurveTo(-30, -12 + flutter, -44, -4 + flutter);
    ctx.quadraticCurveTo(-28, 2, -6, 5);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawLabel(ctx, text, x, y, scale = 1) {
  ctx.save();
  ctx.font = `700 ${Math.round(19 * scale)}px system-ui, sans-serif`;
  const w = ctx.measureText(text).width + 26 * scale;
  ctx.fillStyle = "rgba(18,38,28,0.78)";
  roundRect(ctx, x - w / 2, y - 17 * scale, w, 34 * scale, 17 * scale);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,220,140,0.65)";
  ctx.lineWidth = 1.6;
  roundRect(ctx, x - w / 2, y - 17 * scale, w, 34 * scale, 17 * scale);
  ctx.stroke();
  ctx.fillStyle = "#fff7e0";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}
