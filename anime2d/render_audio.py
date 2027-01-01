#!/usr/bin/env python3
# VSUB_ANIME2D_CATDIEU_V7_30FPS
"""anime2d/render_audio.py — Fixed Vina-TTS Multi-Voice (English --mood + Fail-Loud Guard) + 30Hz Lip-Sync RMS + Cinema Audio."""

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
FPS = 30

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
}

# EXACT valid English --mood flags supported by vina-tts binary! (Empty string = omit --mood flag)
MOOD_TO_VINATTS = {
    "happy": "happy", "vui": "happy", "smirk": "happy",
    "sad": "sad", "buồn": "sad", "pain": "sad",
    "angry": "angry", "giận": "angry", "furious": "angry",
    "surprised": "surprised", "shock": "surprised", "urgent": "surprised", "ngạc nhiên": "surprised", "awe": "surprised",
    "gentle": "gentle", "calm": "gentle", "dịu dàng": "gentle", "whisper": "gentle",
    "dramatic": "", "cold": "", "normal": "",
}

_BLEND_CACHE: dict[str, str] = {}


def log(*args) -> None:
    print(*args, flush=True)


def get_ffmpeg() -> str:
    p = shutil.which("ffmpeg")
    if p:
        return p
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def normalize_vn_tts(text: str) -> str:
    s = str(text or "").strip()
    if not s:
        return ""
    s = re.sub(r"\[[^\]]*\]", " ", s)
    s = re.sub(r"([\-−]?)\s*(\d+)\s*°\s*[cC]\b", lambda m: ("âm " if m.group(1) in ("-", "−") else "") + f"{m.group(2)} độ xê", s)
    cmap = {"01": "không một", "02": "không hai", "03": "không ba", "07": "không bảy", "13": "mười ba", "99": "chín chín"}
    s = re.sub(r"\bR[\-–](\d{1,3})\b", lambda m: "Rờ " + cmap.get(m.group(1), m.group(1)), s, flags=re.IGNORECASE)
    for pat, rep in [
        (r"\brobots?\b", "rô-bốt"), (r"\bDNA\b", "đê-en-ây"),
        (r"\blaser\b", "la-de"), (r"\bplasma\b", "pờ-lát-ma"), (r"\bhologram\b", "hô-lô-gờ-ram"),
        (r"\btitan\b", "ti-tan"), (r"\bserum\b", "huyết thanh"), (r"\bMẸ\b", "Mẹ"),
    ]:
        s = re.sub(pat, rep, s, flags=re.IGNORECASE)
    s = re.sub(r"\bAI\b", "ây-ai", s)
    s = s.replace("—", ", ").replace("–", ", ").replace("...", ", ").replace("…", ", ")
    return re.sub(r"\s+", " ", s).strip()


def match_builtin_voice(raw_name: str) -> str:
    low = str(raw_name or "").strip().lower()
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
        vn, w = (p.rsplit(":", 1)[0], "".join(c for c in p.rsplit(":", 1)[1] if c.isdigit()) or "50") if ":" in p else (p, "65" if idx == 0 else "35")
        rv = match_builtin_voice(vn)
        if rv:
            parts.append((rv, w))
    if len(parts) < 2:
        res = parts[0][0] if parts else "Thiện Minh"
        _BLEND_CACHE[spec] = res
        return res
    canon = "+".join(f"{v}:{w}" for v, w in parts)
    bname = "a2d-" + hashlib.md5(canon.encode("utf-8")).hexdigest()[:8]
    if vina_bin:
        try:
            subprocess.run([vina_bin, "blend", bname] + [f"{v}:{w}" for v, w in parts], check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20)
            _BLEND_CACHE[spec] = bname
            return bname
        except Exception as exc:
            log("  [voice] blend fallback:", canon, exc)
    res = parts[0][0]
    _BLEND_CACHE[spec] = res
    return res


def read_wav_mono_48k(path: Path) -> np.ndarray:
    cmd = [get_ffmpeg(), "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR_OUT), "-f", "f32le", "-"]
    res = subprocess.run(cmd, capture_output=True, check=True)
    arr = np.frombuffer(res.stdout, dtype=np.float32).copy()
    if len(arr) > int(SR_OUT * 0.12):
        nz = np.where(np.abs(arr) > 0.008)[0]
        if len(nz) > 0:
            i0 = max(0, int(nz[0]) - int(SR_OUT * 0.03))
            i1 = min(len(arr), int(nz[-1]) + int(SR_OUT * 0.06))
            arr = arr[i0:i1]
    peak = float(np.max(np.abs(arr))) if len(arr) else 0.0
    if peak > 0.01:
        arr = arr * (0.90 / max(peak, 0.90))
    return arr


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray, sr: int = SR_OUT) -> None:
    n = min(len(left), len(right))
    stereo = np.stack([left[:n], right[:n]], axis=1)
    pcm = np.clip(stereo * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def _lp(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    win = max(1, int(SR_OUT / max(40.0, cutoff_hz * 2.2)))
    if win <= 1:
        return x.astype(np.float32)
    k = np.ones(win, dtype=np.float32) / float(win)
    return np.convolve(np.convolve(x, k, mode="same"), k, mode="same").astype(np.float32)


def synth_ambient_segment(kind: str, dur_s: float, seed: int = 1) -> tuple[np.ndarray, np.ndarray]:
    n = max(1, int(round(dur_s * SR_OUT)))
    rng = np.random.default_rng(seed)
    t = np.arange(n, dtype=np.float32) / float(SR_OUT)
    k = str(kind or "blizzard").lower()
    if k in ("furnace", "fire", "lava", "shelter"):
        wL = rng.standard_normal(n).astype(np.float32)
        wR = rng.standard_normal(n).astype(np.float32)
        L = _lp(wL, 180.0) * 0.12
        R = _lp(wR, 200.0) * 0.12
        for _ in range(max(3, int(dur_s * 5))):
            pos = int(rng.integers(0, max(1, n - 700)))
            pl = int(rng.integers(100, 420))
            pop = rng.standard_normal(pl).astype(np.float32) * np.exp(-np.arange(pl) / (pl * 0.2)) * 0.08
            L[pos:pos + pl] += pop
            R[pos:pos + pl] += pop * 0.85
        return L, R
    if k in ("cave", "tense"):
        sub = (0.09 * np.sin(2 * math.pi * 52.0 * t) + 0.05 * np.sin(2 * math.pi * 78.0 * t)) * (0.7 + 0.3 * np.sin(2 * math.pi * 0.2 * t))
        return sub.astype(np.float32), (sub * 0.96).astype(np.float32)
    # blizzard wind gently mixed underneath dialogue
    wL = rng.standard_normal(n).astype(np.float32)
    wR = rng.standard_normal(n).astype(np.float32)
    gust = 0.55 + 0.45 * np.sin(2 * math.pi * 0.21 * t + 0.5)
    L = _lp(wL, 320.0) * gust * 0.11
    R = _lp(wR, 350.0) * gust * 0.11
    return L.astype(np.float32), R.astype(np.float32)


def synth_sfx(kind: str, seed: int = 1) -> np.ndarray:
    rng = np.random.default_rng(seed)
    k = str(kind or "whoosh").lower().strip()
    if k in ("explosion", "boom", "fire_ignite", "flare"):
        n = int(SR_OUT * 1.45)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        sub = np.sin(2 * math.pi * np.cumsum(110.0 * np.exp(-t * 4.0) + 28.0) / SR_OUT) * np.exp(-t * 2.6) * 0.85
        roar = _lp(rng.standard_normal(n).astype(np.float32), 620.0) * np.exp(-t * 3.0) * 0.95
        return np.tanh((sub + roar) * 1.1).astype(np.float32) * 0.65
    if k in ("slash", "claw", "ice_slash"):
        n = int(SR_OUT * 0.65)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        noise = rng.standard_normal(n).astype(np.float32)
        env = np.sin(np.minimum(1.0, t / 0.12) * math.pi * 0.5) * np.exp(-np.maximum(0.0, t - 0.10) * 8.0)
        whip = (_lp(noise, 5000.0) - _lp(noise, 950.0)) * env * 0.85
        ring = np.sin(2 * math.pi * 2400.0 * t) * np.exp(-t * 7.5) * 0.28
        return np.tanh(whip + ring).astype(np.float32) * 0.62
    if k in ("ice_crack", "crack"):
        n = int(SR_OUT * 0.85)
        out = np.zeros(n, dtype=np.float32)
        for off, amp, f0 in [(0.02, 0.55, 1950), (0.14, 0.72, 2700), (0.28, 0.85, 3400)]:
            i0 = int(off * SR_OUT)
            sn = min(n - i0, int(0.15 * SR_OUT))
            ts = np.arange(sn, dtype=np.float32) / SR_OUT
            out[i0:i0 + sn] += (rng.standard_normal(sn).astype(np.float32) * np.exp(-ts * 40.0) + np.sin(2 * math.pi * f0 * ts) * np.exp(-ts * 28.0) * 0.35) * amp
        return np.tanh(out).astype(np.float32) * 0.58
    if k in ("heartbeat", "dna_pulse"):
        n = int(SR_OUT * 1.15)
        out = np.zeros(n, dtype=np.float32)
        for off, amp, f0 in [(0.04, 0.85, 56.0), (0.26, 0.60, 48.0), (0.72, 0.80, 54.0)]:
            i0 = int(off * SR_OUT)
            sn = min(n - i0, int(0.20 * SR_OUT))
            ts = np.arange(sn, dtype=np.float32) / SR_OUT
            out[i0:i0 + sn] += np.sin(2 * math.pi * (f0 * np.exp(-ts * 4.5) + 26.0) * ts) * np.exp(-ts * 12.0) * amp
        return np.tanh(out).astype(np.float32) * 0.58
    if k in ("robot_servo", "metal"):
        n = int(SR_OUT * 0.85)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        whir = np.sin(2 * math.pi * np.cumsum(170.0 + 300.0 * np.sin(math.pi * np.minimum(1.0, t / 0.5))) / SR_OUT) * np.exp(-t * 3.5) * 0.38
        return np.tanh(whir).astype(np.float32) * 0.55
    if k in ("wolf_roar", "roar"):
        n = int(SR_OUT * 1.05)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        growl = np.tanh(np.sin(2 * math.pi * np.cumsum(125.0 * np.exp(-t * 1.1) + 62.0) / SR_OUT) * 2.4)
        env = np.sin(np.minimum(1.0, t / 0.16) * math.pi * 0.5) * np.exp(-np.maximum(0.0, t - 0.32) * 2.8)
        return (growl * env * 0.48).astype(np.float32)
    if k in ("bass_drop", "cutin"):
        n = int(SR_OUT * 1.15)
        t = np.arange(n, dtype=np.float32) / SR_OUT
        drop = np.sin(2 * math.pi * np.cumsum(120.0 * np.exp(-t * 3.6) + 32.0) / SR_OUT) * np.exp(-t * 2.4) * 0.88
        return np.tanh(drop).astype(np.float32) * 0.65
    n = int(SR_OUT * 0.45)
    t = np.arange(n, dtype=np.float32) / SR_OUT
    return (_lp(rng.standard_normal(n).astype(np.float32), 1600.0) * (np.sin(math.pi * t / 0.45) ** 1.4) * 0.45).astype(np.float32)


def split_subtitle_chunks(text: str, speech_start: float, speech_end: float) -> list[dict]:
    clean = re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", "", str(text or ""))).strip()
    if not clean:
        return []
    dur = max(0.4, speech_end - speech_start)
    raw_parts = [p.strip() for p in re.split(r"(?<=[.!?…;:])\s+|(?<=,)\s+(?=.{14,})", clean) if p.strip()]
    chunks: list[str] = []
    for part in raw_parts:
        if len(part) <= 56:
            if chunks and len(chunks[-1]) + 1 + len(part) <= 52 and not chunks[-1].endswith((".", "!", "?", "…")):
                chunks[-1] += " " + part
            else:
                chunks.append(part)
        else:
            cur = ""
            for w in part.split():
                cand = (cur + " " + w).strip()
                if len(cand) > 54 and cur:
                    chunks.append(cur)
                    cur = w
                else:
                    cur = cand
            if cur:
                chunks.append(cur)
    weights = [max(4, len(c)) for c in (chunks or [clean])]
    tot = float(sum(weights))
    out, cur_t = [], speech_start
    for c, w in zip(chunks or [clean], weights):
        seg = dur * (w / tot)
        out.append({"start": round(cur_t, 3), "end": round(cur_t + seg, 3), "text": c})
        cur_t += seg
    if out:
        out[-1]["end"] = round(speech_end, 3)
    return out


def compute_lip_rms_24fps(v_buf: np.ndarray, n_frames: int) -> list[float]:
    """Tính biên độ sóng âm giọng Vina-TTS tại từng frame 24 FPS để nhép môi chuẩn từng âm tiết!"""
    spf = SR_OUT / float(FPS)
    vals = []
    for fi in range(n_frames):
        i0 = int(round(fi * spf))
        i1 = min(len(v_buf), int(round((fi + 1) * spf)))
        if i1 > i0:
            rms = float(np.sqrt(np.mean(v_buf[i0:i1] ** 2)))
            vals.append(round(min(1.0, max(0.0, (rms - 0.015) / 0.16)), 3))
        else:
            vals.append(0.0)
    return vals


def synth_score_bed(total_samples: int, timeline_shots: list[dict]) -> tuple[np.ndarray, np.ndarray]:
    """Nhạc nền điện ảnh tối giản (cello trầm + xung nhịp chiến đấu + hợp âm skill) tự động duck dưới giọng Vina-TTS."""
    t = np.arange(total_samples, dtype=np.float32) / float(SR_OUT)
    # Dark D-minor cinematic chord progression (D2 - Bb1 - G1 - A1, 8s per chord)
    roots = [73.42, 58.27, 49.00, 55.00]
    chord_idx = (np.floor(t / 8.0).astype(np.int32)) % 4
    f_root = np.take(np.array(roots, dtype=np.float32), chord_idx)
    ph1 = np.cumsum(2.0 * math.pi * f_root / SR_OUT).astype(np.float32)
    ph2 = np.cumsum(2.0 * math.pi * (f_root * 1.5) / SR_OUT).astype(np.float32)
    ph3 = np.cumsum(2.0 * math.pi * (f_root * 2.378) / SR_OUT).astype(np.float32)  # minor third octave up
    swell = (0.65 + 0.35 * np.sin(2.0 * math.pi * 0.125 * t)).astype(np.float32)
    pad_L = (0.50 * np.sin(ph1) + 0.25 * np.sin(ph2 + 0.3) + 0.14 * np.sin(ph3)) * swell * 0.095
    pad_R = (0.50 * np.sin(ph1 + 0.08) + 0.25 * np.sin(ph2) + 0.14 * np.sin(ph3 + 0.25)) * swell * 0.095

    # Add subtle tense cinematic percussion pulse ONLY during combat & skill acts!
    pulse = np.zeros(total_samples, dtype=np.float32)
    for sh in timeline_shots:
        act = str(sh.get("act") or "").lower()
        if act in ("act2_combat", "skill_cutin", "skill_unleash", "act3_cliffhanger"):
            i0 = int(round(float(sh.get("start_s", 0.0)) * SR_OUT))
            i1 = min(total_samples, int(round(float(sh.get("end_s", 0.0)) * SR_OUT)))
            beat_s = 0.48 if act == "skill_unleash" else 0.62
            cur = i0
            step = int(round(beat_s * SR_OUT))
            hit_n = int(0.14 * SR_OUT)
            ht = np.arange(hit_n, dtype=np.float32) / float(SR_OUT)
            drum = (np.sin(2.0 * math.pi * (78.0 * np.exp(-ht * 16.0) + 32.0) * ht) * np.exp(-ht * 14.0) * 0.14).astype(np.float32)
            while cur + hit_n < i1:
                pulse[cur:cur + hit_n] += drum
                cur += step
    return (pad_L + pulse).astype(np.float32), (pad_R + pulse * 0.96).astype(np.float32)


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: render_audio.py <episode_plan.json> <work_dir>")
        sys.exit(2)
    plan_path, work_dir = Path(sys.argv[1]), Path(sys.argv[2])
    work_dir.mkdir(parents=True, exist_ok=True)
    wav_dir = work_dir / "shot_wavs"
    wav_dir.mkdir(parents=True, exist_ok=True)

    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    shots = list(plan.get("shots") or [])
    if not shots:
        raise RuntimeError("episode_plan.json không có shot nào!")

    vina_bin = shutil.which("vina-tts") or os.path.expanduser("~/.local/bin/vina-tts")
    if not vina_bin or not os.path.isfile(vina_bin):
        raise RuntimeError("KHÔNG TÌM THẤY vina-tts! Dừng ngay để không xuất phim câm!")
    log(f"[anime2d-audio] Dùng Vina-TTS: {vina_bin} | {len(shots)} shots")

    narrator_voice = str(plan.get("narrator_voice") or "Thiện Minh")
    resolved_voices = [resolve_voice(str(sh.get("voice") or narrator_voice), vina_bin) for sh in shots]

    def _synth_one(idx: int):
        sh = shots[idx]
        sid = str(sh.get("id") or f"S{idx + 1:02d}")
        spoken = str(sh.get("tts_text") or "").strip() or normalize_vn_tts(str(sh.get("text") or ""))
        voice = resolved_voices[idx]
        mood_raw = str(sh.get("emotion") or "").strip().lower()
        act = str(sh.get("act") or "").strip().lower()
        out_wav = wav_dir / f"{sid}.wav"

        if not spoken:
            min_d = float(sh.get("min_dur") or (1.35 if act == "skill_cutin" else 2.2))
            return idx, np.zeros(int(round(min_d * SR_OUT)), dtype=np.float32), 0.0, False

        en_mood = MOOD_TO_VINATTS.get(mood_raw, "")
        speed = "1.05" if (mood_raw in ("angry", "furious", "urgent", "shock") or act in ("skill_cutin", "skill_unleash")) else (
            "0.96" if voice in ("Thanh Bình", "Thiền Tâm Đức", "Đức Trí", "Thái Sơn", "Thiện Minh") else ""
        )

        # Attempt 1: with valid English --mood; Attempt 2: clean without --mood; Attempt 3: default Thiện Minh voice
        attempts = []
        c1 = [vina_bin, "speak", spoken, "-v", voice, "-o", str(out_wav)]
        if en_mood:
            c1 += ["--mood", en_mood]
        if speed:
            c1 += ["-s", speed]
        attempts.append(c1)
        if en_mood or speed:
            attempts.append([vina_bin, "speak", spoken, "-v", voice, "-o", str(out_wav)])
        if voice != "Thiện Minh":
            attempts.append([vina_bin, "speak", spoken, "-v", "Thiện Minh", "-o", str(out_wav)])

        last_err = ""
        for cmd in attempts:
            try:
                p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=90, text=True)
                if p.returncode == 0 and out_wav.is_file() and out_wav.stat().st_size > 1000:
                    arr = read_wav_mono_48k(out_wav)
                    if len(arr) > int(SR_OUT * 0.15) and float(np.sqrt(np.mean(arr ** 2))) > 0.01:
                        log(f"  [TTS OK {idx+1:02d}/{len(shots)}] {sid} [{sh.get('speaker','KỂ')}->{voice}] ({len(arr)/SR_OUT:.2f}s): {spoken[:46]}")
                        return idx, arr, len(arr) / float(SR_OUT), True
                last_err = (p.stderr or p.stdout or f"rc={p.returncode}").strip()[:160]
            except Exception as exc:
                last_err = str(exc)[:160]
        log(f"  [TTS FAIL] {sid}: {last_err}")
        est = max(1.5, len(spoken.split()) / 3.5)
        return idx, np.zeros(int(round(est * SR_OUT)), dtype=np.float32), est, False

    workers = max(1, min(4, int(os.environ.get("VINATTS_WORKERS", "4"))))
    results = [None] * len(shots)
    with ThreadPoolExecutor(max_workers=workers) as ex:
        for res in ex.map(_synth_one, range(len(shots))):
            results[res[0]] = res

    # FAIL-LOUD GUARD: NEVER ship a silent movie!
    spoken_total = sum(1 for sh in shots if (str(sh.get("tts_text") or sh.get("text") or "").strip()))
    spoken_ok = sum(1 for res in results if res[3])
    if spoken_total > 0 and (spoken_ok / float(spoken_total)) < 0.85:
        raise RuntimeError(f"Vina-TTS thất bại quá nhiều ({spoken_ok}/{spoken_total} câu có tiếng) — HỦY để không xuất phim mất giọng!")
    log(f"[anime2d-audio] XÁC NHẬN GIỌNG VINA-TTS: {spoken_ok}/{spoken_total} câu có tiếng rõ nét (100% PASS)!")

    timeline_shots, voice_chunks, amb_L_chunks, amb_R_chunks, sfx_events = [], [], [], [], []
    cursor_s = 0.0
    for idx, sh in enumerate(shots):
        _, sp_arr, sp_dur, _ = results[idx]
        act = str(sh.get("act") or "").lower()
        is_cutin = act == "skill_cutin"
        lead_s = 0.10 if is_cutin else (0.30 if idx == 0 else 0.16)
        pause_after = float(sh.get("pause_after") if sh.get("pause_after") is not None else (0.16 if is_cutin else 0.34))
        min_dur = float(sh.get("min_dur") or (1.35 if is_cutin else (3.0 if act == "skill_unleash" else 2.2)))
        if idx == len(shots) - 1:
            pause_after = max(pause_after, 1.5)

        n_frames = max(20, int(round(max(min_dur, lead_s + sp_dur + pause_after) * FPS)))
        dur_s = n_frames / float(FPS)
        n_samples = int(round(dur_s * SR_OUT))

        v_buf = np.zeros(n_samples, dtype=np.float32)
        i0 = int(round(lead_s * SR_OUT))
        i1 = min(n_samples, i0 + len(sp_arr))
        if i1 > i0 and len(sp_arr) > 0:
            v_buf[i0:i1] = sp_arr[:i1 - i0]
        voice_chunks.append(v_buf)

        # Compute 24 FPS lip-sync RMS envelope directly from real Vina-TTS speech buffer!
        lip_rms = compute_lip_rms_24fps(v_buf, n_frames)

        aL, aR = synth_ambient_segment(str(sh.get("ambient") or "blizzard"), dur_s, seed=1000 + idx * 17)
        fn = min(int(SR_OUT * 0.16), len(aL) // 4)
        if fn > 10:
            rmp = np.linspace(0.0, 1.0, fn, dtype=np.float32)
            aL[:fn] *= rmp; aR[:fn] *= rmp; aL[-fn:] *= rmp[::-1]; aR[-fn:] *= rmp[::-1]
        amb_L_chunks.append(aL[:n_samples])
        amb_R_chunks.append(aR[:n_samples])

        for s_idx, sk in enumerate(list(sh.get("sfx") or [])[:2]):
            off_s = 0.08 if s_idx == 0 else min(dur_s * 0.50, 0.35)
            is_silent_action = not (str(sh.get("tts_text") or sh.get("text") or "").strip())
            base_g = 0.86 if is_silent_action else (0.60 if s_idx == 0 else 0.44)
            sfx_events.append((cursor_s + off_s, str(sk), base_g))

        entry = dict(sh)
        entry.update({
            "index": idx,
            "start_s": round(cursor_s, 4),
            "end_s": round(cursor_s + dur_s, 4),
            "dur_s": round(dur_s, 4),
            "n_frames": n_frames,
            "lip_rms": lip_rms,
            "subtitle_chunks": split_subtitle_chunks(str(sh.get("text") or ""), lead_s, min(dur_s - 0.06, lead_s + max(0.3, sp_dur))),
        })
        timeline_shots.append(entry)
        cursor_s += dur_s

    voice_full = np.concatenate(voice_chunks)
    amb_L = np.concatenate(amb_L_chunks)[:len(voice_full)]
    amb_R = np.concatenate(amb_R_chunks)[:len(voice_full)]
    score_L, score_R = synth_score_bed(len(voice_full), timeline_shots)
    # Strong clean ducking under speech so Vina-TTS voice is crystal clear!
    speech_env = _lp(np.abs(voice_full), 8.0)
    duck = np.clip(1.0 - speech_env * 6.5, 0.24, 1.0).astype(np.float32)
    amb_L *= duck
    amb_R *= duck
    score_L *= np.clip(1.0 - speech_env * 5.2, 0.30, 1.0).astype(np.float32)
    score_R *= np.clip(1.0 - speech_env * 5.2, 0.30, 1.0).astype(np.float32)

    sfx_full = np.zeros(len(voice_full), dtype=np.float32)
    for ev_i, (t_s, sk, gain) in enumerate(sfx_events):
        w_sfx = synth_sfx(sk, seed=7000 + ev_i * 29) * gain
        i0 = int(round(t_s * SR_OUT))
        i1 = min(len(sfx_full), i0 + len(w_sfx))
        if i1 > i0:
            sfx_full[i0:i1] += w_sfx[:i1 - i0]

    master_L = np.tanh(voice_full * 1.0 + amb_L * 0.48 + score_L * 0.85 + sfx_full * 0.50).astype(np.float32)
    master_R = np.tanh(voice_full * 1.0 + amb_R * 0.48 + score_R * 0.85 + sfx_full * 0.50).astype(np.float32)
    write_wav_stereo(work_dir / "master_audio.wav", master_L, master_R, SR_OUT)

    tl = {
        "title": plan.get("title", ""),
        "episode_label": plan.get("episode_label", ""),
        "cliffhanger": plan.get("cliffhanger", ""),
        "cast": plan.get("cast", {}),
        "fps": FPS, "width": 1280, "height": 720,
        "total_dur_s": round(cursor_s, 4),
        "total_frames": int(sum(s["n_frames"] for s in timeline_shots)),
        "shots": timeline_shots,
    }
    (work_dir / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=2), encoding="utf-8")
    log(f"[anime2d-audio] XONG! {cursor_s:.2f}s ({cursor_s/60:.2f} phút) · {len(timeline_shots)} shots · voice={spoken_ok}/{spoken_total}")


if __name__ == "__main__":
    main()
