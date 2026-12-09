import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {font} from '../tutorial/theme';
import {inter, plex} from '../tutorial/fonts';
import {ChainFig, GroundLine, HandChain, LineDog, LowWall, Pal, POSE, ShockFloor, StickFig, Tool} from '../tutorial/stick-kit';

// StickLab: style frames for dankoe-agency-skill (template lemo/stick-explainer) before voicing (导演方法 §三.6).
// npx remotion still src/index.ts StickLab qa/dankoe-agency-skill/sf-g0.png --props='{"shot":"g0"}'
// Palette found in the material: the article's slides' white #F2F2F2 (paper), the cover engraving's black #1E1E1F (ink)
// and its two greys #717173 / #C2C2C2; the material has no colour at all, so the one accent is the template's own
// red-orange #EB4A2A and means one thing: the person who acts without permission (agency).
// v2 (2026-12-09, after the user found v1 inadequate): one world and one motif — a knee-high wall in front of a crowd
// seen in depth. The dog won't jump it, the crowd won't step over it, one person tries, falls, tries again, crosses,
// and a new chain forms on the far side; the last frame leaves an empty place at the wall.
export type StickShot = 'g0' | 'g1' | 'g2' | 'g3' | 'g4' | 'g5';
const PAL: Pal = {paper: '#F2F2F2', ink: '#1E1E1F', mute: '#717173', tint: '#C2C2C2', accent: '#EB4A2A'};
const M = 84, GY = 1340, H = 400, HZ = 880, VX = 540;

const Sub: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: M, top: 1420, display: 'flex', alignItems: 'center', gap: 22}}>
  <div style={{width: 7, height: 66, background: PAL.accent, borderRadius: 3}} />
  <div style={{fontFamily: font, fontWeight: 700, fontSize: 60, color: PAL.ink}}>{text}</div>
</div>;
const Kicker: React.FC<{text: string; top: number}> = ({text, top}) => <div style={{position: 'absolute', left: M, top, fontFamily: plex, fontSize: 26, letterSpacing: 3, color: PAL.mute}}>{text}</div>;
const World: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>;
const all = (n: number, skip: number[] = []): [number, number][] => Array.from({length: n - 1}, (_, i) => [i, i + 1] as [number, number]).filter(([a]) => !skip.includes(a));

// one-point perspective: a row at depth k (1 = front) stands on gy(k) and is k times the size, x pulled towards VX
const gyAt = (k: number) => HZ + (GY - HZ) * k;
const xAt = (x: number, k: number) => VX + (x - VX) * k;
/** A row of the crowd at depth k: people holding hands from the left edge to `to` (world x, front-row units). */
const CrowdRow: React.FC<{k: number; to: number; wall?: number; floor?: boolean; from?: number; tools?: boolean}> = ({k, to, wall, floor, from, tools}) => {
  const x0 = from ?? VX - (VX + 40) / k; // reach the left edge of the screen at every depth
  const figs: ChainFig[] = [];
  for (let x = x0; x <= to; x += 150) figs.push({x: xAt(x, k), grey: k < 0.75});
  const gy = gyAt(k), op = k >= 0.75 ? 1 : 0.35 + 0.65 * k;
  return <g opacity={op}>
    {floor && <ShockFloor x0={xAt(x0, k)} x1={xAt((wall ?? to) - 30, k)} gy={gy} pal={PAL} k={k} live={0.4} />}
    {wall !== undefined && <LowWall x={xAt(wall, k)} gy={gy} h={105 * k} k={k} pal={PAL} col={k < 0.75 ? PAL.mute : PAL.ink} />}
    <HandChain figs={figs} joins={all(figs.length)} gy={gy} H={H * k} pal={PAL} />
    {tools && figs.map((f, i) => <Tool key={i} kind={(['brush', 'camera', 'wrench', 'pencil'] as const)[i % 4]} x={f.x + 40 * k} y={gy - 0.42 * H * k} s={70 * k} rot={i % 2 ? 30 : -20} col={PAL.mute} />)}
  </g>;
};
const DEPTHS = [0.13, 0.2, 0.32, 0.52];
/** The wall seen in depth: a thin line joining the wall tops of every row back to the horizon. */
const WallLine: React.FC<{wall: number}> = ({wall}) => <line x1={xAt(wall, 1)} y1={gyAt(1) - 105} x2={xAt(wall, 0.1)} y2={gyAt(0.1) - 9} stroke={PAL.tint} strokeWidth={3} strokeDasharray="2 12" strokeLinecap="round" />;

const Shot: React.FC<{shot: StickShot}> = ({shot}) => {
  if (shot === 'g0') {
    // frame 0 / hook: a crowd in rows to the horizon, all holding hands; in the front row one has already let go
    const front: ChainFig[] = [{x: 40}, {x: 180}, {x: 320}, {x: 460}, {x: 660, pose: POSE.stepUp, accent: true}, {x: 820}, {x: 960}, {x: 1100}];
    return <>
      <Kicker text="X 长文 · @THEDANKOE · 2026-01" top={260} />
      <div style={{position: 'absolute', left: M - 8, top: 290, fontFamily: inter, fontSize: 250, lineHeight: 1, color: PAL.ink, letterSpacing: -8}}>650<span style={{fontSize: 150}}>万+</span></div>
      <div style={{position: 'absolute', left: M, top: 560, fontFamily: font, fontWeight: 500, fontSize: 46, color: PAL.mute}}>次浏览 · 3.6 万人收藏</div>
      <div style={{position: 'absolute', left: M, top: 650, fontFamily: font, fontWeight: 900, fontSize: 78, color: PAL.ink}}>未来十年，最该学什么？</div>
      <World>
        {DEPTHS.map((k) => <CrowdRow key={k} k={k} to={VX + (VX + 40) / k} />)}
        <GroundLine x0={0} x1={1080} gy={GY} pal={PAL} />
        <HandChain figs={front} joins={[[0, 1], [1, 2], [2, 3], [5, 6], [6, 7]]} gy={GY} H={H} pal={PAL} />
      </World>
      <Sub text="一篇被看了650多万次的长文" />
    </>;
  }
  if (shot === 'g1') {
    // the reveal: the dog at the wall pulls back to the crowd behind it, on the same floor, before the same wall
    const WX = 820;
    return <>
      <Kicker text="DAN KOE：社会对多数人做的，就是这件事" top={260} />
      <div style={{position: 'absolute', left: M, top: 310, fontFamily: font, fontWeight: 900, fontSize: 120, color: PAL.ink, lineHeight: 1.1}}>只隔一道<br />矮墙</div>
      <div style={{position: 'absolute', left: M, top: 590, fontFamily: font, fontWeight: 500, fontSize: 46, color: PAL.mute}}>THE DEFAULT PATH · 默认的路</div>
      <World>
        <WallLine wall={WX} />
        {DEPTHS.map((k) => <CrowdRow key={k} k={k} to={WX - 110} wall={WX} floor />)}
        <GroundLine x0={0} x1={1080} gy={GY} pal={PAL} />
        <ShockFloor x0={40} x1={WX - 40} gy={GY} pal={PAL} live={0.8} />
        <LowWall x={WX} gy={GY} h={105} pal={PAL} />
        <LineDog x={470} gy={GY} s={420} pal={PAL} />
      </World>
      <Sub text="明明跨得过去，连想都不去想" />
    </>;
  }
  if (shot === 'g2') {
    // iterate: two failed tries left as grey traces at the wall; the third stands on it
    const WX = 640, h = 105;
    return <>
      <Kicker text="AGENCY = 不等批准，一次次地试" top={260} />
      <div style={{position: 'absolute', left: M - 6, top: 290, fontFamily: inter, fontSize: 230, lineHeight: 1, color: PAL.ink, letterSpacing: -6}}>第<span style={{color: PAL.accent}}>3</span>次</div>
      <div style={{position: 'absolute', left: M, top: 540, display: 'flex', gap: 26, fontFamily: font, fontWeight: 700, fontSize: 50, color: PAL.mute}}>
        <span style={{textDecoration: 'line-through'}}>第 1 次</span><span style={{textDecoration: 'line-through'}}>第 2 次</span></div>
      <World>
        {DEPTHS.map((k) => <CrowdRow key={k} k={k} to={WX - 110} wall={WX} floor />)}
        <GroundLine x0={0} x1={1080} gy={GY} pal={PAL} nodes={[{x: 760, on: true}, {x: 880}, {x: 1000}]} />
        <ShockFloor x0={40} x1={WX - 40} gy={GY} pal={PAL} live={0.4} />
        <StickFig x={430} gy={GY} H={H} pose={POSE.sitHug} grey pal={PAL} />
        <StickFig x={540} gy={GY} H={H} pose={POSE.slump} grey pal={PAL} />
        <LowWall x={WX} gy={GY} h={h} pal={PAL} />
        <StickFig x={WX + 10} gy={GY - h} H={H} pose={POSE.stepUp} accent pal={PAL} />
      </World>
      <Sub text="摔了，改一改，再跨" />
    </>;
  }
  if (shot === 'g3') {
    // climax: behind the wall the crowd drops its tools; past it, he walks on
    const WX = 600;
    const front: ChainFig[] = [{x: 60, grey: true}, {x: 200, grey: true}, {x: 340, grey: true}, {x: 480, grey: true}];
    return <>
      <div style={{position: 'absolute', left: M, top: 280, fontFamily: font, fontWeight: 700, fontSize: 76, color: PAL.mute}}>工具会被替换，</div>
      <div style={{position: 'absolute', left: M, top: 380, fontFamily: font, fontWeight: 900, fontSize: 92, color: PAL.ink}}>愿景和<span style={{color: PAL.accent}}>能动性</span>不会。</div>
      <div style={{position: 'absolute', left: M, top: 510, fontFamily: inter, fontSize: 32, color: PAL.mute}}>“Tools get replaced. Vision and agency do not.” — Dan Koe</div>
      <World>
        <WallLine wall={WX} />
        {DEPTHS.map((k) => <CrowdRow key={k} k={k} to={WX - 110} wall={WX} tools />)}
        <GroundLine x0={0} x1={1080} gy={GY} pal={PAL} nodes={[{x: 720, on: true}, {x: 820, on: true}, {x: 1000}]} />
        <HandChain figs={front} joins={all(4)} gy={GY} H={H} pal={PAL} />
        <Tool kind="brush" x={70} y={1250} rot={-60} col={PAL.mute} s={84} />
        <Tool kind="camera" x={215} y={1318} rot={14} col={PAL.mute} s={84} />
        <Tool kind="wrench" x={350} y={1300} rot={84} col={PAL.mute} s={84} />
        <Tool kind="pencil" x={495} y={1322} rot={92} col={PAL.mute} s={84} />
        <LowWall x={WX} gy={GY} h={105} pal={PAL} />
        <StickFig x={900} gy={GY} H={420} pose={POSE.walkB} accent pal={PAL} />
      </World>
      <Sub text="工具会被替换，愿景和能动性不会" />
    </>;
  }
  if (shot === 'g4') {
    // his own six steps: past the wall a new chain forms, one person per step, the accent running through
    const steps = ['选一件事', '找会教它的人', '让 AI 总结', '补上你的例子', '做成提示词', '测试、改、复用'];
    const lit = 4, WX = 110;
    const figs = Array.from({length: 6}, (_, i) => ({x: 230 + i * 152, label: String(i + 1), accent: i < lit}));
    return <>
      <Kicker text="据 @THEDANKOE 原帖 · HOW I'VE BEEN USING AI" top={260} />
      <div style={{position: 'absolute', left: M, top: 300, fontFamily: font, fontWeight: 900, fontSize: 84, color: PAL.ink}}>他用 AI 的六步</div>
      {steps.map((t, i) => <div key={i} style={{position: 'absolute', left: M, top: 430 + i * 74, display: 'flex', alignItems: 'baseline', gap: 22, fontFamily: font, fontWeight: i < lit ? 900 : 500, fontSize: 50, color: i < lit ? PAL.ink : PAL.mute}}>
        <span style={{fontFamily: inter, fontSize: 50, width: 40, color: i < lit ? PAL.accent : PAL.tint}}>{i + 1}</span>{t}</div>)}
      <div style={{position: 'absolute', left: 650, top: 430, width: 270, transform: 'rotate(2.5deg)', boxShadow: '0 10px 30px rgba(0,0,0,0.18)', border: '8px solid #fff'}}>
        <Img src={staticFile('images/tutorials/dankoe-agency-skill/dan-ai-steps.jpg')} style={{width: '100%', display: 'block'}} />
      </div>
      <World>
        {DEPTHS.slice(1).map((k) => <CrowdRow key={k} k={k} to={WX + 40} wall={WX + 140} />)}
        <GroundLine x0={0} x1={1080} gy={GY} pal={PAL} />
        <LowWall x={WX} gy={GY} h={105} pal={PAL} />
        <HandChain figs={figs} joins={all(6)} gy={GY} H={330} pal={PAL} lift={0.2} run={(lit - 1) / 5} />
      </World>
      <Sub text="补上例子，做成提示词，反复测" />
    </>;
  }
  // g5 ending: pull back — the crowd on one side, the new chain on the other, one empty place at the wall
  const WX = 470, k = 0.62, gy = GY;
  const chain = Array.from({length: 4}, (_, i) => ({x: 640 + i * 105, accent: i === 0, label: i === 0 ? undefined : String(i)}));
  return <>
    <div style={{position: 'absolute', left: M, top: 300, fontFamily: font, fontWeight: 900, fontSize: 110, color: PAL.ink, lineHeight: 1.12}}>墙不高。</div>
    <div style={{position: 'absolute', left: M, top: 450, fontFamily: font, fontWeight: 900, fontSize: 78, color: PAL.accent}}>今天，挑一件事</div>
    <World>
      <WallLine wall={WX} />
      {[0.13, 0.2, 0.32, 0.45].map((kk) => <CrowdRow key={kk} k={kk} to={WX - 110} wall={WX} />)}
      <GroundLine x0={0} x1={1080} gy={gy} pal={PAL} nodes={[{x: 560, on: true}, {x: 1040}]} />
      <HandChain figs={[{x: 70, grey: true}, {x: 175, grey: true}, {x: 280, grey: true}]} joins={all(3)} gy={gy} H={H * k} pal={PAL} />
      <g strokeDasharray="3 14"><StickFig x={385} gy={gy} H={H * k} pose={POSE.stepUp} pal={{...PAL, ink: PAL.accent}} /></g>
      <LowWall x={WX} gy={gy} h={105 * k} k={k} pal={PAL} />
      <HandChain figs={chain} joins={all(4)} gy={gy} H={H * k} pal={PAL} run={1} />
    </World>
    <Sub text="今天就挑一件事，跨一次" />
  </>;
};

export const StickLab: React.FC<{shot: StickShot}> = ({shot}) => <AbsoluteFill style={{background: PAL.paper}}>
  <Shot shot={shot} />
</AbsoluteFill>;
