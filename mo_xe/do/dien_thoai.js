// ĐIỆN THOẠI THÔNG MINH: kiểu máy chung, không theo hãng nào. Khổ 0.96 x 2.0, dày 0.12, màn hình hướng +z
KHO.dien_thoai={ten:'điện thoại',goi:['smartphone','điện thoại thông minh','chiếc điện thoại','dien thoai'],r:.95,san:-1.12,
 dau:{y:.33,d:7.4,g:[-.62,.35]},stack:{p:.42,g:.62},ket:[2.75,5.95],
 bung:['kinh','man','khung','chip','mach','lung','cuon','sac','loa','pin','cam','rung'],
 bo:[
 {id:'kinh',ten:'Kính trước',goi:['kính','mặt kính','kính cường lực'],z:.054,y:2.35,ben:1,tam:[0,0],xem:{d:7.4,p:.62,ho:1.4,ho2:.7}},
 {id:'man',ten:'Màn hình',goi:['màn','màn hình cảm ứng'],z:.036,y:1.95,ben:-1,tam:[0,0],xem:{d:7,p:.78,g:.35,ho:1.9,ho2:.6}},
 {id:'khung',ten:'Khung máy',goi:['khung','khung kim loại'],z:0,y:1.45,ben:1,tam:[0,0],xem:{d:7.2,p:.6,ho:1.9,ho2:.6}},
 {id:'chip',ten:'Chip xử lý',goi:['chip','vi xử lý','bộ xử lý'],z:.004,y:.98,ben:-1,tam:[.17,.62],xem:{d:2.1,p:.62,g:.3,ho:1.6,ho2:.35}},
 {id:'mach',ten:'Bảng mạch',goi:['mạch','bo mạch','bảng mạch chính'],z:-.02,y:.68,ben:1,tam:[.2,.32],xem:{d:5.2,p:.75,g:.3,ho:1.9,ho2:.6}},
 {id:'cam',ten:'Camera',goi:['máy ảnh','cụm camera'],z:-.06,y:.3,ben:-1,tam:[-.26,.55],xem:{d:4.1,p:.36,g:.55,y:.22,lat:1,ho:2.2,ho2:1}},
 {id:'pin',ten:'Pin',goi:['viên pin','cục pin'],z:-.02,y:-.12,ben:1,tam:[-.07,-.27],xem:{d:4.8,p:.72,g:.4,ho:1.9,ho2:.6}},
 {id:'loa',ten:'Loa',goi:['loa ngoài'],z:-.02,y:-.56,ben:1,tam:[.27,-.86],xem:{d:2.5,p:.62,g:.35,ho:1.7,ho2:.5}},
 {id:'rung',ten:'Mô-tơ rung',goi:['motor rung','mô tơ rung','cục rung'],z:-.02,y:-.56,ben:-1,tam:[-.3,-.86],xem:{d:2.1,p:.66,g:.3,y:.05,ho:1.7,ho2:.5}},
 {id:'sac',ten:'Cổng sạc',goi:['cổng','cổng usb'],z:-.02,y:-1.0,ben:-1,tam:[0,-.92],xem:{d:2.2,p:.42,g:.35,ho:1.7,ho2:.5}},
 {id:'cuon',ten:'Cuộn sạc không dây',nhan:'Cuộn sạc',goi:['cuộn sạc','sạc không dây'],z:-.046,y:-1.4,ben:1,tam:[0,-.22],xem:{d:4.2,p:.74,g:.4,lat:1,ho:1.9,ho2:.6}},
 {id:'lung',ten:'Nắp lưng',goi:['lưng máy','mặt lưng'],z:-.058,y:-1.85,ben:-1,tam:[0,0],xem:{d:7,p:.66,g:.4,lat:1,ho:1.9}}],
 tt:'MỞ ĐẦU: rung = lúc đầu điện thoại rung bần bật',
 nhip:t=>t>.12&&t<.62||t>.86&&t<1.36||t>3.1&&t<3.6||t>3.84&&t<4.34,
 am(L,am){if(/rung/.test(L.kb.tt||''))for(const t of[.12,.86,3.1,3.84])if(t<L.tB-.4)am('ru',t,1)},
 dong(id,m,w,tl,st){if(st&&/rung/.test(st.L.kb.tt||'')&&st.t<st.L.tB-.3&&this.nhip(st.t))m=mul(T(.016*S(st.t*97),.005*S(st.t*131),0),mul(m,RZ(.007*S(st.t*113))));if(id==='rung'&&w>.6)m=mul(m,T(.004*S(tl*70),0,0));return m},
 dung(){
 const M_=(h,a,b,o)=>M(h,a,b,o),VANG=M_(0xd9b36a,1,.32),DEN=M_(0x101416,0,.3),THEP=M_(0xb9c1c4,1,.38),KH=M_(0xe3cfae,1,.3),SAN=M_(0xe8502a,0,.24),HOP=M_(0x2a3236,1,.42),P={};
 const tr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 let hat=7;const rd=()=>(hat=(hat*16807)%2147483647)/2147483647;
 // kính
 P.kinh=[mesh(dat(rbox(.952,1.992,.011,.142,.004),0,0,.0545),M_(0x9fd0d6,0,.06,{kinh:.3,al:.07}))];
 // màn hình: hình nền và ứng dụng tự nghĩ ra
 const mh=dan(1024,2150,(g,w,h)=>{const a=g.createLinearGradient(0,0,w,h);a.addColorStop(0,'#123a5c');a.addColorStop(.45,'#7a3b6b');a.addColorStop(.75,'#ef6a3e');a.addColorStop(1,'#ffc46b');g.fillStyle=a;g.fillRect(0,0,w,h);
  for(let i=0;i<7;i++){g.globalAlpha=.16;g.fillStyle=i%2?'#ffd9a0':'#1b2f63';g.beginPath();g.moveTo(0,h*(.42+i*.08));g.bezierCurveTo(w*.3,h*(.30+i*.09),w*.6,h*(.58+i*.06),w,h*(.36+i*.1));g.lineTo(w,h);g.lineTo(0,h);g.fill()}g.globalAlpha=1;
  g.fillStyle='#fff';g.textAlign='center';g.font='300 250px T';g.fillText('10:08',w/2,480);g.font='600 58px T';g.fillText('Thứ Sáu, 1 tháng 1',w/2,590);
  const mau=['#ff8a5c','#38b6a6','#ffd25e','#5b8def','#e86a92','#7ccf6a','#b08cf0','#f6ecd6'];
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=112+c*214,y=1130+r*250;g.fillStyle=mau[(r*3+c*2+r)%8];tr(g,x,y,158,158,44);g.fill();g.fillStyle='rgba(255,255,255,.92)';const k=(r*4+c)%6;g.beginPath();if(k===0){g.arc(x+79,y+79,38,0,7);g.fill()}else if(k===1){tr(g,x+40,y+48,78,62,14);g.fill()}else if(k===2){g.moveTo(x+58,y+42);g.lineTo(x+118,y+79);g.lineTo(x+58,y+116);g.fill()}else if(k===3){for(let j=0;j<3;j++){tr(g,x+42,y+48+j*24,74-j*16,13,6);g.fill()}}else if(k===4){g.arc(x+79,y+70,22,0,7);g.fill();g.beginPath();g.arc(x+79,y+134,40,PI,0);g.fill()}else{g.lineWidth=14;g.strokeStyle='rgba(255,255,255,.92)';g.arc(x+79,y+79,32,0,7);g.stroke()}}
  g.fillStyle='rgba(255,255,255,.22)';tr(g,72,1905,w-144,200,70);g.fill();g.fillStyle='#fff';tr(g,w/2-150,2118,300,12,6);g.fill();g.fillStyle='#05080a';g.beginPath();g.arc(w/2,72,27,0,7);g.fill();g.lineWidth=16;g.strokeStyle='#05080a';tr(g,0,0,w,h,120);g.stroke()},[-.462,-.98,.462,.98]);
 P.man=[{...mesh(dat(rbox(.93,1.97,.014,.132,.003),0,0,.036),M_(0x15191c,0,.25,{emi:.3})),dan:mh},
  mesh(cat(dat(rbox(.3,.2,.005,.02,.002),0,-.82,.026),dat(rbox(.2,.05,.012,.008,.003),.02,-.7,.022)),M_(0xc9792c,0,.45)),mesh(dat(rbox(.86,1.8,.003,.1,.001),0,.04,.0275),M_(0x9a6a45,1,.45))];
 // khung
 const tk=dan(960,2000,(g,w,h)=>{g.fillStyle='#8f9a9d';g.fillRect(0,0,w,h);g.fillStyle='#7c878a';for(let i=0;i<h;i+=7)g.fillRect(0,i,w,2);
  const lo=(x,y,a,b,r,c='#3d474a')=>{g.fillStyle=c;tr(g,x,y,a,b,r);g.fill();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=4;g.stroke()};lo(110,120,250,560,60);lo(420,110,420,420,30,'#69757a');lo(90,760,640,820,40,'#808c90');lo(110,1690,300,170,30);lo(560,1690,300,170,30);lo(420,1830,130,90,24);
  g.fillStyle='#b98a55';tr(g,470,170,300,300,18);g.fill();for(const[x,y]of[[60,70],[900,70],[60,1000],[900,1000],[60,1930],[900,1930],[390,640],[880,640]]){g.fillStyle='#e6eaeb';g.beginPath();g.arc(x,y,17,0,7);g.fill();g.fillStyle='#4b5558';g.fillRect(x-10,y-2,20,4);g.fillRect(x-2,y-10,4,20)}},[-.48,-1,.48,1]);
 P.khung=[mesh(khung(.968,2.008,.098,.152,.028,.01),KH),{...mesh(dat(rbox(.92,1.96,.008,.13,.002),0,0,.02),M_(0x8f9a9d,1,.5)),dan:tk},
  mesh(cat(dat(rbox(.016,.2,.034,.007,.004),.487,.3,0),dat(rbox(.016,.34,.034,.007,.004),-.487,.42,0)),SAN),mesh(cat(...[[-.485,.72],[.485,.72],[-.485,-.72],[.485,-.72]].map(([x,y])=>dat(rbox(.004,.02,.097,.0015,.001),x,y,0))),M_(0xf3ead6,0,.5))];
 // bảng mạch
 const o4=[-.09,-.95,.46,.95],mk=dan(700,2418,(g,w,h)=>{g.fillStyle='#0c4a55';g.fillRect(0,0,w,h);g.lineWidth=4;for(let i=0;i<150;i++){g.strokeStyle=rd()<.25?'#c79a4d':'#17707c';let x=rd()*w,y=rd()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){const L=30+rd()*150,q=Math.floor(rd()*4)*PI/2+(rd()<.4?PI/4:0);x+=CO(q)*L;y+=S(q)*L;g.lineTo(x,y)}g.stroke();g.fillStyle='#d9ab52';g.beginPath();g.arc(x,y,7,0,7);g.fill()}g.fillStyle='#e8efef';g.font='600 30px T';g.fillText('MB-01',430,70);for(let i=0;i<9;i++){g.fillStyle='#e0b45c';g.fillRect(560+ (i%2)*50,1000+i*90,34,50)}},o4);
 const tam=[[],[],[]];const CO_=[[.17,.62,.13],[.33,.42,.07],[.06,.42,.07],[.34,.8,.08],[.04,.83,.07]];
 for(let i=0;i<150;i++){const doc=rd()<.38,x=doc?.36+rd()*.075:-.06+rd()*.49,y=doc?-.8+rd()*1.1:.32+rd()*.58;if(CO_.some(c=>Math.abs(x-c[0])<c[2]&&Math.abs(y-c[1])<c[2]))continue;const a=.008+rd()*.012,b=.006+rd()*.008;tam[i%3].push(...dat(rbox(a*1.5,b*1.5,.007+rd()*.006,.002,.0015),x,y,-.009))}
 const L_=cat(dat(rbox(.52,.64,.014,.03,.003),.17,.6,-.02),dat(rbox(.1,1.25,.014,.02,.003),.385,-.3,-.02),dat(rbox(.2,.1,.014,.02,.003),.33,-.9,-.02));
 P.mach=[{...mesh(L_,M_(0x0c4a55,0,.42)),dan:mk},mesh(tam[0],M_(0xe8dcc0,0,.5)),mesh(tam[1],M_(0x1a1f22,0,.4)),mesh(tam[2],VANG),
  mesh(cat(dat(rbox(.12,.11,.016,.01,.004),.33,.42,-.006),dat(rbox(.11,.1,.016,.01,.004),.06,.42,-.006),dat(rbox(.13,.15,.016,.01,.004),.34,.8,-.006)),THEP),mesh(cat(dat(rbox(.11,.13,.016,.008,.003),.04,.83,-.006),dat(rbox(.07,.05,.014,.006,.003),.385,.1,-.006),dat(rbox(.07,.05,.014,.006,.003),.385,-.35,-.006)),DEN),
  mesh(dat(khung(.29,.29,.012,.014,.012,.003),.17,.62,-.007),THEP)];
 // chip
 const cp=dan(512,512,(g,w,h)=>{g.fillStyle='#23292d';g.fillRect(0,0,w,h);g.strokeStyle='#4d585e';g.lineWidth=6;tr(g,34,34,w-68,h-68,18);g.stroke();g.fillStyle='#f6ecd6';g.textAlign='center';g.font='800 104px T';g.fillText('CHIP',w/2,250);g.font='600 44px T';g.fillStyle='#a9b7ba';g.fillText('bộ não của máy',w/2,330);g.fillStyle='#ff7a4f';g.beginPath();g.arc(86,86,16,0,7);g.fill()},[.05,.5,.29,.74]);
 const bi=[];for(let i=0;i<11;i++)for(let j=0;j<11;j++)bi.push(...dat(lathe([[0,-.012],[.0065,-.009],[.0065,-.004],[0,0]],8),.17+(i-5)*.0195,.62+(j-5)*.0195,-.002));
 P.chip=[mesh(dat(rbox(.24,.24,.006,.008,.002),.17,.62,.0),M_(0x1c6b52,0,.5)),{...mesh(dat(rbox(.215,.215,.012,.008,.003),.17,.62,.008),M_(0x23292d,0,.32)),dan:{...cp},phat:(w,tl)=>w*.35*(1+S(tl*4))},mesh(bi,M_(0xe9edee,1,.25))];
 // camera: xếp thấu kính theo chiều -z (mặt lưng)
 {const cx_=-.26,o=[],LEN=M_(0xa8dfe8,0,.05,{kinh:.75,al:.17}),den=[],vien=[],kinhs=[[],[],[],[]],cb=[],nap=[];
  for(const[i,y]of[.8,.55,.3].entries()){const r=i===1?.1:.088;den.push(...dat(rbox(.2,.2,.022,.02,.004),cx_,y,-.036));cb.push(...dat(rbox(.12,.09,.006,.004,.002),cx_,y,-.05));
   const m=(o)=>xf(o,mul(T(cx_,y,0),RY(PI)));vien.push(...m(lathe([[r*.8,.05],[r,.05],[r,.082],[r*.8,.082],[r*.8,.05]],48)));nap.push(...m(lathe([[r*.62,.084],[r+.006,.084],[r+.01,.088],[r+.01,.1],[r+.004,.105],[r*.66,.105],[r*.62,.1],[r*.62,.084]],56)));
   for(let k=0;k<4;k++){const R=r*(.62+.045*k),z=.056+k*.0085,d=k%2?-.004:.004;kinhs[k].push(...m(lathe([[0,z],[R*.5,z+d*.2],[R,z+d],[R,z+.0045],[R*.5,z+.0055-d*.3],[0,z+.006]],48)))}}
  const cbA=dan(256,256,(g,w,h)=>{const a=g.createLinearGradient(0,0,w,h);['#3bd0c9','#5a62e0','#c14fb4','#ffb35a','#48d08a'].forEach((c,i)=>a.addColorStop(i/4,c));g.fillStyle=a;g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.22)';for(let i=0;i<256;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}},[cx_-.06,.25,cx_+.06,.35],2);cbA.o4=[cx_-.06,.255,cx_+.06,.845];
  P.cam=[mesh(dat(rbox(.25,.75,.008,.05,.002),cx_,.55,-.022),M_(0x0c4a55,0,.45)),mesh(den,DEN),{...mesh(cb,M_(0x5a62e0,0,.15)),dan:cbA,phat:w=>.35*w},mesh(dat(rbox(.12,.07,.008,.01,.002),cx_+.02,.14,-.022),M_(0xc9792c,0,.45)),
   {...mesh(vien,HOP),tach:[0,0,-.06]},...kinhs.map((k,i)=>({...mesh(k,LEN),tach:[0,0,-.12-.085*i]})),{...mesh(nap,THEP),tach:[0,0,-.5]}]}
 // pin
 const np=dan(1024,1316,(g,w,h)=>{g.fillStyle='#1b2023';g.fillRect(0,0,w,h);g.fillStyle='#ff7a4f';g.fillRect(0,0,w,120);g.fillStyle='#f6ecd6';g.font='800 210px T';g.fillText('PIN',80,400);g.font='600 78px T';g.fillText('Li-ion 5.000 mAh',80,520);g.fillStyle='#8c9a9e';g.font='500 46px T';['Không chọc thủng','Không bẻ cong','Tránh nóng trên 45 độ'].forEach((x,i)=>g.fillText(x,80,700+i*74));
  g.strokeStyle='#f6ecd6';g.lineWidth=14;tr(g,80,1000,520,200,36);g.stroke();g.fillStyle='#f6ecd6';tr(g,612,1060,30,80,10);g.fill();g.fillStyle='#7ccf6a';for(let i=0;i<4;i++){tr(g,108+i*120,1028,100,144,16);g.fill()}},[-.43,-.74,.29,.2]);
 P.pin=[{...mesh(dat(rbox(.72,.94,.046,.035,.01),-.07,-.27,-.018),M_(0x1b2023,0,.38)),dan:np,phat:w=>.25*w},mesh(cat(dat(rbox(.16,.07,.006,.01,.002),.1,.225,.0),dat(rbox(.1,.04,.014,.008,.003),.16,.265,.002)),M_(0xc9792c,0,.45))];
 // loa, mô-tơ rung
 const lg=dan(512,256,(g,w,h)=>{g.fillStyle='#20272a';g.fillRect(0,0,w,h);g.fillStyle='#c9a05a';tr(g,150,40,212,176,40);g.fill();g.fillStyle='#8a6a34';for(let i=0;i<9;i++)for(let j=0;j<7;j++){g.beginPath();g.arc(176+i*20,68+j*20,6,0,7);g.fill()}g.fillStyle='#e6eaeb';for(const x of[36,476])for(const y of[36,220]){g.beginPath();g.arc(x,y,14,0,7);g.fill()}},[.1,-.945,.44,-.775]);
 P.loa=[{...mesh(dat(rbox(.34,.17,.044,.025,.007),.27,-.86,-.018),M_(0x20272a,0,.42)),dan:lg}];
 const lx=(x)=>{const p=[];for(let i=0;i<=60;i++){const a=i/60*2*PI*5;p.push([x+(i/60-.5)*.045,-.86+.03*CO(a),-.018+.013*S(a)])}return tube(p,.003,5)};
 P.rung=[mesh(cat(dat(rbox(.28,.14,.006,.02,.002),-.3,-.86,-.038),dat(khung(.28,.14,.034,.02,.008,.003),-.3,-.86,-.02)),THEP),{...mesh(dat(rbox(.13,.1,.024,.012,.005),-.3,-.86,-.019),VANG),cu:(m,w,tl)=>mul(m,T(.022*w*S(tl*26),0,0))},mesh(cat(lx(-.405),lx(-.195)),THEP),
  {...mesh(dat(rbox(.28,.14,.005,.02,.002),-.3,-.86,.0),THEP),tach:[0,.0,.085]}];
 // cổng sạc: miệng cổng hướng xuống cạnh dưới (-y)
 {const d=mul(T(0,-.945,-.016),RX(PI/2));P.sac=[mesh(xf(khung(.18,.066,.12,.032,.008,.004),d),THEP),mesh(cat(xf(rbox(.12,.018,.09,.006,.003),d),xf(rbox(.16,.05,.01,.02,.002),mul(T(0,-.89,-.016),RX(PI/2)))),DEN),
  mesh(cat(...[...Array(8)].map((_,i)=>cat(xf(rbox(.007,.003,.06,.001,.0005),mul(T(-.045+i*.0129,-.955,-.0055),RX(PI/2)))))),VANG),mesh(dat(rbox(.3,.14,.01,.02,.002),0,-.815,-.03),M_(0x0c4a55,0,.45)),mesh(cat(...[-.1,-.05,.0,.05,.1].map((x,i)=>dat(rbox(.028,.02+.01*(i%2),.014,.003,.002),x,-.8,-.02))),DEN)]}
 // cuộn sạc không dây
 {const p=[],V=13;for(let i=0;i<=V*72;i++){const a=i/72*2*PI,r=.1+.2*i/(V*72);p.push([r*CO(a),-.22+r*S(a),-.052])}
  P.cuon=[mesh(dat(rbox(.72,.72,.005,.12,.0015),0,-.22,-.044),M_(0x1b2124,0,.55)),{...mesh(tube(p,.0068,6),COP),phat:(w,tl)=>w*.28*(1+S(tl*5))},mesh(cat(dat(rbox(.05,.26,.003,.01,.001),.0,.2,-.045),dat(rbox(.14,.06,.006,.01,.002),0,.33,-.045)),M_(0xc9792c,0,.45)),
   mesh(cat(...[0,1,2].map(i=>dat(khung(.8+i*.03,.8+i*.03,.003,.15,.007,.001),0,-.22,-.046))),COP)]}
 // nắp lưng
 {const cx_=-.26;P.lung=[mesh(dat(rbox(.952,1.992,.01,.142,.004),0,0,-.056),SAN),mesh(dat(rbox(.27,.77,.016,.13,.005),cx_,.55,-.066),M_(0xc23f1f,0,.2)),
  mesh(cat(...[.8,.55,.3].map((y,i)=>{const r=i===1?.116:.104;return xf(cat(lathe([[r-.012,.07],[r,.07],[r,.08],[r-.004,.084],[r-.012,.08],[r-.012,.07]],56)),mul(T(cx_,y,0),RY(PI)))})),KH),
  mesh(cat(...[.8,.55,.3].map((y,i)=>xf(lathe([[0,.0745],[i===1?.104:.092,.0745],[i===1?.104:.092,.072]],48),mul(T(cx_,y,0),RY(PI))))),DEN),mesh(xf(lathe([[0,.062],[.032,.062],[.034,.066],[.03,.07],[0,.071]],28),mul(T(-.05,.72,0),RY(PI))),M_(0xfff3cf,0,.2,{emi:.12}))]}
 return P}};
