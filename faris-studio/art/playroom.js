/**
 * The play corner, to the right of the board: a couch, a beige PC and Faris as a kid.
 * Modelled in three.js, lit by the same window as the board plus the glow of the monitor, then flattened into paint.
 * 1 unit is about 40 cm. Everything is measured from the middle of the floor; +z comes towards the viewer.
 */
import * as THREE from "three";
import sprite from "../src/content/kancil.json" with { type: "json" };

/** Sang Kancil, the clever mousedeer: the same pixels as in the game on the monitor. */
const kancilSprite = (x, X, Y) => sprite.frames[0].forEach((row, j) => [...row].forEach((c, i) => {
  if (c === ".") return;
  x.fillStyle = sprite.palette[c];
  x.fillRect(X + i, Y + j, 1.02, 1.02);
}));
const V = (a) => new THREE.Vector3(...a);
const ramp = new THREE.DataTexture(new Uint8Array([70, 112, 162, 210, 255]), 5, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;
const mat = (color, o = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, ...o });
const add = (parent, geo, color, at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], o) => {
  const m = new THREE.Mesh(geo, color?.isMaterial ? color : mat(color, o));
  m.position.set(...at);
  m.rotation.set(...rot);
  m.scale.set(...scale);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
};
const group = (parent, at = [0, 0, 0], ry = 0) => {
  const g = new THREE.Group();
  g.position.set(...at);
  g.rotation.y = ry;
  parent.add(g);
  return g;
};
/** Box with soft edges. */
const soft = (w, h, d, r = 0.08) => {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.absarc(x, y, r, 0, Math.PI / 2);
  s.absarc(-x, y, r, Math.PI / 2, Math.PI);
  s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5);
  s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const b = Math.min(r, d / 2.2), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.5, bevelOffset: -b * 0.5, bevelSegments: 4, curveSegments: 8 });
  g.translate(0, 0, -d / 2 + b);
  g.computeVertexNormals();
  return g;
};
/** Rounded limb from a to b, thickness ra to rb. */
const limb = (parent, a, b, ra, rb, color) => {
  const A = V(a), B = V(b), d = B.clone().sub(A), n = d.length();
  const g = new THREE.Group();
  g.position.copy(A);
  g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  parent.add(g);
  add(g, new THREE.CylinderGeometry(rb, ra, n, 24, 1, true), color, [0, n / 2, 0]);
  add(g, new THREE.SphereGeometry(ra, 24, 16), color);
  add(g, new THREE.SphereGeometry(rb, 24, 16), color, [0, n, 0]);
  return g;
};
const tube = (parent, pts, r, color) => add(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), 90, r, 8), color);
const texture = (w, h, draw) => {
  const c = P.canvas(w, h);
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// ---------------------------------------------------------------- room
const room = (scene) => {
  const wall = texture(1920, 1200, (x) => {
    x.drawImage(ROOM.wall(), 0, 0);
  });
  wall.wrapS = wall.wrapT = THREE.MirroredRepeatWrapping;
  wall.repeat.set(2, 1.2);
  add(scene, new THREE.PlaneGeometry(34, 15), mat(0xffffff, { map: wall }), [0, 7.5, -3.2]);
  const planks = texture(2400, 1400, (x, w, h) => {
    const r = P.rng(8);
    const rows = 14, H = h / rows;
    for (let i = 0; i < rows; i++) {
      const base = ["#a5602f", "#b26b36", "#9a572a", "#ad6633"][i % 4];
      P.area(x, 60 + i, P.poly([[0, i * H], [w, i * H], [w, i * H + H], [0, i * H + H]]), { box: [0, i * H, w, H], base, tones: ["#c07a42", "#8f4f26", "#b8703a"], n: 120, len: [160, 620], wid: [6, 26], ang: 0, jit: 0.02, alpha: [0.15, 0.55] });
      x.fillStyle = "rgba(66,28,14,.8)";
      x.fillRect(0, i * H, w, 5);
      for (let k = 0, at = r() * 400; k < 5; k++, at += 340 + r() * 420) x.fillRect(at, i * H, 5, H);
    }
  });
  add(scene, new THREE.PlaneGeometry(34, 14), mat(0xffffff, { map: planks }), [0, 0, 3.8], [-Math.PI / 2, 0, 0]);
  add(scene, new THREE.BoxGeometry(34, 0.5, 0.12), 0x7d3f1f, [0, 0.25, -3.12]);
  add(scene, new THREE.BoxGeometry(34, 0.08, 0.2), 0xa5592c, [0, 0.52, -3.12]);
};

const rug = (scene, at, w, d, ry) => {
  const t = texture(1200, 700, (x, W, H) => {
    const ring = (i, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(i, i, W - 2 * i, H - 2 * i, 70 - i * 0.5); x.fill(); };
    ring(0, "#6f1f22"); ring(26, "#e9d3a0"); ring(44, "#a8352a"); ring(92, "#e9d3a0"); ring(104, "#2f5e5c");
    const r = P.rng(4);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) {
      const X = 190 + i * 103, Y = 200 + j * 100;
      x.fillStyle = (i + j) % 2 ? "#e2a83a" : "#e9d3a0";
      x.fill(P.poly([[X, Y - 26], [X + 26, Y], [X, Y + 26], [X - 26, Y]]));
      x.fillStyle = "#a8352a";
      x.fill(P.poly([[X, Y - 10], [X + 10, Y], [X, Y + 10], [X - 10, Y]]));
    }
    for (let i = 0; i < 700; i++) P.stroke(x, r, r() * W, r() * H, 20 + r() * 60, 3 + r() * 7, (r() - 0.5) * 0.3, r() > 0.5 ? "rgba(255,230,180,.13)" : "rgba(40,10,20,.15)");
  });
  const g = group(scene, at, ry);
  add(g, new THREE.BoxGeometry(w, 0.05, d), 0x6f1f22, [0, 0.025, 0]);
  add(g, new THREE.PlaneGeometry(w, d), mat(0xffffff, { map: t }), [0, 0.055, 0], [-Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) add(g, new THREE.BoxGeometry(0.16, 0.02, 0.035), 0xe9d3a0, [s * (w / 2 + 0.07), 0.02, -d / 2 + 0.07 + (i * (d - 0.14)) / 25], [0, (i % 3 - 1) * 0.12, 0]);
};

/** Original posters: a mousedeer game, a planet, and a wall calendar. */
const posters = (scene, list) => {
  const kancil = texture(300, 420, (x) => {
    x.fillStyle = "#17324f"; x.fillRect(0, 0, 300, 420);
    x.fillStyle = "#f29a38"; x.beginPath(); x.arc(150, 190, 92, 0, 7); x.fill();
    x.fillStyle = "#1f6b57"; for (let i = 0; i < 9; i++) x.fillRect(i * 36 - 6, 236 - (i % 3) * 16, 34, 90);
    x.fillStyle = "#2a8fa8"; x.fillRect(0, 290, 300, 60);
    x.fillStyle = "#3d9a4a"; x.fillRect(36, 278, 220, 24); x.fillRect(196, 262, 18, 18);
    for (let i = 0; i < 7; i++) x.fillRect(48 + i * 20, 270, 10, 10);
    x.fillStyle = "#fff6df"; x.fillRect(202, 266, 7, 7); for (let i = 0; i < 6; i++) x.fillRect(200 + i * 9, 300, 5, 8);
    x.save(); x.translate(84, 128); x.scale(8, 8); kancilSprite(x, 0, 0); x.restore();
    x.font = "700 60px Passion"; x.textAlign = "center"; x.fillStyle = "#f8d463"; x.fillText("KANCIL!", 150, 74);
    x.font = "700 29px Passion"; x.fillStyle = "#fff"; x.fillText("COUNT THE CROCS", 150, 393);
  });
  const planet = texture(320, 240, (x) => {
    x.fillStyle = "#43235c"; x.fillRect(0, 0, 320, 240);
    const r = P.rng(3); x.fillStyle = "#ffe9b0"; for (let i = 0; i < 46; i++) x.fillRect(r() * 320, r() * 240, 3, 3);
    x.fillStyle = "#dd8fae"; x.beginPath(); x.arc(170, 116, 58, 0, 7); x.fill();
    x.strokeStyle = "#f8d463"; x.lineWidth = 11; x.beginPath(); x.ellipse(170, 116, 100, 24, -0.32, 0, 7); x.stroke();
    x.fillStyle = "#dd8fae"; x.beginPath(); x.arc(170, 116, 58, Math.PI * 0.95, Math.PI * 1.9); x.fill();
  });
  const calendar = texture(200, 260, (x) => {
    x.fillStyle = "#fff6df"; x.fillRect(0, 0, 200, 260);
    x.fillStyle = "#c9352b"; x.fillRect(0, 0, 200, 70);
    x.font = "700 50px Passion"; x.textAlign = "center"; x.fillStyle = "#fff6df"; x.fillText("CUTI!", 100, 54);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { x.fillStyle = i === 6 ? "#c9352b" : "#5b3a30"; x.fillRect(18 + i * 25, 92 + j * 32, 13, 11); }
    x.strokeStyle = "#17635a"; x.lineWidth = 6; x.beginPath(); x.arc(100, 162, 20, 0, 7); x.stroke();
  });
  const maps = { kancil: [kancil, 1.75, 2.45], planet: [planet, 1.75, 1.3], calendar: [calendar, 0.95, 1.24] };
  for (const [name, x, y, rot, k = 1] of list) {
    const [map, w, h] = maps[name];
    add(scene, new THREE.BoxGeometry(w * k, h * k, 0.03), mat(0xffffff, { map }), [x, y, -3.1], [0, 0, rot]).name = name;
  }
};

/** A shelf with game boxes, a rugby ball and its cup. */
const shelf = (parent) => {
  add(parent, new THREE.BoxGeometry(4.3, 0.12, 0.75), 0xa75a2c, [0, 0, 0.38]);
  for (const x of [-1.7, 1.7]) add(parent, new THREE.BoxGeometry(0.1, 0.42, 0.55), 0x7d3f1f, [x, -0.25, 0.28]);
  let x = -1.95;
  [[0.2, 0.95, 0xc9352b], [0.16, 0.85, 0xf8d463], [0.24, 1.02, 0x2f7d78], [0.17, 0.9, 0x5b3f86], [0.2, 0.8, 0xe6d9b8], [0.22, 0.98, 0x2b5fa8]].forEach(([w, h, c], i) => {
    add(parent, new THREE.BoxGeometry(w - 0.02, h, 0.6), c, [x + w / 2 + (i === 5 ? 0.1 : 0), h / 2 + 0.06, 0.36], [0, 0, i === 5 ? 0.16 : 0]);
    add(parent, new THREE.BoxGeometry(w - 0.06, 0.12, 0.61), 0xfff3d6, [x + w / 2 + (i === 5 ? 0.04 : 0), h * 0.75, 0.365], [0, 0, i === 5 ? 0.16 : 0]);
    x += w;
  });
  const ball = add(parent, new THREE.SphereGeometry(0.34, 32, 24), 0xd9843f, [0.25, 0.38, 0.4], [0, 0.35, 0.12], [1.5, 1, 1]);
  for (const k of [-0.62, 0.62]) add(ball, new THREE.TorusGeometry(0.27, 0.022, 8, 40), 0xfff3d6, [k * 0.34, 0, 0], [0, Math.PI / 2, 0]);
  const cup = group(parent, [1.45, 0.06, 0.38]), G = 0xe9b33c;
  add(cup, new THREE.BoxGeometry(0.42, 0.18, 0.42), 0x4a2413, [0, 0.09, 0]);
  add(cup, new THREE.CylinderGeometry(0.05, 0.13, 0.26, 20), G, [0, 0.3, 0]);
  add(cup, new THREE.CylinderGeometry(0.3, 0.1, 0.46, 32), G, [0, 0.64, 0]);
  for (const k of [-1, 1]) add(cup, new THREE.TorusGeometry(0.14, 0.03, 10, 28), G, [k * 0.3, 0.68, 0]);
};

const couch = (parent) => {
  const C = 0xd8942a, D = 0xc07c1e, L = 0xe5a63a;
  add(parent, soft(4.9, 0.62, 1.95, 0.14), D, [0, 0.55, 0]);
  add(parent, soft(4.7, 1.75, 0.62, 0.26), C, [0, 1.62, -0.78], [-0.13, 0, 0]);
  for (const s of [-1, 1]) {
    add(parent, soft(1.98, 0.42, 1.62, 0.17), L, [s * 1.0, 0.98, 0.16]);
    add(parent, soft(1.9, 1.2, 0.42, 0.19), L, [s * 0.98, 1.74, -0.44], [-0.16, 0, 0]);
    add(parent, soft(0.62, 1.1, 2.05, 0.27), C, [s * 2.36, 0.98, 0.02]);
    add(parent, new THREE.CylinderGeometry(0.31, 0.31, 2.08, 28), L, [s * 2.36, 1.46, 0.02], [Math.PI / 2, 0, 0]);
    add(parent, new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24), D, [s * 2.36, 1.46, 1.07], [Math.PI / 2, 0, 0]);
    for (const z of [-0.7, 0.75]) add(parent, new THREE.CylinderGeometry(0.1, 0.07, 0.28, 12), 0x5a2a17, [s * 2.2, 0.14, z]);
    for (const k of [-0.45, 0.45]) add(parent, new THREE.SphereGeometry(0.05, 10, 8), D, [s * 0.98 + k, 1.86, -0.21]);
  }
  // a throw cushion on the free seat, and a second gamepad waiting for player two
  add(parent, soft(0.98, 0.94, 0.32, 0.15), 0x2f7d78, [-1.5, 1.66, -0.02], [-0.32, 0.35, 0.12]).name = "couch";
  pad(parent, [-0.98, 1.235, 0.5], [-Math.PI / 2 + 0.05, 0, 0.5], 1);
};

const pad = (parent, at, rot, k = 1) => {
  const g = new THREE.Group();
  g.position.set(...at);
  g.rotation.set(...rot);
  g.scale.setScalar(k);
  parent.add(g);
  add(g, soft(0.62, 0.27, 0.1, 0.09), 0xd9d2c0);
  add(g, soft(0.5, 0.17, 0.03, 0.05), 0x4a4650, [0, 0, 0.05]);
  add(g, new THREE.BoxGeometry(0.12, 0.04, 0.03), 0x1f1c24, [-0.17, 0, 0.075]);
  add(g, new THREE.BoxGeometry(0.04, 0.12, 0.03), 0x1f1c24, [-0.17, 0, 0.075]);
  for (const [x, y] of [[0.13, -0.03], [0.21, 0.03]]) add(g, new THREE.CylinderGeometry(0.036, 0.036, 0.03, 14), 0xd23a2b, [x, y, 0.075], [Math.PI / 2, 0, 0]);
  return g;
};

// ---------------------------------------------------------------- the PC
export const SCREEN = { w: 1.36, h: 1.02 };
const computer = (parent) => {
  const B = 0xc9b88e, S = 0xae9c72, K = 0x4a4038;
  // desktop case
  add(parent, soft(2.1, 0.5, 1.75, 0.05), B, [0, 0.27, 0]);
  add(parent, new THREE.BoxGeometry(0.92, 0.3, 0.03), S, [0.5, 0.29, 0.88]);
  add(parent, new THREE.BoxGeometry(0.74, 0.035, 0.03), K, [0.5, 0.345, 0.895]);
  add(parent, new THREE.BoxGeometry(0.14, 0.05, 0.05), B, [0.76, 0.25, 0.9]);
  add(parent, new THREE.BoxGeometry(0.5, 0.05, 0.03), S, [-0.32, 0.38, 0.88]);
  for (let i = 0; i < 6; i++) add(parent, new THREE.BoxGeometry(0.035, 0.16, 0.02), S, [-0.88 + i * 0.08, 0.24, 0.885]);
  add(parent, new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), 0xc9352b, [-0.24, 0.2, 0.89], [Math.PI / 2, 0, 0]);
  add(parent, new THREE.BoxGeometry(0.06, 0.03, 0.03), mat(0x000000, { emissive: 0x7dff6a }), [-0.06, 0.2, 0.89]);
  // monitor
  const m = group(parent, [0, 0.55, 0.05]);
  add(m, new THREE.CylinderGeometry(0.42, 0.5, 0.12, 32), S, [0, 0.05, -0.1]);
  add(m, soft(1.84, 1.62, 0.62, 0.1), B, [0, 0.94, 0.42]);
  add(m, new THREE.CylinderGeometry(0.62, 1.08, 0.98, 4, 1), S, [0, 0.98, -0.3], [-Math.PI / 2, Math.PI / 4, 0], [1, 1, 0.86]);
  const lip = new THREE.Shape([[-0.8, -0.63], [0.8, -0.63], [0.8, 0.63], [-0.8, 0.63]].map(([x, y]) => new THREE.Vector2(x, y)));
  lip.holes.push(new THREE.Path([[-0.68, -0.51], [-0.68, 0.51], [0.68, 0.51], [0.68, -0.51]].map(([x, y]) => new THREE.Vector2(x, y))));
  add(m, new THREE.ExtrudeGeometry(lip, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), S, [0, 1.03, 0.72]);
  const glass = add(m, new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), mat(0x0c1526, { emissive: 0x0f2436 }), [0, 1.03, 0.735]);
  glass.name = "screen";
  for (let i = 0; i < 3; i++) add(m, new THREE.CylinderGeometry(0.035, 0.035, 0.04, 14), K, [0.36 + i * 0.13, 0.24, 0.74], [Math.PI / 2, 0, 0]);
  add(m, new THREE.BoxGeometry(0.34, 0.07, 0.02), 0x2f7d78, [-0.52, 0.24, 0.735]);
  const note = texture(200, 200, (x) => {
    x.fillStyle = "#f8d463"; x.fillRect(0, 0, 200, 200);
    x.fillStyle = "#eebf4b"; x.fillRect(0, 168, 200, 32);
    x.font = "88px Grace"; x.textAlign = "center"; x.fillStyle = "#3b1f1a"; x.fillText("play", 100, 88); x.fillText("me!", 100, 158);
  });
  add(m, new THREE.BoxGeometry(0.46, 0.46, 0.012), mat(0xffffff, { map: note }), [0.86, 1.72, 0.84], [0.04, 0, -0.12]);
  // keyboard
  const k = group(parent, [-0.12, 0.05, 1.42], 0.03);
  add(k, soft(1.75, 0.12, 0.62, 0.04), B, [0, 0.02, 0], [0.08, 0, 0]);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) add(k, new THREE.BoxGeometry(0.095, 0.05, 0.095), (i + r) % 7 === 0 ? 0x8d7d5a : 0xd8caa2, [-0.76 + i * 0.122 + r * 0.01, 0.1 - r * 0.011, -0.2 + r * 0.125]);
  return parent;
};

const table = (parent) => {
  const W = 0x8a4823;
  add(parent, soft(3.1, 0.14, 2.75, 0.05), 0xa75a2c, [0, 0.95, 0.3]);
  add(parent, new THREE.BoxGeometry(2.8, 0.2, 2.4), W, [0, 0.8, 0.3]);
  for (const x of [-1.36, 1.36]) for (const z of [-0.88, 1.48]) add(parent, new THREE.BoxGeometry(0.16, 0.9, 0.16), W, [x, 0.45, z]);
};
const disk = (parent, at, ry, c) => {
  const g = group(parent, at, ry);
  add(g, new THREE.BoxGeometry(0.36, 0.03, 0.38), c);
  add(g, new THREE.BoxGeometry(0.17, 0.034, 0.12), 0xcfd3d6, [0, 0.002, -0.13]);
  add(g, new THREE.BoxGeometry(0.27, 0.034, 0.17), 0xfff3d6, [0, 0.002, 0.09]);
};
const mug = (parent, at) => {
  const g = group(parent, at, 0.6);
  add(g, new THREE.CylinderGeometry(0.17, 0.15, 0.36, 28), 0xc9352b, [0, 0.18, 0]);
  add(g, new THREE.CylinderGeometry(0.14, 0.14, 0.02, 28), 0x4a2413, [0, 0.36, 0]);
  add(g, new THREE.TorusGeometry(0.1, 0.03, 10, 24), 0xc9352b, [0.2, 0.19, 0]);
};
const fan = (parent) => {
  const T = 0x7fb3a6, W = 0xf1ead6;
  add(parent, new THREE.CylinderGeometry(0.52, 0.6, 0.12, 40), T, [0, 0.07, 0]);
  add(parent, new THREE.CylinderGeometry(0.055, 0.055, 2.7, 16), W, [0, 1.4, 0]);
  add(parent, soft(0.24, 0.4, 0.2, 0.05), T, [0, 1.75, 0.03]);
  const h = group(parent, [0, 2.95, 0.05]);
  h.rotation.x = -0.05;
  add(h, new THREE.CylinderGeometry(0.24, 0.2, 0.42, 28), T, [0, 0, -0.18], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    add(h, new THREE.SphereGeometry(0.34, 20, 12), T, [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.16], [0.35, 0, a], [1.05, 0.78, 0.08]);
  }
  for (const r of [0.86, 0.62, 0.38]) add(h, new THREE.TorusGeometry(r, r > 0.8 ? 0.035 : 0.014, 8, 60), W, [0, 0, 0.3 - (r > 0.8 ? 0.08 : 0)]);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; limb(h, [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.33], [Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.23], 0.009, 0.009, W); }
  add(h, new THREE.CylinderGeometry(0.14, 0.14, 0.05, 24), 0xc9352b, [0, 0, 0.34], [Math.PI / 2, 0, 0]);
};
const plant = (parent) => {
  add(parent, new THREE.CylinderGeometry(0.5, 0.36, 0.72, 32), 0xb4471d, [0, 0.36, 0]);
  add(parent, new THREE.CylinderGeometry(0.55, 0.53, 0.16, 32), 0xc9592a, [0, 0.72, 0]);
  add(parent, new THREE.CylinderGeometry(0.46, 0.46, 0.04, 32), 0x3c1d12, [0, 0.79, 0]);
  const r = P.rng(12);
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2 + r() * 0.4, H = 1.15 + r() * 1.2, R = 0.35 + r() * 0.75;
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.quadraticCurveTo(0.17, H * 0.45, 0, H); s.quadraticCurveTo(-0.17, H * 0.45, 0, 0);
    const g = new THREE.ShapeGeometry(s, 16), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const t = p.getY(k) / H; p.setZ(k, R * t * t); p.setY(k, p.getY(k) * (1 - 0.18 * t * t)); }
    g.computeVertexNormals();
    add(parent, g, i % 3 ? 0x3f8a4f : 0x5aa85a, [0, 0.76, 0], [0, a, 0], [1, 1, 1], { side: THREE.DoubleSide });
  }
};

// ---------------------------------------------------------------- Faris, about seven
const SKIN = 0xdb9a68, HAIR = 0x17121a, JACKET = 0x35333f, GREEN = 0x149467, WHITE = 0xf4f1e6;
const HEAD = 0.66;
/** Child's head: round on top, softer towards the chin. */
const headShape = (v, k = 1) => {
  const y = v.y, d = Math.max(0, -y);
  const pinch = 1 - 0.2 * d ** 2.2, cheek = 1 + 0.07 * Math.exp(-(((y + 0.25) / 0.22) ** 2));
  return new THREE.Vector3(v.x * pinch * cheek * 0.95, y * (y < 0 ? 0.98 : 0.96), v.z * pinch * 0.95).multiplyScalar(HEAD * k);
};
const shaped = (geo, fn) => {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(new THREE.Vector3().fromBufferAttribute(p, i).normalize()));
  geo.computeVertexNormals();
  return geo;
};
/** Face drawn flat, then wrapped on the front of the head. look: -1..1 left/right, up/down. */
const face = ({ look = [0.6, -0.1], blink = false, mouth = "tongue", brow = 0 }) => texture(1024, 1024, (x) => {
  const eye = (cx, s) => {
    x.save();
    x.translate(cx, 508);
    x.scale(1.24, 1.24);
    if (blink) {
      x.strokeStyle = "#1d1115"; x.lineWidth = 17; x.lineCap = "round";
      x.beginPath(); x.moveTo(-62, 14); x.quadraticCurveTo(0, mouth === "smile" ? -42 : 46, 62, 14); x.stroke();
    } else {
      x.beginPath(); x.ellipse(0, 0, 66, 78, 0, 0, 7); x.fillStyle = "#fffaf0"; x.fill(); x.clip();
      const ix = look[0] * 24, iy = look[1] * -26 + 4;
      x.fillStyle = "#3a2018"; x.beginPath(); x.ellipse(ix, iy, 48, 60, 0, 0, 7); x.fill();
      x.fillStyle = "#120a0c"; x.beginPath(); x.ellipse(ix, iy, 29, 40, 0, 0, 7); x.fill();
      x.fillStyle = "#ffffff"; x.beginPath(); x.ellipse(ix + 17, iy - 26, 15, 18, 0, 0, 7); x.fill();
      x.beginPath(); x.ellipse(ix - 16, iy + 26, 8, 9, 0, 0, 7); x.fill();
      x.restore(); x.save(); x.translate(cx, 508); x.scale(1.24, 1.24);
      x.strokeStyle = "#1d1115"; x.lineWidth = 20; x.lineCap = "round";
      x.beginPath(); x.moveTo(-70, -26); x.quadraticCurveTo(-8, -104, 72, -30); x.stroke();
      x.lineWidth = 13; x.beginPath(); x.moveTo(s * 66, -36); x.lineTo(s * 88, -58); x.stroke();
    }
    x.strokeStyle = "#1d1115"; x.lineWidth = 27; x.lineCap = "round";
    x.beginPath(); x.moveTo(s * -62, -126 - brow * 12); x.quadraticCurveTo(s * 10, -160 - brow * 26, s * 82, -118 - brow * 20); x.stroke();
    x.restore();
  };
  eye(338, -1);
  eye(686, 1);
  x.fillStyle = "rgba(214,92,62,.32)";
  for (const cx of [238, 786]) { x.beginPath(); x.ellipse(cx, 656, 78, 46, 0, 0, 7); x.fill(); }
  x.strokeStyle = "#5a2418"; x.lineCap = "round";
  if (mouth === "tongue") {
    x.fillStyle = "#e0685f"; x.beginPath(); x.ellipse(562, 752, 38, 44, -0.25, 0, 7); x.fill();
    x.lineWidth = 7; x.beginPath(); x.moveTo(563, 738); x.lineTo(569, 770); x.stroke();
    x.lineWidth = 19; x.beginPath(); x.moveTo(414, 712); x.quadraticCurveTo(512, 762, 614, 704); x.stroke();
  } else {
    const h = mouth === "wow" ? 104 : 84, w = mouth === "wow" ? 78 : 122;
    x.fillStyle = "#5a1a1c"; x.beginPath(); x.moveTo(512 - w, 684); x.quadraticCurveTo(512, 704, 512 + w, 684); x.quadraticCurveTo(512 + w * 0.8, 684 + h * 1.5, 512, 684 + h * 1.35); x.quadraticCurveTo(512 - w * 0.8, 684 + h * 1.5, 512 - w, 684); x.fill(); x.save(); x.clip();
    x.fillStyle = "#fffaf0"; x.fillRect(512 - w, 676, 2 * w, 32);
    x.fillStyle = "#e0685f"; x.beginPath(); x.ellipse(512, 684 + h * 1.25, w * 0.6, 34, 0, 0, 7); x.fill(); x.restore();
  }
});
const inHair = (v) => {
  // 1 where hair grows. Front hairline is high, sides come down to the ears, back to the nape.
  const a = Math.atan2(Math.abs(v.x), v.z); // 0 front, PI back
  const line = a < 0.75 ? 0.5 - 0.06 * Math.cos(a * 8) : a < 1.25 ? 0.5 - ((a - 0.75) / 0.5) * 0.5 : a < 1.75 ? 0.0 - ((a - 1.25) / 0.5) * 0.1 : -0.1 - ((a - 1.75) / 1.4) * 0.42;
  return THREE.MathUtils.smoothstep(v.y, line - 0.05, line + 0.05);
};
const head = (parent, pose) => {
  const g = new THREE.Group();
  parent.add(g);
  add(g, shaped(new THREE.SphereGeometry(1, 64, 48), (v) => headShape(v)), SKIN);
  const W = 1.75, H = 1.75;
  const patch = new THREE.SphereGeometry(1, 48, 48, Math.PI / 2 - W / 2, W, Math.PI / 2 - H / 2 + 0.08, H);
  const decal = add(g, shaped(patch, (v) => headShape(v, 1.006)), mat(0xffffff, { map: face(pose.face), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  decal.castShadow = false;
  add(g, new THREE.SphereGeometry(0.07, 20, 14), SKIN, [0, -0.13, 0.615], [0, 0, 0], [1.1, 0.8, 0.9]);
  for (const s of [-1, 1]) {
    add(g, new THREE.SphereGeometry(0.17, 24, 16), SKIN, [s * 0.625, -0.07, -0.03], [0, s * 0.5, s * -0.12], [0.42, 1.08, 0.78]);
    add(g, new THREE.SphereGeometry(0.1, 16, 12), 0xb06a40, [s * 0.675, -0.07, 0.0], [0, s * 0.5, 0], [0.35, 1.05, 0.7]);
  }
  const r = P.rng(23);
  // short at the sides, fuller on top, brushed forward
  add(g, shaped(new THREE.SphereGeometry(1, 96, 72), (v) => headShape(v, 0.93 + inHair(v) * (0.095 + 0.15 * THREE.MathUtils.smoothstep(v.y, 0.3, 0.75)))), HAIR);
  for (let i = 0; i < 150; i++) {
    const v = new THREE.Vector3(r() * 2 - 1, 0.42 + r() * 0.6, r() * 2 - 1).normalize();
    if (inHair(v) < 0.9 || v.y < 0.4) continue;
    const L = 0.2 + r() * 0.1, dir = v.clone().multiplyScalar(0.42).add(new THREE.Vector3(0.3 + (r() - 0.5) * 0.35, 0.16, 0.42 + (r() - 0.5) * 0.3)).normalize();
    const t = add(g, new THREE.ConeGeometry(0.105, L, 7), i % 6 ? HAIR : 0x2c2229);
    t.position.copy(headShape(v, 1.07 + 0.09 * THREE.MathUtils.smoothstep(v.y, 0.3, 0.75))).addScaledVector(dir, L * 0.12);
    t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }
  return g;
};

/** Poses. Hands are in kid space; the pad follows them. */
export const POSES = {
  play: { face: {}, head: [0.1, 0.12, 0.05], lean: 0, pad: [0, 1.62, 1.0, 0], lift: 0 },
  left: { face: { look: [0.6, -0.3] }, head: [0.13, 0.08, 0.1], lean: -0.05, pad: [-0.04, 1.65, 1.0, 0.14], lift: 0.01 },
  right: { face: { look: [0.8, 0], brow: 0.5 }, head: [0.08, 0.2, -0.07], lean: 0.06, pad: [0.06, 1.66, 1.02, -0.2], lift: 0.01 },
  blink: { face: { blink: true }, head: [0.12, 0.12, 0.05], lean: 0, pad: [0, 1.62, 1.0, 0], lift: 0 },
  jump: { face: { look: [0.7, 0.3], mouth: "wow", brow: 1.6 }, head: [-0.06, 0.16, -0.03], lean: 0.02, pad: [0.03, 1.98, 1.0, -0.06], lift: 0.09 },
  wave: { face: { look: [-0.35, 0], mouth: "smile", brow: 1 }, head: [0, -0.52, -0.1], lean: -0.02, pad: [0.26, 1.58, 0.94, 0.1], lift: 0.02, wave: true },
};
const kid = (parent, pose) => {
  const { lean, lift, pad: [px, py, pz, pr] } = pose;
  const hip = [0, 1.42 + lift, 0.12], chest = [lean, 2.02 + lift, 0.24];
  // legs, with the white stripe down the outside
  for (const s of [-1, 1]) {
    const h = [s * 0.2, 1.4 + lift, 0.2], k = [s * 0.34, 1.46 + lift * 1.4, 1.16], a = [s * 0.32, 0.72 + lift * 2, 1.34];
    limb(parent, h, k, 0.27, 0.22, GREEN);
    limb(parent, k, a, 0.22, 0.19, GREEN);
    limb(parent, [h[0] + s * 0.1, h[1] + 0.05, h[2]], [k[0] + s * 0.075, k[1] + 0.04, k[2]], 0.19, 0.16, WHITE);
    limb(parent, [k[0] + s * 0.075, k[1], k[2]], [a[0] + s * 0.06, a[1], a[2]], 0.16, 0.14, WHITE);
    add(parent, new THREE.CylinderGeometry(0.2, 0.2, 0.09, 24), 0x0f7a54, [a[0], a[1] - 0.1, a[2] + 0.02]);
    limb(parent, [a[0], a[1] - 0.12, a[2] + 0.02], [a[0], a[1] - 0.26, a[2] + 0.04], 0.12, 0.13, WHITE);
    limb(parent, [a[0], a[1] - 0.3, a[2] + 0.06], [a[0] + s * 0.05, a[1] - 0.3, a[2] + 0.36], 0.14, 0.13, WHITE);
  }
  // jacket
  const body = new THREE.Group();
  parent.add(body);
  const prof = [[0, -0.02], [0.4, 0], [0.46, 0.08], [0.47, 0.3], [0.45, 0.62], [0.38, 0.84], [0.22, 0.98], [0, 1.0]].map(([x, y]) => new THREE.Vector2(x, y));
  const torso = add(body, new THREE.LatheGeometry(prof, 40), JACKET, [hip[0], hip[1] - 0.16, hip[2]], [0.13, 0, -lean * 0.8], [1, 1, 0.78]);
  torso.name = "torso";
  add(body, new THREE.TorusGeometry(0.42, 0.055, 12, 40), 0x25232c, [hip[0], hip[1] - 0.12, hip[2]], [Math.PI / 2 + 0.13, 0, 0], [1, 0.78, 1]);
  add(body, new THREE.CylinderGeometry(0.27, 0.3, 0.2, 32, 1, true), GREEN, [chest[0], chest[1] + 0.26, chest[2] + 0.02], [0.2, 0, 0], [1, 1, 0.9], { side: THREE.DoubleSide });
  add(body, new THREE.CylinderGeometry(0.17, 0.19, 0.34, 24), SKIN, [chest[0], chest[1] + 0.3, chest[2] + 0.02]);
  limb(body, [chest[0], chest[1] + 0.12, chest[2] + 0.33], [chest[0], chest[1] - 0.14, chest[2] + 0.35], 0.016, 0.016, WHITE);
  // arms: white and green bands over the shoulder, like the tracksuit on the player card
  for (const s of [-1, 1]) {
    const sh = [chest[0] + s * 0.38, chest[1] + 0.06, chest[2]];
    const up = pose.wave && s < 0;
    const hand = up ? [-1.02, 2.78, 0.62] : [px + s * 0.27, py - 0.02 + s * pr * 0.25, pz - 0.02];
    const el = up ? [-0.86, 1.98, 0.42] : [px * 0.5 + s * 0.68, 1.66 + (py - 1.62) * 0.55 + lift, 0.5];
    limb(body, sh, el, 0.2, 0.165, JACKET);
    limb(body, el, hand, 0.165, 0.13, JACKET);
    const out = [s * 0.055, 0.045, 0.02], o2 = [s * 0.095, 0.075, 0.035], shift = (p, d) => p.map((v, i) => v + d[i]);
    limb(body, shift(sh, out), shift(el, out), 0.17, 0.13, WHITE);
    limb(body, shift(sh, o2), shift(el, o2), 0.13, 0.095, GREEN);
    const h = add(body, new THREE.SphereGeometry(0.135, 24, 16), SKIN, hand, [0, 0, 0], [0.95, 1, 1]);
    h.name = "hand";
    if (up) {
      for (let i = 0; i < 4; i++) limb(body, shift(hand, [-0.075 + i * 0.05, 0.07, 0.02]), shift(hand, [-0.15 + i * 0.1, 0.27 - Math.abs(i - 1.5) * 0.025, 0.03]), 0.037, 0.032, SKIN);
      limb(body, shift(hand, [0.08, 0, 0.04]), shift(hand, [0.21, 0.09, 0.06]), 0.04, 0.034, SKIN);
    } else limb(body, shift(hand, [-s * 0.02, 0.08, 0.07]), shift(hand, [-s * 0.12, 0.1, 0.14]), 0.045, 0.04, SKIN);
  }
  pad(body, [px, py + 0.04, pz + 0.03], [-0.62, 0, pr], 1.05);
  const h = new THREE.Group();
  h.position.set(chest[0] + lean * 0.6, chest[1] + 0.93, chest[2] + 0.14);
  h.rotation.set(...pose.head);
  parent.add(h);
  head(h, pose);
};

// ---------------------------------------------------------------- composition
const LAYOUTS = {
  // u: size of the picture in board units; k: pixels per unit; stage: where the visible scene starts inside the picture
  wide: {
    u: [2000, 1440], stage: [280, 315], k: 1.6, cam: [0.4, 3.3, 14.2], at: [0.4, 2.05, 0], span: 11.6, stageW: 1440,
    couch: [-1.75, -1.25, 0.24], kid: [0.62, 0.16], pc: [3.2, -0.35, -0.5], rug: [0.4, 1.2, 9.2, 4.2, 0.02],
    fan: [-4.95, -1.7, 0.45], plant: [5.45, -2.1], posters: [["kancil", -3.15, 4.0, -0.03], ["planet", 1.0, 4.5, 0.03], ["calendar", 4.9, 4.2, -0.03]],
    floor: [[-3.3, 2.3, 0.4, 0x2b5fa8], [-2.55, 2.65, -0.5, 0x24222b], [2.35, 2.45, 1.1, 0xc9352b]], mug: [1.18, 1.35], win: [-3.55, -1.9, 2.35, 5.2],
  },
  tall: {
    u: [900, 1010], stage: [255, 83], k: 2, cam: [0.72, 4.2, 15.2], at: [0.72, 3.35, 0], span: 5.75, stageW: 390,
    couch: [-0.95, -1.35, 0.2], kid: [0.42, 0.14], pc: [2.05, 0.75, -0.42], rug: [0.6, 1.7, 6.6, 4.2, 0.02],
    fan: [-4.6, -1.9, 0.45], plant: [4.7, -2.3], posters: [["kancil", -0.75, 5.75, -0.03, 1.12], ["planet", 1.95, 6.0, 0.03, 1.1]], shelf: [0.72, 7.75],
    floor: [[-1.2, 2.6, 0.4, 0x2b5fa8], [-0.4, 3.1, -0.5, 0x24222b], [-1.7, 3.3, 1.1, 0xc9352b]], mug: [-1.2, 1.35], win: [-2.55, -1.9, 2.35, 5.6],
  },
};

const build = (name, pose, show) => {
  const L = LAYOUTS[name], scene = new THREE.Scene();
  const parts = {};
  const part = (key) => (parts[key] = group(scene));
  const bg = part("bg");
  room(bg);
  rug(bg, [L.rug[0], 0, L.rug[1]], L.rug[2], L.rug[3], L.rug[4]);
  posters(bg, L.posters);
  const seat = group(bg, [L.couch[0], 0, L.couch[1]], L.couch[2]);
  couch(seat);
  const named = (name, g) => { g.name = name; return g; };
  if (L.shelf) shelf(named("shelf", group(bg, [L.shelf[0], L.shelf[1], -3.18])));
  fan(named("fan", group(bg, [L.fan[0], 0, L.fan[1]], L.fan[2])));
  plant(group(bg, [L.plant[0], 0, L.plant[1]]));
  const desk = group(bg, [L.pc[0], 0, L.pc[1]], L.pc[2]);
  table(desk);
  mug(named("mug", group(desk)), [L.mug[0], 1.02, L.mug[1]]);
  disk(desk, [-1.2, 1.04, 0.2], 0.3, 0x2b5fa8);
  for (const [x, z, r, c] of L.floor) disk(bg, [x, 0.08, z], r, c);

  const kidAt = group(part("kid"), [L.couch[0], 0, L.couch[1]], L.couch[2]);
  const k = group(kidAt, [L.kid[0], 0, 0.1], L.kid[1]);
  kid(k, pose);
  const pcAt = group(part("pc"), [L.pc[0], 1.02, L.pc[1]], L.pc[2]);
  computer(pcAt);
  scene.updateMatrixWorld(true);
  // game cable, from the pad down over the rug and up to the case
  const from = k.localToWorld(V([0.1, 1.58, 1.05])), to = pcAt.localToWorld(V([-1.0, 0.2, 0.75]));
  tube(bg, [from.toArray(), [from.x + 0.18, 0.95, from.z + 0.3], [from.x + 0.35, 0.1, from.z + 0.62], [(from.x + to.x) / 2, 0.08, from.z + 0.9], [to.x - 0.45, 0.12, to.z + 0.25], [to.x - 0.28, 0.85, to.z + 0.16], to.toArray()], 0.028, 0x24222b);

  // light: warm window from the upper left, cool room, monitor glow
  scene.add(new THREE.HemisphereLight(0xc4bfc0, 0x7a4a48, 1.75));
  const sun = new THREE.DirectionalLight(0xffb45c, 3.5), dir = V([-6.4, 7.4, 8.2]);
  sun.position.copy(dir);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 0.1, far: 40 });
  scene.add(sun);
  // the window itself: a wall with panes cut out, standing outside the picture
  const win = new THREE.Shape([[-30, -30], [30, -30], [30, 30], [-30, 30]].map(([x, y]) => new THREE.Vector2(x, y)));
  const [wx, wy, pw, ph] = L.win;
  for (let i = 0; i < 3; i++) {
    const X = wx + i * (pw + 0.2), Y = wy;
    win.holes.push(new THREE.Path([[X, Y], [X, Y + ph], [X + pw, Y + ph], [X + pw, Y]].map(([x, y]) => new THREE.Vector2(x, y))));
  }
  const gobo = new THREE.Mesh(new THREE.ShapeGeometry(win), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
  gobo.position.copy(dir).multiplyScalar(0.8).add(V([0, 1.5, 0]));
  gobo.lookAt(0, 1.5, 0);
  gobo.castShadow = true;
  scene.add(gobo);
  const glowAt = pcAt.localToWorld(V([-0.9, 1.4, 2.3]));
  const glow = new THREE.PointLight(0x8fdcff, 5, 6, 1.5);
  glow.position.copy(glowAt);
  scene.add(glow);

  // hidden parts keep casting shadows, so each layer sits in the same light; the room also keeps hiding what is behind it
  for (const [key, g] of Object.entries(parts)) if (!show.includes(key)) g.traverse((o) => {
    if (o.material) { o.material = o.material.clone(); o.material.colorWrite = false; o.material.depthWrite = key === "bg"; o.renderOrder = -1; }
  });

  const [W, H] = L.u, cam = new THREE.PerspectiveCamera(1, W / H, 0.1, 80);
  cam.position.set(...L.cam);
  cam.lookAt(...L.at);
  // the stage (what a 16:9 or phone screen shows) spans `span` world units at the middle of the room
  const dist = V(L.cam).distanceTo(V(L.at)), worldH = (L.span / L.stageW) * H;
  cam.fov = (2 * Math.atan(worldH / 2 / dist) * 180) / Math.PI;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
  return { scene, cam, L, pcAt, parts };
};

let gl;
const renderer = (w, h) => {
  gl ??= new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  gl.setSize(w, h, false);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  return gl;
};
/** Brush strokes over the whole picture, always the same ones, so separately rendered layers line up. */
const brush = (x, L, ox, oy) => {
  const r = P.rng(505), [W, H] = L.u, k = L.k;
  const mask = P.canvas(x.canvas.width, x.canvas.height);
  mask.getContext("2d").drawImage(x.canvas, 0, 0);
  x.save();
  x.translate(-ox, -oy);
  x.globalCompositeOperation = "soft-light";
  const n = (W * H) / 300;
  for (let i = 0; i < n; i++) P.stroke(x, r, r() * W * k, r() * H * k, (14 + r() * 46) * k, (4 + r() * 12) * k, 1.2 + (r() - 0.5) * 1.1, r() > 0.5 ? `rgba(255,226,170,${r() * 0.12})` : `rgba(30,14,40,${r() * 0.15})`);
  x.restore();
  x.globalCompositeOperation = "destination-in";
  x.drawImage(mask, 0, 0);
  x.globalCompositeOperation = "source-over";
};
const shoot = (name, pose, show, crop) => {
  const s = build(name, POSES[pose], show), { L, scene, cam } = s, k = L.k;
  const [cx, cy, cw, ch] = (crop ?? [0, 0, ...L.u]).map((v) => Math.round(v * k));
  const m = 24, w = cw + 2 * m, h = ch + 2 * m; // margin, so the paint filter sees past the crop
  cam.setViewOffset(L.u[0] * k, L.u[1] * k, cx - m, cy - m, w, h);
  const g = renderer(w, h);
  g.setClearColor(0x000000, 0);
  g.render(scene, cam);
  const c = P.canvas(w, h);
  c.getContext("2d").drawImage(g.domElement, 0, 0);
  P.kuwahara(c, 2);
  const x = c.getContext("2d");
  brush(x, L, cx - m, cy - m);
  const out = P.canvas(cw, ch);
  out.getContext("2d").drawImage(c, -m, -m);
  return out;
};
const project = (s, p) => {
  const v = p.clone().project(s.cam), [W, H] = s.L.u, [sx, sy] = s.L.stage;
  return [((v.x + 1) / 2) * W - sx, ((1 - v.y) / 2) * H - sy].map((n) => Math.round(n * 100) / 100);
};
/** Screen-space box of a part, in stage units. */
const boxOf = (s, root, pad = 6) => {
  let a = [1e9, 1e9], b = [-1e9, -1e9];
  root.traverse((o) => {
    const p = o.geometry?.attributes.position;
    if (!p) return;
    for (let i = 0; i < p.count; i++) {
      const q = project(s, new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
      a = a.map((v, j) => Math.min(v, q[j]));
      b = b.map((v, j) => Math.max(v, q[j]));
    }
  });
  return [Math.floor(a[0]) - pad, Math.floor(a[1]) - pad, Math.ceil(b[0] - a[0]) + 2 * pad, Math.ceil(b[1] - a[1]) + 2 * pad];
};

const cache = {};
window.PLAY = {
  fonts: () => Promise.all(["700 60px Passion", "600 24px Pixelify", "88px Grace"].map((f) => document.fonts.load(f))),
  background: (name) => shoot(name, "play", ["bg"]),
  /** Boxes [x, y, w, h] and the corners of the screen, all in stage units. */
  layout(name) {
    if (cache[name]) return cache[name];
    const s = build(name, POSES.play, ["bg", "kid", "pc"]), { w, h } = SCREEN;
    const glass = s.scene.getObjectByName("screen");
    const screen = [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]].map(([x, y]) => project(s, glass.localToWorld(new THREE.Vector3(x, y, 0))));
    const boxes = Object.keys(POSES).map((p) => { const b = build(name, POSES[p], ["kid"]); return boxOf(b, b.parts.kid); });
    const x = Math.min(...boxes.map((b) => b[0])), y = Math.min(...boxes.map((b) => b[1]));
    const kid = [x, y, Math.max(...boxes.map((b) => b[0] + b[2])) - x, Math.max(...boxes.map((b) => b[1] + b[3])) - y];
    const spots = {};
    for (const n of ["couch", "fan", "kancil", "planet", "calendar", "mug", "shelf"]) { const o = s.scene.getObjectByName(n); if (o) spots[n] = boxOf(s, o, 0); }
    return (cache[name] = { size: s.L.u, stage: s.L.stage, screen, kid, pc: boxOf(s, s.parts.pc), spots });
  },
  pc(name) {
    const { pc: [x, y, w, h], stage } = PLAY.layout(name);
    return shoot(name, "play", ["pc"], [x + stage[0], y + stage[1], w, h]);
  },
  /** All poses side by side, in the order of POSES. */
  kid(name) {
    const { kid: [x, y, w, h], stage } = PLAY.layout(name), names = Object.keys(POSES);
    const frames = names.map((p) => shoot(name, p, ["kid"], [x + stage[0], y + stage[1], w, h]));
    const c = P.canvas(frames[0].width * names.length, frames[0].height), g = c.getContext("2d");
    frames.forEach((f, i) => g.drawImage(f, i * f.width, 0));
    return c;
  },
  json: () => ({ frames: Object.keys(POSES), wide: PLAY.layout("wide"), tall: PLAY.layout("tall") }),
};
