// MỔ XẺ 3D: máy quay, bung ráp, chữ, kịch bản. Dùng chung cho máy dựng (lam.py) và trang web xem thử.
const KHO={};                                       // món đồ, mỗi tệp do/*.js thêm một món
const NEN=`uniform vec2 co;uniform float lu;vec3 bg(vec2 f){vec2 u=f/co;float d=length((u-vec2(.5,.48))*vec2(.9,1.));vec3 a=mix(vec3(.030,.170,.180),vec3(.006,.040,.048),smoothstep(.05,.72,d));if(lu<=0.)return a;
 vec3 b=mix(vec3(.010,.052,.115),vec3(.0015,.006,.018),smoothstep(.0,.62,d));vec2 g=abs(fract(f/co.x*18.)-.5),q=abs(fract(f/co.x*4.5)-.5);b+=vec3(.05,.22,.38)*(smoothstep(.47,.5,max(g.x,g.y))*.05+smoothstep(.485,.5,max(q.x,q.y))*.10)*(1.-smoothstep(.1,.6,d));return b;}
vec3 tm(vec3 c){c*=1.12;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return pow(clamp(c,0.,1.),vec3(1./2.2));}`;
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;uniform mat4 m,vp,lvp;out vec3 w,N,P,NL;out vec4 L;void main(){vec4 q=m*vec4(p,1);w=q.xyz;N=mat3(m)*n;P=p;NL=n;L=lvp*q;gl_Position=vp*q;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 w,N,P,NL;in vec4 L;uniform vec3 eye,col,ld;uniform float metal,rough,dim,alpha,emi,kinh;uniform int mode,tx;uniform vec4 o4;uniform vec2 cat;uniform sampler2DShadow sm;uniform sampler2D anh;out vec4 o;
${NEN}
float sh(vec3 n){vec3 q=L.xyz/L.w*.5+.5;q.z-=.0009+.0016*(1.-max(dot(n,ld),0.));float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(sm,vec3(q.xy+vec2(i,j)*(mode==1?.0026:.0011),q.z));return s/9.;}
float hop(vec3 d,vec3 c,float a,float r){return smoothstep(a-r*.55-.04,a+r*.25+.03,dot(d,normalize(c)));}
vec3 env(vec3 d,float r){vec3 c=mix(vec3(.035,.075,.08),vec3(.30,.40,.42),smoothstep(-.5-r*.5,.8+r*.4,d.y));float k=1./(1.+2.2*r);
 c+=vec3(1.,.95,.86)*3.2*k*hop(d,vec3(-.6,.75,.55),.86,r);c+=vec3(.75,.92,1.)*1.9*k*hop(d,vec3(.95,.15,.35),.9,r);c+=vec3(1.,.8,.6)*1.6*k*hop(d,vec3(.1,.35,-1.),.86,r);c+=vec3(.9)*.8*k*hop(d,vec3(-1.,-.1,.2),.93,r);return c;}
void main(){float mep=0.;if(cat.y!=0.){float q=cat.x+.006*sin(w.x*90.+w.z*70.)*abs(cat.y);if((w.y-q)*cat.y>0.)discard;mep=exp(-abs(w.y-q)/(.018*abs(cat.y)));}vec3 b=bg(gl_FragCoord.xy);if(mode==1){float s=1.-sh(vec3(0,1,0));float f=1.-smoothstep(1.2,3.2,length(w.xz));o=vec4(0,0,0,s*.55*f*alpha);return;}
 vec3 mau=col;float phat=emi;if(tx>0&&NL.z*(tx==2?-1.:1.)>.9){vec2 u=(P.xy-o4.xy)/(o4.zw-o4.xy);if(tx==2)u.x=1.-u.x;vec3 t=texture(anh,vec2(u.x,1.-u.y)).rgb;mau=pow(t,vec3(2.2));}else if(tx>0)phat=0.;
 vec3 n=normalize(N),v=normalize(eye-w);if(dot(n,v)<0.)n=-n;vec3 h=normalize(v+ld);float nl=max(dot(n,ld),0.),nv=max(dot(n,v),.02),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);
 vec3 f0=mix(vec3(.04),mau,metal);float a=rough*rough,a2=a*a,D=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)),k=(rough+1.)*(rough+1.)/8.,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
 vec3 F=f0+(1.-f0)*pow(1.-vh,5.),Fa=f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.);float s=nl>0.?sh(n):0.;
 float occ=mix(.55,1.,s*.5+.5);vec3 r=reflect(-v,n),bong=min(D*G,14.)*F*nl*s*vec3(1.,.95,.88)*3.4+env(r,rough)*Fa*occ;if(lu>0.)bong+=vec3(.12,.5,.85)*pow(1.-nv,3.)*.55*lu;
 vec3 c=(1.-F)*(1.-metal)*mau/3.1416*nl*s*vec3(1.,.95,.88)*3.4+(1.-metal)*mau*env(n,1.)*1.15*occ+bong;
 c+=mau*phat*(tx>0?vec3(1.):(lu>0.?vec3(1.7):vec3(3.,1.5,.6)));c+=vec3(.35,1.5,2.4)*mep*2.2;c=mix(c,b,dim);float al=alpha;if(kinh>0.)al=clamp(alpha+max(bong.r,bong.g)*kinh,0.,1.)*(1.-dim*.7);o=vec4(tm(c),al);}`;
const FN=`#version 300 es
precision highp float;out vec4 o;${NEN} void main(){float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);o=vec4(tm(bg(gl_FragCoord.xy))+(n-.5)/200.,1);}`;
function tao(v,f){const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const q=gl.createShader(t);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(q));gl.attachShader(p,q)});gl.linkProgram(p);const c={};return n=>n===0?p:n in c?c[n]:(c[n]=gl.getUniformLocation(p,n))}
const pC=tao(VS,FS),pN=tao(`#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,1.,1);}`,FN),pB=tao(VS,`#version 300 es
precision highp float;in vec3 w;uniform vec2 cat;void main(){if(cat.y!=0.&&(w.y-cat.x)*cat.y>0.)discard;}`);
const SM=2048,bong_=gl.createTexture(),fb=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,bong_);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);
for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,bong_,0);gl.drawBuffers([gl.NONE]);
// hình vẽ dán lên mặt phẳng (màn hình, mạch in, nhãn pin): vẽ bằng canvas 2D
function dan(w,h,ve,o4,mat=1){const c=document.createElement('canvas');c.width=w;c.height=h;ve(c.getContext('2d'),w,h);const t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return{t,o4,mat}}
const MONO={};function lay(id){if(!MONO[id]){const d=KHO[id],m=d.dung();for(const b of d.bo)b.m=m[b.id];d.rieng=m;MONO[id]=d}return MONO[id]}
let san_;const sanNen=()=>san_||(san_=mesh([[-6,0,6],[6,0,6],[6,0,-6],[-6,0,6],[6,0,-6],[-6,0,-6]],IV));
const LD=nrm([-.55,1.0,.75]);

// ================= KỊCH BẢN =================
const bo=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const timMon=s=>{const k=bo(s);return Object.keys(KHO).find(i=>[KHO[i].ten,...KHO[i].goi].some(x=>bo(x)===k))||Object.keys(KHO).find(i=>[KHO[i].ten,...KHO[i].goi].some(x=>k&&(k.includes(bo(x)))))};
const timBo=(d,s)=>{const k=bo(s);return d.bo.find(b=>[b.ten,...b.goi].some(x=>bo(x)===k))};
function docKB(s,o={}){const kb={ten:'',kieu:'ke',nhac:'tinh_nghich',loi:[],bao:[],bai:'',canh:[],mon:''};let giong=o.giongKe||'Adam bựa',bai=0,cuoi=null;const dong=[];
 for(const[i,l0]of s.replace(/\r/g,'').split('\n').entries()){if(bai){if(!/^\s*```/.test(l0))kb.bai+=l0.trim()+'\n';continue}const l=l0.replace(/[*#`]/g,'').trim();if(!l)continue;const m=l.match(/^([^:]{1,40}):\s*(.*)$/);
  if(!m){kb.bao.push(`Dòng ${i+1}: thiếu dấu hai chấm, máy bỏ qua "${l.slice(0,40)}"`);continue}const k=bo(m[1]),v=m[2].trim();
  if(k==='ten')kb.ten=v;else if(k==='do'||k==='mon'||k==='mon do'){kb.mon=timMon(v)||'';if(!kb.mon)kb.bao.push(`Dòng ${i+1}: chưa có món "${v}" trong kho`)}
  else if(k==='kieu'){kb.nguon=/nguon goc|lich su/.test(bo(v))}else if(k==='giong'){if(!o.giongKe&&v)giong=v}else if(k==='mo dau'||k==='trang thai')kb.tt=bo(v);else if(k==='nhac')kb.nhac=bo(v).replace(/ /g,'_');else if(k==='bai dang'){bai=1;kb.bai=v?v+'\n':''}else dong.push([i+1,k,m[1].trim(),v])}
 if(!kb.mon){kb.mon='dien_thoai';if(!/thiếu|chưa có món/.test(kb.bao.join()))kb.bao.push('Thiếu dòng ĐỒ:, máy lấy tạm điện thoại')}
 const d=KHO[kb.mon];let doan=0;
 for(const[n,k,goc,v]of dong){let loai={mo:'mo',bung:'bung',rap:'rap',ket:'ket'}[k],b=null;if(!loai){b=timBo(d,goc);if(!b){kb.bao.push(`Dòng ${n}: ${d.ten} không có bộ phận "${goc}"`);continue}loai='xem'}
  const thu={mo:0,bung:1,xem:2,rap:3,ket:4}[loai];if(thu<doan){kb.bao.push(`Dòng ${n}: ${goc} viết sai thứ tự, phải là MỞ, BUNG, các bộ phận, RÁP, KẾT`);continue}doan=thu;
  const[loi,to]=v.split('|').map(x=>x.trim());if(!loi)continue;if(loi.split(/\s+/).length>30)kb.bao.push(`Dòng ${n}: câu dài quá 30 chữ, nên cắt đôi`);const c={loi,giong,loai,bo:b&&b.id,to:to||'',dong:n};
  if(kb.nguon&&to){for(const x of to.split(';').map(x=>x.trim()).filter(Boolean)){const k=bo(x);if(/^\d{4}$/.test(x))c.nam=x;else if(k==='hom nay')c.vat='nay';else if(k==='hien vat')c.hien=1;else if(k==='hut vao')c.hut=1;else{const v=timVat(x);if(v)c.vat=v;else kb.bao.push(`Dòng ${n}: chưa có vật cổ "${x}" trong kho`)}}c.to=''}
  kb.loi.push(c)}
 if(!kb.ten)kb.ten='Bên trong '+d.ten+' có gì?';kb.bai=kb.bai.trim();
 if(kb.loi.length&&!kb.loi.some(l=>l.loai==='xem'))kb.bao.push('Chưa có câu nào nói về bộ phận');return kb}

let TL_=null;var ENV_=null;
// nói nhiều câu về một bộ phận: mỗi câu đổi một góc máy, để hình không đứng yên quá lâu
let NG_=0;const goc=(k,e,ga,pt,z=1,them=0)=>{const g=(NG_?[[1,0,.8],[.92,.34,.62],[.97,-.28,.85],[.9,.2,.7]]:[[1,0,1],[.74,.5,.8],[.62,-.35,1.15],[.86,.25,.7]])[Math.max(0,k)%4];return[pt[1],e.d*g[0]*z,ga+g[1]+them,e.p*g[2],pt[0],pt[2]]};
const doiGoc=(g,L,e,ga,pt)=>g.i.slice(1).flatMap((i,k)=>{const t=L.noi[i].t;return[[t-.12,...goc(k,e,ga,pt,.97,.04)],[t+.45,...goc(k+1,e,ga,pt)]]});
function dungKB(kb,dai){if(KHO[kb.mon].phim)return dungPhim(kb,dai);NG_=kb.nguon?1:0;const d=lay(kb.mon),n=d.bung.length,L={kb,d,cau:[],xem:[],am:[],noi:[]};let t=.35;
 const nhom=[];kb.loi.forEach((l,i)=>{const c=nhom[nhom.length-1];c&&c.loai===l.loai&&c.bo===l.bo?c.i.push(i):nhom.push({loai:l.loai,bo:l.bo,i:[i]})});
 for(const x of['bung','rap','ket'])if(!nhom.some(g=>g.loai===x)){const g={loai:x,i:[]},v=['mo','bung','xem','rap','ket'].indexOf(x);let k=nhom.findIndex(q=>['mo','bung','xem','rap','ket'].indexOf(q.loai)>v);nhom.splice(k<0?nhom.length:k,0,g)}
 const bungD=.75+(n-1)*.11+1,rapD=.7+n*.28+.45;
 for(const g of nhom){const a=g.t0=g.loai==='mo'?0:t;if(g.loai==='xem')t+=.3;if(g.loai==='bung')t+=.15;
  for(const i of g.i){L.noi[i]={t};L.cau.push({a:t,b:t+dai[i],g,i,c:kb.loi[i]});t+=dai[i]+.22}
  const it={mo:2.4,bung:bungD+1.9,xem:2.5,rap:rapD+1.15,ket:3.2}[g.loai];t=Math.max(t+(g.loai==='xem'?.12:.05),a+it);g.t1=t;
  if(g.loai==='bung')L.tB=a;if(g.loai==='rap')L.tR=a;if(g.loai==='xem')L.xem.push(g);if(g.loai==='ket')L.tK=a}
 L.T=t+.5;{const c=L.cau[L.cau.length-1];if(c&&c.g.loai==='ket')c.b=L.T+1}L.tX=L.xem.length?L.xem[0].t0:L.tR;L.tA=L.tR+.7;L.tAE=L.tA+(n-1)*.28+.6;L.n=n;L.tN=Math.max(L.tAE+.05,L.tK-1.1);   // tN: dựng món đồ đứng lại
 // máy quay
 const s=d.stack,ys=d.bo.map(b=>b.y),tr=Math.max(...ys),du=Math.min(...ys,d.than?d.than.day:9),kd=(d.r||1)*2*S(s.p)*.8,cao=tr-du+kd+.25,D=cao/(1330/1920)/.4987,tam=(tr+du)/2+.05*cao;
 const q=L.cam=[[0,d.dau.y,d.dau.d*1.05,d.dau.g[0],.1],[Math.max(1,L.tB-.05),d.dau.y,d.dau.d,d.dau.g[1],.12],[L.tB+1.5,tam,D*.97,s.g-.06,s.p],[L.tB+2.6,tam,D,s.g,s.p],[L.tX-.05,tam,D,s.g+.06,s.p]].map(x=>[...x,0,0]);
 for(const g of L.xem){const b=d.bo.find(x=>x.id===g.bo),e=b.xem,pt=[b.tam[0]+(b.x||0),b.y+(e.y||0),-b.tam[1]];g.b=b;const ga=e.g??s.g;
  q.push([g.t0+.85,pt[1],e.d,ga,e.p,pt[0],pt[2]],...doiGoc(g,L,e,ga,pt),[g.t1-.05,...goc(g.i.length-1,e,ga,pt,.95,.06)]);g.pt=pt;g.ga=ga;g.e=e}
 const ke=kb.nguon?[-.3,.26]:d.ket,kd2=kb.nguon?1.34:1;q.push([L.tR+.9,tam,D,s.g,s.p,0,0],[L.tAE-.3,tam*.5,D*.92,s.g-.15,s.p*.85,0,0],[L.tN+1.35,d.dau.y,d.dau.d*1.04*kd2,ke[0],.12,0,0],[L.T-.8,d.dau.y,d.dau.d*kd2,ke[1]-.05,.1,0,0],[L.T,d.dau.y+.002,d.dau.d*kd2,ke[1],.1,0,0]);
 // tiếng động
 const am=(ten,t,to)=>L.am.push({ten,t,to});am('vut',L.tB+.1,.9);d.bung.forEach((_,i)=>am('vut_nhe',L.tB+.75+i*.11,.55));L.xem.forEach(g=>{am('vut_nhe',g.t0+.05,.8);am('bup',g.t0+.5,.45)});am('vut',L.tR,.7);
 for(let i=0;i<n;i++)am('lach',L.tA+i*.28+.42,.75);am('vut',L.tN+.1,.7);am('dau',L.tN+1.1,.45);am('ting',L.tN+1.5,.7);
 if(d.am)d.am(L,am);if(kb.nguon)lichNguon(L,am);L.shots=[];L.canh=d.nen?d.nen(L):[];TL_=L;return L}

// ================= KIỂU NGUỒN GỐC: vật cổ hiện ra, rồi biến thành linh kiện hôm nay =================
const QUET=.95;let vong_=null;
function lichNguon(L,am){L.nam=[];for(const g of L.xem){g.gd=[];g.i.forEach((i,j)=>{const c=L.kb.loi[i],t=j?L.noi[i].t-.15:g.t0+.35;if(c.nam)L.nam.push({t,so:c.nam});if(c.vat==='nay'&&!c.nam)L.nam.push({t,so:'nay'});if(c.vat&&(!g.gd.length||g.gd[g.gd.length-1].vat!==c.vat)){if(g.gd.length)g.gd[g.gd.length-1].het=t;g.gd.push({t,vat:c.vat});am('quet',t,.9);if(c.nam||c.vat==='nay')am('so',t,.5)}});
  if(!g.gd.length)g.gd.push({t:g.t0+.35,vat:'nay'});const n=g.gd.find(x=>x.vat==='nay');g.nay=n?n.t:null}
 const ds=[...new Set(L.xem.map(g=>g.gd.find(x=>x.vat!=='nay'&&!VAT[x.vat].rung)).filter(Boolean).map((x,i,a)=>x.vat))].slice(0,4);
 L.xem.forEach((g,i)=>{const v=g.gd.filter(x=>x.vat!=='nay').map(x=>x.vat);if(v.includes('tau')&&ds.includes('may_anh'))ds[ds.indexOf('may_anh')]='tau'});
 for(const c of L.cau){if(c.c.hien)L.hien={t:c.a,dai:c.b-c.a,ds};if(c.c.hut)L.hut=c.a+(c.b-c.a)*.45}
 if(L.hien){ds.forEach((_,i)=>am('bup',L.hien.t+L.hien.dai*i/4,.7));if(!L.hut)L.hut=L.hien.t+L.hien.dai+.6;am('vut',L.hut+.2,1);am('ting',L.hut+.95,.8)}}
function veNguon(st,them,tong,FW,eye,tgt){const{t,L}=st,ma=(m,s)=>mul(m,[s,0,0,0,0,s,0,0,0,0,s,0,0,0,0,1]);
 const dat_=(id,m,s,dim,cat)=>{for(const q of layVat(id).m){const k=ma(m,s);them(q,q.cu?q.cu(k,t):k,dim,{sau:q.mat.kinh?1:0,al:q.mat.al,emi:q.phat?q.phat(t):0,cat})}};
 if(!vong_)vong_=[mesh(xf(cat(ring(1.0,0,.008,96),ring(1.12,0,.004,96)),RX(-PI/2)),M(0x4fd8ff,0,.5,{emi:.8})),mesh(xf(cat(...[...Array(24)].map((_,i)=>xf(rbox(.05,.008,.004,.001,.001),mul(RZ(i*PI/12),T(1.06,0,0))))),RX(-PI/2)),M(0x4fd8ff,0,.5,{emi:1}))];
 for(const g of L.xem){const w=FW[g.bo]||0;if(!w)continue;const pt=g.pt,d=g.e.d,R=d*.098,y0=pt[1]-.17*d,y1=pt[1]+.17*d,lv=x=>mix(y0,y1,em(0,QUET,t-x));
  const de=T(pt[0],pt[1]-.118*d,pt[2]);vong_.forEach((q,i)=>them(q,ma(mul(de,RY(i?t*.5:0)),d*.088),1-w));
  for(const x of g.gd){if(x.vat==='nay'||t<x.t||x.het&&t>x.het+QUET)continue;const v=layVat(x.vat),c=t<x.t+QUET?[lv(x.t),1]:x.het&&t>x.het?[lv(x.het),-1]:null;
   let m=mul(T(pt[0]+(v.rung?.004*d*S(t*83):0),pt[1]-.02*d,pt[2]),mul(RY(g.ga+v.g+.3*S((t-x.t)*.55-.4)),RX(-Math.max(0,Math.abs(g.e.p)*.8-.26)*.75)));dat_(x.vat,m,R,1-w,c&&[c[0],c[1]*Math.max(1,d/2.4)])}}
 // bốn vật quanh máy lúc kết, rồi bị hút vào trong
 if(L.hien&&t>L.hien.t-.1){const f=nrm(sub(eye,tgt)),r=nrm(crs([0,1,0],f)),u=crs(f,r),ga=Math.atan2(f[0],f[2]);st.nhan=[];L.hien.ds.forEach((id,i)=>{const a=L.hien.t+L.hien.dai*i/L.hien.ds.length,v=nay((t-a)/.6)*(t>a?1:0),h=em(L.hut+i*.09,L.hut+i*.09+.75,t),k=v*(1-h);if(k<=.01)return;const x=(i%2?1:-1)*.9*(1-h),y=(i<2?.56:-.5)*(1-h),p=[0,1,2].map(j=>r[j]*x+u[j]*y+f[j]*(.25-.1*h));dat_(id,mul(T(...p),RY(ga+layVat(id).g+.25*S(t*.8+i))),.25*k,0);st.nhan.push({ten:layVat(id).nho,p:[0,1,2].map(j=>p[j]-u[j]*.36),al:cl(k*1.4-.4)*(1-em(0,.2,t-L.hut))})})}}
let luoi_=null;function luoiCham(st,them,m){const L=st.L,g=L.xem.find(x=>x.bo==='man');if(!g||g.nay==null)return;const t=st.t-g.nay-QUET-.1,w=em(0,.5,t)*(1-em(g.t1-.1,g.t1+.3,st.t));if(w<=0)return;
 if(!luoi_){const o=[];for(let i=1;i<9;i++)o.push(...tube([[-.462+i*.1027,-.96,.05],[-.462+i*.1027,.96,.05]],.0018,4));for(let i=1;i<18;i++)o.push(...tube([[-.45,-.98+i*.109,.05],[.45,-.98+i*.109,.05]],.0018,4));luoi_=[mesh(o,M(0x59e0ff,0,.5,{emi:1.1})),mesh(ring(1,0,.045,72),M(0xc9f6ff,0,.5,{emi:1.6}))]}
 them(luoi_[0],m,1-w*.8);const D=[[.1,.25],[-.18,-.2],[.16,-.45]];for(let k=0;k<3;k++){const n=Math.floor(st.t/1.1),u=(st.t/1.1)%1-k*.18;if(u<0)continue;const[x,y]=D[n%3],s=.03+u*.34;them(luoi_[1],mul(m,mul(T(x,y,.056),[s,0,0,0,0,s,0,0,0,0,s*.4,0,0,0,0,1])),1-w*(1-u)*.95)}}
// ================= VẼ MỘT KHUNG HÌNH =================
function mayQuay(q,t){let i=0;while(i<q.length-2&&t>q[i+1][0])i++;const a=q[i],b=q[i+1];let u=cl((t-a[0])/(b[0]-a[0]));const giu=Math.abs(a[1]-b[1])<.001&&Math.abs(a[5]-b[5])<.001;if(!giu)u=u*u*(3-2*u);return[1,2,3,4,5,6].map(k=>k===2?a[2]*Math.pow(b[2]/a[2],u):mix(a[k],b[k],u))}
function xepCho(t){const L=TL_,W={};let tong=0;for(const g of L.xem){const w=em(g.t0,g.t0+.65,t)*(1-em(g.t1,g.t1+.65,t));if(w>0){W[g.bo]=Math.max(W[g.bo]||0,w);tong+=w}}return{W,tong:Math.min(1,tong)}}
const chu=(s,w)=>`${w} ${s}px T`;
function xuong(s,rong){const r=[];let l='';for(const w of s.split(/\s+/)){if(l&&cx.measureText(l+' '+w).width>rong){r.push(l);l=w}else l=l?l+' '+w:w}if(l)r.push(l);return r}
function canBang(s,rong){let r=xuong(s,rong);if(r.length>1){let a=rong*.45,b=rong;for(let i=0;i<9;i++){const m=(a+b)/2;xuong(s,m).length>r.length?a=m:b=m}r=xuong(s,b)}return r}
function chuNoi(c,co,rong,dong){cx.font=chu(co,700);const r=canBang(c.c.loi,rong);if(r.length<=dong)return[{r,a:c.a,b:c.b}];
 // câu dài: tách thành vài đợt chữ, chia giờ theo số chữ
 const k=Math.ceil(r.length/dong),W=c.c.loi.split(/\s+/),o=[];let i=0,t=c.a;for(let j=0;j<k;j++){let e=j===k-1?W.length:Math.round(W.length*(j+1)/k);for(let z=0;z<3&&j<k-1;z++)if(/[,.;:?!]$/.test(W[e-1-z]||'')){e-=z;break}const p=W.slice(i,e);const dt=(c.b-c.a)*p.length/W.length;o.push({r:canBang(p.join(' '),rong),a:t,b:t+dt});t+=dt;i=e}return o}
const NGA='#f6ecd6';let CAM='#ff7a4f',NHAT='#cfe0df';
function veHinh(items,VP,eye,ng,san){
 // bóng đổ
 const LVP=mul(ortho(4.3,2,24),look([LD[0]*12,LD[1]*12-.4,LD[2]*12],[0,-.4,0],[0,1,0]));
 gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(pB(0));gl.uniformMatrix4fv(pB('vp'),false,LVP);
 for(const q of items){if(q.bo||q.q.mat.kinh)continue;gl.uniformMatrix4fv(pB('m'),false,q.m);gl.uniform2fv(pB('cat'),q.cat||[0,0]);gl.bindVertexArray(q.q.vao);gl.drawArrays(gl.TRIANGLES,0,q.q.n)}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,bong_);gl.viewport(0,0,G3.width,G3.height);gl.disable(gl.BLEND);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.disable(gl.DEPTH_TEST);gl.useProgram(pN(0));gl.uniform2f(pN('co'),G3.width,G3.height);gl.uniform1f(pN('lu'),ng?1:0);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
 const u=pC;gl.useProgram(u(0));gl.uniform2f(u('co'),G3.width,G3.height);gl.uniform1f(u('lu'),ng?1:0);gl.uniform1i(u('sm'),0);gl.uniform1i(u('anh'),1);gl.uniformMatrix4fv(u('vp'),false,VP);gl.uniformMatrix4fv(u('lvp'),false,LVP);gl.uniform3fv(u('eye'),eye);gl.uniform3fv(u('ld'),LD);
 const ve=q=>{const m=q.q.mat,x=q.q.dan;gl.uniformMatrix4fv(u('m'),false,q.m);gl.uniform2fv(u('cat'),q.cat||[0,0]);gl.uniform3fv(u('col'),m.col);gl.uniform1f(u('metal'),m.metal);gl.uniform1f(u('rough'),m.rough);gl.uniform1f(u('dim'),q.dim);gl.uniform1f(u('alpha'),q.al??1);gl.uniform1f(u('kinh'),m.kinh||0);gl.uniform1f(u('emi'),q.emi||m.emi||0);gl.uniform1i(u('tx'),x?x.mat:0);
  if(x){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,x.t);gl.uniform4fv(u('o4'),x.o4)}gl.bindVertexArray(q.q.vao);gl.drawArrays(gl.TRIANGLES,0,q.q.n)};
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1i(u('mode'),1);if(san)ve({q:sanNen(),m:T(0,san.y,0),dim:0,al:san.al});gl.uniform1i(u('mode'),0);
 gl.depthMask(true);gl.disable(gl.BLEND);items.filter(q=>!q.sau).forEach(ve);
 gl.enable(gl.BLEND);gl.depthMask(false);const xa=q=>{const c=app(VP,app(q.m,q.q.giua).slice(0,3));return -c[3]};items.filter(q=>q.sau).sort((a,b)=>xa(a)-xa(b)).forEach(ve);gl.depthMask(true);
}
function veKB(t){if(TL_.phim)return vePhim(t);const L=TL_,d=L.d,B=d.bo,{W:FW}=xepCho(t),tong=Object.values(FW).reduce((a,b)=>a+b,0);
 const ngua=em(L.tB,L.tB+1.3,t)*(1-em(L.tN,L.tN+1.1,t));
 const[ty,kc,ga,pi,tx,tz]=mayQuay(L.cam,t),tgt=[tx,ty,tz],eye=[tgt[0]+kc*CO(pi)*S(ga),ty+kc*S(pi),tgt[2]+kc*CO(pi)*CO(ga)];
 const VP=mul(persp(28*PI/180,MW/MH,.4,60),look(eye,tgt,[0,1,0])),dauM=RX(-PI/2*ngua);
 const tach=i=>{const x=nay((t-(L.tB+.75+i*.11)))*(1-em(0,.55,t-(L.tA+(L.n-1-i)*.28)));return x};
 const st={t,L,ngua,tach,FW},items=[],them=(q,m,dim,o={})=>{if(dim<.985)items.push({q,m,dim,...o})};
 const ng=L.kb.nguon,gN=k=>ng&&L.xem.find(g=>g.bo===k),mo=k=>{if(!ng)return cl(tong-(FW[k]||0))*.88;const g=gN(k);return FW[k]&&g&&(g.nay==null||t<g.nay)&&t<g.t1?cl(tong*1.02):cl((tong-(FW[k]||0))*1.02)};                 // mờ đi khi đang nói về món khác
 const vt={};for(const b of B){const i=d.bung.indexOf(b.id),k=tach(i<0?d.bung.indexOf(b.theo):i);let ho=0;for(const id in FW){const f=B.find(x=>x.id===id);if(f===b||Math.abs(f.y-b.y)<.02)continue;const len=b.y>f.y,duoi=f.xem.p<0;ho+=FW[id]*(len?(duoi?.35:f.xem.ho??1):-(duoi?1.6:f.xem.ho2??.35))}
  const w=FW[b.id]||0,tg=L.xem.find(g=>g.bo===b.id),tl=tg?t-tg.t0:0;let m=mul(dauM,T((b.x||0)*k,0,(b.y-b.z)*k+ho));
  if(b.xem.lat&&w>0){const[a,c]=b.tam;m=mul(m,mul(T(a,c,b.z),mul(RY(PI*w),T(-a,-c,-b.z))))}
  if(d.dong)m=d.dong(b.id,m,w,tl,st)||m;vt[b.id]=m;const gn=gN(b.id),cat_=gn&&gn.nay!=null&&t>=gn.nay&&t<gn.nay+QUET?[mix(gn.pt[1]-.17*gn.e.d,gn.pt[1]+.17*gn.e.d,em(0,QUET,t-gn.nay)),Math.max(1,gn.e.d/2.4)]:null;if(ng&&b.id==='man')luoiCham(st,them,m);
  for(const q of b.m){let mm=m;if(q.tach)mm=mul(mm,T(q.tach[0]*w,q.tach[1]*w,q.tach[2]*w));if(q.cu)mm=q.cu(mm,w,tl,t,st)||mm;if(q.nhieu&&st.nhoe>1){for(let j=0;j<6;j++)them(q,mul(m,RZ(-(j/6-.5)*st.nhoe*.08)),0,{al:j?.27:.4,sau:1,bo:j%3})}else them(q,mm,mo(b.id),{sau:q.mat.kinh?1:0,al:q.mat.al,emi:q.phat?q.phat(w,tl,t,st):0,cat:cat_})}}
 if(ng)veNguon(st,them,tong,FW,eye,tgt);
 let sanY=d.san;const rot=em(L.tB-.1,L.tB+1.3,t)*(1-em(L.tN,L.tN+1.15,t));if(d.than){const dy=(d.than.y-d.than.y0)*rot;them_than(dy)}else sanY=mix(d.san,Math.min(...B.map(b=>b.y))-.75,rot);
 function them_than(dy){sanY=d.san+dy;for(const q of d.rieng.than)them(q,T(0,dy,(d.than.z||0)*rot),cl(tong)*.88)}
 veHinh(items,VP,eye,ng,tong<1?{y:sanY-.002,al:1-tong}:null);
 cx.setTransform(TI_LE,0,0,TI_LE,0,0);cx.drawImage(G3,0,0,MW,MH);if(ng)bui(t);veChu(t,VP,vt,st);return C}
function bui(t){cx.fillStyle='#8fe6ff';for(let i=0;i<46;i++){const a=i*127.1%1,x=(S(i*78.2)*.5+.5)*MW+14*S(t*.5+i),y=((CO(i*31.7)*.5+.5)*MH-t*(9+i%5*5)+MH*9)%MH,k=.5+.5*S(t*1.1+i*2.4);cx.globalAlpha=.05+.22*k*k;cx.beginPath();cx.arc(x,y,1.2+i%3*.8,0,7);cx.fill()}cx.globalAlpha=1}
function viet(s,x,y,co,w,mau,al=1,can='left'){cx.globalAlpha=al;cx.font=chu(co,w);cx.fillStyle=mau;cx.textAlign=can;cx.textBaseline='alphabetic';cx.fillText(s,x,y);cx.globalAlpha=1}
function veChu(t,VP,vt,st){const L=TL_,d=L.d,X=80,ng=L.kb.nguon;CAM=ng?'#5fdcff':'#ff7a4f';NHAT=ng?'#dcebf5':'#cfe0df';const nen=ng?'3,10,26':'8,44,50';
 const io=(a,b,e=.25)=>em(a,a+e,t)*(1-em(b,b+e,t));
 const che=(cao,al,dam=.9)=>{if(al<=0)return;const g=cx.createLinearGradient(0,0,0,cao);g.addColorStop(0,`rgba(${nen},${dam})`);g.addColorStop(.62,`rgba(${nen},${dam*.86})`);g.addColorStop(1,`rgba(${nen},0)`);cx.globalAlpha=al;cx.fillStyle=g;cx.fillRect(0,0,MW,cao);cx.globalAlpha=1};
 che(800,em(L.tX,L.tX+.5,t)*(1-em(L.tR-.1,L.tR+.4,t)));
 // tên các bộ phận khi bung hết
 const tN=L.tB+.75+(L.n-1)*.11+.75,aN=em(tN,tN+.5,t)*(1-em(L.tX-.15,L.tX+.2,t));
 if(aN>0){const pr=q=>{const v=app(VP,q);return[(v[0]/v[3]*.5+.5)*MW,(.5-v[1]/v[3]*.5)*MH]},ds=[];
  const muc=[...d.bo.map(b=>({ten:b.nhan||b.ten,s:b.ben,m:vt[b.id],lk:b.m,cy:b.neoY})),...(d.than?[{ten:d.than.ten,s:d.than.ben,m:T(0,d.than.y-d.than.y0,d.than.z||0),lk:d.rieng.than.slice(0,1),cy:d.than.neo}]:[])];
  for(const b of muc){let e=null;for(const q of b.lk)for(const p of q.mau_){if(b.cy&&(p[1]<b.cy[0]||p[1]>b.cy[1]))continue;const z=pr(app(b.m,p).slice(0,3));if(!e||z[0]*b.s>e[0]*b.s)e=z}if(e)ds.push({...b,e})}
  cx.font=chu(36,600);for(const s of[-1,1]){const c=ds.filter(x=>x.s===s).sort((a,b)=>a.e[1]-b.e[1]);for(const x of c){x.w=cx.measureText(x.ten).width;x.x=s>0?MW-44:44;x.hep=s*(x.x-x.e[0])<x.w+46;x.y=x.e[1]-(x.hep?62:0)}for(let i=1;i<c.length;i++)c[i].y=Math.max(c[i].y,c[i-1].y+50)}
  ds.forEach((x,i)=>{const A=aN*em(tN+i*.05,tN+i*.05+.35,t);viet(x.ten,x.x,x.y+12,36,600,NGA,A,x.s>0?'right':'left');cx.globalAlpha=A*.85;cx.strokeStyle=cx.fillStyle=CAM;cx.lineWidth=3;cx.beginPath();if(x.hep){cx.moveTo(x.x-x.s*x.w/2,x.y+24);cx.lineTo(...x.e)}else{const g=x.x-x.s*(x.w+14);cx.moveTo(g,x.y);cx.lineTo(...x.e)}cx.stroke();cx.beginPath();cx.arc(...x.e,6,0,7);cx.fill();cx.globalAlpha=1})}
 // tên bộ phận đang nói
 if(ng)chuNam(t,L,io);else for(const g of L.xem){const A=io(g.t0+.25,g.t1-.1);if(A>0){let co=104;cx.font=chu(co,800);while(cx.measureText(g.b.ten).width>MW-2*X){co-=4;cx.font=chu(co,800)}viet(g.b.ten,X-34*(1-em(g.t0+.25,g.t0+.8,t)),330,co,800,NGA,A)}}
 if(st.nhan)for(const n of st.nhan){const v=app(VP,n.p);viet(n.ten,(v[0]/v[3]*.5+.5)*MW,(.5-v[1]/v[3]*.5)*MH+20,32,700,NGA,n.al,'center')}
 // tên phim, lời đang đọc
 const mo1=L.cau.find(c=>c.g.loai==='mo'),het=mo1?mo1.b+.1:2.2,aT=t<.01?1:1-em(het,het+.3,t);
 if(aT>0){cx.font=chu(98,800);let co=98,r=canBang(L.kb.ten,MW-2*X);while(r.length>3&&co>60){co-=6;cx.font=chu(co,800);r=canBang(L.kb.ten,MW-2*X)}r.forEach((x,i)=>viet(x,X,300+i*co*1.16,co,800,i===r.length-1&&r.length>1?CAM:NGA,aT))}
 L.cau.forEach(c=>{if(c===mo1||t<c.a-.1||t>c.b+.6)return;const lo=c.g.loai,xem=lo==='xem',xep=lo==='bung'||lo==='rap'&&t<L.tN+.5,co=xem?50:xep?48:66,y0=xem?(ng?432:414):xep?176:300,P=c.chu||(c.chu=chuNoi(c,co,MW-2*X-(xem?20:0),xem?3:xep?2:4));
  if(c.c.to){const A=io(c.a-.05,c.b+.05);viet(c.c.to,X,330,150,800,CAM,A);const r=chuNoi({...c},50,MW-2*X,3)[0].r;r.forEach((x,i)=>viet(x,X,414+i*64,50,700,NGA,A));return}
  P.forEach((p,j)=>{const A=io(lo==='rap'?Math.max(p.a-.05,L.tR+.8):p.a-.05,p.b-(j<P.length-1?.12:-.08),.18);if(A<=0)return;cx.font=chu(co,700);p.r.forEach((x,i)=>viet(x,X,y0+i*co*1.28,co,700,xem?NHAT:NGA,A))})})}
// số năm chạy và thanh thời gian
function chuNam(t,L,io){const E=L.nam;let i=-1;while(i+1<E.length&&t>=E[i+1].t)i++;const so=k=>k<0?2026:E[k].so==='nay'?2026:+E[k].so;if(i>=0){const u=em(0,.9,t-E[i].t),nam=Math.round(mix(so(i-1),so(i),u)),A=em(L.tX+.2,L.tX+.7,t)*(1-em(L.tR-.15,L.tR+.25,t)),nay_=E[i].so==='nay'&&u>=.98;
  viet(nay_?'Hôm nay':String(nam),X_,352,nay_?128:156,800,CAM,A);
  const y=1604,x0=80,x1=MW-80,vx=n=>x0+(x1-x0)*(n-1960)/70;cx.globalAlpha=A*.9;cx.strokeStyle='#5c86a6';cx.lineWidth=2;cx.beginPath();cx.moveTo(x0,y);cx.lineTo(x1,y);for(let n=1960;n<=2030;n+=2){const h=n%10?9:20;cx.moveTo(vx(n),y-h);cx.lineTo(vx(n),y)}cx.stroke();for(let n=1960;n<=2030;n+=10)viet(String(n),vx(n),y+42,25,600,'#7fa3bf',A,n===1960?'left':n===2030?'right':'center');
  const v=vx(mix(so(i-1),so(i),u));cx.globalAlpha=A;cx.fillStyle=CAM;cx.shadowColor=CAM;cx.shadowBlur=24*TI_LE;cx.beginPath();cx.moveTo(v,y-8);cx.lineTo(v-13,y-34);cx.lineTo(v+13,y-34);cx.fill();cx.fillRect(v-2,y-8,4,16);cx.shadowBlur=0;cx.globalAlpha=1}
 for(const g of L.xem){const A=io(g.t0+.3,g.t1-.1);if(A>0){const s=(g.b.nhan||g.b.ten).toUpperCase();cx.font=chu(34,800);cx.letterSpacing='4px';const w=cx.measureText(s).width;cx.globalAlpha=A;cx.fillStyle=CAM;cx.fillRect(X_,176,6,36);cx.fillStyle=NGA;cx.textAlign='left';cx.fillText(s,X_+22,206);cx.letterSpacing='0px';cx.globalAlpha=1}}}
const X_=80;
function biaKB(){if(TL_.phim){const L=TL_,x=L.cau.find(c=>c.id===(L.d.bia||L.cau[0].id))||L.cau[0];L.bia=1;vePhim(x.dau+(x.het-x.dau)*.45);L.bia=0;const g=cx.createLinearGradient(0,150,0,900);g.addColorStop(0,'rgba(2,8,22,.9)');g.addColorStop(1,'rgba(2,8,22,0)');cx.fillStyle=g;cx.fillRect(0,0,MW,900);cx.font=chu(108,800);const R=canBang(L.kb.ten,MW-130);R.forEach((r,i)=>viet(r,MW/2,340+i*126,108,800,i%2?'#5fdcff':NGA,1,'center'));const c=document.createElement('canvas');c.width=C.width;c.height=C.height;c.getContext('2d').drawImage(C,0,0);return c}const t=Math.max(.6,Math.min(1.2,TL_.tB-.5));const c=document.createElement('canvas');veKB(0.005+t*0);c.width=C.width;c.height=C.height;c.getContext('2d').drawImage(C,0,0);return c}
const san=()=>document.fonts.load('800 50px T','ấ').then(()=>1);
