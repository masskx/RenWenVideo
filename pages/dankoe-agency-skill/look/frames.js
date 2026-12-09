// dankoe-agency-skill — look test on lemo/silhouette-rhythm (9:16). window.render(t): frame = floor(t), five style frames.
// Engine: the template's own shader (sky.js, MIT). The camera helpers below follow the demo's film.js (project / place /
// both, MIT, © LemoLab) rewritten for this page; the cast (people.js), story and layout are ours.
(function () {
const W = innerWidth, H = innerHeight, K = H / 1920;
window.DUR = 5;
const G = document.getElementById('g'); G.width = W; G.height = H;
const O = document.getElementById('o'); O.width = W; O.height = H;
const octx = O.getContext('2d');
const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const LF = layer(), LR = layer(), LX = layer();
const fctx = LF.getContext('2d'), rctx = LR.getContext('2d'), xctx = LX.getContext('2d');
const draw = SKY.make(G);
const {front, side, POSES, dog, tool} = CAST;
const CREAM = '#FFF6DC', INK = '#090307';

function project(cam, x, y, z) {
  const zz = Math.max(0.05, z - (cam.cz || 0)), fpx = cam.f * H;
  return [W / 2 + ((x - cam.cx) / zz - cam.yaw) * fpx, cam.hor * H + ((cam.ch - y) / zz) * fpx, fpx / zz];
}
function place(ctx, cam, x, y, z, s, face, refl, rot) {
  const p = project(cam, x, refl ? -y : y, z), sc = p[2] * s;
  const c = Math.cos(rot || 0), sn = Math.sin(rot || 0), ys = refl ? sc : -sc;
  ctx.setTransform(sc * face * c, ys * sn, -sc * face * sn, ys * c, p[0], p[1]);
}
function both(cam, x, y, z, s, face, fn, rot, noRefl) {
  const wl = project(cam, x, 0, z)[1];
  for (const [ctx, refl] of [[fctx, false], [rctx, true]]) {
    if (refl && noRefl) continue;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath();
    if (refl) ctx.rect(-10, wl, W + 20, H - wl + 20); else ctx.rect(-10, -10, W + 20, wl + 10);
    ctx.clip(); ctx.beginPath(); ctx.fillStyle = '#000';
    place(ctx, cam, x, y, z, s, face, refl, rot); fn(ctx); ctx.restore();
  }
}
function clear() { for (const c of [fctx, rctx, xctx, octx]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); } }

/** A row holding hands at depth z: xs (world), heights hs; skip = indices left out (someone let go). */
function chain(cam, xs, z, opt = {}) {
  const hs = xs.map((_, i) => (opt.h || 1.72) * (0.92 + 0.14 * frac(Math.sin(i * 91.7 + z) * 43758)));
  const held = (i) => i >= 0 && i < xs.length && !(opt.skip || []).includes(i);
  xs.forEach((x, i) => {
    if (!held(i)) return;
    const hh = hs[i], P = {h: hh, hair: Math.floor(frac(Math.sin(i * 12.9 + z * 3) * 9e3) * 4), sway: opt.sway || 0};
    if (held(i - 1) && !(opt.breaks || []).includes(i - 1)) P.handL = [(xs[i - 1] - x) / 2, 0.45 * Math.min(hh, hs[i - 1])];
    if (held(i + 1) && !(opt.breaks || []).includes(i)) P.handR = [(xs[i + 1] - x) / 2, 0.45 * Math.min(hh, hs[i + 1])];
    both(cam, x, 0, z, 1, 1, (c) => front(c, P));
  });
}
const frac = (x) => x - Math.floor(x);
const row = (n, x0, dx) => Array.from({length: n}, (_, i) => x0 + i * dx);
/** The low wall: a breakwater of rough stones, h metres high, from x0 to x1 at depth z. */
function wall(cam, x0, x1, z, h) {
  both(cam, 0, 0, z, 1, 1, (c) => {
    c.beginPath(); c.moveTo(x0, -0.2);
    for (let x = x0; x <= x1; x += 0.18) c.lineTo(x, h + 0.04 * Math.sin(x * 7.1) + 0.03 * Math.sin(x * 17.3));
    c.lineTo(x1, -0.2); c.closePath(); c.fill();
  });
}
/** Light on the water (fx layer): an ellipse ring at x,z of radius r metres. */
function ring(cam, x, z, r, al, lw) {
  const p = project(cam, x, 0, z), rx = r * p[2], ry = rx * Math.max(0.06, cam.ch / z * 1.1);
  xctx.setTransform(1, 0, 0, 1, 0, 0); xctx.strokeStyle = `rgba(255,255,255,${al})`; xctx.lineWidth = (lw || 3) * K;
  xctx.beginPath(); xctx.ellipse(p[0], p[1], rx, ry, 0, 0, Math.PI * 2); xctx.stroke();
}
function drop(cam, x, y, z, r, al) { const p = project(cam, x, y, z); xctx.setTransform(1, 0, 0, 1, 0, 0); xctx.fillStyle = `rgba(255,255,255,${al ?? 1})`; xctx.beginPath(); xctx.arc(p[0], p[1], Math.max(1.5, r * p[2]), 0, Math.PI * 2); xctx.fill(); }
const R = (s) => { let v = s; return () => (v = (v * 16807) % 2147483647) / 2147483647; };

// ---- type (template §4: cream, left-aligned in the lower third on the water; condensed sans + bold CJK sans)
function txt(s, x, y, px, fam, col, al) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.globalAlpha = al ?? 1; octx.fillStyle = col || CREAM; octx.font = `${px * K}px ${fam}`; octx.textBaseline = 'alphabetic'; octx.fillText(s, x * K, y * K); octx.globalAlpha = 1; return octx.measureText(s).width / K; }
function sub(s) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#E0245C'; octx.fillRect(84 * K, 1478 * K, 7 * K, 62 * K); txt(s, 112, 1528, 56, 'SC7'); }
const M = 84;

const SHOTS = [
  // 0 · frame 0 / hook — telephoto into a gold sun; a crowd holds hands in rows; one has let go and walks into the disc
  () => {
    const cam = {f: 3.0, hor: 0.5, ch: 0.8, cx: 0, cz: 0, yaw: 0};
    chain(cam, row(22, -8.2, 0.78), 90);
    chain(cam, row(16, -6.0, 0.78), 60, {sway: 0.3});
    chain(cam, row(9, -3.1, 0.78), 34, {skip: [5]});
    both(cam, 0.95, 0, 29, 1, 1, (c) => side(c, {h: 1.74, ...POSES.walkA}));
    ring(cam, 0.95, 29, 0.25, 0.7); ring(cam, 0.6, 29.6, 0.22, 0.4);
    return {cam, ph: 0.04, sun: [0.012, 0.045], sunR: 0.056, vs: 1.6, text: () => {
      txt('X 长文 · @THEDANKOE · 2026-01', M, 1200, 30, 'BarlowC6', CREAM, 0.8);
      const w = txt('650', M - 6, 1400, 240, 'BarlowC8'); txt('万+', M - 6 + w + 6, 1400, 120, 'SC9');
      txt('次浏览 · 3.6 万人收藏', M + 640, 1300, 40, 'SC5', CREAM, 0.85);
      txt('未来十年，最该学什么？', M, 1690, 76, 'SC9');
      sub('一篇被看了650多万次的长文');
    }};
  },
  // 1 · the dog: one silhouette in front of the sun, a low wall it could clear; it doesn't
  () => {
    const cam = {f: 4.2, hor: 0.52, ch: 0.5, cx: 0, cz: 0, yaw: 0};
    wall(cam, 0.55, 9, 15.2, 0.42);
    both(cam, -0.35, 0, 14, 1, 1, (c) => dog(c, 1.0));
    // the jump it could make: a dotted arc of light over the wall
    for (let i = 0; i <= 16; i++) { const u = i / 16; drop(cam, -0.0 + u * 1.3, 0.55 + Math.sin(Math.PI * u) * 0.55, 14.6, 0.012, 0.85); }
    return {cam, ph: 0.4, sun: [0.02, 0.05], sunR: 0.05, vs: 1.5, text: () => {
      txt('DAN KOE 引用 · 塞利格曼「习得性无助」实验', M, 1235, 30, 'SC5', CREAM, 0.8);
      txt('只隔一道矮墙', M, 1360, 104, 'SC9');
      txt('它也不跳', M, 1440, 52, 'SC5', CREAM, 0.85);
      sub('被电惯了的狗，面前只剩一道矮墙');
    }};
  },
  // 2 · the third try: frozen mid-leap over the wall in front of the sun; the rings of two falls still on the water
  () => {
    const cam = {f: 3.6, hor: 0.5, ch: 0.6, cx: 0, cz: 0, yaw: 0};
    wall(cam, -9, 9, 16, 0.42);
    both(cam, 0.05, 0.25, 15.6, 1, 1, (c) => side(c, {h: 1.74, ...POSES.leap}), 0, false);
    ring(cam, -1.1, 14.4, 0.5, 0.55, 4); ring(cam, -1.1, 14.4, 0.85, 0.3, 3);
    ring(cam, -0.55, 14.8, 0.45, 0.65, 4); ring(cam, -0.55, 14.8, 0.75, 0.35, 3);
    const r = R(7); for (let i = 0; i < 26; i++) drop(cam, -0.5 + r() * 0.9, 0.1 + r() * 0.9, 15.4 + r() * 0.4, 0.012 + r() * 0.012, 0.95);
    return {cam, ph: 0.56, sun: [0.01, 0.06], sunR: 0.052, vs: 1.5, text: () => {
      txt('AGENCY = ITERATE WITHOUT PERMISSION', M, 1215, 30, 'BarlowC6', CREAM, 0.8);
      const w = txt('第', M, 1400, 120, 'SC9'); const w2 = txt('3', M + w + 8, 1400, 200, 'BarlowC8', '#FFB347'); txt('次', M + w + w2 + 16, 1400, 120, 'SC9');
      for (const [s, x] of [['第 1 次', M], ['第 2 次', M + 190]]) { const ww = txt(s, x, 1470, 46, 'SC7', CREAM, 0.6); octx.fillStyle = CREAM; octx.globalAlpha = 0.7; octx.fillRect(x * K, 1454 * K, ww * K, 4 * K); octx.globalAlpha = 1; }
      sub('摔了，改一改，再跨');
    }};
  },
  // 3 · climax — the freeze: this side, the crowd's tools hang in the air; beyond the wall he walks on in the glitter
  () => {
    const cam = {f: 2.7, hor: 0.5, ch: 0.9, cx: 0, cz: 0, yaw: 0};
    both(cam, 0.35, 0, 46, 1, 1, (c) => side(c, {h: 1.74, ...POSES.walkB}));
    wall(cam, -14, 14, 36, 0.45);
    const xs = row(8, -3.2, 0.92);
    chain(cam, xs, 26, {});
    const r = R(3);
    xs.forEach((x, i) => both(cam, x + 0.25, 0.55 + r() * 0.5, 25.6, 1.6, 1, (c) => tool(c, i % 4), (r() - 0.5) * 2.4));
    for (let i = 0; i < 18; i++) drop(cam, -3 + r() * 6.4, 0.05 + r() * 0.25, 25.8, 0.01, 0.9);
    return {cam, ph: 0.74, sun: [0.03, 0.022], sunR: 0.058, vs: 1.4, text: () => {
      txt('工具会被替换，', M, 1240, 64, 'SC7', CREAM, 0.75);
      txt('愿景和能动性', M, 1345, 96, 'SC9'); txt('不会。', M, 1450, 96, 'SC9', '#FFB347');
      txt('“Tools get replaced. Vision and agency do not.” — Dan Koe', M, 1500, 30, 'BarlowC6', CREAM, 0.75);
      sub('工具会被替换，愿景和能动性不会');
    }};
  },
  // 4 · ending — the sun is going down; past the wall a new chain; on this side one empty place in the glitter column
  () => {
    const cam = {f: 2.4, hor: 0.5, ch: 0.9, cx: 0, cz: 0, yaw: 0};
    chain(cam, row(6, 0.9, 0.8), 44);
    both(cam, 0.3, 0, 44, 1, 1, (c) => side(c, {h: 1.74, ...POSES.lookBack}));
    wall(cam, -16, 16, 34, 0.45);
    chain(cam, row(10, -4.5, 0.9), 24, {skip: [5]});
    ring(cam, 0.0, 24, 0.35, 0.9, 4); ring(cam, 0.0, 24, 0.6, 0.45, 3);
    return {cam, ph: 0.96, sun: [0.004, -0.012], sunR: 0.06, vs: 1.4, text: () => {
      txt('墙不高。', M, 1300, 104, 'SC9');
      txt('今天，挑一件事', M, 1410, 76, 'SC9', '#FFB347');
      sub('今天就挑一件事，跨一次');
    }};
  },
];

window.render = function (t) {
  const k = Math.max(0, Math.min(SHOTS.length - 1, Math.floor(t)));
  clear();
  const r = SHOTS[k]();
  const cam = r.cam;
  draw({T: 3.0 + k, hor: cam.hor * H, fpx: cam.f * H, yaw: cam.yaw, cx: cam.cx, ch: cam.ch, sun: r.sun, sunR: r.sunR, ph: r.ph, pulse: 0, flash: 0, rays: 1, vs: r.vs}, [LF, LR, LX]);
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H);
  r.text();
};
Promise.all(['800 40px BarlowC8', '600 40px BarlowC6', '40px SC9', '40px SC7', '40px SC5'].map((f) => document.fonts.load(f, '650万次浏览未来十年最该学什么第次ABC'))).then(() => { window.render(0); window.READY = true; });
})();
