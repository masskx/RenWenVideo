import React from 'react';

// Stick-figure kit (火柴人讲解), after lemo-opuscar's Stick-figure Explainer (lemo/stick-explainer, 2.0; STYLE.md read
// from the local clone — npm run lemo:sync — and rewritten here, no code copied): plain people of one even line weight,
// a round head sitting on the neck, every limb ONE quadratic curve whose control point is pulled towards the joint
// (never a polyline), held hands drawn as one tangent-continuous hose between two shoulders, a ground "system line",
// and one accent colour that means one thing. Everything is SVG in world coordinates; scenes place a <g> under a camera.
//   <StickFig x gy H pose={POSE.stand} accent />    a figure standing on the line y = gy, H tall
//   <HandChain figs={[...]} joins={[[0,1],…]} />    figures plus the hose between joined neighbours, an accent run
//   <LineDog x gy s />, <LowWall x gy />, <ShockFloor x0 x1 gy />, <Tool kind="brush" x y />

export type V = [number, number];
export type Pal = {paper: string; ink: string; mute: string; tint: string; accent: string};

/** Angles in radians: limbs measured from straight down (+ = towards +x), forearm / shin relative to the upper bone. */
export type Pose = {lean: number; head: number; armL: [number, number]; armR: [number, number]; legL: [number, number]; legR: [number, number]; sit?: boolean};
const d = (deg: number) => (deg * Math.PI) / 180;
export const POSE: Record<string, Pose> = {
  stand: {lean: 0, head: 0, armL: [d(-12), d(6)], armR: [d(12), d(-6)], legL: [d(-7), d(3)], legR: [d(7), d(-3)]},
  walkA: {lean: d(4), head: d(2), armL: [d(-26), d(18)], armR: [d(24), d(16)], legL: [d(-22), d(8)], legR: [d(20), d(-28)]},
  walkB: {lean: d(4), head: d(2), armL: [d(22), d(14)], armR: [d(-20), d(24)], legL: [d(18), d(-30)], legR: [d(-20), d(8)]},
  stepUp: {lean: d(8), head: d(-4), armL: [d(-34), d(24)], armR: [d(40), d(30)], legL: [d(-12), d(4)], legR: [d(26), d(-20)]},
  reach: {lean: d(6), head: d(-8), armL: [d(-14), d(8)], armR: [d(118), d(-10)], legL: [d(-9), d(4)], legR: [d(9), d(-4)]},
  sitHug: {lean: d(16), head: d(22), armL: [d(58), d(34)], armR: [d(64), d(30)], legL: [d(118), d(-68)], legR: [d(124), d(-74)], sit: true},
  slump: {lean: d(-14), head: d(26), armL: [d(-6), d(4)], armR: [d(6), d(-4)], legL: [d(-6), d(2)], legR: [d(6), d(-2)]},
  lookBack: {lean: d(-3), head: d(-14), armL: [d(-10), d(4)], armR: [d(14), d(-8)], legL: [d(-8), d(3)], legR: [d(8), d(-3)]},
};
export const mixPose = (a: Pose, b: Pose, t: number): Pose => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const m2 = (x: [number, number], y: [number, number]): [number, number] => [m(x[0], y[0]), m(x[1], y[1])];
  return {lean: m(a.lean, b.lean), head: m(a.head, b.head), armL: m2(a.armL, b.armL), armR: m2(a.armR, b.armR), legL: m2(a.legL, b.legL), legR: m2(a.legR, b.legR), sit: t < 0.5 ? a.sit : b.sit};
};

const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
const dir = (ang: number): V => [Math.sin(ang), Math.cos(ang)]; // angle from straight down
const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** One curve from root to tip bending towards the joint (k ≈ .8 of the way to passing through it). */
const limb = (p0: V, j: V, p2: V) => { const m = mid(p0, p2); const c = add(m, mul([j[0] - m[0], j[1] - m[1]], 1.6)); return `M${p0[0]},${p0[1]} Q${c[0]},${c[1]} ${p2[0]},${p2[1]}`; };

export type Joints = {hip: V; neck: V; head: V; headR: number; shL: V; shR: V; handL: V; handR: V; elL: V; elR: V; knL: V; knR: V; ftL: V; ftR: V; w: number};
/** The skeleton of a figure whose feet stand on y = gy (or who sits on it), H tall; mirror = faces left. */
export const joints = (x: number, gy: number, H: number, p: Pose, mirror = false): Joints => {
  const s = mirror ? -1 : 1;
  const lT = 0.25 * H, lS = 0.24 * H, lU = 0.17 * H, lF = 0.16 * H, torso = 0.3 * H, headR = 0.088 * H;
  const legDrop = (l: [number, number]) => lT * Math.cos(l[0]) + lS * Math.cos(l[0] + l[1]);
  const hipY = p.sit ? gy - 0.03 * H : gy - Math.max(legDrop(p.legL), legDrop(p.legR));
  const hip: V = [x, hipY];
  const neck = add(hip, [s * Math.sin(p.lean) * torso, -Math.cos(p.lean) * torso]);
  const hd = p.lean + p.head;
  const head = add(neck, [s * Math.sin(hd) * headR * 1.08, -Math.cos(hd) * headR * 1.08]);
  const sh = add(neck, [-s * Math.sin(p.lean) * 0.035 * H, Math.cos(p.lean) * 0.035 * H]);
  const arm = (a: [number, number]) => { const e = add(sh, mul([s * dir(a[0])[0], dir(a[0])[1]], lU)); const t = a[0] + a[1]; return [e, add(e, mul([s * dir(t)[0], dir(t)[1]], lF))] as [V, V]; };
  const leg = (l: [number, number]) => { const k = add(hip, mul([s * dir(l[0])[0], dir(l[0])[1]], lT)); const t = l[0] + l[1]; return [k, add(k, mul([s * dir(t)[0], dir(t)[1]], lS))] as [V, V]; };
  const [elL, handL] = arm(p.armL), [elR, handR] = arm(p.armR), [knL, ftL] = leg(p.legL), [knR, ftR] = leg(p.legR);
  const w = Math.max(3, 8 * Math.min(1.05, Math.max(0.6, Math.sqrt(H / 380))));
  return {hip, neck, head, headR, shL: sh, shR: sh, handL, handR, elL, elR, knL, knR, ftL, ftR, w};
};

export const StickFig: React.FC<{x: number; gy: number; H: number; pose?: Pose; mirror?: boolean; accent?: boolean; grey?: boolean; pal: Pal;
  hideArms?: ('L' | 'R')[]; opacity?: number; grow?: number; label?: string}> = ({x, gy, H, pose = POSE.stand, mirror, accent, grey, pal, hideArms = [], opacity = 1, grow = 1, label}) => {
  const J = joints(x, gy, H * grow, pose, mirror);
  const col = grey ? pal.tint : pal.ink;
  const w = J.w * grow;
  const spineC = add(mid(J.hip, J.neck), [(mirror ? 1 : -1) * 0.02 * H, 0]);
  return <g opacity={opacity} strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d={limb(J.hip, J.knL, J.ftL)} stroke={col} strokeWidth={w} />
    <path d={limb(J.hip, J.knR, J.ftR)} stroke={col} strokeWidth={w} />
    <path d={`M${J.hip[0]},${J.hip[1]} Q${spineC[0]},${spineC[1]} ${J.neck[0]},${J.neck[1]}`} stroke={col} strokeWidth={w} />
    {!hideArms.includes('L') && <path d={limb(J.shL, J.elL, J.handL)} stroke={col} strokeWidth={w} />}
    {!hideArms.includes('R') && <path d={limb(J.shR, J.elR, J.handR)} stroke={col} strokeWidth={w} />}
    <circle cx={J.head[0]} cy={J.head[1]} r={J.headR} fill={accent ? pal.accent : pal.paper} stroke={accent ? pal.accent : col} strokeWidth={w} />
    {label && <text x={J.head[0]} y={J.head[1] + J.headR * 0.42} textAnchor="middle" fontFamily='"RW Inter", sans-serif' fontSize={J.headR * 1.25} fill={accent ? pal.paper : col}>{label}</text>}
  </g>;
};

export type ChainFig = {x: number; pose?: Pose; accent?: boolean; grey?: boolean; mirror?: boolean; H?: number; opacity?: number; label?: string};
/**
 * A row of figures on y = gy; joins [i, j] are held hands drawn as one hose between i's right and j's left shoulder,
 * hanging (lift 0) or raised (lift 1). `run` 0–1: an accent stroke travels along every joined arm from the first figure.
 */
export const HandChain: React.FC<{figs: ChainFig[]; joins: [number, number][]; gy: number; H: number; pal: Pal; lift?: number; run?: number; runFrom?: number}> = ({figs, joins, gy, H, pal, lift = 0, run = 0, runFrom = 0}) => {
  const J = figs.map((f) => joints(f.x, gy, f.H ?? H, f.pose ?? POSE.stand, f.mirror));
  const hidden = figs.map(() => [] as ('L' | 'R')[]);
  const hoses: {a: string; b: string; ca: string; cb: string; whole: string}[] = [];
  joins.forEach(([i, j]) => {
    hidden[i].push('R'); hidden[j].push('L');
    const S1 = J[i].shR, S2 = J[j].shL, span = S2[0] - S1[0];
    const hang = 0.17 * H, up = -0.13 * H;
    const C: V = [(S1[0] + S2[0]) / 2, Math.max(S1[1], S2[1]) + hang + (up - hang) * lift];
    const a = Math.abs(span) * 0.22;
    const ca: V = [C[0] - a, C[1]], cb: V = [C[0] + a, C[1]]; // control points on one line through the clasp
    const colA = figs[i].grey ? pal.tint : pal.ink, colB = figs[j].grey ? pal.tint : pal.ink;
    hoses.push({a: `M${S1[0]},${S1[1]} Q${ca[0]},${ca[1]} ${C[0]},${C[1]}`, b: `M${C[0]},${C[1]} Q${cb[0]},${cb[1]} ${S2[0]},${S2[1]}`, ca: colA, cb: colB,
      whole: `M${S1[0]},${S1[1]} Q${ca[0]},${ca[1]} ${C[0]},${C[1]} Q${cb[0]},${cb[1]} ${S2[0]},${S2[1]}`});
  });
  const w = J[0]?.w ?? 6;
  // the accent run: each joined segment fills in order, starting at runFrom
  const segs = hoses.length, prog = run * segs;
  return <g>
    {figs.map((f, k) => <StickFig key={k} x={f.x} gy={gy} H={f.H ?? H} pose={f.pose} mirror={f.mirror} accent={f.accent} grey={f.grey} pal={pal} hideArms={hidden[k]} opacity={f.opacity} label={f.label} />)}
    <g fill="none" strokeLinecap="round" strokeWidth={w}>
      {hoses.map((h, k) => <g key={k}><path d={h.a} stroke={h.ca} /><path d={h.b} stroke={h.cb} /></g>)}
      {run > 0 && hoses.map((h, k) => { const p = Math.min(1, Math.max(0, prog - (k - runFrom))); return p > 0 ? <path key={`r${k}`} d={h.whole} pathLength={1} stroke={pal.accent} strokeDasharray={`${p} 1`} strokeWidth={w * 0.62} /> : null; })}
    </g>
  </g>;
};

/** The system line the people stand on; `nodes` are small circles on it (filled = reached). */
export const GroundLine: React.FC<{x0: number; x1: number; gy: number; pal: Pal; w?: number; nodes?: {x: number; on?: boolean}[]}> = ({x0, x1, gy, pal, w = 4, nodes = []}) => <g>
  <line x1={x0} x2={x1} y1={gy} y2={gy} stroke={pal.tint} strokeWidth={w} strokeLinecap="round" />
  {nodes.map((n, i) => <circle key={i} cx={n.x} cy={gy} r={9} fill={n.on ? pal.accent : pal.paper} stroke={n.on ? pal.accent : pal.tint} strokeWidth={4} />)}
</g>;

/** The electrified grid floor of Seligman's shuttle box, as bars under the line (drawn fresh, side view). */
export const ShockFloor: React.FC<{x0: number; x1: number; gy: number; pal: Pal; live?: number; k?: number}> = ({x0, x1, gy, pal, live = 0, k = 1}) => {
  const bars = [] as React.ReactNode[];
  for (let x = x0; x <= x1; x += 26 * k) bars.push(<line key={x} x1={x} x2={x - 14 * k} y1={gy + 6 * k} y2={gy + 30 * k} stroke={live > 0 ? pal.mute : pal.tint} strokeOpacity={live > 0 ? 0.5 + 0.5 * live : 1} strokeWidth={Math.max(2, 5 * k)} strokeLinecap="round" />);
  return <g>{bars}<line x1={x0 - 14 * k} x2={x1} y1={gy + 34 * k} y2={gy + 34 * k} stroke={pal.tint} strokeWidth={Math.max(1.5, 3 * k)} /></g>;
};

export const LowWall: React.FC<{x: number; gy: number; h?: number; pal: Pal; k?: number; col?: string}> = ({x, gy, h = 64, pal, k = 1, col}) =>
  <rect x={x - 20 * k} y={gy - h} width={40 * k} height={h} rx={5 * k} fill={pal.paper} stroke={col ?? pal.ink} strokeWidth={Math.max(2, 6 * k)} />;

/** A dog in the same even line, lying down (Seligman's dog after the shocks) or standing; s ≈ its length. */
export const LineDog: React.FC<{x: number; gy: number; s: number; pal: Pal; down?: boolean; grey?: boolean; mirror?: boolean}> = ({x, gy, s, pal, down, grey, mirror}) => {
  const c = grey ? pal.tint : pal.ink, w = Math.min(9, Math.max(4, s * 0.028)), m = mirror ? -1 : 1;
  const P = (px: number, py: number) => `${x + m * px * s},${gy - py * s}`;
  const X = (px: number) => x + m * px * s, Y = (py: number) => gy - py * s;
  if (down) return <g fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${P(-0.48, 0.04)} Q${P(-0.12, 0.46)} ${P(0.3, 0.24)}`} />{/* back */}
    <path d={`M${P(-0.3, 0.06)} Q${P(-0.16, 0.26)} ${P(0.0, 0.03)}`} />{/* folded hind leg */}
    <path d={`M${P(0.22, 0.03)} L${P(0.7, 0.03)}`} />{/* front legs along the floor */}
    <path d={`M${P(0.3, 0.24)} Q${P(0.42, 0.24)} ${P(0.5, 0.17)}`} />{/* neck */}
    <circle cx={X(0.58)} cy={Y(0.14)} r={0.095 * s} fill={pal.paper} />
    <path d={`M${P(0.66, 0.11)} L${P(0.82, 0.06)}`} />{/* snout resting on the paws */}
    <path d={`M${P(0.54, 0.23)} Q${P(0.47, 0.16)} ${P(0.5, 0.07)}`} />{/* drooping ear */}
    <path d={`M${P(-0.48, 0.04)} Q${P(-0.66, 0.0)} ${P(-0.6, 0.12)}`} />{/* tail on the floor */}
  </g>;
  // standing, cowed: one paper-filled body (so it reads as a mass at phone size), back arched, a round head hung below
  // the back with a short muzzle and a floppy ear, tail tucked under the belly
  return <g fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${P(-0.3, 0.28)} Q${P(-0.38, 0.14)} ${P(-0.3, 0)}`} /><path d={`M${P(-0.2, 0.28)} Q${P(-0.27, 0.13)} ${P(-0.19, 0)}`} />
    <path d={`M${P(0.16, 0.28)} Q${P(0.19, 0.14)} ${P(0.16, 0)}`} /><path d={`M${P(0.25, 0.3)} Q${P(0.29, 0.14)} ${P(0.26, 0)}`} />
    <path d={`M${P(-0.36, 0.38)} Q${P(-0.06, 0.56)} ${P(0.24, 0.43)} Q${P(0.34, 0.36)} ${P(0.28, 0.28)} Q${P(-0.04, 0.24)} ${P(-0.34, 0.27)} Q${P(-0.42, 0.32)} ${P(-0.36, 0.38)} Z`} fill={pal.paper} />
    <path d={`M${P(-0.37, 0.34)} Q${P(-0.42, 0.2)} ${P(-0.24, 0.2)}`} />
    <path d={`M${P(0.46, 0.33)} L${P(0.57, 0.28)} Q${P(0.61, 0.24)} ${P(0.56, 0.21)} L${P(0.44, 0.22)}`} fill={pal.paper} />
    <circle cx={X(0.41)} cy={Y(0.3)} r={0.1 * s} fill={pal.paper} />
    <circle cx={X(0.585)} cy={Y(0.25)} r={w * 0.6} fill={c} stroke="none" />
    <path d={`M${P(0.37, 0.39)} Q${P(0.29, 0.35)} ${P(0.32, 0.23)} Q${P(0.36, 0.27)} ${P(0.4, 0.33)}`} fill={pal.paper} />
  </g>;
};

/** Small line tools a figure can hold (and drop): what gets replaced. */
export const Tool: React.FC<{kind: 'brush' | 'wrench' | 'pencil' | 'camera'; x: number; y: number; s?: number; rot?: number; col: string; w?: number}> = ({kind, x, y, s = 60, rot = 0, col, w = 5}) =>
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s / 60})`} fill="none" stroke={col} strokeWidth={w * 60 / s} strokeLinecap="round" strokeLinejoin="round">
    {kind === 'brush' && <><path d="M0,30 L0,-6" /><rect x={-6} y={-16} width={12} height={10} rx={2} /><path d="M-6,-16 Q0,-40 6,-16" /></>}
    {kind === 'pencil' && <><rect x={-6} y={-24} width={12} height={46} rx={2} /><path d="M-6,22 L0,34 L6,22" /></>}
    {kind === 'wrench' && <><path d="M0,30 L0,-8" /><path d="M-12,-26 Q-14,-8 0,-8 Q14,-8 12,-26 M-12,-26 L-5,-18 M12,-26 L5,-18" /></>}
    {kind === 'camera' && <><rect x={-22} y={-14} width={44} height={30} rx={5} /><circle cx={0} cy={1} r={9} /><path d="M-8,-14 L-4,-20 L6,-20 L9,-14" /></>}
  </g>;
