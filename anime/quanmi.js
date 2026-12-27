// QUÁN MÌ BÒ ĐÀI LOAN, TỐI MƯA
const FTQ='"Noto Sans CJK TC","Noto Sans TC","Noto Sans CJK SC",sans-serif';
function atlQuan(){const c=cvs(2048,2048),g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
 // bảng tên quán
 g.fillStyle='#8e1f22';g.fillRect(0,0,1500,330);g.lineWidth=16;g.strokeStyle='#f0c25a';g.strokeRect(22,22,1456,286);g.fillStyle='#ffe08a';g.font=`900 210px ${FTQ}`;g.fillText('阿明牛肉麵',750,172);
 // thẻ gỗ thực đơn: chữ dọc
 [['牛肉麵','150'],['滷肉飯','40'],['水餃','60'],['貢丸湯','35'],['燙青菜','50'],['酸辣湯','45']].forEach(([a,b],i)=>{const x=i*200;g.fillStyle='#f1dcae';g.fillRect(x,350,190,560);g.strokeStyle='#8a5a30';g.lineWidth=12;g.strokeRect(x+8,358,174,544);g.fillStyle='#2f1c1c';g.font=`900 112px ${FTQ}`;[...a].forEach((k,j)=>g.fillText(k,x+95,440+j*124));g.fillStyle='#c5302a';g.font='900 74px T';g.fillText(b,x+95,836);});
 // bảng đen
 g.fillStyle='#23403a';g.fillRect(0,930,800,560);g.strokeStyle='#a8713f';g.lineWidth=26;g.strokeRect(13,943,774,534);g.fillStyle='#f6f3e4';g.font=`900 88px ${FTQ}`;g.fillText('今日特餐',400,1040);g.font=`900 84px ${FTQ}`;g.fillStyle='#ffd98a';g.fillText('學生九折',400,1165);g.fillStyle='#f6f3e4';g.fillText('免費加麵',400,1285);g.strokeStyle='#ff9f8a';g.lineWidth=8;g.beginPath();g.moveTo(180,1360);g.quadraticCurveTo(400,1400,620,1352);g.stroke();
 // chai tương
 g.fillStyle='#c5302a';g.fillRect(820,930,200,260);g.fillStyle='#ffe9b8';g.fillRect(820,990,200,130);g.fillStyle='#c5302a';g.font=`900 84px ${FTQ}`;g.fillText('辣',920,1058);return c;}
const DEN_Q=[-.05,2.22,2.55];
function luoiQuan(){const L=new Luoi(),x0=-2.2,x1=2.2,Z=4.7,H_=3.1,W1='#d8c3a0',W2='#a9c4b4';
 // tường sau có cửa ra phố bên trái
 const c0=-2.0,c1=-.62,cy=2.15;L.hop(c1,1.15,Z,x1,H_,Z+.14,W1,1);L.hop(c1,0,Z,x1,1.15,Z+.14,W2,.5);L.hop(x0,0,Z,c0,H_,Z+.14,W1,1);L.hop(c0,cy,Z,c1,H_,Z+.14,W1,1);L.hop(c1,1.13,Z-.02,x1,1.18,Z,'#8a4a34',3);
 L.hop(x0-.1,0,.2,x0,H_,Z+.1,W1,1);L.hop(x1,0,.2,x1+.1,H_,Z+.1,W1,1);L.hop(x0,H_,.2,x1,H_+.1,Z,'#8d745c',3);L.hop(x0,-.1,.2,x1,0,Z+1.6,'#d9a07a',.3);
 for(const z of[1.2,2.2,3.2,4.2])L.hop(x0,H_-.12,z,x1,H_,z+.12,'#5d3d2c',3);
 for(const[a,b,c,d]of[[c0-.06,0,c0+.02,cy],[c1-.02,0,c1+.06,cy],[c0-.06,cy,c1+.06,cy+.08]])L.hop(a,b,Z-.05,c,d,Z+.18,'#6b3a28',3);L.hop(-1.34,0,Z+.04,-1.29,cy,Z+.09,'#6b3a28',3);L.hop(c0,1.0,Z+.04,c1,1.04,Z+.09,'#6b3a28',3);
 for(let i=0;i<4;i++){const a=c0+.03+i*.342;L.vai(a,a+.325,1.68,2.13,Z-.10,.012,1.5,'#b5322c',0);}L.hop(c0-.05,2.12,Z-.12,c1+.05,2.15,Z-.09,'#4a2a20');
 // bảng tên, thực đơn, bảng đen
 L.hop(-.42,2.38,Z-.05,1.95,2.90,Z,'#6b2020',0,{u:uv(0,0,1500,330)});for(let i=0;i<6;i++)L.hop(-.40+i*.235,1.50,Z-.03,-.19+i*.235,2.14,Z,'#8a5a30',0,{u:uv(i*200,350,190,560)});L.hop(1.18,1.42,Z-.03,2.05,2.02,Z,'#8a5a30',0,{u:uv(0,930,800,560)});
 // quầy
 L.hop(.22,0,3.30,2.2,.74,3.78,'#b8483a',.5,{b:1});L.hop(.16,.74,3.24,2.2,.80,3.84,'#c98c50',3,{b:1});L.hop(.22,.0,3.28,2.2,.09,3.30,'#5a2a26');
 // nồi nước dùng, vá
 L.tien(1.52,.80,3.53,[[.30,0],[.315,.03],[.315,.40],[.335,.41],[.335,.435],[.29,.435]],['#8f98ab','#b9c0cc','#d9dde4','#d9dde4','#9aa2b4'],0,{n:44});L.tien(1.52,.80,3.53,[[.29,.39],[0,.39]],'#a8562a');L.mem(1.42,1.195,3.47,.055,.02,.04,'#7a3a22',0,.8);L.mem(1.60,1.195,3.56,.06,.02,.05,'#7a3a22',0,.8);L.mem(1.52,1.20,3.40,.05,.012,.03,'#6aa84a',0,.9);for(const k of[-1,1])L.hop(1.52+k*.33-.03,1.08,3.49,1.52+k*.33+.03,1.11,3.57,'#6b7286');L.b.push([[1.26,.8,3.3],[1.78,1.22,3.77]]);
 // chồng bát, ống đũa, chai tương
 for(let i=0;i<5;i++)L.tien(.98,.80+i*.042,3.60,[[.045,0],[.115,.07],[.12,.072],[.108,.072]],['#fbf6ec','#d4372e','#fbf6ec'],0,{n:30});
 L.tien(.40,.80,3.42,[[.052,0],[.055,.15],[.045,.15]],'#7a4a2a');for(let i=0;i<8;i++){const a=i*.8;L.hop(.40+Math.cos(a)*.026-.004,.86,3.42+Math.sin(a)*.026-.004,.40+Math.cos(a)*.026+.004,1.04+.02*(i%3),3.42+Math.sin(a)*.026+.004,i%2?'#e0b070':'#c98b4c');}
 L.tien(.60,.80,3.40,[[.045,0],[.045,.13],[.018,.17],[.018,.21],[0,.21]],['#c5302a','#c5302a','#f2f2ea','#f2f2ea'],0,{n:22});
 // kệ sau quầy
 L.hop(.55,1.22,4.42,2.15,1.26,Z,'#8a5a30',3);const R=sr(5);for(let x=.62;x<2.08;x+=.155){const k=R(),h=.14+R()*.06;L.tien(x,1.26,4.55,[[.052,0],[.055,h],[.035,h+.02],[.04,h+.045],[0,h+.045]],[['#d98a3a','#7fae5a','#c5463a','#e8d9a8'][(k*4)|0],'#efe6d4','#8a4a34','#8a4a34'],0,{n:18});}
 // bàn ghế
 const ban=(x,z)=>{L.hop(x-.44,.58,z-.32,x+.44,.63,z+.32,'#d0935a',3,{b:1});for(const a of[-.38,.33])for(const b of[-.27,.22])L.hop(x+a,0,z+b,x+a+.05,.58,z+b+.05,'#7a4a2a',3);};const ghe=(x,z)=>{L.tien(x,.34,z,[[0,0],[.15,0],[.155,.03],[.15,.05],[0,.05]],'#d8392f',0,{n:30});for(const[a,b]of[[-.1,-.1],[.08,-.1],[-.1,.08],[.08,.08]])L.hop(x+a,0,z+b,x+a+.025,.34,z+b+.025,'#a8221f');L.b.push([[x-.13,.33,z-.13],[x+.13,.39,z+.13]]);};
 ban(-1.35,3.55);ghe(-1.75,3.0);ghe(-1.05,3.0);ban(1.42,2.15);ghe(.78,2.25);ghe(1.30,1.62);
 for(const[x,z]of[[-1.35,3.55],[1.42,2.15]]){L.tien(x+.28,.63,z+.12,[[.045,0],[.048,.13],[.04,.13]],'#7a4a2a',0,{n:20});for(let i=0;i<6;i++){const a=i*1.05;L.hop(x+.28+Math.cos(a)*.022-.004,.68,z+.12+Math.sin(a)*.022-.004,x+.28+Math.cos(a)*.022+.004,.84,z+.12+Math.sin(a)*.022+.004,'#e0b070');}L.hop(x-.36,.63,z+.02,x-.20,.72,z+.14,'#5f9ab0');L.hop(x-.31,.72,z+.06,x-.25,.745,z+.10,'#fbfbf4');}
 L.tien(-1.42,.63,3.42,[[.05,0],[.125,.085],[.13,.088],[.115,.088]],['#fbf6ec','#d4372e','#fbf6ec'],0,{n:30});L.tien(-1.42,.63,3.42,[[.115,.07],[0,.07]],'#e8a24a');
 // đèn lồng đỏ, đèn chính
 const long=(x,y,z,s)=>{L.mem(x,y,z,.17*s,.145*s,.17*s,'#f2452f',6,1);for(const k of[-1,1])L.tien(x,y+k*.14*s-(k<0?.02:0),z,[[.07*s,0],[.07*s,.03]],'#f0c25a',0,{n:18});L.hop(x-.004,y+.16*s,z-.004,x+.004,H_,z+.004,'#3a2420');L.hop(x-.012,y-.30*s,z-.012,x+.012,y-.15*s,z+.012,'#f0c25a');};long(-1.55,2.52,3.2,1);long(1.35,2.55,3.05,1);long(-.75,2.62,3.9,.8);long(2.0,2.6,4.0,.8);
 L.tien(-.05,2.18,2.55,[[.24,0],[.10,.15],[.03,.18]],['#f7c25a','#e89a3c'],6);L.tien(-.05,2.185,2.55,[[0,0],[.22,0]],'#fff3c4',6);L.hop(-.056,2.36,2.544,-.044,H_,2.556,'#3a2420');
 return L;}
let Q_;function chuanBiQuan(){const N=new Nguoi3D(W,H),pho=phoDem(),mo=b=>{const r=cvs(1700,1700),g=r.getContext('2d');g.filter=`blur(${b}px)`;g.drawImage(pho,0,0);return r;};
 Q_={N,P:new Phong(N,luoiQuan(),atlQuan(),DEN_Q),ngoai:mo(3),ngoaiM:mo(14),cua:[-2.0,2.15,-.62,0,4.72],neo:1,mua:1,cw:[-1.3,1.2,4.9],cs:.8,sang:2.3,giot:[...Array(80)].map((_,i)=>{const R=sr(i+500);return[R(),R(),R(),R()];}),
  ao:{nam:aoNguoi(0),nam_lam:aoNguoi(0),me:aoVai('me'),chu_quan:aoVai('chu')},L:[-.35,.72,-.60],MS:[1.0,.93,.82],MB:[.78,.66,.92],RIM:[1,.62,.40],RD:[.75,.5,.45],
  quang:[[-.05,2.2,2.55,1.5,'255,196,110'],[-1.55,2.52,3.2,.75,'255,90,60'],[1.35,2.55,3.05,.75,'255,90,60'],[-.75,2.62,3.9,.6,'255,90,60']],hoi:[[1.52,1.24,3.53,2.6]]};
 chuanBi();Q_.N2=L_.N;Q_.N2.anh(Q_.N2.tS,Q_.ao.me);}
const BE={ikT:[-.12,.21,.36,-.9,-.5,-.1],ikP:[.12,.21,.36,.9,-.5,-.1],hc:4};
const TM=16.2;
function veQ(t){const g=G0;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const a=Math.floor(t*12+.001)/12,N=Q_.N;
 if(t<4.2){ // mẹ ở quê gọi sang
  const u=t/4.2,cam={x:tr(-.05,.08,u),y:tr(.98,1.04,u),z:0,f:tr(1640,1760,mem(u)),hor:1010},noi=a>.6&&a<3.3;nen(g,cam,{dx:860});co(g,cam,t,2.75,30,{cao:.8});bongDat(g,cam,.0,2.7,.32);
  const d=dang({yaw:Math.PI-.34,x:0,y:-.02,z:2.7,sc:.95,than:[.05,0,Math.sin(a*1.7)*.012],dau:[.02+Math.sin(a*3.1)*.02,.05,.06+Math.sin(a*1.9)*.02],tayT:[.35,.16,1.0+Math.sin(a*2.3)*.12,-.5],tayP:[0,0,0],ikP:TAI,hc:2,chanT:[.05,.03,.05],chanP:[-.05,.03,.05]});
  g.drawImage(Q_.N2.ve(cam,d,matNguoi('buon',{kieu:'me',m:noi?DOC(a):0,nx:.2,ny:-.15,nham:a>1.9&&a<2.05?1:0}),{vien:5.5,khongBaLo:1,vai:VAI.me}),0,0);co(g,cam,t,.5,2.72,{khong:1,cao:.62});canhHoa(g,t);phu(g);thoai(g,'“Nhớ ăn uống đầy đủ|nhé con!”',1560,68,mem((t-.5)/.3));thoai(g,'Ở quê',190,56,mem((t-.3)/.3)*(1-mem((t-2.6)/.3)));}
 else if(t<8.2){ // toàn cảnh quán
  const q=t-4.2,b=a-4.2,k=mem(q/4.4),cam={x:tr(.12,-.02,k),y:tr(1.42,1.32,k),z:tr(-.95,-.55,k),f:1330,hor:930},w=b*7.4,s=Math.sin(w),x=tr(.62,-.42,kep(b/4)),z=2.72;
  const nam=dang({yaw:Math.PI+.85,x,y:-.03+Math.abs(Math.cos(w))*.028,z,than:[.03,s*.05,0],dau:[.04,-.12,s*.02],tayT:[0,0,0],tayP:[0,0,0],...BE,chanT:[s*.42,0,.16+.5*kep(Math.cos(w))],chanP:[-s*.42,0,.16+.5*kep(-Math.cos(w))]});
  const chu=dang({yaw:Math.PI-.42,x:1.12,y:0,z:4.12,sc:1.06,than:[.10,0,Math.sin(b*2.6)*.02],dau:[.12,.0,Math.sin(b*2.6)*.03],tayT:[0,0,0],tayP:[0,0,0],ikT:[-.20+Math.cos(b*2.6)*.05,.40,.40+Math.sin(b*2.6)*.05,-.9,-.3,-.1],ikP:[.24,.30,.26,.9,-.5,-.1],chanT:[0,.05,0],chanP:[0,.05,0]});
  canhNha(Q_,N,g,cam,[{d:nam,vai:'nam_lam',mat:()=>matNguoi('n',{nx:-.2,ny:0})},{d:chu,vai:'chu_quan',mat:()=>matNguoi('cuoi',{kieu:'chu'})}],t,{});phuDem(g);thoai(g,'Ca làm tối|ở quán mì bò',190,58,mem((q-.4)/.3)*(1-mem((q-3.5)/.3)));}
 else if(t<12.4){ // chú đưa bát mì
  const q=t-8.2,b=a-8.2,k=mem(q/4.6),dua=mem((b-.5)/.6),noi=b>1.0&&b<3.5,cam={x:tr(.10,.16,k),y:1.24,z:.25,f:1900+k*110,hor:900};
  const nam=dang({yaw:Math.PI-1.0,x:-.36,y:0,z:3.0,than:[.04+.05*dua,0,0],dau:[.02+.05*mem((b-2.4)/.4),.18,0],tayT:[0,0,0],tayP:[0,0,0],ikT:[tr(-.22,-.13,dua),tr(.02,.24,dua),tr(.10,.40,dua),-.9,-.5,-.1],ikP:[tr(.22,.13,dua),tr(.02,.24,dua),tr(.10,.40,dua),.9,-.5,-.1],chanT:[0,.04,0],chanP:[0,.04,0]});
  const chu=dang({yaw:Math.PI+.55,x:.66,y:0,z:4.08,sc:1.08,than:[.06+.10*dua,0,0],dau:[-.02+Math.sin(b*4)*.02*(noi?1:.2),.08,.04],tayT:[0,0,0],tayP:[0,0,0],ikT:[-.12,tr(.20,.27,dua),tr(.33,.40,dua),-.9,-.5,-.1],ikP:[.12,tr(.20,.27,dua),tr(.33,.40,dua),.9,-.5,-.1],hc:4,chanT:[0,.05,0],chanP:[0,.05,0]});
  canhNha(Q_,N,g,cam,[{d:nam,vai:'nam_lam',mat:()=>matNguoi(b>1.6?'buon':'n',{nx:.3,ny:.2})},{d:chu,vai:'chu_quan',mat:()=>matNguoi(noi?'buon':'cuoi',{kieu:'chu',m:noi?DOC(b):0,nx:-.3,ny:.15})}],t,{vien:5.5});phuDem(g);thoai(g,'“Ăn đi cháu,|chú nấu riêng cho cháu đấy!”',1590,62,mem((q-.9)/.25));}
 else{ // cận mặt bên bát mì nóng
  const q=t-12.4,b=a-12.4,cu=mem((b-1.7)/.5),cam={x:-.50,y:1.20,z:.75,f:2130+q*40,hor:945};
  const d=dang({yaw:Math.PI-.22,x:-.5,y:0,z:3.0,than:[.06,0,Math.sin(b*1.8)*.008],dau:[tr(.10,-.02,cu),.05,.05],tayT:[0,0,0],tayP:[0,0,0],...BE,ikT:[-.12,.29,.34,-.9,-.4,-.1],ikP:[.12,.29,.34,.9,-.4,-.1],chanT:[0,0,0],chanP:[0,0,0]});
  canhNha(Q_,N,g,cam,[{d,vai:'nam_lam',mat:()=>matNguoi(cu>.5?'cuoi':'buon',{nx:0,ny:.7,le:kep((b-.7)/1.6)*.8})}],t,{mo:8,vien:6.5});phuDem(g);thoai(g,'Xa nhà,|vẫn có người thương mình.',1600,66,mem((q-1.0)/.4));if(q>3.3){g.globalAlpha=mem((q-3.3)/.45);g.fillStyle='#0c0618';g.fillRect(0,0,W,H);g.globalAlpha=1;}}
 return C;}
