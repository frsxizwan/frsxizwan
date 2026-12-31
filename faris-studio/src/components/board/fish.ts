/** A Siamese fighting fish (ikan laga), drawn frame by frame. Sizes are in bowl units: 220 x 196. */
type Vec = { x: number; y: number };

const FINS = ["#8e1531", "#b81f3a", "#d8433f", "#3b2f7d"];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Keeps the fish inside the curved glass. */
const inBowl = (p: Vec): Vec => {
  const y = clamp(p.y, 88, 150);
  const half = 62 * Math.sqrt(1 - ((y - 108) / 82) ** 2);
  return { x: clamp(p.x, 100 - half, 100 + half), y };
};

export function createFish(canvas: HTMLCanvasElement, { still }: { still: boolean }) {
  const maybe = canvas.getContext("2d");
  if (!maybe) return { feed: () => undefined, pause: () => undefined, resume: () => undefined };
  const ctx = maybe;
  const fish = { x: 96, y: 112, vx: 0.1, vy: 0, face: 1, side: 1, gulp: 0 };
  let goal: Vec = { x: 130, y: 104 };
  let pellets: Vec[] = [];
  let frame = 0;
  let last = 0;
  let nextTurn = 0;

  function fin(points: [number, number][], tip: number, t: number, colour: string, alpha: number) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colour;
    ctx.beginPath();
    points.forEach(([x, y], i) => {
      const reach = Math.max(0, -x - 8) / 40;
      const yy = y + Math.sin(t * 3.1 + x * 0.09 + i * 0.35) * (1.2 + reach * tip);
      if (i) ctx.lineTo(x, yy);
      else ctx.moveTo(x, yy);
    });
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function draw(t: number) {
    const k = canvas.width / 220;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, 220, 196);
    ctx.fillStyle = "#6e3b1f";
    for (const p of pellets) ctx.fillRect(p.x - 2, p.y - 2, 4.4, 4);

    ctx.save();
    ctx.translate(fish.x, fish.y);
    ctx.rotate(clamp(fish.vy * 0.5, -0.35, 0.35) * Math.sign(fish.face || 1));
    ctx.scale(fish.face * 0.92, 0.92);
    // tail, three overlapping veils
    fin([[-12, -4], [-34, -27], [-52, -25], [-60, -10], [-63, 5], [-57, 21], [-44, 31], [-31, 24], [-12, 5]], 7, t, FINS[0]!, 0.94);
    fin([[-12, -3], [-31, -19], [-49, -13], [-55, 4], [-47, 19], [-30, 17], [-12, 4]], 6, t + 0.35, FINS[1]!, 0.94);
    fin([[-12, -2], [-28, -9], [-43, -1], [-40, 9], [-27, 8], [-12, 3]], 5, t + 0.7, FINS[2]!, 0.95);
    // back and belly fins
    fin([[7, -7], [-2, -20], [-15, -27], [-25, -21], [-14, -6]], 5, t + 0.2, FINS[1]!, 0.95);
    fin([[8, 7], [2, 19], [-10, 30], [-24, 29], [-28, 17], [-13, 6]], 6, t + 0.5, FINS[1]!, 0.95);
    fin([[13, 7], [12, 21], [7, 30], [6, 18], [8, 8]], 2, t, FINS[2]!, 1);
    // body
    ctx.fillStyle = "#3b2f7d";
    ctx.beginPath();
    ctx.moveTo(25, 0);
    ctx.quadraticCurveTo(12, -11, -4, -8);
    ctx.quadraticCurveTo(-12, -6, -16, 0);
    ctx.quadraticCurveTo(-12, 7, -3, 9);
    ctx.quadraticCurveTo(13, 11, 25, 0);
    ctx.fill();
    ctx.fillStyle = "#5a49a8";
    ctx.beginPath();
    ctx.moveTo(20, -3);
    ctx.quadraticCurveTo(8, -9, -9, -5);
    ctx.quadraticCurveTo(4, -3, 20, -3);
    ctx.fill();
    ctx.strokeStyle = "#7f6fd0";
    ctx.lineWidth = 1.4;
    for (const x of [-7, -2, 3]) {
      ctx.beginPath();
      ctx.arc(x, 0, 4.6, -1, 1);
      ctx.stroke();
    }
    ctx.strokeStyle = "#d8433f";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(9, 0, 6.4, 1.9, 4.2);
    ctx.stroke();
    // side fin, eye, mouth
    fin([[6, 1], [-3, 4 + Math.sin(t * 9) * 3], [-2, 9 + Math.sin(t * 9) * 3], [6, 5]], 0, t, "#ff8a5c", 0.95);
    ctx.fillStyle = "#fff6df";
    ctx.beginPath();
    ctx.arc(16, -2.4, 3.1, 0, 7);
    ctx.fill();
    ctx.fillStyle = "#1c1220";
    ctx.beginPath();
    ctx.arc(16.8, -2.4, 1.7, 0, 7);
    ctx.fill();
    ctx.strokeStyle = "#1c1220";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(23, 1.4, 1.6 + fish.gulp * 1.8, 0.4, 2.6);
    ctx.stroke();
    ctx.restore();
  }

  function step(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const t = now / 1000;
    pellets.forEach((p) => {
      p.y = Math.min(164, p.y + dt * 20);
      p.x += Math.sin(t * 3 + p.y * 0.1) * dt * 6;
    });
    const food = pellets[0];
    if (food) goal = inBowl(food);
    else if (t > nextTurn) {
      goal = inBowl({ x: 40 + Math.random() * 120, y: 90 + Math.random() * 55 });
      nextTurn = t + 2.4 + Math.random() * 3;
    }
    // Which way to look: at the food, or along the way. Food right above or below changes nothing, so the fish never flips back and
    // forth over it; it looks one way and backs up until its mouth is there.
    const ahead = goal.x - fish.x;
    if (Math.abs(ahead) > 6) fish.side = Math.sign(ahead);
    const mouth = fish.side * 20;
    const dx = goal.x - (food ? fish.x + mouth : fish.x), dy = goal.y - fish.y, dist = Math.hypot(dx, dy) || 1;
    const push = food ? 95 : 16;
    fish.vx += (dx / dist) * push * dt;
    fish.vy += (dy / dist) * push * 0.7 * dt;
    const drag = Math.exp(-dt * (food ? 2.6 : 1.5));
    fish.vx *= drag;
    fish.vy *= drag;
    fish.x += fish.vx * dt * (food ? 1.6 : 1);
    fish.y += fish.vy * dt + Math.sin(t * 1.6) * dt * 2;
    Object.assign(fish, inBowl(fish));
    fish.face = clamp(fish.face + (fish.side - fish.face) * dt * 7, -1, 1);
    fish.gulp = Math.max(0, fish.gulp - dt * 3);
    if (food && dist < 16) {
      pellets = pellets.slice(1);
      fish.gulp = 1;
      nextTurn = t + 1;
    }
    draw(t);
    frame = requestAnimationFrame(step);
  }

  if (still) draw(0.6);

  return {
    /** Starts, or carries on after a pause. Does nothing under reduced motion. */
    resume() {
      if (still || frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    },
    feed(x: number) {
      if (still) return;
      if (pellets.length < 5) pellets.push({ x: clamp(x, 46, 154), y: 64 });
    },
    pause() {
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}
