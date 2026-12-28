import os,time
import lam_phim as L
from playwright.sync_api import sync_playwright
s=open(L.O+'/mau/truyen_thuong.txt').read()
with sync_playwright() as p:
    b,pg,loi=L.mo(p); pg.on('console',lambda m:print('KQ CONSOLE',m.text[:200],flush=True)); pg.evaluate(L.DOC,[s,{'kieu':'ke'}]); pg.evaluate("()=>{dungKB(kb,kb.loi.map(l=>l.loi.split(' ').length/4.4));ENV_=[.4]}")
    print('KQ',os.environ['BO_VE'],b.version,pg.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl2');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"),flush=True); t0=time.time()
    try:
        for i in range(96):
            pg.evaluate("t=>{veKB(t).toDataURL('image/jpeg',.9);const e=KN.N.g.getError();if(e)console.log('GL loi '+e)}",i/24*8)
            if i%12==0: print('KQ',i,round(time.time()-t0,1),flush=True)
        print('KQ XONG',round((time.time()-t0)/96,2),loi,flush=True)
    except Exception as e: print('KQ HONG o khung',i,round(time.time()-t0),str(e)[:200],flush=True)
