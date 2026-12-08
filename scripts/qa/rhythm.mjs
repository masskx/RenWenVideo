// Rhythm (节奏体检): measure how often a finished film changes, the way rea-video / HyperFrames reverse-any-video /
// OpenMontage break down a reference before remaking it (docs/video-craft/学习/X热门项目-2026-12.md).
// Works on our own films and on any reference mp4 (a downloaded top post in our niche), so the two can be compared
// in numbers instead of by feel.
//   node scripts/qa/rhythm.mjs <id|path.mp4> [<id|path.mp4> ...] [--event=0.03] [--cut=0.25] [--json]
// Our films move by camera and reveal more than by hard cut, so cuts alone undercount: a "visual event" is a peak in
// ffmpeg's per-frame scene score above --event (a reveal, a stamp, a swap, a cut), at least 0.3 s after the previous one.
// Per film: length, hard cuts (> --cut), events per 10 s, events in the hook window (0–3 s), the longest span without an
// event, frozen spans ≥ 2 s (nothing moves: the "static > 2 s" rule), and loudness of the first second.
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const val = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const refs = args.filter((a) => !a.startsWith('--'));
if (!refs.length) throw new Error('usage: node scripts/qa/rhythm.mjs <id|path.mp4> [...] [--scene=0.25] [--json]');
const eventT = Number(val('event', 0.03)), cutT = Number(val('cut', 0.25));

const resolve = (ref) => {
  if (ref.endsWith('.mp4') && existsSync(path.resolve(root, ref))) return path.resolve(root, ref);
  const v = path.join(root, 'douyin', ref, 'video.mp4');
  if (existsSync(v)) return v;
  throw new Error(`not found: ${ref}`);
};
const run = (a) => {
  // ffmpeg writes filter logs to stderr: merge it into stdout
  const r = execFileSync('bash', ['-c', `ffmpeg -hide_banner -nostats ${a} 2>&1 || true`], {encoding: 'utf8', maxBuffer: 1 << 28});
  return r;
};
const q = (s) => `'${s.replaceAll("'", "'\\''")}'`;

const measure = (ref) => {
  const file = resolve(ref);
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {encoding: 'utf8'}).trim());
  // one pass at low resolution: every frame's scene score with its time
  const log = run(`-i ${q(file)} -vf "scale=270:480,select='gte(scene,0)',metadata=print:key=lavfi.scene_score" -an -f null -`);
  const times = [...log.matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1]));
  const scores = [...log.matchAll(/scene_score=([\d.]+)/g)].map((m) => Number(m[1]));
  const n = Math.min(times.length, scores.length);
  const cuts = [], events = [];
  for (let i = 1; i < n - 1; i++) {
    const s = scores[i], t = times[i];
    if (s > cutT) cuts.push(t);
    if (s > eventT && s >= scores[i - 1] && s >= scores[i + 1] && (!events.length || t - events.at(-1) >= 0.3)) events.push(t);
  }
  const fz = run(`-i ${q(file)} -vf "scale=270:480,freezedetect=n=-55dB:d=2" -an -f null -`);
  const starts = [...fz.matchAll(/freeze_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const lens = [...fz.matchAll(/freeze_duration: ([\d.]+)/g)].map((m) => Number(m[1]));
  // a freeze still open at the end has no duration line: close it at the end of the film
  while (lens.length < starts.length) lens.push(dur - starts[lens.length]);
  const freezes = starts.map((s, i) => ({at: +s.toFixed(1), len: +lens[i].toFixed(1)})).filter((f) => f.at < dur - 1.2); // ignore the end card hold
  const marks = [0, ...events, dur];
  let gap = 0, gapAt = 0;
  for (let i = 1; i < marks.length; i++) if (marks[i] - marks[i - 1] > gap) { gap = marks[i] - marks[i - 1]; gapAt = marks[i - 1]; }
  const loud = run(`-t 1 -i ${q(file)} -af ebur128 -f null -`);
  const lufs = loud.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.match(/-?[\d.]+/)?.[0];
  return {
    film: ref, seconds: +dur.toFixed(1), cuts: cuts.length, events: events.length, eventsPer10s: +(events.length / dur * 10).toFixed(1),
    hookEvents: events.filter((t) => t < 3).length, longestNoEvent: +gap.toFixed(1), longestNoEventAt: +gapAt.toFixed(1),
    frozen: freezes, frozenSeconds: +freezes.reduce((s, f) => s + f.len, 0).toFixed(1), firstSecondLUFS: lufs ? Number(lufs) : null,
  };
};

const rows = refs.map(measure);
if (args.includes('--json')) console.log(JSON.stringify(rows, null, 2));
else {
  console.log(['film', 's', 'cuts', 'events', '/10s', 'in 0–3s', 'longest quiet', 'frozen ≥2s', '1st-s LUFS'].join('\t'));
  for (const r of rows) console.log([r.film, r.seconds, r.cuts, r.events, r.eventsPer10s, r.hookEvents, `${r.longestNoEvent}s @${r.longestNoEventAt}`,
    r.frozen.length ? `${r.frozenSeconds}s (${r.frozen.map((f) => `${f.len}@${f.at}`).join(' ')})` : '0', r.firstSecondLUFS].join('\t'));
}
