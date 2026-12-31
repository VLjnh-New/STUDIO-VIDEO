# Nhạc nền tự soạn: "Công nghệ" - nền trầm, chuỗi nốt điện tử mềm, nhịp tim nhẹ. 92 nhịp/phút, 16 ô nhịp, lặp kín.
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
sr=44100;rg=np.random.default_rng(9);b=60/92;bar=4*b;N=int(16*bar*sr);X=np.zeros((N,2));t_=lambda d:np.arange(int(d*sr))/sr;m=lambda n:440*2**((n-69)/12)
def dat(x,t,g,pan=0):
    i=int(t*sr);k=(i+np.arange(len(x)))%N;np.add.at(X[:,0],k,x*g*np.sqrt((1-pan)/2));np.add.at(X[:,1],k,x*g*np.sqrt((1+pan)/2))
loc=lambda x,f,n=2:sosfilt(butter(n,f,fs=sr,output='sos'),x)
cua=lambda f,t,h:sum(np.sin(2*np.pi*f*k*t)/k for k in range(1,h+1))
# Rê thứ: Dm Bb F C | Dm Bb Gm A
HA=[(38,[62,65,69]),(34,[58,62,65]),(41,[60,65,69]),(36,[60,64,67]),(38,[62,65,69]),(34,[58,62,65]),(43,[58,62,67]),(45,[57,61,64])]
for k in range(16):
    ba,ch=HA[(k//2)%8];t0=k*bar
    if k%2==0:
        d=2*bar*1.12;t=t_(d);e=np.minimum(1,t/1.6)*np.minimum(1,(d-t)/1.4)
        for j,n in enumerate(ch):
            for s,p in((.9975,-.6),(1.0025,.6)): dat(loc(cua(m(n-12)*s,t,7),620)*e,t0,.055,p)
        dat(np.sin(2*np.pi*m(ba-0)*t)*e,t0,.11)
    A=[ch[0],ch[1],ch[2],ch[1]+12,ch[2],ch[0]+12,ch[2],ch[1]]
    muc=.55+.45*np.sin(np.pi*k/15)
    for q in range(16):
        if (q in(7,15)) and k%2: continue
        t=t_(.34);x=loc(cua(m(A[q%8])*1.0,t,5),900+900*muc)*np.exp(-t*11)*np.minimum(1,t/.004);dat(x,t0+q*b/4*1,.075*muc*(1.15 if q%4==0 else .8),(-.45,.45)[q%2]);dat(x,t0+q*b/4+b*.75,.022*muc,(.6,-.6)[q%2])
    for q in(0,2):
        t=t_(.32);dat(np.sin(2*np.pi*(46*t+9*(1-np.exp(-22*t))))*np.exp(-t*11),t0+q*b,.30)
    for q in range(8):
        t=t_(.045);dat(loc(rg.normal(size=len(t)),0) if 0 else sosfilt(butter(2,7000,'high',fs=sr,output='sos'),rg.normal(size=len(t)))*np.exp(-t*95),t0+(q+.5)*b/2,.018*muc,.25)
n=int(2.2*sr);ir=loc((rg.normal(size=(n,2))*np.exp(-np.arange(n)/sr*2.6)[:,None]).T,3800,1).T;o=np.zeros_like(X)
for c in(0,1):
    w=fftconvolve(np.tile(X[:,c],2),ir[:,c])[N:2*N];o[:,c]=X[:,c]+.3*w/np.sqrt((w**2).mean())*np.sqrt((X[:,c]**2).mean())
o=o/np.abs(o).max()*.72
import os;R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','engine','assets','nhac','cong_nghe.m4a')
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','aac','-b:a','160k',R],input=o.astype(np.float32).tobytes(),check=True);print('giây',N/sr)
