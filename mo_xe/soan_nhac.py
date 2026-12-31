# Nhạc nền tự soạn: "Tinh nghịch" - dây gảy ngắt tiếng, bass nhẹ, búng tay. La thứ, 108 nhịp/phút, 16 nhịp, lặp kín.
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
sr=44100;rg=np.random.default_rng(5);b=60/108;bar=4*b;N=int(16*bar*sr)
L=np.zeros(N);R=np.zeros(N)
def day(f,d,sang=.5,tat=.985):
    n=int(d*sr);p=int(round(sr/f));z=rg.uniform(-1,1,p);z=sosfilt(butter(1,900+3800*sang,fs=sr,output='sos'),z);z-=z.mean()
    o=np.zeros(n)
    for i in range(0,n,p):
        k=min(p,n-i);o[i:i+k]=z[:k];z=tat*.5*(z+np.roll(z,1))
    return o*np.minimum(1,np.arange(n)/60)
def dat(x,t,g,pan=0):
    i=int(t*sr)%N;idx=(i+np.arange(len(x)))%N;np.add.at(L,idx,x*g*np.sqrt((1-pan)/2));np.add.at(R,idx,x*g*np.sqrt((1+pan)/2))
m=lambda n:440*2**((n-69)/12)
# hợp âm 16 nhịp: Am Am Dm Am | F G Am E | Am Am Dm Dm | F E Am Am
HA=[(45,[57,60,64]),(45,[57,60,64]),(50,[57,62,65]),(45,[57,60,64]),(41,[57,60,65]),(43,[55,59,62]),(45,[57,60,64]),(40,[56,59,64]),(45,[57,60,64]),(45,[60,64,69]),(50,[57,62,65]),(50,[62,65,69]),(41,[57,60,65]),(40,[56,59,64]),(45,[57,60,64]),(45,[57,60,64])]
CA={0:[(0,69),(.5,72),(1,71),(1.5,69),(2.5,64)],1:[(1,69),(1.5,72),(2,76),(3,72)],2:[(0,74),(.5,77),(1,76),(1.5,74),(2.5,69)],3:[(1,72),(1.5,71),(2,69)],4:[(0,72),(.5,69),(1,65),(2,69),(2.5,72)],5:[(0,74),(.5,71),(1,67),(2.5,71)],6:[(0,72),(1,69),(1.5,71),(2,72)],7:[(0,71),(.5,68),(1,64),(2.5,68)],
 8:[(0,69),(.5,72),(1,71),(1.5,69),(2.5,64)],9:[(1,76),(1.5,79),(2,76),(3,72)],10:[(0,74),(.5,77),(1,76),(1.5,74)],11:[(1,69),(1.5,74),(2,77)],12:[(0,76),(.5,72),(1,69),(2,72)],13:[(0,71),(1,68),(2,64),(2.5,68)],14:[(0,69),(1.5,64),(2,69)],15:[]}
for k,(ba,ch) in enumerate(HA):
    t=k*bar
    for q,n in((0,ba),(1.5,ba+7),(2,ba),(3.5,ba+5)): dat(day(m(n),.5,.12,.972),t+q*b,.55)
    for q in(.5,1.5,2.5,3.5):
        for j,n in enumerate(ch): dat(day(m(n),.16,.3,.93),t+q*b+j*.006,.13,(-.35,0,.35)[j])
    for q,n in CA[k]: dat(day(m(n),.42,.45,.965),t+(q+(.04 if q%1 else 0))*b,.26,.18)
    for q in(1,3):
        n_=int(.07*sr);x=sosfilt(butter(2,[1300,5200],'band',fs=sr,output='sos'),rg.normal(size=n_))*np.exp(-np.arange(n_)/sr*75);dat(x,t+q*b,.11,-.2)
ir=rg.normal(size=(int(.9*sr),2))*np.exp(-np.arange(int(.9*sr))/sr*6.5)[:,None];ir=sosfilt(butter(1,3200,fs=sr,output='sos'),ir,axis=0)
o=[]
for c,x in enumerate((L,R)):
    w=fftconvolve(np.tile(x,2),ir[:,c])[N:2*N];w=w/np.sqrt((w**2).mean())*np.sqrt((x**2).mean());o.append(x+.22*w)
y=np.stack(o,1);y=sosfilt(butter(1,6500,fs=sr,output='sos'),np.tile(y,(2,1)),axis=0)[N:];y=y/np.abs(y).max()*.7
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-c:a','aac','-b:a','144k','engine/assets/nhac/tinh_nghich.m4a'],input=y.astype(np.float32).tobytes(),check=True);print(N/sr)
