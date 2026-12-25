import * as T from './three.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
// ═══════════════ v26 BMX: model ve duruş dönüşü ═══════════════
// Burun -z yönünde, teker altı y=0. Gidonla çatal bir grupta, kadro ayrı grupta: tailwhip'te kadro çatalın çevresinde döner.
const {sin,cos,PI:pi}=Math,X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1),Y=new T.Vector3(0,1,0)
export const OLCU={gidonZ:-.36,gidonY:.95,gidonW:.31,gobekY:.29,krank:.165,seleY:.68}
export const RENKLER=['#d4ff1e','#ff3b30','#1f6feb','#f4f1ea','#15161a','#ff8a1e','#8b5cf6','#17b890','#ff5fa2','#c9a227']
const boru=(a,b,r,n=8)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,d.clone().normalize()));const m=A.addScaledVector(d,.5);return g.translate(m.x,m.y,m.z)}
const kutu=(x,y,z,w,h,d,rx=0)=>new T.BoxGeometry(w,h,d).rotateX(rx).translate(x,y,z)
const halka=(R,r,n=36)=>new T.TorusGeometry(R,r,8,n).rotateY(pi/2)
let ORT=null
function ortak(){ // geometri ve ortak malzemeler bütün bisikletlerde aynı
 if(ORT)return ORT
 const jantlar=[];for(let i=0;i<18;i++){const a=i/18*2*pi,k=i%2?.028:-.028;jantlar.push(boru([k,0,0],[0,sin(a)*.205,cos(a)*.205],.0022,4))}
 const B=[0,.29,.02],H=[0,.70,-.375],S=[0,.56,.145],A=[0,.25,.41],kadro=mergeGeometries([boru(H,B,.021),boru([0,.72,-.36],S,.018),boru(B,[0,.60,.155],.017),...[-1,1].flatMap(s=>[boru([s*.035,.29,.05],[s*.055,.25,.41],.0115),boru([s*.03,.55,.15],[s*.055,.25,.41],.0095)]),boru([0,.64,-.385],[0,.78,-.355],.026,12)])
 const catal=mergeGeometries([...[-1,1].flatMap(s=>[boru([s*.055,.62,-.40],[s*.058,.25,-.52],.0135),boru([0,.62,-.40],[s*.055,.62,-.40],.015)]),boru([0,.60,-.40],[0,.82,-.355],.016)])
 const gidon=mergeGeometries([boru([0,.80,-.375],[0,.83,-.42],.022),boru([-.07,.825,-.40],[.07,.825,-.40],.012),...[-1,1].flatMap(s=>[boru([s*.07,.825,-.40],[s*.17,.94,-.375],.012),boru([s*.17,.94,-.375],[s*.35,.955,-.35],.012)]),boru([-.135,.90,-.385],[.135,.90,-.385],.009)])
 const tutamak=mergeGeometries([-1,1].map(s=>boru([s*.24,.9475,-.364],[s*.355,.9556,-.35],.0175,10)))
 const sele=mergeGeometries([new T.SphereGeometry(.075,14,10).scale(.85,.36,1).translate(0,.675,.20),new T.SphereGeometry(.04,12,8).scale(.75,.45,1.9).translate(0,.672,.10)]),lastik=halka(.224,.027),jant=halka(.205,.012),tel=mergeGeometries([...jantlar,boru([-.05,0,0],[.05,0,0],.017)])
 const krank=mergeGeometries([boru([-.05,0,0],[.05,0,0],.02),kutu(.06,-.0825,0,.012,.18,.022),kutu(-.06,.0825,0,.012,.18,.022),new T.TorusGeometry(.062,.007,6,24).rotateY(pi/2).translate(.045,0,0)]),pedal=kutu(0,0,0,.095,.018,.085),zincir=mergeGeometries([boru([.045,.35,.02],[.045,.272,.41],.0035,4),boru([.045,.23,.02],[.045,.228,.41],.0035,4)])
 const m=(c,r,k=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:k})
 return ORT={kadro,catal,gidon,tutamak,sele,lastik,jant,tel,krank,pedal,zincir,siyah:m('#121214',.82),celik:m('#c9ccd2',.28,.95),koyu:m('#26272b',.45,.7)}
}
export function bisiklet(renk=[0,3,4]){
 const O=ortak(),mal=i=>new T.MeshStandardMaterial({color:RENKLER[renk[i]]||RENKLER[0],roughness:i===2?.75:.3,metalness:i===1?.6:.25}),M=[mal(0),mal(1),mal(2)]
 const g=new T.Group(),on=new T.Group(),onIc=new T.Group(),kd=new T.Group(),kdIc=new T.Group(),ad=(p,geo,m,y=0,z=0)=>{const q=new T.Mesh(geo,m);q.position.set(0,y,z);q.castShadow=true;p.add(q);return q}
 const EK=-.385;on.position.z=kd.position.z=EK;onIc.position.z=kdIc.position.z=-EK;on.add(onIc);kd.add(kdIc);g.add(on,kd)
 ad(onIc,O.catal,O.celik);ad(onIc,O.gidon,O.koyu);ad(onIc,O.tutamak,M[2]);ad(kdIc,O.kadro,M[0]);ad(kdIc,O.sele,M[2]);ad(kdIc,O.zincir,O.koyu)
 const teker=(p,z)=>{const t=new T.Group();t.position.set(0,.25,z);p.add(t);ad(t,O.lastik,O.siyah);ad(t,O.jant,M[1]);ad(t,O.tel,O.celik).castShadow=false;return t},t1=teker(onIc,-.52),t2=teker(kdIc,.41),kr=new T.Group();kr.position.set(0,.29,.02);kdIc.add(kr);ad(kr,O.krank,O.celik)
 const pd=[1,-1].map(s=>{const p=ad(kr,O.pedal,O.koyu);p.position.set(s*.115,-s*OLCU.krank,0);return p})
 return {g,M,renkle(r){for(let i=0;i<3;i++)M[i].color.set(RENKLER[r[i]]||RENKLER[0])},
  // b: duruş paketi (bmx.js poz)
  guncel(b){on.rotation.y=b.gd||0;kd.rotation.y=b.kd||0;t1.rotation.x=-(b.tk||0);t2.rotation.x=-(b.tk||0);kr.rotation.x=-(b.pd||0);for(const p of pd)p.rotation.x=(b.pd||0);don(g,b)},
  sil(){g.removeFromParent();for(const m of M)m.dispose()}}
}
// Bisikletle binici aynı matrisle döner: önce burun açısı (havada gövde ortasından, manualde arka tekerden), sonra yatış
const c=new T.Vector3(),qx=new T.Quaternion(),qz=new T.Quaternion()
export function don(o,b,ek){
 const h=b.hv||0,m=(b.mn||0)*(1-h);c.set(0,.72*h,.41*m);qx.setFromAxisAngle(X,b.eg||0);qz.setFromAxisAngle(Z,b.yt||0)
 if(!ek){o.position.set(0,0,0);o.quaternion.identity()}
 o.position.sub(c).applyQuaternion(qx).add(c).applyQuaternion(qz);o.quaternion.premultiply(qx).premultiply(qz)
}
