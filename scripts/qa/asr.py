"""Narration check (配音听写核对): transcribe every voiced scene with Whisper and compare it with what the script says,
so a misread number, a swallowed English name or a dropped clause is caught before the render, not by a viewer.
After lemo-opuscar's core/tts/asr_check.py (MIT; rewritten for our timeline, MiniMax voice and Chinese numbers).

  python scripts/qa/asr.py <id> [--model small] [--threshold 0.8] [--scene hook]

Reads tutorials/<id>.timeline.json and each scene's public/audio/tutorials/<id>/<nn>-<scene>.words.json ("spoken" =
exactly what was sent to the voice). Both texts are normalised (punctuation, spaces, case; Chinese numerals → digits,
so 百分之三十 = 30%, 三点五 = 3.5, 一万九千 = 19000, 三倍 = 3倍) and compared by sound (toneless pinyin with pypinyin,
so Whisper's homophones — 题 → 体, 画 → 话 — don't count). A scene is flagged when
  - a number in the script is not heard with the same value (the check that matters most: 0.76 ≠ 0.67);
  - a run of 2+ Chinese syllables sounds different (a swapped or swallowed word; 1-syllable differences are mostly
    Whisper's own noise, measured on three of our films 2026-12-09);
  - the whole scene is below --threshold (a dropped clause).
English words are listed but never flag a scene: Whisper in Chinese mode garbles them (git → 给他) whatever the voice
did, so listen to those by ear.
Needs faster-whisper (pip install faster-whisper); the model downloads once from huggingface.co (small ≈ 480 MB).
Whisper's own mistakes exist too: a flagged line means "listen to it", not "it is wrong" — check by ear, then either
re-voice (rewrite the number the way it should be said) or accept it in the storyboard notes.
"""
import difflib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
args = sys.argv[1:]
opt = lambda k, d=None: next((a.split("=", 1)[1] for a in args if a.startswith(f"--{k}=")), d)
ids = [a for a in args if not a.startswith("--")]
if not ids:
    print(__doc__)
    sys.exit(2)
tid = ids[0]
MODEL, THRESH, ONLY = opt("model", "small"), float(opt("threshold", "0.8")), opt("scene")

DIG = {"零": 0, "〇": 0, "一": 1, "二": 2, "两": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}
UNIT = {"十": 10, "百": 100, "千": 1000}
BIG = {"万": 10_000, "亿": 100_000_000}
CN_NUM = r"[零〇一二两三四五六七八九十百千万亿]+(?:点[零〇一二三四五六七八九]+)?"


def cn_int(s):
    """一万九千 → 19000, 十二 → 12, 二零二六 (digit by digit) → 2026."""
    if s and all(c in DIG for c in s) and len(s) > 1:  # read digit by digit (normalise only sends 3+ or with 零)
        return int("".join(str(DIG[c]) for c in s))
    total, section, num = 0, 0, 0
    for c in s:
        if c in DIG:
            num = DIG[c]
        elif c in UNIT:
            section += (num or 1) * UNIT[c]
            num = 0
        elif c in BIG:
            total += (section + num) * BIG[c]
            section, num = 0, 0
    return total + section + num


def cn_value(s):
    if "点" in s:
        a, b = s.split("点", 1)
        return f"{cn_int(a)}.{''.join(str(DIG[c]) for c in b)}"
    return str(cn_int(s))


def worth(run):
    if not any(c in DIG for c in run):  # 万 / 千 right after Arabic digits (19万) is handled later; 十 alone is 10
        return run == "十"
    if any(c in UNIT or c in BIG or c == "点" for c in run):
        return True
    return len(run) >= 3 or "零" in run or "〇" in run


def normalise(t):
    t = t.lower().replace("％", "%")
    t = re.sub(r"百分之(" + CN_NUM + ")", lambda m: cn_value(m.group(1)) + "%", t)
    # a lone 一 inside words (一个, 一起, 统一) is not a number worth checking
    # digit-only runs (二零二六) count only with 3+ characters or a 零, so 统一一个 / 三四个 stay words
    t = re.sub(CN_NUM, lambda m: cn_value(m.group(0)) if worth(m.group(0)) else m.group(0), t)
    # a single digit before a measure word is a number (三倍 = 3倍, 五次 = 5次); 一 only where it can't be a word
    t = re.sub(r"([二两三四五六七八九])(?=[倍个次年月天号位成种条张台家秒分小周层格点岁])", lambda m: str(DIG[m.group(1)]), t)
    t = re.sub(r"(?<=\d),(?=\d{3})", "", t)  # 1,702 → 1702
    t = re.sub(r"(\d+(?:\.\d+)?)万", lambda m: f"{float(m.group(1)) * 10_000:g}", t)  # 2.5万 → 25000
    return re.sub(r"[^\w%.]|_", "", t).strip(".")


def numbers(t):
    return [n.rstrip(".") for n in re.findall(r"\d+(?:\.\d+)?%?", t)]


def tokens(t):
    """Normalised text → sound tokens: a pinyin syllable per Chinese character (the character itself without pypinyin),
    one token per number, one per English word (prefixed "en:")."""
    try:
        from pypinyin import lazy_pinyin
    except ImportError:
        lazy_pinyin = None
    out = []
    for m in re.finditer(r"\d+(?:\.\d+)?%?|[a-z]+|.", t):
        w = m.group(0)
        if re.fullmatch(r"[a-z]+", w):
            out.append(("en", w))
        elif re.fullmatch(r"\d+(?:\.\d+)?%?", w):
            out.append(("num", w))
        else:
            out.append(("zh", lazy_pinyin(w)[0] if lazy_pinyin else w))
    return out


def pcm16k(path):
    """Decode with ffmpeg (not PyAV: faster-whisper's decoder breaks on some PyAV versions) to 16 kHz mono float32."""
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


CN_D = "零一二三四五六七八九"


def say_int(n):
    """19 → 十九, 100 → 一百, 1702 → 一千七百零二, 190000 → 十九万 (the way the voice reads it)."""
    if n == 0:
        return "零"
    out, zero = "", False
    for big, name in ((100_000_000, "亿"), (10_000, "万"), (1, "")):
        part, n = divmod(n, big)
        if not part:
            zero = bool(out)
            continue
        sec, z = "", zero
        for u, un in ((1000, "千"), (100, "百"), (10, "十"), (1, "")):
            d, part = divmod(part, u)
            if d:
                sec += ("零" if z and sec + out else "") + CN_D[d] + un
                z = False
            else:
                z = True
        out += sec + name
        zero = False
    return out[1:] if out.startswith("一十") else out


def say(num):
    """A number token as spoken Chinese: 0.76 → 零点七六, 30% → 百分之三十."""
    pct = num.endswith("%")
    num = num.rstrip("%")
    whole, _, frac = num.partition(".")
    out = say_int(int(whole)) + ("点" + "".join(CN_D[int(d)] for d in frac) if frac else "")
    return ("百分之" + out) if pct else out


def heard_by_sound(num, heard_tokens):
    """Whisper sometimes spells a number with homophones (零 → 灵): accept it when its reading sounds the same."""
    want = [w for _, w in tokens(say(num))]
    have = [w for _, w in heard_tokens]
    return any(have[i:i + len(want)] == want for i in range(len(have) - len(want) + 1))


def compare(said, heard):
    a, b = normalise(said), normalise(heard)
    ta, tb = tokens(a), tokens(b)
    pool, missing = numbers(b), []
    for n in numbers(a):
        if n in pool:
            pool.remove(n)
        elif not heard_by_sound(n, tokens(heard.lower())):
            missing.append(n)
    # similarity and differing runs without English (Whisper can't spell it in Chinese mode)
    za, zb = [x for x in ta if x[0] != "en"], [x for x in tb if x[0] != "en"]
    sm = difflib.SequenceMatcher(None, za, zb, autojunk=False)
    words, english = [], [w for k, w in ta if k == "en"]
    # keep the original characters for display: rebuild the same tokenisation on the raw normalised strings
    ca = [m.group(0) for m in re.finditer(r"\d+(?:\.\d+)?%?|[a-z]+|.", a) if not re.fullmatch(r"[a-z]+", m.group(0))]
    cb = [m.group(0) for m in re.finditer(r"\d+(?:\.\d+)?%?|[a-z]+|.", b) if not re.fullmatch(r"[a-z]+", m.group(0))]
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal":
            continue
        # a short insertion is usually Whisper writing an English word as Chinese (github → 给他); 4+ syllables is real
        if sum(1 for k, _ in za[i1:i2] if k == "zh") >= 2 or sum(1 for k, _ in zb[j1:j2] if k == "zh") >= (4 if op == "insert" else 2):
            words.append(("".join(ca[i1:i2]), "".join(cb[j1:j2])))
    return sm.ratio(), missing, words, english


def main():
    from faster_whisper import WhisperModel  # imported late so --help works without it

    tl = json.loads((ROOT / "tutorials" / f"{tid}.timeline.json").read_text(encoding="utf-8"))
    model = WhisperModel(MODEL, device="cpu", compute_type="int8")
    bad = 0
    for sc in tl["scenes"]:
        if ONLY and sc["id"] != ONLY:
            continue
        mp3 = ROOT / "public" / sc["audioSrc"]
        words = mp3.with_suffix(".words.json")
        if not words.exists():
            print(f"? {sc['id']}: no {words.relative_to(ROOT)} (voice it first)")
            continue
        said = json.loads(words.read_text(encoding="utf-8"))["spoken"]
        # the prompt only nudges Whisper to simplified Chinese; it must not contain the script (that would hide errors)
        segs, _ = model.transcribe(pcm16k(mp3), language="zh", beam_size=5, initial_prompt="以下是普通话的句子，简体中文。")
        heard = "".join(s.text for s in segs)
        ratio, missing, diffs, english = compare(said, heard)
        ok = ratio >= THRESH and not missing and not diffs
        bad += not ok
        print(f"{'✓' if ok else '✗'} {sc['id']}  相似 {ratio:.2f}" + (f"  没听到的数：{' '.join(missing)}" if missing else "")
              + (f"  英文词（耳朵听）：{' '.join(english)}" if english else ""))
        if not ok:
            print(f"    稿：{said}\n    听：{heard}")
            for x, y in diffs:
                print(f"    「{x}」→「{y}」")
    print(f"\n{'全部通过' if not bad else f'{bad} 个场景要听一下'}（模型 {MODEL}）")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
