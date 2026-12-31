"""Tạo du_lieu.js: bộ dò khuôn mặt (OpenCV LBP, giấy phép BSD) và đường biên bản đồ (Natural Earth, phạm vi công cộng).
Chạy lại chỉ khi muốn đổi dữ liệu: python3 tao_du_lieu.py <lbpcascade_frontalface_improved.xml> <ne_50m_admin_0_countries.geojson>"""
import sys, json, xml.etree.ElementTree as ET
r = ET.parse(sys.argv[1]).getroot()[0]
feats = [[int(x) for x in f.find('rect').text.split()] for f in r.find('features')]
st = []
for s in r.find('stages'):
    ws = []
    for w in s.find('weakClassifiers'):
        n = w.find('internalNodes').text.split(); l = w.find('leafValues').text.split()
        ws.append([int(n[2])] + [int(x) for x in n[3:11]] + [round(float(x), 5) for x in l])
    st.append([round(float(s.find('stageThreshold').text) - 1e-3, 5), ws])
mat = {'w': int(r.find('width').text), 'h': int(r.find('height').text), 'f': feats, 's': st}
def dt(p): return abs(sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(p, p[1:]+p[:1])))/2
g = {}
for f in json.load(open(sys.argv[2]))['features']:
    a = f['properties']['ADM0_A3']
    if a not in ('TWN', 'KOR'): continue
    c = f['geometry']['coordinates']; c = c if f['geometry']['type'] == 'MultiPolygon' else [c]
    ps = sorted((p[0] for p in c), key=dt, reverse=True)
    g['TW' if a == 'TWN' else 'KR'] = [[[round(x, 3), round(y, 3)] for x, y in p] for p in ps if dt(p) > .01]
import re
gp = re.search(r'<!--(.*?)-->', open(sys.argv[1]).read(), re.S).group(1).replace('*/', '')
open('du_lieu.js', 'w').write('/* MAT_LBP lấy từ OpenCV:' + gp + '*/\n/* BIEN: Natural Earth, phạm vi công cộng */\nconst MAT_LBP=' + json.dumps(mat, separators=(',', ':')) + '\nconst BIEN=' + json.dumps(g, separators=(',', ':')) + '\n')
print({k: [len(p) for p in v] for k, v in g.items()}, mat['w'], len(feats), len(st))
