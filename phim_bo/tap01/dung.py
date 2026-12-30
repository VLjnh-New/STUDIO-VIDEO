"""python phim_bo/tap01/dung.py xem <ảnh ra>   |  python phim_bo/tap01/dung.py <video ra>"""
import base64,io,json,os,subprocess,sys,time
import numpy as np
O=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(O,'..','..','ke_chuyen'))
from playwright.sync_api import sync_playwright
LOI=json.load(open(f'{O}/loi.json',encoding='utf-8'))['loi'];TX=[l['loi'] for l in LOI];TAM='/tmp/tap01';os.makedirs(TAM,exist_ok=True)
def mo(p):
    b=p.chromium.launch(args=['--allow-file-access-from-files','--force-color-profile=srgb']);g=b.new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)));g.goto(f'file://{O}/phim.html');g.evaluate('san()');return b,g,e
def giong():
    import dung_phim as D
    from importlib import import_module
    G=[]
    for i,l in enumerate(LOI):
        x=D.doc_wav(f'{O}/giong/{i:02d}.wav');a=np.where(np.abs(x)>.012)[0];x=x[max(0,a[0]-900):a[-1]+2600]
        k=1.12 if l['giong']=='Hải Đăng' else 1.06
        G.append(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(D.SR),'-ac','1','-i','-','-af',f'atempo={k}','-f','f32le','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stdout,np.float32).copy())
    return D,G
AM={0:[(.55,'bup',1.2),(-.75,'chot',.7)],1:[(0,'dau',1.6),(0,'tram',1)],2:[(0,'vut_nhe',.8)],3:[(.1,'ting',1)],4:[(1.1,'bup',1),(1.25,'ting',.7)],5:[(1.1,'dau',1)],6:[(0,'vut_nhe',.8),(.6,'bup',1)],7:[(0,'chuong',1.1),(.05,'vut',.6)],8:[(0,'boong',.8)],10:[(.0,'vut',1)]+[(.17*k,'buoc',1.1) for k in range(9)],11:[(0,'vo',.5)],12:[(.4,'bup',1),(.95,'bup',1.1),(1.5,'bup',1.3)],13:[(0,'tach',1.4),(.16,'tach',1.4),(1.5,'giay',1.1)],14:[(0,'may_in',1.2),(1.35,'dau',.8)],15:[(.3,'dau',1.6),(.3,'tram',1.1)]+[(1.6+.11*k,'tach',.5) for k in range(9)],16:[(.5,'chot',1)],17:[(0,'chuongxe',.6)],18:[(0,'bup',1),(.9,'bup',1)],19:[(0,'chuong',1.1)],21:[(0,'vo',.5),(.2,'tien',1)],22:[(0,'vut_nhe',.8)],23:[(0,'ting',.7)],24:[(0,'giay',1.2),(.3,'dau',.9)],25:[(.1,'vut_nhe',.7),(.5,'vut_nhe',.7),(1.7,'chot',.9)],26:[(0,'buoc',1)],27:[(0,'giay',1)],28:[(1.7,'ting',1.4),(1.75,'tien',1.4)],29:[(0,'vo',.35),(1.3,'bup',1)],30:[(0,'chuong',1.1)],32:[(.6,'tach',1.6),(1.7,'tach',1.6),(1.72,'tram',.8)],33:[(.1,'ting',1)]}
def tieng():
    D,G=giong();dai=[round(len(x)/D.SR,3) for x in G]
    with sync_playwright() as p:
        b,g,e=mo(p);tl=g.evaluate('([a,b])=>dat(a,b,[])',[TX,dai]);b.close()
    am=[dict(t=(tl['L'][i]['t0']+a) if a>=0 else tl['L'][i]['t1']+a,ten=n,to=v) for i,q in AM.items() for a,n,v in q]
    NEN=[(2,6,'dem'),(10,12,'que'),(17,18,'pho')];canh=[dict(t0=tl['L'][a]['t0'],t1=tl['L'][b]['t1'],amb=n) for a,b,n in NEN]
    w,env=D.tron_tieng(dict(T=tl['T'],noi=[dict(t=l['noi']) for l in tl['L']],shots=[],am=am,canh=canh),G,'tuoi_sang',52,TAM);json.dump({'dai':dai,'env':env,'T':tl['T']},open(f'{TAM}/d.json','w'));return w,tl['T']
def anh(g,t,q=.92):return base64.b64decode(g.evaluate(f"(ve({t}),document.getElementById('c').toDataURL('image/jpeg',{q}))").split(',')[1])
def phan(a,z,ra):
    d=json.load(open(f'{TAM}/d.json'));f=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','20','-preset','veryfast',ra+'.t.mp4'],stdin=subprocess.PIPE)
    with sync_playwright() as p:
        b,g,e=mo(p);g.evaluate('([a,b,c])=>dat(a,b,c)',[TX,d['dai'],d['env']])
        for i in range(a,z):f.stdin.write(anh(g,i/30))
        assert not e,e
    f.stdin.close();assert f.wait()==0;os.rename(ra+'.t.mp4',ra)
if __name__=='__main__':
    A=sys.argv[1:]
    if A[0]=='xem':
        from PIL import Image
        with sync_playwright() as p:
            b,g,e=mo(p);tl=g.evaluate('([a,b])=>dat(a,b,Array(9000).fill(.5))',[TX,[max(1.1,len(s.split())/4.7) for s in TX]]);print('T',tl['T']);I=[]
            for i,l in enumerate(tl['L']):
                try:t0=time.time();I.append(Image.open(io.BytesIO(anh(g,l['t0']+(l['t1']-l['t0'])*.82))).resize((270,480)))
                except Exception as x:print(i,str(x)[:200]);I.append(Image.new('RGB',(270,480)))
            S=Image.new('RGB',(270*9,480*4));[S.paste(m,(270*(i%9),480*(i//9))) for i,m in enumerate(I)];S.save(A[1],quality=88);print(e)
    elif A[0]=='--phan':phan(int(A[1]),int(A[2]),A[3])
    else:
        w,T=tieng();n=int(T*30);k=4;m=[n*i//k for i in range(k+1)];R=[f'{TAM}/p{i}.mp4' for i in range(k)];P=[subprocess.Popen([sys.executable,__file__,'--phan',str(m[i]),str(m[i+1]),R[i]]) for i in range(k)];assert all(q.wait()==0 for q in P)
        open(f'{TAM}/l.txt','w').write(''.join(f"file '{r}'\n" for r in R));subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{TAM}/l.txt','-i',w,'-map','0:v','-map','1:a','-c:v','copy','-af','loudnorm=I=-15:TP=-1.5','-ar','44100','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',A[0]],check=True);print('xong',T)
