/** The desk phone and its handset: modelled in three.js, lit from the upper left, then flattened into paint. */
import * as THREE from "three";

const RED = 0xc03a2b, CREAM = 0xf4dfb4, DARK = 0x3a1a1c, BRASS = 0xcf9a45;
const ramp = new THREE.DataTexture(new Uint8Array([88, 128, 176, 218, 255]), 5, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;
const toon = (color, side = THREE.FrontSide) => new THREE.MeshToonMaterial({ color, gradientMap: ramp, side });
const mesh = (geo, color, parent, at = [0, 0, 0], rot = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, toon(color));
  m.position.set(...at);
  m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
};

const cord = (points, turns, radius, color) => {
  const spine = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const N = turns * 14, frames = spine.computeFrenetFrames(N), pts = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / 14) * Math.PI * 2;
    pts.push(spine.getPointAt(i / N).addScaledVector(frames.normals[i], Math.cos(a) * radius).addScaledVector(frames.binormals[i], Math.sin(a) * radius));
  }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N * 2, radius * 0.42, 7), toon(color));
  m.castShadow = m.receiveShadow = true;
  return m;
};

const handset = () => {
  const g = new THREE.Group();
  const arc = new THREE.CatmullRomCurve3([[-1.18, -0.06, 0], [-0.86, 0.16, 0], [-0.4, 0.27, 0], [0, 0.29, 0], [0.4, 0.27, 0], [0.86, 0.16, 0], [1.18, -0.06, 0]].map((p) => new THREE.Vector3(...p)));
  const grip = mesh(new THREE.TubeGeometry(arc, 60, 0.18, 20), RED, g);
  grip.scale.set(1, 0.95, 1.25);
  for (const s of [-1, 1]) {
    const cup = new THREE.Group();
    cup.position.set(s * 1.24, -0.12, 0);
    cup.rotation.z = s * 0.28;
    const profile = [[0, 0.24], [0.2, 0.235], [0.31, 0.16], [0.35, 0.02], [0.39, -0.12], [0.4, -0.2], [0.36, -0.23], [0, -0.23]].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
    mesh(new THREE.LatheGeometry(profile, 40), RED, cup);
    mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 40), DARK, cup, [0, -0.236, 0]);
    for (let i = 0; i < 7; i++) {
      const a = (i / 6) * Math.PI * 2, r = i === 6 ? 0 : 0.17;
      mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), BRASS, cup, [Math.cos(a) * r, -0.253, Math.sin(a) * r]);
    }
    g.add(cup);
  }
  return g;
};

const body = () => {
  const g = new THREE.Group();
  const p = new THREE.Shape([[1.2, 0], [1.16, 0.4], [-0.3, 1.2], [-0.95, 1.24], [-1.1, 0]].map(([x, y]) => new THREE.Vector2(x, y)));
  const geo = new THREE.ExtrudeGeometry(p, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 5 });
  geo.translate(0, 0, -1.1);
  geo.rotateY(-Math.PI / 2);
  mesh(geo, RED, g);
  mesh(new THREE.BoxGeometry(2.5, 0.1, 2.5), DARK, g, [0, -0.1, 0.05]);
  // dial sits on the slope
  const dial = new THREE.Group();
  dial.position.set(0, 0.88, 0.5);
  dial.rotation.x = Math.atan2(0.8, 1.46);
  g.add(dial);
  mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.1, 64), DARK, dial, [0, 0.02, 0]);
  mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.04, 64), CREAM, dial, [0, 0.07, 0]);
  const plate = new THREE.Shape();
  plate.absarc(0, 0, 0.74, 0, Math.PI * 2);
  for (let i = 0; i < 10; i++) {
    const a = -0.35 + i * 0.52, h = new THREE.Path();
    h.absarc(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0.115, 0, Math.PI * 2, true);
    plate.holes.push(h);
  }
  const wheel = new THREE.ExtrudeGeometry(plate, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, curveSegments: 40 });
  wheel.rotateX(-Math.PI / 2);
  mesh(wheel, BRASS, dial, [0, 0.12, 0]);
  mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.05, 48), CREAM, dial, [0, 0.205, 0]);
  mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 32), RED, dial, [0, 0.24, 0]);
  // cradle
  mesh(new THREE.BoxGeometry(1.5, 0.16, 0.5), RED, g, [0, 1.36, -0.66]);
  for (const s of [-1, 1]) for (const z of [-0.34, 0.34]) mesh(new THREE.CapsuleGeometry(0.075, 0.36, 6, 14), BRASS, g, [s * 0.6, 1.6, -0.66 + z], [z > 0 ? 0.25 : -0.25, 0, 0]);
  return g;
};

const render = (group, { w, h, fov = 24, from, at }) => {
  const scene = new THREE.Scene();
  scene.add(group);
  scene.add(new THREE.HemisphereLight(0xffdcb8, 0x5a3a52, 0.85));
  const sun = new THREE.DirectionalLight(0xffe2b4, 2.5);
  sun.position.set(-3.4, 6, 4.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.002;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  scene.add(sun);
  const cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 60);
  cam.position.set(...from);
  cam.lookAt(...at);
  const gl = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  gl.setSize(w, h, false);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  gl.render(scene, cam);
  const c = P.canvas(w, h);
  c.getContext("2d").drawImage(gl.domElement, 0, 0);
  P.kuwahara(c, 5);
  // dry-brush streaks, inside the silhouette only
  const x = c.getContext("2d"), r = P.rng(91);
  x.globalCompositeOperation = "source-atop";
  for (let i = 0; i < 900; i++) P.stroke(x, r, r() * w, r() * h, 24 + r() * 90, 5 + r() * 20, 1.1 + (r() - 0.5) * 0.8, r() > 0.5 ? `rgba(255,214,150,${r() * 0.13})` : `rgba(70,14,30,${r() * 0.16})`);
  return c;
};

window.PHONE = {
  desk() {
    const g = new THREE.Group();
    g.add(body());
    const top = handset();
    top.position.set(0, 1.82, -0.66);
    g.add(top);
    g.add(cord([[-1.32, 1.5, -0.62], [-1.62, 1.2, -0.4], [-1.86, 0.55, 0.05], [-1.86, 0.06, 0.55], [-1.6, -0.05, 1.1], [-1.2, -0.06, 1.3], [-0.95, 0.04, 1.18]], 34, 0.085, RED));
    g.rotation.y = 0.42;
    const art = render(g, { w: 1240, h: 820, from: [0, 4.3, 9.6], at: [0.5, 0.92, 0] });
    const c = P.canvas(1240, 820), x = c.getContext("2d");
    x.filter = "blur(3px)";
    x.fillStyle = "rgba(74,32,19,.5)";
    x.fill(P.poly([[210, 720], [360, 764], [520, 800], [1060, 742], [1200, 700], [1010, 660], [760, 600]]));
    x.filter = "none";
    x.drawImage(art, 0, 0);
    return c;
  },
  handset() {
    const g = new THREE.Group(), h = handset();
    g.add(h);
    g.add(cord([[1.3, 0.12, 0], [1.62, 0.3, 0.05], [2.1, 0.32, 0.1], [2.7, 0.1, 0], [3.5, 0.15, 0]], 26, 0.1, RED));
    h.rotation.x = 0;
    const tilt = new THREE.Group();
    g.rotation.x = 0.55;
    tilt.add(g);
    tilt.rotation.z = -Math.PI / 2 + 0.2;
    return render(tilt, { w: 900, h: 1300, fov: 22, from: [0.2, 0, 13.2], at: [-0.1, -0.75, 0] });
  },
};
