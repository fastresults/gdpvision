#!/usr/bin/env python3
"""Render a 1920x1080 24fps tour with smooth ease-in-out multi-move spotlight & zoom
driven by measured anchor rects and phrase timestamps.
Supports --check-only to emit annotated review stills before full video encoding.
"""
import argparse, json, math, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageDraw

W, H, FPS = 1920, 1080, 24

def ease_in_out(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)

def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t

def probe_duration(path: Path) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(path)
    ]).decode().strip()
    return float(out)

def draw_frame(base: Image.Image, zoom: float, cx: float, cy: float, spot):
    crop_w = W / zoom
    crop_h = H / zoom
    x0 = max(0.0, min(W - crop_w, cx - crop_w / 2.0))
    y0 = max(0.0, min(H - crop_h, cy - crop_h / 2.0))
    cropped = base.crop((x0, y0, x0 + crop_w, y0 + crop_h)).resize((W, H), Image.Resampling.LANCZOS)
    if spot:
        sx, sy, sw, sh = spot
        rx0 = (sx - x0) * zoom
        ry0 = (sy - y0) * zoom
        rx1 = rx0 + sw * zoom
        ry1 = ry0 + sh * zoom
        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(overlay)
        d.rectangle([0, 0, W, H], fill=(12, 16, 22, 42))
        d.rectangle([rx0, ry0, rx1, ry1], fill=(0, 0, 0, 0))
        d.rounded_rectangle([rx0 - 4, ry0 - 4, rx1 + 4, ry1 + 4], radius=10, outline=(196, 152, 68, 240), width=5)
        cropped = Image.alpha_composite(cropped.convert("RGBA"), overlay).convert("RGB")
    return cropped

def interp_key(keys, frac: float):
    if frac <= keys[0]["t"]:
        return keys[0]
    if frac >= keys[-1]["t"]:
        return keys[-1]
    for i in range(len(keys) - 1):
        a, b = keys[i], keys[i + 1]
        if a["t"] <= frac <= b["t"]:
            span = max(1e-6, b["t"] - a["t"])
            u = ease_in_out((frac - a["t"]) / span)
            spot = None
            if a.get("spot") and b.get("spot"):
                spot = [lerp(a["spot"][j], b["spot"][j], u) for j in range(4)]
            elif b.get("spot") and u > 0.2:
                spot = b["spot"]
            elif a.get("spot"):
                spot = a["spot"]
            return {
                "zoom": lerp(a["zoom"], b["zoom"], u),
                "cx": lerp(a["cx"], b["cx"], u),
                "cy": lerp(a["cy"], b["cy"], u),
                "spot": spot,
            }
    return keys[-1]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--plan", required=True)
    ap.add_argument("--check-only", action="store_true")
    args = ap.parse_args()
    plan = json.loads(Path(args.plan).read_text())
    frames_dir = Path(plan["frames_dir"])
    audio_dir = Path(plan["audio_dir"])
    check_dir = Path(plan.get("check_dir", Path(args.plan).parent / "check_frames"))
    check_dir.mkdir(parents=True, exist_ok=True)

    if args.check_only:
        for seg in plan["segments"]:
            base = Image.open(frames_dir / seg["img"]).convert("RGB")
            for idx, k in enumerate(seg["keys"]):
                if k.get("spot"):
                    img = draw_frame(base, k["zoom"], k["cx"], k["cy"], k["spot"])
                    img.save(check_dir / f"{seg['id']}_move{idx}.png")
        print("Wrote review stills to", check_dir)
        return

    chapters = []
    t_cursor = 0.0
    seg_videos = []
    seg_audios = []

    with tempfile.TemporaryDirectory() as tmp:
        tmp_p = Path(tmp)
        for s_idx, seg in enumerate(plan["segments"]):
            aud = audio_dir / seg["audio"]
            dur = probe_duration(aud) + 0.35
            chapters.append({
                "title": seg["chapter"]["title"],
                "startSec": round(t_cursor, 2),
                "press": seg["chapter"]["press"],
                "result": seg["chapter"]["result"],
            })
            t_cursor += dur
            base = Image.open(frames_dir / seg["img"]).convert("RGB")
            n_frames = max(1, int(round(dur * FPS)))
            seg_mp4 = tmp_p / f"seg_{s_idx:02d}.mp4"
            proc = subprocess.Popen([
                "ffmpeg", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "20",
                str(seg_mp4)
            ], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
            for f in range(n_frames):
                st = interp_key(seg["keys"], f / max(1, n_frames - 1))
                frame = draw_frame(base, st["zoom"], st["cx"], st["cy"], st["spot"])
                proc.stdin.write(frame.tobytes())
            proc.stdin.close()
            proc.wait()
            seg_videos.append(seg_mp4)
            seg_audios.append((aud, dur))

            if seg["id"] == plan.get("poster_segment"):
                best_k = next((k for k in seg["keys"] if k.get("spot")), seg["keys"][0])
                draw_frame(base, best_k["zoom"], best_k["cx"], best_k["cy"], best_k.get("spot")).save(
                    plan["out_poster"], quality=90
                )

        vlist = tmp_p / "vlist.txt"
        vlist.write_text("\n".join(f"file '{v}'" for v in seg_videos))
        vcat = tmp_p / "video_only.mp4"
        subprocess.check_call(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(vlist), "-c", "copy", str(vcat)], stderr=subprocess.DEVNULL)

        padded_auds = []
        for i, (aud, dur) in enumerate(seg_audios):
            pa = tmp_p / f"a_{i:02d}.wav"
            subprocess.check_call([
                "ffmpeg", "-y", "-i", str(aud),
                "-af", f"apad=whole_dur={dur:.3f},loudnorm=I=-16:TP=-1.5:LRA=11",
                "-ar", "48000", "-ac", "2", str(pa)
            ], stderr=subprocess.DEVNULL)
            padded_auds.append(pa)

        alist = tmp_p / "alist.txt"
        alist.write_text("\n".join(f"file '{a}'" for a in padded_auds))
        narr = tmp_p / "narr.wav"
        subprocess.check_call(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(alist), "-c", "copy", str(narr)], stderr=subprocess.DEVNULL)

        music = plan.get("music_file")
        if music and Path(music).exists():
            vol = plan.get("music_volume", 0.065)
            subprocess.check_call([
                "ffmpeg", "-y", "-i", str(vcat), "-i", str(narr), "-stream_loop", "-1", "-i", str(music),
                "-filter_complex", f"[2:a]volume={vol}[m];[1:a][m]amix=inputs=2:duration=first:dropout_transition=2[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-movflags", "+faststart", str(plan["out_video"])
            ], stderr=subprocess.DEVNULL)
        else:
            subprocess.check_call([
                "ffmpeg", "-y", "-i", str(vcat), "-i", str(narr),
                "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                "-movflags", "+faststart", str(plan["out_video"])
            ], stderr=subprocess.DEVNULL)

    Path(plan["out_chapters"]).write_text(json.dumps(chapters, indent=2))
    print(f"Rendered {plan['out_video']} ({t_cursor:.1f}s, {len(chapters)} chapters)")

if __name__ == "__main__":
    main()