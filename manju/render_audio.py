#!/usr/bin/env python3
# VSUB_MANJU_25D_V1
"""manju/render_audio.py — Audio-First Vina-TTS Multi-Voice + Cinema Ambient & Procedural SFX Engine."""

from __future__ import annotations

import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

SR_OUT = 48000

ALL_BUILTIN_VOICES = {
    "thiện minh": "Thiện Minh", "thien minh": "Thiện Minh",
    "hải đăng": "Hải Đăng", "hai dang": "Hải Đăng",
    "quốc tuấn": "Quốc Tuấn", "quoc tuan": "Quốc Tuấn",
    "minh triết": "Minh Triết", "minh triet": "Minh Triết",
    "thanh bình": "Thanh Bình", "thanh binh": "Thanh Bình",
    "quang sơn": "Quang Sơn", "quang son": "Quang Sơn",
    "minh đức": "Minh Đức", "minh duc": "Minh Đức",
    "đức trí": "Đức Trí", "duc tri": "Đức Trí",
    "thái sơn": "Thái Sơn", "thai son": "Thái Sơn",
    "phạm tuyên": "Phạm Tuyên", "pham tuyen": "Phạm Tuyên",
    "xuân vĩnh": "Xuân Vĩnh", "xuan vinh": "Xuân Vĩnh",
    "thiền tâm đức": "Thiền Tâm Đức", "thien tam duc": "Thiền Tâm Đức",
    "adam": "Adam",
    "ngọc huyền": "Ngọc Huyền", "ngoc huyen": "Ngọc Huyền",
    "trúc ly": "Trúc Ly", "truc ly": "Trúc Ly",
    "ngọc linh": "Ngọc Linh", "ngoc linh": "Ngọc Linh",
    "quỳnh anh": "Quỳnh Anh", "quynh anh": "Quỳnh Anh",
    "mai anh": "Mai Anh", "mai anh": "Mai Anh",
    "hương giang": "Hương Giang", "huong giang": "Hương Giang",
    "khánh vy": "Khánh Vy", "khanh vy": "Khánh Vy",
    "lan anh": "Lan Anh", "lan anh": "Lan Anh",
    "minh thư": "Minh Thư", "minh thu": "Minh Thư",
    "thu hà": "Thu Hà", "thu ha": "Thu Hà",
    "phương linh": "Phương Linh", "phuong linh": "Phương Linh",
    "tuyết nhi": "Tuyết Nhi", "tuyet nhi": "Tuyết Nhi",
}

MOOD_TO_ASCII = {
    "angry": "gian", "giận": "gian", "furious": "gian",
    "urgent": "ngac_nhien", "shock": "ngac_nhien", "ngạc nhiên": "ngac_nhien", "awe": "ngac_nhien",
    "sad": "buon", "buồn": "buon", "whisper": "tram",
    "calm": "diu_dang", "gentle": "diu_dang", "dịu dàng": "diu_dang",
    "dramatic": "tram", "cold": "tram",
}

_BLEND_CACHE: dict[str, str] = {}


def log(*args) -> None:
    print(*args, flush=True)


def normalize_vn_tts(text: str) -> str:
    """Chuẩn hóa từ mượn/ký hiệu cho Vina-TTS phát âm tự nhiên (không đổi chữ phụ đề)."""
    s = str(text or "").strip()
    if not s:
        return ""
    s = re.sub(r"\[[^\]]*\]", " ", s)
    # Nhiệt độ âm / dương: -70°C -> âm bảy mươi độ xê
    def _temp_repl(m):
        sign = "âm " if m.group(1) == "-" else ""
        return f"{sign}{m.group(2)} độ xê"
    s = re.sub(r"([\-−]?)\s*(\d+)\s*°\s*[cC]\b", _temp_repl, s)
    # Mã robot R-01, R-07, R-13, R-99
    code_map = {
        "01": "không một", "02": "không hai", "03": "không ba", "07": "không bảy",
        "13": "mười ba", "99": "chín chín",
    }
    def _robot_code(m):
        num = m.group(1)
        return "Rờ " + code_map.get(num, num)
    s = re.sub(r"\bR[\-–](\d{1,3})\b", _robot_code, s, flags=re.IGNORECASE)
    repls = [
        (r"\brobots?\b", "rô-bốt"),
        (r"\bDNA\b", "đê-en-ây"),
        (r"\bAI\b", "ây-ai"),
        (r"\blaser\b", "la-de"),
        (r"\bplasma\b", "pờ-lát-ma"),
        (r"\bhologram\b", "hô-lô-gờ-ram"),
        (r"\bvalkyrie\b", "van-ki-ri"),
        (r"\btitan\b", "ti-tan"),
        (r"\bcyborg\b", "xai-boóc"),
        (r"\bvisor\b", "kính giáp"),
        (r"\bserum\b", "huyết thanh"),
        (r"\bcore\b", "lõi năng lượng"),
        (r"\bboss\b", "trùm"),
        (r"\bskill\b", "chiêu thức"),
        (r"\bMẸ\b", "Mẹ"),
    ]
    for pat, rep in repls:
        s = re.sub(pat, rep, s, flags=re.IGNORECASE)
    s = s.replace("—", ", ").replace("–", ", ").replace("...", ", ").replace("…", ", ")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def match_builtin_voice(raw_name: str) -> str:
    s = str(raw_name or "").strip()
    if not s:
        return ""
    low = s.lower()
    if low in ALL_BUILTIN_VOICES:
        return ALL_BUILTIN_VOICES[low]
    for k, v in ALL_BUILTIN_VOICES.items():
        if k in low:
            return v
    return ""


def resolve_voice(raw_voice: str, vina_bin: str | None) -> str:
    spec = str(raw_voice or "").strip()
    if not spec:
        return "Thiện Minh"
    if "+" not in spec:
        return match_builtin_voice(spec) or "Thiện Minh"
    if spec in _BLEND_CACHE:
        return _BLEND_CACHE[spec]
    parts = []
    for idx, p in enumerate([x.strip() for x in spec.split("+") if x.strip()][:3]):
        if ":" in p:
            vn, w_raw = p.rsplit(":", 1)
            w = "".join(ch for ch in w_raw if ch.isdigit()) or ("65" if idx == 0 else "35")
        else:
            vn, w = p, ("65" if idx == 0 else "35")
        rv = match_builtin_voice(vn)
        if rv:
            parts.append((rv, w))
    if len(parts) < 2:
        res = parts[0][0] if parts else "Thiện Minh"
        _BLEND_CACHE[spec] = res
        return res
    canon = "+".join(f"{v}:{w}" for v, w in parts)
    bname = "mj-" + hashlib.md5(canon.encode("utf-8")).hexdigest()[:8]
    if vina_bin:
        try:
            cmd = [vina_bin, "blend", bname] + [f"{v}:{w}" for v, w in parts]
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20)
            _BLEND_CACHE[spec] = bname
            return bname
        except Exception as exc:
            log("  [voice] blend fallback:", canon, exc)
    res = parts[0][0]
    _BLEND_CACHE[spec] = res
    return res


def get_ffmpeg() -> str:
    p = shutil.which("ffmpeg")
    if p:
        return p
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def read_wav_mono_48k(path: Path) -> np.ndarray:
    """Đọc mọi file WAV và resample sạch về mono float32 48kHz bằng ffmpeg."""
    cmd = [
        get_ffmpeg(), "-v", "error", "-i", str(path),
        "-ac", "1", "-ar", str(SR_OUT), "-f", "f32le", "-"
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    arr = np.frombuffer(res.stdout, dtype=np.float32).copy()
    # Trim silence đầu/đuôi gọn gàng nhưng giữ 40ms thở tự nhiên
    if len(arr) > int(SR_OUT * 0.12):
        amp = np.abs(arr)
        nz = np.where(amp > 0.008)[0]
        if len(nz) > 0:
            i0 = max(0, int(nz[0]) - int(SR_OUT * 0.03))
            i1 = min(len(arr), int(nz[-1]) + int(SR_OUT * 0.06))
            arr = arr[i0:i1]
    peak = float(np.max(np.abs(arr))) if len(arr) else 0.0
    if peak > 0.01:
        arr = arr * (0.86 / max(peak, 0.86))
    return arr


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray | None = None, sr: int = SR_OUT) -> None:
    if right is None:
        right = left
    n = min(len(left), len(right))
    stereo = np.stack([left[:n], right[:n]], axis=1)
    pcm = np.clip(stereo * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def _simple_lowpass(x: np.ndarray, cutoff_hz: float, sr: int = SR_OUT) -> np.ndarray:
    rc = 1.0 / (2.0 * math.pi * max(20.0, cutoff_hz))
    dt = 1.0 / sr
    alpha = dt / (rc + dt)
    # Vectorized IIR approximation via multi-pass moving average for blazing speed
    win = max(1, int(sr / max(40.0, cutoff_hz * 2.2)))
    if win <= 1:
        return x.astype(np.float32)
    kernel = np.ones(win, dtype=np.float32) / float(win)
    y = np.convolve(x, kernel, mode="same")
    y = np.convolve(y, kernel, mode="same")
    return y.astype(np.float32)


def synth_ambient_segment(kind: str, dur_s: float, seed: int = 1) -> tuple[np.ndarray, np.ndarray]:
    """Tổng hợp âm thanh môi trường điện ảnh 48kHz stereo cho từng cảnh."""
    n = max(1, int(round(dur_s * SR_OUT)))
    rng = np.random.default_rng(seed)
    t = np.arange(n, dtype=np.float32) / float(SR_OUT)
    k = str(kind or "blizzard").lower()

    if k in ("blizzard", "snow", "ice", "wind"):
        # Gió bão -70°C gầm rú + gió rít tần số trung + hạt băng lạo xạo nhẹ
        wL = rng.standard_normal(n).astype(np.float32)
        wR = rng.standard_normal(n).astype(np.float32)
        low_L = _simple_lowpass(wL, 280.0)
        low_R = _simple_lowpass(wR, 310.0)
        gust = 0.55 + 0.45 * np.sin(2 * math.pi * 0.19 * t + 0.7) * np.sin(2 * math.pi * 0.07 * t + 1.4)
        howl_f = 220.0 + 95.0 * np.sin(2 * math.pi * 0.14 * t)
        howl = 0.035 * np.sin(2 * math.pi * np.cumsum(howl_f) / SR_OUT) * gust
        hi_L = (_simple_lowpass(wL, 2200.0) - _simple_lowpass(wL, 900.0)) * 0.18 * gust
        hi_R = (_simple_lowpass(wR, 2400.0) - _simple_lowpass(wR, 950.0)) * 0.18 * gust
        L = (low_L * 0.65 * gust + howl + hi_L) * 0.24
        R = (low_R * 0.65 * gust + howl * 0.92 + hi_R) * 0.24
        return L.astype(np.float32), R.astype(np.float32)

    if k in ("furnace", "fire", "lava", "shelter"):
        # Lò nhiệt bập bùng + tiếng lửa nổ lách tách ấm áp tương phản bão tuyết
        wL = rng.standard_normal(n).astype(np.float32)
        wR = rng.standard_normal(n).astype(np.float32)
        rumbleL = _simple_lowpass(wL, 190.0) * (0.7 + 0.3 * np.sin(2 * math.pi * 0.42 * t))
        rumbleR = _simple_lowpass(wR, 210.0) * (0.7 + 0.3 * np.cos(2 * math.pi * 0.38 * t))
        crackle = np.zeros(n, dtype=np.float32)
        n_pops = max(4, int(dur_s * 7))
        for _ in range(n_pops):
            pos = int(rng.integers(0, max(1, n - 900)))
            pl = int(rng.integers(120, 550))
            env = np.exp(-np.arange(pl, dtype=np.float32) / (pl * 0.22))
            crackle[pos:pos + pl] += rng.standard_normal(pl).astype(np.float32) * env * float(rng.uniform(0.15, 0.35))
        L = (rumbleL * 0.55 + crackle * 0.65) * 0.22
        R = (rumbleR * 0.55 + np.roll(crackle, 40) * 0.65) * 0.22
        return L.astype(np.float32), R.astype(np.float32)

    if k in ("cave", "lab", "underground", "dungeon"):
        # Hang băng / phòng thí nghiệm sâu: âm trầm cộng hưởng + tiếng máy/băng rền
        drone = (
            0.12 * np.sin(2 * math.pi * 55.0 * t)
            + 0.07 * np.sin(2 * math.pi * 82.4 * t + 0.5)
            + 0.04 * np.sin(2 * math.pi * 110.2 * t)
        ) * (0.7 + 0.3 * np.sin(2 * math.pi * 0.15 * t))
        air = _simple_lowpass(rng.standard_normal(n).astype(np.float32), 240.0) * 0.14
        L = (drone + air) * 0.26
        R = (drone * 0.96 + _simple_lowpass(rng.standard_normal(n).astype(np.float32), 260.0) * 0.14) * 0.26
        return L.astype(np.float32), R.astype(np.float32)

    # tense / combat / boss — Nhạc nền u tối kiểu Hans Zimmer / Solo Leveling sub-bass drone + pulse!
    pulse = 0.55 + 0.45 * np.sin(2 * math.pi * 1.15 * t) ** 2
    sub = (
        0.16 * np.sin(2 * math.pi * 46.25 * t)
        + 0.10 * np.sin(2 * math.pi * 69.30 * t + 0.4)
        + 0.05 * np.sin(2 * math.pi * 92.50 * t) * pulse
    )
    wind = _simple_lowpass(rng.standard_normal(n).astype(np.float32), 380.0) * 0.12
    L = (sub + wind) * 0.28
    R = (sub * 0.95 + np.roll(wind, 80)) * 0.28
    return L.astype(np.float32), R.astype(np.float32)


def synth_sfx(kind: str, seed: int = 1) -> np.ndarray:
    """Tổng hợp Cinema SFX sắc nét (mono float32 48kHz) — nổ, chém, băng nứt, nhịp tim, robot, bass drop."""
    rng = np.random.default_rng(seed)
    k = str(kind or "whoosh").lower().strip()

    if k in ("explosion", "boom", "fire_ignite", "flare"):
        dur = 1.65
        n = int(SR_OUT * dur)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        # Sub-bass punch dropping 110Hz -> 28Hz + filtered explosion roar + sparks
        freq = 110.0 * np.exp(-t * 3.8) + 28.0
        sub = np.sin(2 * math.pi * np.cumsum(freq) / SR_OUT) * np.exp(-t * 2.4) * 0.95
        noise = rng.standard_normal(n).astype(np.float32)
        roar = _simple_lowpass(noise, 680.0) * np.exp(-t * 2.8) * 1.15
        crack = (_simple_lowpass(noise, 4200.0) - _simple_lowpass(noise, 1400.0)) * np.exp(-t * 6.5) * 0.65
        out = np.tanh((sub + roar + crack) * 1.25) * 0.82
        return out.astype(np.float32)

    if k in ("slash", "claw", "ice_slash", "sword"):
        dur = 0.72
        n = int(SR_OUT * dur)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        # High-velocity metallic whip sweep + crystalline ice ring
        noise = rng.standard_normal(n).astype(np.float32)
        env = np.sin(np.minimum(1.0, t / 0.14) * math.pi * 0.5) * np.exp(-np.maximum(0.0, t - 0.10) * 7.5)
        whip = (_simple_lowpass(noise, 5500.0) - _simple_lowpass(noise, 900.0)) * env * 0.95
        ring = (
            0.35 * np.sin(2 * math.pi * 2450.0 * t)
            + 0.25 * np.sin(2 * math.pi * 3680.0 * t)
            + 0.20 * np.sin(2 * math.pi * 5120.0 * t)
        ) * np.exp(-t * 6.8)
        sub = np.sin(2 * math.pi * (140.0 * np.exp(-t * 8.0) + 45.0) * t) * np.exp(-t * 10.0) * 0.55
        return np.tanh((whip + ring + sub) * 1.15).astype(np.float32) * 0.78

    if k in ("ice_crack", "crack", "shatter"):
        dur = 1.05
        n = int(SR_OUT * dur)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        out = np.zeros(n, dtype=np.float32)
        # Chuỗi tiếng băng nứt rắc-rắc-RẮC + tiếng sông băng rền trầm
        for off, amp, f0 in [(0.02, 0.55, 1900), (0.14, 0.75, 2600), (0.29, 0.95, 3400), (0.36, 0.65, 4200)]:
            i0 = int(off * SR_OUT)
            seg_n = min(n - i0, int(0.18 * SR_OUT))
            if seg_n <= 0:
                continue
            ts = np.arange(seg_n, dtype=np.float32) / SR_OUT
            imp = rng.standard_normal(seg_n).astype(np.float32) * np.exp(-ts * 38.0)
            sh = np.sin(2 * math.pi * f0 * ts) * np.exp(-ts * 26.0) * 0.45
            out[i0:i0 + seg_n] += (imp + sh) * amp
        groan = np.sin(2 * math.pi * (62.0 - 18.0 * t) * t) * np.exp(-t * 2.2) * 0.45
        return np.tanh((out + groan) * 1.1).astype(np.float32) * 0.75

    if k in ("heartbeat", "dna_pulse", "regen"):
        dur = 1.35
        n = int(SR_OUT * dur)
        out = np.zeros(n, dtype=np.float32)
        for off, amp, f0 in [(0.05, 0.95, 58.0), (0.28, 0.68, 48.0), (0.78, 0.90, 56.0), (1.00, 0.62, 46.0)]:
            i0 = int(off * SR_OUT)
            sn = min(n - i0, int(0.24 * SR_OUT))
            ts = np.arange(sn, dtype=np.float32) / SR_OUT
            out[i0:i0 + sn] += np.sin(2 * math.pi * (f0 * np.exp(-ts * 4.5) + 26.0) * ts) * np.exp(-ts * 12.0) * amp
        if k in ("dna_pulse", "regen"):
            t = np.arange(n, dtype=np.float32) / SR_OUT
            shimmer = (0.18 * np.sin(2 * math.pi * 528.0 * t) + 0.12 * np.sin(2 * math.pi * 792.0 * t)) * np.sin(math.pi * t / dur)
            out += shimmer
        return np.tanh(out * 1.15).astype(np.float32) * 0.80

    if k in ("robot_servo", "metal", "clang"):
        dur = 0.95
        n = int(SR_OUT * dur)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        whir_f = 180.0 + 340.0 * np.sin(math.pi * np.minimum(1.0, t / 0.55))
        whir = np.sin(2 * math.pi * np.cumsum(whir_f) / SR_OUT) * np.exp(-t * 3.2) * 0.42
        # Metallic impact clang at t=0.22
        clang = np.zeros(n, dtype=np.float32)
        i0 = int(0.20 * SR_OUT)
        ts = np.arange(n - i0, dtype=np.float32) / SR_OUT
        clang[i0:] = (
            0.45 * np.sin(2 * math.pi * 412.0 * ts)
            + 0.35 * np.sin(2 * math.pi * 689.0 * ts)
            + 0.25 * np.sin(2 * math.pi * 1143.0 * ts)
        ) * np.exp(-ts * 5.8)
        return np.tanh((whir + clang) * 1.15).astype(np.float32) * 0.72

    if k in ("wolf_roar", "monster", "roar"):
        dur = 1.25
        n = int(SR_OUT * dur)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        f = 135.0 * np.exp(-t * 1.1) + 65.0 + 18.0 * np.sin(2 * math.pi * 24.0 * t)
        growl = np.tanh(np.sin(2 * math.pi * np.cumsum(f) / SR_OUT) * 2.6)
        breath = _simple_lowpass(rng.standard_normal(n).astype(np.float32), 1100.0) * 0.55
        env = np.sin(np.minimum(1.0, t / 0.18) * math.pi * 0.5) * np.exp(-np.maximum(0.0, t - 0.35) * 2.6)
        return np.tanh((growl * 0.65 + breath) * env * 1.1).astype(np.float32) * 0.74

    if k in ("bass_drop", "cutin", "reveal", "impact"):
        dur = 1.35
        n = int(SR_OUT * dur)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        freq = 125.0 * np.exp(-t * 3.4) + 32.0
        drop = np.sin(2 * math.pi * np.cumsum(freq) / SR_OUT) * np.exp(-t * 2.1) * 0.98
        hit = _simple_lowpass(rng.standard_normal(n).astype(np.float32), 1400.0) * np.exp(-t * 14.0) * 0.75
        ring = np.sin(2 * math.pi * 880.0 * t) * np.exp(-t * 5.0) * 0.18
        return np.tanh((drop + hit + ring) * 1.2).astype(np.float32) * 0.85

    # Default: crisp cinematic whoosh
    dur = 0.52
    n = int(SR_OUT * dur)
    t = np.arange(n, dtype=np.float32) / SR_OUT
    env = np.sin(math.pi * t / dur) ** 1.4
    noise = rng.standard_normal(n).astype(np.float32)
    wh = (_simple_lowpass(noise, 1800.0) - _simple_lowpass(noise, 260.0)) * env * 0.9
    return np.tanh(wh * 1.1).astype(np.float32) * 0.62


def split_subtitle_chunks(text: str, speech_start: float, speech_end: float) -> list[dict]:
    """Chia câu thoại thành từng cụm phụ đề gọn đẹp (1 dòng ~10-14 chữ) khớp thời lượng giọng đọc."""
    clean = re.sub(r"\[[^\]]*\]", "", str(text or "")).strip()
    clean = re.sub(r"\s+", " ", clean)
    if not clean:
        return []
    dur = max(0.4, speech_end - speech_start)
    # Tách theo dấu câu mạnh trước, rồi gom sao cho mỗi chunk <= 58 ký tự
    raw_parts = [p.strip() for p in re.split(r"(?<=[.!?…;:])\s+|(?<=,)\s+(?=.{14,})", clean) if p.strip()]
    chunks: list[str] = []
    for part in raw_parts:
        if len(part) <= 56:
            if chunks and len(chunks[-1]) + 1 + len(part) <= 52 and not chunks[-1].endswith((".", "!", "?", "…")):
                chunks[-1] = chunks[-1] + " " + part
            else:
                chunks.append(part)
        else:
            words = part.split()
            cur = ""
            for w in words:
                cand = (cur + " " + w).strip()
                if len(cand) > 54 and cur:
                    chunks.append(cur)
                    cur = w
                else:
                    cur = cand
            if cur:
                chunks.append(cur)
    if not chunks:
        chunks = [clean]
    weights = [max(4, len(c)) for c in chunks]
    tot_w = float(sum(weights))
    out = []
    t_cur = speech_start
    for c, w in zip(chunks, weights):
        seg = dur * (w / tot_w)
        out.append({"start": round(t_cur, 3), "end": round(t_cur + seg, 3), "text": c})
        t_cur += seg
    if out:
        out[-1]["end"] = round(speech_end, 3)
    return out


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: render_audio.py <episode_plan.json> <work_dir>")
        sys.exit(2)
    plan_path = Path(sys.argv[1])
    work_dir = Path(sys.argv[2])
    work_dir.mkdir(parents=True, exist_ok=True)
    wav_dir = work_dir / "shot_wavs"
    wav_dir.mkdir(parents=True, exist_ok=True)

    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    shots = list(plan.get("shots") or [])
    if not shots:
        raise RuntimeError("episode_plan.json không có shot nào!")

    vina_bin = shutil.which("vina-tts") or os.path.expanduser("~/.local/bin/vina-tts")
    if not vina_bin or not os.path.isfile(vina_bin):
        vina_bin = None
        log("[manju-audio] CẢNH BÁO: không thấy vina-tts, sẽ fallback khoảng lặng an toàn!")
    else:
        log(f"[manju-audio] Dùng Vina-TTS: {vina_bin} | tổng {len(shots)} shots")

    narrator_voice = str(plan.get("narrator_voice") or "Thiện Minh")
    # Pre-resolve blends sequentially so `vina-tts blend` never races
    resolved_voices: list[str] = []
    for sh in shots:
        raw_v = str(sh.get("voice") or narrator_voice).strip()
        resolved_voices.append(resolve_voice(raw_v, vina_bin))

    def _synth_one(idx: int):
        sh = shots[idx]
        sid = str(sh.get("id") or f"S{idx + 1:02d}")
        raw_text = str(sh.get("text") or "").strip()
        spoken = str(sh.get("tts_text") or "").strip() or normalize_vn_tts(raw_text)
        voice = resolved_voices[idx]
        mood_raw = str(sh.get("emotion") or "").strip().lower()
        act = str(sh.get("act") or "").strip().lower()
        out_wav = wav_dir / f"{sid}.wav"

        if not spoken:
            min_d = float(sh.get("min_dur") or (1.35 if act == "skill_cutin" else 2.2))
            arr = np.zeros(int(round(min_d * SR_OUT)), dtype=np.float32)
            return idx, arr, 0.0, 0.0

        if vina_bin:
            cmd = [vina_bin, "speak", spoken, "-v", voice, "-o", str(out_wav)]
            amood = MOOD_TO_ASCII.get(mood_raw, "")
            if amood:
                cmd += ["--mood", amood]
            if mood_raw in ("angry", "furious", "urgent") or act in ("skill_cutin", "skill_unleash"):
                cmd += ["-s", "1.06"]
            elif voice in ("Thanh Bình", "Thiền Tâm Đức", "Đức Trí", "Thái Sơn", "Thiện Minh") and mood_raw in ("dramatic", "cold", "whisper"):
                cmd += ["-s", "0.96"]
            try:
                subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=90)
                if out_wav.is_file() and out_wav.stat().st_size > 800:
                    arr = read_wav_mono_48k(out_wav)
                    if len(arr) > int(SR_OUT * 0.15):
                        log(f"  [TTS {idx+1:02d}/{len(shots)}] {sid} [{sh.get('speaker','KỂ')}->{voice}] ({len(arr)/SR_OUT:.2f}s): {spoken[:48]}")
                        return idx, arr, 0.0, len(arr) / float(SR_OUT)
            except Exception as exc:
                log(f"  [TTS WARN] {sid}: {exc}")

        # Safe fallback duration
        est = max(1.4, len(spoken.split()) / 3.6)
        return idx, np.zeros(int(round(est * SR_OUT)), dtype=np.float32), 0.0, est

    workers = max(1, min(4, int(os.environ.get("VINATTS_WORKERS", "4"))))
    results: list[tuple[int, np.ndarray, float, float]] = [None] * len(shots)  # type: ignore
    with ThreadPoolExecutor(max_workers=workers) as ex:
        for res in ex.map(_synth_one, range(len(shots))):
            results[res[0]] = res

    # Assemble full master tracks (voice, ambient stereo, SFX mono) & timeline.json
    timeline_shots = []
    voice_chunks: list[np.ndarray] = []
    amb_L_chunks: list[np.ndarray] = []
    amb_R_chunks: list[np.ndarray] = []
    sfx_events: list[tuple[float, str, float]] = []

    cursor_s = 0.0
    for idx, sh in enumerate(shots):
        _, sp_arr, _, sp_dur = results[idx]
        act = str(sh.get("act") or "").lower()
        is_cutin = act == "skill_cutin"
        lead_s = 0.12 if is_cutin else (0.35 if idx == 0 else 0.18)
        pause_after = float(sh.get("pause_after") if sh.get("pause_after") is not None else (0.18 if is_cutin else 0.36))
        min_dur = float(sh.get("min_dur") or (1.35 if is_cutin else (3.0 if act == "skill_unleash" else 2.2)))
        if idx == len(shots) - 1:
            pause_after = max(pause_after, 1.4)  # Cliffhanger hold

        raw_dur = lead_s + sp_dur + pause_after
        dur_s = max(min_dur, raw_dur)
        # Quantize exact shot duration to 24 FPS frame grid so audio & video never drift by even 1 frame!
        n_frames = max(18, int(round(dur_s * 24.0)))
        dur_s = n_frames / 24.0
        n_samples = int(round(dur_s * SR_OUT))

        # Place speech inside shot buffer
        v_buf = np.zeros(n_samples, dtype=np.float32)
        i_start = int(round(lead_s * SR_OUT))
        i_end = min(n_samples, i_start + len(sp_arr))
        if i_end > i_start and len(sp_arr) > 0:
            v_buf[i_start:i_end] = sp_arr[:i_end - i_start]

        voice_chunks.append(v_buf)

        # Ambient bed for this shot
        amb_kind = str(sh.get("ambient") or "blizzard")
        aL, aR = synth_ambient_segment(amb_kind, dur_s, seed=1000 + idx * 17)
        # Soft fade at edges to crossfade smoothly
        fade_n = min(int(SR_OUT * 0.18), len(aL) // 4)
        if fade_n > 10:
            ramp = np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
            aL[:fade_n] *= ramp
            aR[:fade_n] *= ramp
            aL[-fade_n:] *= ramp[::-1]
            aR[-fade_n:] *= ramp[::-1]
        amb_L_chunks.append(aL[:n_samples])
        amb_R_chunks.append(aR[:n_samples])

        # Schedule SFX cues
        sfx_list = list(sh.get("sfx") or [])
        if is_cutin and "cutin" not in sfx_list:
            sfx_list.insert(0, "cutin")
        for s_idx, sk in enumerate(sfx_list[:3]):
            offset_s = 0.06 if s_idx == 0 else min(dur_s * 0.55, 0.28 + s_idx * 0.35)
            if act == "skill_unleash" and s_idx == 0:
                offset_s = min(dur_s * 0.25, 0.32)
            sfx_events.append((cursor_s + offset_s, str(sk), 0.78 if s_idx == 0 else 0.55))

        speech_start_local = lead_s
        speech_end_local = min(dur_s - 0.06, lead_s + max(0.3, sp_dur))
        sub_chunks = split_subtitle_chunks(str(sh.get("text") or ""), speech_start_local, speech_end_local)

        entry = dict(sh)
        entry.update({
            "index": idx,
            "start_s": round(cursor_s, 4),
            "end_s": round(cursor_s + dur_s, 4),
            "dur_s": round(dur_s, 4),
            "n_frames": n_frames,
            "speech_start_local": round(speech_start_local, 3),
            "speech_end_local": round(speech_end_local, 3),
            "subtitle_chunks": sub_chunks,
        })
        timeline_shots.append(entry)
        cursor_s += dur_s

    voice_full = np.concatenate(voice_chunks) if voice_chunks else np.zeros(SR_OUT, dtype=np.float32)
    amb_L_full = np.concatenate(amb_L_chunks) if amb_L_chunks else np.zeros_like(voice_full)
    amb_R_full = np.concatenate(amb_R_chunks) if amb_R_chunks else np.zeros_like(voice_full)
    total_n = len(voice_full)

    # Smart sidechain ducking on ambient bed wherever speech is active!
    speech_env = _simple_lowpass(np.abs(voice_full), 8.0)
    duck_gain = np.clip(1.0 - speech_env * 4.5, 0.36, 1.0).astype(np.float32)
    amb_L_full = amb_L_full[:total_n] * duck_gain
    amb_R_full = amb_R_full[:total_n] * duck_gain

    # Render SFX track
    sfx_full = np.zeros(total_n, dtype=np.float32)
    for ev_idx, (t_s, sk, gain) in enumerate(sfx_events):
        w_sfx = synth_sfx(sk, seed=7000 + ev_idx * 31) * gain
        i0 = int(round(t_s * SR_OUT))
        i1 = min(total_n, i0 + len(w_sfx))
        if i1 > i0:
            sfx_full[i0:i1] += w_sfx[:i1 - i0]
    sfx_full = np.tanh(sfx_full * 1.05).astype(np.float32)

    # Master mix stereo (Voice centered + Ambient stereo + SFX centered)
    master_L = np.tanh((voice_full * 0.96 + amb_L_full * 0.85 + sfx_full * 0.62)).astype(np.float32)
    master_R = np.tanh((voice_full * 0.96 + amb_R_full * 0.85 + sfx_full * 0.62)).astype(np.float32)

    write_wav_stereo(work_dir / "master_audio.wav", master_L, master_R, SR_OUT)

    timeline = {
        "title": plan.get("title", ""),
        "episode_label": plan.get("episode_label", ""),
        "cliffhanger": plan.get("cliffhanger", ""),
        "fps": 24,
        "width": 1280,
        "height": 720,
        "total_dur_s": round(cursor_s, 4),
        "total_frames": int(sum(s["n_frames"] for s in timeline_shots)),
        "shots": timeline_shots,
    }
    (work_dir / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    log(f"[manju-audio] XONG! Tổng thời lượng: {cursor_s:.2f}s ({cursor_s/60:.2f} phút) · {len(timeline_shots)} shots · {timeline['total_frames']} frames @ 24fps")


if __name__ == "__main__":
    main()
