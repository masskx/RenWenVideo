// Lemo-Opuscar, latest (模板库最新版): keep a local, git-ignored clone of github.com/lemomo-ai/lemo-opuscar in
// .cache/lemo-opuscar so the planning tools see every style it has now (99 in 2.0.0), not only the 59 in the pinned
// snapshot (docs/video-craft/prompt-library/vendor/lemomo-ai__lemo-opuscar/<pinned>).
//   npm run lemo:sync            # clone, or fast-forward to the newest commit; prints what changed since the last sync
//   npm run lemo:sync -- --check # only say whether the clone exists and how old it is (doctor uses this)
// Why a local clone and not a snapshot: from 2.0.0 (2026-11-12) its docs (every *.md, STYLE.md and DEMO.md included)
// are CC BY-NC 4.0, plus a permission to read, follow and adapt them to make our own films (commercial included) — but
// not to share them beyond the people working on a film. This repository is public, so the 2.0 docs stay out of git:
// read them here, write what we learn in our own words. Code (core/, tools/, demos) stays MIT; snapshots made before
// 2.0.0 keep the licence they were published under. Credit: "Lemo-Opuscar by Lemomo (LemoLab)", link above.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const LEMO_DIR = path.join(REPO, '.cache', 'lemo-opuscar');
const URL = 'https://github.com/lemomo-ai/lemo-opuscar';
const git = (...a) => execFileSync('git', ['-C', LEMO_DIR, ...a], {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
const styles = () => fs.readdirSync(path.join(LEMO_DIR, 'styles')).filter((s) => fs.existsSync(path.join(LEMO_DIR, 'styles', s, 'STYLE.md')));

if (import.meta.url === `file://${process.argv[1]}`) {
  const have = fs.existsSync(path.join(LEMO_DIR, '.git'));
  if (process.argv.includes('--check')) {
    if (!have) { console.log('missing'); process.exit(1); }
    console.log(`${git('log', '-1', '--format=%h %cs')} · ${styles().length} styles`);
    process.exit(0);
  }
  let before = null, beforeStyles = [];
  if (have) {
    before = git('rev-parse', 'HEAD');
    beforeStyles = styles();
    // shallow clone: fetch the tip and move to it (the clone holds no local work)
    execFileSync('git', ['-C', LEMO_DIR, 'fetch', '-q', '--depth', '50', 'origin', 'HEAD'], {stdio: 'inherit'});
    git('reset', '-q', '--hard', 'FETCH_HEAD');
  } else {
    fs.mkdirSync(path.dirname(LEMO_DIR), {recursive: true});
    // LFS objects (films, stills) are not needed for reading styles
    execFileSync('git', ['clone', '-q', '--depth', '50', URL, LEMO_DIR], {stdio: 'inherit', env: {...process.env, GIT_LFS_SKIP_SMUDGE: '1'}});
  }
  const now = git('rev-parse', 'HEAD');
  const version = JSON.parse(fs.readFileSync(path.join(LEMO_DIR, 'package.json'), 'utf8')).version;
  console.log(`lemo-opuscar ${version} @ ${now.slice(0, 7)} (${git('log', '-1', '--format=%cs')}) · ${styles().length} styles · ${path.relative(REPO, LEMO_DIR)}`);
  if (before && before !== now) {
    console.log(`\nchanged since ${before.slice(0, 7)}:`);
    try { console.log(git('log', '--format=  %h %cs %s', `${before}..${now}`)); } catch { console.log('  (older than the shallow history)'); }
    const added = styles().filter((s) => !beforeStyles.includes(s));
    if (added.length) console.log(`\nnew styles: ${added.join(', ')}`);
  } else if (before) console.log('already up to date');
  console.log('\n许可：2.0 起文档 CC BY-NC 4.0 + 做自己片子的使用许可；只在本地读，不提交（.cache/ 已忽略）。');
}
