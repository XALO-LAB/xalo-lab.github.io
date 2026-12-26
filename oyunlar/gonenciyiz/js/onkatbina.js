import * as T from './three.js'
import {loadModel} from './assets.js'
// ═══════════════ v54 Onuncu Kat: apartman ve altı sakin ═══════════════
// Bina: kat_1…kat_10, cam_2…cam_10 (pencereler ayrı, ışığı yanar), cati. Piyon p, k. katın sahanlığında sabit x'te durur.
// Kat değişince: çıkan kapıdan girer, geçtiği katların camı sırayla yanar, üstte çıkar; inen sahanlıktan sahanlığa seker.
const {sin,cos,abs,min,max,PI:pi,exp}=Math,O=.035,Q=O/.030,BOY=1.5,yum=k=>k*k*(3-2*k)
export const KAT=O
let M=null
export const binaYukle=()=>M?Promise.resolve(true):Promise.all([loadModel('masa/onkat_bina'),loadModel('masa/onkat_piyon')]).then(([b,p])=>{if(!b||!p)return false;const K={};for(const g of [b,p])g.scene.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;Object.assign(m.material,{roughness:.6,metalness:0,envMapIntensity:.7});if(m.material.map)m.material.map.anisotropy=8}});for(const g of [b,p])for(const q of g.scene.children.length===1&&!g.scene.children[0].isMesh&&!/^(kat|cam|cati|piyon)/.test(g.scene.children[0].name)?g.scene.children[0].children:g.scene.children)K[q.name]=q;M=K;return !!K.kat_1&&!!K.piyon_1})
export const binaVar=()=>!!M
const kopya=(ad,y)=>{const q=M[ad].clone();q.position.set(0,y,0);return q}
export function apartman(N){const G=new T.Group(),ic=new T.Group();ic.scale.setScalar(O);G.add(ic);G.cam={};for(let k=1;k<=N;k++){ic.add(kopya('kat_'+k,k-1));if(M['cam_'+k]){const c=kopya('cam_'+k,k-1);let m;c.traverse(q=>{if(q.isMesh)m=q.material=m||q.material.clone()});m.emissive=new T.Color('#ffb848');m.emissiveMap=m.map;m.emissiveIntensity=0;ic.add(c);G.cam[k]=m}}ic.add(kopya('cati',N))
 // sahanlık çizgisi: son kata bir kala uyarı
 const s=G.serit=new T.Mesh(new T.BoxGeometry(6.0,.05,.05),new T.MeshBasicMaterial({color:'#ff9f1c',toneMapped:false}));s.position.set(0,N-2+.03,5.6-.5*(N-2)+.62);s.position.y+=.07;s.visible=false;ic.add(s);G.N=N
 // oynayanın rengi: dolu katın sahanlık kenarı yanar, aynı kattakiler çizgiyi bölüşür
 G.renk=Array.from({length:6},()=>{const m=new T.Mesh(new T.BoxGeometry(1,.17,.12),new T.MeshBasicMaterial({toneMapped:false}));m.visible=false;ic.add(m);return m});return G}
export const yerZ=k=>(5.6-.5*(k-1)+(k===1?.9:.27))*O,yerX=p=>(-2.1+.98*p)*O,yerY=k=>(k-1)*O+.001
export function sakin(p,renk){const G=new T.Group(),ic=new T.Group(),h=new T.Mesh(new T.RingGeometry(.0150*Q*1.25,.0185*Q*1.25,28,1,0,pi*1.5),new T.MeshBasicMaterial({color:renk,side:T.DoubleSide,toneMapped:false}));ic.scale.setScalar(O*BOY);ic.add(kopya('piyon_'+(p%6+1),0));h.rotation.x=-pi/2;h.position.y=.0016;h.visible=false;G.add(ic,h);Object.assign(G,{ic,h,sallan:0,bas:3+p*1.3});return G}
// oynayan kat değişimleri: p → {a: eski kat, b: yeni kat, t, dl}
const yol=new Map(),yanan={}
export const katDegis=(p,a,b,dl=.25)=>{if(a!==b)yol.set(p,{a,b,t:-dl})}
export const temizle=()=>yol.clear()
let zaman=0,sonSira=-1,siraT=9
// D: {bina, sakinler:[G…], katlar:[…], sira, kavga: katı ya da 0, bitti, ses(ad,o)}
export function katKare(dt,D){zaman+=dt;const {bina:B}=D;for(const k in yanan)yanan[k]=max(0,yanan[k]-dt*3)
 if(D.sira!==sonSira){sonSira=D.sira;siraT=0}siraT+=dt
 D.sakinler.forEach((G,p)=>{if(!G)return;const q=yol.get(p),ic=G.ic;let x=0,y=0,z=0,s=1,d=0,rx=0;if(q){q.t+=dt;const yon=q.b>q.a?1:-1,n=abs(q.b-q.a),t=max(0,q.t),A=yerY(q.a)-yerY(q.b),Z=yerZ(q.a)-yerZ(q.b)
   if(yon>0){const son=.25+n*.18;if(t<.25){const u=yum(t/.25);y=A;z=Z-u*.030*Q;s=1-.35*u;x=0}else if(t<son){s=0;const k=min(q.b,q.a+1+Math.floor((t-.25)/.18));if(q.k!==k){q.k=k;yanan[k]=1;D.ses('ui_click_002',{vol:.3,rate:.8+k*.06})}}else{const u=min(1,(t-son)/.28);if(!q.zil){q.zil=1;D.ses('bell',{vol:.25,rate:1.3})}z=-.030*Q*(1-yum(u));s=.65+.35*u;if(u>=1)yol.delete(p)}}
   else{const u=t/.16,i=Math.floor(u),f=u-i;if(i<n){const k=q.a-i,k2=k-1;y=yerY(k)+(yerY(k2)-yerY(k))*f+.018*4*f*(1-f)-yerY(q.b);z=yerZ(k)+(yerZ(k2)-yerZ(k))*f-yerZ(q.b);rx=f*pi*2;if(q.k!==i&&i){q.k=i;D.ses('impact_plate_light',{vol:.3,rate:.9+i*.05})}}else{G.sallan=.8;yol.delete(p)}}}
  else{if(D.sira===p&&siraT<.9)y=.012*abs(sin(siraT/.45*pi));G.bas-=dt;if(G.bas<0)G.bas=5+Math.random()*4;if(G.bas<.9)d=.5*sin(G.bas/.9*pi)*(p%2?1:-1);if(G.sallan>0){G.sallan-=dt;d=.45*sin(G.sallan*24)*G.sallan}}
  if(D.bitti===p){y=.014*abs(sin(zaman*5));d=zaman*2.2}
  ic.visible=s>0;ic.position.set(x,y,z);ic.scale.setScalar(O*BOY*max(.01,s));ic.rotation.set(rx,d,0);G.h.visible=D.sira===p&&!q&&D.bitti==null;G.h.rotation.z=zaman*1.6})
 if(!B?.cam)return;const son=D.katlar.filter((k,p)=>D.sakinler[p]&&k===B.N-1).length&&D.bitti==null
 for(const k in B.cam){const m=B.cam[k],var_=D.katlar.some((q,p)=>q===+k&&!yol.has(p)),kv=D.kavga===+k;let e=var_?.9:0;e=max(e,(yanan[k]||0)*1.5);if(D.bitti!=null)e=(zaman*4)%(B.N+4)>k?1.5:.2;if(kv){m.emissive.set('#ff3b30');e=.35+.75*(sin(zaman*9)*.5+.5)}else m.emissive.set('#ffb848');m.emissiveIntensity+=(e-m.emissiveIntensity)*min(1,dt*12)}
 B.renk?.forEach((m,p)=>{const G=D.sakinler[p],k=D.katlar[p];m.visible=!!G&&k>0&&!yol.has(p);if(!m.visible)return;const L=D.katlar.map((q,i)=>i).filter(i=>D.sakinler[i]&&D.katlar[i]===k&&!yol.has(i)),n=L.length,w=6/n;m.scale.x=w-.08;m.position.set(-3+w*(L.indexOf(p)+.5),k-1+.05,5.6-.5*(k-1)+.70+(k===1?.55:0));m.material.color.copy(G.h.material.color)})
 B.serit.visible=!!son;if(son)B.serit.material.color.set('#ff9f1c').multiplyScalar(.55+.45*sin(zaman*5))}
