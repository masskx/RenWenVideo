// 《山里没网》 look test on the lemo-opuscar pen-plotter engine (MIT, © 2026 SecondFirst Pty Ltd, trading as LemoLab).
// The room, the plotter rig, the paper and the lifted contours follow styles/pen-plotter/demo/main.js; the sheet is ours
// (tools/make_plot.py), portrait, in the author's chart colours. render(t): t = 0, 1, 2, 3 are the four style frames.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { makePost } from './post.js';
import { buildProgram, plotState, drawStroke, strokeBox, RACK } from './plot.js';
import { mulberry } from './rand.js';

const Q = new URLSearchParams(location.search);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, f) => a + (b - a) * f;

const D = await (await fetch('./plot.json')).json();
const G = buildProgram(D);
const { S, PRE, PROG } = G;
const SHW = D.sheet[0], SHH = D.sheet[1];
const lastK = seg => { let k = -1; PROG.forEach((i, kk) => { if (S[i].seg === seg) k = kk; }); return k; };
const firstK = seg => PROG.findIndex(i => S[i].seg === seg);
const kOfBlock = (id, last = true) => { const b = D.blocks.find(b => b.id === id); return PROG.indexOf(last ? b.s1 - 1 : b.s0); };

// ---------- the four style frames: how much ink is on the sheet, where the machine is, the relief, the camera
const VZ = 2.6 * 1 / 13.56 / 1000;                    // world metres per metre of height (sheet scale 1 mm = 13.56 m, ×2.6)
const FR = [
  { name: 'frame0', n: PROG.length, P: G.inkEnd[lastK('recv')] + .05, lift: 0 },
  { name: 'ridge', n: lastK('mapline') + 1, P: G.inkEnd[lastK('mapline')] + .04, lift: 1 },
  { name: 'ping', n: firstK('ping') + 7, P: lerp(G.inkStart[firstK('ping') + 7], G.inkEnd[firstK('ping') + 7], .6), lift: 0, partial: true },
  { name: 'end', n: PROG.length, P: G.park.t1, lift: 0 },
];

// ---------- page
const W = innerWidth, H = innerHeight, SS = +(Q.get('ss') || 2);
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W * SS, H * SS, false);
renderer.domElement.style.cssText = `width:${W}px;height:${H}px;position:absolute;left:0;top:0`;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = Q.get('exp') ? +Q.get('exp') : .42;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07080b);
const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .22;
const camera = new THREE.PerspectiveCamera(36, W / H, .005, 30);
const aniso = renderer.capabilities.getMaxAnisotropy();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const wp = (sx, sy, h = 0) => V(sx / 1000 - SHW / 2000, h / 1000, sy / 1000 - SHH / 2000);   // sheet mm → world metres
const shadowAll = o => o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
const std = (color, roughness = .5, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

// ---------- table (procedural wood, as in the demo) and a dark room
function woodCanvas(w, h, tone) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); const img = x.createImageData(w, h); const d = img.data;
  const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x0, y0) => { const i = Math.floor(x0), j = Math.floor(y0), f = x0 - i, g = y0 - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  const plank = h / 6, off = [0, .37, .71, .13, .52, .88, .29];
  for (let j = 0; j < h; j++) { const pl = Math.floor(j / plank), pj = (j % plank) / plank;
    for (let i = 0; i < w; i++) { const u = i / w * 2.4 + off[pl] * 5;
      const warp = vn(u * 1.3, pl * 7.1 + pj * 1.5) * 2.2 + vn(u * 4, pj * 3 + pl) * .4, g = pj * 14 + warp;
      const ring = Math.pow(.5 + .5 * Math.sin(g * 6.283 * .55), 4), fib = vn(u * 60, pj * 700 + pl * 50) * .6 + vn(u * 8, pj * 220 + pl * 20) * .4;
      let t = .6 + .09 * ring + .22 * (fib - .5) + .14 * (vn(u * 2, pl * 3 + pj) - .5); if (Math.min(pj, 1 - pj) < .003) t *= .45;
      const k = (j * w + i) * 4; d[k] = tone[0] + tone[3] * t; d[k + 1] = tone[1] + tone[4] * t; d[k + 2] = tone[2] + tone[5] * t; d[k + 3] = 255; } }
  x.putImageData(img, 0, 0); return cv;
}
const woodTex = new THREE.CanvasTexture(woodCanvas(1024, 1280, [34, 20, 12, 74, 44, 26])); woodTex.colorSpace = THREE.SRGBColorSpace; woodTex.anisotropy = aniso;
const TABLE_Y = -.024;
const table = new THREE.Mesh(new RoundedBoxGeometry(1.3, .04, 1.4, 2, .006), std(0xffffff, .5, 0, { map: woodTex }));
table.position.set(0, TABLE_Y - .02, 0); table.receiveShadow = true; scene.add(table);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), std(0x17130f, .9)); floor.rotation.x = -Math.PI / 2; floor.position.y = TABLE_Y - .78; scene.add(floor);
const wallMat = std(0x2a2824, .95);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), wallMat); wall.position.set(0, .9, -1.2); scene.add(wall);

// ---------- the plotter (after the demo): bed, rails along the sheet's long side, beam, carriage, Z holder, four pens and a rack
const alu = std(0xb9bdc2, .32, 1), steel = std(0xdfe3e8, .14, 1), black = std(0x141416, .42, .15), matte = std(0x0c0c0d, .75), rubber = std(0x080808, .9);
const RX = .205, RZ0 = -.29, RZ1 = .29;
const bed = new THREE.Mesh(new RoundedBoxGeometry(RX * 2 + .02, .022, RZ1 - RZ0 + .02, 2, .003), std(0xcfcfc9, .7)); bed.position.set(0, -.011, 0); bed.receiveShadow = true; scene.add(bed);
for (const s of [-1, 1]) {
  const rail = new THREE.Mesh(new THREE.BoxGeometry(.03, .032, RZ1 - RZ0), alu); rail.position.set(s * RX, .016, 0); scene.add(rail);
  for (const yy of [.008, .024]) { const g = new THREE.Mesh(new THREE.BoxGeometry(.031, .003, RZ1 - RZ0 + .001), matte); g.position.set(s * RX, yy, 0); scene.add(g); }
  for (const zz of [RZ0 - .01, RZ1 + .01]) { const cap = new THREE.Mesh(new RoundedBoxGeometry(.04, .045, .02, 2, .003), black); cap.position.set(s * RX, .0225, zz); scene.add(cap); }
}
const ctl = new THREE.Mesh(new RoundedBoxGeometry(.08, .045, .14, 2, .004), black); ctl.position.set(RX + .09, .0225, -.2); scene.add(ctl);
const led = new THREE.Mesh(new THREE.SphereGeometry(.0025, 12, 8), new THREE.MeshBasicMaterial({ color: 0x7cff9a })); led.position.set(RX + .09, .046, -.25); scene.add(led);
const beam = new THREE.Group(); scene.add(beam);
for (const s of [-1, 1]) {
  const blk = new THREE.Mesh(new RoundedBoxGeometry(.055, .1, .07, 3, .004), black); blk.position.set(s * RX, .082, 0); beam.add(blk);
  for (let k = 0; k < 4; k++) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(.0028, .0028, .002, 12), steel); sc.rotation.x = Math.PI / 2; sc.position.set(s * RX + (k % 2 - .5) * .03, .06 + Math.floor(k / 2) * .045, .0355); beam.add(sc); }
}
const mot = new THREE.Mesh(new RoundedBoxGeometry(.044, .044, .044, 2, .003), matte); mot.position.set(RX, .155, 0); beam.add(mot);
for (const [y, z] of [[.098, -.012], [.128, -.012]]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0055, RX * 2, 24), steel); rod.rotation.z = Math.PI / 2; rod.position.set(0, y, z); beam.add(rod); }
const belt = new THREE.Mesh(new THREE.BoxGeometry(RX * 2, .006, .0016), rubber); belt.position.set(0, .113, -.026); beam.add(belt);
const PEN_DZ = .03;
const car = new THREE.Group(); beam.add(car);
{ const cb = new THREE.Mesh(new RoundedBoxGeometry(.07, .075, .045, 3, .005), black); cb.position.set(0, .112, -.004); car.add(cb);
  for (let k = 0; k < 4; k++) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(.0025, .0025, .002, 12), steel); sc.rotation.x = Math.PI / 2; sc.position.set((k % 2 - .5) * .05, .095 + Math.floor(k / 2) * .035, .019); car.add(sc); }
  const servo = new THREE.Mesh(new RoundedBoxGeometry(.03, .022, .02, 2, .003), std(0x1d3f8a, .5)); servo.position.set(-.024, .158, .004); car.add(servo);
  const guide1 = new THREE.Mesh(new THREE.CylinderGeometry(.0022, .0022, .09, 12), steel); guide1.position.set(-.012, .1, PEN_DZ - .012); car.add(guide1);
  const guide2 = guide1.clone(); guide2.position.x = .012; car.add(guide2);
  const plate = new THREE.Mesh(new RoundedBoxGeometry(.05, .07, .008, 2, .002), black); plate.position.set(0, .112, .02); car.add(plate); }
const holder = new THREE.Group(); car.add(holder);
{ const blk = new THREE.Mesh(new RoundedBoxGeometry(.04, .018, .028, 2, .003), alu); blk.position.set(0, .066, PEN_DZ - .006); holder.add(blk);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.0085, .002, 10, 32), alu); ring.rotation.x = Math.PI / 2; ring.position.set(0, .057, PEN_DZ); holder.add(ring); }
const jaws = [-1, 1].map(s => { const j = new THREE.Mesh(new RoundedBoxGeometry(.008, .014, .016, 2, .002), std(0x2a2a2c, .4, .3)); j.position.set(s * .01, .046, PEN_DZ); holder.add(j); return j; });
const PEN_COL = [0x1a1a1e, 0x8a642e, 0x6f93c4, 0xc8261e];
const pens = PEN_COL.map(c => {
  const g = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: .6, clearcoatRoughness: .25 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.0052, .0052, .085, 32), m); body.position.y = .061; g.add(body);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.0056, .0056, .022, 32), m); cap.position.y = .111; g.add(cap);
  const top = new THREE.Mesh(new THREE.SphereGeometry(.0056, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), m); top.position.y = .122; g.add(top);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(.0054, .0054, .004, 32), std(0xe9e4d6, .5)); band.position.y = .093; g.add(band);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.0058, .0058, .012, 32), black); grip.position.y = .046; g.add(grip);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(.0052, .0016, .014, 32), m); cone.position.y = .011; g.add(cone);
  const nib = new THREE.Mesh(new THREE.CylinderGeometry(.0011, .0006, .0045, 16), std(0xcfcfcf, .3, .7)); nib.position.y = .00225; g.add(nib);
  scene.add(g); shadowAll(g); return g;
});
const rack = new THREE.Group(); scene.add(rack);
{ const [x0, y0] = RACK(0), [, y3] = RACK(3); const c0 = wp(x0, (y0 + y3) / 2);
  const bar = new THREE.Mesh(new RoundedBoxGeometry(.022, .006, (y3 - y0) / 1000 + .03, 2, .002), alu); bar.position.set(c0.x, .003, c0.z); rack.add(bar);
  for (let k = 0; k < 4; k++) { const p = wp(...RACK(k)); const cup = new THREE.Mesh(new THREE.CylinderGeometry(.0072, .0062, .012, 24, 1, true), rubber); cup.position.set(p.x, .006, p.z); rack.add(cup);
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(.0022, .0022, .001, 16), std(PEN_COL[k], .5)); dot.position.set(p.x + .013, .0062, p.z); rack.add(dot); } }
shadowAll(beam); shadowAll(rack);
{ const tapeMat = std(0xe6d8b0, .8, 0, { transparent: true, opacity: .9 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const tp = new THREE.Mesh(new THREE.BoxGeometry(.05, .0004, .02), tapeMat); tp.position.set(sx * SHW / 2000, .0011, sz * SHH / 2000); tp.rotation.y = sx * sz * .78; scene.add(tp); } }
// desk props: a mug, a small LoRa board with its stub antenna, a field notebook
const props = new THREE.Group(); scene.add(props);
{ const mugM = std(0xe8e2d6, .35); const mug = new THREE.Mesh(new THREE.CylinderGeometry(.04, .037, .095, 40, 1, true), mugM); mug.position.set(.36, TABLE_Y + .0475, -.33); props.add(mug);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(.037, 32), std(0x3a1d0c, .15)); tea.rotation.x = -Math.PI / 2; tea.position.set(.36, TABLE_Y + .08, -.33); props.add(tea);
  const pcb = new THREE.Mesh(new RoundedBoxGeometry(.05, .004, .025, 1, .001), std(0x1d4f8a, .5)); pcb.position.set(-.33, TABLE_Y + .002, .2); pcb.rotation.y = .4; props.add(pcb);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .07, 16), std(0x111111, .5)); ant.rotation.set(0, .4, Math.PI / 2); ant.position.set(-.29, TABLE_Y + .006, .18); props.add(ant);
  const book = new THREE.Mesh(new RoundedBoxGeometry(.13, .016, .19, 2, .004), std(0x5b2a17, .6)); book.position.set(-.38, TABLE_Y + .008, -.25); book.rotation.y = .25; props.add(book); }
shadowAll(props);
// the architect's lamp at the back left
const LAMP_HEAD = V(-.32, .56, .14), LAMP_AIM = V(.0, 0, -.06);
{ const lamp = new THREE.Group(); scene.add(lamp); const enamel = std(0x22352b, .38, .2);
  const base = V(-.56, TABLE_Y, .1), elbow = V(-.52, .44, .14);
  const rod = (a, b, r) => { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 12), steel); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); lamp.add(m); };
  for (const o of [-.012, .012]) { rod(base.clone().add(V(o, .05, 0)), elbow.clone().add(V(o, 0, 0)), .004); rod(elbow.clone().add(V(o, 0, 0)), LAMP_HEAD.clone().add(V(o, .03, 0)), .0035); }
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(.03, .085, .12, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x22352b, roughness: .35, metalness: .2, side: THREE.DoubleSide }));
  shade.position.copy(LAMP_HEAD); shade.quaternion.setFromUnitVectors(V(0, -1, 0), LAMP_AIM.clone().sub(LAMP_HEAD).normalize()); lamp.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.024, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff1d6 })); bulb.position.copy(LAMP_HEAD.clone().add(LAMP_AIM.clone().sub(LAMP_HEAD).normalize().multiplyScalar(.03))); lamp.add(bulb);
  shadowAll(lamp); lamp.traverse(m => { if (m.isMesh && m.material.isMeshBasicMaterial) m.castShadow = false; }); }
const key = new THREE.SpotLight(0xffc68e, Q.get('key') ? +Q.get('key') : 3.2, 3, .62, .9, 1.6);
key.position.copy(LAMP_HEAD.clone().add(LAMP_AIM.clone().sub(LAMP_HEAD).normalize().multiplyScalar(.05))); key.target.position.copy(LAMP_AIM);
key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -.0001; key.shadow.normalBias = .0015; key.shadow.radius = 3; key.shadow.camera.near = .05; key.shadow.camera.far = 2;
scene.add(key, key.target);
scene.add(new THREE.HemisphereLight(0xc9d4ff, 0x1a120a, .1));
const moon = new THREE.DirectionalLight(0x6f8fd0, .35); moon.position.set(.6, 1.4, -2); scene.add(moon);
const bounce = new THREE.PointLight(0xffb070, .25, 1.6, 2); bounce.position.set(.1, .25, .3); scene.add(bounce);

// ---------- paper (the demo's makeSheet): a whole-sheet texture plus a high-resolution patch per close shot
const grainTile = document.createElement('canvas'); grainTile.width = grainTile.height = 512;
{ const x = grainTile.getContext('2d'); const img = x.createImageData(512, 512); const d = img.data; const r2 = mulberry(17);
  for (let k = 0; k < d.length; k += 4) { const n = (r2() - .5) * 9; d[k] = 241 + n; d[k + 1] = 236 + n; d[k + 2] = 223 + n * .9; d[k + 3] = 255; }
  x.putImageData(img, 0, 0); x.globalAlpha = .07; x.strokeStyle = '#8a7a60'; x.lineWidth = .6;
  for (let k = 0; k < 900; k++) { const a = r2() * 6.28, l = 4 + r2() * 16, px = r2() * 512, py = r2() * 512; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + .4) * l * .5, py + Math.sin(a + .4) * l * .5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); } }
const bumpTile = new THREE.CanvasTexture(grainTile); bumpTile.wrapS = bumpTile.wrapT = THREE.RepeatWrapping;
const BOX = S.map(strokeBox);
function makeSheet(x0, y0, w, h, k, lift) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  const ctx = cv.getContext('2d'); const pat = ctx.createPattern(grainTile, 'repeat');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = aniso; tex.minFilter = THREE.LinearMipmapLinearFilter;
  const bump = bumpTile.clone(); bump.repeat.set(w / 40, h / 40); bump.needsUpdate = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w / 1000, h / 1000), new THREE.MeshStandardMaterial({ map: tex, roughness: .93, bumpMap: bump, bumpScale: .35 }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.copy(wp(x0 + w / 2, y0 + h / 2, lift)); mesh.receiveShadow = true; scene.add(mesh);
  const hit = i => { const b = BOX[i]; return b[2] >= x0 - 1 && b[0] <= x0 + w + 1 && b[3] >= y0 - 1 && b[1] <= y0 + h + 1; };
  const begin = () => { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'multiply'; };
  const draw = (n, cur) => {
    ctx.fillStyle = pat; ctx.fillRect(0, 0, cv.width, cv.height);
    begin(); for (const i of PRE) if (hit(i)) drawStroke(ctx, S[i], k, x0, y0);
    for (let q = 0; q < n; q++) if (hit(PROG[q])) drawStroke(ctx, S[PROG[q]], k, x0, y0);
    if (cur && cur.d > 0 && hit(cur.i)) drawStroke(ctx, S[cur.i], k, x0, y0, cur.d);
    ctx.restore(); tex.needsUpdate = true;
  };
  return { mesh, draw };
}
const base = makeSheet(0, 0, SHW, SHH, +(Q.get('pk') || 12), .4);
const PATCH = { 1: [20, 40, 244, 190, 26], 2: [10, 372, 260, 36, 36], 3: [10, 408, 260, 48, 32] };
const patches = {}; for (const [k, w] of Object.entries(PATCH)) { patches[k] = makeSheet(w[0], w[1], w[2], w[3], w[4], .6); patches[k].mesh.visible = false; }

// ---------- the relief: contours stand up at their height (×2.6), the terrain along A→B in ochre, the line of sight in red
const liftGroup = new THREE.Group(); scene.add(liftGroup);
const res = new THREE.Vector2(W * SS, H * SS);
const fat = (pos, color, w) => { const g = new LineSegmentsGeometry(); g.setPositions(pos); const m = new LineMaterial({ color, linewidth: w * SS }); m.resolution.copy(res); const l = new LineSegments2(g, m); l.frustumCulled = false; liftGroup.add(l); return l; };
{ const pos = [];
  const [ax, ay] = D.A, [bx, by] = D.B, L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
  const near = (x, y) => { const t = ((x - ax) * ux + (y - ay) * uy) / L, s = Math.abs((x - ax) * uy - (y - ay) * ux); return t > -.04 && t < 1.04 && s < 34; };
  for (const c of D.lift) { const p = c.pts; for (let j = 3; j < p.length; j += 3) { if (!near(p[j - 3], p[j - 2]) || !near(p[j], p[j + 1])) continue; const a = wp(p[j - 3], p[j - 2]), b = wp(p[j], p[j + 1]); pos.push(a.x, p[j - 1] * VZ, a.z, b.x, p[j + 2] * VZ, b.z); } }
  if (Q.get('contours')) fat(pos, 0x9a7a45, 1.5); }
{ const pos = [], X = D.xsec; for (let j = 1; j < X.length; j++) { const a = wp(X[j - 1][0], X[j - 1][1]), b = wp(X[j][0], X[j][1]); pos.push(a.x, (X[j - 1][2] - D.base) * VZ, a.z, b.x, (X[j][2] - D.base) * VZ, b.z); }
  fat(pos, 0x4a3214, 4.5);
  const drops = []; for (let j = 0; j < X.length; j += 3) { const a = wp(X[j][0], X[j][1]); drops.push(a.x, 0, a.z, a.x, (X[j][2] - D.base) * VZ, a.z); }
  fat(drops, 0x8a6a35, 1.0); }
{ const a = wp(...D.A), b = wp(...D.B); fat([a.x, (D.hA - D.base) * VZ, a.z, b.x, (D.hB - D.base) * VZ, b.z], 0xd0261c, 6);
  fat([a.x, 0, a.z, a.x, (D.hA - D.base) * VZ, a.z, b.x, 0, b.z, b.x, (D.hB - D.base) * VZ, b.z], 0x16161c, 1.6); }

// ---------- post
const post = makePost(renderer, scene, camera, W, H, { ssaa: SS, ao: true, aoRadius: .018, aoScale: 1.4 });
post.bloom.strength = .12; post.vig.uniforms.amt.value = .62; post.vig.uniforms.warm.value = .35; post.vig.uniforms.contrast.value = .14;

// ---------- cameras per frame (world metres)
const look = (pos, at, fov, aper, focus) => ({ pos, look: at, fov, aper, focus: focus || at });
function cameraFor(f, u, pen) {
  if (f === 0) { const at = wp(140, 132); return look(at.clone().add(V(0, .6 - .01 * u, .2)), at, 46, .25); }
  if (f === 1) { const at = V(.01, .045, -.1); return look(V(-.21, .075, .115), at, 38, .35, V(-.05, .02, -.07)); }
  if (f === 2) { const at = wp(172, 390); return look(at.clone().add(V(-.02, .3, .2)), at, 34, .8, wp(pen[0], pen[1])); }
  const at = wp(122, 404); return look(at.clone().add(V(0, .45, .3)), at, 42, .4, wp(122, 430));
}

window.DEMO = { width: 1080, height: 1920, fps: 30, duration: 4 };
window.render = t => {
  const f = clamp(Math.floor(t), 0, FR.length - 1), u = t - f, F = FR[f];
  const st = plotState(G, F.P);
  const cur = F.partial ? st.cur : null;
  base.draw(F.n, cur);
  for (const [k, p] of Object.entries(patches)) { const on = +k === f; p.mesh.visible = on; if (on) p.draw(F.n, cur); }
  const z = st.z / 1000, pw = wp(st.x, st.y);
  beam.position.z = pw.z - PEN_DZ; car.position.x = pw.x; holder.position.y = z;
  const g = st.grip; jaws[0].position.x = -.0066 - .004 * (1 - g); jaws[1].position.x = .0066 + .004 * (1 - g);
  pens.forEach((pn, k) => { if (k === st.held) pn.position.set(pw.x, z, pw.z); else { const r = wp(...RACK(k)); pn.position.set(r.x, 0, r.z); } });
  liftGroup.visible = F.lift > 0; liftGroup.scale.y = Math.max(.001, F.lift);
  led.material.color.setHex(st.down ? 0x7cff9a : 0x2f6f40);
  const cam = cameraFor(f, u, [st.x, st.y]);
  camera.position.copy(cam.pos); camera.fov = cam.fov; camera.up.set(0, 1, 0); camera.lookAt(cam.look); camera.updateProjectionMatrix();
  post.dof.aper = cam.aper; post.dof.maxCoc = 14; post.dof.focus = camera.position.distanceTo(cam.focus);
  post.composer.render();
};
window.PROJ = (sx, sy) => { const p = wp(sx, sy).project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, W, H, innerWidth, camera.aspect]; };
window.READY = true;
