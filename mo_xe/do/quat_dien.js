// QUẠT ĐIỆN: 12 bộ phận + thân đế
KHO.quat_dien={ten:'quạt điện',goi:['quạt','quạt bàn','cái quạt'],r:1,san:-1.752,
 dau:{y:.14,d:10.2,g:[-.75,-.3]},stack:{p:.31,g:.32},ket:[-.38,-.62],
 than:{ten:'Thân và đế',ben:1,y0:-.36,y:-1.98,day:-3.3,z:.66,neo:[-1.4,-.5]},
 bung:['front','nut','blade','lock','rear','fb','rotor','shell','gear','rb','stator'],
 bo:[
 {id:'front',ten:'Lồng quạt',goi:['lồng','lồng trước'],z:.2,y:2.3,ben:1,tam:[0,0],xem:{d:8.6,p:.42}},
 {id:'nut',ten:'Ốc khóa cánh',goi:['ốc cánh','ốc khóa'],z:.18,y:1.88,ben:-1,tam:[0,0],xem:{d:2.9,p:.36,ho:1.6}},
 {id:'blade',ten:'Cánh quạt',goi:['cánh'],z:0,y:1.58,ben:1,tam:[0,0],xem:{d:8,p:.62,ho:1.7}},
 {id:'lock',ten:'Ốc giữ lồng',goi:['ốc lồng'],z:-.265,y:1.18,ben:-1,tam:[0,0],xem:{d:3.6,p:.5,ho:1.6}},
 {id:'rear',ten:'Lồng sau',goi:[],z:-.2,y:.98,ben:1,tam:[0,0],xem:{d:8.4,p:.5,ho:1.6}},
 {id:'fb',ten:'Nắp trước động cơ',goi:['nắp trước'],z:-.35,y:.47,ben:-1,tam:[0,0],xem:{d:4.2,p:.45,ho:1.2}},
 {id:'rotor',ten:'Rô-to',goi:['roto','rô to','trục'],z:-.5,y:.02,ben:1,tam:[0,0],xem:{d:4.6,p:.38,y:.17,ho:1.1,ho2:.45}},
 {id:'stator',ten:'Stato',goi:['cuộn dây','stato dây đồng','dây đồng'],z:-.5,y:-.45,ben:-1,tam:[0,0],xem:{d:4,p:.62,ho:1.2}},
 {id:'rb',ten:'Nắp sau động cơ',goi:['nắp sau'],z:-.64,y:-.82,ben:1,tam:[0,0],xem:{d:4.2,p:.5,ho:1.2}},
 {id:'gear',ten:'Hộp số lắc',goi:['hộp số','tuốc năng','túp năng'],z:-.76,y:-1.15,ben:-1,tam:[0,0],xem:{d:2.9,p:-.5,g:-.68}},
 {id:'cap',ten:'Tụ điện',goi:['tụ'],theo:'gear',x:.33,z:-.76,y:-1.15,ben:1,tam:[.2,0],xem:{d:2.7,p:.3,g:.75}},
 {id:'shell',ten:'Vỏ sau',goi:['vỏ'],z:-.7,y:-1.64,ben:-1,tam:[0,0],xem:{d:4.2,p:.4,ho:1.2}}],
 tt:'MỞ ĐẦU: hỏng = lúc đầu quạt chỉ kêu ù ù, không quay',
 quay(st){const L=st.L,hong=/hong/.test(L.kb.tt||''),w0=hong?0:38,w=38,a=L.tB-1.1,b=L.tB+.5,c=L.tN+1.35,v=t=>t<a?w0:t<b?w0*Math.pow(1-(t-a)/(b-a),2):t<c?0:w*Math.pow(cl((t-c)/1.7),1.6);let g=0;for(let x=0;x<st.t;x+=1/120)g+=v(x)/120;return[g+(hong&&st.t<a?.012*S(st.t*88):0),v(st.t)]},
 dong(id,m,w,tl,st){st.nhoe=0;if(id==='blade'||id==='nut'||id==='rotor'){const[g,v]=st.v||(st.v=this.quay(st));if(id==='blade')st.nhoe=v>6?v/38*12:0;m=mul(m,RZ(-g-(w>0?w*Math.max(0,tl-.4)*(id==='rotor'?2.2:id==='blade'?1.1:-1.6):0)))}return m},
 nen:L=>[{t0:0,t1:L.tB+(/hong/.test(L.kb.tt||'')?-.3:.4),amb:/hong/.test(L.kb.tt||'')?'u_u':'quat'},{t0:L.tN+1.3,t1:L.T,amb:'quat'}],
 dung(){
const P={};
{ // grilles
 const wire=(front)=>{const o=[],N=64;for(let i=0;i<N;i++){const a0=i/N*2*PI,p=[];const r0=front?.19:.25;
   for(let k=0;k<=16;k++){const u=k/16,r=mix(r0,.92,u);const z=front?.2+.17*(1-r*r*r):-.19-.12*(1-r*r*r);const a=a0+(front?1:-1)*.35*u*u;p.push([r*CO(a),r*S(a),z])}
   const a=a0+(front?1:-1)*.35;for(let k=1;k<=4;k++){const q=k/4*PI/2;const zz=front?.2+.17*(1-.92**3):-.19-.12*(1-.92**3),s=front?-1:1;p.push([(.92+.045*S(q))*CO(a),(.92+.045*S(q))*S(a),zz+s*.045*(1-CO(q))])}
   p.push([CO(a),S(a),front?.035:-.015]);o.push(...tube(p,.0075,6))}return o};
 const zf=r=>.2+.17*(1-r**3),zr=r=>-.19-.12*(1-r**3);
 P.front=[mesh(cat(wire(true),ring(1,.03,.02),ring(.972,.2+.17*(1-.92**3)-.05,.012),ring(.62,zf(.62)-.009,.009),ring(.86,zf(.86)-.009,.009)),CHR),
  mesh(lathe([[0,.345],[.19,.345],[.215,.36],[.215,.385],[.195,.405],[.12,.418],[0,.422]]),IV),mesh(lathe([[.0,.41],[.09,.41],[.09,.427],[.08,.432],[0,.434]]),CORAL)];
 P.rear=[mesh(cat(wire(false),ring(1,-.012,.02),ring(.972,-.19-.12*(1-.92**3)+.05,.012),ring(.62,zr(.62)+.009,.009),ring(.86,zr(.86)+.009,.009)),CHR),
  mesh(lathe([[.125,-.325],[.27,-.325],[.28,-.315],[.28,-.3],[.27,-.29],[.125,-.29],[.125,-.325]]),STEEL)];
}
P.nut=[mesh(cat(lathe([[.0,.125],[.075,.125],[.085,.135],[.085,.165],[.07,.215],[.05,.235],[0,.24]]),...[...Array(10)].map((_,i)=>xf(rbox(.022,.02,.06,.006,.004),mul(RZ(i/10*2*PI),T(.083,0,.158))))),CORAL)];
{ // blades
 const b=[];for(let q=0;q<3;q++){const f=(sgn)=>(u,v0)=>{const v=v0*2-1,r=mix(.12,.9,u);const tip=u>.6?Math.sqrt(Math.max(0,1-((u-.6)/.4)**2.6)):1;
   const w=(.46+.3*u)*tip*(1-.0*u),a=.3*u*u+v*w+q*2*PI/3;const th=.011*(1-v*v)**.5*Math.min(1,tip*1.5)*sgn;
   return[r*CO(a),r*S(a),-.105*Math.sin(v*w*1.9)*(1-.25*u)+.03*(1-v*v)+th]};
  b.push(...grid(30,26,f(1)));const g2=grid(30,26,f(-1));for(let i=0;i<g2.length;i+=3)b.push(g2[i],g2[i+2],g2[i+1])}
 P.blade=[mesh(b,CORAL,60),mesh(lathe([[.03,-.13],[.15,-.13],[.17,-.115],[.172,.08],[.155,.11],[.1,.125],[.03,.125],[.03,-.13]]),CORAL)];
}
P.lock=[mesh(cat(lathe([[.112,-.29],[.17,-.29],[.18,-.283],[.18,-.25],[.17,-.24],[.112,-.24],[.112,-.29]]),...[...Array(18)].map((_,i)=>xf(rbox(.02,.028,.045,.006,.004),mul(RZ(i/18*2*PI),T(.18,0,-.265))))),IV)];
const bolts=(R,z0,z1,n,a=PI/4)=>cat(...[...Array(n)].map((_,i)=>xf(cat(lathe([[0,z0],[.02,z0],[.02,z1-.012],[.03,z1-.012],[.03,z1],[0,z1+.006]],6)),T(R*CO(a+i*2*PI/n),R*S(a+i*2*PI/n),0))));
const spider=(z0,z1)=>{const o=[];for(let i=0;i<4;i++)o.push(...xf(rbox(.22,.085,Math.abs(z1-z0),.02,.01),mul(RZ(PI/4+i*PI/2),T(.2,0,(z0+z1)/2))));return o};
P.fb=[mesh(cat(lathe([[.035,-.4],[.11,-.4],[.12,-.36],[.105,-.35],[.105,-.235],[.095,-.225],[.035,-.225],[.035,-.4]]),spider(-.4,-.37),lathe([[.27,-.43],[.325,-.43],[.325,-.375],[.315,-.365],[.28,-.365],[.27,-.375],[.27,-.43]])),ALU),
 mesh(cat(...[0,1,2,3,4].map(i=>ring(.106,-.245-i*.018,.006,48))),STEEL),mesh(bolts(.298,-.44,-.35,4),BRASS)];
{ // rotor
 const body=lathe([[0,-.61],[.165,-.61],[.17,-.605],[.17,-.395],[.165,-.39],[0,-.39]],64);const bars=[];
 for(let i=0;i<22;i++){const p=[];for(let k=0;k<=6;k++){const a=i/22*2*PI+k/6*.32;p.push([.1705*CO(a),.1705*S(a),-.6+.2*k/6])}bars.push(...tube(p,.0065,6))}
 P.rotor=[mesh(body,M(0x6d777b,1,.5)),mesh(cat(bars,lathe([[.09,-.63],[.168,-.63],[.168,-.605],[.09,-.605],[.09,-.63]]),lathe([[.09,-.395],[.168,-.395],[.168,-.37],[.09,-.37],[.09,-.395]])),M(0xe3e7e8,1,.3)),
  mesh(cat(cyl(.024,-.8,.135),...[0,1,2].map(i=>ring(.024,.06+i*.022,.004,24))),CHR),mesh(cyl(.045,-.64,-.36),BRASS)];
}
{ // stator
 const lam=[];const pr=[[.262,-.6]];for(let i=0;i<12;i++){const z=-.6+i*.2/12;pr.push([.312,z],[.312,z+.012],[.306,z+.0125],[.306,z+.0163])}pr.push([.312,-.4],[.262,-.4],[.262,-.6]);
 lam.push(...lathe(pr,96));const N=8;const coils=[[],[],[],[]];
 for(let i=0;i<N;i++){const m=RZ(i/N*2*PI);lam.push(...xf(rbox(.09,.05,.2,.008,.004),mul(m,T(.225,0,-.5))));lam.push(...xf(rbox(.016,.115,.2,.006,.004),mul(m,T(.186,0,-.5))));
  for(let l=0;l<4;l++)for(let s=0;s<2;s++){const w=.036+s*.013,h=.112+s*.013,p=[],rc=.022;for(let q=0;q<4;q++)for(let k=0;k<=4;k++){const a=(q+k/4)*PI/2;p.push([.203+l*.0142,(q==0||q==3?1:-1)*(w-rc)+rc*CO(a),-.5+(q<2?1:-1)*(h-rc)+rc*S(a)])}
   coils[i%4].push(...xf(tube(p,.0076,6,true),m))}}
 P.stator=[mesh(lam,M(0x8a9498,1,.45),30),...coils.map((c,i)=>({...mesh(c,COP),coil:i}))];
}
P.rb=[mesh(cat(lathe([[.035,-.69],[.1,-.69],[.11,-.68],[.11,-.62],[.035,-.62],[.035,-.69]]),spider(-.665,-.635),lathe([[.27,-.665],[.315,-.665],[.325,-.655],[.325,-.6],[.27,-.6],[.27,-.665]])),ALU),mesh(xf(bolts(.298,.6,.675,4),RX(PI)),BRASS)];
P.gear=[mesh(cat(xf(rbox(.2,.26,.13,.03,.014),T(-.03,0,-.765)),xf(rbox(.23,.29,.022,.03,.006),T(-.03,0,-.705))),GREYP),
 mesh(xf(bolts(.0,-.84,-.822,1),T(-.1,.09,0)),BRASS),
 mesh(cat(xf(cyl(.02,0,.24),mul(T(-.03,.12,-.765),RX(-PI/2)))),CHR),mesh(xf(cyl(.042,.22,.31,.014),mul(T(-.03,.12,-.765),RX(-PI/2))),CORAL)];
const crank=[mesh(cat(xf(cyl(.075,-.855,-.832),I()),xf(cyl(.018,-.885,-.85),T(.05,0,0))),BRASS)];
P.cap=[mesh(xf(rbox(.1,.19,.13,.022,.012),T(.2,0,-.765)),M(0xe9e4d4,0,.35)),mesh(xf(rbox(.104,.05,.134,.022,.012),T(.2,-.04,-.765)),M(0x2f7fb5,0,.35)),
 mesh(cat(tube([[.185,.09,-.76],[.183,.13,-.75],[.16,.165,-.735],[.11,.17,-.72],[.07,.15,-.71]],.007,7),tube([[.215,.09,-.76],[.217,.145,-.75],[.18,.19,-.735],[.11,.195,-.72],[.05,.16,-.71]],.007,7)),M(0xd43b2a,0,.4))];
{const v=[];for(let i=0;i<14;i++){v.push(...xf(rbox(.06,.018,.012,.005,.003),mul(RZ(i/14*2*PI),mul(T(.27,0,-.968),RY(-.46)))))}
P.shell=[mesh(lathe([[0,-1.0],[.14,-.998],[.24,-.985],[.3,-.955],[.345,-.9],[.362,-.82],[.365,-.44],[.36,-.435],[.345,-.435],[.345,-.82],[.33,-.88],[.28,-.93],[.2,-.955],[0,-.965]]),IV),
 mesh(ring(.363,-.5,.011),CORAL),mesh(v,DARK),mesh(xf(rbox(.13,.1,.16,.03,.012),T(0,-.4,-.66)),IV)]}
// stand coords: y up, pole at z=-.66
{const up=RX(-PI/2),at=(z)=>mul(T(0,0,z),up);
P.stand=[mesh(cat(xf(lathe([[.0,-1.62],[.12,-1.62],[.085,-1.5],[.062,-1.3],[.058,-.62],[.075,-.56],[.075,-.44],[.06,-.42],[0,-.42]]),at(-.66)),
  xf(lathe([[0,-1.75],[.66,-1.75],[.68,-1.735],[.68,-1.7],[.65,-1.665],[.5,-1.635],[.2,-1.6],[0,-1.59]],96),at(-.5))),IV),
 mesh(xf(cat(...[-.15,.15].map(x=>[])),I()).concat(xf(cyl(.05,-.09,.09,.01),mul(T(0,-.47,-.66),RY(PI/2)))),STEEL),
 mesh(xf(ring(.682,-1.717,.012),at(-.5)),CORAL),
 mesh(cat(...[-2,-1,0,1].map(i=>xf(rbox(.105,.085,.05,.016,.012),mul(T(i*.135,-1.625,-.08),RX(-PI/2+.16))))),GREYP),mesh(xf(rbox(.105,.085,.05,.016,.012),mul(T(.27,-1.625,-.08),RX(-PI/2+.16))),CORAL)]}
P.gear.push(...crank.map(q=>({...q,cu:(m,w,tl,t)=>mul(mul(m,T(-.03,0,0)),RZ(t*2.4*w))})));
P.stator=P.stator.map(q=>q.coil==null?q:{...q,phat:(w,tl,t,st)=>Math.max(w,(st.FW.rotor||0)*.8)*.55*Math.pow(.5+.5*CO(t*5-q.coil*PI/2),3)});
P.than=P.stand;return P}};
