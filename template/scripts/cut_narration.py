"""Turns long voice recordings into one file per shot, and sets the length of every shot.

1. python3 scripts/cut_narration.py text
   Writes docs/narration/<voice>_<n>.txt: the lines of shots.json in order, with a pause between them, in pieces that a voice tool accepts.
   Record each text in one go and save it as media/voice/takes/<voice>_<n>.mp3 (or .wav).
2. python3 scripts/cut_narration.py
   Cuts the recordings into media/voice/<shot id>.wav and writes the length of every line to anim/src/film/voice.json.
   A line with "<-- check" has an unusual length: listen to it.

Each cut falls in a pause. The pauses are chosen so that every piece has about the length its text needs, and long pauses are preferred.
The speed and pitch are in anim/src/film/film.json. A shot with "plain": true in shots.json keeps the natural voice, for grave lines.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).parent.parent
VOICE, FILM, TEXT = ROOT / "media/voice", ROOT / "anim/src/film", ROOT / "docs/narration"
PITCH, SPEED = (json.loads((FILM / "film.json").read_text())["voice"][k] for k in ("pitch", "speed"))
PIECE = 2400  # characters, with the pauses. ElevenLabs' free plan took 2,500 at a time in 2026.
PAUSE = '\n<break time="1.5s" />\n'


def takes():
    """The shots of every recording, in order: {"N1_1": [shot, ...], ...}. The same shots always give the same pieces."""
    out = {}
    for shot in json.loads((FILM / "shots.json").read_text()):
        if not shot["line"]:
            continue
        mine = [k for k in out if k.rsplit("_", 1)[0] == shot["voice"]]
        if not mine or len(PAUSE.join(s["line"] for s in [*out[mine[-1]], shot])) > PIECE:
            mine.append(f"{shot['voice']}_{len(mine) + 1}")
        out.setdefault(mine[-1], []).append(shot)
    return out


def length(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))


def pauses(path):
    """(middle, length) of every pause, in seconds."""
    log = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "silencedetect=noise=-32dB:d=0.22", "-f", "null", "-"], capture_output=True, text=True).stderr
    return [(float(end) - float(length) / 2, float(length)) for end, length in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", log)]


def choose(gaps, lines, total):
    """The gap after each line except the last."""
    rate = total / sum(len(line) + 12 for line in lines)
    want = [(len(line) + 12) * rate for line in lines]
    best = {-1: (0.0, [])}
    for n in range(len(lines) - 1):
        step = {}
        for i, (at, length) in enumerate(gaps):
            for j, (cost, path) in best.items():
                if j < i:
                    piece = at - (gaps[j][0] if j >= 0 else 0)
                    c = cost + ((piece - want[n]) / want[n] ** 0.5) ** 2 - 3 * min(length, 1.5)
                    if i not in step or c < step[i][0]:
                        step[i] = (c, path + [i])
        best = step
    cost, path = min((c + ((total - gaps[i][0] - want[-1]) / want[-1] ** 0.5) ** 2, p) for i, (c, p) in best.items())
    return [gaps[i] for i in path], want


def main():
    if sys.argv[1:] == ["text"]:
        TEXT.mkdir(parents=True, exist_ok=True)
        for name, shots in takes().items():
            (TEXT / f"{name}.txt").write_text(PAUSE.join(s["line"] for s in shots) + "\n")
            print(f"docs/narration/{name}.txt: {len(shots)} lines")
        return
    lengths = {}
    for name, mine in takes().items():
        source = next((p for p in (VOICE / f"takes/{name}.mp3", VOICE / f"takes/{name}.wav") if p.exists()), None)
        if not source:
            sys.exit(f"Missing media/voice/takes/{name}.mp3. Its text is docs/narration/{name}.txt.")
        total, gaps = length(source), pauses(source)
        if len(gaps) < len(mine) - 1:
            sys.exit(f"{source.name} has {len(gaps)} pauses, but it needs {len(mine) - 1}. Record it again with longer pauses.")
        cuts, want = choose(gaps, [s["line"] for s in mine], total) if len(mine) > 1 else ([], [total])
        edges = [0.0] + [c[0] for c in cuts] + [total]
        print(name, f"{total:.0f} s, {len(gaps)} pauses, {len(mine)} lines")
        for shot, a, b, w in zip(mine, edges, edges[1:], want):
            pitch, speed = (1, 1) if shot.get("plain") else (PITCH, SPEED)
            trim = "silenceremove=start_periods=1:start_threshold=-40dB"
            chain = f"{trim},areverse,{trim},areverse,aresample=48000,asetrate={int(48000 * pitch)},aresample=48000,atempo={speed / pitch:.4f},loudnorm=I=-16:TP=-1.5"
            out = VOICE / f"{shot['id']}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(a), "-to", str(b), "-i", source, "-af", chain, "-ar", "48000", "-ac", "1", out], check=True)
            lengths[shot["id"]] = round(length(out), 3)
            print(f"  {shot['id']:5} {b - a:5.1f} s, expected {w:5.1f}{'   <-- check' if abs(b - a - w) > 0.35 * w + 0.8 else ''}")
    (FILM / "voice.json").write_text(json.dumps(lengths, indent=1) + "\n")


main()
