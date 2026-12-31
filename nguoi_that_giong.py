import sys, json, os, tarfile
sys.path.insert(0, 'ke_chuyen'); import numpy as np; from scipy.io import wavfile; import vieneu
goc = vieneu.Vieneu; REF = sys.argv[1]
class Nhai:
    def __new__(cls, *a, **k):
        t = goc(*a, **k); cu = t.infer
        def infer(chu, voice=None, **k2): return cu(chu, ref_audio=REF, **k2)
        t.infer = infer; return t
vieneu.Vieneu = Nhai
import dung_phim as D
loi = json.load(open(sys.argv[2], encoding='utf-8')); os.makedirs('/tmp/gi', exist_ok=True); os.makedirs('/tmp/ra', exist_ok=True)
g, kt = D.doc_giong([{'loi': x, 'giong': 'Minh Đức'} for x in loi], '/tmp/gi')
for i, x in enumerate(g): wavfile.write(f'/tmp/ra/{i:02d}.wav', 44100, (np.clip(x, -1, 1) * 32767).astype(np.int16))
json.dump(kt, open('/tmp/ra/kt.json', 'w', encoding='utf-8'), ensure_ascii=False)
