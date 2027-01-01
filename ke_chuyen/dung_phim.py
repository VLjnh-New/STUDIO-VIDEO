# -*- coding: utf-8 -*-
"""Dựng phim người que từ kịch bản.  python ke_chuyen/dung_phim.py job.json out
job.json = {"id": "...", "script": "...", "kenh": "...", "nhac_vol": 50}
FAKE_TTS=1: thử nhanh không cần giọng đọc."""
import base64, difflib, json, os, re, subprocess, sys, time, unicodedata
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, lfilter, resample_poly

HERE = os.path.dirname(os.path.abspath(__file__)); GOC = os.path.dirname(HERE); SR = 44100; FPS = 30
FF = os.environ.get('FFMPEG', 'ffmpeg')
def log(*a): print(*a, flush=True)

# ---------------- lời đọc ----------------
def phat_am():
    try: d = json.load(open(os.path.join(GOC, 'engine', 'phat_am.json'), encoding='utf-8'))
    except Exception: d = {}
    mp = {k.strip().lower(): v.strip() for k, v in d.items() if k.strip() and v.strip()}
    rx = re.compile(r'(?<!\w)(' + '|'.join(re.escape(k) for k in sorted(mp, key=len, reverse=True)) + r')(?!\w)', re.I) if mp else None
    return rx, mp
def sach(t, rx, mp):
    if rx: t = rx.sub(lambda m: mp.get(m.group(1).lower(), m.group(1)), t)
    t = re.sub(r'(\d)\.(\d{3})(?!\d)', r'\1\2', t); t = re.sub(r'(\d)\.(\d{3})(?!\d)', r'\1\2', t)
    t = re.sub(r'(\d)\s*%', r'\1 phần trăm', t); t = re.sub(r'(\d)\s*[–-]\s*(\d)', r'\1 đến \2', t)
    t = t.replace('…', ', ').replace('...', ', ').replace('–', ', ').replace('—', ', ').replace('&', ' và ')
    t = re.sub(r'["“”\[\]{}<>#|_~^@*()]', ' ', t); t = re.sub(r'\s*,\s*([.!?])', r'\1', t)
    return re.sub(r'\s+', ' ', re.sub(r'(\s*,\s*){2,}', ', ', t)).strip(' ,')
def tron(s):
    s = unicodedata.normalize('NFC', s.lower()); s = re.sub(r'[^\w\s]', ' ', s); return ' '.join(s.split())

_SO = {'một': '1', 'hai': '2', 'ba': '3', 'bốn': '4', 'năm': '5', 'sáu': '6', 'bảy': '7', 'tám': '8', 'chín': '9', 'mười': '10'}
def so_chu(s): return ' '.join(_SO.get(w, w) for w in s.split())

# Chỉ dùng giọng miền Bắc: giọng Nam/Trung đổi sang giọng Bắc cùng giới
GIONG_BAC = ['Hải Đăng', 'Quốc Tuấn', 'Phạm Tuyên', 'Xuân Vĩnh', 'Thiện Minh', 'Thanh Bình', 'Minh Đức', 'Thiền Tâm Đức', 'Adam bựa',
             'Đoan Trang', 'Ngọc Huyền', 'Trúc Ly', 'Ngọc Linh', 'Quỳnh Anh', 'Mai Anh']
DOI_BAC = {'Quang Sơn': 'Phạm Tuyên', 'Thái Sơn': 'Thiện Minh', 'Minh Triết': 'Minh Đức', 'Đức Trí': 'Thanh Bình', 'Adam': 'Hải Đăng',
           'Ngọc Trân': 'Trúc Ly', 'Thùy Dung': 'Mai Anh', 'Thục Đoan': 'Ngọc Linh', 'Mỹ Duyên': 'Quỳnh Anh', 'Kim Thanh': 'Đoan Trang'}
def giong_bac(g):
    g = (g or '').strip()
    if g in GIONG_BAC: return g
    for k, v in DOI_BAC.items():
        if k.lower() == g.lower(): return v
    return g if any(b.lower() in g.lower() for b in GIONG_BAC) else 'Thiện Minh'

# VSUB_VINATTS_ENGINE_V7
_VSUB_MOOD_RE = __import__('re').compile(r'(?:\[|\()\s*(vui|buồn|giận|ngạc nhiên|dịu dàng|bình thường|happy|sad|angry|surprised|gentle)\s*(?:\]|\))', __import__('re').IGNORECASE)
_VSUB_MOOD_TO_ASCII = {
    'vui': 'happy', 'happy': 'happy',
    'buồn': 'sad', 'sad': 'sad',
    'giận': 'angry', 'angry': 'angry',
    'ngạc nhiên': 'surprised', 'surprised': 'surprised',
    'dịu dàng': 'gentle', 'gentle': 'gentle',
}
_VSUB_SKILL_RE = __import__('re').compile(r'\[\s*skill\s*:\s*([^\]]+)\]', __import__('re').IGNORECASE)
_VSUB_STRIP_TAG_RE = __import__('re').compile(r'(?:\[\s*(?:vui|buồn|giận|ngạc nhiên|dịu dàng|bình thường|happy|sad|angry|surprised|gentle|cười|thở dài|hắng giọng|hành động|hanh dong|skill\s*:[^\]]*)\s*\]|\(\s*(?:vui|buồn|giận|ngạc nhiên|dịu dàng|bình thường)\s*\))', __import__('re').IGNORECASE)
_VSUB_MALE_POOL = (
    'Hải Đăng', 'Quốc Tuấn', 'Thanh Bình', 'Phạm Tuyên', 'Minh Đức', 'Xuân Vĩnh',
    'Thiền Tâm Đức', 'Thiện Minh', 'Adam bựa',
    'Quang Sơn', 'Thái Sơn', 'Minh Triết', 'Đức Trí', 'Adam',
)
_VSUB_FEMALE_POOL = (
    'Trúc Ly', 'Ngọc Huyền', 'Ngọc Linh', 'Quỳnh Anh', 'Mai Anh', 'Đoan Trang',
    'Ngọc Trân', 'Thùy Dung', 'Thục Đoan', 'Mỹ Duyên', 'Kim Thanh',
)
_VSUB_ALL_BUILTINS = {v.lower(): v for v in (_VSUB_MALE_POOL + _VSUB_FEMALE_POOL)}
_VSUB_BLEND_CACHE = {}
_VSUB_EN_PRON = (
    (r'\bAvengers\b', 'Ơ ven giơ'),
    (r'\bDoomsday\b', 'Đum đây'),
    (r'\bDoctor\s+Doom\b', 'Đóc tơ Đum'),
    (r'\bDoctor\s+Strange\b', 'Đóc tơ Trên'),
    (r'\bDoom\b', 'Đum'),
    (r'\bMarvel\b', 'Ma vồ'),
    (r'\bRobert\s+Downey\s+Jr\.?\b', 'Rô bớt Đao ni Giu ni ơ'),
    (r'\bRobert\s+Downey\b', 'Rô bớt Đao ni'),
    (r'\bIron\s+Man\b', 'Ai ơn Men'),
    (r'\bThor\b', 'Tho'),
    (r'\bThanos\b', 'Tha nốt'),
    (r'\bLoki\b', 'Lô ki'),
    (r'\bLatveria\b', 'Lát vê ri a'),
    (r'\bMultiverse\b', 'Đa vũ trụ'),
    (r'\bCyberpunk\b', 'Xai bơ păng'),
    (r'\bSukuna\b', 'Su ku na'),
    (r'\bGojo\b', 'Gô giô'),
)

def _vsub_norm_skill(raw):
    import re, unicodedata
    s = unicodedata.normalize('NFD', str(raw or '').lower())
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn').replace('đ', 'd')
    if re.search(r'tai tao|hoi phuc|te bao|bat tu|tai sinh|regen|dna|huyet thanh', s): return 'tai_tao'
    if re.search(r'phao robot|robot ban|ten lua|laser robot|mecha|hoa luc|oanh kich', s): return 'phao_robot'
    if re.search(r'doi chuong|clash|va cham', s): return 'doi_chuong'
    if re.search(r'lien hoan|judgement|van kiem|chem lien', s): return 'lien_hoan_tram'
    if re.search(r'lanh dia|domain|ket gioi', s): return 'lanh_dia'
    if re.search(r'sam|set|dien|thor|loi', s): return 'sam_set'
    if re.search(r'lua|rong|hoa|chay|fire', s): return 'lua_rong'
    if re.search(r'kiem|chem|dao|slash|tram', s): return 'kiem_khi'
    if re.search(r'nang luong|plasma|tia|beam|kame|doom', s): return 'nang_luong'
    if re.search(r'ma phap|phep|magic|rune', s): return 'ma_phap'
    if re.search(r'bang|tuyet|dong|ice', s): return 'bang_gia'
    if re.search(r'bong toi|hac am|void|dark', s): return 'bong_toi'
    if re.search(r'no|vu no|chan dong|boom|huy diet', s): return 'vu_no'
    if re.search(r'toc do|lao|luot|speed|dash', s): return 'toc_do'
    if re.search(r'khien|giap|chan|shield|do don', s): return 'khien'
    if re.search(r'sao bang|thien thach|meteor|vu tru', s): return 'sao_bang'
    return 'hao_quang'

def _vsub_synth_combat_sfx(skill_key, sr, dur=1.85):
    """Tổng hợp hiệu ứng âm thanh chiến đấu điện ảnh thuần NumPy cho 15 kỹ năng Sakuga."""
    n = max(1, int(sr * dur))
    t = np.linspace(0.0, dur, n, dtype=np.float32)
    rng = np.random.default_rng(abs(hash(skill_key)) % 999983)
    noise = rng.standard_normal(n).astype(np.float32)
    # Bộ lọc thông thấp đơn giản bằng trung bình trượt để tạo tiếng sấm/nổ trầm dày
    def _lp(sig, win=15):
        k = np.ones(win, dtype=np.float32) / float(win)
        return np.convolve(sig, k, mode='same')
    def _hp(sig, win=7):
        return sig - _lp(sig, win)

    out = np.zeros(n, dtype=np.float32)
    if skill_key == 'tai_tao':
        # Chuỗi cộng hưởng tế bào tái sinh: âm pha lê dâng cao + nhịp tim sinh học
        rise = np.sin(2.0 * np.pi * (240.0 + 480.0 * (t / dur)) * t) * np.sin(np.pi * np.minimum(1.0, t / dur)) * 0.48
        chime = (np.sin(2.0 * np.pi * 880.0 * t) + 0.5 * np.sin(2.0 * np.pi * 1320.0 * t)) * np.exp(-t * 2.8) * 0.36
        pulse = np.sin(2.0 * np.pi * 72.0 * t) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 4.0 * t)) * np.exp(-t * 1.4) * 0.55
        out = rise + chime + pulse
    elif skill_key == 'phao_robot':
        # Khóa mục tiêu mecha + loạt đạn laser railgun + vụ nổ cơ khí
        for idx_h, h0 in enumerate((0.02, 0.24, 0.48, 0.72)):
            dt = np.maximum(0.0, t - h0)
            m = (t >= h0).astype(np.float32)
            freq = (1800.0 + idx_h * 140.0) * np.exp(-dt * 11.0) + 180.0
            zap = np.sin(2.0 * np.pi * freq * dt) * np.exp(-dt * 10.0) * m * 0.55
            boom = _lp(noise, 24) * np.exp(-dt * 6.5) * m * 0.95
            out += zap + boom
    elif skill_key == 'sam_set':
        crack = _hp(noise, 5) * np.exp(-t * 18.0) * 1.15
        crack2 = _hp(np.roll(noise, int(sr * 0.22)), 5) * np.exp(-np.maximum(0.0, t - 0.22) * 15.0) * (t >= 0.22) * 0.85
        rumble = _lp(noise, 45) * np.exp(-t * 2.1) * 1.6
        sub = np.sin(2.0 * np.pi * (85.0 * np.exp(-t * 2.2) + 38.0) * t) * np.exp(-t * 3.0) * 0.7
        out = crack + crack2 + rumble + sub
    elif skill_key in ('kiem_khi', 'lien_hoan_tram'):
        hits = [0.02, 0.22, 0.42, 0.65, 0.92] if skill_key == 'lien_hoan_tram' else [0.03, 0.34]
        for idx_h, h0 in enumerate(hits):
            dt = np.maximum(0.0, t - h0)
            m = (t >= h0).astype(np.float32)
            freq = (2400.0 + idx_h * 260.0) * np.exp(-dt * 9.5) + 420.0
            ring = (np.sin(2.0 * np.pi * freq * dt) * 0.5 + np.sin(2.0 * np.pi * freq * 1.48 * dt) * 0.25) * np.exp(-dt * 12.0) * m
            whoosh = _hp(noise, 9) * np.exp(-dt * 14.0) * m * 0.65
            out += ring + whoosh
    elif skill_key in ('vu_no', 'lua_rong', 'sao_bang'):
        f_drop = 110.0 * np.exp(-t * 5.2) + 28.0
        sub = np.sin(2.0 * np.pi * np.cumsum(f_drop) / sr) * np.exp(-t * 2.4) * 1.1
        roar = _lp(noise, 28) * np.exp(-t * 1.9) * 1.55
        crackle = _hp(noise, 4) * np.exp(-t * 7.5) * 0.55
        out = sub + roar + crackle
        if skill_key == 'sao_bang':
            whistle = np.sin(2.0 * np.pi * (1400.0 * np.exp(-t * 3.5) + 240.0) * t) * np.exp(-t * 3.5) * 0.32
            out += whistle
    elif skill_key in ('doi_chuong', 'nang_luong'):
        # Plasma charge + dual vibrating beam clash + shockwave
        charge = np.sin(2.0 * np.pi * (140.0 + 520.0 * (t / dur)) * t) * (1.0 - np.exp(-t * 8.0)) * np.exp(-t * 1.2) * 0.45
        hum = (np.sin(2.0 * np.pi * 92.0 * t) + 0.5 * np.sin(2.0 * np.pi * 138.0 * t + 3.0 * np.sin(2.0 * np.pi * 14.0 * t))) * np.exp(-t * 1.1) * 0.55
        blast = _lp(noise, 22) * np.exp(-np.abs(t - 0.35) * 6.0) * 1.1
        out = charge + hum + blast
    elif skill_key in ('lanh_dia', 'ma_phap', 'bong_toi'):
        # Deep dimensional chime + sub-bass expansion
        drone = (np.sin(2.0 * np.pi * 55.0 * t) * 0.7 + np.sin(2.0 * np.pi * 82.5 * t) * 0.4) * np.exp(-t * 1.1)
        chime = (np.sin(2.0 * np.pi * 660.0 * t) + 0.5 * np.sin(2.0 * np.pi * 990.0 * t)) * np.exp(-t * 3.2) * 0.35
        swell = _lp(noise, 36) * np.sin(np.pi * np.minimum(1.0, t / max(0.4, dur * 0.8))) * 0.85
        out = drone + chime + swell
    elif skill_key == 'bang_gia':
        shimmer = (np.sin(2.0 * np.pi * 1760.0 * t) + 0.6 * np.sin(2.0 * np.pi * 2637.0 * t)) * np.exp(-t * 5.0) * 0.4
        frost = _hp(noise, 5) * np.exp(-t * 4.0) * 0.6
        out = shimmer + frost
    elif skill_key in ('toc_do', 'khien'):
        env = np.exp(-((t - 0.22) / 0.14) ** 2)
        whoosh = _lp(noise, 11) * env * 1.1
        clang = np.sin(2.0 * np.pi * 520.0 * t) * np.exp(-t * 9.0) * (0.65 if skill_key == 'khien' else 0.15)
        out = whoosh + clang
    else:
        # hao_quang power-up aura
        aura = (np.sin(2.0 * np.pi * 110.0 * t) * 0.45 + _lp(noise, 18) * 0.85) * np.exp(-t * 1.8)
        out = aura

    # Fade in/out mềm tránh pop
    fi = min(int(sr * 0.015), n // 4)
    fo = min(int(sr * 0.12), n // 3)
    if fi > 1: out[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
    if fo > 1: out[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    peak = float(np.max(np.abs(out)) + 1e-6)
    return (out / peak * 0.78).astype(np.float32)

def _vsub_prep_text_and_mood(raw_line, rx, mp):
    import re
    s = str(raw_line or '')
    m = _VSUB_MOOD_RE.search(s)
    mood = m.group(1).lower().strip() if m else ''
    if mood == 'bình thường':
        mood = ''
    ms = _VSUB_SKILL_RE.search(s)
    skill_key = _vsub_norm_skill(ms.group(1)) if ms else ''
    # Gỡ sạch mọi thẻ [vui]/[giận]/[HÀNH ĐỘNG]/[SKILL: ...] trước khi sach() để KHÔNG BAO GIỜ bị đọc thành lời!
    clean = _VSUB_STRIP_TAG_RE.sub(' ', s)
    for pat, rep in _VSUB_EN_PRON:
        clean = re.sub(pat, rep, clean, flags=re.IGNORECASE)
    clean = re.sub(r'\s+', ' ', clean).strip()
    spoken = sach(clean, rx, mp) if clean else ''
    return spoken, clean, mood, skill_key

def _vsub_match_builtin(raw_name):
    s = str(raw_name or '').strip()
    if not s:
        return ''
    exact = _VSUB_ALL_BUILTINS.get(s.lower())
    if exact:
        return exact
    low = s.lower()
    for k, v in _VSUB_ALL_BUILTINS.items():
        if k in low:
            return v
    return ''

def _vsub_ensure_blended_voice(blend_spec, vina_bin):
    """Pha giọng neural trực tiếp bằng `vina-tts blend NAME VOICE1:W1 VOICE2:W2` (~20ms) — KHÔNG giới hạn số giọng!"""
    import hashlib, subprocess
    spec = str(blend_spec or '').strip()
    if not spec or '+' not in spec:
        return _vsub_match_builtin(spec) or 'Hải Đăng'
    if spec in _VSUB_BLEND_CACHE:
        return _VSUB_BLEND_CACHE[spec]
    raw_parts = [p.strip() for p in spec.split('+') if p.strip()]
    parsed_parts = []
    for idx_p, part in enumerate(raw_parts[:3]):
        if ':' in part:
            vn, w_raw = part.rsplit(':', 1)
            w = ''.join(ch for ch in w_raw if ch.isdigit()) or ('65' if idx_p == 0 else '35')
        else:
            vn, w = part, ('65' if idx_p == 0 else '35')
        real_v = _vsub_match_builtin(vn)
        if real_v:
            parsed_parts.append((real_v, w))
    if len(parsed_parts) < 2:
        res = parsed_parts[0][0] if parsed_parts else 'Hải Đăng'
        _VSUB_BLEND_CACHE[spec] = res
        return res
    canon_key = '+'.join(f'{v}:{w}' for v, w in parsed_parts)
    bname = 'vsub-' + hashlib.md5(canon_key.encode('utf-8')).hexdigest()[:8]
    if vina_bin:
        try:
            cmd = [vina_bin, 'blend', bname] + [f'{v}:{w}' for v, w in parsed_parts]
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=20)
            _VSUB_BLEND_CACHE[spec] = bname
            return bname
        except Exception as e:
            log('  [vina-tts V4] blend fallback:', canon_key, e)
    res = parsed_parts[0][0]
    _VSUB_BLEND_CACHE[spec] = res
    return res

def _vsub_auto_blend_spec(pool, used_specs, seed_name):
    import hashlib
    n = len(pool)
    h = int(hashlib.md5(str(seed_name or 'char').lower().encode('utf-8')).hexdigest()[:8], 16)
    weights = ((65, 35), (55, 45), (75, 25), (35, 65))
    for step in range(n * n * len(weights)):
        w1, w2 = weights[(h + step // max(1, n)) % len(weights)]
        i1 = (h + step) % n
        i2 = (i1 + 1 + ((h >> 3) + step // max(1, n)) % max(1, n - 1)) % n
        if i1 == i2:
            i2 = (i1 + 1) % n
        cand = f'{pool[i1]}:{w1}+{pool[i2]}:{w2}'
        if cand.lower() not in used_specs:
            used_specs.add(cand.lower())
            return cand
    return f'{pool[0]}:60+{pool[1 % n]}:40'

def _vsub_resolve_cast(loi, vina_bin=None):
    """Phân giọng V4: mở đủ 25 giọng gốc (Bắc+Trung+Nam) + tự pha giọng Neural (`vina-tts blend`) không giới hạn nhân vật!"""
    narrator_voice = 'Thiện Minh'
    for l in loi:
        if l.get('ke') or str(l.get('ai') or 'ke').lower() == 'ke':
            raw_nv = str(l.get('giong') or 'Thiện Minh').strip()
            narrator_voice = _vsub_ensure_blended_voice(raw_nv, vina_bin) if '+' in raw_nv else (_vsub_match_builtin(raw_nv) or giong_bac(raw_nv))
            break
    cast = {}
    used = {narrator_voice.lower()}
    for l in loi:
        if l.get('ke') or str(l.get('ai') or 'ke').lower() == 'ke':
            continue
        sp = str(l.get('ai') or '').strip()
        if not sp or sp in cast:
            continue
        raw_g = str(l.get('giong') or '').strip()
        low_sp = sp.lower()
        is_fem = any(k in low_sp for k in ('nữ', 'nu ', 'mẹ', 'bà', 'cô', 'chị', 'công chúa', 'tiên nữ', 'linh', 'lan', 'ngọc', 'ly', 'wanda', 'widow'))
        if '+' in raw_g:
            bname = _vsub_ensure_blended_voice(raw_g, vina_bin)
            cast[sp] = bname
            used.add(raw_g.lower())
            used.add(bname.lower())
            continue
        cand = _vsub_match_builtin(raw_g)
        if cand and cand.lower() not in used:
            cast[sp] = cand
            used.add(cand.lower())
            continue
        pool = _VSUB_FEMALE_POOL if is_fem else _VSUB_MALE_POOL
        picked = next((v for v in pool if v.lower() not in used), None)
        if picked:
            cast[sp] = picked
            used.add(picked.lower())
        else:
            # Vượt 25 giọng gốc -> tự động pha giọng neural cố định theo tên nhân vật!
            blend_spec = _vsub_auto_blend_spec(pool, used, sp)
            bname = _vsub_ensure_blended_voice(blend_spec, vina_bin)
            cast[sp] = bname
            used.add(bname.lower())
    return narrator_voice, cast

def _vsub_norm_ascii(raw):
    import unicodedata
    s = unicodedata.normalize('NFD', str(raw or '').lower())
    return ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn').replace('đ', 'd')

def _vsub_phys_sfx_kind(raw):
    t = _vsub_norm_ascii(raw)
    if 'cong an' in t or 've phuong' in t or 'bo hung khi' in t:
        return 'siren'
    if 'xe may' in t or 'net po' in t or 'phong vut' in t or 'kep ba' in t:
        return 'motorbike'
    if 'phong lon' in t:
        return 'metal_long'
    if 'thanh kiem' in t or 'rut kiem' in t or 'vung kiem' in t:
        return 'sword'
    if 'cay gay' in t or 'go gay' in t or 'vung gay' in t or t.startswith('gay ') or ' gay nay' in t:
        return 'stick'
    if 'khoa cua' in t or 'dong cua' in t or 'mo cua' in t:
        return 'door'
    if 'chup anh' in t or 'chup me' in t or 'camera quan' in t:
        return 'camera'
    if 'dien thoai' in t or 'tin nhan' in t or 'gui vi tri' in t or 'alo' in t:
        return 'phone'
    if 'dam' in t or 'tum co ao' in t or 'gat tay' in t or 'bo tay ra' in t:
        return 'punch'
    if 'bien ban' in t or 'tuong trinh' in t or 'ky ' in t:
        return 'paper'
    if 'chay' in t or 'duoi theo' in t or 'buoc' in t or 'di bo' in t:
        return 'steps'
    return ''

def _vsub_synth_phys_sfx(kind, sr):
    """SFX vật lý học đường thuần NumPy: đấm/gậy/kiếm/phóng lợn/xe máy/cửa/bước chân/còi công an."""
    import numpy as np
    dur = {'motorbike': 1.6, 'siren': 1.5, 'steps': 1.1, 'metal_long': 1.1}.get(kind, 0.85)
    n = max(1, int(sr * dur))
    t = np.linspace(0.0, dur, n, dtype=np.float32)
    rng = np.random.default_rng(abs(hash(kind)) % 999983)
    noise = rng.standard_normal(n).astype(np.float32)
    def _lp(sig, win=15):
        k = np.ones(win, dtype=np.float32) / float(win)
        return np.convolve(sig, k, mode='same')
    def _hp(sig, win=7):
        return sig - _lp(sig, win)
    out = np.zeros(n, dtype=np.float32)
    if kind == 'punch':
        out = np.sin(2.0 * np.pi * (78.0 * np.exp(-t * 9.0) + 42.0) * t) * np.exp(-t * 13.0)
        out += _hp(noise, 6) * np.exp(-t * 26.0) * 0.55
    elif kind == 'stick':
        for h0 in (0.02, 0.30):
            dt = np.maximum(0.0, t - h0); m = (t >= h0).astype(np.float32)
            out += (np.sin(2.0 * np.pi * 210.0 * dt) * 0.7 + _lp(noise, 9) * 0.8) * np.exp(-dt * 24.0) * m
    elif kind in ('sword', 'metal_long'):
        scrape = _hp(noise, 4) * np.exp(-np.abs(t - 0.18) * 7.0) * 0.8
        ring = (np.sin(2.0 * np.pi * 2350.0 * t) * 0.42 + np.sin(2.0 * np.pi * 3520.0 * t) * 0.24) * np.exp(-t * 5.5)
        knock = np.sin(2.0 * np.pi * 118.0 * np.maximum(0.0, t - 0.42)) * np.exp(-np.maximum(0.0, t - 0.42) * 16.0) * (t >= 0.42) * 0.8
        out = scrape + ring + (knock if kind == 'metal_long' else knock * 0.35)
    elif kind == 'motorbike':
        f = 62.0 + 95.0 * np.maximum(0.0, np.sin(np.pi * np.minimum(1.0, t / dur))) ** 1.5 + 18.0 * np.sin(2.0 * np.pi * 9.0 * t)
        phase = 2.0 * np.pi * np.cumsum(f) / sr
        out = (np.sin(phase) * 0.72 + np.sin(2.0 * phase) * 0.34 + np.sin(3.0 * phase) * 0.16)
        out *= np.maximum(0.0, np.sin(np.pi * np.minimum(1.0, t / dur))) ** 0.7
        out += _lp(noise, 18) * np.sin(np.pi * np.minimum(1.0, t / dur)) * 0.42
    elif kind == 'door':
        out = np.sin(2.0 * np.pi * 86.0 * t) * np.exp(-t * 15.0)
        out += _lp(noise, 12) * np.exp(-t * 20.0) * 0.7
        dt = np.maximum(0.0, t - 0.24)
        out += (np.sin(2.0 * np.pi * 1750.0 * dt) * 0.4) * np.exp(-dt * 28.0) * (t >= 0.24)
    elif kind == 'steps':
        for k in range(5):
            h0 = 0.03 + k * 0.21
            dt = np.maximum(0.0, t - h0); m = (t >= h0).astype(np.float32)
            out += (_lp(noise, 14) * 0.9 + np.sin(2.0 * np.pi * 92.0 * dt) * 0.35) * np.exp(-dt * 30.0) * m
    elif kind == 'phone':
        for h0, fr in ((0.02, 1180.0), (0.20, 1560.0)):
            dt = np.maximum(0.0, t - h0); m = (t >= h0).astype(np.float32)
            out += np.sin(2.0 * np.pi * fr * dt) * np.exp(-dt * 14.0) * m * 0.55
    elif kind == 'camera':
        for h0 in (0.02, 0.13):
            dt = np.maximum(0.0, t - h0); m = (t >= h0).astype(np.float32)
            out += _hp(noise, 3) * np.exp(-dt * 42.0) * m * 0.9
    elif kind == 'paper':
        out = _hp(noise, 5) * np.sin(np.pi * np.minimum(1.0, t / dur)) * 0.55
    elif kind == 'siren':
        f = 760.0 + 260.0 * np.sin(2.0 * np.pi * 0.85 * t)
        out = np.sin(2.0 * np.pi * np.cumsum(f) / sr) * np.sin(np.pi * np.minimum(1.0, t / dur)) * 0.52
        out += _lp(noise, 22) * np.sin(np.pi * np.minimum(1.0, t / dur)) * 0.20
    fi = min(int(sr * 0.01), n // 4); fo = min(int(sr * 0.10), n // 3)
    if fi > 1: out[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
    if fo > 1: out[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
    peak = float(np.max(np.abs(out)) + 1e-6)
    return (out / peak * 0.72).astype(np.float32)

def _vsub_install_scene_music():
    """Nhạc không lời đổi theo cảnh (amb): tắt nhạc toàn cục của tron_tieng rồi trộn từng cảnh."""
    g = globals()
    if g.get('_VSUB_SCENE_MUSIC_INSTALLED'):
        return
    orig = g.get('tron_tieng')
    if not callable(orig):
        return
    def _wrapped(tl, giong, nhac, vol, work):
        if str(nhac or '') in ('khong', 'tat', ''):
            return orig(tl, giong, nhac, vol, work)
        p, env = orig(tl, giong, 'tat', vol, work)
        try:
            import os as _os, subprocess as _sp
            import numpy as _np
            from scipy.io import wavfile as _wf
            sr = int(g.get('SR') or 44100)
            ff = g.get('FF') or 'ffmpeg'
            goc = g.get('GOC') or ''
            track_by_amb = {'dem': 'tram_lang', 'pho': 'tram_lang', 'que': 'tuoi_sang',
                            'phong': 'tinh_nghich', 'mua': 'tinh_nghich', 'bep': 'nhe_nhang',
                            'xuong': 'tram_lang', 'san_bay': 'nhe_nhang', 'may_bay': 'nhe_nhang'}
            cache = {}
            def _load(name):
                if name in cache:
                    return cache[name]
                arr = None
                for ext in ('.m4a', '.mp3', '.wav'):
                    fp = _os.path.join(goc, 'engine', 'assets', 'nhac', name + ext)
                    if _os.path.exists(fp):
                        raw = _sp.run([ff, '-v', 'error', '-i', fp, '-f', 's16le', '-ac', '1', '-ar', str(sr), '-'],
                                      capture_output=True).stdout
                        if raw:
                            arr = _np.frombuffer(raw, _np.int16).astype(_np.float64) / 32768.0
                        break
                if arr is not None and len(arr):
                    arr = arr / ((_np.sqrt((arr ** 2).mean())) + 1e-9) * 0.17 * 10 ** ((-16.5 + (float(vol) - 50) * 0.24) / 20)
                cache[name] = arr
                return arr
            rate, data = _wf.read(p)
            y = data.astype(_np.float64) / 32768.0
            if y.ndim > 1:
                y = y.mean(1)
            used = []
            # Nhịp Silent Beat kiểu Anime Sakuga: hạ nhạc nền xuống 18% trong 0.16s ngay tại khoảnh khắc đòn chí mạng / cut-in!
            impact_times = []
            for _sh in (tl.get('shots') or []):
                if str(_sh.get('co') or '') == 'tia':
                    impact_times.append(float(_sh.get('t0') or 0.0))
            for _am in (tl.get('am') or []):
                if str(_am.get('ten') or '') in ('dau', 'vut') and float(_am.get('to') or 0.0) >= 0.75:
                    impact_times.append(float(_am.get('t') or 0.0))

            bgm_buf = _np.zeros(len(y), dtype=_np.float64)
            for c in (tl.get('canh') or []):
                name = track_by_amb.get(str(c.get('amb') or ''), 'nhe_nhang')
                m = _load(name)
                if m is None or not len(m):
                    continue
                a = max(0, int(float(c.get('t0') or 0) * sr))
                b = min(len(y), int(float(c.get('t1') or 0) * sr))
                if b <= a:
                    continue
                seg = _np.tile(m, (b - a) // len(m) + 2)[a % len(m):a % len(m) + (b - a)].copy()
                fade = min(int(sr * 0.65), (b - a) // 3)
                if fade > 1:
                    seg[:fade] *= _np.linspace(0.0, 1.0, fade)
                    seg[-fade:] *= _np.linspace(1.0, 0.0, fade)
                bgm_buf[a:b] += seg
                used.append(name)

            # Áp dụng Silent Beat ducking lên nhạc nền ngay lúc ra đòn nặng
            for _ht in impact_times:
                s0 = max(0, int((_ht - 0.05) * sr))
                s1 = min(len(bgm_buf), int((_ht + 0.14) * sr))
                if s1 > s0 + 16:
                    wlen = s1 - s0
                    dip = 1.0 - 0.82 * _np.sin(_np.pi * _np.linspace(0.0, 1.0, wlen))
                    bgm_buf[s0:s1] *= dip

            # Sub-bass cut transition whoosh ấm gọn ở điểm cắt cut-in / chuyển cảnh
            rng_c = _np.random.default_rng(42)
            def _add_cut_thump(t_sec, gain=0.14):
                dur_w = 0.22
                n_w = max(8, int(sr * dur_w))
                tt = _np.linspace(0.0, dur_w, n_w, dtype=_np.float64)
                freq = 58.0 * _np.exp(-tt * 7.5) + 28.0
                thump = _np.sin(2.0 * _np.pi * _np.cumsum(freq) / sr) * _np.exp(-tt * 11.0)
                air = rng_c.standard_normal(n_w)
                ker = _np.ones(24, dtype=_np.float64) / 24.0
                whoosh = _np.convolve(air, ker, mode='same') * _np.sin(_np.pi * tt / dur_w) ** 2 * 0.45
                sig = (thump + whoosh) * gain
                i0 = max(0, int(t_sec * sr))
                i1 = min(len(y), i0 + n_w)
                if i1 > i0:
                    y[i0:i1] += sig[:i1 - i0]

            for c in (tl.get('canh') or []):
                ct0 = float(c.get('t0') or 0.0)
                if ct0 > 0.25:
                    _add_cut_thump(ct0, gain=0.11)
            for _sh in (tl.get('shots') or []):
                if str(_sh.get('co') or '') == 'tia':
                    _add_cut_thump(float(_sh.get('t0') or 0.0), gain=0.16)

            y += bgm_buf
            peak = float(_np.max(_np.abs(y)) + 1e-9)
            if peak > 0.92:
                y = y / peak * 0.92
            _wf.write(p, rate, (y * 32767).astype(_np.int16))
            log('  [vina-tts V6] nhac theo canh + Silent Beat:', used, 'impacts=', len(impact_times))
        except Exception as e:
            log('  [vina-tts V5] scene music fallback:', e)
        return p, env
    g['tron_tieng'] = _wrapped
    g['_VSUB_SCENE_MUSIC_INSTALLED'] = 1

def _vsub_doc_giong_vinatts(loi, work, rx, mp):
    """Pro V4: 25 giọng gốc Bắc-Trung-Nam + Auto Neural Voice Blending (không giới hạn NV) + 4 luồng + --mood thật + Combat SFX."""
    import shutil, subprocess
    from concurrent.futures import ThreadPoolExecutor
    _vsub_install_scene_music()
    vina_bin = shutil.which("vina-tts") or os.path.expanduser("~/.local/bin/vina-tts")
    if not vina_bin or not os.path.isfile(vina_bin):
        return None
    n_total = len(loi)
    ra = [None] * n_total
    kt = [None] * n_total
    narrator_voice, cast_map = _vsub_resolve_cast(loi, vina_bin=vina_bin)
    log(f"  [vina-tts V4] Phân vai 25+Blend giọng: Kể={narrator_voice} | Nhân vật={cast_map}")

    def _one(i):
        l = loi[i]
        raw_line = str(l.get("loi") or "")
        spoken, clean, mood, skill_key = _vsub_prep_text_and_mood(raw_line, rx, mp)
        if clean:
            l["loi"] = clean
        else:
            l["loi"] = ""
        is_ke = bool(l.get("ke")) or str(l.get("ai") or "ke").lower() == "ke"
        sp = str(l.get("ai") or "").strip()
        gb = narrator_voice if is_ke else cast_map.get(sp, _vsub_match_builtin(l.get("giong") or '') or narrator_voice)
        p = os.path.join(work, f"gv{i:03d}.wav")

        # Nhịp thuần hành động không thoại (chỉ có 3D đánh nhau + VFX + Combat SFX!)
        if not spoken:
            phys_kind = _vsub_phys_sfx_kind(clean or raw_line)
            if phys_kind and not skill_key:
                sfx = _vsub_synth_phys_sfx(phys_kind, SR) * 0.9
                log(f"  [vina-tts V5] nhip hanh dong {i + 1}/{n_total} [SFX:{phys_kind}]")
                return i, sfx, {"cau": "", "nghe": "", "diem": 1.0, "mat_tieng": False, "chua_kiem": False, "engine": "vina-tts-phys-sfx"}
            if skill_key:
                sfx = _vsub_synth_combat_sfx(skill_key, SR, dur=2.05) * 0.88
                log(f"  [vina-tts V4] nhịp hành động {i + 1}/{n_total} [SKILL:{skill_key}] (2.05s SFX)")
                return i, sfx, {"cau": "", "nghe": "", "diem": 1.0, "mat_tieng": False, "chua_kiem": False, "engine": "vina-tts-sfx"}
            return i, np.zeros(int(SR * 0.45), dtype=np.float32), {"cau": clean, "nghe": "", "diem": 1.0, "mat_tieng": False, "chua_kiem": False, "engine": "vina-tts"}

        cmd = [vina_bin, "speak", spoken, "-v", gb, "-o", p]
        if mood:
            ascii_mood = _VSUB_MOOD_TO_ASCII.get(mood, mood)
            cmd += ["--mood", ascii_mood]
        # Tăng nhịp chiến đấu sắc bén hơn khi giận/tung chiêu; trầm uy nghi cho phản diện
        if mood == "giận" or skill_key:
            cmd += ["-s", "1.08"]
        elif gb in ("Thanh Bình", "Thiền Tâm Đức", "Đức Trí", "Thái Sơn") and not is_ke:
            cmd += ["-s", "0.97"]
        try:
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=90)
            if not co_tieng(p):
                raise RuntimeError("vina-tts trả âm lượng rỗng")
            w = doc_wav(p)
            # Trộn Combat SFX trực tiếp vào câu có [SKILL: ...] để tiếng chiêu nổ khớp tuyệt đối với khung hình!
            if skill_key:
                lead = int(SR * 0.14)
                sfx = _vsub_synth_combat_sfx(skill_key, SR, dur=min(2.2, max(1.15, len(w) / SR + 0.2))) * 0.42
                total_len = max(len(w) + lead, len(sfx))
                mix = np.zeros(total_len, dtype=np.float32)
                mix[lead:lead + len(w)] += w
                mix[:len(sfx)] += sfx
                w = np.tanh(mix * 1.05).astype(np.float32)
            phys_kind = _vsub_phys_sfx_kind(clean)
            if phys_kind:
                sfx = _vsub_synth_phys_sfx(phys_kind, SR) * 0.42
                lead = int(SR * 0.04)
                total_len = max(len(w), lead + len(sfx))
                mix = np.zeros(total_len, dtype=np.float32)
                mix[:len(w)] += w
                mix[lead:lead + len(sfx)] += sfx
                w = np.tanh(mix * 1.03).astype(np.float32)
            log(f"  [vina-tts V5] {i + 1}/{n_total} [{sp or 'KỂ'}→{gb}]{(' ['+mood+']') if mood else ''}{(' [SFX:'+skill_key+']') if skill_key else ''}: {spoken[:46]}")
            return i, w, {"cau": clean, "nghe": spoken, "diem": 1.0, "mat_tieng": False, "chua_kiem": False, "engine": "vina-tts-v4"}
        except Exception as e:
            log("  [vina-tts V4] lỗi câu, tạo khoảng lặng an toàn:", i, e)
            n = int(SR * max(0.8, len(spoken.split()) / 4.2))
            return i, np.zeros(n, dtype=np.float32), {"cau": clean, "nghe": "", "diem": 0, "mat_tieng": True, "chua_kiem": False, "engine": "vina-tts-v4"}

    workers = max(1, min(4, int(os.environ.get("VINATTS_WORKERS", "4"))))
    with ThreadPoolExecutor(max_workers=workers) as ex:
        for idx, wav_arr, info in ex.map(_one, range(n_total)):
            ra[idx] = wav_arr
            kt[idx] = info
    return ra, kt
def doc_giong(loi, work):
    """Đọc mỗi câu vài lượt, cho Whisper nghe lại, giữ lượt rõ chữ nhất."""
    rx, mp = phat_am(); ra = []
    if not os.environ.get('FAKE_TTS') and os.environ.get('USE_VINATTS', '1').strip().lower() not in ('0', 'false', 'off'):
        _vt_res = _vsub_doc_giong_vinatts(loi, work, rx, mp)
        if _vt_res is not None:
            return _vt_res
    if os.environ.get('FAKE_TTS'):
        for l in loi:
            n = int(SR * max(.8, len(l['loi'].split()) / 4.4)); t = np.arange(n) / SR
            ra.append((np.sin(2 * np.pi * 170 * t) * .12 * np.abs(np.sin(t * 13))).astype(np.float32))
        return ra, []
    from vieneu import Vieneu
    try: tts = Vieneu(precision='fp32')
    except TypeError: tts = Vieneu()
    ds = [str(x[1] if isinstance(x, (list, tuple)) else x) for x in tts.list_preset_voices()]
    LUOT = int(os.environ.get('SO_LUOT', '3')); tep = []; giong_cua = []; cam = []
    for i, l in enumerate(loi):
        chu = sach(l['loi'], rx, mp); gb = giong_bac(l['giong']); g = gb if gb in ds else next((d for d in ds if gb.lower() in d.lower()), next((d for d in ds if 'Thiện Minh' in d), ds[0])); f = []
        for k in range(LUOT):
            p = os.path.join(work, f'g{i:03d}_{k}.wav')
            try:
                tts.save(tts.infer(chu, voice=g), p)
                if co_tieng(p): f.append(p)
                else: log('  câu không ra tiếng, đọc lại', i, k)
            except Exception as e: log('  lỗi giọng', i, k, e)
        if not f:                                                       # một câu hỏng không được làm hỏng cả phim
            p = os.path.join(work, f'g{i:03d}_im.wav'); n = int(SR * max(1, len(chu.split()) / 4)); wavfile.write(p, SR, np.zeros(n, np.int16)); cam.append(l['loi']); log('  BỎ QUA câu không đọc được:', l['loi'][:60]); f = [p]
        giong_cua.append(g); tep.append((chu, f)); log(f'  giọng {i + 1}/{len(loi)} {g}: {chu[:50]}')
    kt = []; m = None
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel(os.environ.get('WHISPER', 'small'), device='cpu', compute_type='int8')
    except Exception as e: log('Không có Whisper, lấy lượt đầu.', e)
    for i, (chu, f) in enumerate(tep):
        tot, best = -1, f[0]; nghe = ''
        if m:
            q = 0
            while q < len(f):
                p = f[q]; q += 1
                try:
                    a = resample_poly(doc_wav(p), 160, 441).astype(np.float32)      # 44,1 kHz -> 16 kHz
                    s, _ = m.transcribe(np.concatenate([np.zeros(4800, np.float32), a, np.zeros(4800, np.float32)]), language='vi', beam_size=3); n = ' '.join(q.text for q in s).strip()
                except Exception as e: log('Whisper lỗi, bỏ qua kiểm tra:', e); m = None; break
                d = difflib.SequenceMatcher(None, so_chu(tron(chu)), so_chu(tron(n))).ratio()
                if d > tot: tot, best, nghe = d, p, n
                if d > .985: break
                if q == len(f) and tot < .92 and len(f) < LUOT + 3:          # chưa rõ chữ: đọc thêm lượt
                    p2 = os.path.join(work, f'g{i:03d}_{len(f)}.wav')
                    try:
                        tts.save(tts.infer(chu, voice=giong_cua[i]), p2)
                        if co_tieng(p2): f.append(p2)
                        else: break
                    except Exception: break
        if m: log(f'  nghe lại {i + 1}: {tot:.2f} | {nghe}')
        kt.append({'cau': loi[i]['loi'], 'nghe': nghe, 'diem': 0 if loi[i]['loi'] in cam else round(tot, 2) if tot >= 0 else 1, 'mat_tieng': loi[i]['loi'] in cam, 'chua_kiem': tot < 0 and loi[i]['loi'] not in cam}); ra.append(doc_wav(best))
    return ra, kt

def co_tieng(p):
    r, x = wavfile.read(p); return len(x) > r * .15 and float(np.abs(x.astype(np.float64)).max()) > (90 if x.dtype == np.int16 else .003)

def nhip_cau(x):
    """Các đoạn có tiếng trong câu [[đầu, cuối], …] (giây), để phụ đề từng chữ chạy đúng lúc giọng nói và ngừng khi giọng ngừng."""
    h = SR // 50; k = len(x) // h
    if k < 5: return []
    e = np.sqrt((x[:k * h].reshape(k, h) ** 2).mean(1)); e = np.convolve(e, np.ones(3) / 3, 'same')
    if e.max() < 1e-3: return []
    q = np.nonzero(e > max(.012, .09 * e.max()))[0]; ra = []
    for i in q:
        if ra and (i - ra[-1][1]) * .02 < .14: ra[-1][1] = int(i)
        else: ra.append([int(i), int(i)])
    return [[round(a * .02, 2), round((b + 1) * .02, 2)] for a, b in ra if b - a >= 2]

def doc_wav(p):
    r, x = wavfile.read(p); x = x.astype(np.float32) / (32768 if x.dtype == np.int16 else 2147483648 if x.dtype == np.int32 else 1)
    if x.ndim > 1: x = x.mean(1)
    if r != SR:
        from math import gcd
        k = gcd(r, SR); x = resample_poly(x, SR // k, r // k)
    if len(x) < 2000 or np.abs(x).max() < 1e-4: return np.zeros(max(len(x), SR), np.float32)
    e = np.convolve(np.abs(x), np.ones(441) / 441, 'same'); w = np.nonzero(e > max(.003, .02 * e.max()))[0]
    x = x[max(0, w[0] - 1500): w[-1] + 3000].copy(); n = min(400, len(x) // 4); x[:n] *= np.linspace(0, 1, n); n = min(1500, len(x) // 3); x[-n:] *= np.linspace(1, 0, n)
    b, a = butter(2, 80 / (SR / 2), 'high'); x = lfilter(b, a, x); act = np.abs(x) > .03 * np.abs(x).max(); x = x / (np.sqrt((x[act] ** 2).mean()) + 1e-9) * .17
    return (np.tanh(x * 1.4) / 1.4).astype(np.float32)

# ---------------- tiếng động ----------------
rg = np.random.default_rng(7)
def loc(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def on(d, lo, hi): x = loc(rg.normal(size=int(d * SR)), lo, hi); return x / (np.abs(x).max() + 1e-9)
def hinh(x, p=1): return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** p
def t_(d): return np.arange(int(d * SR)) / SR
def not_(f, d, tau=4): t = t_(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-6 * t)) * np.exp(-tau * t) * np.minimum(1, t / .004)
def ghep(*q):
    n = max(int(a * SR) + len(x) for a, x, v in q); y = np.zeros(n)
    for a, x, v in q: i = int(a * SR); y[i:i + len(x)] += x * v
    return y
def tieng(ten):
    t = t_(.35)
    return {
        'vut': lambda: hinh(on(.5, 400, 4500), 2) * .35, 'vut_nhe': lambda: hinh(on(.35, 600, 3500), 2) * .16, 'bup': lambda: np.sin(2 * np.pi * (420 * t_(.12) + 2600 * t_(.12) ** 2)) * np.exp(-32 * t_(.12)) * .22,
        'vo': lambda: ghep((0, hinh(on(.09, 1500, 9000), .4), .5), (0, np.sin(2 * np.pi * 120 * t) * np.exp(-26 * t), .4), *[(.02 + .045 * k, np.sin(2 * np.pi * (2300 + (k * 937) % 2900) * t_(.3)) * np.exp(-(17 + k) * t_(.3)), .13 - .009 * k) for k in range(9)]),
        'chuongxe': lambda: ghep(*[(k, sum(np.sin(2 * np.pi * f * t_(.7)) * a for f, a in ((2093, .6), (4210, .22))) * np.exp(-6 * t_(.7)), .16) for k in (0, .13, .4, .53)]),
        'buoc': lambda: hinh(on(.07, 120, 800)) * .3, 'chuong': lambda: ghep(*[(k * .42, hinh(np.sign(np.sin(2 * np.pi * 148 * t_(.3))) * .5 + np.sin(2 * np.pi * 296 * t_(.3)) * .4, .4), .13) for k in range(2)]),
        'may_in': lambda: hinh(on(.34, 500, 5000) * (.35 + .65 * (np.sin(2 * np.pi * 38 * t_(.34)) > 0)), .35) * .16, 'but': lambda: hinh(on(.38, 1400, 5200) * (.6 + .4 * np.sin(2 * np.pi * 9 * t_(.38))), .6) * .15,
        'tien': lambda: ghep(*[(k * .13, hinh(on(.1, 2500, 9000)), .16) for k in range(4)]), 'giay': lambda: ghep((0, hinh(on(.22, 1800, 8000)), .16), (.2, hinh(on(.16, 1800, 8000)), .1)),
        'tu': lambda: ghep((0, hinh(np.sin(2 * np.pi * (210 * t_(.6) + 60 * np.sin(5 * t_(.6)))) * .3 + on(.6, 200, 900) * .6), .18), (.55, np.sin(2 * np.pi * 95 * t) * np.exp(-16 * t), .4)),
        'tram': lambda: ghep((0, np.sin(2 * np.pi * (58 * t_(1.6) + 14 * np.exp(-9 * t_(1.6)))) * np.exp(-2.6 * t_(1.6)), .5), (0, hinh(on(1.2, 80, 400), 2), .12)), 'tach': lambda: not_(160, .25, 18) * .5, 'ting': lambda: ghep((0, not_(1046, .9), .24), (.09, not_(1318, .9), .24)),
        'dau': lambda: ghep((0, np.sin(2 * np.pi * (70 * t + 25 * np.exp(-20 * t))) * np.exp(-11 * t), .75), (0, hinh(on(.08, 300, 3000)), .3)), 'boong': lambda: np.sin(2 * np.pi * (300 * t + 500 * t * t)) * np.exp(-9 * t) * .4, 'chot': lambda: ghep((0, hinh(on(.08, 300, 3000)), .25), (0, not_(233, .3, 9), .4), (.17, not_(175, 1.1, 3.2), .5)), 'nuoc': lambda: hinh(on(2.6, 900, 6000), .5) * .13, 'may': lambda: ghep(*[(k * .5, not_(95, .2, 20) + on(.2, 300, 2000) * np.exp(-30 * t_(.2)) * .5, .2) for k in range(5)]), 'vali': lambda: hinh(on(1.1, 150, 1200), .6) * .14,
    }.get(ten, lambda: np.zeros(10))()
def nen_tieng(loai, d):
    """Tiếng nền của từng nơi: chim, dế, mưa, xưởng máy, phố..."""
    n = int(d * SR); t = np.arange(n) / SR; y = on(d, 60, 500) * .05
    if loai == 'que':
        for _ in range(int(d * 1.1)):
            a = int(rg.uniform(0, max(.1, d - .5)) * SR); f = rg.uniform(2300, 3900); k = rg.integers(2, 5)
            for q in range(k): z = t_(.07); s = np.sin(2 * np.pi * (f * z + rg.uniform(2000, 6000) * z * z)) * np.sin(np.pi * z / .07); i = a + int(q * .11 * SR); e = min(n, i + len(s)); y[i:e] += s[:max(0, e - i)] * .035
        y += on(d, 1500, 6000) * .008
    elif loai == 'dem': y += np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 15 * t) > 0) * (np.sin(2 * np.pi * .7 * t) > -.3) * .011 + np.sin(2 * np.pi * 3700 * t) * (np.sin(2 * np.pi * 11 * t + 1) > 0) * (np.sin(2 * np.pi * .45 * t + 2) > 0) * .008
    elif loai == 'mua': y += on(d, 900, 9000) * .13 + on(d, 200, 900) * .06
    elif loai == 'xuong': y += np.sin(2 * np.pi * 100 * t) * .022 + on(d, 80, 300) * .06 + np.where((t % 1.4) < .12, on(d, 400, 2500) * .07, 0)
    elif loai == 'pho': y += on(d, 80, 700) * (.07 + .04 * np.sin(2 * np.pi * .13 * t)) + on(d, 400, 2200) * .02
    elif loai == 'san_bay':
        y += on(d, 150, 1400) * .05
        for q, f in enumerate([784, 659, 523]):
            s = not_(f, 1.4, 2.4) * .045; i = int((.35 + q * .38) * SR); e = min(n, i + len(s))
            if i < n: y[i:e] += s[:e - i]
    elif loai == 'may_bay': y += on(d, 70, 420) * .16 + on(d, 600, 2500) * .02
    elif loai == 'bep': y += on(d, 1500, 7000) * .035 + on(d, 100, 600) * .04
    k = min(int(.3 * SR), n // 3); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k); return y

def tron_tieng(tl, giong, nhac, vol, work):
    N = int(tl['T'] * SR); vo = np.zeros(N + SR * 8); fx = np.zeros(N + SR * 8); am = np.zeros(N + SR * 8)
    for q, x in zip(tl['noi'], giong):
        i = int(q['t'] * SR); vo[i:i + len(x)] += x
    for a in tl['am']:
        x = tieng(a['ten']); i = max(0, int(a['t'] * SR)); m = min(len(x), len(fx) - i); fx[i:i + m] += x[:m] * a['to']
    for c in tl['canh']:
        a, b = c['t0'], min(c['t1'], tl['T']); x = nen_tieng(c['amb'], b - a + .25); i = int(a * SR); am[i:i + len(x)] += x[:len(am) - i]
    v = np.convolve((np.abs(vo) > .01)[::441].astype(float), np.ones(45) / 45, 'same'); T = np.arange(len(vo)) / SR; noi = np.clip(np.interp(T, np.arange(len(v)) * .01, v) * 1.6, 0, 1)
    mu = np.zeros_like(vo); f = next((os.path.join(GOC, 'engine', 'assets', 'nhac', nhac + e) for e in ('.m4a', '.mp3', '.wav') if os.path.exists(os.path.join(GOC, 'engine', 'assets', 'nhac', nhac + e))), None)
    if f and nhac != 'tat':
        raw = subprocess.run([FF, '-v', 'error', '-i', f, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout; m = np.frombuffer(raw, np.int16).astype(np.float64) / 32768
        m = m / (np.sqrt((m ** 2).mean()) + 1e-9) * .17 * 10 ** ((-13.5 + (vol - 50) * .24) / 20); mu = np.tile(m, len(mu) // len(m) + 1)[:len(mu)] * (1 - .5 * noi)
        k = SR; mu[:k] *= np.linspace(0, 1, k)
    for s in tl['shots']:                                        # màn chữ và chỗ "lặng": nhạc lùi xuống
        if s['co'] == 'chu': mu *= 1 - .75 * np.clip((T - s['t0'] + .2) / .4, 0, 1) * np.clip((s['t1'] - T) / .6, 0, 1)
    y = (vo * 1.5 + fx * .85 * (1 - .25 * noi) + am * (1 - .35 * noi) + mu)[:N]; k = int(1.1 * SR); y[-k:] *= np.linspace(1, 0, k); y = np.tanh(y); p = os.path.join(work, 'tieng.wav')
    wavfile.write(p, SR, (y / (np.abs(y).max() + 1e-9) * .9 * 32767).astype(np.int16)); h = SR // 60; e = np.sqrt(np.add.reduceat(vo[:N] ** 2, np.arange(0, N, h)) / h)
    return p, [round(float(z), 2) for z in np.clip(e / .22, 0, 1.1)]

# ---------------- dựng hình ----------------
def mo_trang(p):
    args = ['--allow-file-access-from-files', '--force-color-profile=srgb']
    try: b = p.chromium.launch(args=args)
    except Exception: b = p.chromium.launch(args=args, channel='chrome')
    pg = b.new_page(); loi = []; pg.on('pageerror', lambda e: loi.append(str(e))); pg.goto('file://' + os.path.join(HERE, 'dung.html'))
    pg.evaluate("Promise.all([500,600,700,800].map(w=>Promise.all([document.fonts.load(w+' 40px \"KC Chu\"','Ắ'),document.fonts.load(w+' 40px \"KC Than\"','Ắ')])).concat([document.fonts.load('40px \"KC Tay\"','Ắ')]))"); return b, pg, loi

def dung(job, out):
    from playwright.sync_api import sync_playwright
    t0 = time.time(); os.makedirs(out, exist_ok=True); work = os.path.join(out, '_tam'); os.makedirs(work, exist_ok=True)
    with sync_playwright() as p:
        b, pg, loi_js = mo_trang(p)
        try: pg.evaluate('d=>KC.themNen(d)', json.load(open(os.path.join(HERE, 'nen', '_them.json'), encoding='utf-8')))   # nơi anh tự thêm trên trang web
        except FileNotFoundError: pass
        pg.evaluate('o=>KC.dat(o)', {k: job[k] for k in ('kenh', 'ghichu', 'che', 'nhan') if job.get(k) is not None})
        kb = pg.evaluate('s=>{window.kb=KC.parse(s);return {ten:kb.ten,nhac:kb.nhac,bao:kb.bao,loi:KC.loiCua(kb)}}', job['script'])
        if not kb['loi']: raise RuntimeError('Kịch bản chưa có câu nào để đọc. Hãy xem lại kịch bản mẫu.')
        log(f"Phim: {kb['ten']} – {len(kb['loi'])} câu"); giong, kt = doc_giong(kb['loi'], work); log(f'Giọng xong sau {time.time() - t0:.0f}s')
        tl = pg.evaluate("([d,nh])=>{window.tl=KC.build(kb,d,nh);return {T:tl.T,phan:tl.phan||[],noi:tl.noi,am:tl.am,canh:tl.canh.map(c=>({t0:c.t0,t1:c.t1,amb:c.amb})),shots:tl.shots.map(s=>({t0:s.t0,t1:s.t1,co:s.co}))}}", [[round(len(x) / SR, 3) for x in giong], [nhip_cau(x) for x in giong]])
        nhac = job.get('nhac') or kb['nhac']; tieng_f, env = tron_tieng(tl, giong, nhac, float(job.get('nhac_vol', 50)), work)
        pg.evaluate("async e=>{window.ENV=e;window.G=document.getElementById('c').getContext('2d',{alpha:false});await KC.load([tl]);window.KH=(t,n)=>{KC.draw(G,tl,t,x=>ENV[Math.floor(x*60)]||0,n);return document.getElementById('c').toDataURL('image/jpeg',.92)}}", env)
        n = int(tl['T'] * FPS); co_ngang = pg.evaluate("tl.kb.kieu!=='tranh'"); khung = job.get('khung') or 'ca_hai'
        if khung == 'ngang' and co_ngang: ban = [('video.mp4', 1)]                     # YouTube: chỉ dựng khung ngang
        elif khung == 'doc' or not co_ngang: ban = [('video.mp4', 0)]                  # TikTok: chỉ dựng khung dọc
        else: ban = [('video.mp4', 0), ('video_ngang.mp4', 1)]                         # cả hai: chung giọng, chung nhịp
        khung = 'ngang' if ban == [('video.mp4', 1)] else 'doc' if len(ban) == 1 else 'ca_hai'
        for ten_f, ng in ban:
          pg.evaluate("n=>{const c=document.getElementById('c');c.width=n?1920:1080;c.height=n?1080:1920}", ng)
          f = subprocess.Popen([FF, '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', '19', '-preset', 'veryfast', os.path.join(work, ten_f)], stdin=subprocess.PIPE)
          for i in range(0, n, 10):
            for u in pg.evaluate('([a,n,g])=>{const r=[];for(let i=a;i<n;i++)r.push(KH(i/%d,g));return r}' % FPS, [i, min(n, i + 10), ng]): f.stdin.write(base64.b64decode(u.split(',')[1]))
            if i % 600 == 0: log(f'  hình {"ngang" if ng else "dọc"} {i}/{n} ({time.time() - t0:.0f}s)')
          f.stdin.close(); assert f.wait() == 0, 'ffmpeg lỗi'
        bia = pg.evaluate("o=>{const c=document.getElementById('c');c.width=o.ngang?1920:1080;c.height=o.ngang?1080:1920;KC.bia(c.getContext('2d'),tl,o);return c.toDataURL('image/jpeg',.92)}", {**(job.get('bia') or {}), 'ngang': 1 if khung == 'ngang' else 0}); open(os.path.join(out, 'bia.jpg'), 'wb').write(base64.b64decode(bia.split(',')[1])); b.close()
        if loi_js: raise RuntimeError('Lỗi vẽ: ' + loi_js[0])
    aac = os.path.join(work, 'tieng.m4a'); subprocess.run([FF, '-v', 'error', '-y', '-i', tieng_f, '-af', 'loudnorm=I=-15:TP=-1.5', '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', aac], check=True)
    for ten_f, _ in ban: subprocess.run([FF, '-v', 'error', '-y', '-i', os.path.join(work, ten_f), '-i', aac, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', os.path.join(out, ten_f)], check=True)
    ten = re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFD', kb['ten'].lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()).strip('_')[:50] or 'video'
    info = {'ok': True, 'loai': 'ke_chuyen', 'title': kb['ten'], 'seconds': round(tl['T'], 1), 'file': ten + '.mp4', 'file_ngang': ten + '_ngang_16x9.mp4' if len(ban) > 1 else '', 'khung': khung, 'chuong': tl.get('phan') or [], 'che': job.get('che') or 'duhoc', 'script': job['script'], 'canh_bao': kb['bao'], 'doc_chua_ro': [k for k in kt if k['diem'] < .8], 'cau_mat_tieng': [k['cau'] for k in kt if k.get('mat_tieng')], 'chua_kiem_giong': any(k.get('chua_kiem') for k in kt), 'phut_dung': round((time.time() - t0) / 60, 1)}
    json.dump(kt, open(os.path.join(out, 'kiem_tra_giong.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); return info

if __name__ == '__main__':
    job = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    try: info = dung(job, out)
    except Exception as e:
        import traceback; traceback.print_exc(); info = {'ok': False, 'loai': 'ke_chuyen', 'error': ('' if isinstance(e, RuntimeError) else 'Máy dựng gặp lỗi, hãy gửi dòng này cho Claude: ') + str(e)[:400]}
    json.dump(info, open(os.path.join(out, 'info.json'), 'w', encoding='utf-8'), ensure_ascii=False); log(json.dumps({k: v for k, v in info.items() if k != 'script'}, ensure_ascii=False)); sys.exit(0 if info['ok'] else 1)
# VSUB_BRAND_FIX_V2
