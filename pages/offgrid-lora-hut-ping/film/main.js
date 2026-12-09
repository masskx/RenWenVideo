// 《山里没网》 film page on the lemo-opuscar pen-plotter engine (MIT, © 2026 SecondFirst Pty Ltd, trading as LemoLab).
// The room, rig, paper and relief are the look page's (../look/main.js, after styles/pen-plotter/demo/main.js); here
// render(t) follows the voice: tutorials/offgrid-lora-hut-ping.timeline.json gives each scene's start and cue times, the
// WARP list maps film time to machine time (real pen speed inside a stretch, jump cuts between stretches, a rewind in
// the hook) and each sentence gets its shot. Captions, voice and score are added in Remotion (look.film).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { makePost } from '../look/post.js';
import { buildProgram, plotState, drawStroke, strokeBox, RACK, HOME, pointAt } from '../look/plot.js';
import { mulberry } from '../look/rand.js';

const Q = new URLSearchParams(location.search);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, f) => a + (b - a) * f;
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const s5 = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };

const D = await (await fetch('../look/plot.json')).json();
const TL = await (await fetch('/tutorials/offgrid-lora-hut-ping.timeline.json')).json();
const G = buildProgram(D);
const { S, PRE, PROG } = G;
const SHW = D.sheet[0], SHH = D.sheet[1];
const FPS = TL.fps, DUR = TL.totalFrames / FPS;
const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s]));
const T0 = id => SC[id].startFrame / FPS;
const CUE = (id, c) => T0(id) + (c === 0 ? 0 : SC[id].cues[c] / 1000);
const CAP = (id, k) => T0(id) + SC[id].captions[k].startMs / 1000;       // start of caption line k
const firstK = seg => PROG.findIndex(i => S[i].seg === seg);
const lastK = seg => { let k = -1; PROG.forEach((i, kk) => { if (S[i].seg === seg) k = kk; }); return k; };
const blockK = (id, last = false) => { const b = D.blocks.find(b => b.id === id); return PROG.indexOf(last ? b.s1 - 1 : b.s0); };
const inS = k => G.inkStart[k], inE = k => G.inkEnd[k];
const segA = seg => inS(firstK(seg)), segB = seg => inE(lastK(seg));

// ---------- the time map: film time → machine time
// W_: [t0, p0, rate] (rate 1 = real speed, 0 = hold, < 0 = rewind). run() fills [t0, t1] with n stretches at real
// speed that end on pb, jump cuts between them (the template's time-lapse); a short job is played once and then held.
const W_ = [];
const at = (t0, p0, r = 1) => W_.push([t0, p0, r]);
function run(t0, t1, pa, pb, n) {
  const span = t1 - t0;
  if (pb - pa <= span || n <= 1) { at(t0, pa); if (pb - pa < span) at(t0 + Math.max(0, pb - pa), pb, 0); return; }
  const d = span / n;
  for (let k = 0; k < n; k++) at(t0 + k * d, lerp(pa, pb - d, k / (n - 1)));
}
const Precv = inE(lastK('recv')) + .03;
const tR = T0('how') - .78;                     // the hook rewinds from here
// hook: the finished sheet, pen resting by the tick it just drew; then everything rewinds to the first stroke
at(0, Precv, 0);
at(tR, G.T, -G.T / .7);
at(tR + .7, 0, 0);
// how: the gripper takes the black pen; the two places; LoRa
const h0 = T0('how');
at(h0, G.swaps[0].tAt - .3);
run(h0 + .95, CUE('how', 'a'), segA('pts') - .2, segB('pts'), 3);
run(CUE('how', 'a'), T0('profile'), segA('lora') - .2, segB('lora'), 4);
// profile: his name, then the contours from the summit outward, then the profile
run(T0('profile'), CUE('profile', 'a'), segA('credit') - .15, segB('credit'), 3);
run(CUE('profile', 'a'), CAP('profile', 2), segA('contour') - .1, segB('contour'), 7);
run(CAP('profile', 2), T0('ridge'), segA('profile') - .1, segB('hatch'), 4);
// ridge: the red pen over home, then one stroke to the hut at real speed, straight on into "3.05 km"
const r0 = T0('ridge'), tLine = r0 + .33;
at(r0, inS(firstK('mapline')) - .34, 0);
at(tLine, inS(firstK('mapline')) - .12);
const tLineEnd = tLine + (inE(firstK('mapline')) - inS(firstK('mapline')) + .12);
const tSettle = T0('nodes') + .68;
// nodes: a module by a window at each end, then the maker's range under the line
run(tSettle, CUE('nodes', 'a'), segA('nodes') - .2, inS(blockK('rated')) - .3, 3);
run(CUE('nodes', 'a'), T0('ping'), inS(blockK('rated')) - .3, segB('nodes'), 2);
// ping: the row, the red dots (a jump per few pings), then "收到 ✓" at the hut
const g0 = T0('ping');
run(g0, g0 + 1.25, segA('pingrow') - .2, segB('pingrow'), 3);
run(g0 + 1.25, CUE('ping', 'a'), segA('ping') - .25, segB('ping'), 6);
run(CUE('ping', 'a'), T0('clouds'), segA('recv') - .6, segB('recv') + .2, 2);
// clouds: the cloud deck, then the line of sight straight through it (real speed, carries on into OK)
const c0 = T0('clouds');
run(c0, c0 + 1.0, segA('cloud') - .1, segB('cloud'), 4);
at(c0 + 1.0, inS(firstK('los')) + .2);
// limit: what it carries, what it doesn't
run(T0('limit'), CUE('limit', 'b'), segA('limit') - .2, inE(blockK('lim1', true)), 4);
run(CUE('limit', 'b'), T0('next'), inS(blockK('lim2')) - .2, segB('limitmk'), 4);
// next: the sensors' dashed box; end: the question, then the pen goes home
run(T0('next'), T0('end'), segA('next') - .2, segB('next'), 4);
const e0 = T0('end'), tOut = e0 + 3.0;
run(e0, tOut, segA('end') - .2, segB('end'), 5);
at(tOut, segB('end'));
W_.sort((a, b) => a[0] - b[0]);
const JUMPS = W_.slice(1).map(w => w[0]);
function warp(t) { let w = W_[0]; for (const x of W_) if (x[0] <= t + 1e-9) w = x; return clamp(w[1] + (t - w[0]) * w[2], 0, G.T); }
const inkAll = t => t < tR;                     // the hook shows the finished sheet
const liftAt = t => t < r0 ? 0 : t < tSettle ? ss((t - r0 - .02) / .55) : 1 - s5((t - tSettle) / .8);
window.EV = { JUMPS, tLine, tLineEnd, tR };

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


// ---------- paper: the demo's makeSheet, incremental (only new strokes are inked; a rewind redraws from scratch)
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
  const pre = PRE.filter(hit), prog = []; for (let q = 0; q < PROG.length; q++) if (hit(PROG[q])) prog.push(q);
  const st = { mesh, n: -1, saved: null };
  const begin = () => { ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'multiply'; };
  const reset = () => { ctx.fillStyle = pat; ctx.fillRect(0, 0, cv.width, cv.height); begin(); for (const i of pre) drawStroke(ctx, S[i], k, x0, y0); ctx.restore(); st.n = 0; };
  st.update = (n, cur) => {
    let changed = false;
    if (st.n < 0 || n < st.n) { reset(); changed = true; }
    if (n > st.n) { begin(); let lo = 0, hi = prog.length; while (lo < hi) { const m = (lo + hi) >> 1; if (prog[m] < st.n) lo = m + 1; else hi = m; }
      for (let q = lo; q < prog.length && prog[q] < n; q++) drawStroke(ctx, S[PROG[prog[q]]], k, x0, y0);
      ctx.restore(); st.n = n; changed = true; }
    if (cur && cur.d > 0 && hit(cur.i)) {
      const b = BOX[cur.i], m = 1.5, rx = Math.max(0, Math.floor((b[0] - m - x0) * k)), ry = Math.max(0, Math.floor((b[1] - m - y0) * k));
      const rw = Math.min(cv.width, Math.ceil((b[2] + m - x0) * k)) - rx, rh = Math.min(cv.height, Math.ceil((b[3] + m - y0) * k)) - ry;
      if (rw > 0 && rh > 0) { st.saved = { img: ctx.getImageData(rx, ry, rw, rh), rx, ry }; begin(); drawStroke(ctx, S[cur.i], k, x0, y0, cur.d); ctx.restore(); changed = true; }
    }
    if (changed) tex.needsUpdate = true;
  };
  st.restore = () => { if (st.saved) { ctx.putImageData(st.saved.img, st.saved.rx, st.saved.ry); st.saved = null; tex.needsUpdate = true; } };
  return st;
}
const base = makeSheet(0, 0, SHW, SHH, +(Q.get('pk') || 12), .4);
const PATCH = { head: [12, 12, 256, 26, 28], hut: [176, 38, 88, 86, 24], A: [16, 150, 74, 80, 24], mid: [92, 88, 104, 96, 20], ping: [10, 372, 260, 36, 26],
  lim: [40, 244, 140, 52, 26], prof: [36, 236, 232, 134, 16], end: [10, 404, 260, 52, 22], rack: null };
const patches = {}; for (const [k, w] of Object.entries(PATCH)) if (w) { patches[k] = makeSheet(w[0], w[1], w[2], w[3], w[4], .6); patches[k].mesh.visible = false; }

// ---------- the relief (ridge): the terrain along A→B stands up (×2.6), the red line grows with the pen's stroke
const VZ = 2.6 / 13.56 / 1000;
const liftGroup = new THREE.Group(); scene.add(liftGroup);
const res = new THREE.Vector2(W * SS, H * SS);
const fat = (pos, color, w, parent = liftGroup) => { const g = new LineSegmentsGeometry(); g.setPositions(pos); const m = new LineMaterial({ color, linewidth: w * SS }); m.resolution.copy(res); const l = new LineSegments2(g, m); l.frustumCulled = false; parent.add(l); return l; };
{ const pos = [], X = D.xsec; for (let j = 1; j < X.length; j++) { const a = wp(X[j - 1][0], X[j - 1][1]), b = wp(X[j][0], X[j][1]); pos.push(a.x, (X[j - 1][2] - D.base) * VZ, a.z, b.x, (X[j][2] - D.base) * VZ, b.z); }
  fat(pos, 0x4a3214, 4.5);
  const drops = []; for (let j = 0; j < X.length; j += 3) { const a = wp(X[j][0], X[j][1]); drops.push(a.x, 0, a.z, a.x, (X[j][2] - D.base) * VZ, a.z); }
  fat(drops, 0x8a6a35, 1.0);
  const fp = []; for (let j = 1; j < X.length; j++) { const a = wp(X[j - 1][0], X[j - 1][1]), b = wp(X[j][0], X[j][1]), ha = (X[j - 1][2] - D.base) * VZ, hb = (X[j][2] - D.base) * VZ;
    fp.push(a.x, 0, a.z, b.x, 0, b.z, b.x, hb, b.z, a.x, 0, a.z, b.x, hb, b.z, a.x, ha, a.z); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
  liftGroup.add(new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: 0xd8b67a, transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false })));
  const a = wp(...D.A), b = wp(...D.B); fat([a.x, 0, a.z, a.x, (D.hA - D.base) * VZ, a.z, b.x, 0, b.z, b.x, (D.hB - D.base) * VZ, b.z], 0x16161c, 1.6); }
const reliefLight = new THREE.PointLight(0xffd6a8, 0, 1.4, 2); reliefLight.position.set(-.06, .32, .06); scene.add(reliefLight);
const redGroup = new THREE.Group(); scene.add(redGroup);
const redGeo = new LineSegmentsGeometry(); const redMat = new LineMaterial({ color: 0xd0261c, linewidth: 6 * SS }); redMat.resolution.copy(res);
if (Q.has('poster')) redMat.linewidth = 8 * SS;
const redLine = new LineSegments2(redGeo, redMat); redLine.frustumCulled = false; redGroup.add(redLine);
const KL = firstK('mapline');
function redAt(P, lift) {
  const f = Q.has('poster') ? 1 : P <= inS(KL) ? 0 : P >= inE(KL) ? 1 : (() => { const st = plotState(G, P); return st.cur && st.cur.i === PROG[KL] ? st.cur.d / S[PROG[KL]].len : 1; })();
  redGroup.visible = lift > .002 && f > .002; if (!redGroup.visible) return;
  const a = wp(...D.A), b = wp(...D.B), hA = (D.hA - D.base) * VZ * lift, hB = (D.hB - D.base) * VZ * lift;
  redGeo.setPositions([a.x, hA, a.z, lerp(a.x, b.x, f), lerp(hA, hB, f), lerp(a.z, b.z, f)]);
}

// ---------- post
const post = makePost(renderer, scene, camera, W, H, { ssaa: SS, ao: true, aoRadius: .018, aoScale: 1.4 });
post.bloom.strength = .12; post.vig.uniforms.amt.value = .62; post.vig.uniforms.warm.value = .35; post.vig.uniforms.contrast.value = .14;

// ---------- cameras: one shot per sentence; overhead shots are keyframed (look at a sheet point from height h, b back, s side)
const PS = t => { const st = plotState(G, warp(t)); return [st.x, st.y]; };
const segBounds = t => { let a = 0, b = DUR; for (const j of JUMPS) { if (j <= t) a = Math.max(a, j); else b = Math.min(b, j); } return [a, b]; };
function penSmooth(t, half = .35, n = 9) { const [lo, hi] = segBounds(t); let x = 0, y = 0, c = 0; for (let k = 0; k < n; k++) { const u = t + (k / (n - 1) - .5) * 2 * half; if (u < lo || u > hi) continue; const [px, py] = PS(u); x += px; y += py; c++; } if (!c) return PS(t); return [x / c, y / c]; }
const over = (x, y, h, b, fov, aper = .5, s = 0, fz = 0) => { const at = wp(x, y, fz); return { pos: at.clone().add(V(s, h, b)), look: at, fov, aper, focus: at }; };
const mix = (A, B, f) => ({ pos: A.pos.clone().lerp(B.pos, f), look: A.look.clone().lerp(B.look, f), fov: lerp(A.fov, B.fov, f), aper: lerp(A.aper, B.aper, f), focus: A.focus.clone().lerp(B.focus, f) });
const RIDGE = (u) => ({ pos: V(-.165, .25, .25).lerp(V(-.146, .215, .222), u), look: V(0, .04, -.096), fov: 40, aper: .3, focus: V(-.03, .03, -.07) });
// near: the style frames' working angle (56° down, from the front); the carriage stays in the top of the frame, the line it writes in the middle
const near = (x, y, d, fov, aper = .8, s = 0) => over(x, y, .83 * d, .56 * d, fov, aper, s);
const SHOTS = [];   // [t0, patch, fn(t)]
const shot = (t0, patch, fn) => SHOTS.push([t0, patch, fn]);
// hook: the whole map, a slow push to the hut, along the line to home, back to the tick; the rewind pulls out
shot(0, null, t => {
  const k0 = over(140, 132, .6, .2, 46, .25), k1 = over(188, 104, .5, .17, 42, .3), k2 = over(110, 160, .48, .16, 42, .3), k3 = over(214, 100, .4, .15, 40, .35);
  const a = CUE('hook', 'a'), b = CUE('hook', 'b');
  if (t < a) return mix(k0, k1, s5(t / a));
  if (t < b) return mix(k1, k2, s5((t - a) / (b - a)));
  if (t < tR) return mix(k2, k3, s5((t - b) / .9));
  return mix(k3, over(140, 225, 1.0, .32, 46, .2), s5((t - tR) / .7));
});
// how: at the rack, the gripper takes the black pen; then the map from above with the pen; then the LoRa line
shot(h0, 'rack', t => { const r = wp(...RACK(0), 40); const u = (t - h0) / .95; return { pos: r.clone().add(V(-.15 + .015 * u, .14, .17)), look: r.clone().add(V(.01, 0, -.01)), fov: 34, aper: .9, focus: r }; });
shot(h0 + .95, null, t => { const [px, py] = penSmooth(t, .4); return over(lerp(140, px, .35), lerp(150, py, .35) + 14, .44, .32, 40, .5); });
shot(CUE('how', 'a'), 'head', t => { const [px] = penSmooth(t, .45); return near(clamp(px - 10, 50, 90), 42, .34, 32, .9); });
// profile: his name; the contours from the front, pulling back; the profile
shot(T0('profile'), 'head', t => { const [px] = penSmooth(t, .45); return near(clamp(px - 8, 190, 222), 42, .34, 32, .9); });
shot(CUE('profile', 'a'), null, t => { const u = ss((t - CUE('profile', 'a')) / (CAP('profile', 2) - CUE('profile', 'a'))); return over(lerp(184, 150, u), lerp(112, 128, u), lerp(.36, .56, u), lerp(.26, .3, u), lerp(40, 42, u), .3); });
shot(CAP('profile', 2), 'prof', t => { const [px] = penSmooth(t, .5); return near(clamp(px - 6, 100, 190), 322, .4, 36, .5); });
// ridge: from in front of home, raised: the terrain stands up, the red line runs to the hut over the ridge; held
shot(r0, null, t => RIDGE(clamp((t - r0) / 3.1)));
// nodes: down to the module and window at home, the one at the hut, then the line with both numbers
shot(tSettle, 'A', t => { const u = s5((t - tSettle) / .85); return mix(RIDGE(1), near(44, 192, .32, 34, .9), u); });
shot(tSettle + 1.0, 'hut', t => { const u = s5((t - tSettle - 1.0) / .5); const [px, py] = penSmooth(t, .4); return mix(near(44, 192, .32, 34, .9), near(clamp(px, 200, 238), clamp(py, 76, 96) + 10, .34, 34, .9), u); });
shot(CUE('nodes', 'a'), 'mid', t => near(146, 150, .4, 36, .6));
// ping: the row, close (style frame 2); the hut as "收到 ✓" is written
shot(g0, 'ping', t => { const [px] = penSmooth(t, .4); return over(clamp(px - 20, 150, 190), 390, .3, .2, 34, .8, -.02); });
shot(CUE('ping', 'a'), 'hut', t => { const [px, py] = penSmooth(t, .45); return near(lerp(222, px, .3), lerp(104, py, .3) + 8, .34, 34, .9); });
// clouds: the cloud deck and the line through it; then the two windows, home to hut
shot(c0, 'prof', t => { const [px] = penSmooth(t, .5); return near(lerp(118, clamp(px, 90, 200), .5), 318, .38, 38, .5); });
shot(CUE('clouds', 'a'), null, t => { const u = s5((t - CUE('clouds', 'a')) / (T0('limit') - CUE('clouds', 'a'))); return over(lerp(36, 244, u), lerp(188, 86, u), .34, .07, 32, .6); });   // steep: the beam is parked over the profile, south of the map
// limit: the two lines in the profile's empty corner; next: the dashed box by the hut; end: the question, then the table
shot(T0('limit'), 'lim', t => { const [px] = penSmooth(t, .5); return near(clamp(px - 15, 100, 118), 284, .36, 34, .9); });
shot(T0('next'), 'hut', t => near(226, 118, .34, 34, .8));
shot(e0, 'end', t => over(120, 434, .54, .2, 40, .4));
shot(tOut + .4, null, t => { const u = s5((t - tOut - .4) / (DUR - tOut - .4)); const A = over(120, 434, .54, .2, 40, .4); return mix(A, { pos: V(.2, .82, .78), look: V(0, 0, -.01), fov: 42, aper: .2, focus: V(0, 0, 0) }, u); });
SHOTS.sort((a, b) => a[0] - b[0]);
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (x[0] <= t + 1e-9) s = x; return s; };
window.CUTS = SHOTS.map(s => s[0]);

window.DEMO = { width: 1080, height: 1920, fps: FPS, duration: DUR };
window.DUR = DUR;
window.render = t => {
  t = clamp(t, 0, DUR - 1e-6);
  const POSTER = Q.has('poster');   // cover: the finished sheet, the relief standing, the pen resting at the hut after 收到
  const P = POSTER ? Precv : warp(t), st = plotState(G, P);
  const n = POSTER || inkAll(t) ? PROG.length : st.n, cur = POSTER || inkAll(t) ? null : st.cur;
  const [, patch, fn] = shotAt(t);
  base.update(n, cur);
  for (const [k, p] of Object.entries(patches)) { const on = k === patch; p.mesh.visible = on; if (on) p.update(n, cur); }
  const z = st.z / 1000, pw = wp(st.x, st.y);
  beam.position.z = pw.z - PEN_DZ; car.position.x = pw.x; holder.position.y = z;
  const g = st.grip; jaws[0].position.x = -.0066 - .004 * (1 - g); jaws[1].position.x = .0066 + .004 * (1 - g);
  pens.forEach((pn, k) => { if (k === st.held) pn.position.set(pw.x, z, pw.z); else { const r = wp(...RACK(k)); pn.position.set(r.x, 0, r.z); } });
  const lift = POSTER ? 1 : liftAt(t); liftGroup.visible = lift > .002; liftGroup.scale.y = Math.max(.001, lift); redAt(P, lift); reliefLight.intensity = 1.6 * lift;
  led.material.color.setHex(st.down ? 0x7cff9a : 0x2f6f40);
  let cam = fn(t);
  if (Q.get('cam')) { const c = Q.get('cam').split(',').map(Number); cam = { pos: V(c[0], c[1], c[2]), look: V(c[3], c[4], c[5]), fov: c[6], aper: c[7] ?? .3, focus: V(c[3], c[4], c[5]) }; }   // debug: ?cam=px,py,pz,lx,ly,lz,fov,aper
  camera.position.copy(cam.pos); camera.fov = cam.fov; camera.up.set(0, 1, 0); camera.lookAt(cam.look); camera.updateProjectionMatrix();
  post.dof.aper = cam.aper; post.dof.maxCoc = 14; post.dof.focus = camera.position.distanceTo(cam.focus);
  post.composer.render();
  base.restore(); for (const p of Object.values(patches)) p.restore();
};
window.READY = true;
