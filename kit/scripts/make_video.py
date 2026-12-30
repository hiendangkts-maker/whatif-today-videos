#!/usr/bin/env python3
"""What-if 3D Kit: from script.json + shots.json to a finished 1080x1920 video.

Usage (run from the kit root):
  python scripts/make_video.py projects/<name>                 # every step
  python scripts/make_video.py projects/<name> --steps timing,stills
Steps (in order): tts, timing, stills, render, check, music, mix, mux

Requires: Python 3.10+, numpy, edge-tts, ffmpeg/ffprobe on PATH, Node 18+ (npm install done).
"""
import argparse, asyncio, json, math, os, shutil, ssl, subprocess, sys, wave
from pathlib import Path

KIT = Path(__file__).resolve().parent.parent
FPS = 30
ALL_STEPS = ["tts", "timing", "stills", "render", "check", "music", "mix", "mux"]
NPX = "npx.cmd" if os.name == "nt" else "npx"


def load(p):
    return json.load(open(p, encoding="utf-8"))


def save(obj, p):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    json.dump(obj, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def run(cmd, **kw):
    print("  $", " ".join(str(c) for c in cmd))
    subprocess.run([str(c) for c in cmd], check=True, **kw)


def duration(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])
    return float(out)


# ---------------------------------------------------------------- tts
def step_tts(P, cfg):
    """Edge TTS per beat + word timings (for karaoke subtitles and cutting shots on words)."""
    import edge_tts
    # Behind a TLS-inspecting proxy, set SSL_CERT_FILE to the proxy CA bundle.
    ca = os.environ.get("SSL_CERT_FILE")
    if ca:
        import edge_tts.network as n, edge_tts.communicate as c
        n.SSL_CTX = ssl.create_default_context(cafile=ca)
        if hasattr(c, "SSL_CTX"):
            c.SSL_CTX = n.SSL_CTX
    voice, rate = cfg.get("voice", "vi-VN-NamMinhNeural"), cfg.get("rate", "+15%")
    out = P / "voice"; out.mkdir(exist_ok=True)

    async def one(beat):
        # giọng riêng cho từng câu: "tts": {"voice": "...", "rate": "...", "pitch": "..."}
        o = beat.get("tts") or {}
        kw = {"rate": o.get("rate", rate)}
        if o.get("pitch"):
            kw["pitch"] = o["pitch"]
        com = edge_tts.Communicate(beat["voice"], o.get("voice", voice), boundary="WordBoundary", **kw)
        words = []
        with open(out / f"{beat['key']}.mp3", "wb") as f:
            async for ch in com.stream():
                if ch["type"] == "audio":
                    f.write(ch["data"])
                elif ch["type"] == "WordBoundary":
                    words.append({"t": ch["offset"] / 1e7, "d": ch["duration"] / 1e7, "w": ch["text"]})
        save(words, out / f"{beat['key']}.words.json")
        print(f"  {beat['key']}: {len(words)} words")

    async def main():
        for b in load(P / "script.json"):
            mp3, wj = out / f"{b['key']}.mp3", out / f"{b['key']}.words.json"
            if mp3.exists() and mp3.stat().st_size > 2000 and wj.exists() and not cfg.get("_force_tts"):
                # keep existing audio (e.g. your own recorded voice); delete the file to regenerate
                continue
            # the service drops connections now and then: retry with backoff
            for attempt in range(6):
                try:
                    await one(b)
                    if mp3.stat().st_size > 2000:
                        break
                    raise RuntimeError("empty audio")
                except Exception as e:
                    print(f"  retry {b['key']} ({attempt + 1}): {type(e).__name__}")
                    mp3.unlink(missing_ok=True); wj.unlink(missing_ok=True)
                    await asyncio.sleep(6 + attempt * 9)
            else:
                raise SystemExit(f"TTS failed for {b['key']}")
            await asyncio.sleep(1.4)
    asyncio.run(main())


# ---------------------------------------------------------------- timing
def step_timing(P, cfg):
    """Lay beats end to end, place shots on word boundaries, write src/timeline.json."""
    script, shots = load(P / "script.json"), load(P / "shots.json")
    cur, beats = 0.15, {}
    for s in script:
        w = load(P / "voice" / f"{s['key']}.words.json")
        st, en = w[0]["t"], w[-1]["t"] + w[-1]["d"]
        words = [{"t": cur + x["t"] - st, "d": x["d"], "w": x["w"]} for x in w]
        beats[s["key"]] = {"audioAt": cur - st, "words": words}
        cur += en - st + s.get("gap", cfg.get("gap", 0.1))
    total = cur + cfg.get("tail", 1.0)
    out = []
    for i, s in enumerate(shots):
        b = beats[s["b"]]
        t0 = 0 if i == 0 else b["words"][s.get("w", 0)]["t"] - 0.08
        out.append({**s, "t0": t0})
    for i, s in enumerate(out):
        t1 = out[i + 1]["t0"] if i + 1 < len(out) else total
        s["from"] = round(s["t0"] * FPS)
        s["dur"] = round(t1 * FPS) - s["from"]
        if s["dur"] < 6:
            print(f"  WARNING shot {i} ({s['scene']}) only {s['dur']} frames: move its 'w' or add a beat gap")
    tl = {"fps": FPS, "total": round(total * FPS), "shots": out,
          "words": [w for b in beats.values() for w in b["words"]],
          "audio": [{"key": k, "at": v["audioAt"]} for k, v in beats.items()]}
    save(tl, KIT / "src" / "timeline.json")
    save(tl, P / "timeline.json")
    print(f"  total {total:.1f}s, {len(out)} shots, avg {total / len(out):.2f}s/shot")


# ---------------------------------------------------------------- stills / render
def gl_args(cfg):
    # 'swangle' = software WebGL (servers without GPU). On a PC with a GPU 'angle' is faster.
    # Remotion downloads its own Chrome on first run; set REMOTION_BROWSER (or "browser" in project.json) to use another one.
    b = browser(cfg)
    return [f"--gl={cfg.get('gl', 'swangle')}"] + ([f"--browser-executable={b}"] if b else [])


def browser(cfg):
    return os.environ.get("REMOTION_BROWSER") or cfg.get("browser") or ""


def step_stills(P, cfg):
    """One still per shot (at 60% of its length) tiled into a contact sheet for review."""
    sd = P / "out" / "stills"; shutil.rmtree(sd, ignore_errors=True); sd.mkdir(parents=True)
    run(["node", "scripts/stills.mjs", sd, cfg.get("gl", "swangle"), browser(cfg)], cwd=KIT)
    import math as _m
    n = len(load(KIT / "src" / "timeline.json")["shots"])
    cols = 8 if n > 30 else 10
    rows = _m.ceil(n / cols)
    run(["ffmpeg", "-v", "error", "-y", "-pattern_type", "sequence", "-i", sd / "s%02d.png", "-vf", f"tile={cols}x{rows}", P / "out" / "sheet.png"])
    print("  contact sheet:", P / "out" / "sheet.png")


def step_render(P, cfg):
    # concurrency=1 is deliberate: with software WebGL, parallel workers captured blank/tiled frames.
    run([NPX, "remotion", "render", "src/index.ts", "whatif", P / "out" / "silent.mp4", f"--concurrency={cfg.get('concurrency', 1)}", "--log=error", *gl_args(cfg)], cwd=KIT)


def step_check(P, cfg):
    """Detect broken frames: (a) top strip tiled/repeated, (b) single-frame spikes vs. neighbours."""
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(P / "out" / "silent.mp4"), "-vf", "scale=108:192,format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.uint8).reshape(-1, 192, 108).astype(np.float32)
    tl = load(KIT / "src" / "timeline.json")
    starts = {s["from"] for s in tl["shots"]}
    flash = {s["from"] + k for s in tl["shots"] if s.get("flash") or s.get("cam") == "d" for k in range(8)}
    tiled = [i for i in range(len(a)) if i not in flash and np.abs(a[i, 0:36] - a[i, 38:74]).mean() < 6 and np.abs(a[i, 0:36] - a[i, 76:112]).mean() < 6 and a[i, 0:112].std() > 8]
    d = np.abs(np.diff(a, axis=0)).mean(axis=(1, 2))
    spikes = [i for i in range(1, len(d)) if (i not in starts and i + 1 not in starts and i not in flash and i + 1 not in flash)
              and d[i - 1] > 20 and d[i] > 20 and np.abs(a[i + 1] - a[i - 1]).mean() < 0.4 * min(d[i - 1], d[i])]
    bad = sorted(set(tiled + spikes))
    print(f"  {len(a)} frames, suspicious: {len(bad)} {bad[:30]}")
    if bad:
        print("  Look at them: ffmpeg -i out/silent.mp4 -vf \"select='eq(n\\,N)'\" -vsync 0 -frames:v 1 f.png")
        print("  Usual fix: render again with concurrency 1 (default).")


# ---------------------------------------------------------------- audio
def step_music(P, cfg):
    """Small synth pluck/kick loop so every video has royalty-free music. Replace sfx/music.wav with your own if you like."""
    import numpy as np
    tl = load(KIT / "src" / "timeline.json")
    T, SR = tl["total"] / FPS + 0.5, 44100
    N = int(T * SR); out = np.zeros(N)
    step = 60 / cfg.get("music_bpm", 124) / 2
    chords = [[261.63, 329.63, 392.0], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63], [196.0, 246.94, 293.66]]
    rng = np.random.default_rng(1)

    def pluck(f, dur, amp):
        x = np.arange(int(dur * SR)) / SR
        return amp * np.exp(-x * 7) * (np.sin(2 * np.pi * f * x) + 0.3 * np.sin(4 * np.pi * f * x) + 0.1 * np.sin(6 * np.pi * f * x))

    def put(s, w):
        e = min(N, s + len(w)); out[s:e] += w[:e - s]
    k, pos = 0, 0.0
    while pos < T:
        ch = chords[(k // 8) % 4]; s = int(pos * SR)
        put(s, pluck(ch[[0, 1, 2, 1, 0, 2, 1, 2][k % 8]] * 2, 0.5, 0.18))
        if k % 8 == 0: put(s, pluck(ch[0] / 2, 1.4, 0.35))
        if k % 4 == 0:
            x = np.arange(int(0.18 * SR)) / SR
            put(s, 0.5 * np.sin(2 * np.pi * (55 + 90 * np.exp(-x * 30)) * x) * np.exp(-x * 18))
        if k % 2 == 1:
            n = int(0.03 * SR); put(s, rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 120) * 0.05)
        pos += step; k += 1
    out = out / np.max(np.abs(out)) * 0.6
    d = (np.stack([out, out], 1) * 32767).astype(np.int16)
    with wave.open(str(P / "out" / "music.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())


def step_mix(P, cfg):
    """Voice (loudness-normalised) + whoosh on every cut + per-shot SFX + music ducked under the voice."""
    tl = load(KIT / "src" / "timeline.json"); T = tl["total"] / FPS
    ins, fl = [], []

    def add(path, at, vol=1.0, extra=""):
        n = len(ins) // 2
        ins.extend(["-i", str(path)]); ms = max(0, int(at * 1000))
        fl.append(f"[{n}:a]{extra}aresample=44100,aformat=channel_layouts=stereo,volume={vol},adelay={ms}|{ms}[a{n}]")
    for a in tl["audio"]:
        add(P / "voice" / f"{a['key']}.mp3", a["at"], 1.0, "loudnorm=I=-15:TP=-1.5,")
    nv = len(ins) // 2
    for s in tl["shots"][1:]:
        add(KIT / "sfx" / "whoosh.wav", s["from"] / FPS - 0.1, cfg.get("whoosh_volume", 0.4))
    for s in tl["shots"]:
        if s.get("sfx"):
            add(KIT / "sfx" / f"{s['sfx']}.wav", s["from"] / FPS + s.get("sfxAt", 0), s.get("sfxVol", 0.9))
    ns = len(ins) // 2
    music = P / "music.wav" if (P / "music.wav").exists() else P / "out" / "music.wav"
    add(music, 0, cfg.get("music_volume", 0.2))
    v = "".join(f"[a{i}]" for i in range(nv)); fx = "".join(f"[a{i}]" for i in range(nv, ns))
    fc = ";".join(fl + [
        f"{v}amix=inputs={nv}:normalize=0,asplit=2[v][sc]",
        f"{fx}amix=inputs={ns - nv}:normalize=0[fx]",
        f"[a{ns}][sc]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=300[m]",
        f"[v][fx][m]amix=inputs=3:normalize=0,afade=t=out:st={T - 0.8}:d=0.8,alimiter=limit=0.89,apad,atrim=0:{T}[out]"])
    run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", fc, "-map", "[out]", P / "out" / "mix.wav"])


def step_mux(P, cfg):
    final = P / "out" / f"{P.name}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", P / "out" / "silent.mp4", "-i", P / "out" / "mix.wav", "-map", "0:v", "-map", "1:a",
         "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", final])
    print(f"  DONE: {final} ({duration(final):.1f}s)")


STEPS = {"tts": step_tts, "timing": step_timing, "stills": step_stills, "render": step_render, "check": step_check,
         "music": step_music, "mix": step_mix, "mux": step_mux}

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--steps", default=",".join(ALL_STEPS))
    ap.add_argument("--force-tts", action="store_true", help="regenerate voice even if mp3 files exist")
    a = ap.parse_args()
    P = Path(a.project).resolve(); (P / "out").mkdir(parents=True, exist_ok=True)
    cfg = load(P / "project.json") if (P / "project.json").exists() else {}
    cfg["_force_tts"] = a.force_tts
    for st in a.steps.split(","):
        print(f"== {st}")
        STEPS[st.strip()](P, cfg)
