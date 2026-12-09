import React, {useLayoutEffect, useRef} from 'react';
import {joints, Pose, POSE, V} from './stick-kit';

// Engrave kit: a Doré-style engraved world drawn on canvas (template lemo/engraving's rules, our own code):
// tone is made of lines, never fills; every line swells and tapers (width × (0.2 + 0.8·sin(πu)^0.7));
// families switch on by tone (≈ .12 / .5 / .76); figures are ink silhouettes with a paper halo; colour is a
// transparent wash that arrives as an event (only the person who acts).
// Usage: <Engraving w h draw={(ctx) => { hatchSky(ctx, ...); ... }} />

export type Tone = (x: number, y: number) => number; // 0 = paper (light) … 1 = darkest
export const INK = '#141210', PAPER = '#F3F1EC';

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const sstep = smooth;

/** One family of engraved lines. `line(i)` gives sample points (and normals) of the i-th line; width follows the tone. */
const family = (ctx: CanvasRenderingContext2D, lines: V[][], tone: Tone, on: number, full: number, maxW: number, seed: number) => {
  ctx.fillStyle = INK;
  lines.forEach((pts, li) => {
    // cut each line into burin strokes of 50–170 px, each swelling and tapering
    let k = 0;
    while (k < pts.length - 2) {
      const len = 12 + Math.floor(hash(seed + li * 31.7 + k) * 30);
      const seg = pts.slice(k, Math.min(pts.length, k + len));
      k += len - 1 + (hash(seed + li + k * 3.1) < 0.12 ? 2 : 0); // occasional small gap between strokes
      if (seg.length < 3) continue;
      const top: V[] = [], bot: V[] = [];
      let any = false;
      seg.forEach((p, j) => {
        const u = j / (seg.length - 1);
        const t = tone(p[0], p[1]);
        const a = smooth(on, full, t);
        const swell = 0.2 + 0.8 * Math.pow(Math.sin(Math.PI * u), 0.7);
        const w = maxW * (a + 0.5 * smooth(0.86, 1, t)) * (t > 0.9 ? 1 : swell) * (0.85 + 0.3 * hash(seed + li * 7.3 + k)); // the deepest tone closes up into solid ink
        if (w > 0.25) any = true;
        const q = seg[Math.min(seg.length - 1, j + 1)], r = seg[Math.max(0, j - 1)];
        const dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1;
        const nx = -dy / L, ny = dx / L;
        top.push([p[0] + nx * w / 2, p[1] + ny * w / 2]);
        bot.push([p[0] - nx * w / 2, p[1] - ny * w / 2]);
      });
      if (!any) continue;
      ctx.beginPath();
      ctx.moveTo(top[0][0], top[0][1]);
      top.forEach((p) => ctx.lineTo(p[0], p[1]));
      for (let j = bot.length - 1; j >= 0; j--) ctx.lineTo(bot[j][0], bot[j][1]);
      ctx.closePath();
      ctx.fill();
    }
  });
};

/** Sky: concentric arcs round the light (like the vortex on Dan Koe's cover), plus two crossing diagonal families. */
export const engraveSky = (ctx: CanvasRenderingContext2D, W: number, Hh: number, light: V, tone: Tone, s = 7) => {
  const arcs: V[][] = [];
  const maxR = Math.hypot(Math.max(light[0], W - light[0]), Math.max(light[1], Hh - light[1]));
  for (let r = s * 2, i = 0; r < maxR; r += s, i++) {
    const pts: V[] = [];
    const wob = 4 * hash(i);
    for (let a = 0; a < Math.PI * 2; a += 4 / r) {
      const rr = r + wob * Math.sin(a * 3 + i * 0.7) + 2.5 * Math.sin(a * 11 + i);
      const p: V = [light[0] + Math.cos(a) * rr * 1.15, light[1] + Math.sin(a) * rr * 0.92];
      if (p[0] < -10 || p[0] > W + 10 || p[1] < -10 || p[1] > Hh + 2) { if (pts.length > 2) arcs.push(pts.splice(0)); else pts.length = 0; continue; }
      pts.push(p);
    }
    if (pts.length > 2) arcs.push(pts);
  }
  family(ctx, arcs, tone, 0.1, 0.62, s * 0.78, 1);
  family(ctx, diagonals(W, Hh, 34, s * 1.25), tone, 0.5, 0.92, s * 0.55, 2);
  family(ctx, diagonals(W, Hh, -52, s * 1.4), tone, 0.76, 1, s * 0.5, 3);
};
const diagonals = (W: number, Hh: number, deg: number, s: number, y0 = 0): V[][] => {
  const a = (deg * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  const out: V[][] = [];
  const D = Math.hypot(W, Hh - y0);
  for (let o = -D; o < D; o += s) {
    const pts: V[] = [];
    for (let t = -D; t < D; t += 4) {
      const p: V = [W / 2 + nx * o + dx * t, (y0 + Hh) / 2 + ny * o + dy * t];
      if (p[0] >= -4 && p[0] <= W + 4 && p[1] >= y0 - 4 && p[1] <= Hh + 4) pts.push(p);
    }
    if (pts.length > 2) out.push(pts);
  }
  return out;
};
/** Ground: horizontal furrows from y0 down, closer together near the horizon, plus one crossing family. */
export const engraveGround = (ctx: CanvasRenderingContext2D, W: number, y0: number, y1: number, tone: Tone, s = 7) => {
  const rows: V[][] = [];
  for (let y = y0 + 3, i = 0; y < y1; y += s * (0.75 + 0.5 * (y - y0) / (y1 - y0)), i++) {
    const pts: V[] = [];
    for (let x = -6; x <= W + 6; x += 4) pts.push([x, y + 0.8 * Math.sin(x / 140 + i * 1.3)]);
    rows.push(pts);
  }
  family(ctx, rows, tone, 0.1, 0.7, s * 0.8, 4);
  family(ctx, diagonals(W, y1, 12, s * 1.6, y0), tone, 0.72, 1, s * 0.5, 5);
};

// ---- figures: the stick rig filled out into ink silhouettes ----
const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const ctrl = (p0: V, j: V, p2: V): V => { const m = mid(p0, p2); return [m[0] + (j[0] - m[0]) * 1.6, m[1] + (j[1] - m[1]) * 1.6]; };
export type Fig = {x: number; gy: number; H: number; pose?: Pose; mirror?: boolean; lit?: boolean; holdL?: boolean; holdR?: boolean};
const figPath = (ctx: CanvasRenderingContext2D, f: Fig, grow: number) => {
  const J = joints(f.x, f.gy, f.H, f.pose ?? POSE.stand, f.mirror);
  const lw = 0.056 * f.H + grow;
  const q = (a: V, j: V, b: V, w: number) => { const c = ctrl(a, j, b); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]); ctx.stroke(); };
  q(J.hip, J.knL, J.ftL, lw); q(J.hip, J.knR, J.ftR, lw);
  ctx.lineWidth = 0.085 * f.H + grow; ctx.beginPath(); ctx.moveTo(J.hip[0], J.hip[1]); ctx.lineTo(J.neck[0], J.neck[1]); ctx.stroke();
  if (!f.holdL) q(J.shL, J.elL, J.handL, lw * 0.9);
  if (!f.holdR) q(J.shR, J.elR, J.handR, lw * 0.9);
  ctx.beginPath(); ctx.arc(J.head[0], J.head[1], 0.092 * f.H + grow / 2, 0, Math.PI * 2); ctx.fill();
  return J;
};
/** A figure: paper halo, then ink (or, lit: a warm wash that spills past an ink contour). */
export const drawFig = (ctx: CanvasRenderingContext2D, f: Fig, wash = '#D8642C') => {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = PAPER; ctx.fillStyle = PAPER; figPath(ctx, f, 12);
  if (f.lit) {
    ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = wash; ctx.fillStyle = wash; figPath(ctx, f, 7); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = wash; ctx.fillStyle = wash; figPath(ctx, f, 16); ctx.restore();
    return;
  }
  ctx.strokeStyle = INK; ctx.fillStyle = INK; figPath(ctx, f, 0);
};
/** Held hands between neighbours: one thick hose from shoulder to shoulder through the clasp. */
export const drawChain = (ctx: CanvasRenderingContext2D, figs: Fig[], joinAll = true) => {
  figs.forEach((f, i) => { if (joinAll) { f.holdL = i > 0; f.holdR = i < figs.length - 1; } });
  const hoses = figs.slice(0, -1).map((f, i) => {
    const a = joints(f.x, f.gy, f.H, f.pose ?? POSE.stand, f.mirror), b = joints(figs[i + 1].x, figs[i + 1].gy, figs[i + 1].H, figs[i + 1].pose ?? POSE.stand, figs[i + 1].mirror);
    const S1 = a.shR, S2 = b.shL, C: V = [(S1[0] + S2[0]) / 2, Math.max(S1[1], S2[1]) + 0.17 * f.H], k = Math.abs(S2[0] - S1[0]) * 0.22;
    return {S1, S2, C, k, w: 0.05 * f.H};
  });
  const hose = (grow: number, col: string) => { ctx.strokeStyle = col; ctx.lineCap = 'round'; hoses.forEach((h) => { ctx.lineWidth = h.w + grow; ctx.beginPath(); ctx.moveTo(h.S1[0], h.S1[1]); ctx.quadraticCurveTo(h.C[0] - h.k, h.C[1], h.C[0], h.C[1]); ctx.quadraticCurveTo(h.C[0] + h.k, h.C[1], h.S2[0], h.S2[1]); ctx.stroke(); }); };
  hose(10, PAPER);
  figs.forEach((f) => { ctx.strokeStyle = PAPER; ctx.fillStyle = PAPER; ctx.lineCap = 'round'; figPath(ctx, f, 12); });
  hose(0, INK);
  figs.forEach((f) => drawFig(ctx, f));
};

/** The low wall: a block whose top face catches the light and whose face is cut in vertical hatching. */
export const drawWall = (ctx: CanvasRenderingContext2D, x0: number, x1: number, gy: number, h: number, depth = 10) => {
  ctx.fillStyle = PAPER; ctx.fillRect(x0 - 6, gy - h - depth - 6, x1 - x0 + 12, h + depth + 10);
  ctx.fillStyle = INK;
  for (let x = x0; x < x1; x += 5) { const w = 2.4 + 1.2 * hash(x); ctx.fillRect(x, gy - h + 3, w, h - 3); }
  ctx.fillRect(x0, gy - h - depth, x1 - x0, 3); ctx.fillRect(x0, gy - h, x1 - x0, 3);
  ctx.fillRect(x0, gy - h - depth, 3, h + depth); ctx.fillRect(x1 - 3, gy - h - depth, 3, h + depth);
};

/** A canvas the size of the frame; `draw` paints it once per render. */
export const Engraving: React.FC<{w: number; h: number; draw: (ctx: CanvasRenderingContext2D) => void; style?: React.CSSProperties}> = ({w, h, draw, style}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = PAPER; ctx.fillRect(0, 0, w, h);
    draw(ctx);
  });
  return <canvas ref={ref} width={w} height={h} style={{position: 'absolute', left: 0, top: 0, width: w, height: h, ...style}} />;
};
