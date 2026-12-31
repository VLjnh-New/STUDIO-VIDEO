"""Ghép khung.html + du_lieu.js + may.js + loi.js + giao_dien.js thành web/src/dung_video.html (một tệp duy nhất cho Cloudflare)."""
import os
d = os.path.dirname(os.path.abspath(__file__)); doc = lambda t: open(os.path.join(d, t), encoding='utf-8').read()
ma = '\n'.join(doc(t) for t in ('du_lieu.js', 'may.js', 'loi.js', 'giao_dien.js')).replace('</script', '<\\/script')
h = doc('khung.html').replace('<!--MA-->', '<script>\n' + ma + '\n</script>')
open(os.path.join(d, '..', 'web', 'src', 'dung_video.html'), 'w', encoding='utf-8').write(h); print(len(h))
