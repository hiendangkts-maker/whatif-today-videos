#!/usr/bin/env python3
"""Giọng đọc CIT Voice Studio cho bộ kit What-if, thay cho edge-tts.

  python3 scripts/tts_cit.py projects/<ten> [--voice 2] [--speed 1.1] [--model small] [--force]

Mỗi câu trong script.json thành voice/<key>.mp3 + voice/<key>.words.json (mốc từng chữ,
căn bằng faster-whisper, chữ hiển thị giữ nguyên của kịch bản).
Giọng riêng cho một câu: "tts": {"voice": 17, "speed": 1.0} trong script.json.
"""
import argparse, difflib, json, os, re, subprocess, sys, tempfile
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
GIONG = Path("/root/.claude/plugins/synced/a9db4f42-4c99-415f-b201-3e85e0ddfbad_f2e09008-1558-415d-ae43-29fa9ba8d99c"
             "/giong-doc-cit/skills/giong-doc-cit/scripts/giong.py")
NORM = re.compile(r"[^0-9a-zA-ZÀ-ỹ]+")


def say(*a):
    print(*a, flush=True)


def gen(text, out, voice, speed):
    """Một câu -> mp3, qua script của skill giọng CIT."""
    with tempfile.TemporaryDirectory() as d:
        t = Path(d) / "loi.txt"
        t.write_text(text.strip() + "\n", encoding="utf-8")
        env = {**os.environ, "HF_HUB_DISABLE_XET": "1"}  # cas-server.xethub.hf.co bị chặn
        subprocess.run([sys.executable, str(GIONG), str(t), str(out),
                        "--voice", str(voice), "--speed", str(speed)],
                       check=True, env=env, stdout=subprocess.DEVNULL)


def decode(path):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def hear(model, path):
    """[(chữ, mốc đầu, mốc cuối)] theo cách máy nghe được."""
    segs, _ = model.transcribe(decode(path), language="vi", word_timestamps=True,
                               vad_filter=False, condition_on_previous_text=False)
    return [(w.word.strip(), w.start, w.end) for s in segs for w in (s.words or []) if w.word.strip()]


def align(text, path, model):
    """Mốc từng chữ cho ĐÚNG chữ của kịch bản: khớp với bản máy nghe, chỗ lệch thì chia đều."""
    ref = text.split()
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                         "-of", "csv=p=0", str(path)]))
    hyp = hear(model, path)
    t = [None] * len(ref)
    if hyp:
        sm = difflib.SequenceMatcher(None, [NORM.sub("", h[0]).lower() for h in hyp],
                                     [NORM.sub("", r).lower() for r in ref], autojunk=False)
        for a, b, n in sm.get_matching_blocks():
            for k in range(n):
                t[b + k] = (hyp[a + k][1], hyp[a + k][2])
    # hai đầu: neo vào mốc đầu/cuối nghe được, rồi nội suy các chỗ còn trống theo số ký tự
    first = next((x for x in t if x), None)
    last = next((x for x in reversed(t) if x), None)
    lo = first[0] if first else 0.0
    hi = last[1] if last else dur
    known = [(i, v) for i, v in enumerate(t) if v]
    if not known:
        known = []
    out, anchors = [], [(-1, (lo, lo))] + known + [(len(ref), (hi, hi))]
    for (i0, v0), (i1, v1) in zip(anchors, anchors[1:]):
        span = v1[0] - v0[1]
        gap = [len(ref[j]) for j in range(i0 + 1, i1)]
        tot = sum(gap) or 1
        at = v0[1]
        for j, w in zip(range(i0 + 1, i1), gap):
            d = max(0.06, span * w / tot)
            t[j] = (at, at + d)
            at += d
    for w, (a, b) in zip(ref, t):
        out.append({"t": round(a, 3), "d": round(max(0.06, b - a), 3), "w": w})
    return out, dur


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--voice", default="2")        # 2 = Đức Trí (Nam, đọc truyện)
    ap.add_argument("--speed", default="1.1")
    ap.add_argument("--model", default="small")
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--only", default="", help="chỉ làm vài câu, ví dụ n01,n02")
    a = ap.parse_args()

    P = Path(a.project).resolve()
    cfg = json.load(open(P / "project.json", encoding="utf-8")) if (P / "project.json").exists() else {}
    voice, speed = cfg.get("cit_voice", a.voice), cfg.get("cit_speed", a.speed)
    out = P / "voice"; out.mkdir(exist_ok=True)
    script = json.load(open(P / "script.json", encoding="utf-8"))
    only = [x for x in a.only.split(",") if x]
    if only:
        script = [b for b in script if b["key"] in only]

    todo = []
    for b in script:
        mp3, wj = out / f"{b['key']}.mp3", out / f"{b['key']}.words.json"
        if mp3.exists() and mp3.stat().st_size > 2000 and wj.exists() and not a.force:
            continue
        todo.append(b)
    say(f"== giọng CIT: {len(todo)}/{len(script)} câu cần tạo (giọng {voice}, tốc độ {speed})")

    for i, b in enumerate(todo, 1):
        o = b.get("tts") or {}
        gen(b["voice"], out / f"{b['key']}.mp3", o.get("voice", voice), o.get("speed", speed))
        say(f"  [{i}/{len(todo)}] {b['key']} ok")

    say("== căn mốc từng chữ")
    os.environ["HF_HUB_DISABLE_XET"] = "1"
    from faster_whisper import WhisperModel
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    for b in todo:
        words, dur = align(b["voice"], out / f"{b['key']}.mp3", model)
        json.dump(words, open(out / f"{b['key']}.words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        say(f"  {b['key']}: {len(words)} chữ / {dur:.2f}s")
