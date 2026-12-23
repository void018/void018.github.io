/*
 * The eight 3D figures and the stage they stand on.
 * Everyone shares one body (the round "void" creature in base()); each entry in
 * FIGURES adds that member's gear and a small idle animation.
 * three.js is a trimmed copy of three.js r188 with only the parts used here.
 */
import * as T from './three.js';

const VOID = '#141414', ORANGE = '#fc4700';

const mat = (color, rough = 0.45, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, ...extra });
const metal = (color) => mat(color, 0.3, { metalness: 0.75 });
const glow = (color) => mat(color, 0.6, { emissive: color, emissiveIntensity: 0.55 });

/** Adds a mesh to `parent`. pos, rot and scale are [x, y, z]; scale may be one number. */
function put(parent, geometry, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) {
  const m = new T.Mesh(geometry, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
  parent.add(m);
  return m;
}
function group(parent, pos = [0, 0, 0], rot = [0, 0, 0]) {
  const g = new T.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  parent.add(g);
  return g;
}
const ball = (r, w = 40, h = 28) => new T.SphereGeometry(r, w, h);
const rod = (r, len, seg = 28) => new T.CylinderGeometry(r, r, len, seg);
const box = (x, y, z, r = 0.06) => new T.RoundedBoxGeometry(x, y, z, 4, r);
const tube = (points, r, seg = 60) => new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p))), seg, r, 12);

/** The shared crew member: a round helmet with a dark visor, a round suit, loose gloves and orange boots. */
function base(outfit) {
  const root = new T.Group();
  const body = group(root, [0, 1.32, 0]);
  const shell = mat('#f3f1ee', 0.35);
  const head = group(body, [0, 0.74, 0]);
  head.scale.setScalar(0.9);
  put(head, ball(1, 64, 48), shell, [0, 0, 0], [0, 0, 0], [1.04, 0.98, 0.98]);
  put(head, ball(1, 64, 48), mat(VOID, 0.28), [0, 0.02, 0.36], [0, 0, 0], [0.84, 0.64, 0.7]);
  const torso = put(body, ball(0.68, 48, 36), mat(outfit, 0.6), [0, -0.5, 0], [0, 0, 0], [1, 1, 0.92]);

  const face = group(head);
  const white = new T.MeshBasicMaterial({ color: '#fff' });
  const eyes = [-1, 1].map((side) => {
    const pivot = group(face, [0, 0, 0], [0, side * 0.24, 0]);
    return put(pivot, ball(0.17, 28, 20), white, [0, 0.02, 1.03], [0, 0, 0], [0.8, 1.35, 0.4]);
  });

  const hands = [-1, 1].map((side) => put(body, ball(0.23), shell, [side * 0.98, -0.45, 0.25]));
  const shoe = mat(ORANGE, 0.4);
  const feet = [-1, 1].map((side) => put(root, ball(0.33), shoe, [side * 0.36, 0.18, 0.14], [0, side * 0.2, 0], [0.86, 0.6, 1.2]));
  const shadow = put(root, new T.CircleGeometry(1.25, 48), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.2, depthWrite: false }), [0, 0, 0], [-Math.PI / 2, 0, 0]);
  return { root, shadow, body, head, torso, face, eyes, hands, feet, gear: group(root) };
}

const OUTFITS = {
  'ahmed-elnour': '#35d6e8', 'ahmed-siddig': '#12233f', monzir: '#ffb638', muaaz: '#7c1328',
  abdullah: '#ffc42e', moaiad: '#16264d', omer: '#e3b04b', abdelsamad: '#2b2a29',
};

const FIGURES = {
  // Tiles from Sky Hopper, a controller and headphones.
  'ahmed-elnour'(f) {
    f.ground = 0.42;
    const tiles = group(f.root, [0, -0.42, 0], [0, Math.PI / 4, 0]);
    const slab = box(1.32, 0.42, 1.32, 0.05);
    const colors = ['#ffffff', '#35d6e8', '#4fd06a', '#ffffff'];
    colors.forEach((c, i) => put(tiles, slab, mat(c, 0.6), [i % 2 ? 0.69 : -0.69, 0.2, i < 2 ? -0.69 : 0.69]));

    const pad = group(f.body, [0, -0.5, 0.98], [-0.45, 0, 0]);
    const shell = mat('#23262e', 0.4), dark = mat('#ffffff', 0.5);
    put(pad, box(1.02, 0.5, 0.2, 0.1), shell);
    put(pad, new T.CapsuleGeometry(0.19, 0.3, 8, 20), shell, [-0.47, -0.2, 0], [0, 0, -0.35]);
    put(pad, new T.CapsuleGeometry(0.19, 0.3, 8, 20), shell, [0.47, -0.2, 0], [0, 0, 0.35]);
    put(pad, box(0.26, 0.09, 0.06, 0.02), dark, [-0.33, 0.06, 0.11]);
    put(pad, box(0.09, 0.26, 0.06, 0.02), dark, [-0.33, 0.06, 0.11]);
    [['#35d6e8', -0.1, 0], ['#4fd06a', 0, -0.1], [ORANGE, 0.1, 0], ['#ffc42e', 0, 0.1]].forEach(([c, x, y]) =>
      put(pad, ball(0.055, 16, 12), mat(c, 0.4), [0.33 + x, 0.06 + y, 0.12]));
    f.hands[0].position.set(-0.68, -0.6, 0.9);
    f.hands[1].position.set(0.68, -0.6, 0.9);

    const cans = mat('#23262e', 0.4);
    put(f.head, new T.TorusGeometry(1.07, 0.085, 16, 48, Math.PI), cans, [0, 0.02, -0.05]);
    [-1, 1].forEach((s) => {
      put(f.head, rod(0.34, 0.22), cans, [s * 1.06, 0.06, -0.05], [0, 0, Math.PI / 2]);
      put(f.head, rod(0.25, 0.08), mat('#35d6e8', 0.4), [s * 1.2, 0.06, -0.05], [0, 0, Math.PI / 2]);
    });
    return (t) => {
      const hop = Math.max(0, Math.sin(t * 2.4)) ** 1.5 * 0.16;
      f.lift = hop;
      tiles.position.y = -0.42 - (hop ? 0 : Math.abs(Math.sin(t * 2.4)) * 0.05);
      pad.rotation.z = Math.sin(t * 2.4) * 0.1;
    };
  },

  // Site gear, and the broken phase from the graduation project.
  'ahmed-siddig'(f) {
    const hat = group(f.head, [0, 0.36, -0.06], [-0.13, 0, 0]);
    const shell = mat('#ffd21f', 0.35);
    put(hat, new T.SphereGeometry(1.0, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), shell, [0, 0, 0], [0, 0, 0], [1, 0.86, 1.04]);
    put(hat, rod(1.06, 0.09, 56), shell, [0, 0.02, 0.05], [0, 0, 0], [1, 1, 1.16]);
    [-0.3, 0, 0.3].forEach((x) => put(hat, new T.TorusGeometry(0.97, 0.06, 10, 40, Math.PI * 0.8), shell, [x, -0.05, 0], [0, Math.PI / 2, 0.3], [1, 0.95, 1]));
    put(hat, rod(0.17, 0.08), mat(ORANGE, 0.4), [0, 0.42, 0.95], [1.15, 0, 0]);

    // Vest: two bands of a sphere, open at the front.
    const zone = (from, to, m, r) => put(f.body, new T.SphereGeometry(r, 56, 16, Math.PI * 0.6, Math.PI * 1.8, from, to - from), m, [0, -0.5, 0], [0, 0, 0], [1, 1, 0.94]);
    const fabric = mat(ORANGE, 0.75, { side: T.DoubleSide }), tape = mat('#eef2f5', 0.3, { side: T.DoubleSide });
    zone(0.5, 2.45, fabric, 0.72);
    zone(1.35, 1.52, tape, 0.735);
    zone(1.8, 1.97, tape, 0.735);

    const red = mat('#d3161d', 0.4), copper = metal('#e08a4a');
    const left = group(f.body), right = group(f.body);
    put(left, tube([[-0.75, -1.22, 1.0], [-1.5, -1.2, 0.6], [-1.7, -0.75, 0.5], [-1.3, -0.45, 0.75], [-0.4, -0.45, 1.0]], 0.075), red);
    put(right, tube([[0.75, -1.22, 1.0], [1.5, -1.2, 0.6], [1.7, -0.75, 0.5], [1.3, -0.45, 0.75], [0.4, -0.45, 1.0]], 0.075), red);
    put(left, rod(0.04, 0.2), copper, [-0.32, -0.45, 1.0], [0, 0, Math.PI / 2]);
    put(right, rod(0.04, 0.2), copper, [0.32, -0.45, 1.0], [0, 0, Math.PI / 2]);
    f.hands[0].position.set(-0.86, -0.46, 0.92);
    f.hands[1].position.set(0.86, -0.46, 0.92);
    const spark = group(f.body, [0, -0.45, 1.02]);
    const hot = glow('#ffd21f');
    for (let i = 0; i < 6; i++) put(spark, new T.ConeGeometry(0.05, 0.28, 8), hot, [Math.cos(i * 1.047) * 0.12, Math.sin(i * 1.047) * 0.12, 0], [0, 0, i * 1.047 - Math.PI / 2]);
    return (t) => {
      const k = Math.sin(t * 9) * Math.sin(t * 3.7);
      spark.scale.setScalar(0.75 + Math.abs(k) * 0.6);
      spark.rotation.z = Math.round(t * 7) * 0.7;
      f.hands[0].position.x = -0.86 - Math.abs(k) * 0.03;
      f.hands[1].position.x = 0.86 + Math.abs(k) * 0.03;
    };
  },

  // Carries a solar panel, with the sun above it.
  abdullah(f) {
    const panel = group(f.body, [0, 1.98, 0.0], [0.6, 0, 0.05]);
    put(panel, box(2.75, 0.12, 1.75, 0.04), metal('#e6ebf2'));
    const cell = mat('#2b63d9', 0.18, { metalness: 0.35 });
    const cg = box(0.58, 0.04, 0.49, 0.03);
    for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) put(panel, cg, cell, [(x - 1.5) * 0.64, 0.065, (z - 1) * 0.545]);
    f.hands[0].position.set(-1.12, 1.42, 0.3);
    f.hands[1].position.set(1.12, 1.52, 0.3);
    const sun = group(f.gear, [1.55, 4.15, -0.6]);
    const fire = glow('#ffc42e');
    put(sun, ball(0.4), fire);
    const rays = group(sun);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      put(rays, new T.CapsuleGeometry(0.045, 0.15, 4, 10), fire, [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0], [0, 0, a - Math.PI / 2]);
    }
    return (t) => {
      rays.rotation.z = t * 0.35;
      sun.position.y = 4.15 + Math.sin(t * 1.1) * 0.07;
      panel.rotation.z = 0.05 + Math.sin(t * 1.3) * 0.035;
    };
  },

  // Nightcap and a battery: the plant has to run through the night.
  moaiad(f) {
    const navy = mat('#16264d', 0.7), wool = mat('#a9c6ff', 0.9);
    const cap = group(f.head, [0, 0.5, -0.05], [-0.14, 0, 0.12]);
    put(cap, new T.TorusGeometry(0.88, 0.15, 16, 48), wool, [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    const spine = new T.CatmullRomCurve3([[0, 0, 0], [0, 0.5, 0], [-0.22, 0.92, 0], [-0.72, 1.06, 0.05], [-1.12, 0.72, 0.12]].map((p) => new T.Vector3(...p)));
    for (let i = 0; i <= 60; i++) {
      const k = i / 60, p = spine.getPoint(k);
      put(cap, ball(0.86 * (1 - k) ** 0.85 + 0.1, 30, 20), navy, [p.x, p.y, p.z]);
    }
    const bob = put(cap, ball(0.2), wool, [-1.16, 0.58, 0.13]);

    const cell = group(f.gear, [1.36, 0.02, 0.35], [0, -0.35, 0]);
    put(cell, box(0.92, 1.62, 0.92, 0.16), mat('#c4ccd8', 0.35), [0, 0.82, 0]);
    put(cell, rod(0.2, 0.18), metal('#c9d0da'), [0, 1.7, 0]);
    put(cell, box(0.66, 1.3, 0.1, 0.06), navy, [0, 0.82, 0.45]);
    const bars = [0, 1, 2, 3].map((i) => put(cell, box(0.5, 0.22, 0.06, 0.03), mat('#46d17a', 0.5), [0, 0.35 + i * 0.31, 0.51]));
    f.hands[1].position.set(1.1, 0.43, 0.6);
    f.hands[0].position.set(-0.98, -0.45, 0.35);
    return (t) => {
      const level = 1 + (Math.floor(t * 1.1) % 4);
      bars.forEach((b, i) => { b.visible = i < level; });
      bob.position.y = 0.58 + Math.sin(t * 1.8) * 0.05;
    };
  },

  // 3D glasses, and a cube with the move handles every 3D program has.
  abdelsamad(f) {
    const frame = mat('#ffffff', 0.45);
    const specs = group(f.head, [0, 0.05, 1.1], [-0.05, 0, 0]);
    [-1, 1].forEach((s) => {
      const lens = s < 0 ? '#e5202b' : '#12b5d8';
      put(specs, box(0.7, 0.56, 0.09, 0.05), frame, [s * 0.37, 0, -0.03], [0, s * 0.28, 0]);
      put(specs, box(0.52, 0.38, 0.06, 0.03), mat(lens, 0.12), [s * 0.375, 0, 0.03], [0, s * 0.28, 0]);
      put(specs, box(0.07, 0.12, 0.95, 0.03), frame, [s * 0.86, 0.04, -0.62], [0, s * 0.32, 0]);
    });
    f.eyes.forEach((e) => { e.visible = false; }); // behind the lenses
    const giz = group(f.gear, [1.5, 1.55, 0.6], [0.32, 0.42, 0]);
    const cube = group(giz);
    put(cube, box(0.72, 0.72, 0.72, 0.03), mat('#a9a9a6', 0.55));
    const edge = glow('#ff7b1c'), r = 0.028, h = 0.365;
    [-h, h].forEach((a) => [-h, h].forEach((b) => {
      put(cube, rod(r, 0.75, 8), edge, [a, 0, b]);
      put(cube, rod(r, 0.75, 8), edge, [0, a, b], [0, 0, Math.PI / 2]);
      put(cube, rod(r, 0.75, 8), edge, [a, b, 0], [Math.PI / 2, 0, 0]);
    }));
    [['#e5202b', [0, 0, -Math.PI / 2]], ['#3aa745', [0, 0, 0]], ['#2a6cf0', [Math.PI / 2, 0, 0]]].forEach(([c, rot]) => {
      const a = group(cube, [0, 0, 0], rot), m = mat(c, 0.45);
      put(a, rod(0.035, 0.62, 12), m, [0, 0.65, 0]);
      put(a, new T.ConeGeometry(0.11, 0.26, 20), m, [0, 1.04, 0]);
    });
    f.hands[1].position.set(1.12, -0.58, 0.55);
    f.hands[0].position.set(-0.98, -0.45, 0.38);
    return (t) => {
      giz.position.y = 1.6 + Math.sin(t * 1.5) * 0.08;
      cube.rotation.y = Math.sin(t * 0.6) * 0.7;
    };
  },

  // Draws in the air with a finger, next to a small robot bird.
  monzir(f) {
    // The word VOID, one tube per letter, revealed as the finger moves.
    const arc = (cx, cy, rx, ry, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
      const q = a + ((b - a) * i) / n;
      return [cx + Math.cos(q) * rx, cy + Math.sin(q) * ry, 0];
    });
    const strokes = [
      [[-1.55, 0.4, 0], [-1.37, 0, 0], [-1.24, -0.36, 0], [-1.09, 0, 0], [-0.92, 0.42, 0]],
      arc(-0.28, 0.02, 0.38, 0.4, Math.PI / 2, Math.PI * 2.5),
      [[0.42, 0.42, 0], [0.4, 0.1, 0], [0.42, -0.38, 0]],
      [[0.8, -0.36, 0], [0.8, 0, 0], [0.79, 0.38, 0], ...arc(0.86, 0.02, 0.58, 0.39, Math.PI / 2, -Math.PI / 2, 14), [0.76, -0.37, 0]],
    ];
    const ink = glow('#0a8a57');
    const word = group(f.gear, [0.02, 3.5, 0.45]);
    const letters = strokes.map((pts) => {
      const geometry = tube(pts, 0.075, 90);
      put(word, geometry, ink);
      return { geometry, path: geometry.parameters.path, count: geometry.index.count };
    });
    const finger = put(f.body, new T.CapsuleGeometry(0.085, 0.24, 6, 14), mat('#f3f1ee', 0.35), [0, 0, 0], [0, 0, 0.25]);
    f.hands[1].position.set(0.98, -0.45, 0.4);

    const bird = group(f.gear, [1.62, 2.2, 0.35], [0, -0.45, 0]);
    const blue = mat('#4d8fe8', 0.4), amber = mat('#ffb638', 0.4);
    put(bird, box(0.66, 0.54, 0.54, 0.14), blue);
    put(bird, new T.ConeGeometry(0.13, 0.32, 4), amber, [0, -0.04, 0.4], [Math.PI / 2, Math.PI / 4, 0]);
    [-1, 1].forEach((s) => {
      put(bird, ball(0.1, 20, 14), new T.MeshBasicMaterial({ color: '#fff' }), [s * 0.17, 0.09, 0.25], [0, 0, 0], [1, 1, 0.5]);
      put(bird, ball(0.045, 14, 10), mat(VOID), [s * 0.17, 0.09, 0.3]);
    });
    put(bird, rod(0.02, 0.24, 8), metal('#c9d0da'), [0, 0.36, 0]);
    put(bird, ball(0.06, 14, 10), glow(ORANGE), [0, 0.5, 0]);
    const wings = [-1, 1].map((s) => {
      const w = group(bird, [s * 0.32, 0.04, -0.02]);
      put(w, box(0.42, 0.07, 0.34, 0.03), amber, [s * 0.2, 0, 0]);
      return w;
    });
    return (t) => {
      const k = Math.min(3.999, ((t * 0.9 + 2.4) % 7));
      const at = Math.floor(k), part = at === 3 && k > 3.99 ? 1 : k - at;
      letters.forEach(({ geometry, count }, i) => {
        geometry.setDrawRange(0, i < at ? count : i === at ? Math.floor((count * part) / 72) * 72 : 0);
      });
      const p = letters[at].path.getPointAt(part);
      const x = p.x + 0.02, y = p.y + 3.5 - 1.32, z = p.z + 0.55;
      finger.position.set(x + 0.05, y - 0.2, z);
      f.hands[0].position.set(x + 0.1, y - 0.46, z);
      wings.forEach((w, i) => { w.rotation.z = Math.sin(t * 13) * 0.6 * (i ? 1 : -1); });
      bird.position.y = 2.2 + Math.sin(t * 2.6) * 0.1;
    };
  },

  // Looks closely, and keeps a checklist.
  muaaz(f) {
    const wine = mat('#7c1328', 0.4), frame = metal('#e9b949');
    const glass = group(f.head, [0.36, 0.14, 1.2], [-0.06, 0.12, 0]);
    put(glass, new T.TorusGeometry(0.52, 0.075, 18, 56), frame);
    put(glass, new T.CircleGeometry(0.5, 48), mat('#bfe6ff', 0.05, { transparent: true, opacity: 0.2 }));
    put(glass, new T.CapsuleGeometry(0.095, 0.55, 8, 18), wine, [0.6, -0.74, 0], [0, 0, 0.68]);
    f.hands[1].position.set(0.94, 0.06, 1.08);
    f.eyes[1].scale.set(1.5, 2, 0.5);

    const board = group(f.body, [-1.12, -0.5, 0.72], [-0.12, 0.38, 0.1]);
    put(board, box(0.92, 1.2, 0.08, 0.06), wine);
    put(board, box(0.76, 0.98, 0.03, 0.01), mat('#ffffff', 0.8), [0, -0.04, 0.05]);
    put(board, box(0.36, 0.14, 0.1, 0.04), frame, [0, 0.56, 0.05]);
    const marks = [0.26, -0.04, -0.34].map((y, i) => {
      put(board, box(0.32, 0.055, 0.02, 0.01), mat('#c9b3b6', 0.8), [0.14, y, 0.075]);
      const m = group(board, [-0.22, y, 0.085]);
      const c = mat(i < 2 ? '#1f9d57' : '#d3161d', 0.6);
      if (i < 2) {
        put(m, box(0.05, 0.12, 0.03, 0.01), c, [-0.05, -0.02, 0], [0, 0, 0.75]);
        put(m, box(0.05, 0.22, 0.03, 0.01), c, [0.045, 0.015, 0], [0, 0, -0.6]);
      } else {
        put(m, box(0.05, 0.2, 0.03, 0.01), c, [0, 0, 0], [0, 0, 0.78]);
        put(m, box(0.05, 0.2, 0.03, 0.01), c, [0, 0, 0], [0, 0, -0.78]);
      }
      return m;
    });
    f.hands[0].position.set(-1.62, -0.8, 0.85);
    return (t) => {
      const x = Math.sin(t * 0.9) * 0.05;
      glass.position.x = 0.36 + x;
      f.hands[1].position.x = 0.94 + x;
      marks[2].rotation.z = Math.sin(t * 5) * 0.12;
    };
  },

  // Riding the self-balancing robot.
  omer(f) {
    const gold = metal('#f0bf55'), tyre = mat('#241030', 0.8);
    const rig = group(f.root, [0, -0.5, 0]);
    const wheels = [-1, 1].map((s) => {
      const w = group(rig, [s * 1.12, 0.08, 0.1]);
      put(w, new T.TorusGeometry(0.46, 0.15, 18, 44), tyre, [0, 0, 0], [0, Math.PI / 2, 0]);
      put(w, rod(0.34, 0.16, 6), gold, [0, 0, 0], [0, 0, Math.PI / 2]);
      put(w, rod(0.13, 0.24), mat('#ffffff', 0.4), [0, 0, 0], [0, 0, Math.PI / 2]);
      return w;
    });
    put(rig, rod(0.07, 2.2), metal('#c9d0da'), [0, 0.08, 0.1], [0, 0, Math.PI / 2]);
    const deck = group(rig, [0, 0.42, 0.1]);
    put(deck, box(1.86, 0.14, 1.15, 0.05), mat('#1f9d6b', 0.5));
    put(deck, box(0.62, 0.36, 0.5, 0.05), mat('#ffffff', 0.4), [0, -0.2, 0.36]);
    put(deck, box(0.4, 0.08, 0.02, 0.01), glow('#46d17a'), [0, -0.2, 0.62]);
    for (let i = 0; i < 9; i++) put(deck, box(0.1, 0.05, 0.16, 0.01), gold, [(i - 4) * 0.19, 0.06, 0.52]);

    const visor = group(f.head, [0, 0.52, 0], [0.12, 0, 0]);
    put(visor, new T.TorusGeometry(0.9, 0.085, 14, 56), mat('#f0bf55', 0.5), [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1]);
    [-1, 1].forEach((s) => {
      put(visor, rod(0.27, 0.2), mat('#ffffff', 0.35), [s * 0.31, 0.1, 0.86], [Math.PI / 2 - 0.3, 0, -s * 0.3]);
      put(visor, rod(0.2, 0.05), mat('#a06bdc', 0.1), [s * 0.335, 0.13, 0.955], [Math.PI / 2 - 0.3, 0, -s * 0.3]);
    });
    f.ground = 1.03;
    return (t) => {
      const lean = Math.sin(t * 1.5) * 0.09;
      f.root.rotation.z = lean;
      wheels.forEach((w) => { w.rotation.x = Math.sin(t * 1.1) * 1.4; });
      f.hands[0].position.set(-1.15, -0.3 + lean * 3.5, 0.15);
      f.hands[1].position.set(1.15, -0.3 - lean * 3.5, 0.15);
    };
  },
};

export const ids = Object.keys(FIGURES);

export function createStage(canvas, { still = false } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: still });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NoToneMapping;
  const scene = new T.Scene();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.42;
  const camera = new T.PerspectiveCamera(25, 1, 0.1, 60);
  camera.position.set(0, 3.1, 12.7);
  camera.lookAt(0, 2.2, 0);
  const lamp = (color, power, x, y, z) => {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  };
  lamp('#ffffff', 1.75, 3, 6, 6);
  lamp('#ffffff', 2.4, -5, 4, -5);
  lamp('#ffffff', 1.8, 5, 2, -5);

  const turntable = new T.Group();
  scene.add(turntable);
  const built = {};
  let current = null, enteredAt = -9, cheerAt = -9;
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let spin = 0, spinSpeed = 0, held = false;

  function build(id) {
    if (!built[id]) {
      const f = base(OUTFITS[id]);
      f.lift = 0;
      f.ground = 0; // how high the boots are above the floor
      f.idle = FIGURES[id](f);
      f.root.visible = false;
      turntable.add(f.root);
      built[id] = f;
    }
    return built[id];
  }

  return {
    camera,
    show(id, now = 0) {
      if (current) current.root.visible = false;
      current = build(id);
      current.root.visible = true;
      enteredAt = now;
      spin = 0;
      spinSpeed = 0;
    },
    cheer(now) { cheerAt = now; },
    lookAt(x, y) { look.tx = x; look.ty = y; },
    grab(on) { held = on; },
    drag(dx) { spin += dx; spinSpeed = dx; },
    resize(size, ratio) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(size, size, false);
    },
    frame(t) {
      const f = current;
      if (!f) return;
      f.idle(t);
      look.x += (look.tx - look.x) * 0.12;
      look.y += (look.ty - look.y) * 0.12;
      f.face.rotation.set(look.y * 0.12, look.x * 0.2, 0);

      const blink = (t + 1.3) % 3.8;
      const open = blink < 0.13 ? 0.12 : 1;
      f.eyes.forEach((e) => {
        e.userData.y ??= e.scale.y;
        e.scale.y = e.userData.y * open;
      });

      if (!held) {
        spin += spinSpeed;
        spinSpeed *= 0.93;
        if (Math.abs(spinSpeed) < 0.002) spin += (Math.round(spin / (2 * Math.PI)) * 2 * Math.PI - spin) * 0.06;
      }

      // Drop in, squash, settle.
      const a = still ? 9 : t - enteredAt;
      const drop = a < 0.24 ? (1 - a / 0.24) ** 2 * 1.5 : 0;
      const squash = a > 0.24 && a < 0.9 ? Math.sin((a - 0.24) * 14) * Math.exp(-(a - 0.24) * 6) * 0.2 : 0;
      const c = t - cheerAt;
      const jump = c >= 0 && c < 0.6 ? Math.sin((c / 0.6) * Math.PI) * 0.75 : 0;
      const twirl = c >= 0 && c < 0.6 ? (1 - Math.cos((c / 0.6) * Math.PI)) * Math.PI : 0;
      const breathe = Math.sin(t * 2.2) * 0.012;
      const up = drop + jump;
      f.root.position.y = f.ground + up + f.lift * 0.6;
      f.shadow.position.y = 0.01 - f.ground - up;
      f.shadow.scale.setScalar((f.ground ? 1.3 : 1) * (1 - up * 0.25));
      f.root.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6);
      f.body.scale.set(1 - breathe, 1 + breathe, 1 - breathe);
      turntable.rotation.y = spin + twirl;
      renderer.render(scene, camera);
    },
  };
}
