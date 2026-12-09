import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {font} from '../tutorial/theme';
import {inter, plex} from '../tutorial/fonts';
import {HostFrame} from '../tutorial/host';
import {ChainFig, GroundLine, HandChain, LineDog, LowWall, Pal, POSE, ShockFloor, StickFig, Tool} from '../tutorial/stick-kit';

// StickLab: style frames for dankoe-agency-skill (template lemo/stick-explainer) before voicing (导演方法 §三.6).
// npx remotion still src/index.ts StickLab qa/dankoe-agency-skill/sf-f0.png --props='{"shot":"f0"}'
// Palette found in the material: the article's slides' white #F2F2F2 (paper), the cover engraving's black #1E1E1F (ink)
// and its two greys #717173 / #C2C2C2; the material has no colour at all, so the one accent is the template's own
// red-orange #EB4A2A and means one thing: the person who acts without permission (agency).
export type StickShot = 'f0' | 'f1' | 'f2' | 'f3' | 'f4';
const PAL: Pal = {paper: '#F2F2F2', ink: '#1E1E1F', mute: '#717173', tint: '#C2C2C2', accent: '#EB4A2A'};
const M = 84, GY = 1340, H = 400;

const Sub: React.FC<{text: string}> = ({text}) => <div style={{position: 'absolute', left: M, top: 1420, display: 'flex', alignItems: 'center', gap: 22}}>
  <div style={{width: 7, height: 66, background: PAL.accent, borderRadius: 3}} />
  <div style={{fontFamily: font, fontWeight: 700, fontSize: 60, color: PAL.ink}}>{text}</div>
</div>;
const Kicker: React.FC<{text: string; top: number}> = ({text, top}) => <div style={{position: 'absolute', left: M, top, fontFamily: plex, fontSize: 26, letterSpacing: 3, color: PAL.mute}}>{text}</div>;
const World: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>;

const row = (n: number, x0: number, dx: number, over: Partial<ChainFig>[] = []): ChainFig[] => Array.from({length: n}, (_, i) => ({x: x0 + i * dx, ...(over[i] ?? {})}));
const all = (n: number, skip: number[] = []): [number, number][] => Array.from({length: n - 1}, (_, i) => [i, i + 1] as [number, number]).filter(([a]) => !skip.includes(a));

const Shot: React.FC<{shot: StickShot}> = ({shot}) => {
  if (shot === 'f0') {
    // frame 0 / hook: the row holding hands, one has already let go and stepped out; the number
    const figs = row(7, 110, 140, [{}, {}, {}, {}, {pose: POSE.stepUp, accent: true, x: 690}, {x: 830}, {x: 970}]);
    return <>
      <Kicker text="X 长文 · @THEDANKOE · 2026-01" top={300} />
      <div style={{position: 'absolute', left: M - 8, top: 330, fontFamily: inter, fontSize: 250, lineHeight: 1, color: PAL.ink, letterSpacing: -8}}>650<span style={{fontSize: 150}}>万+</span></div>
      <div style={{position: 'absolute', left: M, top: 600, fontFamily: font, fontWeight: 500, fontSize: 46, color: PAL.mute}}>次浏览 · 3.6 万人收藏</div>
      <div style={{position: 'absolute', left: M, top: 700, fontFamily: font, fontWeight: 900, fontSize: 78, color: PAL.ink}}>未来十年，最该学什么？</div>
      <World><GroundLine x0={60} x1={1020} gy={GY} pal={PAL} /><HandChain figs={figs} joins={[[0, 1], [1, 2], [2, 3], [5, 6]]} gy={GY} H={H} pal={PAL} /></World>
      <Sub text="一篇被看了650多万次的长文" />
    </>;
  }
  if (shot === 'f1') {
    // the answer: the row stays, the accent figure walks on; nodes it has passed turn accent
    const figs = row(4, 100, 150, [{}, {}, {}, {pose: POSE.lookBack}]);
    return <>
      <Kicker text="DAN KOE 的答案" top={300} />
      <div style={{position: 'absolute', left: M - 6, top: 330, fontFamily: inter, fontSize: 190, lineHeight: 1, color: PAL.ink, letterSpacing: -5}}>AGENCY</div>
      <div style={{position: 'absolute', left: M, top: 540, fontFamily: font, fontWeight: 900, fontSize: 96, color: PAL.accent}}>能动性</div>
      <div style={{position: 'absolute', left: M, top: 670, fontFamily: font, fontWeight: 500, fontSize: 46, color: PAL.mute}}>不是哪一项技能</div>
      <World>
        <GroundLine x0={60} x1={1020} gy={GY} pal={PAL} nodes={[{x: 650, on: true}, {x: 740, on: true}, {x: 920}, {x: 1000}]} />
        <HandChain figs={figs} joins={all(4)} gy={GY} H={H} pal={PAL} />
        <StickFig x={830} gy={GY} H={H} pose={POSE.walkA} accent pal={PAL} />
      </World>
      <Sub text="不等谁批准，自己先动" />
    </>;
  }
  if (shot === 'f2') {
    // second hook: Seligman's shuttle box — grid floor, a low wall; the dog lies down, the people sit too
    return <>
      <Kicker text="DAN KOE 引用 · 塞利格曼「习得性无助」实验" top={300} />
      <div style={{position: 'absolute', left: M, top: 350, fontFamily: font, fontWeight: 900, fontSize: 104, color: PAL.ink, lineHeight: 1.12}}>只隔一道<br />矮墙</div>
      <div style={{position: 'absolute', left: M, top: 610, fontFamily: font, fontWeight: 500, fontSize: 46, color: PAL.mute}}>它也不跳了</div>
      <World>
        <GroundLine x0={60} x1={1020} gy={GY} pal={PAL} />
        <ShockFloor x0={80} x1={700} gy={GY} pal={PAL} live={0.6} />
        <LowWall x={740} gy={GY} h={80} pal={PAL} />
        <LineDog x={420} gy={GY} s={340} pal={PAL} />
        <StickFig x={880} gy={GY} H={H} pose={POSE.lookBack} mirror accent pal={PAL} />
      </World>
      <Sub text="被电惯了的狗，面前只剩一道矮墙" />
    </>;
  }
  if (shot === 'f3') {
    // climax: the row lets go of its tools — they fall and grey; the accent figure keeps walking
    const figs = row(4, 100, 150, [{grey: true}, {grey: true}, {grey: true}, {grey: true}]);
    return <>
      <div style={{position: 'absolute', left: M, top: 300, fontFamily: font, fontWeight: 700, fontSize: 76, color: PAL.mute}}>工具会被替换，</div>
      <div style={{position: 'absolute', left: M, top: 400, fontFamily: font, fontWeight: 900, fontSize: 92, color: PAL.ink}}>愿景和<span style={{color: PAL.accent}}>能动性</span>不会。</div>
      <div style={{position: 'absolute', left: M, top: 530, fontFamily: inter, fontSize: 32, color: PAL.mute}}>“Tools get replaced. Vision and agency do not.” — Dan Koe</div>
      <World>
        <GroundLine x0={60} x1={1020} gy={GY} pal={PAL} nodes={[{x: 650, on: true}, {x: 740, on: true}]} />
        <HandChain figs={figs} joins={all(4)} gy={GY} H={H} pal={PAL} />
        <Tool kind="brush" x={110} y={1190} rot={-40} col={PAL.mute} s={84} />
        <Tool kind="camera" x={270} y={1290} rot={18} col={PAL.mute} s={84} />
        <Tool kind="wrench" x={410} y={1230} rot={70} col={PAL.mute} s={84} />
        <Tool kind="pencil" x={560} y={1305} rot={95} col={PAL.mute} s={84} />
        <StickFig x={860} gy={GY} H={420} pose={POSE.walkB} accent pal={PAL} />
      </World>
      <Sub text="工具会被替换，愿景和能动性不会" />
    </>;
  }
  // f4: the ending chain — his own six steps: a list to screenshot, and one person per step, the accent running through
  const steps = ['选一件事', '找会教它的人', '让 AI 总结', '补上你的例子', '做成提示词', '测试、改、复用'];
  const lit = 4;
  const figs = row(6, 120, 168, steps.map((_, i) => ({label: String(i + 1), accent: i < lit})));
  return <>
    <Kicker text="据 @THEDANKOE 原帖 · HOW I'VE BEEN USING AI" top={300} />
    <div style={{position: 'absolute', left: M, top: 345, fontFamily: font, fontWeight: 900, fontSize: 84, color: PAL.ink}}>他用 AI 的六步</div>
    {steps.map((t, i) => <div key={i} style={{position: 'absolute', left: M, top: 480 + i * 82, display: 'flex', alignItems: 'baseline', gap: 22, fontFamily: font, fontWeight: i < lit ? 900 : 500, fontSize: 52, color: i < lit ? PAL.ink : PAL.mute}}>
      <span style={{fontFamily: inter, fontSize: 52, width: 40, color: i < lit ? PAL.accent : PAL.tint}}>{i + 1}</span>{t}</div>)}
    <div style={{position: 'absolute', left: 640, top: 470, width: 280, transform: 'rotate(2.5deg)', boxShadow: '0 10px 30px rgba(0,0,0,0.18)', border: '8px solid #fff'}}>
      <Img src={staticFile('images/tutorials/dankoe-agency-skill/dan-ai-steps.jpg')} style={{width: '100%', display: 'block'}} />
    </div>
    <World>
      <GroundLine x0={60} x1={1020} gy={GY} pal={PAL} />
      <HandChain figs={figs} joins={all(6)} gy={GY} H={300} pal={PAL} lift={0.2} run={(lit - 1) / 5} />
    </World>
    <Sub text="补上例子，做成提示词，反复测" />
  </>;
};

export const StickLab: React.FC<{shot: StickShot}> = ({shot}) => <AbsoluteFill style={{background: PAL.paper}}>
  <Shot shot={shot} />
  <div style={{position: 'absolute', left: 866, top: 150}}><HostFrame f={0} size={150} mode="window" colors={{panel: '#FFFFFF', accent: PAL.accent, ink: PAL.ink, bg: PAL.paper}} expr="smile" /></div>
</AbsoluteFill>;
