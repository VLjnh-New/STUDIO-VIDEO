#!/usr/bin/env python3
# VSUB_MANJU_25D_V1
"""manju/merge_episode.py — Frame-Accurate Cinematic Transitions (Cut/Flash/Whip/Dissolve) + Loudnorm Audio Master."""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

W, H = 1280, 720
FPS = 24


def log(*args) -> None:
    print(*args, flush=True)


def get_ffmpeg() -> str:
    import shutil
    p = shutil.which("ffmpeg")
    if p:
        return p
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def motion_blur_horizontal(frame: np.ndarray, ksize: int) -> np.ndarray:
    k = max(3, int(ksize) | 1)
    kernel = np.zeros((k, k), dtype=np.float32)
    kernel[k // 2, :] = 1.0 / float(k)
    return cv2.filter2D(frame, -1, kernel)


def apply_transition_pair(f_prev: np.ndarray, f_next: np.ndarray, kind: str, alpha: float) -> np.ndarray:
    """Chuyển cảnh mượt đúng frame-grid (giữ nguyên tổng số frame, KHÔNG bao giờ lệch âm thanh!)."""
    k = str(kind or "cut").lower()
    if k == "flash":
        # 4-frame brilliant white anime flash cut
        w_amt = math.sin(alpha * 3.14159) * 0.88
        base = f_prev if alpha < 0.5 else f_next
        white = np.full_like(base, 255)
        return cv2.addWeighted(base, 1.0 - w_amt, white, w_amt, 0)
    if k in ("whip_left", "whip_right"):
        # Directional high-speed whip pan motion blur
        dir_s = -1 if k == "whip_left" else 1
        shift = int(round(alpha * W)) * dir_s
        out = np.zeros_like(f_prev)
        if dir_s < 0:
            cut_x = max(0, min(W, W - int(round(alpha * W))))
            if cut_x > 0:
                out[:, :cut_x] = f_prev[:, W - cut_x:]
            if cut_x < W:
                out[:, cut_x:] = f_next[:, :W - cut_x]
        else:
            cut_x = max(0, min(W, int(round(alpha * W))))
            if cut_x > 0:
                out[:, :cut_x] = f_next[:, W - cut_x:]
            if cut_x < W:
                out[:, cut_x:] = f_prev[:, :W - cut_x]
        blur_k = max(5, int(math.sin(alpha * 3.14159) * 35))
        return motion_blur_horizontal(out, blur_k)
    if k == "fade_black":
        if alpha < 0.5:
            g = max(0.0, 1.0 - alpha * 2.0)
            return np.clip(f_prev.astype(np.float32) * g, 0, 255).astype(np.uint8)
        g = min(1.0, (alpha - 0.5) * 2.0)
        return np.clip(f_next.astype(np.float32) * g, 0, 255).astype(np.uint8)
    # dissolve (smooth crossfade)
    return cv2.addWeighted(f_prev, 1.0 - alpha, f_next, alpha, 0)


import math


def main() -> None:
    if len(sys.argv) < 5:
        print("Usage: merge_episode.py <timeline.json> <clips_dir> <master_audio.wav> <output_mp4> [art_dir]")
        sys.exit(2)

    tl = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    clips_dir = Path(sys.argv[2])
    master_wav = Path(sys.argv[3])
    out_mp4 = Path(sys.argv[4])
    art_dir = Path(sys.argv[5]) if len(sys.argv) > 5 else None
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    shots = list(tl.get("shots") or [])
    clip_files = []
    for sh in shots:
        idx = int(sh.get("index", 0))
        sid = str(sh.get("id") or f"S{idx + 1:02d}")
        cp = clips_dir / f"{idx:03d}_{sid}.mp4"
        if not cp.is_file():
            raise FileNotFoundError(f"Thiếu clip đã render cho shot {sid}: {cp}")
        clip_files.append((cp, sh))

    # Build raw stitched video with in-place frame-accurate transitions (total frame count == exact timeline!)
    raw_mp4 = out_mp4.with_suffix(".video_only.mp4")
    ff_bin = get_ffmpeg()
    ff_cmd = [
        ff_bin, "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-bf", "0", "-g", str(FPS), "-keyint_min", str(FPS), "-sc_threshold", "0",
        "-fps_mode", "cfr", "-video_track_timescale", "24000",
        "-crf", "19", "-preset", "veryfast",
        str(raw_mp4),
    ]
    proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)
    assert proc.stdin is not None

    prev_tail: list[np.ndarray] = []
    prev_trans = "cut"
    total_written = 0

    try:
        for ci, (cp, sh) in enumerate(clip_files):
            cap = cv2.VideoCapture(str(cp))
            frames: list[np.ndarray] = []
            while True:
                ok, fr = cap.read()
                if not ok:
                    break
                frames.append(fr)
            cap.release()
            if not frames:
                continue

            # Apply incoming transition using last few frames of previous shot (in-place, zero drift!)
            trans_len = 0
            if ci > 0 and prev_tail:
                if prev_trans == "flash":
                    trans_len = min(4, len(prev_tail), len(frames))
                elif prev_trans in ("whip_left", "whip_right"):
                    trans_len = min(5, len(prev_tail), len(frames))
                elif prev_trans == "dissolve":
                    trans_len = min(7, len(prev_tail), len(frames))
                elif prev_trans == "fade_black":
                    trans_len = min(10, len(prev_tail), len(frames))

            for fi, fr in enumerate(frames):
                if fi < trans_len:
                    alpha = (fi + 1) / float(trans_len + 1)
                    prev_f = prev_tail[-(trans_len - fi)]
                    fr = apply_transition_pair(prev_f, fr, prev_trans, alpha)
                proc.stdin.write(fr.tobytes())
                total_written += 1

            prev_tail = frames[-12:]
            prev_trans = str(sh.get("transition") or "cut").lower()
    finally:
        proc.stdin.close()
        rc = proc.wait()
        if rc != 0:
            raise RuntimeError(f"ffmpeg video merge lỗi rc={rc}")

    # Mux with loudnorm stereo audio (exact -shortest safe sync)
    mux_cmd = [
        ff_bin, "-y", "-v", "error",
        "-i", str(raw_mp4),
        "-i", str(master_wav),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-af", "loudnorm=I=-15:TP=-1.5:LRA=11",
        "-movflags", "+faststart",
        "-shortest",
        str(out_mp4),
    ]
    subprocess.run(mux_cmd, check=True)
    raw_mp4.unlink(missing_ok=True)

    # Save crisp 1280x720 thumbnail from best action shot (or shot 1)
    if art_dir and art_dir.is_dir():
        thumb_src = None
        for sh in shots:
            if str(sh.get("act") or "").lower() == "skill_unleash":
                cand = art_dir / f"{sh.get('id')}.jpg"
                if cand.is_file():
                    thumb_src = cand
                    break
        if thumb_src is None:
            cand0 = art_dir / f"{shots[0].get('id', 'S01')}.jpg"
            if cand0.is_file():
                thumb_src = cand0
        if thumb_src is not None:
            thumb_out = out_mp4.parent / "bia_ngang.jpg"
            thumb_out.write_bytes(thumb_src.read_bytes())

    sz_mb = out_mp4.stat().st_size / (1024 * 1024)
    log(f"[manju-merge] HOÀN TẤT! {out_mp4.name} ({sz_mb:.2f} MB · {total_written} frames = {total_written/FPS:.2f}s @ 24 FPS CFR)")


if __name__ == "__main__":
    main()
