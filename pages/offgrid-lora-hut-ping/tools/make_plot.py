# plot.json for 《山里没网》: every pen stroke on the sheet, in plotting order (sheet mm, y down).
# Engine and stroke format: lemo-opuscar styles/pen-plotter (MIT, © 2026 SecondFirst Pty Ltd t/a LemoLab); the lettering
# helpers below follow its demo/tools/textlib.py. The drawing itself is ours:
#  - terrain: invented (labelled 地形示意 on the sheet); along the line A→B it follows the author's published profile;
#  - profile: redrawn from Jakob Maier's "Path profile 868 MHz · 3.05 km" chart (values read off the chart, approximate).
# Run: python3 -I pages/offgrid-lora-hut-ping/tools/make_plot.py   → pages/offgrid-lora-hut-ping/look/plot.json
import os, re, math, html, json
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.varLib.instancer import instantiateVariableFont

HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
FONTS = os.path.join(REPO, 'public', 'fonts'); CACHE = os.path.join(REPO, '.cache', 'offgrid-fonts'); os.makedirs(CACHE, exist_ok=True)
OUT = os.path.join(HERE, '..', 'look', 'plot.json')
BLACK, OCHRE, BLUE, RED = 0, 1, 2, 3
SHW, SHH = 280, 460

# ---------------- lettering (after lemo-opuscar pen-plotter demo/tools/textlib.py, MIT)
def _svgpath(d, tol=8.0):
    toks = re.findall(r'[MmLlHhVvCcSsQqTtZzAa]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?', d)
    i = 0; cmd = None; x = y = sx = sy = 0.0; out = []; cur = None; lc = lq = None
    def num():
        nonlocal i; v = float(toks[i]); i += 1; return v
    def bez(p0, p1, p2, p3):
        L = math.dist(p0, p1) + math.dist(p1, p2) + math.dist(p2, p3); n = max(2, int(L / tol))
        for k in range(1, n + 1):
            t = k / n; u = 1 - t
            cur.append((u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0], u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1]))
    while i < len(toks):
        if re.match(r'[A-Za-z]', toks[i]): cmd = toks[i]; i += 1
        rel = cmd.islower(); C = cmd.upper()
        if C == 'M':
            nx, ny = num(), num()
            if rel: nx += x; ny += y
            x, y = nx, ny; sx, sy = x, y; cur = [(x, y)]; out.append(cur); cmd = 'l' if rel else 'L'; lc = lq = None
        elif C == 'L':
            nx, ny = num(), num()
            if rel: nx += x; ny += y
            x, y = nx, ny; cur.append((x, y)); lc = lq = None
        elif C == 'H': x = num() + (x if rel else 0); cur.append((x, y)); lc = lq = None
        elif C == 'V': y = num() + (y if rel else 0); cur.append((x, y)); lc = lq = None
        elif C in 'CS':
            if C == 'C': x1, y1 = num(), num()
            else: x1, y1 = (2 * x - lc[0], 2 * y - lc[1]) if lc else (x, y)
            x2, y2, nx, ny = num(), num(), num(), num()
            if rel:
                if C == 'C': x1 += x; y1 += y
                x2 += x; y2 += y; nx += x; ny += y
            bez((x, y), (x1, y1), (x2, y2), (nx, ny)); lc = (x2, y2); lq = None; x, y = nx, ny
        elif C in 'QT':
            if C == 'Q': qx, qy = num(), num()
            else: qx, qy = (2 * x - lq[0], 2 * y - lq[1]) if lq else (x, y)
            nx, ny = num(), num()
            if rel:
                if C == 'Q': qx += x; qy += y
                nx += x; ny += y
            bez((x, y), (x + 2/3*(qx-x), y + 2/3*(qy-y)), (nx + 2/3*(qx-nx), ny + 2/3*(qy-ny)), (nx, ny)); lq = (qx, qy); lc = None; x, y = nx, ny
        elif C == 'Z':
            if cur and cur[-1] != (sx, sy): cur.append((sx, sy))
            x, y = sx, sy; lc = lq = None
        else: raise ValueError(cmd)
    return [p for p in out if len(p) >= 2]

_REL = {}
def relief():
    if _REL: return _REL
    s = open(os.path.join(FONTS, 'ReliefSingleLine.svg'), encoding='utf-8').read()
    for m in re.finditer(r'<glyph\b([^>]*)/?>', s, re.S):
        a = m.group(1); u = re.search(r'unicode="([^"]*)"', a); adv = re.search(r'horiz-adv-x="([^"]*)"', a); d = re.search(r'\sd="([^"]*)"', a)
        if not u: continue
        ch = html.unescape(u.group(1))
        if len(ch) == 1: _REL[ch] = {'adv': float(adv.group(1)) if adv else 280.0, 'paths': _svgpath(d.group(1)) if d else []}
    return _REL

_F = {}
def font(w):
    if w in _F: return _F[w]
    cache = os.path.join(CACHE, f'NotoSansSC-{w}.otf')
    if not os.path.exists(cache):
        f = instantiateVariableFont(TTFont(os.path.join(FONTS, 'NotoSansSC-VF.otf')), {'wght': w}); f.save(cache)
    f = TTFont(cache); _F[w] = (f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm); return _F[w]

class Flat(BasePen):
    def __init__(self, gs, tol): super().__init__(gs); self.c = []; self.cur = None; self.tol = tol
    def _moveTo(self, p): self.cur = [p]; self.c.append(self.cur)
    def _lineTo(self, p): self.cur.append(p)
    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]; n = max(2, int((math.dist(p0, p1) + math.dist(p1, p2) + math.dist(p2, p3)) / self.tol))
        for k in range(1, n + 1):
            t = k / n; u = 1 - t
            self.cur.append((u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0], u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1]))
    def _qCurveToOne(self, p1, p2):
        p0 = self.cur[-1]; n = max(2, int((math.dist(p0, p1) + math.dist(p1, p2)) / self.tol))
        for k in range(1, n + 1):
            t = k / n; u = 1 - t
            self.cur.append((u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]))
    def _closePath(self):
        if self.cur and self.cur[0] != self.cur[-1]: self.cur.append(self.cur[0])
    _endPath = _closePath

def is_cjk(ch): return '⺀' <= ch <= '鿿' or '　' <= ch <= '〿' or '＀' <= ch <= '￯'

def glyph(ch, w):
    if is_cjk(ch):
        gs, cmap, upm = font(w); g = gs[cmap[ord(ch)]]; p = Flat(gs, upm / 140); g.draw(p)
        return g.width / upm, [[(x / upm, y / upm) for x, y in c] for c in p.c if len(c) > 2]
    R = relief()
    if ch == ' ': return (R[' ']['adv'] / 1000 if ' ' in R else .28), []
    g = R.get(ch) or R['?']
    return g['adv'] / 1000, [[(x / 1000, y / 1000) for x, y in pth] for pth in g['paths']]

def text(s, x, y, em, align='left', rot=0.0, w=100, cjk_scale=1.0, track=0.0):
    """One line of lettering; (x, y) = baseline anchor (mm, y down). → list of polylines, bbox."""
    items = []; px = 0.0
    for ch in s:
        adv, polys = glyph(ch, w); sc = em * (cjk_scale if is_cjk(ch) else 1.0)
        items.append((px, sc, polys)); px += adv * sc + track * em
    width = px - track * em
    ox = {'left': 0, 'center': -width / 2, 'right': -width}[align]; ca, sa = math.cos(rot), math.sin(rot)
    out = []
    for gx0, sc, polys in items:
        for poly in polys:
            pts = []
            for gx, gy in poly:
                lx = ox + gx0 + gx * sc; ly = -gy * sc
                pts.append((x + lx * ca - ly * sa, y + lx * sa + ly * ca))
            out.append(pts)
    xs = [p[0] for s_ in out for p in s_]; ys = [p[1] for s_ in out for p in s_]
    return out, [min(xs), min(ys), max(xs), max(ys)]

# ---------------- the sheet
STROKES, BLOCKS = [], []
def add(polys, pen, seg, **kw):
    for p in polys:
        if len(p) < 2: continue
        flat = [round(v, 3) for q in p for v in q]
        STROKES.append({'pts': flat, 'p': pen, 'seg': seg, **kw})
def label(bid, s, x, y, em, pen=BLACK, seg='pre', **kw):
    i0 = len(STROKES); polys, bb = text(s, x, y, em, **kw); add(polys, pen, seg, txt=bid)
    BLOCKS.append({'id': bid, 'text': s, 'bbox': [round(v, 2) for v in bb], 's0': i0, 's1': len(STROKES)}); return bb
def circle(cx, cy, r, n=48): return [(cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)) for k in range(n + 1)]
def dot(cx, cy, r, step=.32):
    """a filled dot: a spiral from the rim inwards (one stroke)"""
    pts = []; a = 0.0; rr = r
    while rr > .05:
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a))); a += .35; rr -= step * .35 / (2 * math.pi)
    return pts
def rect(x0, y0, x1, y1): return [(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)]

# --- frame, credit, map frame (plotted before the film starts)
add([rect(8, 8, SHW - 8, SHH - 8)], BLACK, 'pre')
add([rect(10, 10, SHW - 10, SHH - 10)], BLACK, 'pre')
MAP = (18, 40, 262, 228)
add([rect(*MAP)], BLACK, 'pre')
label('credit', '据 Jakob Maier 原文重绘', SHW - 18, 30, 5.2, align='right')
label('schem', '地形示意', MAP[0] + 5, MAP[3] - 5, 5.2)

# --- terrain (invented), consistent with the published profile along A→B
A = np.array([54.0, 196.0]); B = np.array([232.0, 72.0]); AB = B - A; LAB = float(np.linalg.norm(AB)); U = AB / LAB; NRM = np.array([U[1], -U[0]])
KM = 3.05
PROF = [(0, 555), (.15, 554), (.3, 556), (.4, 563), (.47, 578), (.55, 600), (.62, 625), (.66, 640), (.72, 652), (.8, 660), (.88, 675), (.95, 688),
        (1.0, 682), (1.05, 660), (1.1, 630), (1.15, 600), (1.2, 576), (1.27, 580), (1.32, 615), (1.38, 652), (1.45, 678), (1.5, 696), (1.58, 712),
        (1.65, 728), (1.72, 755), (1.8, 770), (1.95, 785), (2.05, 798), (2.15, 815), (2.3, 828), (2.4, 840), (2.5, 860), (2.6, 880), (2.67, 925),
        (2.75, 958), (2.82, 1000), (2.88, 1048), (2.95, 1068), (3.0, 1100), (3.05, 1130)]
PK = np.array([p[0] for p in PROF]); PH = np.array([p[1] for p in PROF])
def prof(km): return np.interp(km, PK, PH)
def trend(t): return 555 + 575 * np.clip(t, 0, 1) ** 1.9

rng = np.random.default_rng(7)
LAT = rng.standard_normal((24, 24))
def vnoise(x, y, sc):
    gx = x / sc; gy = y / sc; i = np.floor(gx).astype(int); j = np.floor(gy).astype(int); fx = gx - i; fy = gy - j
    u = fx * fx * (3 - 2 * fx); v = fy * fy * (3 - 2 * fy); L = LAT.shape[0]
    a = LAT[i % L, j % L]; b = LAT[(i + 1) % L, j % L]; c = LAT[i % L, (j + 1) % L]; d = LAT[(i + 1) % L, (j + 1) % L]
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v

def height(x, y):
    px = x - A[0]; py = y - A[1]
    t = (px * U[0] + py * U[1]) / LAB; s = px * NRM[0] + py * NRM[1]      # s > 0: north-west of the line
    tc = np.clip(t, 0, 1)
    on = prof(tc * KM); bump = on - trend(tc)
    off = 1 - np.exp(-(s / 22) ** 2)
    h = trend(tc) + bump * np.exp(-(s / 70) ** 2)
    h += np.where(s > 0, 1.15, .55) * s * (.25 + .9 * tc)                    # the valley side falls away, the mountain side climbs
    h += 260 * np.exp(-(((x - 150) / 34) ** 2 + ((y - 70) / 26) ** 2)) * off  # a summit north of the line
    h += 180 * np.exp(-(((x - 250) / 30) ** 2 + ((y - 120) / 40) ** 2)) * off # shoulder east of the hut
    h += np.where(t > 1, (t - 1) * 900, 0) + np.where(t < 0, t * 60, 0)
    h += (22 * vnoise(x, y, 20) + 9 * vnoise(x + 50, y + 30, 8)) * off
    return np.maximum(h, 548 + 4 * vnoise(x, y, 30))

def contours(levels, res=.7):
    xs = np.arange(MAP[0] + 1, MAP[2] - 1, res); ys = np.arange(MAP[1] + 1, MAP[3] - 1, res)
    X, Y = np.meshgrid(xs, ys); Hh = height(X, Y)
    out = {}
    for lv in levels:
        segs = []
        F = Hh - lv; G = F > 0
        idx = G[:-1, :-1] * 1 + G[:-1, 1:] * 2 + G[1:, 1:] * 4 + G[1:, :-1] * 8
        for j, i in zip(*np.nonzero((idx != 0) & (idx != 15))):
            c = [F[j, i], F[j, i + 1], F[j + 1, i + 1], F[j + 1, i]]
            P = [(xs[i], ys[j]), (xs[i + 1], ys[j]), (xs[i + 1], ys[j + 1]), (xs[i], ys[j + 1])]
            e = []
            for k in range(4):
                a, b = c[k], c[(k + 1) % 4]
                if (a > 0) != (b > 0):
                    f = a / (a - b); e.append((round(float(P[k][0] + (P[(k + 1) % 4][0] - P[k][0]) * f), 4), round(float(P[k][1] + (P[(k + 1) % 4][1] - P[k][1]) * f), 4)))
            if len(e) == 2: segs.append((e[0], e[1]))
            elif len(e) == 4: segs.append((e[0], e[1])); segs.append((e[2], e[3]))
        out[lv] = link(segs)
    return out

def link(segs):
    from collections import defaultdict
    adj = defaultdict(list)
    for k, (a, b) in enumerate(segs): adj[a].append(k); adj[b].append(k)
    used = [False] * len(segs); lines = []
    for k0 in range(len(segs)):
        if used[k0]: continue
        used[k0] = True; line = [segs[k0][0], segs[k0][1]]
        for end in (1, 0):
            while True:
                p = line[-1] if end else line[0]; nxt = None
                for k in adj[p]:
                    if not used[k]: nxt = k; break
                if nxt is None: break
                used[nxt] = True; a, b = segs[nxt]; q = b if a == p else a
                if end: line.append(q)
                else: line.insert(0, q)
        if len(line) > 6: lines.append(line)
    return lines

def smooth(line, it=2):
    closed = math.dist(line[0], line[-1]) < 1e-6
    for _ in range(it):
        n = []
        for a, b in zip(line, line[1:]): n += [(.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]), (.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1])]
        line = ([n[-1]] + n) if closed else [line[0]] + n + [line[-1]]
    out = [line[0]]
    for p in line[1:]:
        if math.dist(p, out[-1]) > .45: out.append(p)
    if out[-1] != line[-1]: out.append(line[-1])
    return out

def order_nn(lines, start):
    rest = list(lines); out = []; cur = start
    while rest:
        best = None; bd = 1e9; rev = False
        for k, l in enumerate(rest):
            d0 = math.dist(cur, l[0]); d1 = math.dist(cur, l[-1])
            if d0 < bd: bd, best, rev = d0, k, False
            if d1 < bd: bd, best, rev = d1, k, True
        l = rest.pop(best); l = l[::-1] if rev else l; out.append(l); cur = l[-1]
    return out

# --- program: the two places and their names (black)
add([circle(*A, 2.6)], BLACK, 'pts'); add([dot(*A, 1.0)], BLACK, 'pts')
hut = [(B[0] - 3.4, B[1] + 2.6), (B[0] - 3.4, B[1] - 1.2), (B[0], B[1] - 4.4), (B[0] + 3.4, B[1] - 1.2), (B[0] + 3.4, B[1] + 2.6), (B[0] - 3.4, B[1] + 2.6)]
add([hut], BLACK, 'pts')
label('home', '家', A[0] + 6, A[1] + 15, 12, seg='pts', w=300)
label('hut', '小屋 · 无网', B[0] - 6, B[1] - 12, 11, align='right', seg='pts', w=300)
label('lora', 'LoRa · 低功耗 · 小数据', 18, 30, 7.6, seg='lora', w=300)

# --- contours (ochre), from the summit outward, every 10 m; index contours every 50 m drawn twice
LEVELS = list(range(560, 1450, 10))
CT = contours(LEVELS)
LIFT = []
cur = (150, 70)
for lv in sorted(LEVELS, reverse=True):
    lines = [smooth(l) for l in CT[lv]]
    lines = [l for l in lines if sum(math.dist(a, b) for a, b in zip(l, l[1:])) > 4]
    for l in order_nn(lines, cur):
        add([l], OCHRE, 'contour', lv=lv, **({'dbl': 1} if lv % 50 == 0 else {})); cur = l[-1]
        LIFT.append({'lv': lv, 'pts': [round(v, 2) for q in l for v in (q[0], q[1], (lv - 540))]})

# --- profile (lower half): the author's chart redrawn
PX0, PX1, PYB, PYT = 44, 258, 356, 248          # plot box: x for 0…3.05 km, y for 500…1200 m
def pxy(km, h): return (PX0 + km / KM * (PX1 - PX0), PYB - (h - 500) / 700 * (PYB - PYT))
add([[(PX0, PYT - 4), (PX0, PYB), (PX1 + 4, PYB)]], BLACK, 'pre')
for km in (0, 1, 2, 3):
    x, _ = pxy(km, 500); add([[(x, PYB), (x, PYB + 2.2)]], BLACK, 'pre'); label(f'km{km}', f'{km} km' if km == 3 else f'{km}', x, PYB + 8.6, 5.2, align='center')
for h in (600, 800, 1000):
    _, y = pxy(0, h); add([[(PX0 - 2.2, y), (PX0, y)]], BLACK, 'pre'); label(f'h{h}', f'{h}', PX0 - 3.5, y + 1.8, 5.0, align='right')
label('hu', '海拔 m', PX0 - 3, PYT - 7, 5.2, align='left')
kms = np.linspace(0, KM, 300)
curve = [pxy(k, prof(k)) for k in kms]
add([curve], OCHRE, 'profile')
hat = []; k = .012
xs_h = np.arange(PX0 + .9, PX1, 1.25); flip = False
for x in xs_h:
    km = (x - PX0) / (PX1 - PX0) * KM; _, yt = pxy(km, prof(km)); seg = [(x, yt + .5), (x, PYB - .3)]
    hat.append(seg[::-1] if flip else seg); flip = not flip
add(hat, OCHRE, 'hatch')
# line of sight (red), the same line on the map, the distance, OK
LOS0 = pxy(0, 555); LOS1 = pxy(KM, 1130)
add([[tuple(A + U * 3.2), tuple(B - U * 4.6)]], RED, 'mapline')
add([[LOS0, LOS1]], RED, 'los')
ang = math.atan2(U[1], U[0]); mid = (A + B) / 2 + NRM * 6.5
label('dist', '3.05 km', mid[0], mid[1], 9.5, pen=RED, seg='dist', align='center', rot=ang)
label('ok', 'OK', LOS1[0] - 12, LOS1[1] + 19, 8, pen=RED, seg='ok', align='right')
# first Fresnel zone at 868 MHz (blue): r = sqrt(λ d1 d2 / D), drawn at the chart's scale, with a light hatch
lam = 3e8 / 868e6
def fr(km): d1 = km * 1000; d2 = (KM - km) * 1000; return math.sqrt(max(0, lam * d1 * d2 / (KM * 1000)))
def los_h(km): return 555 + (1130 - 555) * km / KM
up = [pxy(k, los_h(k) + fr(k)) for k in kms]; dn = [pxy(k, los_h(k) - fr(k)) for k in kms]
add([up, dn[::-1]], BLUE, 'fresnel')
fh = []
for k in np.arange(.06, KM - .05, .045):
    a = pxy(k, los_h(k) - fr(k) * .9); b = pxy(k + .03, los_h(k + .03) + fr(k + .03) * .9); fh.append([a, b])
add(fh, BLUE, 'fresnel')
# the ends and the ridge, named (black)
label('a560', '家 约560 m', PX0 + 4, LOS0[1] - 11, 6.4, seg='plbl', w=300)
label('b1130', '小屋 约1,130 m', PX1 - 2, PYT + 1, 6.4, seg='plbl', w=300, align='right')
rk = .95; rx, ry = pxy(rk, prof(rk))
add([[(rx, ry - 2), (rx, ry - 13)]], BLACK, 'plbl')
label('ridge', '山脊', rx, ry - 15.5, 6.4, seg='plbl', w=300, align='center')

# --- pings (black row, red dots), "收到 ✓" at the hut
RY = 396
label('every', '每 5 分钟互发一次', 18, RY + 3, 9, seg='pingrow', w=300)
add([[(118, RY), (262, RY)]], BLACK, 'pingrow')
for k in range(10): x = 124 + k * 15; add([[(x, RY - 2), (x, RY + 2)]], BLACK, 'pingrow')
wave = [(x, RY - 10 + 2.6 * math.sin((x - 120) * 1.6) * math.sin(math.pi * (x - 120) / 24)) for x in np.arange(120, 144.05, .25)]
add([wave], RED, 'ping')
for k in range(10): add([dot(124 + k * 15, RY, 1.6)], RED, 'ping')
bb = label('recv', '收到', B[0] - 2, B[1] + 19, 8.5, pen=RED, seg='recv', w=300)
add([[(bb[2] + 2.2, B[1] + 14.5), (bb[2] + 4.4, B[1] + 17.6), (bb[2] + 9.6, B[1] + 9.6)]], RED, 'recv')

# --- the question (black), three boxes
QY = 424
label('q', '只能传回一个数，你最想看？', 18, QY, 10, seg='end', w=300)
for k, wd in enumerate(['温度', '电量', '水位']):
    x = 24 + k * 82; add([rect(x, QY + 9, x + 11, QY + 20)], BLACK, 'end'); label(f'opt{k}', wd, x + 15, QY + 20, 12, seg='end', w=300)

json.dump({'sheet': [SHW, SHH], 'strokes': STROKES, 'blocks': BLOCKS, 'lift': LIFT, 'A': A.tolist(), 'B': B.tolist(),
           'hA': 555, 'hB': 1130, 'xsec': [[round(float(v), 2) for v in (*(A + U * LAB * t), prof(t * KM))] for t in np.linspace(0, 1, 160)], 'base': 540, 'profile': {'x0': PX0, 'x1': PX1, 'yb': PYB, 'yt': PYT}},
          open(OUT, 'w'), separators=(',', ':'))
from collections import Counter
print('strokes', len(STROKES), Counter(s['seg'] for s in STROKES), 'bytes', os.path.getsize(OUT))
