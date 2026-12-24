// Embervale world data: one hand placed valley, its road, landmarks and tasks.
// Coordinates are world pixels. The valley is 3400 by 2600, crossed on foot
// in a few minutes or much faster on the Moth Trike.

export const WORLD = { w: 3400, h: 2600 };

export const LANDMARKS = [
  { id: "village", name: "Lantern Village", x: 700, y: 1750, kind: "village", blurb: "Post house, bakery and the trike yard" },
  { id: "mill", name: "Old Mill", x: 1280, y: 1420, kind: "mill", blurb: "Flour, berry pies and river gossip" },
  { id: "lake", name: "Mirror Lake", x: 1780, y: 1820, kind: "lake", blurb: "Still water under the reed beds" },
  { id: "tower", name: "Pinewatch Tower", x: 1050, y: 760, kind: "tower", blurb: "Wren watches the north road from here" },
  { id: "shrine", name: "Frostcap Shrine", x: 2380, y: 520, kind: "shrine", blurb: "Three lantern crystals above the snow line" },
  { id: "dunes", name: "Ember Dunes", x: 2520, y: 1520, kind: "dunes", blurb: "Warm sand, cactus fruit and buried bells" },
  { id: "harbor", name: "Harbor Dock", x: 2830, y: 2240, kind: "harbor", blurb: "Fishing boats and crates of lamp oil" },
  { id: "lighthouse", name: "Sunspire Lighthouse", x: 3060, y: 1980, kind: "lighthouse", blurb: "Its beam sweeps the whole east shore" },
];

// The road is the spine of the route system: the gold route line follows
// these nodes from wherever the courier stands to the current task.
export const ROAD = [
  [700, 1750], [940, 1620], [1120, 1460], [1280, 1420], [1500, 1560],
  [1720, 1680], [2050, 1660], [2320, 1580], [2520, 1520], [2720, 1720],
  [2900, 1920], [3060, 1980], [2960, 2140], [2830, 2240],
];
export const NORTH_ROAD = [
  [1120, 1460], [1080, 1180], [1050, 960], [1050, 760], [1320, 700],
  [1680, 640], [2050, 560], [2380, 520],
];
export const ALL_ROADS = [ROAD, NORTH_ROAD];

export const HOUSES = [
  [560, 1660, "#f3e2b8", "#b5502f"], [660, 1600, "#f7ecd2", "#7a4a8c"],
  [800, 1660, "#f3e2b8", "#2f7d6b"], [590, 1860, "#efe0c0", "#c47b2a"],
  [820, 1860, "#f7ecd2", "#b5502f"], [700, 1960, "#f3e2b8", "#3f6fb5"],
  [1180, 1540, "#f7ecd2", "#8c5a2b"], [1420, 1330, "#f3e2b8", "#7a4a8c"],
  [2720, 2320, "#e8f0f2", "#2f7d8c"], [2920, 2340, "#f3e2b8", "#b5502f"],
];

export const NPCS = [
  { name: "Mira the baker", home: [660, 1720], color: "#c94f6d", line: "Fresh rolls! Take one for the road." },
  { name: "Postmaster Bram", home: [735, 1700], color: "#3f6fb5", line: "Six tasks today, courier. The valley trusts you." },
  { name: "Wren of Pinewatch", home: [1105, 825], color: "#2f7d4a", line: "I saw your lantern coming up the north road." },
  { name: "Old Fenwick", home: [1335, 1485], color: "#8c5a2b", line: "Berry pies need sunberries, and plenty of them." },
  { name: "Sable the fisher", home: [2865, 2190], color: "#2f7d8c", line: "Mind the shore road, it floods at dusk." },
  { name: "Keeper Yuna", home: [3010, 2060], color: "#e0a32e", line: "Lamp oil keeps the Sunspire burning all night." },
];

// Sunberry bushes for task three, scattered through the pine forest.
export const BERRIES = [
  [880, 900], [960, 1030], [1180, 900], [1240, 1080], [820, 1140], [1330, 820],
];

// Lantern crystals for the final task at the shrine.
export const CRYSTALS = [[2280, 470], [2380, 400], [2480, 470]];

// Lantern sparks: optional collectibles that reward leaving the road.
export const SPARKS = [
  [480, 1400], [900, 1320], [1500, 1180], [1900, 1400], [2200, 1900],
  [1600, 2100], [900, 2150], [450, 2050], [1250, 600], [1750, 850],
  [2150, 900], [2650, 1050], [2950, 1400], [2400, 2050], [1950, 2350],
  [1100, 2350], [600, 900], [300, 1150], [3150, 1650], [2600, 650],
  [1550, 450], [850, 450], [2050, 1250], [1350, 1900],
];

// Six linked tasks carry the courier across every biome in the valley.
export const TASKS = [
  { title: "Collect the parcel", detail: "Pick up the parcel at the village post house", x: 735, y: 1700, reward: 20, done: "Parcel collected. It hums faintly, like a bee in a jar." },
  { title: "Deliver to Pinewatch Tower", detail: "Follow the north road to Wren at the tower", x: 1105, y: 825, reward: 60, done: "Delivered! Wren paid 60 coins and pointed at the berry thickets." },
  { title: "Gather 5 sunberries", detail: "Sunberry bushes glow orange in the pine forest", x: 960, y: 1030, reward: 50, done: "Basket full of sunberries, warm as little suns." },
  { title: "Take the berries to Old Mill", detail: "Fenwick waits to bake the festival pies", x: 1335, y: 1485, reward: 70, done: "Fenwick cheered. The mill wheel turned a little faster." },
  { title: "Carry lamp oil to Sunspire", detail: "Cross the Ember Dunes. The trike makes it quick", x: 3010, y: 2060, reward: 120, done: "The Sunspire beam swept the shore, bright and steady." },
  { title: "Light the Frostcap crystals", detail: "Touch all three crystals above the snow line", x: 2380, y: 470, reward: 150, done: "Three crystals lit. The whole valley can see the shrine glow." },
];

export function landmarkById(id) {
  return LANDMARKS.find((place) => place.id === id);
}

// Deterministic scatter so every run grows the same forest.
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function buildDecor() {
  const rand = seededRandom(20261224);
  const trees = [];
  const rocks = [];
  const flowers = [];
  const nearRoad = (x, y, pad) => ALL_ROADS.some((road) => road.some(([rx, ry]) => Math.hypot(rx - x, ry - y) < pad));
  const inWater = (x, y) => {
    const lake = ((x - 1780) / 430) ** 2 + ((y - 1850) / 270) ** 2 < 1;
    return lake || x > 3180 - Math.sin(y / 300) * 60;
  };
  for (let i = 0; i < 900 && trees.length < 420; i++) {
    const x = 60 + rand() * (WORLD.w - 140);
    const y = 60 + rand() * (WORLD.h - 140);
    if (inWater(x, y) || nearRoad(x, y, 95)) continue;
    if (LANDMARKS.some((p) => Math.hypot(p.x - x, p.y - y) < 245)) continue;
    if (HOUSES.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 150)) continue;
    const forest = x < 1650 && y < 1350;
    const snow = y < 620 && x > 1850;
    const dune = x > 2150 && y > 1180 && y < 1950;
    if (dune && rand() > 0.16) continue;
    if (!forest && rand() > 0.45) continue;
    trees.push({ x, y, s: 0.55 + rand() * 0.55, kind: dune ? "cactus" : forest || snow ? "pine" : "round", snow, phase: rand() * 6.28 });
  }
  for (let i = 0; i < 130; i++) {
    const x = 60 + rand() * (WORLD.w - 140);
    const y = 60 + rand() * (WORLD.h - 140);
    if (inWater(x, y) || nearRoad(x, y, 70)) continue;
    rocks.push({ x, y, s: 0.6 + rand() * 1.1, rot: rand() * 6.28 });
  }
  for (let i = 0; i < 520; i++) {
    const x = 40 + rand() * (WORLD.w - 80);
    const y = 40 + rand() * (WORLD.h - 80);
    if (inWater(x, y)) continue;
    flowers.push({ x, y, c: ["#ffd166", "#ef7aa0", "#ffffff", "#b388eb"][i % 4], s: 2 + rand() * 2.4 });
  }
  return { trees, rocks, flowers };
}
