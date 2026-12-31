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
for ten, ref, g in (('anh', sys.argv[1], 'Minh Đức'), ('thienminh', None, 'Thiện Minh'), ('phamtuyen', None, 'Phạm Tuyên'), ('xuanvinh', None, 'Xuân Vĩnh')):
    REF[0] = ref; os.makedirs(f'/tmp/gi_{ten}', exist_ok=True); os.makedirs(f'/tmp/ra/{ten}', exist_ok=True)
    x, kt = D.doc_giong([{'loi': q, 'giong': g} for q in loi], f'/tmp/gi_{ten}')
    for i, a in enumerate(x): wavfile.write(f'/tmp/ra/{ten}/{i:02d}.wav', 44100, (np.clip(a, -1, 1) * 32767).astype(np.int16))
    json.dump(kt, open(f'/tmp/ra/{ten}/kt.json', 'w', encoding='utf-8'), ensure_ascii=False)
