
import * as T from './three.js'
// ═══════════════ v15 terzi: gövdeden kalıp çıkaran kıyafet motoru ═══════════════
// Her kıyafet, karakterin kendi gövde yüzeyinden üretilir: bölge seçilir, kumaş gövdeden uzaklaştırılıp
// yumuşatılır, göğüsten/kalçadan aşağı dökülür, kenarları kesilip kıvrılır. Kemik ağırlıkları gövdeden gelir,
// bu yüzden bütün animasyonlarda gövdeyle birlikte oynar. Renk, dikiş, kırışık ve baskı tuvalde çizilir.
const V=T.Vector3,{abs,min,max,sin,cos,PI:pi,hypot,exp,atan2,floor,round,sqrt}=Math
const ss=(a,b,x)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,g2=(x,s)=>exp(-((x/s)**2))
let seed=7;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
// ── gövde: kaynaklanmış yüzey + ölçüler. Alanlar "norm" koordinatta yazılır (erkek gövdesi referans)
const REF={pelvis:.949,spine_03:1.311,neck_01:1.52,Head:1.6,upperarm:.212,lowerarm:.463,hand:.706,calf:.542,foot:.086,armY:1.455,armZ:-.067,legX:.114}
const bodies=new Map()
export const BUILDS=[['siska','Sıska'],['ince','İnce'],['','Atletik'],['iri','İri yarı'],['dolgun','Göbekli'],['tombul','Tombul'],['sisman','Şişman']]
// gövde eni, gövde derinliği, kol, bacak, göbek, yüz/boyun dolgunluğu, kolların gövdeden açılması (rad)
const BK={siska:[.77,.74,.64,.72,0,-.35,0],'':[1,1,1,1,0,0,0],ince:[.88,.86,.8,.87,0,-.15,0],iri:[1.15,1.12,1.3,1.16,0,.1,.07],dolgun:[1.08,1.12,1.06,1.08,1.35,.35,.08],tombul:[1.2,1.28,1.2,1.2,2.0,.8,.19],sisman:[1.36,1.46,1.34,1.34,2.9,1.3,.3]}
export const armOut=b=>(BK[b]||BK[''])[6]
export function morphBody(geo,build){
 if(!build||!BK[build])return geo
 const [tw,td,ar,lg,be,fa]=BK[build],g=geo.clone(),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const ax=abs(x)
  const head=ss(1.52,1.58,y),arm=ss(.19,.29,ax)*ss(1.2,1.3,y),leg=1-ss(.84,.98,y),hand=ss(.66,.72,ax),foot=1-ss(.06,.14,y)
  const tor=(1-head)*(1-arm)*(1-leg)
  const sh=ss(1.18,1.4,y);x*=1+(tw-1)*tor*(1-(tw>1.16?.72:0)*sh);z=-.01+(z+.01)*(1+(td-1)*tor*(1-(td>1.2?.45:0)*sh))
  if(be){const b=tor*g2(y-1.05,.17);if(z>-.02)z+=.082*b*max(0,1-(x/(.27*tw))**2);x*=1+.115*b}
  if(fa){const nk=g2(y-1.5,.05)*(1-arm),ck=g2(y-1.6,.05);x*=1+fa*(.12*nk+.085*ck);z=-.0+(z)*(1+fa*(.13*nk+.05*ck))}
  const ka=1+(ar-1)*arm*(1-hand);y=mix(y,1.455+(y-1.455)*ka,arm);z=mix(z,-.067+(z+.067)*ka,arm)
  const kl=1+(lg-1)*leg*(1-foot),cx=Math.sign(x||1)*.114,ox=cx*(1+max(0,lg-1)*.28);x=mix(x,ox+(x-cx)*kl,leg);z=mix(z,-.036+(z+.036)*kl,leg)
  p.setXYZ(i,x,y,z)}
 g.computeVertexNormals();return g
}
export function bodyOf(key,geo,skeleton){
 if(bodies.has(key))return bodies.get(key)
 const names=skeleton.bones.map(b=>b.name.replace(/^x_/,'')),idx=n=>names.indexOf(n)
 const bp=n=>new V().setFromMatrixPosition(skeleton.boneInverses[idx(n)].clone().invert())
 const L={pelvis:bp('pelvis').y,spine_03:bp('spine_03').y,neck_01:bp('neck_01').y,Head:bp('Head').y,upperarm:bp('upperarm_l').x,lowerarm:bp('lowerarm_l').x,hand:bp('hand_l').x,calf:bp('calf_l').y,foot:bp('foot_l').y,armY:bp('upperarm_l').y,armZ:bp('lowerarm_l').z,legX:bp('thigh_l').x}
 const pos=geo.attributes.position,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,map=new Map(),P=[],J=[],W=[],remap=new Int32Array(pos.count)
 for(let i=0;i<pos.count;i++){const k=round(pos.getX(i)*2e4)+','+round(pos.getY(i)*2e4)+','+round(pos.getZ(i)*2e4);let q=map.get(k)
  if(q===undefined){q=P.length;map.set(k,q);P.push(new V().fromBufferAttribute(pos,i));J.push([si.getX(i),si.getY(i),si.getZ(i),si.getW(i)]);W.push([sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)])}remap[i]=q}
 const ix=geo.index.array,F=[],adj=P.map(()=>new Set())
 for(let t=0;t<ix.length;t+=3){const a=remap[ix[t]],b=remap[ix[t+1]],c=remap[ix[t+2]];if(a===b||b===c||a===c)continue;F.push([a,b,c]);adj[a].add(b).add(c);adj[b].add(a).add(c);adj[c].add(a).add(b)}
 const N=normals(P,F)
 // norm koordinat: yükseklik ve kol uzunluğu kemiklere göre erkek gövdesine eşlenir
 const ys=[0,L.foot,L.calf,L.pelvis,L.spine_03,L.neck_01,L.Head,L.Head+.2],yr=[0,REF.foot,REF.calf,REF.pelvis,REF.spine_03,REF.neck_01,REF.Head,REF.Head+.2]
 const xs=[0,L.upperarm,L.lowerarm,L.hand,L.hand+.22],xr=[0,REF.upperarm,REF.lowerarm,REF.hand,REF.hand+.22]
 const pw=(a,b,v)=>{let i=0;while(i<a.length-2&&v>a[i+1])i++;return b[i]+(v-a[i])*(b[i+1]-b[i])/(a[i+1]-a[i])}
 const norm=p=>{const s=p.x<0?-1:1,arm=ss(L.upperarm-.07,L.upperarm+.02,abs(p.x))*ss(L.armY-.22,L.armY-.12,p.y);return new V(s*mix(abs(p.x),pw(xs,xr,abs(p.x)),arm),pw(ys,yr,p.y),p.z)}
 const denorm=(x,y,z)=>new V(x,pw(yr,ys,y),z)
 const Q=P.map(norm),B={key,P,N,F,J,W,adj,Q,L,names,idx,norm,denorm,geo,remap,skeleton,sex:key.startsWith('Female')?'F':'M'}
 // boyun ve bilek kesitleri: yaka ve ayakkabı buradan ölçü alır
 B.ring=(sel,cx,cz,n=48)=>{const r=new Float32Array(n);for(let i=0;i<P.length;i++)if(sel(Q[i])){const dx=P[i].x-cx,dz=P[i].z-cz,k=((round(atan2(dx,dz)/(2*pi)*n)%n)+n)%n;r[k]=max(r[k],hypot(dx,dz))}
  for(let s=0;s<3;s++)for(let k=0;k<n;k++)if(!r[k])r[k]=max(r[(k+1)%n],r[(k+n-1)%n]);const o=Float32Array.from(r);for(let k=0;k<n;k++)o[k]=(r[(k+n-1)%n]+r[k]*2+r[(k+1)%n])/4;return a=>{const t=((a/(2*pi)*n)%n+n)%n,i=floor(t),f=t-i;return o[i%n]*(1-f)+o[(i+1)%n]*f}}
 bodies.set(key,B);return B
}
function normals(P,F){const N=P.map(()=>new V()),a=new V(),b=new V();for(const [i,j,k] of F){a.subVectors(P[j],P[i]);b.subVectors(P[k],P[i]);a.cross(b);N[i].add(a);N[j].add(a);N[k].add(a)}for(const n of N)n.normalize();return N}
// ── kalıp: f(q)>0 kıyafetin içi (metre cinsinden uzaklık)
// opts: off(q) kumaş payı, smooth yumuşatma, drape {torso:[azalma,ek],leg:[azalma,ek],sleeve:[azalma,ek]}, uv(q,front)
// drop:[y0,y1,etek] → y0 altındaki gövde atılır, kumaş etek boyuna kadar uzatılır (bacak arası ve ayak bileği temiz kalır)
export function shell(B,{f,off,smooth=10,drape={},uv,rim=.004,drop=null,gather=null,over=null,gap=.009}){
 const base=drop?q=>q.y-drop[0]:()=>1
 const n=B.P.length,inn=new Uint8Array(n),S=new Array(n)
 for(let i=0;i<n;i++)if(f(B.Q[i])>-.07&&base(B.Q[i])>-.09){inn[i]=1;S[i]=B.P[i].clone().addScaledVector(B.N[i],off(B.Q[i]))}
 const list=[];for(let i=0;i<n;i++)if(inn[i])list.push(i)
 const nb=list.map(i=>[...B.adj[i]].filter(j=>inn[j])),tmp=list.map(()=>new V())
 const relax=(it,keep)=>{for(let s=0;s<it;s++){list.forEach((i,k)=>{const a=tmp[k].set(0,0,0),m=nb[k];for(const j of m)a.add(S[j]);m.length?a.divideScalar(m.length).lerp(S[i],.45):a.copy(S[i])})
  list.forEach((i,k)=>{S[i].copy(tmp[k]);if(keep){const d=B.P[i].clone().addScaledVector(B.N[i],off(B.Q[i])*.9).sub(S[i]).dot(B.N[i]);if(d>0)S[i].addScaledVector(B.N[i],d)}})}}
 relax(smooth,true)
 // dökümler: üstteki genişlik aşağı taşınır
 const hang=(sel,axis,H,along,[dec,ext],A=40)=>{
  const R=new Float32Array(A*H.n),key=(p,q)=>{const c=axis(p,q);return c},pts=list.filter(i=>sel(B.Q[i]))
  const at=i=>{const [cx,cy,h]=key(S[i],B.Q[i]),a=atan2(cx,cy);return [((a/(2*pi)*A)%A+A)%A,(H.top-h)/H.step,hypot(cx,cy)]}
  for(const i of pts){const [a,h,r]=at(i);for(const da of [-1,0,1,2])for(const dh of [0,1]){const hh=floor(h)+dh;if(hh>=0&&hh<H.n){const c=hh*A+(floor(a)+da+A)%A;R[c]=max(R[c],r)}}}
  for(let h=1;h<H.n;h++)for(let a=0;a<A;a++)R[h*A+a]=max(R[h*A+a],R[(h-1)*A+a]*dec)
  for(let s=0;s<2;s++)for(let h=0;h<H.n;h++){const row=R.slice(h*A,h*A+A);for(let a=0;a<A;a++)R[h*A+a]=max(row[a],(row[(a+1)%A]+row[(a+A-1)%A]+row[a])/3)}
  for(const i of pts){const [a,h,r]=at(i),hi=max(0,min(H.n-1.001,h)),h0=floor(hi),fh=hi-h0,a0=floor(a),fa=a-a0,g=(x,y)=>R[y*A+(x+A)%A]
   const t=mix(mix(g(a0,h0),g(a0+1,h0),fa),mix(g(a0,h0+1),g(a0+1,h0+1),fa),fh)+ext*along(B.Q[i]);if(t>r)axis.push(S[i],B.Q[i],t/max(r,1e-4))}}
 if(drape.torso){const ax=(p)=>[p.x,p.z+.01,p.y];ax.push=(p,q,k)=>{const w=1-ss(.17,.215,abs(q.x))*ss(1.27,1.33,q.y);k=1+(k-1)*w;p.x*=k;p.z=-.01+(p.z+.01)*k};hang(q=>abs(q.x)<.215&&q.y<1.42||q.y<1.2,ax,{top:B.denorm(0,1.42,0).y,step:.025,n:30},q=>ss(1.38,1.0,q.y),drape.torso)}
 if(drape.leg)for(const s of [-1,1]){const lx=s*B.L.legX,ax=p=>[p.x-lx,p.z+.03,p.y];ax.push=(p,q,k)=>{const w=1-ss(.80,.9,q.y),kk=1+(k-1)*w,nx=lx+(p.x-lx)*kk;p.x=s>0?max(.004,nx):min(-.004,nx);p.z=-.03+(p.z+.03)*kk};hang(q=>q.y<.92&&q.x*s>=0,ax,{top:B.denorm(0,.86,0).y,step:.025,n:36},q=>ss(.88,.3,q.y),drape.leg)}
 if(drape.sleeve)for(const s of [-1,1]){const ax=p=>[p.y-B.L.armY,p.z-B.L.armZ,-p.x*s];ax.push=(p,q,k)=>{const w=ss(.2,.27,abs(q.x));k=1+(k-1)*w;p.y=B.L.armY+(p.y-B.L.armY)*k;p.z=B.L.armZ+(p.z-B.L.armZ)*k};hang(q=>q.x*s>.2&&q.y>1.2,ax,{top:-.2,step:.025,n:26},q=>ss(.22,.6,abs(q.x)),drape.sleeve)}
 relax(2,true)
 if(gather)for(const i of list)gather(S[i],B.Q[i],B)
 const by=new Float32Array(n).fill(1);if(drop){const [y0,y1,h]=drop;for(const i of list){const y=B.norm(S[i]).y;by[i]=y-y0;if(y<y1)S[i].y=B.denorm(0,h+(y-y0)*(y1-h)/(y1-y0),0).y}}
 // üst katman: alttaki kumaşın aynı köşesinden en az `gap` dışarıda durur
 if(over)for(let s=0;s<2;s++){
  // etek: aynı yükseklikte alttaki kumaşın yarıçapından dışarıda
  {const A=48,dy=.02,Y0=.76,N=26,M=new Float32Array(A*N);for(const p of over){if(!p||abs(p.x)>.27||p.y>1.24)continue;const a=((atan2(p.x,p.z+.01)/(2*pi)*A)%A+A)%A,h=(p.y-Y0)/dy,r=hypot(p.x,p.z+.01);for(let i=-1;i<3;i++)for(let j=-1;j<3;j++){const y=floor(h)+j;if(y>=0&&y<N){const k=y*A+(floor(a)+i+A)%A;M[k]=max(M[k],r)}}}
   for(const i of list){const p=S[i];if(abs(B.Q[i].x)>.22||p.y>1.16||p.y<Y0)continue;const a=((atan2(p.x,p.z+.01)/(2*pi)*A)%A+A)%A,h=max(0,min(N-1.001,(p.y-Y0)/dy)),i0=floor(a),f=a-i0,j=floor(h),g=h-j,q=(x,y)=>M[y*A+x%A],R=mix(mix(q(i0,j),q(i0+1,j),f),mix(q(i0,j+1),q(i0+1,j+1),f),g)+gap*.6*ss(1.16,1.10,p.y),r=hypot(p.x,p.z+.01);if(R>r&&r>.03){p.x*=R/r;p.z=-.01+(p.z+.01)*R/r}}}
  for(const i of list){const u=over[i];if(!u)continue;const d=(u.x-S[i].x)*B.N[i].x+(u.z-S[i].z)*B.N[i].z+(u.y-S[i].y)*B.N[i].y*(abs(B.Q[i].x)>.2?1:0)+gap;if(d>0)S[i].addScaledVector(B.N[i],d)}if(!s)relax(1,false)}
 const Q2=[];for(const i of list)Q2[i]=B.norm(S[i])
 // kesim: f=0 eğrisinde üçgenler kırpılır
 const out={p:[],j:[],w:[],q:[]},vm=new Map(),em=new Map(),tri=[]
 const add=(p,q,jw)=>{out.p.push(p);out.q.push(q);out.j.push(jw[0]);out.w.push(jw[1]);return out.p.length-1}
 // etek kısmı kalçayla birlikte uyluğu da izler: adımda pantolon kumaşı delmez
 const tl=B.idx('thigh_l'),tr=B.idx('thigh_r'),sw_=i=>{if(!drop||drop[0]<.5)return [B.J[i],B.W[i]];const q=Q2[i],w=.34*(1-ss(.85,.99,q.y));if(w<.01||abs(q.x)>.5)return [B.J[i],B.W[i]];const l=ss(-.07,.07,q.x);return blend(B.J[i],B.W[i],[tl,tr,tl,tr],[l,1-l,0,0],w)}
 const vtx=i=>{let k=vm.get(i);if(k===undefined)vm.set(i,k=add(S[i],Q2[i],sw_(i)));return k}
 const fv=new Float32Array(n);for(const i of list)fv[i]=min(f(drop&&Q2[i].y<drop[2]+.03?Q2[i].clone().setY(drop[2]+.03):Q2[i]),by[i])
 const cut=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;let e=em.get(k);if(e===undefined){const t=fv[a]/(fv[a]-fv[b]);e=add(S[a].clone().lerp(S[b],t),Q2[a].clone().lerp(Q2[b],t),blend(...sw_(a),...sw_(b),t));em.set(k,e)}return e}
 for(const F of B.F){if(!inn[F[0]]||!inn[F[1]]||!inn[F[2]])continue;const c=F.map(i=>fv[i]>0);if(!c[0]&&!c[1]&&!c[2])continue
  const poly=[];for(let e=0;e<3;e++){const a=F[e],b=F[(e+1)%3];if(fv[a]>0)poly.push(vtx(a));if(fv[a]>0!==fv[b]>0)poly.push(cut(a,b))}
  for(let k=2;k<poly.length;k++)tri.push([poly[0],poly[k-1],poly[k]])}
 // kenar kıvrımı
 const cnt=new Map();for(const t of tri)for(let e=0;e<3;e++){const a=t[e],b=t[(e+1)%3];cnt.set(a+'_'+b,(cnt.get(a+'_'+b)||0)+1)}
 const cs=new Set(em.values()),ne=new Map();for(const t of tri)for(let e=0;e<3;e++){const a=t[e],b=t[(e+1)%3];if(cs.has(a)&&cs.has(b)&&!cnt.get(b+'_'+a)){(ne.get(a)||ne.set(a,[]).get(a)).push(b);(ne.get(b)||ne.set(b,[]).get(b)).push(a)}}
 for(let s=0;s<5;s++){const u=new Map();for(const [i,m] of ne)if(m.length===2)u.set(i,out.p[m[0]].clone().add(out.p[m[1]]).multiplyScalar(.25).addScaledVector(out.p[i],.5));for(const [i,p] of u)out.p[i].copy(p)}
 const N=normals(out.p,tri),lip=new Map(),rimV=i=>{let k=lip.get(i);if(k===undefined)lip.set(i,k=add(out.p[i].clone().addScaledVector(N[i],-rim),out.q[i],[out.j[i],out.w[i]]));return k}
 const cuts=new Set(em.values()),rims=[];for(const t of [...tri])for(let e=0;e<3;e++){const a=t[e],b=t[(e+1)%3];if(cuts.has(a)&&cuts.has(b)&&!cnt.get(b+'_'+a)){const c=rimV(a),d=rimV(b);rims.push([b,a,c],[b,c,d])}}
 const G=assemble(B,out,[...tri,...rims],uv,tri.length);G.userData.S=S;return G
}
export function blend(ja,wa,jb,wb,t){const m={};for(let k=0;k<4;k++){m[ja[k]]=(m[ja[k]]||0)+wa[k]*(1-t);m[jb[k]]=(m[jb[k]]||0)+wb[k]*t}const e=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,4),s=e.reduce((a,x)=>a+x[1],0)||1;while(e.length<4)e.push([0,0]);return [e.map(x=>+x[0]),e.map(x=>x[1]/s)]}
// ön/arka yarı ayrı UV: köşeler dikişte çoğaltılır, normaller ortak kalır
function assemble(B,o,tri,uv,main){
 const N=normals(o.p,tri.slice(0,main));const pos=[],nor=[],uvs=[],sj=[],sw=[],ix=[],m=new Map()
 for(let i=0;i<o.p.length;i++)if(N[i].lengthSq()<.5)N[i].set(0,1,0)
 tri.forEach((t,ti)=>{const nz=ti<main?N[t[0]].z+N[t[1]].z+N[t[2]].z:o.q[t[0]].z+.03,fr=nz>=0
  for(const i of t){const k=i*2+(fr?1:0);let v=m.get(k);if(v===undefined){v=pos.length/3;m.set(k,v);pos.push(o.p[i].x,o.p[i].y,o.p[i].z);nor.push(N[i].x,N[i].y,N[i].z);const c=uv?uv(o.q[i],fr):[0,0];uvs.push(c[0],c[1]);sj.push(...o.j[i]);sw.push(...o.w[i])}ix.push(v)}})
 return geom(pos,nor,uvs,sj,sw,ix)
}
export function geom(pos,nor,uvs,sj,sw,ix){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(nor)g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(sj,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(sw,4));g.setIndex(ix);if(!nor)g.computeVertexNormals();return g}
// ── serbest parçalar: halka yüzeyler (yaka, kapüşon, ayakkabı, etek) kemiklere elle bağlanır
export function loft(B,rows,weights,{closeV=true,uvScale=[1,1]}={}){ // rows: Vector3[][]; her satır bir halka
 const pos=[],uvs=[],sj=[],sw=[],ix=[],R=rows.length,C=rows[0].length
 rows.forEach((row,r)=>{for(let c=0;c<=(closeV?C:C-1);c++){const p=row[c%C];pos.push(p.x,p.y,p.z);uvs.push(c/(closeV?C:C-1)*uvScale[0],r/(R-1)*uvScale[1]);const w=weights(p,r/(R-1),c/C);const e=w.slice(0,4);while(e.length<4)e.push(['pelvis',0]);sj.push(...e.map(x=>max(0,B.idx(x[0]))));const s=e.reduce((a,x)=>a+x[1],0)||1;sw.push(...e.map(x=>x[1]/s))}})
 const K=(closeV?C:C-1)+1;for(let r=0;r<R-1;r++)for(let c=0;c<K-1;c++){const a=r*K+c,b=a+1,d=a+K,e=d+1;ix.push(a,b,d,b,e,d)}
 const g=geom(pos,null,uvs,sj,sw,ix)
 if(closeV){const n=g.attributes.normal;for(let r=0;r<R;r++){const a=r*K,b=a+C;const v=new V().fromBufferAttribute(n,a).add(new V().fromBufferAttribute(n,b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}
 return g
}
export function mergeG(list){const N=k=>list.reduce((a,[g])=>a+g.attributes[k].array.length,0),A={position:new Float32Array(N('position')),normal:new Float32Array(N('normal')),uv:new Float32Array(N('uv')),skinIndex:new Uint16Array(N('skinIndex')),skinWeight:new Float32Array(N('skinWeight'))},ix=new Uint32Array(list.reduce((a,[g])=>a+g.index.count,0)),O={},out=new T.BufferGeometry();let v=0,t=0
 for(const [g,m] of list){for(const k in A){A[k].set(g.attributes[k].array,O[k]||0);O[k]=(O[k]||0)+g.attributes[k].array.length}const a=g.index.array;for(let i=0;i<a.length;i++)ix[t+i]=a[i]+v;out.addGroup(t,a.length,m);t+=a.length;v+=g.attributes.position.count}
 for(const k in A)out.setAttribute(k,new T.BufferAttribute(A[k],{uv:2,skinIndex:4,skinWeight:4}[k]||3));out.setIndex(new T.BufferAttribute(ix,1));return out}
// ── kumaş tuvali: metre biriminde çizim; ön ve arka yarı ayrı. bump tuvali kırışık/dikiş kabartması taşır
const KARO=new Map()
export class Cloth{
 constructor(kind,base){this.kind=kind;const top=kind==='top';this.W=top?1536:1024;this.H=top?1640:1024;this.c=document.createElement('canvas');this.b=document.createElement('canvas');for(const c of [this.c,this.b]){c.width=this.W;c.height=this.H}
  this.g=this.c.getContext('2d');this.k=this.b.getContext('2d');this.s=top?1536/1.52:1024/1.2;this.g.fillStyle=base;this.g.fillRect(0,0,this.W,this.H);this.k.fillStyle='#808080';this.k.fillRect(0,0,this.W,this.H)}
 px(x,y,front){if(!front)x=-x;return this.kind==='top'?[(x+.76)*this.s,(1.61-y)*this.s+(front?0:820)]:[(x+.3)*this.s+(front?0:512),(1.13-y)*(1024/1.13)]}
 static uv(kind){return kind==='top'?(q,f)=>[((f?q.x:-q.x)+.76)/1.52,1-((1.61-q.y)*(1536/1.52)+(f?0:820))/1640]:(q,f)=>[(((f?q.x:-q.x)+.3)/1.2)+(f?0:.5),1-(1.13-q.y)/1.13]}
 both(fn){fn(true);fn(false)}
 poly(front,pts,color,ctx=this.g){ctx.fillStyle=color;ctx.beginPath();pts.forEach((p,i)=>{const q=this.px(p[0],p[1],front);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.closePath();ctx.fill()}
 rect(front,x0,y0,x1,y1,color){this.poly(front,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],color)}
 line(front,pts,color,w=.002,{dash,ctx=this.g,blur=0,alpha=1}={}){if(blur){ // yumuşak çizgi: genişten dara 7 ince kat. Tuval süzgeci her çizgide bütün tuvali kopyalıyordu
  const A=+(/rgba\(.*,\s*([\d.]+)\)/.exec(color)?.[1]??1),t=min(.97,A*alpha)*(1-exp(-.59*w/blur)),n=7,k=(1-(1-t)**(1/n))/A;for(let i=0;i<n;i++)this.line(front,pts,color,max(w*.12,w+blur*(2.6-i*4.6/(n-1))),{dash,ctx,alpha:k});return}
  ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=w*this.s;ctx.lineCap='round';ctx.lineJoin='round';if(dash)ctx.setLineDash(dash.map(d=>d*this.s));ctx.beginPath();pts.forEach((p,i)=>{const q=this.px(p[0],p[1],front);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.stroke();ctx.restore()}
 // dikiş: renkte ince gölge + ip, kabartmada oluk
 seam(front,pts,thread){this.line(front,pts,'rgba(0,0,0,.20)',.002);this.line(front,pts,'#5c5c5c',.004,{ctx:this.k});if(thread)for(const o of [.005]){this.line(front,pts.map(p=>[p[0]+(p.length>2?p[2]*o:o),p[1]+(p.length>3?p[3]*o:0)]),thread,.0016,{dash:[.004,.003]})}}
 mirror(fn){fn(1);fn(-1)}
 text(front,s,x,y,size,color,font='900',fam='Outfit, Arial Black, sans-serif'){const g=this.g,[a,b]=this.px(x,y,front);g.save();g.fillStyle=color;g.font=`${font} ${size*this.s}px ${fam}`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,a,b);g.restore()}
 draw(front,x,y,fn){const g=this.g,[a,b]=this.px(x,y,front);g.save();g.translate(a,b);g.scale(this.s,-this.s);fn(g);g.restore()}
 fold(front,pts,w=.02,a=.5){this.line(front,pts,'#c8c8c8',w,{ctx:this.k,blur:w*.45,alpha:a});this.line(front,pts.map(p=>[p[0]+w*.35,p[1]-w*.7]),'#3a3a3a',w,{ctx:this.k,blur:w*.45,alpha:a})}
 // kumaş dokusu 512'lik bir karoya bir kez çizilir, parça karoyla tek seferde kaplanır: on binlerce ayrı çizgi yok
 karo(ad,n,ciz){let t=KARO.get(ad);if(!t){t=document.createElement('canvas');t.width=t.height=512;const g=t.getContext('2d');for(let i=0,m=n*262144/(this.W*this.H);i<m;i++)ciz(g,rnd()*512,rnd()*512);KARO.set(ad,t)}const g=this.g;g.save();g.fillStyle=g.createPattern(t,'repeat');g.fillRect(0,0,this.W,this.H);g.restore()}
 grain(n,a,len=1){this.karo('g'+this.kind+n+a+len,n,(g,x,y)=>{g.fillStyle=rnd()<.5?`rgba(0,0,0,${rnd()*a})`:`rgba(255,255,255,${rnd()*a})`;g.fillRect(x,y,1+rnd()*len,1)})}
 wrinkles(){ // hareketin toplandığı yerler
  if(this.kind==='top')this.both(f=>{this.mirror(s=>{for(let i=0;i<4;i++)this.fold(f,[[s*(.215+i*.012),1.40-i*.03],[s*(.13-i*.01),1.33-i*.05],[s*(.05+rnd()*.03),1.29-i*.06]],.016,.34);for(let i=0;i<5;i++)this.fold(f,[[s*(.43+i*.02),1.40],[s*(.44+i*.017+rnd()*.01),1.455],[s*(.425+i*.02),1.51]],.012,.4);for(let i=0;i<3;i++)this.fold(f,[[s*(.62+i*.022),1.41],[s*(.625+i*.022),1.5]],.01,.35)});for(let i=0;i<7;i++){const y=1.12-i*.032,x=(rnd()-.5)*.1;this.fold(f,[[-.19,y+rnd()*.03],[x,y-.012],[.19,y+rnd()*.03]],.014,.26)}})
  else this.both(f=>this.mirror(s=>{for(let i=0;i<5;i++)this.fold(f,[[s*.01,.875-i*.012],[s*(.09+i*.01),.90+i*.012-(f?0:.02)],[s*(.17),.935-i*.025]],.013,.42);for(let i=0;i<5;i++)this.fold(f,[[s*.05,.60-i*.035],[s*.115,.585-i*.035+(rnd()-.5)*.02],[s*.185,.605-i*.035]],.012,f?.3:.5);for(let i=0;i<6;i++)this.fold(f,[[s*.05,.06+i*.032],[s*.115,.052+i*.034],[s*.185,.066+i*.03]],.014,.45)}))
 }
 shade(){this.g.save();this.g.globalAlpha=.32;this.g.globalCompositeOperation='multiply';this.g.filter='contrast(1.15) brightness(1.65)';this.g.drawImage(this.b,0,0);this.g.restore()}
 textures(){const mk=(c,sr)=>{const t=new T.CanvasTexture(c);if(sr)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};return {map:mk(this.c,true),bumpMap:mk(this.b)}}
}
export {ss,mix,g2,rnd,normals}

