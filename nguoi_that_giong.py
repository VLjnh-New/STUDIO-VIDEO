import sys, json, os, inspect
sys.path.insert(0, 'ke_chuyen'); import numpy as np; from scipy.io import wavfile; import vieneu
goc = vieneu.Vieneu; REF = [None]; T = []
class Nhai:
    def __new__(cls, *a, **k):
        if T: return T[0]
        t = goc(*a, **k); cu = t.infer; print('INFER', inspect.signature(cu))
        for x in t.list_preset_voices(): print('GIONG', x)
        def infer(chu, voice=None, **k2): return cu(chu, ref_audio=REF[0], **k2) if REF[0] else cu(chu, voice=voice, **k2)
        t.infer = infer; T.append(t); return t
vieneu.Vieneu = Nhai
import dung_phim as D
loi = json.load(open(sys.argv[2], encoding='utf-8'))
import re, glob, traceback
goc_dir = os.path.dirname(vieneu.__file__)
for p in glob.glob(goc_dir + '/**/*.py', recursive=True):
    for n, l in enumerate(open(p, encoding='utf-8', errors='ignore')):
        if re.search(r'style', l) and len(l) < 260: print('STYLE', os.path.basename(p), n, l.rstrip())
D_ = D.doc_giong([{'loi': loi[3], 'giong': 'Minh Đức'}], '/tmp/gi0') if os.makedirs('/tmp/gi0', exist_ok=True) is None else 0
STY = [None]; t = T[0]; cu2 = t.infer
def inf(chu, voice=None, **k):
    if STY[0] is not None: k['style'] = STY[0]
    return cu2(chu, voice=voice, **k)
t.infer = inf
for ten, ref, g, st in (('minhduc', None, 'Minh Đức', None), ('anh_tin', sys.argv[1], 'Minh Đức', 'tin_tuc'), ('anh_news', sys.argv[1], 'Minh Đức', 'news')):
    REF[0] = ref; STY[0] = st; os.makedirs(f'/tmp/gi_{ten}', exist_ok=True); os.makedirs(f'/tmp/ra/{ten}', exist_ok=True)
    try:
        if st: t.infer(loi[3], voice='Minh Đức')
        x, kt = D.doc_giong([{'loi': q, 'giong': g} for q in loi], f'/tmp/gi_{ten}')
        for i, a in enumerate(x): wavfile.write(f'/tmp/ra/{ten}/{i:02d}.wav', 44100, (np.clip(a, -1, 1) * 32767).astype(np.int16))
        json.dump(kt, open(f'/tmp/ra/{ten}/kt.json', 'w', encoding='utf-8'), ensure_ascii=False)
    except Exception as e: print('KHONG', ten, repr(e)[:600])
