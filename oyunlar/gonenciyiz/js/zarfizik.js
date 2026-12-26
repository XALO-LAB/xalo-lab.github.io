import * as T from './three.js'
// ═══════════════ v43 zar atışı: gerçek katı cisim, sonuç kuraldan ═══════════════
// Atış önce hızlıca hesaplanır (240 Hz, köşe değmesi, sürtünme, zar zara çarpma), sonra kare kare oynatılır.
// Hangi yüzün üste geleceği bilinince zar modeli baştan ona göre döndürülür: hareket gerçek, sonuç hilesiz.
// Aynı tohum her ekranda aynı atışı verir. Yüzler: üst 1, alt 6, ön(+z) 2, arka 5, sağ(+x) 3, sol 4.
const {min,max,sin,cos,sqrt,abs,PI:pi}=Math,A=.017,DT=1/240,G=9.8,YUZ=[,[0,1,0],[0,0,1],[1,0,0],[-1,0,0],[0,0,-1],[0,-1,0]].map(v=>v&&new T.Vector3(...v))
const KOSE=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])KOSE.push(new T.Vector3(x,y,z).multiplyScalar(A*.95))
const sayi=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const v=()=>new T.Vector3(),a=v(),b=v(),c=v(),q1=new T.Quaternion(),UP=new T.Vector3(0,1,0)
// kütle 1, küpün eylemsizliği her eksende (2A)²/6
const TI=6/(4*A*A)
function itme(z,r,n,j){z.v.addScaledVector(n,j);z.w.addScaledVector(b.crossVectors(r,n),j*TI)}
const etkin=(r,n)=>1+TI*b.crossVectors(r,n).lengthSq()
// aci: atanın geldiği yön (radyan, x=sin, z=cos). sonuc: üstte görünecek sayılar
export function zarAt(tohum,sonuc,aci=0){
 for(let dene=0;dene<9;dene++){const R=sayi(tohum*7919+dene*104729+17),n=sonuc.length,Z=sonuc.map((_,i)=>{const k=i-(n-1)/2;return {p:new T.Vector3(k*.052*cos(aci),.13+R()*.03,-k*.052*sin(aci)),v:new T.Vector3(-sin(aci)*(.8+R()*.25)+(R()-.5)*.16,-.35,-cos(aci)*(.8+R()*.25)+(R()-.5)*.16),w:new T.Vector3((R()-.5)*30-cos(aci)*30,(R()-.5)*16,(R()-.5)*30+sin(aci)*30),q:new T.Quaternion(R()-.5,R()-.5,R()-.5,R()-.5).normalize(),dur:0,k:[]}}),vur=[]
  let s=0,t=0;for(;t<2.2;t+=DT,s++){
   for(const z of Z){z.v.y-=G*DT;z.p.addScaledVector(z.v,DT);const w=z.w.length();if(w>1e-5)z.q.premultiply(q1.setFromAxisAngle(a.copy(z.w).divideScalar(w),w*DT)).normalize()
    let pen=0,sert=0,deg=0;const D=[];for(const k of KOSE){const r=k.clone().applyQuaternion(z.q),y=z.p.y+r.y-A*.05;if(y<.0012){D.push(r);pen=max(pen,-y);deg++}}
    for(let i=0;i<4;i++)for(const r of D){const vn=z.v.y+a.crossVectors(z.w,r).y;if(vn>=0)continue;if(!i)sert=max(sert,-vn);const e=!i&&-vn>.2?.5:0,j=-(1+e)*vn/etkin(r,UP);itme(z,r,UP,j)
      c.crossVectors(z.w,r).add(z.v);c.y=0;const h=c.length();if(h>1e-4){c.divideScalar(h);const f=c.clone();itme(z,r,f,-min(h/etkin(r,f),.42*j))}}
    if(pen>.0002)z.p.y+=(pen-.0002)*.6;if(deg){const f=Math.exp(-DT*(deg>2?6:.8));z.w.multiplyScalar(f);z.v.x*=f;z.v.z*=f}if(sert>.22)vur.push([t,sert]);z.dur=deg>2&&z.v.lengthSq()<.002&&z.w.lengthSq()<1.2?z.dur+DT:0}
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){a.copy(Z[j].p).sub(Z[i].p);const d=a.length(),R2=A*2.5;if(d<R2&&d>1e-5){a.divideScalar(d);Z[i].p.addScaledVector(a,-(R2-d)/2);Z[j].p.addScaledVector(a,(R2-d)/2);const vn=c.copy(Z[j].v).sub(Z[i].v).dot(a);if(vn<0){Z[i].v.addScaledVector(a,vn*.7);Z[j].v.addScaledVector(a,-vn*.7);if(-vn>.25)vur.push([t,-vn])}}}
   {let mx=0,mz=0;for(const z of Z){mx+=z.p.x/n;mz+=z.p.z/n}for(const z of Z)if(!z.dur){z.v.x+=(mx-z.p.x)*9*DT;z.v.z+=(mz-z.p.z)*9*DT}} // zarlar birbirinden kopmaz
   if(s%4===0)for(const z of Z)z.k.push(z.p.x,z.p.y,z.p.z,z.q.x,z.q.y,z.q.z,z.q.w)
   if(Z.every(z=>z.dur>.05))break}
  // eğri duran ya da kenarda kalan atış sayılmaz
  if(Z.some(z=>{let m=0;for(const e of YUZ)if(e)m=max(m,a.copy(e).applyQuaternion(z.q).y);return m<.985}))continue
  const cx=Z.reduce((s,z)=>s+z.p.x,0)/n,cz=Z.reduce((s,z)=>s+z.p.z,0)/n
  return {sure:Z[0].k.length/7/60,vur,zar:Z.map((z,i)=>{let ust=null,m=0;for(const e of YUZ)if(e){const y=a.copy(e).applyQuaternion(z.q).y;if(y>m){m=y;ust=e}}
    for(let k=0;k<z.k.length;k+=7){z.k[k]-=cx;z.k[k+2]-=cz}const ic=new T.Quaternion().setFromUnitVectors(YUZ[sonuc[i]],ust)
    // son duruş tam düz
    const son=new T.Quaternion().setFromUnitVectors(a.copy(ust).applyQuaternion(z.q).normalize(),UP).multiply(z.q);return {k:Float32Array.from(z.k),ic,son,x:z.p.x-cx,z:z.p.z-cz}})}}
 return {sure:0,vur:[],zar:sonuc.map((s,i)=>({k:new Float32Array([0,A,0,0,0,0,1]),ic:new T.Quaternion().setFromUnitVectors(YUZ[s],UP),son:new T.Quaternion(),x:(i-(sonuc.length-1)/2)*.055,z:0}))}}
// t anındaki yer ve duruş
const qa=new T.Quaternion(),qb=new T.Quaternion()
export function zarKare(z,t,p,q){const N=z.k.length/7,f=t*60,i=Math.floor(f);if(i>=N-1){p.set(z.x,A,z.z);q.copy(z.son);return true}const k=i*7,u=f-i,K=z.k,l=(a,b)=>a+(b-a)*u;p.set(l(K[k],K[k+7]),l(K[k+1],K[k+8]),l(K[k+2],K[k+9]));qa.fromArray(K,k+3);qb.fromArray(K,k+10);q.slerpQuaternions(qa,qb,u);if(i>N-7)q.slerp(z.son,(i+u-(N-7))/6);return false}
