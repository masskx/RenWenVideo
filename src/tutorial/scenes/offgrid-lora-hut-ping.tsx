// 《山里没网，怎么把一个信号传到 3 公里外？》 on lemo/pen-plotter (lemo-opuscar, MIT code; see pages/offgrid-lora-hut-ping/).
// The whole picture is one page film: pages/offgrid-lora-hut-ping/film (three.js, the template's plotter drawing the sheet
// in time with the voice), rendered with scripts/page-render.mjs to public/video/offgrid-lora-hut-ping/film.mp4. Every scene
// here only plays its stretch of that film under the captions and adds the plotter's sounds.
import React from 'react';
import {Img, OffthreadVideo, staticFile} from 'remotion';
import {plex, serif} from '../fonts';
import type {CoverRatio} from '../types';
import {Scene} from '../paper';
import {SfxEvent} from '../ui';
import TL from '../../../tutorials/offgrid-lora-hut-ping.timeline.json';

const FILM = staticFile('video/offgrid-lora-hut-ping/film.mp4');
const startOf = (id: string) => TL.scenes.find((s) => s.id === id)?.startFrame ?? 0;
const F = (s: number) => Math.round(s * 30);

const make = (id: string, sfx?: (cue: (n: string, fb?: number) => number) => SfxEvent[]): Scene => {
  const S: Scene = () => null;
  S.backdrop = () => <OffthreadVideo src={FILM} muted trimBefore={startOf(id)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920}} />;
  if (sfx) S.sfx = (cue) => sfx(cue);
  return S;
};

// The time points match the film page's time map (film/main.js): the rewind starts 0.78 s before 'how', the gripper closes
// about 0.4 s into 'how', the red line starts 0.33 s into 'ridge', the six jumps of red dots run from 1.25 s into 'ping'.
const hookLen = (startOf('how') - startOf('hook')) / 30;
export const offgridLoraHutPingScenes: Record<string, Scene> = {
  'lora.hook': make('hook', () => [{at: F(hookLen - .78), kind: 'whoosh', gain: .18}]),
  'lora.how': make('how', () => [{at: F(.42), kind: 'clack', gain: .22}, {at: F(1.0), kind: 'tap', gain: .14}]),
  'lora.profile': make('profile'),
  'lora.ridge': make('ridge', () => [{at: F(.33), kind: 'marker', gain: .26}]),
  'lora.nodes': make('nodes', () => [{at: F(.7), kind: 'tap', gain: .14}]),
  'lora.ping': make('ping', () => [
    ...Array.from({length: 6}, (_, k) => ({at: F(1.25 + k * .216 + .06), kind: 'tick', gain: .16})),
    {at: F(3.46), kind: 'chime', gain: .22},   // 「马上就收到了」 (caption 3 starts at 3.46 s)
  ]),
  'lora.clouds': make('clouds'),
  'lora.limit': make('limit', (cue) => [{at: cue('b', F(3.78)), kind: 'marker', gain: .18}]),   // cues are frames
  'lora.next': make('next'),
  'lora.end': make('end'),
};

/* ---------- cover poster (封面.md §〇·五): the signature shot — the terrain stood up along home → hut, the red line of
   sight over the ridge, the pen resting by 「收到 ✓」 — rendered by the film page itself (?poster=1, ss=2) to
   public/images/offgrid-lora-hut-ping/poster-<ratio>.jpg; the headline sits in the dark of the room above the sheet. */
const PK = {paper: '#F1ECDF', red: '#CC221A', dim: '#A79E8C'};
const PLATE: Record<CoverRatio, {src: string; dy: number; head: number; size: number; sup: number}> = {
  '3:4': {src: 'poster-3x4.jpg', dy: 150, head: 84, size: 104, sup: 336},
  '6:7': {src: 'poster-6x7.jpg', dy: 130, head: 70, size: 96, sup: 306},
  '9:16': {src: 'poster-9x16.jpg', dy: 120, head: 170, size: 118, sup: 470},
};
export const LoraPoster: React.FC<{ratio: CoverRatio; w: number; h: number}> = ({ratio, h}) => {
  const L = PLATE[ratio];
  return <div style={{position: 'absolute', inset: 0, width: 1080, height: h, overflow: 'hidden', background: '#000'}}>
    <Img src={staticFile(`images/offgrid-lora-hut-ping/${L.src}`)} style={{position: 'absolute', left: 0, top: L.dy, width: 1080, height: h}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: L.dy, height: 90, background: 'linear-gradient(180deg, #000, #0000)'}} />
    <div style={{position: 'absolute', left: 64, top: L.head, fontFamily: serif, fontWeight: 900, fontSize: L.size, lineHeight: 1.12, color: PK.paper, letterSpacing: 2}}>
      <div>山里没网</div>
      <div><span style={{position: 'relative', display: 'inline-block'}}>3公里
        <svg width={L.size * 2.3} height={28} style={{position: 'absolute', left: 0, bottom: -18}} viewBox="0 0 230 28">
          <path d="M4 18 C 60 8, 140 6, 226 12" stroke={PK.red} strokeWidth={7} fill="none" strokeLinecap="round" /></svg>
      </span>外收到了</div>
    </div>
    <div style={{position: 'absolute', left: 68, top: L.sup, fontFamily: serif, fontWeight: 700, fontSize: 40, color: PK.dim, letterSpacing: 2}}>一块 LoRa 模块 · 一张剖面图</div>
    <div style={{position: 'absolute', right: 48, bottom: 40, fontFamily: plex, fontSize: 22, color: PK.dim, textAlign: 'right', lineHeight: 1.5, opacity: .9}}>868 MHz · 3.05 km<br />地形示意 · 据 Jakob Maier 原文重绘</div>
  </div>;
};
export const LORA_POSTERS: Record<string, React.FC<{ratio: CoverRatio; w: number; h: number}>> = {'lora.poster': LoraPoster};
