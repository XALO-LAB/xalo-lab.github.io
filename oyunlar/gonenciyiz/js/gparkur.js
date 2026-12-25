import * as T from './three.js'
import {RAMPA,GOLR,INIS,yerel} from './parkur.js'
// ═══════════════ v26 BMX rampaları: çizim ve basılan yüzey ═══════════════
const {abs,min,max,ceil,hypot}=Math
export function parkur(ctx,{W,F,H,B}){
 const M=H.MAT,b=H.builder(B),g0=F.ground,mat=new T.MeshStandardMaterial({map:F.tex('path_d'),roughness:1,envMapIntensity:.25}),P=[],U=[],N=[]
 // patikayla aynı ton
 mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33))),.45)*vec3(.92,.82,.7);')}
 for(const r of RAMPA){
  const n=ceil((r.u1-r.u0)/.28),m=ceil(r.W*2/.24),ko=new Float32Array((n+1)*(m+1)*3),hh=new Float32Array((n+1)*(m+1)),nr=new Float32Array(ko.length)
  const yk=(u,v)=>{const x=r.x+r.dx*u-r.dz*v,z=r.z+r.dz*u+r.dx*v;return g0(x,z)+r.h(u,v)}
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const u=r.u0+(r.u1-r.u0)*i/n,v=-r.W+2*r.W*j/m,k=i*(m+1)+j,h=r.h(u,v),x=r.x+r.dx*u-r.dz*v,z=r.z+r.dz*u+r.dx*v;hh[k]=h;ko.set([x,yk(u,v)+(h>.012?.012:-.05),z],k*3)
   const e=.12,a=(yk(u+e,v)-yk(u-e,v))/(2*e),c=(yk(u,v+e)-yk(u,v-e))/(2*e),l=hypot(a,c,1);nr.set([(-a*r.dx+c*r.dz)/l,1/l,(-a*r.dz-c*r.dx)/l],k*3)}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,q=[a,a+1,a+m+1,a+m+2];if(max(...q.map(k=>hh[k]))<.012)continue;for(const k of [q[0],q[2],q[1],q[1],q[2],q[3]]){P.push(ko[k*3],ko[k*3+1],ko[k*3+2]);N.push(nr[k*3],nr[k*3+1],nr[k*3+2]);U.push(ko[k*3]*.24,ko[k*3+2]*.24)}}
  // yatık dikdörtgenin çevresi; dışı düz zemin
  const e=abs(r.dx)*r.u1+abs(r.dz)*r.W,f=abs(r.dz)*r.u1+abs(r.dx)*r.W;H.platforms.push({x0:r.x-e,x1:r.x+e,z0:r.z-f,z1:r.z+f,y:(x,z)=>{const [u,v]=yerel(r,x,z);return g0(x,z)+(abs(u)<=r.u1&&abs(v)<=r.W?r.h(u,v):0)}})
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 // üçgenlerin yüzü yukarı baksın
 {const p=g.attributes.position.array,d=(p[3]-p[0])*(p[8]-p[2])-(p[5]-p[2])*(p[6]-p[0]);if(d>0)mat.side=T.BackSide;if(mat.side===T.BackSide){mat.side=T.FrontSide;for(const [k,s] of [['position',3],['normal',3],['uv',2]]){const A=g.attributes[k].array;for(let t=0;t<A.length;t+=s*3)for(let c=0;c<s;c++){const q=A[t+s+c];A[t+s+c]=A[t+2*s+c];A[t+2*s+c]=q}}}}
 const o=new T.Mesh(g,mat);o.receiveShadow=o.castShadow=true;B.add(o)
 // göl atlayışı: ahşap, ucu dikleşen rampa
 {const {x0,x1,z,W:w,H:h}=GOLR,y0=g0(x0,z)-.02,yu=x=>y0+(max(g0(x1,z),g0(x0,z))-y0+h)*max(0,(x-x0)/(x1-x0))**1.45,n=30
  for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,c=x0+(x1-x0)*(i+1)/n,ya=yu(a),yc=yu(c),m=(a+c)/2;b.box(m,(ya+yc)/2-.03,z,hypot(c-a,yc-ya)-.015,.05,w*2,M.deck,{rz:Math.atan2(yc-ya,c-a),turn:true})}
  for(const s of [-1,1]){for(let i=0;i<6;i++){const a=x0+1.6+(x1-x0-1.7)*i/5,c=x0+1.6+(x1-x0-1.7)*(i+1)/5;if(i<5)b.tube([a,yu(a)-.1,z+s*(w-.12)],[c,yu(c)-.1,z+s*(w-.12)],.055,M.beam);const gy=min(g0(a,z+s*w),yu(a));b.box(a,(gy-.5+yu(a)-.08)/2,z+s*(w-.12),.12,yu(a)-.08-gy+.5,.12,M.beam)}b.tube([x1-1.6,g0(x1-1.6,z)+.1,z+s*(w-.12)],[x1-.1,yu(x1)-.25,z+s*(w-.12)],.04,M.beam)}
  H.platforms.unshift({x0,x1,z0:z-w,z1:z+w,y:(x,q)=>max(g0(x,q),yu(x))})}
 // iniş kapıları: yolun iki yanında bayraklı direk
 const bay=[M.pinkL,M.white];INIS.forEach(([x,z],i)=>{const p=INIS[max(0,i-1)],q=INIS[min(INIS.length-1,i+1)],l=hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/l,nz=(q[0]-p[0])/l;for(const s of [-1,1]){const X=x+nx*s*2.3,Z=z+nz*s*2.3,y=g0(X,Z);b.cyl(X,y+.95,Z,.03,.03,2,M.steel,{n:8});b.box(X+nx*s*.26,y+1.7,Z+nz*s*.26,abs(nx)*.5+.02,.36,abs(nz)*.5+.02,bay[i&1])}})
 b.flush()
 return {name:'parkur',update(dt,c){o.visible=!W.zone}}
}
