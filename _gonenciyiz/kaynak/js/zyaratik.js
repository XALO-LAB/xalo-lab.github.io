import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {clone} from './SkeletonUtils.js'
import {assetURL} from './assets.js'
import {loadLibrary} from './avatar2.js'
import {morphBody} from './tailor.js'
import {kurk,boynuz} from './kurk.js'
// ═══════════════ v25 Karakoncolos: insan iskeleti uzatılır, üstüne kıl kartları serilir ═══════════════
const {sin,abs,min,max}=Math,V=T.Vector3
export async function yaratik(B){
 const [clips,base]=await Promise.all([loadLibrary(),new GLTFLoader().loadAsync(assetURL('ual/Superhero_Male.glb'))]),sc=clone(base.scene),bn={};let body=null
 sc.traverse(o=>{if(o.isBone&&!bn[o.name])bn[o.name]=o;if(o.isMesh){o.frustumCulled=false;if(/super/i.test(o.name))body=o;else o.visible=false}})
 const deri=new T.MeshStandardMaterial({color:'#1a1512',roughness:.8,envMapIntensity:.15}),kil=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide,envMapIntensity:.2}),kemik=new T.MeshStandardMaterial({color:'#4a4036',roughness:.7})
 body.geometry=morphBody(body.geometry,'siska');body.material=deri;body.castShadow=true
 const kg=kurk(body.geometry,{n:9500,boy:q=>q.y>1.56?.13:q.y>1.36&&abs(q.x)<.26?.2:abs(q.x)>.3?.11:q.y>.95?.13:.085,atla:q=>q.z>.035&&q.y>1.54&&q.y<1.73||abs(q.x)>.69||q.y<.05}),km=new T.SkinnedMesh(kg,kil);km.bind(body.skeleton,body.bindMatrix);km.frustumCulled=false;km.castShadow=true;body.parent.add(km)
 // uzuvlar kemik aralığı açılarak uzar; deri aradaki köşelerde kendiliğinden gerilir
 for(const s of ['l','r']){bn['lowerarm_'+s].position.multiplyScalar(1.22);bn['hand_'+s].position.multiplyScalar(1.5);bn['calf_'+s].position.multiplyScalar(1.1);bn['foot_'+s].position.multiplyScalar(1.16);for(const n in bn)if(new RegExp('^(index|middle|ring|pinky|thumb)_0[23]_'+s).test(n))bn[n].position.multiplyScalar(1.7)}
 bn.neck_01.position.multiplyScalar(1.12)
 const sk=body.skeleton,kafa=new T.Group();kafa.matrixAutoUpdate=false;kafa.matrix.copy(sk.boneInverses[sk.bones.indexOf(sk.bones.find(b=>b.name==='Head'))]);bn.Head.add(kafa)
 const ust=new T.Group();ust.position.set(0,1.755,.01);kafa.add(ust);for(const s of [-1,1])ust.add(boynuz(s,kemik,1.15))
 const gozM=new T.MeshBasicMaterial({color:'#000',toneMapped:false,fog:false}),gozG=new T.SphereGeometry(1,10,8),goz=[-1,1].map(s=>{const m=new T.Mesh(gozG,gozM);B.add(m);m.visible=false;return m}),gy=[-1,1].map(s=>{const o=new T.Object3D();o.position.set(s*.034,1.665,.108);kafa.add(o);return o})
 const root=new T.Group();root.add(sc);root.visible=false;B.add(root);root.updateMatrixWorld(true)
 const boy0=1.46;sc.scale.setScalar(boy0)
 const mix=new T.AnimationMixer(sc),A={};let cur='';const oyna=(n,r=1,f=.3)=>{if(!clips[n])n='Idle_Loop';const a=A[n]||(A[n]=mix.clipAction(clips[n]));if(cur===n){a.timeScale=r;return}const o=A[cur];a.reset().setEffectiveWeight(1).play();a.timeScale=r;if(o)o.crossFadeTo(a,f,false);cur=n}
 const w=new V(),qa=new T.Quaternion(),X=new V(1,0,0),dondur=(b,a)=>{ // kemiği dünyada gövdenin sağ ekseninde çevir
  X.set(1,0,0).applyQuaternion(root.quaternion);qa.setFromAxisAngle(X,a);const p=b.parent.getWorldQuaternion(new T.Quaternion()),q=b.getWorldQuaternion(new T.Quaternion());b.quaternion.copy(p.invert().multiply(qa.multiply(q)));b.updateMatrixWorld(true)}
 let egik=0,dy=0,bakis=0,b0=null,uzun=0
 const Y={root,mix,parlak:0,tas:0,oyna,
  // k: {st,v,kos,bak:kafa eğimi,uz:kameraya uzaklık}
  kare(dt,k){
   const v=k.v;if(k.kos)oyna('Sprint_Loop',max(.7,v/5.2),.2);else if(v>.25)oyna('Zombie_Walk_Fwd_Loop',max(.55,min(1.9,v/1.15)));else oyna(k.st==='soru'?'Zombie_Idle_Loop':'Crouch_Idle_Loop',.7)
   if(!Y.tas)mix.update(dt);root.updateMatrixWorld(true)
   egik+=((k.eg??(k.kos?1.0:k.st==='soru'?.22:.26))-egik)*min(1,k.eg!==undefined?1:dt*5);bakis+=((k.bas??(k.kos?-1.75:k.st==='soru'?-.95:-.8))-bakis)*min(1,k.bas!==undefined?1:dt*5)
   if(!Y.tas||!Y.donmus){for(const n of ['spine_01','spine_02','spine_03'])dondur(bn[n],egik/3);dondur(bn.neck_01,bakis*.5);dondur(bn.Head,bakis*.5+(k.st==='soru'?.12*sin(performance.now()*.0009):0));if(Y.tas)Y.donmus=true}
   // uzayan bacaklar yere otursun: en alttaki ayak zemine
   let y=1e9;for(const n of ['foot_l','foot_r'])y=min(y,bn[n].getWorldPosition(w).y);const hedef=root.position.y+.10*boy0-y;dy+=(hedef-dy)*min(1,dt*18);sc.position.y+=(dy)*min(1,dt*18);if(abs(sc.position.y)>1.2)sc.position.y=0
   // dolmuş: boyun uzar, kafa verilen dünya noktasına ve yöne gider
   {const b=bn.Head;b0||=b.position.clone();if(k.kafa){const u=k.kafa.u,p=b.parent;p.updateMatrixWorld(true);b.position.copy(b0).lerp(p.worldToLocal(w.copy(k.kafa.p)),u);b.quaternion.slerp(p.getWorldQuaternion(qa).invert().multiply(k.kafa.q),u);b.updateMatrixWorld(true);uzun=1}else if(uzun){uzun=0;b.position.copy(b0)}}
   const on=Y.parlak>.02;goz.forEach((g,i)=>{g.visible=root.visible&&on;if(on){gy[i].getWorldPosition(w);g.position.copy(w).sub(B.position);g.scale.setScalar(.012*boy0+k.uz*.00085)}});gozM.color.setRGB(2.6*Y.parlak,1.75*Y.parlak,.55*Y.parlak)},
  tasla(u){Y.tas=u;deri.color.set('#1a1512').lerp(new T.Color('#77736b'),u);kemik.color.set('#4a4036').lerp(new T.Color('#8a867c'),u);kil.color.setRGB(1+u*9,1+u*9,1+u*9);if(!u)Y.donmus=false},
  gizle(){root.visible=false;for(const g of goz)g.visible=false}}
 return Y}
