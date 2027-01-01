#!/usr/bin/env python3
# VSUB_MANJU_25D_V1
"""manju/gen_art.py — Parallel Character-Locked 16:9 Manhwa Keyframe Generator (Cloudflare FLUX.2-Klein-4B)."""

from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
import sys
import time
from pathlib import Path

import httpx
from PIL import Image, ImageEnhance, ImageFilter


def log(*args) -> None:
    print(*args, flush=True)


STYLE_PREFIX = (
    "Masterpiece Korean dark action manhwa anime widescreen 16:9 keyframe, "
    "Solo Leveling cinematic art style, razor-sharp dark ink lineart, dramatic cel shading, "
    "rich atmospheric depth, high contrast warm firelight versus freezing icy blue shadows, "
)
STYLE_SUFFIX = (
    ", ultra crisp anime composition, cinematic depth of field, zero text, no speech bubbles, no watermark, no logo"
)


def prepare_ref_bytes(path: Path, max_side: int = 512) -> bytes:
    """Đảm bảo ảnh tham chiếu nhân vật <= 512×512 đúng chuẩn FLUX.2-Klein."""
    with Image.open(path) as im:
        im = im.convert("RGB")
        if max(im.size) > max_side:
            im.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format="JPEG", quality=92)
        return buf.getvalue()


def make_cutin_from_ref(ref_path: Path, out_path: Path) -> None:
    """Tạo khung ảnh cận mắt/mặt điện ảnh từ Character Reference đã khóa (0 neuron, đồng nhất 100%)."""
    with Image.open(ref_path) as im:
        im = im.convert("RGB")
        w, h = im.size
        # Crop vùng mắt & gương mặt cực gắt theo tỷ lệ 16:9
        crop_h = int(h * 0.56)
        y0 = max(0, int(h * 0.14))
        y1 = min(h, y0 + crop_h)
        cropped = im.crop((0, y0, w, y1)).resize((1280, 720), Image.Resampling.LANCZOS)
        cropped = ImageEnhance.Contrast(cropped).enhance(1.18)
        cropped = ImageEnhance.Color(cropped).enhance(1.12)
        cropped = cropped.filter(ImageFilter.UnsharpMask(radius=1.4, percent=115, threshold=2))
        cropped.save(out_path, format="JPEG", quality=94)


def upscale_to_720p(raw_bytes: bytes, out_path: Path) -> None:
    with Image.open(io.BytesIO(raw_bytes)) as im:
        im = im.convert("RGB")
        if im.size != (1280, 720):
            # Center-crop to exact 16:9 before Lanczos resize if model returned square/different aspect
            w, h = im.size
            target_ar = 1280.0 / 720.0
            cur_ar = w / max(1.0, float(h))
            if abs(cur_ar - target_ar) > 0.04:
                if cur_ar > target_ar:
                    nw = int(round(h * target_ar))
                    x0 = (w - nw) // 2
                    im = im.crop((x0, 0, x0 + nw, h))
                else:
                    nh = int(round(w / target_ar))
                    y0 = (h - nh) // 2
                    im = im.crop((0, y0, w, y0 + nh))
            im = im.resize((1280, 720), Image.Resampling.LANCZOS)
        # Subtle Manhwa lineart sharpening & punch
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=95, threshold=2))
        im = ImageEnhance.Contrast(im).enhance(1.05)
        im.save(out_path, format="JPEG", quality=93)


def generate_shot_image(
    art_url: str,
    art_key: str,
    prompt: str,
    ref_paths: list[Path],
    seed: int,
    model: str = "@cf/black-forest-labs/flux-2-klein-4b",
) -> bytes:
    endpoint = art_url.rstrip("/") + "/generate"
    hdr = {"Authorization": f"Bearer {art_key}"}
    full_prompt = prompt.strip()
    if "manhwa" not in full_prompt.lower() and "anime" not in full_prompt.lower():
        full_prompt = STYLE_PREFIX + full_prompt
    if "no text" not in full_prompt.lower():
        full_prompt = full_prompt + STYLE_SUFFIX

    last_err = None
    for attempt in range(4):
        try:
            use_model = model
            data = {
                "model": use_model,
                "prompt": full_prompt,
                "width": "1024",
                "height": "576",
                "seed": str(seed),
            }
            files = []
            for idx, rp in enumerate(ref_paths[:3]):
                if rp.is_file():
                    files.append((f"input_image_{idx}", (rp.name, prepare_ref_bytes(rp), "image/jpeg")))
            if not files:
                files = [("_dummy", ("", b"", "application/octet-stream"))]
            r = httpx.post(endpoint, headers=hdr, data=data, files=files, timeout=75.0)
            if r.status_code == 200 and len(r.content) > 5000:
                return r.content
            last_err = f"HTTP {r.status_code}: {r.text[:200]}"
            if r.status_code == 429 and model != "@cf/black-forest-labs/flux-1-schnell":
                log(f"  [art] 429 quota trên {model}, thử fallback flux-1-schnell...")
                model = "@cf/black-forest-labs/flux-1-schnell"
                ref_paths = []
                continue
        except Exception as exc:
            last_err = f"{type(exc).__name__}: {exc}"
        time.sleep(2.0 * (attempt + 1))
    raise RuntimeError(f"Sinh ảnh thất bại sau 4 lần thử: {last_err}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("timeline_json")
    ap.add_argument("char_refs_dir")
    ap.add_argument("out_dir")
    ap.add_argument("--shard-idx", type=int, default=0)
    ap.add_argument("--shard-total", type=int, default=1)
    args = ap.parse_args()

    art_url = os.environ.get("MANJU_ART_URL", "").strip()
    art_key = os.environ.get("MANJU_ART_KEY", "").strip()
    model = os.environ.get("MANJU_ART_MODEL", "@cf/black-forest-labs/flux-2-klein-4b").strip()
    if not art_url or not art_key:
        raise RuntimeError("Thiếu biến môi trường MANJU_ART_URL hoặc MANJU_ART_KEY!")

    tl = json.loads(Path(args.timeline_json).read_text(encoding="utf-8"))
    shots = list(tl.get("shots") or [])
    refs_dir = Path(args.char_refs_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    # Index available char ref images
    ref_map: dict[str, Path] = {}
    if refs_dir.is_dir():
        for fp in refs_dir.glob("*.*"):
            if fp.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp"):
                ref_map[fp.stem.lower()] = fp

    my_shots = [sh for i, sh in enumerate(shots) if i % max(1, args.shard_total) == args.shard_idx]
    log(f"[manju-art] Shard {args.shard_idx}/{args.shard_total}: xử lý {len(my_shots)}/{len(shots)} shots | refs={len(ref_map)}")

    for sh in my_shots:
        sid = str(sh.get("id") or f"S{int(sh.get('index', 0)) + 1:02d}")
        out_path = out_dir / f"{sid}.jpg"
        if out_path.is_file() and out_path.stat().st_size > 15000:
            log(f"  [art] {sid} đã có sẵn trong cache, bỏ qua.")
            continue

        char_ids = [str(c).strip().lower() for c in (sh.get("chars") or []) if str(c).strip()]
        matched_refs = [ref_map[cid] for cid in char_ids if cid in ref_map]
        act = str(sh.get("act") or "").lower()

        # Skill cut-in tái sử dụng mặt nhân vật đã khóa cực nét (0 neuron!) trừ khi ép vẽ mới
        if act == "skill_cutin" and matched_refs and not sh.get("force_gen_cutin"):
            make_cutin_from_ref(matched_refs[0], out_path)
            log(f"  [art] {sid} [CUT-IN] khóa mặt từ {matched_refs[0].name} (0 neurons)")
            continue

        prompt_en = str(sh.get("prompt_en") or "").strip()
        if not prompt_en:
            prompt_en = f"dramatic survival anime scene in freezing blizzard wasteland, {sh.get('text', '')}"
        seed = int(sh.get("seed") or int(hashlib.md5(f"{sid}:{prompt_en}".encode("utf-8")).hexdigest()[:7], 16))

        t0 = time.time()
        img_bytes = generate_shot_image(art_url, art_key, prompt_en, matched_refs, seed=seed, model=model)
        upscale_to_720p(img_bytes, out_path)
        log(f"  [art] {sid} OK ({out_path.stat().st_size//1024} KB · refs={[p.stem for p in matched_refs]} · {time.time()-t0:.1f}s)")


if __name__ == "__main__":
    main()
