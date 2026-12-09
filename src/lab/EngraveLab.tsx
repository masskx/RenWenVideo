import React from 'react';
import {AbsoluteFill} from 'remotion';
import {font} from '../tutorial/theme';
import {plex, serif} from '../tutorial/fonts';
import {drawChain, drawFig, drawWall, engraveGround, engraveSky, Engraving, Fig, INK, PAPER, sstep, Tone} from '../tutorial/engrave-kit';
import {POSE, V} from '../tutorial/stick-kit';

// EngraveLab: style frames for dankoe-agency-skill v3 (template lemo/engraving), the look taken from the material
// itself — Dan Koe's cover is a Doré-style engraving (black line fields swirling round a light).
// npx remotion still src/index.ts EngraveLab qa/dankoe-agency-skill/sf-e0.png --props='{"shot":"e0"}'
export type EngraveShot = 'e0' | 'e1' | 'e2';
const W = 1080, H = 1920, M = 84, WASH = '#D8642C';

const Txt: React.FC<{top: number; size: number; children: React.ReactNode; weight?: number; col?: string; fam?: string; ls?: number}> = ({top, size, children, weight = 900, col = PAPER, fam = serif, ls = 0}) =>
  <div style={{position: 'absolute', left: M, top, fontFamily: fam, fontWeight: weight, fontSize: size, color: col, lineHeight: 1.08, letterSpacing: ls, textShadow: '0 0 18px rgba(20,18,16,0.9), 0 0 4px rgba(20,18,16,0.9)'}}>{children}</div>;
const Sub: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: M, top: 1462, display: 'flex', alignItems: 'center', gap: 22}}>
  <div style={{width: 7, height: 64, background: WASH, borderRadius: 3}} />
  <div style={{fontFamily: font, fontWeight: 700, fontSize: 58, color: PAPER, textShadow: '0 0 14px rgba(20,18,16,0.95)'}}>{text}</div>
</div>;

// the world: a light low on the horizon beyond a low wall; the sky darkens away from it into the swirl
const world = (light: V, hz: number) => {
  const sky: Tone = (x, y) => {
    const d = Math.hypot((x - light[0]) / 1.15, (y - light[1]) / 0.92);
    const t = 0.03 + 0.97 * Math.pow(sstep(90, 1150, d), 0.8);
    return Math.max(t, 0.94 * sstep(920, 720, y)); // the title block sits on near-solid ink; the swirl shows through
  };
  const ground: Tone = (x, y) => {
    const near = sstep(hz, H, y);
    const path = Math.exp(-((x - light[0]) ** 2) / (2 * (90 + 260 * near) ** 2)) * (1 - near) * 0.55; // the light's path on the ground
    const band = Math.max(sstep(1425, 1450, y) * (1 - sstep(1545, 1570, y)), 0.9 * sstep(1545, 1640, y)); // the caption sits on solid ink; below it (platform UI) the ground stays deep and calm
    return Math.min(1, Math.max(band, 0.5 + 0.48 * near - path));
  };
  return {sky, ground};
};
const row = (n: number, x0: number, dx: number, gy: number, h: number): Fig[] => Array.from({length: n}, (_, i) => ({x: x0 + i * dx, gy, H: h}));

const Shot: React.FC<{shot: EngraveShot}> = ({shot}) => {
  if (shot === 'e0') {
    // frame 0 / hook: a crowd holding hands faces a light beyond a low wall; one has let go and walked ahead, in colour
    const L: V = [560, 1190], HZ = 1190;
    const {sky, ground} = world(L, HZ);
    return <>
      <Engraving w={W} h={H} draw={(ctx) => {
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HZ); ctx.clip(); engraveSky(ctx, W, HZ, L, sky); ctx.restore();
        engraveGround(ctx, W, HZ, H, ground);
        drawWall(ctx, -10, W + 10, 1230, 28, 8);
        drawChain(ctx, row(7, 0, 185, 1268, 165));
        drawFig(ctx, {x: 560, gy: 1312, H: 250, pose: POSE.walkA, lit: true}, WASH);
        const front = row(7, -20, 175, 1412, 360);
        drawChain(ctx, front.slice(0, 3)); drawChain(ctx, front.slice(4));
      }} />
      <Txt top={250} size={26} weight={500} fam={plex} ls={3}>X 长文 · @THEDANKOE · 2026-01</Txt>
      <Txt top={290} size={250}>650<span style={{fontSize: 140}}>万+</span></Txt>
      <Txt top={575} size={44} weight={500} fam={font}>次浏览 · 3.6 万人收藏</Txt>
      <Txt top={665} size={84}>未来十年，<br />最该学什么？</Txt>
      <Sub text="一篇被看了650多万次的长文" />
    </>;
  }
  if (shot === 'e1') {
    // the dog, then the crowd: the same low wall, the same shocked ground — nobody crosses
    const L: V = [760, 1180], HZ = 1180;
    const {sky, ground} = world(L, HZ);
    return <>
      <Engraving w={W} h={H} draw={(ctx) => {
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HZ); ctx.clip(); engraveSky(ctx, W, HZ, L, sky); ctx.restore();
        engraveGround(ctx, W, HZ, H, (x, y) => Math.min(1, ground(x, y) + 0.12 * Math.max(0, Math.sin(x / 9)) * sstep(HZ, 1300, y) * (1 - sstep(1380, 1420, y))));
        drawWall(ctx, -10, W + 10, 1226, 28, 8);
        drawChain(ctx, row(7, 0, 185, 1264, 165));
        drawChain(ctx, row(7, -20, 175, 1412, 360));
      }} />
      <Txt top={250} size={26} weight={500} fam={plex} ls={3}>DAN KOE：社会对多数人做的，就是这件事</Txt>
      <Txt top={300} size={130}>只隔一道<br />矮墙</Txt>
      <Txt top={600} size={44} weight={500} fam={font}>THE DEFAULT PATH · 默认的路</Txt>
      <Sub text="明明跨得过去，连想都不去想" />
    </>;
  }
  // e2 climax: this side, the crowd's tools fall; beyond the wall he walks into the light, in colour
  const L: V = [800, 1150], HZ = 1150;
  const {sky, ground} = world(L, HZ);
  return <>
    <Engraving w={W} h={H} draw={(ctx) => {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, HZ); ctx.clip(); engraveSky(ctx, W, HZ, L, sky); ctx.restore();
      engraveGround(ctx, W, HZ, H, ground);
      drawFig(ctx, {x: 800, gy: 1196, H: 230, pose: POSE.walkB, lit: true}, WASH);
      drawWall(ctx, -10, W + 10, 1236, 28, 8);
      drawChain(ctx, row(7, 0, 185, 1272, 165));
      drawChain(ctx, row(7, -20, 175, 1412, 360));
      // the tools, falling from the front row: small engraved silhouettes, turning
      const tools: [number, number, number][] = [[60, 1300, -40], [225, 1360, 25], [380, 1330, 70], [540, 1388, 100], [700, 1350, -15], [860, 1392, 60]];
      ctx.fillStyle = INK; ctx.strokeStyle = PAPER;
      tools.forEach(([x, y, r], i) => {
        ctx.save(); ctx.translate(x + 40, y); ctx.rotate((r * Math.PI) / 180);
        ctx.lineWidth = 6; ctx.beginPath();
        if (i % 3 === 0) { ctx.rect(-26, -17, 52, 34); } else if (i % 3 === 1) { ctx.rect(-6, -34, 12, 68); } else { ctx.rect(-5, -30, 10, 46); ctx.rect(-14, -42, 28, 14); }
        ctx.stroke(); ctx.fill(); ctx.restore();
      });
    }} />
    <Txt top={270} size={72} weight={700} col="#BDB8AE">工具会被替换，</Txt>
    <Txt top={370} size={100}>愿景和<span style={{color: WASH}}>能动性</span><br />不会。</Txt>
    <Txt top={615} size={32} weight={500} fam={font} col="#BDB8AE">“Tools get replaced. Vision and agency do not.” — Dan Koe</Txt>
    <Sub text="工具会被替换，愿景和能动性不会" />
  </>;
};

export const EngraveLab: React.FC<{shot: EngraveShot}> = ({shot}) => <AbsoluteFill style={{background: PAPER}}>
  <Shot shot={shot} />
</AbsoluteFill>;
