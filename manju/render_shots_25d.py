#!/usr/bin/env python3
# VSUB_MANJU_25D_V1
"""manju/render_shots_25d.py — True 2.5D Depth-Parallax + Sakuga Impact Frames + Live VFX + Cinema Subtitles (24 FPS CFR)."""

from __future__ import annotations

import argparse
import json
import math
import os
import subprocess
import sys
import time
from pathlib import Path

import cv2
import httpx
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
FPS = 24
DEPTH_MODEL_URL = "https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model_quantized.onnx"

ELEMENT_BGR = {
    "fire": (25, 128, 255),
    "ice": (255, 224, 56),
    "dna": (118, 255, 48),
    "plasma": (255, 178, 36),
    "void": (235, 64, 196),
    "gold": (54, 212, 255),
}
ELEMENT_RGB = {k: (v[2], v[1], v[0]) for k, v in ELEMENT_BGR.items()}


def log(*args) -> None:
    print(*args, flush=True)


def get_ffmpeg() -> str:
    import shutil
    p = shutil.which("ffmpeg")
    if p:
        return p
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def find_vn_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    cache_dir = os.environ.get("VSUB_MANJU_CACHE", str(Path.home() / ".cache" / "vsub_manju"))
    candidates = [
        os.path.join(cache_dir, "NotoSans-Bold.ttf"),
        "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/segoeui.ttf",
    ]
    for p in candidates:
        if os.path.isfile(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


class DepthEstimator:
    """Depth-Anything-V2-Small ONNX (tự tải & cache ~25MB, chạy ~0.25s/ảnh trên CPU)."""

    def __init__(self, cache_dir: Path):
        self.session = None
        self.input_name = ""
        cache_dir.mkdir(parents=True, exist_ok=True)
        model_path = cache_dir / "depth_anything_v2_small_q.onnx"
        try:
            if not model_path.is_file() or model_path.stat().st_size < 1_000_000:
                log("[depth] Tải Depth-Anything-V2-Small ONNX (~25MB)...")
                with httpx.stream("GET", DEPTH_MODEL_URL, follow_redirects=True, timeout=90.0) as r:
                    r.raise_for_status()
                    tmp = model_path.with_suffix(".part")
                    with open(tmp, "wb") as fh:
                        for chunk in r.iter_bytes(262144):
                            fh.write(chunk)
                    tmp.replace(model_path)
            import onnxruntime as ort
            opts = ort.SessionOptions()
            opts.intra_op_num_threads = min(4, os.cpu_count() or 2)
            self.session = ort.InferenceSession(str(model_path), sess_options=opts, providers=["CPUExecutionProvider"])
            self.input_name = self.session.get_inputs()[0].name
            log("[depth] Depth-Anything-V2-Small ONNX sẵn sàng!")
        except Exception as exc:
            log(f"[depth] Fallback heuristic depth (không chặn render): {exc}")
            self.session = None

    def infer(self, bgr: np.ndarray) -> np.ndarray:
        oh, ow = bgr.shape[:2]
        if self.session is not None:
            try:
                rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
                inp = cv2.resize(rgb, (518, 518), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
                inp = (inp - np.array([0.485, 0.456, 0.406], dtype=np.float32)) / np.array([0.229, 0.224, 0.225], dtype=np.float32)
                tensor = np.transpose(inp, (2, 0, 1))[None, ...].astype(np.float32)
                out = self.session.run(None, {self.input_name: tensor})[0]
                d = out[0] if out.ndim == 3 else (out[0, 0] if out.ndim == 4 else out)
                d = cv2.resize(d.astype(np.float32), (ow, oh), interpolation=cv2.INTER_LINEAR)
                d_min, d_max = float(d.min()), float(d.max())
                d = (d - d_min) / max(1e-6, d_max - d_min)
                # Edge-preserving smooth so parallax displacement has ZERO jagged tearing!
                d = cv2.GaussianBlur(d, (21, 21), 0)
                return np.clip(d, 0.0, 1.0).astype(np.float32)
            except Exception as exc:
                log(f"[depth] infer warn: {exc}")
        # Graceful geometric depth fallback (bottom-center foreground, top sky far)
        yy, xx = np.mgrid[0:oh, 0:ow].astype(np.float32)
        yn = yy / float(oh)
        xn = (xx - ow * 0.5) / float(ow * 0.5)
        d = np.clip(0.25 + 0.55 * yn + 0.22 * np.exp(-(xn * xn * 1.6 + (yn - 0.55) ** 2 * 3.0)), 0.0, 1.0)
        return d.astype(np.float32)


def ease_in_out(u: float) -> float:
    u = max(0.0, min(1.0, u))
    return u * u * (3.0 - 2.0 * u)


def camera_transform_params(cam_type: str, u: float, t_s: float, impact_t: float | None = None):
    """Trả về (zoom, pan_x, pan_y, parallax_x, parallax_y, shake_x, shake_y)."""
    e = ease_in_out(u)
    # Subtle organic handheld cinema breathing on EVERY shot so art always feels alive!
    breath_x = math.sin(t_s * 1.15) * 3.2
    breath_y = math.cos(t_s * 0.85) * 2.2
    ct = str(cam_type or "dolly_in").lower()

    zoom = 1.05
    px = py = 0.0
    par_x = par_y = 0.0
    sx = sy = 0.0

    if ct == "dolly_in":
        zoom = 1.04 + 0.11 * e
        par_x = (e - 0.5) * 20.0
        par_y = -6.0 * e
    elif ct == "dolly_out":
        zoom = 1.16 - 0.11 * e
        par_x = (0.5 - e) * 18.0
        par_y = 5.0 * e
    elif ct == "pan_left":
        zoom = 1.11 + 0.03 * e
        px = 26.0 * (1.0 - 2.0 * e)
        par_x = -26.0 * (e - 0.5)
    elif ct == "pan_right":
        zoom = 1.11 + 0.03 * e
        px = -26.0 * (1.0 - 2.0 * e)
        par_x = 26.0 * (e - 0.5)
    elif ct == "orbit_hero":
        zoom = 1.08 + 0.06 * math.sin(e * math.pi)
        ang = (e - 0.5) * 2.0
        px = -14.0 * ang
        par_x = 32.0 * ang
        par_y = -8.0 * math.sin(e * math.pi)
    elif ct == "dutch_rise":
        zoom = 1.10 + 0.07 * e
        py = 24.0 * (1.0 - e) - 10.0 * e
        par_y = -18.0 * (e - 0.5)
    elif ct == "handheld_tense":
        zoom = 1.06 + 0.08 * e
        sx = math.sin(t_s * 7.3) * 3.2 + math.sin(t_s * 13.7) * 1.4
        sy = math.cos(t_s * 6.1) * 2.6 + math.cos(t_s * 11.3) * 1.1
        par_x = math.sin(t_s * 0.9) * 16.0
    elif ct in ("whip_zoom_impact", "impact_zoom"):
        # Fast kinetic snap-in at impact_t, then dramatic slow drift
        it = impact_t if impact_t is not None else 0.22
        if u < it:
            k = (u / max(0.05, it)) ** 2
            zoom = 1.04 + 0.14 * k
            par_x = 18.0 * k
        else:
            k2 = (u - it) / max(0.05, 1.0 - it)
            zoom = 1.18 - 0.04 * ease_in_out(k2)
            par_x = 18.0 - 22.0 * k2
    else:
        zoom = 1.05 + 0.09 * e
        par_x = (e - 0.5) * 16.0

    # Decaying high-impact camera shake right after impact_t
    if impact_t is not None and u >= impact_t:
        dt_imp = (u - impact_t) * max(1.5, t_s / max(0.01, u))
        if dt_imp < 0.55:
            decay = math.exp(-dt_imp * 7.5)
            sx += math.sin(dt_imp * 95.0) * 18.0 * decay
            sy += math.cos(dt_imp * 82.0) * 14.0 * decay

    return zoom, px + breath_x, py + breath_y, par_x, par_y, sx, sy


def render_25d_frame(
    img_bgr: np.ndarray,
    depth: np.ndarray,
    base_x: np.ndarray,
    base_y: np.ndarray,
    cam_type: str,
    u: float,
    t_s: float,
    impact_t: float | None = None,
    shockwave_u: float | None = None,
) -> np.ndarray:
    """Biến đổi khung hình bằng True 2.5D Depth Displacement + Camera Zoom/Pan + Shockwave Warp."""
    zoom, px, py, par_x, par_y, sx, sy = camera_transform_params(cam_type, u, t_s, impact_t)
    cx, cy = W * 0.5, H * 0.5
    inv_z = 1.0 / max(1.02, zoom)

    # Foreground (depth ~ 1) shifts 3x more than background (depth ~ 0) for real 2.5D 3D separation!
    d_centered = (depth - 0.35)
    map_x = cx + (base_x - cx) * inv_z + px + sx - d_centered * par_x
    map_y = cy + (base_y - cy) * inv_z + py + sy - d_centered * par_y

    # Radial Shockwave Distortion Ring physically warping the artwork pixels on skill impact!
    if shockwave_u is not None and 0.0 < shockwave_u < 1.0:
        dx = base_x - cx
        dy = base_y - cy
        dist = np.sqrt(dx * dx + dy * dy) + 1e-4
        radius = shockwave_u * 780.0
        band = np.exp(-((dist - radius) / 52.0) ** 2) * (1.0 - shockwave_u) * 26.0
        map_x = map_x - (dx / dist) * band
        map_y = map_y - (dy / dist) * band

    frame = cv2.remap(
        img_bgr,
        map_x.astype(np.float32),
        map_y.astype(np.float32),
        interpolation=cv2.INTER_LINEAR,
        borderMode=cv2.BORDER_REFLECT_101,
    )
    return frame


def apply_sakuga_impact_post(frame: np.ndarray, dt_imp: float, elem_bgr: tuple[int, int, int]) -> np.ndarray:
    """Hiệu ứng Sakuga Anime Nhật: Impact Frame đen-trắng tương phản + chớp trắng + lệch kênh màu RGB!"""
    if dt_imp < 0.0 or dt_imp > 0.48:
        return frame
    out = frame
    # Frame 0 (0..45ms): Blinding impact bloom flash
    if dt_imp < 0.046:
        tint = np.full_like(out, (245, 248, 255), dtype=np.uint8)
        out = cv2.addWeighted(out, 0.42, tint, 0.58, 0)
    # Frame 1-2 (46..95ms): Classic Japanese Anime High-Contrast B&W/Tinted Sakuga Impact Frame!
    elif dt_imp < 0.095:
        gray = cv2.cvtColor(out, cv2.COLOR_BGR2GRAY)
        _, bw = cv2.threshold(gray, 118, 255, cv2.THRESH_BINARY)
        bw_bgr = cv2.cvtColor(bw, cv2.COLOR_GRAY2BGR)
        # Tint white highlights with element energy color!
        elem_layer = np.zeros_like(out)
        elem_layer[:] = elem_bgr
        styled = cv2.addWeighted(bw_bgr, 0.72, elem_layer, 0.28, 0)
        out = cv2.addWeighted(out, 0.22, styled, 0.78, 0)
    # 95..450ms: Decaying RGB Chromatic Aberration Split!
    if 0.04 <= dt_imp <= 0.44:
        shift = int(round(14.0 * math.exp(-(dt_imp - 0.04) * 7.5)))
        if shift >= 2:
            b, g, r = cv2.split(out)
            r_s = np.roll(r, shift, axis=1)
            b_s = np.roll(b, -shift, axis=1)
            out = cv2.merge([b_s, g, r_s])
    return out


class ParticleSystem:
    """Hệ thống hạt VFX 24 FPS mượt mà (tuyết 3 lớp bão, tàn lửa lò, tế bào DNA phát sáng, mảnh băng vỡ)."""

    def __init__(self, seed: int, count: int = 120):
        rng = np.random.default_rng(seed)
        self.x = rng.uniform(0, W, count).astype(np.float32)
        self.y = rng.uniform(0, H, count).astype(np.float32)
        self.z = rng.uniform(0.25, 1.0, count).astype(np.float32)  # depth layer: 1=close big bokeh, 0.25=far mist
        self.phase = rng.uniform(0, 6.28, count).astype(np.float32)
        self.sz = (1.5 + self.z * 5.2).astype(np.float32)

    def draw_blizzard(self, frame: np.ndarray, t_s: float) -> np.ndarray:
        overlay = np.zeros_like(frame)
        # Diagonal howling -70C blizzard wind blowing right-to-left
        vx = -290.0 * (0.45 + self.z * 1.45)
        vy = 135.0 * (0.45 + self.z * 1.25)
        px = (self.x + vx * t_s + np.sin(t_s * 2.2 + self.phase) * 22.0 * self.z) % W
        py = (self.y + vy * t_s) % H
        for i in range(len(self.x)):
            x0, y0 = int(px[i]), int(py[i])
            r = max(1, int(self.sz[i]))
            bright = int(135 + 115 * self.z[i])
            col = (min(255, bright + 25), min(255, bright + 12), bright)
            if self.z[i] > 0.72:
                # Close fast snow streak
                x1, y1 = x0 + int(14 * self.z[i]), y0 - int(6 * self.z[i])
                cv2.line(overlay, (x0, y0), (x1, y1), col, max(2, r // 2), cv2.LINE_AA)
            else:
                cv2.circle(overlay, (x0, y0), r, col, -1, cv2.LINE_AA)
        return cv2.addWeighted(frame, 1.0, overlay, 0.72, 0)

    def draw_embers(self, frame: np.ndarray, t_s: float, intense: bool = False) -> np.ndarray:
        overlay = np.zeros_like(frame)
        vy = (-110.0 if not intense else -210.0) * (0.5 + self.z)
        vx = 55.0 * np.sin(t_s * 1.8 + self.phase)
        px = (self.x + vx * t_s * 0.4 + np.sin(t_s * 3.1 + self.phase) * 28.0) % W
        py = (self.y + vy * t_s) % H
        n_draw = len(self.x) if intense else len(self.x) // 2
        for i in range(n_draw):
            x0, y0 = int(px[i]), int(py[i])
            r = max(1, int(self.sz[i] * (0.85 if intense else 0.65)))
            # Outer orange glow + hot yellow-white core
            cv2.circle(overlay, (x0, y0), r + 2, (15, 95, 255), -1, cv2.LINE_AA)
            cv2.circle(overlay, (x0, y0), max(1, r - 1), (140, 235, 255), -1, cv2.LINE_AA)
        # Subtle warm flickering rim glow from bottom furnace
        flick = 0.06 + 0.04 * math.sin(t_s * 14.0) + 0.025 * math.cos(t_s * 23.0)
        if intense:
            flick *= 1.8
        glow = np.zeros_like(frame)
        cv2.circle(glow, (W // 2, H + 120), 520, (25, 110, 255), -1)
        glow = cv2.GaussianBlur(glow, (0, 0), 85)
        out = cv2.addWeighted(frame, 1.0, overlay, 0.88, 0)
        return cv2.addWeighted(out, 1.0, glow, flick, 0)

    def draw_dna_regen(self, frame: np.ndarray, t_s: float) -> np.ndarray:
        overlay = np.zeros_like(frame)
        # Glowing emerald/cyan Double Helix DNA strands + rising healing cells!
        pulse = 0.65 + 0.35 * math.sin(t_s * 5.2)
        for strand_x in (int(W * 0.14), int(W * 0.86)):
            pts1, pts2 = [], []
            for k in range(22):
                yy = int(H * (k / 21.0))
                ang = k * 0.55 - t_s * 4.2
                dx = int(math.sin(ang) * 44.0)
                pts1.append((strand_x + dx, yy))
                pts2.append((strand_x - dx, yy))
                if k % 2 == 0:
                    cv2.line(overlay, pts1[-1], pts2[-1], (140, 255, 100), 2, cv2.LINE_AA)
            for p_list, col in ((pts1, (180, 255, 80)), (pts2, (255, 230, 70))):
                for j in range(len(p_list) - 1):
                    cv2.line(overlay, p_list[j], p_list[j + 1], col, 3, cv2.LINE_AA)
                for pt in p_list:
                    cv2.circle(overlay, pt, 5, (210, 255, 180), -1, cv2.LINE_AA)
        # Rising luminous healing spores
        py = (self.y - t_s * 95.0 * (0.4 + self.z)) % H
        px = (self.x + np.sin(t_s * 2.5 + self.phase) * 18.0) % W
        for i in range(0, len(self.x), 2):
            cv2.circle(overlay, (int(px[i]), int(py[i])), max(2, int(self.sz[i] * 0.7)), (135, 255, 95), -1, cv2.LINE_AA)
        overlay = cv2.GaussianBlur(overlay, (0, 0), 3.0)
        return cv2.addWeighted(frame, 1.0, overlay, 0.52 * pulse, 0)


def draw_anime_slash(frame: np.ndarray, u: float, elem_bgr: tuple[int, int, int], mirror: bool = False) -> np.ndarray:
    """Vẽ nhát chém / vuốt băng sắc lẹm kiểu Anime xé toạc màn hình trong 0.35s + mảnh vỡ."""
    if u < 0.08 or u > 0.65:
        return frame
    p = (u - 0.08) / 0.57
    overlay = np.zeros_like(frame)
    # Tapered sweeping arc
    n_pts = 28
    head = min(1.0, p * 2.4)
    tail = max(0.0, (p - 0.25) * 1.45)
    if head <= tail:
        return frame
    pts = []
    for i in range(n_pts):
        f = tail + (head - tail) * (i / (n_pts - 1))
        x = int((W * (0.12 + 0.78 * f)) if not mirror else (W * (0.88 - 0.78 * f)))
        y = int(H * (0.76 - 0.56 * f) - math.sin(f * math.pi) * 115.0)
        pts.append((x, y))
    for i in range(len(pts) - 1):
        thick = max(2, int(math.sin((i + 1) / len(pts) * math.pi) * 28.0 * (1.0 - p * 0.6)))
        cv2.line(overlay, pts[i], pts[i + 1], elem_bgr, thick + 10, cv2.LINE_AA)
        cv2.line(overlay, pts[i], pts[i + 1], (255, 255, 255), max(2, thick // 2), cv2.LINE_AA)
    # Crystal shatter shards flying off slash midpoint
    if p > 0.18:
        mx, my = W // 2, int(H * 0.44)
        for k in range(16):
            ang = k * 0.39 + 0.2
            dist = (p - 0.18) * (320.0 + (k % 5) * 95.0)
            sx = int(mx + math.cos(ang) * dist)
            sy = int(my + math.sin(ang) * dist * 0.7)
            sz = max(3, int((1.0 - p) * 16.0))
            poly = np.array([[sx, sy - sz], [sx + sz, sy], [sx, sy + sz], [sx - sz // 2, sy]], np.int32)
            cv2.fillConvexPoly(overlay, poly, elem_bgr, cv2.LINE_AA)
            cv2.polylines(overlay, [poly], True, (255, 255, 255), 1, cv2.LINE_AA)
    glow = cv2.GaussianBlur(overlay, (0, 0), 7.0)
    out = cv2.addWeighted(frame, 1.0, glow, 0.75, 0)
    return cv2.addWeighted(out, 1.0, overlay, 0.85, 0)


def draw_plasma_beam(frame: np.ndarray, u: float, t_s: float, elem_bgr: tuple[int, int, int]) -> np.ndarray:
    """Vẽ tia năng lượng / đại pháo nhiệt + tia sét phân nhánh kiểu Solo Leveling."""
    if u < 0.10 or u > 0.85:
        return frame
    p = (u - 0.10) / 0.75
    amp = math.sin(min(1.0, p * 4.0) * math.pi * 0.5) * (1.0 - max(0.0, (p - 0.7) / 0.3))
    overlay = np.zeros_like(frame)
    y_beam = int(H * 0.48 + math.sin(t_s * 42.0) * 6.0)
    thick = max(6, int((44.0 + 14.0 * math.sin(t_s * 60.0)) * amp))
    cv2.line(overlay, (0, y_beam + 35), (W, y_beam - 35), elem_bgr, thick + 24, cv2.LINE_AA)
    cv2.line(overlay, (0, y_beam + 35), (W, y_beam - 35), (255, 255, 255), max(4, thick // 2), cv2.LINE_AA)
    # Jagged procedural lightning bolts around beam
    rng = np.random.default_rng(int(t_s * 24) + 77)
    for _ in range(4):
        pts = []
        for s in range(10):
            bx = int(W * s / 9.0)
            by = int(y_beam + 35 - 70 * (s / 9.0) + rng.integers(-65, 65))
            pts.append((bx, by))
        for j in range(len(pts) - 1):
            cv2.line(overlay, pts[j], pts[j + 1], (255, 250, 220), 2, cv2.LINE_AA)
    glow = cv2.GaussianBlur(overlay, (0, 0), 11.0)
    out = cv2.addWeighted(frame, 1.0, glow, 0.72 * amp, 0)
    return cv2.addWeighted(out, 1.0, overlay, 0.80 * amp, 0)


def draw_speedlines(frame: np.ndarray, t_s: float, elem_bgr: tuple[int, int, int], strength: float = 0.55) -> np.ndarray:
    """Vẽ vạch tốc độ Anime xung quanh viền khung hình tạo lực lao cực gắt."""
    overlay = np.zeros_like(frame)
    cx, cy = W // 2, H // 2
    n_lines = 48
    seed_frame = int(t_s * 12.0)
    for i in range(n_lines):
        ang = (i / float(n_lines)) * 2.0 * math.pi + (seed_frame % 3) * 0.04
        r_in = 340 + ((i * 73 + seed_frame * 29) % 150)
        r_out = 860
        x0, y0 = int(cx + math.cos(ang) * r_in), int(cy + math.sin(ang) * r_in * 0.65)
        x1, y1 = int(cx + math.cos(ang) * r_out), int(cy + math.sin(ang) * r_out * 0.65)
        col = (255, 255, 255) if i % 3 != 0 else elem_bgr
        cv2.line(overlay, (x0, y0), (x1, y1), col, 2 if i % 2 else 3, cv2.LINE_AA)
    return cv2.addWeighted(frame, 1.0, overlay, strength, 0)


def draw_frost_vignette(frame: np.ndarray, strength: float = 0.35) -> np.ndarray:
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    xn = (xx - W * 0.5) / (W * 0.5)
    yn = (yy - H * 0.5) / (H * 0.5)
    rad = np.clip((xn * xn + yn * yn - 0.55) / 0.95, 0.0, 1.0) * strength
    frost = np.zeros_like(frame)
    frost[:, :, 0] = 230
    frost[:, :, 1] = 190
    frost[:, :, 2] = 120
    alpha = rad[..., None]
    out = frame.astype(np.float32) * (1.0 - alpha * 0.45) + frost.astype(np.float32) * (alpha * 0.38)
    return np.clip(out, 0, 255).astype(np.uint8)


def render_skill_cutin_frame(
    face_bgr: np.ndarray,
    u: float,
    t_s: float,
    skill_name: str,
    elem_key: str,
    font_skill: ImageFont.FreeTypeFont | ImageFont.ImageFont,
) -> np.ndarray:
    """Dựng khung hình SAKUGA SKILL CUT-IN: dải mắt nghiêng chém ngang màn hình + tốc độ + tên chiêu rực lửa!"""
    ebgr = ELEMENT_BGR.get(elem_key, ELEMENT_BGR["fire"])
    ergb = ELEMENT_RGB.get(elem_key, ELEMENT_RGB["fire"])

    # Dark elemental background + horizontal high-speed anime streaks
    canvas = np.zeros((H, W, 3), dtype=np.uint8)
    canvas[:, :, 0] = int(ebgr[0] * 0.14)
    canvas[:, :, 1] = int(ebgr[1] * 0.14)
    canvas[:, :, 2] = int(ebgr[2] * 0.14)

    # Animated fast horizontal speed streaks
    rng = np.random.default_rng(int(t_s * 24) + 19)
    for _ in range(42):
        yy = int(rng.integers(0, H))
        lx = int(rng.integers(-100, W))
        ll = int(rng.integers(140, 520))
        cv2.line(canvas, (lx, yy), (lx + ll, yy - 35), ebgr, int(rng.integers(1, 4)), cv2.LINE_AA)

    # Slam-in slide curve (0 -> 0.22 fast slam, then slow tense zoom)
    slam = min(1.0, u / 0.18)
    slam_e = 1.0 - (1.0 - slam) ** 3
    slide_x = int((1.0 - slam_e) * W * 0.85)
    zoom = 1.04 + 0.10 * u
    # Slight shake right after slam
    sh_x = int(math.sin(t_s * 85.0) * 9.0 * math.exp(-max(0.0, u - 0.15) * 9.0)) if u >= 0.14 else 0
    sh_y = int(math.cos(t_s * 78.0) * 7.0 * math.exp(-max(0.0, u - 0.15) * 9.0)) if u >= 0.14 else 0

    # Zoom face strip cleanly
    M = cv2.getRotationMatrix2D((W * 0.5, H * 0.48), 0.0, zoom)
    M[0, 2] += slide_x + sh_x
    M[1, 2] += sh_y
    face_moved = cv2.warpAffine(face_bgr, M, (W, H), borderMode=cv2.BORDER_REFLECT_101)

    # Slanted diagonal manga cut-in mask
    strip_h = int(285 + 22 * slam_e)
    yc = H // 2 - 20
    poly = np.array([
        [0, yc - strip_h // 2 + 52],
        [W, yc - strip_h // 2 - 52],
        [W, yc + strip_h // 2 - 52],
        [0, yc + strip_h // 2 + 52],
    ], np.int32)
    mask = np.zeros((H, W), dtype=np.uint8)
    cv2.fillConvexPoly(mask, poly, 255)
    canvas[mask > 0] = face_moved[mask > 0]

    # Glowing double-line neon border around slanted cut-in strip
    border_ov = np.zeros_like(canvas)
    cv2.polylines(border_ov, [poly], True, ebgr, 14, cv2.LINE_AA)
    cv2.polylines(border_ov, [poly], True, (255, 255, 255), 4, cv2.LINE_AA)
    canvas = cv2.addWeighted(canvas, 1.0, cv2.GaussianBlur(border_ov, (0, 0), 9.0), 0.85, 0)
    canvas = cv2.addWeighted(canvas, 1.0, border_ov, 0.9, 0)

    # Flash white right at slam completion (u ~ 0.16..0.24)
    if 0.15 <= u <= 0.25:
        fl = math.sin(((u - 0.15) / 0.10) * math.pi) * 0.55
        white = np.full_like(canvas, 255)
        canvas = cv2.addWeighted(canvas, 1.0 - fl, white, fl, 0)

    # Kinetic glowing Vietnamese Skill Title at lower third
    if skill_name:
        pil = Image.fromarray(cv2.cvtColor(canvas, cv2.COLOR_BGR2RGB))
        draw = ImageDraw.Draw(pil, "RGBA")
        txt = f"⚡ {skill_name.upper()} ⚡"
        bb = draw.textbbox((0, 0), txt, font=font_skill)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        tx = int((W - tw) // 2 - (1.0 - slam_e) * 260)
        ty = int(H * 0.77 - th // 2)
        # Subtle dark slash bar behind skill title
        draw.rounded_rectangle([tx - 34, ty - 14, tx + tw + 34, ty + th + 18], radius=12, fill=(8, 12, 20, 205), outline=(*ergb, 240), width=3)
        draw.text((tx + 3, ty + 3), txt, font=font_skill, fill=(0, 0, 0, 220))
        draw.text((tx, ty), txt, font=font_skill, fill=(255, 255, 255, 255), stroke_width=3, stroke_fill=(*ergb, 255))
        canvas = cv2.cvtColor(np.array(pil), cv2.COLOR_RGB2BGR)
    return canvas


def overlay_cinema_hud(
    frame: np.ndarray,
    t_local: float,
    dur_s: float,
    speaker: str,
    sub_text: str,
    elem_key: str,
    fonts: dict,
    cold_open_title: str = "",
    cold_open_ep: str = "",
    cliffhanger_text: str = "",
) -> np.ndarray:
    """Vẽ phụ đề điện ảnh sạch nét (không hộp thô che mặt) + nhãn thoại nhỏ + Title/Cliffhanger card."""
    need_pil = bool(sub_text or cold_open_title or cliffhanger_text)
    if not need_pil:
        return frame

    # Subtle bottom cinema gradient so white subtitle pops cleanly on bright snow!
    out = frame.copy()
    if sub_text:
        grad_h = 118
        alpha = np.linspace(0.0, 0.62, grad_h, dtype=np.float32)[:, None, None]
        roi = out[H - grad_h:H, :, :].astype(np.float32)
        out[H - grad_h:H, :, :] = np.clip(roi * (1.0 - alpha), 0, 255).astype(np.uint8)

    pil = Image.fromarray(cv2.cvtColor(out, cv2.COLOR_BGR2RGB))
    draw = ImageDraw.Draw(pil, "RGBA")
    ergb = ELEMENT_RGB.get(elem_key, (56, 200, 255))

    # Cold-Open Title Banner (first 4.2s of shot 0)
    if cold_open_title and t_local < 4.5:
        fade = min(1.0, t_local / 0.45) * min(1.0, max(0.0, (4.5 - t_local) / 0.6))
        a_bg = int(195 * fade)
        a_fg = int(255 * fade)
        title_line = f"{cold_open_title}" + (f"  —  {cold_open_ep}" if cold_open_ep else "")
        f_t = fonts["title"]
        bb = draw.textbbox((0, 0), title_line, font=f_t)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        bx0 = (W - tw) // 2 - 26
        by0 = 22
        draw.rounded_rectangle([bx0, by0, bx0 + tw + 52, by0 + th + 22], radius=14, fill=(10, 15, 26, a_bg), outline=(*ergb, a_fg), width=2)
        draw.text(((W - tw) // 2, by0 + 10), title_line, font=f_t, fill=(245, 250, 255, a_fg))

    # Cliffhanger Reveal Card (last 2.8s of final shot — auto-wrap to fit 1280px cleanly!)
    if cliffhanger_text and t_local > max(0.4, dur_s - 2.9):
        import textwrap
        cf = min(1.0, (t_local - max(0.4, dur_s - 2.9)) / 0.45)
        draw.rectangle([0, 0, W, H], fill=(6, 10, 18, int(155 * cf)))
        f_cf = fonts["cliff"]
        f_sm = fonts["sub"]
        parts = [p.strip() for p in cliffhanger_text.split("|") if p.strip()]
        main_cf = parts[0] if parts else cliffhanger_text
        sub_cf = parts[1] if len(parts) > 1 else "ĐÓN XEM TẬP TIẾP THEO"
        main_lines = textwrap.wrap(main_cf, width=36) or [main_cf]
        sub_lines = textwrap.wrap(sub_cf, width=48) or [sub_cf]
        y_cur = H // 2 - (len(main_lines) * 50 + len(sub_lines) * 38) // 2
        for ml in main_lines:
            bb1 = draw.textbbox((0, 0), ml, font=f_cf)
            tw1, th1 = bb1[2] - bb1[0], bb1[3] - bb1[1]
            draw.text(((W - tw1) // 2, y_cur), ml, font=f_cf, fill=(255, 215, 90, int(255 * cf)), stroke_width=3, stroke_fill=(0, 0, 0, int(230 * cf)))
            y_cur += th1 + 14
        y_cur += 10
        for sl in sub_lines:
            bb2 = draw.textbbox((0, 0), sl, font=f_sm)
            tw2, th2 = bb2[2] - bb2[0], bb2[3] - bb2[1]
            draw.text(((W - tw2) // 2, y_cur), sl, font=f_sm, fill=(225, 240, 255, int(245 * cf)), stroke_width=2, stroke_fill=(0, 0, 0, int(210 * cf)))
            y_cur += th2 + 10
        return cv2.cvtColor(np.array(pil), cv2.COLOR_RGB2BGR)

    # Dialogue / Narration Subtitle
    if sub_text:
        f_sub = fonts["sub"]
        f_sp = fonts["speaker"]
        is_narrator = (not speaker) or speaker.strip().upper() in ("KỂ", "KE", "NARRATOR", "DẪN CHUYỆN")
        display_txt = f"“{sub_text}”" if not is_narrator else sub_text
        bb = draw.textbbox((0, 0), display_txt, font=f_sub)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        tx = (W - tw) // 2
        ty = H - th - 26

        # Subtle compact speaker pill above subtitle for dialogue lines
        if not is_narrator:
            sp_label = speaker.split("(")[0].strip().upper()
            sbb = draw.textbbox((0, 0), sp_label, font=f_sp)
            stw, sth = sbb[2] - sbb[0], sbb[3] - sbb[1]
            sx = (W - stw) // 2 - 14
            sy = ty - sth - 16
            draw.rounded_rectangle([sx, sy, sx + stw + 28, sy + sth + 10], radius=10, fill=(12, 18, 30, 215), outline=(*ergb, 235), width=2)
            draw.text((sx + 14, sy + 4), sp_label, font=f_sp, fill=(255, 245, 220, 255))

        draw.text((tx + 2, ty + 2), display_txt, font=f_sub, fill=(0, 0, 0, 225))
        draw.text((tx, ty), display_txt, font=f_sub, fill=(255, 255, 255, 255), stroke_width=3, stroke_fill=(8, 12, 20, 255))

    return cv2.cvtColor(np.array(pil), cv2.COLOR_RGB2BGR)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline_json")
    ap.add_argument("art_dir")
    ap.add_argument("out_clips_dir")
    ap.add_argument("--shard-idx", type=int, default=0)
    ap.add_argument("--shard-total", type=int, default=1)
    args = ap.parse_args()

    tl = json.loads(Path(args.timeline_json).read_text(encoding="utf-8"))
    shots = list(tl.get("shots") or [])
    art_dir = Path(args.art_dir)
    out_dir = Path(args.out_clips_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    cache_dir = Path(os.environ.get("VSUB_MANJU_CACHE", str(Path.home() / ".cache" / "vsub_manju")))
    depth_est = DepthEstimator(cache_dir)

    fonts = {
        "title": find_vn_font(22),
        "skill": find_vn_font(44),
        "sub": find_vn_font(30),
        "speaker": find_vn_font(17),
        "cliff": find_vn_font(40),
    }

    base_x, base_y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    my_shots = [sh for i, sh in enumerate(shots) if i % max(1, args.shard_total) == args.shard_idx]
    log(f"[manju-25d] Shard {args.shard_idx}/{args.shard_total}: render {len(my_shots)}/{len(shots)} shots @ 1280x720 24fps CFR")

    for sh in my_shots:
        idx = int(sh.get("index", 0))
        sid = str(sh.get("id") or f"S{idx + 1:02d}")
        clip_path = out_dir / f"{idx:03d}_{sid}.mp4"
        art_path = art_dir / f"{sid}.jpg"
        if not art_path.is_file():
            raise FileNotFoundError(f"Thiếu ảnh cho shot {sid}: {art_path}")

        t0 = time.time()
        img_bgr = cv2.imread(str(art_path), cv2.IMREAD_COLOR)
        if img_bgr is None:
            raise RuntimeError(f"Không đọc được ảnh {art_path}")
        if img_bgr.shape[1] != W or img_bgr.shape[0] != H:
            img_bgr = cv2.resize(img_bgr, (W, H), interpolation=cv2.INTER_LANCZOS4)

        act = str(sh.get("act") or "").lower()
        n_frames = int(sh.get("n_frames") or max(24, int(round(float(sh.get("dur_s") or 3.0) * FPS))))
        dur_s = n_frames / float(FPS)
        cam_type = str(sh.get("camera") or "dolly_in")
        vfx_set = {str(v).lower().strip() for v in (sh.get("vfx") or [])}
        elem_key = str(sh.get("skill_color") or ("fire" if ("fire" in vfx_set or "explosion" in vfx_set) else ("dna" if "dna_regen" in vfx_set else "ice"))).lower()
        ebgr = ELEMENT_BGR.get(elem_key, ELEMENT_BGR["ice"])
        skill_name = str(sh.get("skill_name") or "").strip()
        speaker = str(sh.get("speaker") or "KỂ")
        sub_chunks = list(sh.get("subtitle_chunks") or [])

        is_cutin = (act == "skill_cutin")
        depth = None if is_cutin else depth_est.infer(img_bgr)
        psys = ParticleSystem(seed=4000 + idx * 53, count=115)

        has_impact = bool(
            act == "skill_unleash"
            or "impact_frame" in vfx_set
            or "explosion" in vfx_set
            or "chromatic_hit" in vfx_set
            or cam_type in ("whip_zoom_impact", "impact_zoom")
        )
        impact_t = 0.22 if has_impact else None

        cold_title = str(tl.get("title") or "") if idx == 0 else ""
        cold_ep = str(tl.get("episode_label") or "") if idx == 0 else ""
        cliff_txt = str(tl.get("cliffhanger") or "") if idx == len(shots) - 1 else ""

        ff_cmd = [
            get_ffmpeg(), "-y", "-v", "error",
            "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS),
            "-i", "-",
            "-c:v", "libx264", "-pix_fmt", "yuv420p",
            "-bf", "0", "-g", str(FPS), "-keyint_min", str(FPS), "-sc_threshold", "0",
            "-fps_mode", "cfr", "-video_track_timescale", "24000",
            "-crf", "19", "-preset", "veryfast",
            str(clip_path),
        ]
        proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)
        assert proc.stdin is not None

        try:
            for fi in range(n_frames):
                t_local = fi / float(FPS)
                u = fi / float(max(1, n_frames - 1))

                if is_cutin:
                    frame = render_skill_cutin_frame(img_bgr, u, t_local, skill_name, elem_key, fonts["skill"])
                else:
                    shock_u = None
                    if impact_t is not None and u >= impact_t:
                        dt_imp = (u - impact_t) * dur_s
                        if dt_imp < 0.55:
                            shock_u = dt_imp / 0.55
                    frame = render_25d_frame(
                        img_bgr, depth, base_x, base_y,
                        cam_type=cam_type, u=u, t_s=t_local,
                        impact_t=impact_t, shockwave_u=shock_u,
                    )

                    # Live 24 FPS Element & Atmospheric VFX Layers
                    if "blizzard" in vfx_set or "snow" in vfx_set:
                        frame = psys.draw_blizzard(frame, t_local)
                    if "fire" in vfx_set or "embers" in vfx_set or "explosion" in vfx_set:
                        frame = psys.draw_embers(frame, t_local, intense=("explosion" in vfx_set or act == "skill_unleash"))
                    if "dna_regen" in vfx_set or "blood_glow" in vfx_set:
                        frame = psys.draw_dna_regen(frame, t_local)
                    if "ice_slash" in vfx_set or "claw_slash" in vfx_set:
                        frame = draw_anime_slash(frame, u, ebgr, mirror=("claw_slash" in vfx_set))
                    if "plasma_beam" in vfx_set:
                        frame = draw_plasma_beam(frame, u, t_local, ebgr)
                    if "speedlines" in vfx_set or act == "skill_unleash":
                        frame = draw_speedlines(frame, t_local, ebgr, strength=0.42 if act == "skill_unleash" else 0.30)
                    if "frost_vignette" in vfx_set or "blizzard" in vfx_set:
                        frame = draw_frost_vignette(frame, strength=0.28)

                    # True Sakuga Impact Frames + Chromatic Aberration right at impact peak!
                    if impact_t is not None and u >= impact_t:
                        dt_imp = (u - impact_t) * dur_s
                        frame = apply_sakuga_impact_post(frame, dt_imp, ebgr)

                    # Optional Skill Name Banner on unleash shot (first 1.6s) if not preceded by cutin
                    if skill_name and not is_cutin and t_local < 1.8:
                        # Subtle top-right stylized skill badge
                        pil_s = Image.fromarray(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
                        dr_s = ImageDraw.Draw(pil_s, "RGBA")
                        fa = min(1.0, t_local / 0.18) * min(1.0, max(0.0, (1.8 - t_local) / 0.35))
                        stxt = f"⚡ {skill_name.upper()}"
                        f_t = fonts["title"]
                        sbb = dr_s.textbbox((0, 0), stxt, font=f_t)
                        stw, sth = sbb[2] - sbb[0], sbb[3] - sbb[1]
                        ergb = ELEMENT_RGB.get(elem_key, (255, 130, 30))
                        dr_s.rounded_rectangle([W - stw - 58, 22, W - 22, 22 + sth + 18], radius=10, fill=(10, 14, 24, int(200 * fa)), outline=(*ergb, int(255 * fa)), width=2)
                        dr_s.text((W - stw - 40, 30), stxt, font=f_t, fill=(255, 250, 235, int(255 * fa)))
                        frame = cv2.cvtColor(np.array(pil_s), cv2.COLOR_RGB2BGR)

                # Timed subtitle chunk
                active_sub = ""
                for sc in sub_chunks:
                    if sc["start"] - 0.04 <= t_local <= sc["end"] + 0.08:
                        active_sub = sc["text"]
                        break

                frame = overlay_cinema_hud(
                    frame, t_local, dur_s, speaker, active_sub, elem_key, fonts,
                    cold_open_title=cold_title, cold_open_ep=cold_ep, cliffhanger_text=cliff_txt,
                )

                # Subtle entry flash / fade for smooth opening & closing of episode
                if idx == 0 and fi < 8:
                    k = fi / 8.0
                    frame = np.clip(frame.astype(np.float32) * k, 0, 255).astype(np.uint8)
                elif idx == len(shots) - 1 and fi >= n_frames - 10:
                    k = max(0.0, (n_frames - 1 - fi) / 10.0)
                    frame = np.clip(frame.astype(np.float32) * k, 0, 255).astype(np.uint8)

                proc.stdin.write(frame.tobytes())
        finally:
            proc.stdin.close()
            rc = proc.wait()
            if rc != 0:
                raise RuntimeError(f"ffmpeg lỗi rc={rc} ở shot {sid}")
        log(f"  [2.5D] {sid} ({n_frames}f = {dur_s:.2f}s · cam={cam_type} · act={act}) OK trong {time.time()-t0:.1f}s")


if __name__ == "__main__":
    main()
