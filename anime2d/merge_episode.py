#!/usr/bin/env python3
# VSUB_ANIME2D_RIG_V2
"""anime2d/merge_episode.py — Nối 24 FPS CFR mượt + Chuyển cảnh điện ảnh + Loudnorm Stereo Master."""

from __future__ import annotations

import json
import math
import shutil
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

W, H, FPS = 1280, 720, 24


def get_ffmpeg() -> str:
    p = shutil.which("ffmpeg")
    if p:
        return p
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def apply_trans(f_prev: np.ndarray, f_next: np.ndarray, kind: str, alpha: float) -> np.ndarray:
    k = str(kind or "cut").lower()
    if k == "flash":
        w_amt = math.sin(alpha * math.pi) * 0.85
        base = f_prev if alpha < 0.5 else f_next
        return cv2.addWeighted(base, 1.0 - w_amt, np.full_like(base, 255), w_amt, 0)
    if k in ("whip_left", "whip_right"):
        dir_s = -1 if k == "whip_left" else 1
        out = np.zeros_like(f_prev)
        cx = max(0, min(W, W - int(round(alpha * W)) if dir_s < 0 else int(round(alpha * W))))
        if dir_s < 0:
            if cx > 0: out[:, :cx] = f_prev[:, W - cx:]
            if cx < W: out[:, cx:] = f_next[:, :W - cx]
        else:
            if cx > 0: out[:, :cx] = f_next[:, W - cx:]
            if cx < W: out[:, cx:] = f_prev[:, :W - cx]
        bk = max(5, int(math.sin(alpha * math.pi) * 33) | 1)
        kern = np.zeros((bk, bk), dtype=np.float32)
        kern[bk // 2, :] = 1.0 / float(bk)
        return cv2.filter2D(out, -1, kern)
    if k == "fade_black":
        g = max(0.0, 1.0 - alpha * 2.0) if alpha < 0.5 else min(1.0, (alpha - 0.5) * 2.0)
        src = f_prev if alpha < 0.5 else f_next
        return np.clip(src.astype(np.float32) * g, 0, 255).astype(np.uint8)
    return cv2.addWeighted(f_prev, 1.0 - alpha, f_next, alpha, 0)


def main() -> None:
    if len(sys.argv) < 5:
        print("Usage: merge_episode.py <timeline.json> <clips_dir> <master_audio.wav> <output_mp4>")
        sys.exit(2)
    tl = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    clips_dir, master_wav, out_mp4 = Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    shots = list(tl.get("shots") or [])

    ff_bin = get_ffmpeg()
    raw_mp4 = out_mp4.with_suffix(".video_only.mp4")
    proc = subprocess.Popen([
        ff_bin, "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-bf", "0", "-g", str(FPS), "-keyint_min", str(FPS), "-sc_threshold", "0",
        "-fps_mode", "cfr", "-video_track_timescale", "24000",
        "-crf", "20", "-preset", "veryfast",
        str(raw_mp4),
    ], stdin=subprocess.PIPE)
    assert proc.stdin is not None

    prev_tail: list[np.ndarray] = []
    prev_trans = "cut"
    total_written = 0
    try:
        for ci, sh in enumerate(shots):
            idx = int(sh.get("index", ci))
            sid = str(sh.get("id") or f"S{idx + 1:02d}")
            cp = clips_dir / f"{idx:03d}_{sid}.mp4"
            cap = cv2.VideoCapture(str(cp))
            frames = []
            while True:
                ok, fr = cap.read()
                if not ok:
                    break
                frames.append(fr)
            cap.release()
            if not frames:
                continue
            tlen = 0
            if ci > 0 and prev_tail:
                tmap = {"flash": 4, "whip_left": 5, "whip_right": 5, "dissolve": 7, "fade_black": 10}
                tlen = min(tmap.get(prev_trans, 0), len(prev_tail), len(frames))
            for fi, fr in enumerate(frames):
                if fi < tlen:
                    fr = apply_trans(prev_tail[-(tlen - fi)], fr, prev_trans, (fi + 1) / float(tlen + 1))
                proc.stdin.write(fr.tobytes())
                total_written += 1
            prev_tail = frames[-12:]
            prev_trans = str(sh.get("transition") or "cut").lower()
    finally:
        proc.stdin.close()
        rc = proc.wait()
        if rc != 0:
            raise RuntimeError(f"ffmpeg video merge failed rc={rc}")

    subprocess.run([
        ff_bin, "-y", "-v", "error",
        "-i", str(raw_mp4), "-i", str(master_wav),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-af", "loudnorm=I=-15:TP=-1.5:LRA=11",
        "-movflags", "+faststart", "-shortest",
        str(out_mp4),
    ], check=True)
    raw_mp4.unlink(missing_ok=True)
    print(f"[anime2d-merge] XONG! {out_mp4.name} ({out_mp4.stat().st_size/1048576:.2f} MB · {total_written}f = {total_written/FPS:.2f}s @ 24fps)", flush=True)


if __name__ == "__main__":
    main()
