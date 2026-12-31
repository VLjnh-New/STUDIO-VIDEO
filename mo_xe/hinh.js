// MỔ XẺ 3D: bộ vẽ. Mọi hình đều dựng bằng code, không có tệp ảnh hay mô hình nào.
// Món đồ nằm ở do/*.js. Trục z của món đồ hướng về người xem; khi bung thì nằm ngửa và tách lớp theo chiều dọc.
const MW=1080,MH=1920,G3=document.createElement('canvas'),C=document.createElement('canvas');let TI_LE=1;
G3.width=C.width=MW;G3.height=C.height=MH;
const gl=G3.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true}),cx=C.getContext('2d');
const datCo=k=>{TI_LE=k;G3.width=C.width=MW*k;G3.height=C.height=MH*k};
const PI=Math.PI,S=Math.sin,CO=Math.cos;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),em=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(x*6-15)+10)},mix=(a,b,t)=>a+(b-a)*t;
const nay=x=>{x=cl(x);const c=1.25;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
// ---------- matrices
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
const mul=(a,b)=>{const o=Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const RX=a=>[1,0,0,0,0,CO(a),S(a),0,0,-S(a),CO(a),0,0,0,0,1];
const RY=a=>[CO(a),0,-S(a),0,0,1,0,0,S(a),0,CO(a),0,0,0,0,1];
const RZ=a=>[CO(a),S(a),0,0,-S(a),CO(a),0,0,0,0,1,0,0,0,0,1];
const app=(m,p)=>[0,1,2,3].map(r=>m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const look=(e,t,u)=>{const z=nrm(sub(e,t)),x=nrm(crs(u,z)),y=crs(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]};
const ortho=(s,n,f)=>[1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1];
// ---------- geometry: list of triangle corners
function grid(nu,nv,f){const o=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=f(i/nu,j/nv),b=f((i+1)/nu,j/nv),c=f((i+1)/nu,(j+1)/nv),d=f(i/nu,(j+1)/nv);o.push(a,b,c,a,c,d)}return o}
// profile [r,z] going so that outward normal is on the right; axis z
function lathe(p,n=72){const o=[];for(let k=0;k<p.length-1;k++)for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)%n/n*2*PI,P=(q,t)=>[q[0]*CO(t),q[0]*S(t),q[1]];
 const A=P(p[k],a),B=P(p[k],b),D=P(p[k+1],a),E=P(p[k+1],b);if(p[k][0]>1e-6)o.push(A,B,E);if(p[k+1][0]>1e-6)o.push(A,E,D)}return o}
function tube(path,r,n=7,closed=false){const m=path.length,o=[],R=[];let u=null;
 for(let i=0;i<m;i++){const a=path[closed?(i-1+m)%m:Math.max(0,i-1)],b=path[closed?(i+1)%m:Math.min(m-1,i+1)],t=nrm(sub(b,a));
  if(!u)u=nrm(crs(t,Math.abs(t[2])<.9?[0,0,1]:[1,0,0]));else u=nrm(sub(u,t.map(v=>v*dot(u,t))));const w=crs(t,u);
  R.push([...Array(n)].map((_,k)=>{const q=k/n*2*PI;return path[i].map((v,j)=>v+r*(CO(q)*u[j]+S(q)*w[j]))}))}
 for(let i=0;i<(closed?m:m-1);i++)for(let k=0;k<n;k++){const A=R[i],B=R[(i+1)%m],l=(k+1)%n;o.push(A[k],A[l],B[l],A[k],B[l],B[k])}
 if(!closed)for(const[e,s]of[[0,-1],[m-1,1]])for(let k=0;k<n;k++){const a=R[e][k],b=R[e][(k+1)%n];s>0?o.push(path[e],a,b):o.push(path[e],b,a)}
 return o}
const ring=(R,z,r,n=96)=>tube([...Array(n)].map((_,i)=>[R*CO(i/n*2*PI),R*S(i/n*2*PI),z]),r,8,true);
// rounded prism: rounded-rect in xy, extruded z with bevel
function rbox(w,h,d,r=.02,b=.012){const pts=[];for(let q=0;q<4;q++)for(let k=0;k<=5;k++){const a=(q+k/5)*PI/2;pts.push([(q==0||q==3?1:-1)*(w/2-r)+r*CO(a),(q<2?1:-1)*(h/2-r)+r*S(a),CO(a),S(a)])}
 const L=[[-d/2,b],[-d/2+b,0],[d/2-b,0],[d/2,b]].map(([z,i])=>pts.map(p=>[p[0]-p[2]*i,p[1]-p[3]*i,z])),o=[],n=pts.length;
 for(let l=0;l<3;l++)for(let k=0;k<n;k++){const m=(k+1)%n;o.push(L[l][k],L[l][m],L[l+1][m],L[l][k],L[l+1][m],L[l+1][k])}
 for(let k=0;k<n;k++){const m=(k+1)%n;o.push([0,0,-d/2],L[0][m],L[0][k],[0,0,d/2],L[3][k],L[3][m])}return o}
const xf=(o,m)=>o.map(p=>app(m,p).slice(0,3));
const cat=(...a)=>[].concat(...a);
const cyl=(r,z0,z1,b=.006,n=48)=>lathe([[0,z0],[r-b,z0],[r,z0+b],[r,z1-b],[r-b,z1],[0,z1]],n);
function mesh(tri,mat,crease=40){const n=tri.length,pos=new Float32Array(n*3),nor=new Float32Array(n*3),map=new Map(),F=[];
 for(let i=0;i<n;i+=3){const v=crs(sub(tri[i+1],tri[i]),sub(tri[i+2],tri[i]));F.push(v)}
 const key=p=>Math.round(p[0]*5e3)+','+Math.round(p[1]*5e3)+','+Math.round(p[2]*5e3),K=tri.map(key);
 K.forEach((k,i)=>{let a=map.get(k);a?a.push(i/3|0):map.set(k,[i/3|0])});const U=F.map(nrm),ct=CO(crease*PI/180);
 for(let i=0;i<n;i++){const f=i/3|0,s=[0,0,0];for(const j of map.get(K[i]))if(dot(U[f],U[j])>=ct)for(let k=0;k<3;k++)s[k]+=F[j][k];const q=nrm(s);pos.set(tri[i],i*3);nor.set(q,i*3)}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);[pos,nor].forEach((d,l)=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,0,0)});
 const b=[[9,9,9],[-9,-9,-9]];for(const p of tri)for(let k=0;k<3;k++){b[0][k]=Math.min(b[0][k],p[k]);b[1][k]=Math.max(b[1][k],p[k])}
 const g=Math.max(1,Math.floor(n/500));return{vao,n,mat,giua:b[0].map((v,k)=>(v+b[1][k])/2),mau_:tri.filter((_,i)=>i%g===0)}}
const hex=h=>[16,8,0].map(s=>Math.pow((h>>s&255)/255,2.2));
const M=(h,metal,rough,o={})=>({col:hex(h),metal,rough,...o});
const IV=M(0xf1e7d0,0,.38),CORAL=M(0xe8502a,0,.3),CHR=M(0xd9dee0,1,.2),STEEL=M(0x9aa2a6,1,.42),DARK=M(0x23292b,0,.5),ALU=M(0xc3c8c9,1,.5),COP=M(0xe08040,1,.3),BLK=M(0x15191b,0,.35),BRASS=M(0xd9ab52,1,.3),GREYP=M(0x59686b,0,.45);
// ---------- thêm cho đồ hộp chữ nhật: khung rỗng, dải mạch, đinh ốc
const vongTron=(w,h,r,n=8)=>{const o=[];for(let q=0;q<4;q++)for(let k=0;k<=n;k++){const a=(q+k/n)*PI/2;o.push([(q==0||q==3?1:-1)*(w/2-r)+r*CO(a),(q<2?1:-1)*(h/2-r)+r*S(a)])}return o};
function khung(w,h,d,r,t,b=.008){const n=[[t,-d/2],[b,-d/2],[0,-d/2+b],[0,d/2-b],[b,d/2],[t,d/2]].map(([i,z])=>vongTron(w-2*i,h-2*i,Math.max(.004,r-i),10).map(p=>[p[0],p[1],z])),o=[],m=n[0].length;
 for(let l=0;l<6;l++)for(let k=0;k<m;k++){const j=(k+1)%m,A=n[l],B=n[(l+1)%6];o.push(A[k],A[j],B[j],A[k],B[j],B[k])}return o}
const dat=(o,x,y,z)=>xf(o,T(x,y,z));
