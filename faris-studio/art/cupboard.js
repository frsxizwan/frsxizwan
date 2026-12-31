/**
 * What is behind the three doors of the sticker cupboard. The doors, the top panel and the stickers themselves are photos;
 * this is the part no photo shows, modelled in three.js with the wood of the real doors.
 * 1 unit is 100 door units (about 5 cm). x runs from the left edge of the opening, y from its top edge downwards, z into the room.
 */
import * as THREE from "three";

const SIZE = { left: [8.44, 19.6], middle: [9.12, 19.6], right: [8.22, 19.6] };
const DEEP = 6.4, K = 110; // depth of the cupboard, pixels per unit
const load = new THREE.TextureLoader();
const tex = async (url, repeat) => {
  const t = await load.loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(...repeat); }
  return t;
};
const canvasTex = (w, h, draw) => {
  const c = P.canvas(w, h);
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...o });
const add = (parent, geo, m, at = [0, 0, 0], rot = [0, 0, 0]) => {
  const o = new THREE.Mesh(geo, m?.isMaterial || Array.isArray(m) ? m : mat(m));
  o.position.set(...at);
  o.rotation.set(...rot);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
};
const named = (parent, name, at = [0, 0, 0], rot = [0, 0, 0]) => {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(...at);
  g.rotation.set(...rot);
  parent.add(g);
  return g;
};
/** Box with soft edges, standing on y = 0. */
const block = (w, h, d, r = 0.05) => {
  const s = new THREE.Shape(), x = w / 2 - r;
  s.moveTo(-x, 0).lineTo(x, 0).absarc(x, r, r, -Math.PI / 2, 0).lineTo(w / 2, h - r).absarc(x, h - r, r, 0, Math.PI / 2).lineTo(-x, h).absarc(-x, h - r, r, Math.PI / 2, Math.PI).lineTo(-w / 2, r).absarc(-x, r, r, Math.PI, Math.PI * 1.5);
  const b = Math.min(r, d / 4), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.6, bevelOffset: -b * 0.6, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -d / 2 + b);
  g.computeVertexNormals();
  return g;
};
const cyl = (r, h, n = 40, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);

let shared;
const assets = () => (shared ??= (async () => {
  const img = (id) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `../public/stickers/${id}.webp`; });
  const ids = ["koi", "spitfire", "kitsune", "demon-slayer", "space-fireball", "torpedo-crew", "uzui", "hikari-skull", "bape", "stone-island", "lets-rock", "the-fighting", "rotpunkt", "strength", "akaza", "chainsaw-park", "bp-cougars", "space-guitar"];
  return {
    wood: await tex("src/cupboard-wood.webp", [1, 1]),
    side: await tex("src/cupboard-wood.webp", [0.8, 1]),
    flat: await tex("src/cupboard-wood.webp", [0.7, 0.35]),
    pic: Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await img(id)]))),
  };
})());

/** One page of stickers: rows of cut-outs with a white edge and a soft shadow. */
const page = (A, ids, cols, w = 620, h = 800, ground = "#f6f1e6") => canvasTex(w, h, (x) => {
  x.fillStyle = ground;
  x.fillRect(0, 0, w, h);
  const rows = Math.ceil(ids.length / cols), cw = (w - 50) / cols, ch = (h - 50) / rows;
  ids.forEach((id, n) => {
    const i = A.pic[id], s = Math.min((cw * 0.84) / i.width, (ch * 0.84) / i.height), W = i.width * s, H = i.height * s;
    x.save();
    x.translate(25 + (n % cols + 0.5) * cw, 25 + (Math.floor(n / cols) + 0.5) * ch);
    x.rotate((((n * 37) % 11) - 5) * 0.012);
    x.shadowColor = "rgba(40,28,20,.45)"; x.shadowBlur = 9; x.shadowOffsetY = 4;
    x.drawImage(i, -W / 2, -H / 2, W, H);
    x.restore();
  });
});

const shell = (scene, A, w, h, shelves) => {
  const wood = mat(0xf0e7de, { map: A.side }), back = mat(0xb9aea3, { map: A.wood }), board = mat(0xfff6ec, { map: A.flat });
  add(scene, new THREE.PlaneGeometry(w + 0.2, h + 1), back, [w / 2, -h / 2, -DEEP]);
  for (const s of [0, 1]) add(scene, new THREE.PlaneGeometry(DEEP, h + 1), wood, [s * w, -h / 2, -DEEP / 2], [0, s ? -Math.PI / 2 : Math.PI / 2, 0]);
  add(scene, new THREE.PlaneGeometry(w, DEEP), wood, [w / 2, 0, -DEEP / 2], [Math.PI / 2, 0, 0]);
  add(scene, new THREE.PlaneGeometry(w, DEEP), board, [w / 2, -h, -DEEP / 2], [-Math.PI / 2, 0, 0]);
  for (const y of shelves) {
    add(scene, new THREE.BoxGeometry(w, 0.34, DEEP - 0.5), board, [w / 2, -y - 0.17, -DEEP / 2 - 0.15]);
    add(scene, new THREE.BoxGeometry(w, 0.36, 0.05), mat(0xd8d2ca, { roughness: 0.6 }), [w / 2, -y - 0.17, -0.42]);
  }
};

const label = (text, bg = "#f4ead2", ink = "#3a2a22", w = 420, h = 170, size = 92) => canvasTex(w, h, (x) => {
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.fillStyle = ink; x.font = `${size}px Grace`; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(text, w / 2, h / 2 + 6);
});
const carton = (parent, w, h, d, text, open) => {
  const c = mat(0xb98a57), dark = mat(0x9c7143);
  add(parent, block(w, h, d, 0.04), c);
  if (!open) add(parent, new THREE.BoxGeometry(w * 0.16, 0.02, d + 0.02), mat(0xd9c08e, { roughness: 0.4 }), [0, h + 0.01, 0]);
  if (!open) add(parent, new THREE.BoxGeometry(w * 0.16, h * 0.22, 0.02), mat(0xd9c08e, { roughness: 0.4 }), [0, h * 0.89, d / 2 + 0.01]);
  if (open) for (const s of [-1, 1]) add(parent, new THREE.BoxGeometry(w - 0.06, 0.05, 1), dark, [0, h - (s > 0 ? 0.38 : -0.36), s * (d / 2 + (s > 0 ? 0.24 : 0.1))], [s > 0 ? 1.18 : -1.25, 0, 0]);
  add(parent, new THREE.PlaneGeometry(w * 0.42, w * 0.17), mat(0xffffff, { map: label(text) }), [0, h * 0.42, d / 2 + 0.03], [0, 0, 0.03]);
};

const BUILD = {
  left(scene, A) {
    const [w, h] = SIZE.left;
    shell(scene, A, w, h, [5.6, 11, 16]);
    // the album, open on its stand
    const album = named(scene, "album", [w / 2, -5.6, -2.3], [-0.2, 0, 0]);
    const L = page(A, ["koi", "spitfire", "kitsune", "demon-slayer", "space-fireball", "torpedo-crew"], 2), R = page(A, ["uzui", "hikari-skull", "bape", "stone-island", "lets-rock", "the-fighting"], 2);
    for (const s of [-1, 1]) {
      const leaf = named(album, "", [0, 0.12, 0], [0, -s * 0.16, 0]);
      add(leaf, block(3.42, 4.5, 0.16, 0.06), 0x8e2c26, [s * 1.74, 0, -0.12]);
      add(leaf, new THREE.BoxGeometry(3.2, 4.2, 0.14), 0xefe7d6, [s * 1.66, 2.25, 0.02]);
      add(leaf, new THREE.PlaneGeometry(3.16, 4.14), mat(0xffffff, { map: s < 0 ? L : R, roughness: 0.5 }), [s * 1.66, 2.25, 0.1]);
    }
    for (let i = 0; i < 9; i++) add(album, new THREE.TorusGeometry(0.13, 0.026, 8, 24), mat(0xc9ccd0, { metalness: 0.7, roughness: 0.3 }), [0, 0.55 + i * 0.47, 0.12], [0, Math.PI / 2, 0]);
    add(scene, block(4.4, 0.18, 1.3, 0.05), 0x6b4a33, [w / 2, -5.6, -1.75]);
    // files with printed sheets
    const files = named(scene, "sheets", [0, -11, -2.6]);
    [[1.35, 0x1f6b62], [2.7, 0xc9352b], [4.05, 0xe0a33a]].forEach(([x, c], n) => {
      const f = named(files, "", [x, 0, 0], [0, 0.18 - n * 0.05, 0]);
      add(f, block(1.16, 3.3, 3, 0.05), c);
      for (let k = 0; k < 6; k++) add(f, new THREE.BoxGeometry(0.03, 3.6 + ((k * 7) % 5) * 0.11, 2.6), k % 3 ? 0xf5f0e4 : 0xe7dcc4, [-0.42 + k * 0.17, 1.9, 0]);
      add(f, new THREE.PlaneGeometry(0.72, 0.42), mat(0xf4ead2), [0, 2.35, 1.51]);
      add(f, new THREE.CircleGeometry(0.17, 24), 0x33251e, [0, 0.8, 1.512]);
    });
    [[6.15, 0.62, 0xefe9dc], [7.4, 0.52, 0xd5e3e0], [6.8, 0.56, 0xf3e2bd]].forEach(([x, r, c], n) => {
      const len = 3.4, z = n === 2 ? 0 : 0.2, y = n === 2 ? 1.62 : r;
      add(files, cyl(r, len, 48), c, [x, y, z], [Math.PI / 2, 0, 0]);
      add(files, new THREE.RingGeometry(r * 0.35, r * 0.4, 40), 0xa88f6d, [x, y, z + len / 2 + 0.01]);
      add(files, new THREE.CircleGeometry(r * 0.35, 40), 0x2a201b, [x, y, z + len / 2 + 0.012]);
      for (let k = 1; k < 5; k++) add(files, new THREE.RingGeometry(r * (0.42 + k * 0.11), r * (0.43 + k * 0.11), 40), 0xb9ad9a, [x, y, z + len / 2 + 0.011]);
    });
    // a sheet nobody has cut yet, on a pile of paper
    const pile = named(scene, "", [w / 2, -16, -2.6]);
    for (let k = 0; k < 9; k++) add(pile, new THREE.BoxGeometry(5.4, 0.1, 3.4), k % 2 ? 0xe9e2d2 : 0xf6f1e6, [((k * 5) % 4) * 0.05, 0.05 + k * 0.1, ((k * 3) % 4) * 0.05], [0, ((k * 7) % 5 - 2) * 0.012, 0]);
    add(pile, new THREE.PlaneGeometry(5.2, 3.2), mat(0xffffff, { map: page(A, ["rotpunkt", "strength", "akaza", "chainsaw-park", "bp-cougars", "space-guitar", "koi", "torpedo-crew"], 4, 1000, 620) }), [0, 0.96, 0.05], [-Math.PI / 2, 0, 0.02]);
    const b = named(scene, "", [w / 2, -h, -2.8]);
    carton(b, 6.2, 2.4, 3.6, "paper");
  },
  middle(scene, A) {
    const [w, h] = SIZE.middle;
    shell(scene, A, w, h, [3.7, 17.2]);
    const top = named(scene, "", [0, -3.7, -2.4]);
    [[0x24443f, 0], [0xe7dcc7, 1], [0xb5452f, 2], [0x2b3a55, 3]].forEach(([c, i]) => add(top, block(3.3 - i * 0.06, 0.46, 2.6, 0.2), c, [2.3 + (i % 2) * 0.05, i * 0.47, 0]));
    [[0x3b3532, 0], [0xd49a3a, 1], [0x5b7f78, 2]].forEach(([c, i]) => add(top, block(3.1 - i * 0.05, 0.5, 2.6, 0.22), c, [6.6 - (i % 2) * 0.06, i * 0.51, 0]));
    const steel = mat(0xc4c8cc, { metalness: 0.8, roughness: 0.28 });
    add(scene, cyl(0.12, w, 24), steel, [w / 2, -5, -2.7], [0, 0, Math.PI / 2]);
    const wear = named(scene, "clothes", [0, -5, -2.7]);
    const shirt = (x, color, z, turn, len, print) => {
      const g = named(wear, "", [x, 0, z], [0, turn, 0]);
      add(g, new THREE.TorusGeometry(0.2, 0.03, 8, 24, Math.PI * 1.3), steel, [0, 0.12, 0], [0, 0, -0.4]);
      add(g, cyl(0.03, 0.4, 8), steel, [0, -0.25, 0]);
      const s = new THREE.Shape();
      s.moveTo(-0.62, -0.42).quadraticCurveTo(0, -0.86, 0.62, -0.42).lineTo(1.75, -0.98).quadraticCurveTo(2.5, -1.9, 2.72, -3.3).lineTo(1.92, -3.55).quadraticCurveTo(1.8, -2.7, 1.58, -2.4).quadraticCurveTo(1.5, -4.6, 1.72, -len).quadraticCurveTo(0, -len - 0.24, -1.72, -len).quadraticCurveTo(-1.5, -4.6, -1.58, -2.4).quadraticCurveTo(-1.8, -2.7, -1.92, -3.55).lineTo(-2.72, -3.3).quadraticCurveTo(-2.5, -1.9, -1.75, -0.98).closePath();
      const geo = new THREE.ExtrudeGeometry(s, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.1, bevelSegments: 4, curveSegments: 24 });
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), k = Math.min(1, Math.max(0, (-Y - 1.2) / 5)); p.setZ(i, p.getZ(i) + k * (Math.sin(X * 4.2 + x) * 0.13 + Math.sin(X * 9 + 1.7 * x) * 0.05)); }
      geo.computeVertexNormals();
      add(g, geo, mat(color, { roughness: 0.96 }));
      if (print) {
        const i = A.pic[print], t = canvasTex(i.width, i.height, (c) => c.drawImage(i, 0, 0)), W = 1.7;
        add(g, new THREE.PlaneGeometry(W, (W * i.height) / i.width, 1, 1), mat(0xffffff, { map: t, transparent: true, alphaTest: 0.4, roughness: 0.96 }), [0, -2.75, 0.74]).castShadow = false;
      }
    };
    shirt(1.7, 0x1d1b1c, -0.9, 0.75, 6.9);
    shirt(7.5, 0x8c2f28, -0.9, -0.7, 7.3);
    shirt(2.9, 0xe9e1d2, -0.35, 0.5, 7.2);
    shirt(6.1, 0x2c5a53, -0.3, -0.42, 7);
    shirt(4.5, 0x232126, 0.35, 0.1, 7.2, "torpedo-crew");
    const low = named(scene, "", [0, -17.2, -2.5]);
    const shoe = (x, turn) => {
      const g = named(low, "", [x, 0, 0], [0, turn, 0]);
      const s = new THREE.Shape();
      s.moveTo(-1.42, 0.25).quadraticCurveTo(-1.56, 0.9, -1.36, 1.36).quadraticCurveTo(-0.95, 1.2, -0.5, 1.26).quadraticCurveTo(0.05, 0.98, 0.55, 0.78).quadraticCurveTo(1.45, 0.66, 1.5, 0.25).closePath();
      const up = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.1, bevelSegments: 8, curveSegments: 20 });
      up.translate(0, 0, -0.25);
      add(g, up, mat(0x2b2930, { roughness: 0.95 }));
      add(g, new THREE.SphereGeometry(1, 28, 16), mat(0x0c0a0b), [-0.92, 1.27, 0], [0, 0, 0.12]).scale.set(0.42, 0.07, 0.36);
      add(g, new THREE.CapsuleGeometry(0.62, 1.95, 8, 32), 0xeee7d8, [0.03, 0.14, 0], [0, 0, Math.PI / 2]).scale.set(0.22, 1, 1);
      add(g, new THREE.CapsuleGeometry(0.625, 1.95, 8, 32), 0xa8352a, [0.03, 0.15, 0], [0, 0, Math.PI / 2]).scale.set(0.04, 1.006, 1.012);
      for (let k = 0; k < 4; k++) add(g, new THREE.BoxGeometry(0.08, 0.05, 0.62), 0xf2ece0, [-0.28 + k * 0.24, 1.2 - k * 0.115, 0], [0, 0, -0.44]);
    };
    shoe(2.6, -0.3);
    shoe(6.2, -0.16);
  },
  right(scene, A) {
    const [w, h] = SIZE.right;
    shell(scene, A, w, h, [5.6, 11, 16]);
    const tools = named(scene, "tools", [0, -5.6, -2.6]);
    const grid = canvasTex(900, 640, (x, W, H) => {
      x.fillStyle = "#1f6b5a"; x.fillRect(0, 0, W, H);
      x.strokeStyle = "rgba(240,236,190,.75)"; x.lineWidth = 2.4; x.strokeRect(30, 30, W - 60, H - 60);
      x.lineWidth = 1.2; x.strokeStyle = "rgba(240,236,190,.42)";
      for (let i = 30; i <= W - 30; i += 42) { x.beginPath(); x.moveTo(i, 30); x.lineTo(i, H - 30); x.stroke(); }
      for (let i = 30; i <= H - 30; i += 41.4) { x.beginPath(); x.moveTo(30, i); x.lineTo(W - 30, i); x.stroke(); }
      x.strokeStyle = "rgba(240,236,190,.55)"; x.lineWidth = 1.6; for (const s of [0.36, 0.62]) { x.beginPath(); x.moveTo(30, H - 30); x.lineTo(30 + (H - 60) / Math.tan(s * 1.9), 30); x.stroke(); }
      x.strokeStyle = "rgba(20,50,44,.5)"; const r = P.rng(5); for (let i = 0; i < 26; i++) { const X = r() * W, Y = r() * H; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (r() - 0.5) * 160, Y + (r() - 0.5) * 160); x.stroke(); }
    });
    const mount = named(tools, "", [3.5, 0, -1.6], [-0.2, 0, 0]);
    add(mount, block(5.7, 4.1, 0.09, 0.12), 0x1a5a4c);
    add(mount, new THREE.PlaneGeometry(5.6, 4), mat(0xffffff, { map: grid, roughness: 0.7 }), [0, 2.05, 0.06]);
    const steel = mat(0xcfd3d6, { metalness: 0.75, roughness: 0.25 }), red = mat(0xc9352b, { roughness: 0.45 });
    // scissors, leaning on the mat
    const sc = named(mount, "", [-0.9, 2.3, 0.2], [0, 0, 0.42]);
    for (const s of [-1, 1]) {
      const half = named(sc, "", [0, 0, s * 0.03], [0, 0, s * 0.17]);
      const blade = new THREE.Shape();
      blade.moveTo(-0.13, -0.1).lineTo(0.13, -0.1).lineTo(s * 0.1, 1.95).closePath();
      add(half, new THREE.ExtrudeGeometry(blade, { depth: 0.05, bevelEnabled: false }), steel);
      add(half, new THREE.TorusGeometry(0.36, 0.1, 14, 40), red, [-s * 0.3, -0.98, 0.02], [0, 0, 0]).scale.set(0.82, 1.2, 1);
      add(half, block(0.22, 0.75, 0.13, 0.05), red, [-s * 0.06, -0.72, 0.02]);
    }
    add(sc, cyl(0.09, 0.2, 20), steel, [0, 0, 0.05], [Math.PI / 2, 0, 0]);
    // cup of pens
    const cup = named(tools, "", [6.95, 0, 0.3]);
    add(cup, new THREE.LatheGeometry([[0, 0], [0.7, 0], [0.74, 0.1], [0.78, 1.75], [0.72, 1.75], [0.68, 0.14], [0, 0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 48), mat(0xf0e6d2, { roughness: 0.35, side: THREE.DoubleSide }));
    [[0xc9352b, -0.3, 0.1, 0.16], [0x1f6b62, 0.1, 0.25, -0.05], [0x2b3a55, 0.36, -0.05, -0.2], [0xe0a33a, -0.05, -0.3, 0.05], [0x26242a, -0.42, -0.2, 0.26], [0x7a4fa0, 0.25, -0.32, -0.12]].forEach(([c, x, z, lean], i) => {
      const p = named(cup, "", [x, 0.15, z], [0, 0, lean]);
      add(p, cyl(0.11, 2.6 + (i % 3) * 0.2, 16), 0xf2ece0, [0, 1.3, 0]);
      add(p, cyl(0.125, 0.8, 16), c, [0, 2.6 + (i % 3) * 0.1, 0]);
    });
    // rolls of tape and a box of blank sheets
    const mid = named(scene, "tape", [0, -11, -2.4]);
    [[1.4, 0.8, 0xe0a33a, 0], [1.4, 0.8, 0x5b9a93, 0.62], [1.42, 0.72, 0xc9352b, 1.24], [3.15, 0.66, 0xefe7d6, 0], [3.12, 0.66, 0x7a4fa0, 0.62]].forEach(([x, r, c, y]) => {
      const g = new THREE.LatheGeometry([[r * 0.62, 0], [r, 0], [r, 0.58], [r * 0.62, 0.58], [r * 0.62, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 56);
      add(mid, g, mat(c, { side: THREE.DoubleSide, roughness: 0.4 }), [x, y, 0.3]);
      add(mid, new THREE.CylinderGeometry(r * 0.63, r * 0.63, 0.56, 40, 1, true), mat(0xcbb28a, { side: THREE.DoubleSide }), [x, y + 0.29, 0.3]);
    });
    const blank = named(mid, "", [6, 0, -0.1], [0, -0.12, 0]);
    add(blank, block(3.4, 1.5, 3.2, 0.05), 0x2b3a55);
    add(blank, new THREE.PlaneGeometry(2.3, 0.86), mat(0xffffff, { map: label("blank sheets", "#f4ead2", "#2b3a55", 520, 190, 90) }), [0, 0.76, 1.62]);
    add(blank, new THREE.BoxGeometry(3.1, 0.16, 2.9), 0xf6f1e6, [0.05, 1.58, 0.02], [0, 0.03, 0]);
    add(blank, new THREE.PlaneGeometry(2.9, 2.8), mat(0xffffff, { map: page(A, ["kitsune", "uzui", "space-fireball", "spitfire"], 2, 700, 680) }), [0.05, 1.67, 0.02], [-Math.PI / 2, 0, 0.03]);
    const doubles = named(scene, "doubles", [w / 2, -16, -2.7], [0, 0.1, 0]);
    carton(doubles, 5.4, 2.8, 3.4, "doubles", true);
    const r = P.rng(12);
    ["stone-island", "koi", "bape", "hikari-skull", "rotpunkt"].forEach((id, n) => {
      const i = A.pic[id], t = canvasTex(i.width, i.height, (c) => c.drawImage(i, 0, 0)), H = 1.5;
      add(doubles, new THREE.PlaneGeometry((H * i.width) / i.height, H), mat(0xffffff, { map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }), [-1.95 + n * 0.98, 3.42 + r() * 0.34, 0.5 - n * 0.12], [-0.12, 0, (r() - 0.5) * 0.5]);
    });
    carton(named(scene, "", [w / 2, -h, -2.8]), 6, 2.3, 3.6, "more paper");
  },
};

/** Looks straight in from the middle of the room, a bit above the middle shelf; the opening fills the picture exactly. */
const scene = async (name) => {
  const A = await assets(), [w, h] = SIZE[name], s = new THREE.Scene(), eye = [w / 2, -7.4, 27];
  BUILD[name](s, A);
  const n = 1, k = n / eye[2], cam = new THREE.PerspectiveCamera();
  cam.position.set(...eye);
  cam.updateMatrixWorld();
  cam.projectionMatrix.makePerspective((0 - eye[0]) * k, (w - eye[0]) * k, (0 - eye[1]) * k, (-h - eye[1]) * k, n, 60);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  s.add(new THREE.HemisphereLight(0xfff4e2, 0x5a4a3e, 1.35));
  const key = new THREE.DirectionalLight(0xffe7c2, 2.5);
  key.position.set(w / 2 - 6, 7, 17);
  key.target.position.set(w / 2, -7, -3);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 15, bottom: -15, near: 1, far: 60 });
  key.shadow.radius = 9; key.shadow.blurSamples = 20; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  s.add(key, key.target);
  const fill = new THREE.PointLight(0xffd9a8, 26, 0, 1.7);
  fill.position.set(w / 2 + 2, -4, 6);
  s.add(fill);
  s.updateMatrixWorld(true);
  return { s, cam, w, h };
};
const boxOf = (o, cam, w, h) => {
  let a = [1e9, 1e9], b = [-1e9, -1e9];
  o.traverse((m) => {
    const p = m.geometry?.attributes.position;
    if (!p) return;
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).project(cam), q = [((v.x + 1) / 2) * w * 100, ((1 - v.y) / 2) * h * 100];
      a = a.map((n, j) => Math.min(n, q[j]));
      b = b.map((n, j) => Math.max(n, q[j]));
    }
  });
  return [a[0], a[1], b[0] - a[0], b[1] - a[1]].map(Math.round);
};
window.CUPBOARD = {
  async inside(name) {
    await document.fonts.load("90px Grace");
    const { s, cam, w, h } = await scene(name), g = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    g.setSize(w * K, h * K, false);
    g.shadowMap.enabled = true;
    g.shadowMap.type = THREE.VSMShadowMap;
    g.toneMapping = THREE.ACESFilmicToneMapping;
    g.toneMappingExposure = 1.1;
    g.render(s, cam);
    const c = P.canvas(Math.round(w * K), Math.round(h * K)), x = c.getContext("2d");
    x.drawImage(g.domElement, 0, 0);
    // corners and the space under the top board get less light
    const W = c.width, H = c.height, shade = (x0, y0, x1, y1, v) => { const q = x.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(18,10,8,${v})`); q.addColorStop(1, "rgba(18,10,8,0)"); x.fillStyle = q; x.fillRect(0, 0, W, H); };
    shade(0, 0, 0, H * 0.16, 0.5); shade(0, 0, W * 0.2, 0, 0.36); shade(W, 0, W * 0.8, 0, 0.36);
    return c;
  },
  /** Where the things are, in door units. */
  async json() {
    const out = {};
    for (const name of Object.keys(SIZE)) {
      const { s, cam, w, h } = await scene(name);
      out[name] = {};
      for (const n of ["album", "sheets", "clothes", "tools", "tape", "doubles"]) { const o = s.getObjectByName(n); if (o) out[name][n] = boxOf(o, cam, w, h); }
    }
    return out;
  },
};
