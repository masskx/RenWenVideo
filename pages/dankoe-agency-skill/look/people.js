// Silhouette cast for dankoe-agency-skill (template lemo/silhouette-rhythm; our own shapes, not the demo's flamingos).
// Every shape is drawn in local metres, y up, feet on y = 0, as one filled black contour (the template's rule:
// the figure is one black shape, everything is in the contour). Limbs are tapered capsules so people read as people,
// not puppets (template pitfall "puppet humans"): proportions by head heights, a few hair shapes for variety.
window.CAST = (function () {
  const TAU = Math.PI * 2;
  // a tapered capsule from a (width wa) to b (width wb)
  function cap(ctx, a, b, wa, wb) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6, nx = -dy / L, ny = dx / L;
    ctx.beginPath();
    ctx.moveTo(a[0] + nx * wa / 2, a[1] + ny * wa / 2); ctx.lineTo(b[0] + nx * wb / 2, b[1] + ny * wb / 2);
    ctx.lineTo(b[0] - nx * wb / 2, b[1] - ny * wb / 2); ctx.lineTo(a[0] - nx * wa / 2, a[1] - ny * wa / 2); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(a[0], a[1], wa / 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(b[0], b[1], wb / 2, 0, TAU); ctx.fill();
  }
  // two-bone IK: root r, target t, bone lengths l1 l2, bend side +1 / -1 → elbow / knee point
  function ik(r, t, l1, l2, side) {
    let dx = t[0] - r[0], dy = t[1] - r[1], d = Math.hypot(dx, dy);
    const dd = Math.min(d, l1 + l2 - 1e-4); const a = Math.atan2(dy, dx);
    const c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd))));
    return [r[0] + Math.cos(a + side * c) * l1, r[1] + Math.sin(a + side * c) * l1];
  }
  function head(ctx, c, h, hair, face) {
    ctx.beginPath(); ctx.ellipse(c[0], c[1], 0.058 * h, 0.068 * h, 0, 0, TAU); ctx.fill();
    if (hair === 1) { ctx.beginPath(); ctx.arc(c[0] - face * 0.03 * h, c[1] + 0.07 * h, 0.03 * h, 0, TAU); ctx.fill(); }        // bun
    if (hair === 2) { ctx.beginPath(); ctx.ellipse(c[0], c[1] - 0.02 * h, 0.066 * h, 0.08 * h, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); } // long hair
    if (hair === 3) { ctx.beginPath(); ctx.ellipse(c[0], c[1] + 0.05 * h, 0.07 * h, 0.03 * h, 0, 0, TAU); ctx.fill(); }         // cap brim / thick hair
  }
  /** A person seen from the front (a row holding hands). handL / handR: local targets for the hands, or null (hang). */
  function front(ctx, P) {
    const h = P.h || 1.75, hair = P.hair || 0, sway = P.sway || 0;
    const hip = [sway * 0.02 * h, 0.52 * h], sh = 0.118 * h, shY = 0.815 * h;
    const nk = [hip[0] + sway * 0.015 * h, shY + 0.03 * h];
    // legs
    const ftL = [-0.07 * h + (P.step || 0) * 0.04 * h, 0], ftR = [0.07 * h, 0];
    const hpL = [hip[0] - 0.052 * h, hip[1]], hpR = [hip[0] + 0.052 * h, hip[1]];
    const knL = ik(hpL, ftL, 0.25 * h, 0.25 * h, -1), knR = ik(hpR, ftR, 0.25 * h, 0.25 * h, 1);
    cap(ctx, hpL, knL, 0.09 * h, 0.065 * h); cap(ctx, knL, ftL, 0.065 * h, 0.042 * h);
    cap(ctx, hpR, knR, 0.09 * h, 0.065 * h); cap(ctx, knR, ftR, 0.065 * h, 0.042 * h);
    // torso: shoulders to hips, slightly waisted
    ctx.beginPath();
    ctx.moveTo(nk[0] - sh, shY); ctx.quadraticCurveTo(nk[0] - sh * 1.02, shY + 0.02 * h, nk[0] - sh * 0.98, shY - 0.03 * h);
    ctx.lineTo(nk[0] + sh * 0.98, shY - 0.03 * h); ctx.quadraticCurveTo(nk[0] + sh * 1.02, shY + 0.02 * h, nk[0] + sh, shY);
    ctx.quadraticCurveTo(hip[0] + 0.07 * h, 0.66 * h, hip[0] + 0.095 * h, hip[1] - 0.01 * h);
    ctx.lineTo(hip[0] - 0.095 * h, hip[1] - 0.01 * h);
    ctx.quadraticCurveTo(hip[0] - 0.07 * h, 0.66 * h, nk[0] - sh, shY); ctx.closePath(); ctx.fill();
    // neck and head
    cap(ctx, [nk[0], shY - 0.02 * h], [nk[0], 0.875 * h], 0.05 * h, 0.045 * h);
    head(ctx, [nk[0] + sway * 0.01 * h, 0.925 * h], h, hair, 1);
    // arms: to a held hand or hanging
    const shL = [nk[0] - sh * 0.92, shY - 0.02 * h], shR = [nk[0] + sh * 0.92, shY - 0.02 * h];
    const hL = P.handL || [shL[0] - 0.03 * h, 0.44 * h], hR = P.handR || [shR[0] + 0.03 * h, 0.44 * h];
    const elL = ik(shL, hL, 0.18 * h, 0.17 * h, 1), elR = ik(shR, hR, 0.18 * h, 0.17 * h, -1);
    cap(ctx, shL, elL, 0.058 * h, 0.045 * h); cap(ctx, elL, hL, 0.045 * h, 0.034 * h);
    cap(ctx, shR, elR, 0.058 * h, 0.045 * h); cap(ctx, elR, hR, 0.045 * h, 0.034 * h);
    ctx.beginPath(); ctx.arc(hL[0], hL[1], 0.024 * h, 0, TAU); ctx.arc(hR[0], hR[1], 0.024 * h, 0, TAU); ctx.fill();
  }
  /** A person in profile facing +x (face −1 flips). Angles in radians from straight down, + forward:
   *  {lean, head, armB:[upper, fore], armF, legB:[thigh, shin], legF}; `hipUp` lifts the body (a jump). */
  function side(ctx, P) {
    const h = P.h || 1.75, lean = P.lean || 0;
    const leg = (a) => { const k = [Math.sin(a[0]) * 0.25 * h, -Math.cos(a[0]) * 0.25 * h]; const t = a[0] + a[1]; return [k, [k[0] + Math.sin(t) * 0.25 * h, k[1] - Math.cos(t) * 0.25 * h]]; };
    const lB = leg(P.legB || [0, 0]), lF = leg(P.legF || [0, 0]);
    const drop = Math.max(-lB[1][1], -lF[1][1]);
    const hip = [0, (P.hipUp || 0) + drop];
    const at = (o) => [hip[0] + o[0], hip[1] + o[1]];
    const kB = at(lB[0]), fB = at(lB[1]), kF = at(lF[0]), fF = at(lF[1]);
    const foot = (k, f) => { const dx = f[0] - k[0], dy = f[1] - k[1], L = Math.hypot(dx, dy); const fx = -dy / L, fy = dx / L; const toe = [f[0] + fx * 0.075 * h * (fx > 0 ? 1 : -1) * 0 + 0.07 * h, f[1] + 0.005 * h]; cap(ctx, f, toe, 0.042 * h, 0.03 * h); };
    // back limbs first (the contour merges anyway)
    cap(ctx, hip, kB, 0.1 * h, 0.066 * h); cap(ctx, kB, fB, 0.066 * h, 0.042 * h); foot(kB, fB);
    const nk = [hip[0] + Math.sin(lean) * 0.3 * h, hip[1] + Math.cos(lean) * 0.3 * h];
    const arm = (a) => { const sh = [nk[0], nk[1] - 0.03 * h]; const e = [sh[0] + Math.sin(a[0]) * 0.18 * h, sh[1] - Math.cos(a[0]) * 0.18 * h]; const t = a[0] + a[1]; return [sh, e, [e[0] + Math.sin(t) * 0.17 * h, e[1] - Math.cos(t) * 0.17 * h]]; };
    const aB = arm(P.armB || [0, 0]);
    cap(ctx, aB[0], aB[1], 0.056 * h, 0.044 * h); cap(ctx, aB[1], aB[2], 0.044 * h, 0.032 * h);
    // torso in profile: chest forward, back straight
    ctx.beginPath();
    const ux = Math.sin(lean), uy = Math.cos(lean), px = uy, py = -ux; // up and forward
    const P0 = (u, f) => [hip[0] + ux * u * h + px * f * h, hip[1] + uy * u * h + py * f * h];
    const pts = [P0(0, -0.07), P0(0.12, -0.07), P0(0.26, -0.065), P0(0.31, -0.03), P0(0.31, 0.035), P0(0.24, 0.075), P0(0.12, 0.05), P0(0, 0.06)];
    ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const m = [(pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2]; ctx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], m[0], m[1]); }
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); ctx.closePath(); ctx.fill();
    cap(ctx, hip, kF, 0.1 * h, 0.066 * h); cap(ctx, kF, fF, 0.066 * h, 0.042 * h); foot(kF, fF);
    // neck, head with a nose (profile reads by the nose and chin)
    const hd = lean + (P.head || 0);
    const hc = [nk[0] + Math.sin(hd) * 0.1 * h, nk[1] + Math.cos(hd) * 0.1 * h];
    cap(ctx, [nk[0], nk[1] - 0.01 * h], [nk[0] + Math.sin(hd) * 0.05 * h, nk[1] + Math.cos(hd) * 0.05 * h], 0.05 * h, 0.045 * h);
    head(ctx, hc, h, P.hair || 0, -1);
    const fx = Math.cos(hd), fy = -Math.sin(hd);
    ctx.beginPath(); ctx.moveTo(hc[0] + fx * 0.05 * h, hc[1] + fy * 0.05 * h + 0.01 * h); ctx.lineTo(hc[0] + fx * 0.078 * h - 0.004 * h, hc[1] + fy * 0.078 * h - 0.006 * h);
    ctx.lineTo(hc[0] + fx * 0.05 * h, hc[1] - 0.02 * h); ctx.closePath(); ctx.fill();
    const aF = arm(P.armF || [0, 0]);
    cap(ctx, aF[0], aF[1], 0.056 * h, 0.044 * h); cap(ctx, aF[1], aF[2], 0.044 * h, 0.032 * h);
    ctx.beginPath(); ctx.arc(aF[2][0], aF[2][1], 0.024 * h, 0, TAU); ctx.fill();
  }
  const d = (x) => (x * Math.PI) / 180;
  const POSES = {
    walkA: {lean: d(5), head: d(-2), armB: [d(-28), d(14)], armF: [d(26), d(22)], legB: [d(-24), d(12)], legF: [d(24), d(-6)]},
    walkB: {lean: d(5), head: d(-2), armB: [d(24), d(20)], armF: [d(-22), d(12)], legB: [d(20), d(-34)], legF: [d(-20), d(10)]},
    leap: {lean: d(14), head: d(-6), armB: [d(-60), d(30)], armF: [d(70), d(40)], legB: [d(-40), d(70)], legF: [d(60), d(-80)], hipUp: 0.42},
    fall: {lean: d(-38), head: d(-30), armB: [d(-120), d(30)], armF: [d(130), d(-20)], legB: [d(40), d(20)], legF: [d(80), d(-10)], hipUp: 0.25},
    stand: {lean: 0, head: 0, armB: [d(-6), d(4)], armF: [d(6), d(4)], legB: [d(-4), d(2)], legF: [d(4), d(-2)]},
    lookBack: {lean: d(-2), head: d(-10), armB: [d(-8), d(4)], armF: [d(8), d(6)], legB: [d(-6), d(2)], legF: [d(8), d(-2)]},
  };
  /** A dog in profile, cowering: back arched, head hung, tail tucked. Length ≈ 1 m. */
  function dog(ctx, s) {
    s = s || 1;
    const P = (x, y) => [x * s, y * s];
    ctx.beginPath();
    const body = [P(-0.42, 0.42), P(-0.1, 0.6), P(0.26, 0.5), P(0.36, 0.38), P(0.3, 0.28), P(-0.05, 0.27), P(-0.38, 0.28), P(-0.46, 0.35)];
    ctx.moveTo(body[0][0], body[0][1]); for (let i = 1; i <= body.length; i++) { const a = body[i - 1], b = body[i % body.length]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } ctx.closePath(); ctx.fill();
    cap(ctx, P(-0.34, 0.32), P(-0.42, 0.14), 0.1 * s, 0.07 * s); cap(ctx, P(-0.42, 0.14), P(-0.33, 0), 0.07 * s, 0.05 * s);
    cap(ctx, P(-0.24, 0.3), P(-0.3, 0.14), 0.09 * s, 0.065 * s); cap(ctx, P(-0.3, 0.14), P(-0.22, 0), 0.065 * s, 0.05 * s);
    cap(ctx, P(0.2, 0.32), P(0.22, 0), 0.08 * s, 0.05 * s); cap(ctx, P(0.3, 0.34), P(0.33, 0), 0.08 * s, 0.05 * s);
    cap(ctx, P(0.28, 0.46), P(0.44, 0.34), 0.13 * s, 0.1 * s);               // neck, hung low
    ctx.beginPath(); ctx.ellipse(0.49 * s, 0.31 * s, 0.1 * s, 0.085 * s, -0.4, 0, TAU); ctx.fill(); // skull
    cap(ctx, P(0.52, 0.29), P(0.66, 0.21), 0.085 * s, 0.06 * s);              // muzzle, pointing down
    ctx.beginPath(); ctx.moveTo(0.44 * s, 0.38 * s); ctx.quadraticCurveTo(0.36 * s, 0.33 * s, 0.4 * s, 0.22 * s); ctx.lineTo(0.47 * s, 0.33 * s); ctx.closePath(); ctx.fill(); // ear flat
    cap(ctx, P(-0.44, 0.38), P(-0.48, 0.24), 0.05 * s, 0.04 * s); cap(ctx, P(-0.48, 0.24), P(-0.3, 0.2), 0.04 * s, 0.03 * s); // tail tucked
  }
  /** Tools the crowd holds and drops (what gets replaced): brush, camera, wrench, pencil; ~0.3 m. */
  function tool(ctx, kind) {
    if (kind === 0) { cap(ctx, [0, -0.16], [0, 0.06], 0.035, 0.03); ctx.beginPath(); ctx.moveTo(-0.035, 0.06); ctx.quadraticCurveTo(0, 0.22, 0.035, 0.06); ctx.fill(); }
    if (kind === 1) { ctx.beginPath(); ctx.roundRect(-0.13, -0.08, 0.26, 0.16, 0.02); ctx.fill(); ctx.fillRect(-0.05, 0.08, 0.1, 0.04); }
    if (kind === 2) { cap(ctx, [0, -0.17], [0, 0.08], 0.04, 0.04); ctx.beginPath(); ctx.arc(0, 0.12, 0.06, Math.PI * 0.15, Math.PI * 1.85, true); ctx.fill(); }
    if (kind === 3) { ctx.fillRect(-0.02, -0.15, 0.04, 0.24); ctx.beginPath(); ctx.moveTo(-0.02, -0.15); ctx.lineTo(0, -0.2); ctx.lineTo(0.02, -0.15); ctx.fill(); }
  }
  return {front, side, POSES, dog, tool, cap};
})();
