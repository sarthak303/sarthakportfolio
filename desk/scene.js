// The 3D desk: builds the objects, lights and camera, and reports which object was picked.
import * as T from '../vendor/three.min.js';

const SCREEN = { width: 1.6, height: 1, y: 1.02, z: -0.2, pixels: 1120 };
const FOV = 35;
const HALF_TAN = Math.tan((FOV * Math.PI) / 360);

const paint = (color, extra) => new T.MeshStandardMaterial({ color, roughness: 0.75, ...extra });

function add(parent, geometry, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const mesh = new T.Mesh(geometry, typeof material === 'string' ? paint(material) : material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const box = (w, h, d, r = 0.02) => new T.RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const tube = (top, bottom, h, sides = 32) => new T.CylinderGeometry(top, bottom, h, sides);

function canvasTexture(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return { ctx: canvas.getContext('2d'), texture };
}

/* ---------- Objects ---------- */

function buildRoom(scene) {
  const wall = paint('#75688c');
  add(scene, new T.PlaneGeometry(40, 20), wall, [0, 8.4, -1]);
  add(scene, new T.PlaneGeometry(40, 30), paint('#5c4f70'), [0, -1.6, 13.9], [-Math.PI / 2, 0, 0]);
  add(scene, box(40, 0.16, 0.05), '#8d7fa6', [0, -1.52, -0.97]);

  add(scene, box(4.5, 0.1, 1.75, 0.03), '#e8a36c', [0, -0.05, 0]);
  for (const x of [-2.05, 2.05]) for (const z of [-0.7, 0.7]) add(scene, tube(0.05, 0.035, 1.5), '#2a1f3b', [x, -0.85, z]);
  add(scene, box(1.1, 0.5, 1.3), '#c9834f', [1.45, -0.36, 0]);
  add(scene, box(0.98, 0.38, 0.03), '#e8a36c', [1.45, -0.36, 0.655]);
  add(scene, new T.SphereGeometry(0.035), '#ffc22e', [1.45, -0.36, 0.69]);
  add(scene, box(1.9, 0.008, 0.72, 0.004), '#43325c', [0.12, 0.004, 0.42]);
}

function roundedRect(target, w, h, r) {
  const [x, y] = [-w / 2, -h / 2];
  target.moveTo(x + r, y);
  target.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  target.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  target.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  target.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return target;
}

function buildMonitor() {
  const group = new T.Group();
  const { width, height, y, z } = SCREEN;
  const shell = paint('#f3e9da', { roughness: 0.6 });
  const frame = roundedRect(new T.Shape(), width + 0.16, height + 0.16, 0.07);
  frame.holes.push(roundedRect(new T.Path(), width - 0.004, height - 0.004, 0.02));
  const bezel = new T.ExtrudeGeometry(frame, { depth: 0.06, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 10 });
  add(group, bezel, shell, [0, y, z - 0.03]);
  add(group, box(width + 0.12, height + 0.12, 0.1, 0.05), shell, [0, y, z - 0.1]);
  add(group, box(width * 0.7, height * 0.7, 0.3, 0.1), shell, [0, y, z - 0.25]);
  add(group, box(1.0, 0.14, 0.12, 0.04), shell, [0, y - height / 2 - 0.1, z - 0.02]);
  add(group, box(0.26, 0.4, 0.1), '#d8cbb8', [0, 0.28, z - 0.14]);
  add(group, box(0.85, 0.05, 0.46, 0.025), shell, [0, 0.03, z - 0.06]);
  add(group, new T.SphereGeometry(0.014), new T.MeshBasicMaterial({ color: '#7dffb0' }), [0.42, y - height / 2 - 0.12, z + 0.045]);

  // A see-through hole in the canvas; the real HTML screen sits behind it.
  const hole = new T.Mesh(
    new T.PlaneGeometry(width, height),
    new T.MeshBasicMaterial({ color: 0, opacity: 0, blending: T.NoBlending }),
  );
  hole.position.set(0, y, z);
  group.add(hole);
  return group;
}

// Each key is [KeyboardEvent.code, width]; widths default to one unit.
const KEY_ROWS = [
  ['Backquote', ...Array.from('1234567890', (n) => `Digit${n}`), 'Minus', 'Equal', ['Backspace', 2]],
  [['Tab', 1.5], ...Array.from('QWERTYUIOP', (c) => `Key${c}`), 'BracketLeft', 'BracketRight', ['Backslash', 1.5]],
  [['CapsLock', 1.75], ...Array.from('ASDFGHJKL', (c) => `Key${c}`), 'Semicolon', 'Quote', ['Enter', 2.25]],
  [['ShiftLeft', 2.25], ...Array.from('ZXCVBNM', (c) => `Key${c}`), 'Comma', 'Period', 'Slash', ['ShiftRight', 2.75]],
  [['ControlLeft', 1.25], ['AltLeft', 1.25], ['MetaLeft', 1.25], ['Space', 6.25], ['MetaRight', 1.25], ['AltRight', 1.25], ['ContextMenu', 1.25], ['ControlRight', 1.25]],
];

function buildKeyboard() {
  const group = new T.Group();
  const keys = new Map();
  const unit = 0.072;
  const accents = { Enter: '#ef4b3a', Backspace: '#ffb3c7', Space: '#ffc22e', Tab: '#a9e0c8' };
  add(group, box(unit * 15 + 0.08, 0.05, unit * 5 + 0.08, 0.02), '#2447d8', [0, 0.03, 0]);
  KEY_ROWS.forEach((row, r) => {
    let left = -7.5;
    for (const key of row) {
      const [code, width] = Array.isArray(key) ? key : [key, 1];
      const mesh = add(group, box(unit * width - 0.01, 0.04, unit - 0.01, 0.01), accents[code] ?? '#f3e9da',
        [(left + width / 2) * unit, 0.072, (r - 2) * unit]);
      mesh.userData.press = 0;
      keys.set(code, mesh);
      left += width;
    }
  });
  group.position.set(0, 0.01, 0.45);
  group.rotation.x = 0.05;
  return { group, keys };
}

function buildMouse() {
  const group = new T.Group();
  const shell = add(group, new T.SphereGeometry(0.1, 32, 20), '#f3e9da', [0, 0.02, 0]);
  shell.scale.set(0.72, 0.42, 1.1);
  add(group, tube(0.014, 0.014, 0.02), '#ef4b3a', [0, 0.057, -0.045], [0, 0, Math.PI / 2]);
  group.position.set(0.82, 0.01, 0.46);
  return group;
}

function buildLamp() {
  const group = new T.Group();
  const yellow = paint('#ffc22e', { roughness: 0.45, side: T.DoubleSide });
  const dark = paint('#2a1f3b');
  const rod = (from, to) => {
    const [a, b] = [new T.Vector3(...from), new T.Vector3(...to)];
    const mesh = add(group, tube(0.018, 0.018, a.distanceTo(b), 12), dark);
    mesh.position.copy(a).lerp(b, 0.5);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
  };
  add(group, tube(0.19, 0.21, 0.05), yellow, [0, 0.025, 0]);
  rod([0, 0.04, 0], [-0.22, 0.55, 0]);
  rod([-0.22, 0.55, 0], [0.14, 0.98, 0.08]);
  add(group, new T.SphereGeometry(0.04), yellow, [-0.22, 0.55, 0]);
  const head = new T.Group();
  head.position.set(0.16, 0.97, 0.09);
  head.rotation.set(-0.35, 0, 0.45);
  const profile = [[0.05, 0.1], [0.075, 0.08], [0.1, 0], [0.2, -0.17]].map(([x, y]) => new T.Vector2(x, y));
  add(head, new T.LatheGeometry(profile, 40), yellow);
  add(head, tube(0.05, 0.05, 0.03), yellow, [0, 0.1, 0]);
  const bulb = add(head, new T.SphereGeometry(0.065), new T.MeshBasicMaterial({ color: '#fff0c4' }), [0, -0.08, 0]);
  bulb.castShadow = false;
  group.add(head);
  group.position.set(-1.78, 0, -0.42);
  return { group, bulb };
}

function buildBooks() {
  const group = new T.Group();
  const books = [['#2447d8', 0.62, 0.11, 0.05], ['#ef4b3a', 0.56, 0.08, -0.1], ['#a9e0c8', 0.52, 0.12, 0.14], ['#ffb3c7', 0.46, 0.07, -0.04]];
  let y = 0;
  for (const [color, width, height, turn] of books) {
    const book = new T.Group();
    add(book, box(width - 0.03, height - 0.02, 0.36, 0.004), '#fff8ec', [0.01, height / 2, 0]);
    add(book, box(width, 0.012, 0.4, 0.004), color, [0, 0.006, 0]);
    add(book, box(width, 0.012, 0.4, 0.004), color, [0, height - 0.006, 0]);
    add(book, box(width, height, 0.014, 0.004), color, [0, height / 2, 0.195]);
    book.position.y = y;
    book.rotation.y = turn;
    group.add(book);
    y += height;
  }
  group.position.set(1.3, 0, -0.42);
  return group;
}

function buildPlant() {
  const group = new T.Group();
  const pot = [[0, 0], [0.12, 0], [0.16, 0.22], [0.175, 0.22], [0.175, 0.26], [0.14, 0.26], [0.13, 0.2], [0, 0.2]].map(([x, y]) => new T.Vector2(x, y));
  add(group, new T.LatheGeometry(pot, 40), paint('#ef4b3a', { side: T.DoubleSide }));
  const leaves = new T.Group();
  leaves.position.y = 0.2;
  const shape = new T.Shape();
  shape.moveTo(0, 0).quadraticCurveTo(0.1, 0.14, 0, 0.34).quadraticCurveTo(-0.1, 0.14, 0, 0);
  const blade = new T.ExtrudeGeometry(shape, { depth: 0.008, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 });
  const greens = ['#1f9c75', '#12775c', '#4fc49a'];
  for (let i = 0; i < 11; i++) {
    const stem = new T.Group();
    const lean = 0.2 + (i % 4) * 0.2;
    const height = 0.28 - lean * 0.16;
    add(stem, tube(0.007, 0.009, height, 8), '#12775c', [0, height / 2, 0]);
    add(stem, blade, greens[i % 3], [0, height - 0.02, 0], [0.3, 0, 0]);
    stem.rotation.set(lean, i * 2.4, 0, 'YXZ');
    leaves.add(stem);
  }
  group.add(leaves);
  group.position.set(1.95, 0, -0.38);
  return { group, leaves };
}

function buildConsole() {
  const group = new T.Group();
  add(group, box(0.52, 0.06, 0.27, 0.03), '#7a4fd0', [0, 0.03, 0]);
  const { ctx, texture } = canvasTexture(256, 192);
  ctx.fillStyle = '#0f2b22';
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = '#7dffb0';
  // A pixel shield, drawn on an 8 by 8 grid.
  ['11111111', '1......1', '1.1..1.1', '1......1', '1.1111.1', '.1....1.', '..1..1..', '...11...'].forEach((row, y) =>
    [...row].forEach((cell, x) => cell === '1' && ctx.fillRect(48 + x * 20, 16 + y * 20, 18, 18)));
  const screen = new T.MeshBasicMaterial({ map: texture });
  add(group, new T.PlaneGeometry(0.24, 0.18), screen, [0, 0.062, 0], [-Math.PI / 2, 0, 0]);
  add(group, box(0.09, 0.02, 0.028, 0.006), '#1d1a26', [-0.19, 0.065, 0]);
  add(group, box(0.028, 0.02, 0.09, 0.006), '#1d1a26', [-0.19, 0.065, 0]);
  add(group, tube(0.021, 0.021, 0.02), '#ef4b3a', [0.215, 0.065, -0.03]);
  add(group, tube(0.021, 0.021, 0.02), '#ffc22e', [0.17, 0.065, 0.03]);
  group.position.set(1.5, 0, 0.4);
  group.rotation.y = -0.3;
  return group;
}

function buildGavel() {
  const group = new T.Group();
  const wood = paint('#a4512e', { roughness: 0.5 });
  const brass = paint('#ffc22e', { roughness: 0.35 });
  add(group, tube(0.15, 0.17, 0.05), wood, [0, 0.025, 0]);
  const hammer = new T.Group();
  hammer.position.set(0, 0.13, 0);
  add(hammer, tube(0.075, 0.075, 0.24), wood, [0, 0, 0], [Math.PI / 2, 0, 0]);
  for (const z of [-0.08, 0.08]) add(hammer, tube(0.08, 0.08, 0.025), brass, [0, 0, z], [Math.PI / 2, 0, 0]);
  add(hammer, tube(0.018, 0.026, 0.42), wood, [0.27, 0, 0], [0, 0, -Math.PI / 2]);
  group.add(hammer);
  group.position.set(-1.62, 0, 0.42);
  group.rotation.y = -0.5;
  return { group, hammer };
}

function buildEnvelope() {
  const group = new T.Group();
  add(group, box(0.42, 0.014, 0.28, 0.005), '#fff8ec', [0, 0.008, 0]);
  const flap = new T.Shape();
  flap.moveTo(-0.2, 0).lineTo(0, -0.16).lineTo(0.2, 0);
  add(group, new T.ExtrudeGeometry(flap, { depth: 0.004, bevelEnabled: false }), '#ffe0e8', [0, 0.016, -0.135], [-Math.PI / 2, 0, 0]);
  add(group, tube(0.032, 0.032, 0.01), '#ef4b3a', [0, 0.024, 0.01]);
  group.position.set(-0.98, 0, 0.56);
  group.rotation.y = 0.28;
  return group;
}

function buildMug() {
  const group = new T.Group();
  const glaze = paint('#ffb3c7', { roughness: 0.4, side: T.DoubleSide });
  const profile = [[0, 0], [0.09, 0], [0.1, 0.02], [0.1, 0.23], [0.088, 0.23], [0.088, 0.03]].map(([x, y]) => new T.Vector2(x, y));
  add(group, new T.LatheGeometry(profile, 40), glaze);
  add(group, new T.TorusGeometry(0.06, 0.016, 12, 28, Math.PI), glaze, [-0.095, 0.12, 0], [0, 0, Math.PI / 2]);
  const coffee = add(group, new T.CircleGeometry(0.088, 32), '#4a2a1c', [0, 0.2, 0], [-Math.PI / 2, 0, 0]);
  const { ctx, texture } = canvasTexture(64, 64);
  const soft = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  soft.addColorStop(0, '#ffffffff');
  soft.addColorStop(1, '#ffffff00');
  ctx.fillStyle = soft;
  ctx.fillRect(0, 0, 64, 64);
  const steam = Array.from({ length: 7 }, () => {
    const puff = add(group, new T.PlaneGeometry(0.16, 0.16), new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }));
    puff.castShadow = puff.receiveShadow = false;
    return puff;
  });
  group.position.set(-1.18, 0, -0.05);
  return { group, coffee, steam };
}

function buildPicture() {
  const group = new T.Group();
  const { ctx, texture } = canvasTexture(768, 768);
  add(group, box(1.02, 1.02, 0.06, 0.015), '#f3e9da');
  const art = add(group, new T.PlaneGeometry(0.9, 0.9), paint('#ffffff', { map: texture }), [0, 0, 0.032]);
  art.castShadow = false;
  group.position.set(-1.85, 1.8, -0.96);

  const draw = (svgs) => svgs.forEach((svg, i) => {
    const copy = svg.cloneNode(true);
    copy.setAttribute('width', 256);
    copy.setAttribute('height', 256);
    const image = new Image();
    image.onload = () => {
      ctx.drawImage(image, (i % 3) * 256, Math.floor(i / 3) * 256, 256, 256);
      texture.needsUpdate = true;
    };
    image.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  });
  return { group, draw };
}

function buildWindow() {
  const group = new T.Group();
  const { ctx, texture } = canvasTexture(640, 720);
  const view = new T.MeshBasicMaterial({ map: texture });
  add(group, new T.PlaneGeometry(1.36, 1.54), view, [0, 0, 0.01]).receiveShadow = false;
  const trim = paint('#f3e9da');
  for (const x of [-0.7, 0.7]) add(group, box(0.08, 1.66, 0.1), trim, [x, 0, 0.03]);
  for (const y of [-0.79, 0.79]) add(group, box(1.48, 0.08, 0.1), trim, [0, y, 0.03]);
  add(group, box(0.04, 1.54, 0.05), trim, [0, 0, 0.03]);
  add(group, box(1.36, 0.04, 0.05), trim, [0, 0.1, 0.03]);
  add(group, box(1.62, 0.05, 0.2), trim, [0, -0.85, 0.08]);
  group.position.set(1.72, 1.85, -0.99);

  // A New York style skyline. Heights are fixed so day and night line up.
  const towers = [[0, 90, 250], [70, 70, 340], [150, 90, 290], [250, 80, 470], [340, 70, 310], [400, 100, 390], [510, 60, 270], [560, 90, 350]];
  const draw = (day) => {
    const sky = ctx.createLinearGradient(0, 0, 0, 720);
    for (const [stop, color] of day ? [[0, '#5b9dff'], [1, '#ffe3d1']] : [[0, '#120d2e'], [1, '#5a3a86']]) sky.addColorStop(stop, color);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 640, 720);
    ctx.fillStyle = day ? '#ffe27a' : '#fff5d9';
    ctx.beginPath();
    ctx.arc(120, 130, day ? 52 : 38, 0, 7);
    ctx.fill();
    towers.forEach(([x, w, h], t) => {
      ctx.fillStyle = day ? ['#7f8fd0', '#97a5dc'][t % 2] : ['#1f1838', '#2a2049'][t % 2];
      ctx.fillRect(x, 720 - h, w, h);
      if (t === 3) {
        ctx.fillRect(x + 20, 720 - h - 40, w - 40, 40);
        ctx.fillRect(x + w / 2 - 3, 720 - h - 110, 6, 80);
      }
      for (let wy = 735 - h; wy < 710; wy += 24) for (let wx = x + 10; wx < x + w - 10; wx += 18) {
        const lit = (wx * 7 + wy * 13 + t * 5) % 11 < 5;
        ctx.fillStyle = day ? '#c9d4f5' : lit ? '#ffd76e' : '#352a57';
        ctx.fillRect(wx, wy, 8, 12);
      }
    });
    texture.needsUpdate = true;
  };
  return { group, draw };
}

/* ---------- Scene ---------- */

/**
 * @param {object} options
 * @param {HTMLElement} options.stage   Element that receives the canvas.
 * @param {HTMLElement} options.screen  HTML shown on the monitor.
 * @param {boolean} options.still       Skip camera easing and idle motion.
 * @param {(id: string) => void} options.onPick
 * @param {(label: string|null, x: number, y: number) => void} options.onHover
 */
export function createScene({ stage, screen, still, onPick, onHover }) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const canvas = renderer.domElement;
  canvas.className = 'scene';
  const html = new T.CSS3DRenderer();
  html.domElement.className = 'screen-layer';
  stage.append(html.domElement, canvas);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(FOV, 1, 0.1, 60);

  buildRoom(scene);
  const monitor = buildMonitor();
  const { group: keyboard, keys } = buildKeyboard();
  const mouse = buildMouse();
  const lamp = buildLamp();
  const plant = buildPlant();
  const gavel = buildGavel();
  const mug = buildMug();
  const picture = buildPicture();
  const view = buildWindow();

  const objects = [
    [monitor, 'computer', 'Use the computer'],
    [keyboard, 'terminal', 'Open the terminal'],
    [mouse, 'computer', 'Use the computer'],
    [lamp.group, 'lamp', 'Switch the lamp'],
    [buildBooks(), 'research', 'Research'],
    [plant.group, 'farmwise', 'FarmWise'],
    [buildConsole(), 'cybersentinel', 'CyberSentinel'],
    [gavel.group, 'legal', 'Legal learning platform'],
    [buildEnvelope(), 'contact', 'Email me'],
    [mug.group, 'mug', 'Drink the coffee'],
    [picture.group, 'faces', 'EmpathyAI faces'],
    [view.group, 'time', 'Change the time of day'],
  ].map(([group, id, label]) => {
    group.userData = { id, label, hop: 0, rest: group.position.y };
    scene.add(group);
    return group;
  });

  const surface = new T.CSS3DObject(screen);
  surface.scale.setScalar(SCREEN.width / SCREEN.pixels);
  surface.position.set(0, SCREEN.y, SCREEN.z);
  scene.add(surface);

  const sky = new T.HemisphereLight('#e2daf5', '#4a3d58', 1);
  const sun = new T.DirectionalLight('#ffe6cf', 1);
  sun.position.set(3.5, 5, 5);
  sun.shadow.radius = 5;
  const spot = new T.SpotLight('#ffcf87', 12, 7, 0.95, 0.7, 1.6);
  spot.position.set(-1.6, 0.95, -0.3);
  spot.target.position.set(-0.85, -0.1, 0.35);
  for (const light of [sun, spot]) {
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.02;
  }
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, far: 16 });
  const glow = new T.PointLight('#6f8dff', 1, 4, 1.6);
  glow.position.set(0, 0.9, 0.35);
  const lampGlow = new T.PointLight('#ffbe6b', 1, 3.5, 1.8);
  lampGlow.position.set(-1.5, 0.9, -0.1);
  scene.add(sky, sun, spot, spot.target, glow, lampGlow);

  /* State */
  let day = false;
  let lampOn = true;
  let mode = 'desk';
  let paused = false;
  let coffee = 1;
  let hovered = null;
  const orbit = { turn: 0.36, tilt: 0.2, zoom: 1 };
  const eye = new T.Vector3(4, 3.4, 9);
  const look = new T.Vector3(0, 0.6, 0);
  const wantEye = new T.Vector3();
  const wantLook = new T.Vector3();

  const level = { sky: 0, sun: 0, lamp: 0, glow: 0 };
  const targets = () => ({ sky: day ? 2.1 : 0.85, sun: day ? 2.4 : 0.55, lamp: lampOn ? 1 : 0, glow: day ? 0.4 : 1.5 });
  Object.assign(level, targets());

  function placeCamera(time) {
    if (mode === 'screen') {
      const height = Math.max(SCREEN.height / 0.82, SCREEN.width / 0.92 / camera.aspect);
      wantLook.set(0, SCREEN.y, SCREEN.z);
      wantEye.set(0, SCREEN.y, SCREEN.z + height / 2 / HALF_TAN);
      return;
    }
    const portrait = camera.aspect < 0.9;
    const distance = Math.max(6.4, (portrait ? 3.4 : 5) / (2 * HALF_TAN * camera.aspect)) * orbit.zoom;
    const turn = orbit.turn + (still ? 0 : Math.sin(time * 0.25) * 0.04);
    wantLook.set(0, 0.85, -0.2);
    wantEye.set(Math.sin(turn) * Math.cos(orbit.tilt), Math.sin(orbit.tilt), Math.cos(turn) * Math.cos(orbit.tilt))
      .multiplyScalar(distance).add(wantLook);
  }

  function resize() {
    const [w, h] = [stage.clientWidth, stage.clientHeight];
    renderer.setSize(w, h);
    html.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  let last = performance.now();
  function frame(now) {
    const step = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (paused) return;
    const time = now / 1000;
    const ease = (rate) => (still ? 1 : 1 - Math.exp(-rate * step));

    placeCamera(time);
    const settled = mode === 'screen' && eye.distanceTo(wantEye) < 0.002;
    eye.lerp(wantEye, settled ? 1 : ease(3.6));
    look.lerp(wantLook, settled ? 1 : ease(4.4));
    camera.position.copy(eye);
    camera.lookAt(look);

    const goal = targets();
    for (const name in level) level[name] += (goal[name] - level[name]) * ease(6);
    sky.intensity = level.sky;
    sun.intensity = level.sun;
    spot.intensity = level.lamp * 14;
    lampGlow.intensity = level.lamp * 1.1;
    glow.intensity = level.glow;
    lamp.bulb.material.color.set('#8b7a62').lerp(new T.Color('#fff0c4'), level.lamp);

    for (const group of objects) {
      const { hop, rest } = group.userData;
      const lift = group === hovered && group !== monitor && rest < 0.5 ? 0.05 : 0;
      group.userData.hop = hop + (lift - hop) * ease(14);
      group.position.y = rest + group.userData.hop;
    }
    for (const key of keys.values()) {
      key.userData.press *= 1 - ease(12);
      key.position.y = 0.072 - key.userData.press * 0.022;
    }
    gavel.hammer.rotation.z *= 1 - ease(9);
    mug.coffee.position.y += (0.05 + coffee * 0.15 - mug.coffee.position.y) * ease(5);
    if (!still) plant.leaves.rotation.z = Math.sin(time * 1.1) * 0.03;
    mug.steam.forEach((puff, i) => {
      const life = (i / mug.steam.length + (still ? 0 : time * 0.2)) % 1;
      puff.position.set(Math.sin(life * 5 + i) * 0.03, 0.24 + life * 0.34, 0);
      puff.quaternion.copy(camera.quaternion);
      puff.scale.setScalar(0.5 + life);
      puff.material.opacity = Math.sin(life * Math.PI) * 0.2 * coffee;
    });

    renderer.render(scene, camera);
    html.render(scene, camera);
  }

  /* Pointer: drag to look around, click to pick */
  const ray = new T.Raycaster();
  const point = new T.Vector2();
  const objectAt = ({ clientX, clientY }) => {
    const area = canvas.getBoundingClientRect();
    point.set(((clientX - area.left) / area.width) * 2 - 1, 1 - ((clientY - area.top) / area.height) * 2);
    ray.setFromCamera(point, camera);
    // Test against resting positions, or the hover lift moves thin objects out from
    // under the cursor. The next frame puts the lift back.
    for (const group of objects) {
      group.position.y = group.userData.rest;
      group.updateMatrixWorld(true);
    }
    let node = ray.intersectObjects(scene.children, true)[0]?.object;
    while (node && !node.userData.id) node = node.parent;
    return node ?? null;
  };
  const hover = (group, event) => {
    hovered = group;
    canvas.style.cursor = group ? 'pointer' : 'grab';
    onHover(group?.userData.label ?? null, event?.clientX, event?.clientY);
  };

  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) {
      if (e.pointerType === 'mouse') hover(objectAt(e), e);
      return;
    }
    const [dx, dy] = [e.clientX - drag.x, e.clientY - drag.y];
    drag.moved += Math.abs(dx) + Math.abs(dy);
    Object.assign(drag, { x: e.clientX, y: e.clientY });
    if (drag.moved < 6) return;
    hover(null);
    canvas.style.cursor = 'grabbing';
    orbit.turn = Math.min(1.05, Math.max(-1.05, orbit.turn - dx * 0.005));
    orbit.tilt = Math.min(0.85, Math.max(0.02, orbit.tilt + dy * 0.004));
  });
  let dragged = false;
  canvas.addEventListener('pointerup', () => {
    dragged = Boolean(drag) && drag.moved >= 6;
    drag = null;
    canvas.style.cursor = 'grab';
  });
  canvas.addEventListener('click', (e) => {
    if (dragged) return;
    const group = objectAt(e);
    if (group) onPick(group.userData.id);
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('pointerleave', () => hover(null));
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    orbit.zoom = Math.min(1.35, Math.max(0.6, orbit.zoom * Math.exp(e.deltaY * 0.001)));
  }, { passive: false });

  new ResizeObserver(resize).observe(stage);
  resize();
  view.draw(day);
  renderer.setAnimationLoop(frame);

  return {
    setMode(next) {
      mode = next;
      hover(null);
      canvas.style.pointerEvents = next === 'screen' ? 'none' : '';
    },
    setPaused(value) { paused = value; },
    toggleLamp() { lampOn = !lampOn; },
    toggleDay() {
      day = !day;
      view.draw(day);
      return day;
    },
    drinkCoffee() { coffee = coffee > 0.1 ? coffee - 0.34 : 1; },
    strikeGavel() { gavel.hammer.rotation.z = 0.7; },
    pressKey(code) {
      const key = keys.get(code);
      if (key) key.userData.press = 1;
      return Boolean(key);
    },
    // x and y run from -1 to 1 across the monitor.
    moveMouse(x, y) { mouse.position.set(0.82 + x * 0.06, mouse.position.y, 0.46 + y * 0.06); },
    drawFaces: picture.draw,
  };
}
