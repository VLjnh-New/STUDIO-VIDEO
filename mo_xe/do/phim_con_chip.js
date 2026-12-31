// PHIM: vì sao làm một con chip lại phải bắn laser vào giọt thiếc
KHO.phim_con_chip={ten:'phim con chip',goi:['phim chip'],phim:1,bia:'lua',bung:[],
 bo:[['thiec','Giọt thiếc'],['tha','Thả thiếc'],['bet','Laser đập bẹt'],['lua','Quả cầu lửa'],['dt','Điện thoại'],['rung','Rừng công tắc'],['ct','Công tắc'],['co','Chip cổ'],['nho','Thu nhỏ'],['in_','In mạch'],['song','Bước sóng'],['choi','Chổi sơn'],['tia','Tia cực tím'],['toc','Sợi tóc'],['guong','In bằng tia cực tím'],['ve','Về điện thoại'],['luot','Lướt video']].map(([id,ten])=>({id,ten,goi:[]})),
 dung(){const K={},THEP=M(0xb7c0c4,1,.34),TOI=M(0x1a2126,.4,.4),VANG=M(0xe0b050,1,.26),tr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 // buồng bắn thiếc
 K.giot=mesh(cau_(.16,40),M(0xdfe6ea,1,.12));K.nong=mesh(cau_(.162,40),M(0xff9a4a,0,.3,{emi:1}));
 K.guongTo=[mesh(xf(lathe([[.24,0],[.5,.06],[.9,.24],[1.25,.52],[1.4,.72],[1.44,.7],[1.29,.48],[.92,.19],[.5,.0],[.24,-.05],[.24,0]],96),RY(PI/2)),M(0x6d6a94,1,.42)),mesh(xf(cat(...[...Array(16)].map((_,i)=>xf(rbox(.1,.05,.2,.012,.006),mul(RZ(i*PI/8),T(1.4,0,.62))))),RY(PI/2)),TOI)];
 K.voi=mesh(cat(xf(lathe([[0,0],[.05,0],[.09,.12],[.2,.2],[.2,.7],[0,.7]],40),RX(-PI/2))),THEP);K.hung=mesh(xf(lathe([[.0,-.6],[.2,-.6],[.24,-.1],[.21,-.1],[.17,-.55],[0,-.55]],40),RX(-PI/2)),TOI);
 K.tia1=mesh(xf(cyl(.022,0,1,.001,16),RY(PI/2)),sang_(0xff3b30,2.4));K.tia1q=mesh(xf(cyl(.07,0,1,.001,20),RY(PI/2)),sang_(0xff3b30,1.2,.28));
 K.cau=mesh(cau_(1,96),sang_(0xffe9c8,2.2));K.cau2=mesh(cau_(1,96),sang_(0xff8a3a,1.2,.34));K.cau3=mesh(cau_(1,96),sang_(0x9a6bff,1.1,.16));K.tan=mesh(cau_(.035,20),sang_(0xffb060,1.8));
 K.voong=mesh(xf(ring(1,0,.012,96),RY(PI/2)),sang_(0xb79bff,1.6));
 // rừng công tắc: 4 nhóm bật tắt lệch nhau
 {const de=[],than=[],dau=[[],[],[],[]];let h=5;const rd=()=>(h=(h*16807)%2147483647)/2147483647;for(let i=0;i<18;i++)for(let j=0;j<18;j++){const x=(i-8.5)*.5,z=(j-8.5)*.5;than.push(...xf(rbox(.15,.15,.34,.02,.01),mul(T(x,.17,z),RX(-PI/2))));de.push(...dat(rbox(.42,.05,.12,.01,.006),x,.03,z));dau[rd()*4|0].push(...xf(rbox(.19,.19,.09,.03,.02),mul(T(x,.39,z),RX(-PI/2))))}
 K.rung=[mesh(than,M(0x2b3d52,.6,.35)),mesh(de,VANG),mesh(xf(rbox(9.4,9.4,.08,.05,.01),mul(T(0,-.04,0),RX(-PI/2))),M(0x0b1a2c,.3,.4))];K.dau=dau.map(d=>mesh(d,M(0x16384f,.2,.35)))}
 // một công tắc
 K.ct=[mesh(dat(rbox(2.6,.42,1.1,.05,.03),0,-.62,0),M(0x35506e,.2,.4)),mesh(cat(dat(rbox(.66,.34,.8,.05,.03),-.82,-.26,0),dat(rbox(.66,.34,.8,.05,.03),.82,-.26,0)),M(0x3f8fd6,.2,.3)),mesh(dat(rbox(.72,.06,.84,.01,.006),0,-.34,0),M(0xe9f2f7,0,.1))];
 K.cong=mesh(dat(rbox(.62,.62,.84,.06,.04),0,.02,0),M(0xff7a4f,.1,.3));K.kenh=mesh(dat(rbox(1.1,.05,.7,.01,.005),0,-.405,0),sang_(0x59e0ff,1.6));K.dien=mesh(cau_(.07,20),sang_(0x7be8ff,2));
 // thu nhỏ
 K.nho=[4,8,16,32].map(n=>{const o=[],b=1.9/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)o.push(...(n<20?dat(rbox(b*.66,b*.66,b*.5,b*.08,b*.05),(i-(n-1)/2)*b,(j-(n-1)/2)*b,.08+b*.25):dat(xf(lathe([[.0,.5],[.46,.5],[.5,0]],4),mul(RZ(PI/4),co(b*.66,b*.66,b*.6))),(i-(n-1)/2)*b,(j-(n-1)/2)*b,.08)));return mesh(o,M(0x49c8ff,.3,.28,{emi:.12}))});K.tam=mesh(rbox(2.12,2.12,.14,.06,.02),M(0x22384f,.7,.3));
 // tấm silic
 const phien=(mo)=>dan(1400,1400,(g,w)=>{g.fillStyle='#46536b';g.fillRect(0,0,w,w);const n=14,b=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const x=i*b,y=j*b,r=Math.hypot(x+b/2-w/2,y+b/2-w/2);if(r>w/2-70)continue;const c=g.createLinearGradient(x,y,x+b,y+b);c.addColorStop(0,`hsl(${190+i*9+j*5},38%,${mo?46:34}%)`);c.addColorStop(1,`hsl(${250+i*7-j*6},40%,${mo?32:26}%)`);g.fillStyle=c;g.fillRect(x+4,y+4,b-8,b-8);g.fillStyle='rgba(255,255,255,.16)';for(let k=0;k<5;k++)g.fillRect(x+12+(k*37+i*11)%60,y+10+k*16,24+(k*i*7)%26,7)}},[-1.4,-1.4,1.4,1.4]);
 K.phien={...mesh(cyl(1.42,-.03,.03,.012,110),M(0x46536b,.75,.2)),dan:phien(1)};K.o=mesh(dat(rbox(.188,.188,.01,.004,.002),0,0,.037),sang_(0x8d6bff,1.2));
 // máy rọi
 K.khuon={...mesh(rbox(.9,.9,.05,.02,.01),M(0x9fc4d8,.2,.2)),dan:dan(700,700,(g,w)=>{g.fillStyle='#d6ecf5';g.fillRect(0,0,w,w);g.fillStyle='#16222d';for(let i=0;i<9;i++){g.fillRect(60+i*66,60,24,260+(i*83)%300);g.fillRect(60+(i*131)%400,360+i*32,200,14)}},[-.45,-.45,.45,.45])};K.khungk=mesh(khung(1.08,1.08,.1,.05,.09),THEP);
 K.kinh=[mesh(lathe([[0,-.12],[.3,-.1],[.55,0],[.3,.1],[0,.12]],72),M(0xa8dfff,0,.05,{kinh:.5,al:.16})),mesh(lathe([[.55,-.08],[.66,-.08],[.66,.08],[.55,.08],[.55,-.08]],72),TOI)];K.den=mesh(xf(lathe([[0,.5],[.3,.5],[.34,.45],[.34,.1],[.5,-.1],[.46,-.1],[.28,.1],[0,.12]],60),RX(-PI/2)),TOI);
 K.non=(a,b)=>mesh(xf(lathe([[a,0],[b,1]],48),RX(PI/2)),sang_(0x8f7bff,1,.2));K.non1=K.non(.3,.42);K.non2=K.non(.42,.5);K.non3=K.non(.5,.1);
 // sóng ánh sáng, nét mạch
 K.song=mesh(tube([...Array(241)].map((_,i)=>[.5*S(i/240*2*PI*6),-3+i/40,0]),.035,10),sang_(0x9b7bff,1.7));K.mach=mesh(cat(...[...Array(15)].map((_,i)=>dat(rbox(.05,.2,.9,.008,.005),(i-7)*.11,-.9,0))),VANG);K.nenm=mesh(dat(rbox(2.0,.22,1.1,.04,.02),0,-1.1,0),M(0x35506e,.3,.35));
 // chổi, hạt gạo
 {const l=[];let h=11;const rd=()=>(h=(h*16807)%2147483647)/2147483647;for(let i=0;i<520;i++){const x=(rd()-.5)*.92,z=(rd()-.5)*.24,k=1+rd()*.12;l.push(...tube([[x*.96,0,z],[x*1.02,-.4*k,z*1.02],[x*(1.05+.08*rd()),-.8*k,z*1.15]],.009,4))}
 K.choi=[mesh(l,M(0x3a2a20,0,.6)),mesh(l.filter((_,i)=>0).concat(xf(rbox(1.0,.26,.06,.1,.02),mul(T(0,-.76,0),RX(-PI/2)))),M(0xff7a4f,0,.35)),mesh(xf(rbox(1.02,.32,.42,.06,.02),mul(T(0,.18,0),RX(-PI/2))),THEP),mesh(cat(dat(rbox(.94,.4,.24,.08,.05),0,.56,0),dat(rbox(.3,1.5,.2,.09,.06),0,1.4,0)),M(0xc98b4e,0,.4))];
 K.gao=mesh(xf(cau_(1,48),co(.13,.05,.055)),M(0xf6efdc,0,.35));K.dia=mesh(xf(lathe([[0,-.03],[1.0,-.03],[1.05,0],[1.05,.02],[0,.02]],80),RX(-PI/2)),M(0x23405a,.1,.35))}
 // sợi tóc
 {const p=[];for(let i=0;i<22;i++){const y=-2.2+i*.2;p.push([.86,y],[.80,y+.2])}K.toc=mesh(xf(lathe(p,90),RX(-PI/2)),M(0x6a4128,0,.42),30);K.manh=mesh(xf(cyl(.0075,-2.2,2.2,.001,12),RX(PI/2)),sang_(0x7be8ff,2.4))}
 // gương phản xạ
 K.guong=[mesh(lathe([[0,.0],[.3,.02],[.46,.05],[.48,.03],[.48,-.07],[0,-.07]],64),M(0xd9d2f2,1,.08)),mesh(lathe([[.48,-.1],[.55,-.1],[.55,.07],[.48,.07],[.48,-.1]],64),TOI)];K.tiat=mesh(xf(cyl(.055,0,1,.001,20),RX(-PI/2)),sang_(0xb39aff,1.5,.75));K.tiatq=mesh(xf(cyl(.14,0,1,.001,20),RX(-PI/2)),sang_(0x8f6bff,1,.2));
 return K},
 // ---- bắn một giọt: u 0..1
 ban(s,u,{cham=0}={}){const K=s.K,them=s.them,b1=.36,b2=.58,y=u<b1?mix(1.5,0,u/b1):0;them(K.guongTo,T(-1.25,0,0));them(K.voi,T(0,1.45,0));them(K.hung,T(0,-1.35,0));
  const tia=(r,al)=>{them(K.tia1,nhan(T(.02,0,0),co(4,r,r)),{emi:2.6});them(K.tia1q,nhan(T(.02,0,0),co(4,r*1.3,r*1.3)),{al:.3*al,emi:1.4})};let loe=0;
  if(u<b2){const f=em(b1,b1+.12,u);them(K.giot,nhan(T(0,y,0),co(mix(1,.16,f),mix(1,2.1,f),mix(1,2.1,f))));if(f>0)them(K.nong,nhan(T(.004,y,0),co(mix(1,.15,f),mix(1,2.08,f),mix(1,2.08,f))),{emi:1.1*(1-em(b1+.1,b2,u))*f})}
  for(let i=1;i<4;i++){const yy=y+i*.62;if(yy<1.5)them(K.giot,T(0,yy,0))}
  if(u>b1-.012&&u<b1+.05)tia(.6,1);
  if(u>=b2){const e=cl((u-b2)/(1-b2)),r=.75*Math.pow(e,.35),m=1-em(.45,1,e);if(e<.3)tia(2.6,1);them(K.cau,co(r*.62*(.35+.65*m)+.001),{emi:2.6*m+.2});them(K.cau2,co(r+.01),{al:.5*m,emi:1.6*m});them(K.cau3,co(r*1.6+.01),{al:.28*m,emi:1.4*m});them(K.voong,co(.2+e*1.9),{emi:2*m,dim:1-m});
   for(let i=0;i<26;i++){const a=i*2.4,q=S(i*7.3),k=(.35+.65*Math.abs(CO(i*3.1)))*1.9*Math.pow(e,.6);them(K.tan,nhan(T(q*k*.7+.1,S(a)*k*Math.sqrt(1-q*q*.5),CO(a)*k*Math.sqrt(1-q*q*.5)),co(m*.9+.05)),{emi:2.2*m})}loe=.5*Math.pow(1-cl(e/.12),2)}
  return loe},
 may(s,m,o={}){const P=lay('dien_thoai');for(const b of P.bo)for(const q of b.m)s.them(q,m,{emi:q.mat.emi||0,...o})},
 canh:{
  thiec(s){const D=KHO.phim_con_chip;if(s.k){const y=mix(.5,.36,s.u);s.them(s.K.giot,T(0,y,0));s.them(s.K.guongTo,T(-1.25,0,0));s.them(s.K.voi,T(0,1.45,0));return{d:mix(3.2,2.5,em(0,1,s.u)),g:.5+.2*s.u,p:.08,y:y-.12,quang:.5}}
   const P=mix(1.5,.62,em(0,.7,s.u)),u=(s.l/P+.2)%1,l=D.ban(s,u);return{d:mix(7.4,8.2,s.u),g:.72-.3*s.u,p:.12,y:-.05,loe:l,rung:u>.58&&u<.72?.03:0}},
  tha(s){for(let i=0;i<9;i++){const y=1.5-((s.l*.55+i*.34)%3.0);s.them(s.K.giot,nhan(T(0,y,0),co(.8)))}s.them(s.K.guongTo,T(-1.25,0,0));s.them(s.K.voi,T(0,1.45,0));s.them(s.K.hung,T(0,-1.35,0));return{d:mix(7.6,5.4,em(0,1,s.u)),g:mix(1.0,.55,s.u),p:mix(.3,.1,s.u),y:-.28}},
  bet(s){const u=mix(.27,.565,Math.pow(s.u,.85)),l=KHO.phim_con_chip.ban(s,u);return{d:mix(3.9,3.3,s.u),g:.85-.25*s.u,p:.1,y:-.16,loe:l,quang:.8}},
  lua(s){const u=.56+.36*Math.pow(s.u,.55),l=KHO.phim_con_chip.ban(s,u);return{d:mix(3.8,6.2,em(0,.5,s.u)),g:.7-.25*s.u,p:.1,y:-.02,loe:l,rung:.035*(1-em(0,.5,s.u)),quang:.85}},
  dt(s){const D=KHO.phim_con_chip,P=lay('dien_thoai'),e=em(.1,.55,s.u);for(const b of P.bo){const len=['kinh','man','khung'].includes(b.id)?1:0;if(b.id==='chip')continue;for(const q of b.m)s.them(q,T(0,len*e*2.6,len*e*.4),{emi:q.mat.emi||0,dim:e*(len?.3:.72)})}
   for(const q of P.bo.find(b=>b.id==='chip').m)s.them(q,nhan(T(0,0,e*.18)),{emi:q.dan?.35+.35*S(s.t*8):0});return{d:mix(6.4,1.15,em(.25,1,s.u)),g:-.45+.3*s.u,p:mix(.08,.5,s.u),x:.17*e,y:mix(-.25,.56,e)}},
  rung(s){const K=s.K;s.them(K.rung,I());K.dau.forEach((q,i)=>{const b=S(s.t*(3.1+i*.9)+i*2.1)>-.1?1:0;s.them(q,I(),{emi:b*7,dim:0})});if(s.k)for(let i=0;i<26;i++){const x=((i*7)%17-8)*.5,z=((i*5)%15-9)*.5;s.chu.push({p:[x,.62+.16*S(s.t*2+i),z],t:(Math.floor(s.t*3+i*1.7)%2)+'',co:44,mau:i%3?'#8fe6ff':'#ffffff',al:.85})}
   return s.k?{d:mix(7.5,6.2,s.u),g:.5+.25*s.u,p:.62,y:0,z:.2,quang:.55}:{d:mix(2.6,6.8,em(0,1,s.u)),g:mix(.15,.6,s.u),p:mix(.22,.5,s.u),y:mix(.3,.1,s.u),quang:.55}},
  ct(s){const K=s.K,b=s.u<.5?1:0,k=s.u<.5?em(0,.12,s.u):1-em(.5,.56,s.u);s.them(K.ct,I());s.them(K.cong,T(0,.05*(1-k),0),{emi:.5*k});if(k>.05){s.them(K.kenh,I(),{emi:1.8*k,dim:1-k});for(let i=0;i<9;i++){const x=((s.t*1.7+i/9*2.4)%2.4)-1.2;s.them(K.dien,nhan(T(x,Math.abs(x)<.5?-.4:-.05,.26*S(i*2.6)),co(k)),{emi:2})}}s.so=b?['1','BẬT']:['0','TẮT'];return{d:mix(8.6,7.8,s.u),g:mix(-.6,.4,s.u),p:.34,y:-.55,quang:.55}},
  co(s){for(const q of layVat('chip_co').m)s.them(q,nhan(T(0,0,0),RY(-.5+.5*s.u),RX(-.45)),{emi:q.phat?q.phat(s.t):0});return{d:mix(9.4,8.2,s.u),p:.18,y:-.12,quang:.25}},
  nho(s){const K=s.K,x=Math.min(3.999,s.u*4.3),i=Math.floor(x),f=x-i,m=nhan(RX(-.62),RZ(.35+.25*s.u));s.them(K.tam,m);s.them(K.nho[i],nhan(m,co(1,1,nay(f*3))),{emi:.18+.5*(1-em(0,.35,f))});s.so=[['16'],['64'],['256'],['1.024']][i];return{d:9.6,g:.1,p:.1,y:-.15,quang:.4}},
  in_(s){const K=s.K,B=.42,tt=s.t-0,n=Math.floor(tt/B),f=tt/B-n,o=k=>{const a=k%5,b=Math.floor(k/5)%5;return[(b%2?4-a:a)-2,b-2]},[ox,oy]=o(n),[px,py]=o(n+24),e=em(0,.45,f),w=[-mix(px,ox,e)*.2,mix(py,oy,e)*.2],W=nhan(T(w[0],-1.25,w[1]),RX(-PI/2)),chop=f>.5&&f<.92?1:.25;
   s.them(K.phien,W);for(let k=0;k<=n%25;k++){const[a,b]=o(k);s.them(K.o,nhan(W,T(a*.2,b*.2,0)),{emi:k===n%25?(f>.5?1.8:0):.35,dim:k===n%25&&f<.5?1:.35})}
   s.them(K.den,T(0,1.55,0));s.them([K.khuon,K.khungk],nhan(T(0,.72,0),RX(-PI/2)));s.them(K.kinh,nhan(T(0,-.12,0),RX(-PI/2)));s.them(K.non1,nhan(T(0,1.45,0),co(1,.72,1)),{al:.3*chop,emi:1.3});s.them(K.non2,nhan(T(0,.7,0),co(1,.8,1)),{al:.24*chop,emi:1.2});s.them(K.non3,nhan(T(0,-.12,0),co(1,1.1,1)),{al:.42*chop,emi:1.7});
   return s.k?{d:mix(4.2,3.4,s.u),g:-.35+.2*s.u,p:.55,y:-1.35,quang:.7}:{d:mix(7.8,7.0,s.u),g:mix(.7,.35,s.u),p:.24,y:-.35,quang:.7}},
  song(s){const K=s.K;s.them([K.mach,K.nenm],T(0,.2,0));const y=(-s.t*.9)%1;s.them(K.song,T(0,y+2.35,0),{emi:1.7,cat:[-.58,-1]});s.chu.push({p:[-.62,-.38,.5],t:'nét mạch',co:42,mau:'#ffcf7a'},{p:[.62,1.0,0],t:'ánh sáng',co:42,mau:'#c4b0ff'});return{d:mix(8.4,7.6,s.u),g:.35-.3*s.u,p:.14,y:-.28}},
  choi(s){const K=s.K,a=S(s.l*3.2);s.them(K.dia,T(0,-1.0,0));s.them(K.gao,nhan(T(.05,-.90,.62),RY(.3),co(1.7)));s.them(K.choi,nhan(T(.12*a,.16+.1*Math.abs(a),-.05),RZ(.12*a),RX(.18),co(.92)));return{d:mix(8.2,5.4,em(0,1,s.u)),g:.5-.4*s.u,p:.3,y:mix(-.25,-1.02,em(0,1,s.u)),z:.2,quang:.3}},
  tia(s){const K=s.K,e=em(.12,.6,s.u),k=mix(1,.13,e),y=(-s.t*.9*k)%k,n=Math.ceil(1/k/1.6)+1;for(let i=-n;i<=n;i++){const Y=y+i*6*k;if(Math.abs(Y)>4)continue;s.them(K.song,nhan(T(0,Y,0),co(mix(1,.34,e),k,1)),{emi:mix(1.7,2.0,e),cat:[-.58,-1]})}s.them([K.mach,K.nenm],T(0,.2,0));return{d:mix(8.2,7.2,s.u),g:-.3+.4*s.u,p:.14,y:-.24,quang:.8}},
  toc(s){const K=s.K;s.them(K.toc,nhan(T(-.3,0,0),RY(s.t*.15),co(.68,1.2,.68)));s.them(K.manh,nhan(T(.66,0,.1),co(1.3,1.3,1.3)),{emi:3});s.chu.push({p:[-.3,.12,.7],t:'sợi tóc',co:50,mau:'#fff1e2'},{p:[.70,-.62,.1],t:'tia cực tím',co:38,mau:'#8fe6ff'});return{d:mix(8.2,7.4,s.u),g:-.2+.25*s.u,p:.1,y:-.28,quang:.7}},
  guong(s){const K=s.K,G=[[-.85,1.35,0],[.75,.75,0],[-.7,.1,0],[.35,-.45,0],[0,-1.35,0]],e=s.u*7;const huong=(a,b)=>{const v=sub(b,a),l=Math.hypot(...v),y=nrm(v),x=nrm(crs(y,[0,0,1])),z=crs(x,y);return[...x,0,...y.map(q=>q*l),0,...z,0,...a,1]};
   const nguon=.17+.03*S(s.t*40);s.them(K.cau,nhan(T(...G[0]),co(nguon)),{emi:2.4});s.them(K.cau3,nhan(T(...G[0]),co(nguon*2.4)),{al:.3,emi:1.5});
   for(let i=0;i<4;i++){const f=cl(e-i);if(f<=0)break;const a=G[i],b=G[i+1].map((v,j)=>mix(a[j],v,f));s.them(K.tiat,huong(a,b),{al:.8,emi:1.7});s.them(K.tiatq,huong(a,b),{al:.24,emi:1.2})}
   for(let i=1;i<4;i++){const n=nrm([0,1,2].map(j=>nrm(sub(G[i-1],G[i]))[j]+nrm(sub(G[i+1],G[i]))[j])),x=nrm(crs([0,0,1],n)),y=crs(n,x);s.them(K.guong,[...x,0,...y,0,...n,0,...G[i].map((v,j)=>v-n[j]*.06),1].map((v,j)=>j<11?v*.8:v))}
   const W=nhan(T(0,-1.38,0),RX(-PI/2),co(.92));s.them(K.phien,W);const so=Math.floor(em(.45,1,s.u)*121);for(let k=0;k<so;k++){const a=k%11-5,b=Math.floor(k/11)-5;if(Math.hypot(a,b)>5.6)continue;s.them(K.o,nhan(W,T(a*.2,b*.2,0)),{emi:.3+1.4*Math.pow(cl(1-(so-k)/9),2),dim:.25})}
   return{d:mix(8.6,7.0,s.u),g:mix(.3,-.15,s.u),p:mix(.14,.4,s.u),y:mix(-.2,-.95,s.u),quang:.7}},
  ve(s){const D=KHO.phim_con_chip,P=lay('dien_thoai'),e=em(.15,.75,s.u);D.may(s,I(),{});const k=mix(3.4,.9,e),c=P.bo.find(b=>b.id==='chip'),al=1-em(.72,.86,s.u);if(al>.02)for(const q of c.m)s.them(q,nhan(T(mix(-.05,.0,e),mix(.25,0,e),mix(1.5,.08,e)),RY(.9*(1-e)),co(k),T(-.17,-.62,0)),{emi:q.dan?.5+.3*S(s.t*9):0,dim:1-al});return{d:mix(7.6,7.0,s.u),g:-.3+.3*s.u,p:.06,y:-.22,quang:.45,loe:.25*Math.max(0,1-Math.abs(s.u-.8)/.05)}},
  luot(s){KHO.phim_con_chip.may(s,RZ(.02*S(s.t)),{});return{d:mix(6.4,4.6,em(0,1,s.u)),g:.0+.18*s.u,p:.04,y:-.2,quang:.45}}},
 tieng(L,am){for(const c of L.cau){const t=c.dau,d=c.het-c.dau;if(c.id==='thiec'&&!c.k){let x=t+.45;while(x<t+d-.2){am('zap',x,.6);am('bum',x+.12,.5);x+=mix(1.5,.62,cl((x-t)/d/.7))}}
  if(c.id==='bet')am('zap',t+d*.25,.9);if(c.id==='lua'){am('zap',t+.02,1);am('bum',t+.06,1.3)}if(c.id==='ct'){am('tach',t+.1,.9);am('tach',t+d*.5,.9)}if(c.id==='nho')for(let i=0;i<4;i++)am('bup',t+d*i/4.3,.6);if(c.id==='in_')for(let x=t+.3;x<t+d;x+=.42)am('tach',x,.35);if(c.id==='guong')am('quet',t+.1,.8);if(c.id==='ve')am('ting',t+d*.78,.8);if(c.c.to&&c.id!=='thiec')am('so',t+.02,.35)}}};
