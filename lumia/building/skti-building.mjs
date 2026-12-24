// SKTI building as flat, unlit geometry. Unit: 1 = roof height.
// Measurements: x from the front-left corner, y up, z towards the viewer (0 = front wall).
// The group's origin is the middle of the footprint at ground level; rotation.y = +yaw shows the left side.
// Not visible in the reference photos, so approximated: tower depth, rear wall, ground floor of the left side.

const FONT = "600 100px Selawik"; // assets/fonts/selawksb.woff2, loaded by the page before the call
const LENGTH = 1.8, DEPTH = 0.54, MAIN = 1.62;

// [light = parallel to the front, shaded = parallel to the side, top, underside]
const GREY = ["#AEB8BF", "#7F8A92", "#C6CED3", "#7F8A92"];
const CANOPY = ["#98A0A4", "#747D83", "#C6CED3", "#2B343B"]; // duller than the bands in the photo, and must stand out from them
const CHARCOAL = ["#616A71", "#535B62"];
const ORANGE = ["#CF5B36", "#A24526"];
const WHITE = ["#D9E0E3", "#A3ACB2"];
const GLASS = ["#23303A", "#1A242C"];
const TOWER = ["#4A6376", "#36495A"];
const MULLION = ["#8A9DAA", "#737E86"];
const SASH = ["#3C4A55", "#3C4A55"];
const JOINT = ["#8E999F", "#6C767D"];
const PLINTH = ["#7F8A92", "#7F8A92"];

// Each layer sits at its own depth, far enough apart for the depth buffer: no z-fighting.
const ORANGE_IN = 0.005, CHARCOAL_IN = 0.01, WHITE_IN = 0.013, GLASS_IN = 0.024;
const SIDE = 0.4; // the left side's slots are narrow, so its layers are shallower
const LINE = 0.0036, LIFT = 0.0015;

const COLUMNS = [[0.158, 0.261], [0.426, 0.535], [0.747, 0.854], [0.971, 1.083], [1.207, 1.32], [1.444, 1.553]];
const STRIP_WINDOWS = [[0.137, 0.314], [0.413, 0.52], [0.75, 0.844], [0.971, 1.083], [1.21, 1.32], [1.444, 1.553]];
const SPANDRELS = [[0.468, 0.534], [0.661, 0.703]];
// The canopy is cantilevered: its columns stand in the wall line, not at its front edge.
const PIERS = [[0.32, 0.37], [0.545, 0.592], [0.968, 1.019], [1.347, 1.395], [1.581, 1.62]];
const SIDE_SLOTS = [[0.045, 0.06], [0.11, 0.135], [0.19, 0.255], [0.435, 0.48]];
const CORNER_JOINTS = [0.363, 0.414, 0.466, 0.517, 0.569, 0.621, 0.673, 0.726, 0.779, 0.832, 0.88, 0.926];

// The wall between openings: [[a, b], ...] -> the gaps from start to end.
const gaps = (start, end, holes) => {
  const edges = [start, ...holes.flat(), end];
  return edges.flatMap((a, i) => (i % 2 === 0 && edges[i + 1] > a ? [[a, edges[i + 1]]] : []));
};

function createSign(THREE) {
  if (![...document.fonts].some((f) => /selawik/i.test(f.family) && f.weight === "600" && f.status === "loaded")) {
    throw new Error("Load Selawik 600 before createSktiBuildingModel()");
  }
  const x0 = 0.162, x1 = 1.106, y0 = 0.884, y1 = 0.992, px = 2600; // px per unit
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((x1 - x0) * px);
  canvas.height = Math.round((y1 - y0) * px);
  const c = canvas.getContext("2d");
  c.fillStyle = GREY[0];
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = c.strokeStyle = "#14191D";
  c.font = FONT;
  c.lineJoin = "miter";
  c.lineWidth = 5; // Selawik stops at 600; the real letters are bold
  // The real letters are narrow: fit each line to its measured width and capital height.
  const line = (text, bottom, top, end) => {
    const m = c.measureText(text), cap = c.measureText("H").actualBoundingBoxAscent;
    c.setTransform(((end - 0.165) * px) / m.width, 0, 0, ((top - bottom) * px) / cap, (0.165 - x0) * px, (y1 - bottom) * px);
    c.strokeText(text, 0, 0);
    c.fillText(text, 0, 0);
  };
  line("SOUTHERN PHILIPPINES MEDICAL CENTER", 0.954, 0.987, 0.85);
  line("KIDNEY AND TRANSPLANT INSTITUTE", 0.889, 0.939, 1.1);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 16;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  sign.position.set((x0 + x1) / 2 - LENGTH / 2, (y0 + y1) / 2, DEPTH / 2 + LIFT);
  sign.name = "sign";
  return sign;
}

export function createSktiBuildingModel(THREE) {
  const positions = [], colors = [], color = new THREE.Color();
  const quad = (hex, a, b, c, d) => { // counter-clockwise seen from outside
    color.set(hex);
    for (const p of [a, b, c, a, c, d]) {
      positions.push(p[0] - LENGTH / 2, p[1], p[2] + DEPTH / 2);
      colors.push(color.r, color.g, color.b);
    }
  };
  const box = ([light, shaded, top = light, under = shaded], [x0, x1], [y0, y1], [z0, z1]) => {
    quad(light, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    quad(light, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    quad(shaded, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    quad(shaded, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    quad(top, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    quad(under, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
  };
  // A layer that wraps the front and the left side, set back by `inset`.
  const wrap = (mat, y, inset) => box(mat, [inset * SIDE, MAIN + 0.01], y, [-DEPTH + inset * SIDE, -inset]);
  // Thin flat lines on a front (z) or left-side (x) face.
  const frontV = (mat, x, [y0, y1], z, w = LINE) => quad(mat[0], [x - w / 2, y0, z + LIFT], [x + w / 2, y0, z + LIFT], [x + w / 2, y1, z + LIFT], [x - w / 2, y1, z + LIFT]);
  const frontH = (mat, [x0, x1], y, z, w = LINE) => frontV(mat, (x0 + x1) / 2, [y - w / 2, y + w / 2], z, x1 - x0);
  const sideV = (mat, x, d, [y0, y1], w = LINE) => quad(mat[1], [x - LIFT, y0, -d - w / 2], [x - LIFT, y0, -d + w / 2], [x - LIFT, y1, -d + w / 2], [x - LIFT, y1, -d - w / 2]);
  const sideH = (mat, x, [d0, d1], y) => sideV(mat, x, (d0 + d1) / 2, [y - LINE / 2, y + LINE / 2], d1 - d0);

  // Glass core and the horizontal bands that wrap the corner
  wrap(GLASS, [0, 0.99], GLASS_IN);
  wrap(CHARCOAL, [0.14, 0.175], ORANGE_IN);
  wrap(GREY, [0.17, 0.225], 0);
  wrap(GREY, [0.28, 0.32], 0);
  wrap(ORANGE, [0.315, 0.346], ORANGE_IN);
  wrap(ORANGE, [0.842, 0.88], ORANGE_IN);
  wrap(GREY, [0.878, 1], 0);

  // Solid grey corner and the grey rear edge of the left side
  box(GREY, [0, 0.158], [0.3, 0.9], [-0.045, 0]);
  box(GREY, [0, 0.1], [0.3, 0.9], [-DEPTH, -0.51]);

  // Recessed charcoal strip with its windows
  for (const x of gaps(CHARCOAL_IN * SIDE, MAIN, STRIP_WINDOWS)) box(CHARCOAL, x, [0.22, 0.285], [-0.1, -CHARCOAL_IN]);
  for (const d of gaps(0.01, DEPTH - 0.01, [[0.11, 0.255], [0.33, 0.48]])) box(CHARCOAL, [CHARCOAL_IN * SIDE, 0.1], [0.22, 0.285], [-d[1], -d[0]]);

  // Front: charcoal field, six uneven window columns
  for (const x of gaps(0.158, MAIN, COLUMNS)) box(CHARCOAL, x, [0.34, 0.85], [-0.1, -CHARCOAL_IN]);
  for (const [x0, x1] of COLUMNS) {
    for (const y of SPANDRELS) box(WHITE, [x0, x1], y, [-0.1, -WHITE_IN]);
    for (const k of [1 / 3, 2 / 3]) frontV(SASH, x0 + (x1 - x0) * k, [0.346, 0.842], -GLASS_IN);
  }

  // Left side: charcoal field, four dark slots, spandrels in the first two
  for (const d of gaps(0.045, 0.51, SIDE_SLOTS)) box(CHARCOAL, [CHARCOAL_IN * SIDE, 0.1], [0.34, 0.85], [-d[1], -d[0]]);
  for (const d of SIDE_SLOTS.slice(0, 2)) for (const y of SPANDRELS) box(WHITE, [WHITE_IN * SIDE, 0.1], y, [-d[1], -d[0]]);

  // Ground floor: grey piers, dark glass between
  box(GREY, [0, 0.048], [0, 0.141], [-0.045, 0]);
  for (const x of PIERS) box(GREY, x, [0, 0.145], [-0.1, 0]);
  box(GREY, [0, 0.1], [0, 0.141], [-DEPTH, -0.51]);

  // Canopy
  box(CANOPY, [0.32, 1.4], [0.143, 0.193], [-0.05, 0.185]);
  for (let x = 0.38; x < 1.39; x += 0.06) frontV(PLINTH, x, [0.143, 0.193], 0.185);
  for (const d of [-0.125, -0.065]) sideV(JOINT, 0.32, d, [0.143, 0.193]);

  // Glass stair tower
  const glassX = [1.624, 1.796], face = 0.066;
  box(TOWER, glassX, [0, 0.88], [-DEPTH, face]);
  box(GREY, [MAIN, LENGTH], [0.875, 1], [-DEPTH, 0.07]);
  for (let i = 0; i <= 4; i++) {
    const x = glassX[0] + LINE / 2 + ((glassX[1] - glassX[0] - LINE) * i) / 4;
    frontV(MULLION, x, [0, 0.875], face);
  }
  for (const y of [0.115, 0.224, 0.32, 0.403, 0.505, 0.605, 0.733]) {
    frontH(MULLION, glassX, y, face);
    sideH(MULLION, glassX[0], [-face, 0], y);
  }

  // Panel joints: corner, then the parapet clear of the sign
  frontV(JOINT, 0.077, [0.28, 1], 0);
  for (const y of CORNER_JOINTS) {
    frontH(JOINT, [0, 0.158], y, 0);
    sideH(JOINT, 0, [0, 0.045], y);
  }
  for (let x = 1.2; x < MAIN; x += 0.12) frontV(JOINT, x, [0.878, 1], 0);
  for (let d = 0.12; d < DEPTH; d += 0.12) sideV(JOINT, 0, d, [0.878, 1]);

  // Plinth line closes the outline at the ground
  box(PLINTH, [-0.002, MAIN], [0, 0.006], [-DEPTH, 0.002]);
  box(PLINTH, [MAIN, LENGTH], [0, 0.006], [-DEPTH, 0.072]);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const body = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  body.name = "body";

  const group = new THREE.Group();
  group.name = "skti-building";
  group.add(body, createSign(THREE));
  return group;
}
