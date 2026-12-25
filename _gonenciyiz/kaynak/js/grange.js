
import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {assetURL,loadModel} from './assets.js'
import {GUNS,CATS,gunIDs,gunWall,gunsReady} from './guns.js'
// ═══════════════ v16 poligon ═══════════════
// Cansız mankenler rayda kayar, vurulunca geriye yatar ve kalkar. Kafa 100, gövde 50, uzuv 20; mesafe çarpanı.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,floor}=Math
export async function range({aiming:ctxAim=()=>false,bank,chaos,notify,scores,fight,cam,hero,shake,kick,slow,icon,bag,kinds,hurt,yaw,openMenu,itemImg,leaveCard},{W,H,F,B,O}){
 const M=H.MAT,b=H.builder(B),R=F.RANGE,LX=43.2,ZC=23.2,HW=5.6,targets=[],decals=[],state={run:null,muzzle:0,rec:0},LANES=[-4.2,-1.4,1.4,4.2].map(z=>z+ZC),GY=F.ground(LX,ZC)
 // sundurmalı atış hattı: dört kulvar
 b.box(LX+.9,.06,ZC,4.4,.14,HW*2+.4,M.deck);H.platforms.push({x0:LX-1.3,x1:LX+3.1,z0:ZC-HW-.2,z1:ZC+HW+.2,y:()=>.13})
 for(const z of [-HW,HW])for(const x of [LX-1.1,LX+2.9])b.box(x,1.4,ZC+z,.14,2.8,.14,M.beam),H.rects.push([x-.07,x+.07,ZC+z-.07,ZC+z+.07,-1,2.8,'direk'])
 b.box(LX+.9,2.86,ZC,5,.1,HW*2+.7,M.beam,{rz:-.06});b.box(LX+.9,2.96,ZC,5.2,.05,HW*2+.9,M.sheet||M.roof,{rz:-.06,s:2.4});for(let i=0;i<5;i++)b.box(LX+.9,2.73,ZC-HW+i*HW/2,4.8,.12,.09,M.beam,{rz:-.06})
 W.roofs=W.roofs||[];W.roofs.push([LX-1.6,LX+3.4,ZC-HW-.3,ZC+HW+.3,2.72])
 LANES.forEach((z,i)=>{b.box(LX-.8,.98,z,.56,.06,2.1,M.woodL);for(const q of [-.95,.95])b.box(LX-.8,.52,z+q,.46,.9,.07,M.beam);H.rects.push([LX-1.08,LX-.52,z-1.05,z+1.05,-1,1.02,'tezgah']);if(i<3){b.box(LX-.6,1.25,z+1.4,1.2,2.1,.05,M.woodL);H.rects.push([LX-1.2,LX,z+1.36,z+1.44,-1,2.3,'bolme'])}})
 // çit, tabela, mesafe levhaları
 for(const s of [-1,1])for(let x=R.x0+4;x<LX-1.4;x+=2.4){const z=ZC+s*(HW+.5);b.cyl(x,.5,z,.05,.06,1,M.beam,{n:8});if(x+2.4<LX-1.2)for(const y of [.45,.85])b.box(x+1.2,y,z,2.4,.08,.05,M.woodL)}
 for(const s of [-1,1])H.rects.push([R.x0+4,LX-1.4,ZC+s*(HW+.5)-.07,ZC+s*(HW+.5)+.07,-1,.95,'cit'])
 const sign=(t,x,z,w,h,y,bg='#f3ead2',fg='#1d1a16',ry=pi/2)=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,c.height);g.fillStyle=fg;g.font=`900 ${c.height*.62|0}px Outfit, Arial Black`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,c.height*.53);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.BoxGeometry(w,h,.04),new T.MeshStandardMaterial({map:tx,roughness:.8}));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;B.add(m)}
 for(const d of [5,10,15,20])sign(d+' m',LX-1-d,ZC-HW-.15,.7,.36,.8),b.box(LX-1-d,.35,ZC-HW-.15,.06,.7,.06,M.beam)
 sign('POLİGON',LX+3.4,ZC-2.2,2.4,.46,2.55,'#7c1f16','#fff1d8')
 // saman balyaları (kurşun tutar)
 const hay=new T.MeshStandardMaterial({color:'#c9a552',roughness:1}),HX=R.x0+3.6;for(let i=0;i<6;i++)for(let j=0;j<2+(i%3===1);j++)b.box(HX+(j%2)*.2,.4+j*.78+max(0,F.ground(HX,ZC)),ZC-5+i*2,1.05,.76,1.9,hay,{b:.09,ry:(rnd()-.5)*.09})
 H.rects.push([HX-.6,HX+.7,ZC-6,ZC+6,-1,1.6,'saman'])
 // ── silah duvarı: bütün modeller askıda
 for(const s of [-1,1])b.tube([40.6+s*.8,0,16.56],[40.6+s*.8,2.75,16.56],.04,M.steel);b.box(40.6,1.95,16.55,1.62,1.35,.03,M.black)
 const WZ=ZC+HW+.75,WX=LX+.75;b.box(WX,1.42,WZ+.05,4.5,2.5,.06,new T.MeshStandardMaterial({color:'#ddd6c6',roughness:.9}));for(const x of [-2.2,0,2.2])b.box(WX+x,1.3,WZ+.11,.1,2.6,.08,M.beam);b.box(WX,.5,WZ-.2,4.5,.05,.5,M.woodL);b.box(WX,2.72,WZ-.1,4.7,.05,.5,M.beam);H.rects.push([WX-2.3,WX+2.3,WZ-.42,WZ+.16,-1,2.7,'silahlik']);b.flush()
 await gunsReady;const long=gunIDs.filter(k=>!/[tr]/.test(GUNS[k].cat)),short=gunIDs.filter(k=>/[tr]/.test(GUNS[k].cat)),slotOf=k=>{const i=long.indexOf(k);if(i>=0){const c=i%4,r=floor(i/4);return [WX-1.62+c*1.08,2.36-r*.42]}const j=short.indexOf(k);return [WX-1.9+j*.76,.78]}
 const wall=gunWall((k,q)=>{const [x,y]=slotOf(k),sc=(q.z[1]-q.z[0])>1.02?.86:1,m=new T.Matrix4().makeRotationY(-pi/2).scale(new T.Vector3(sc,sc,sc));const mid=(q.z[0]+q.z[1])/2*sc;m.setPosition(x+mid*1,y,WZ-.07);return m});if(wall){wall.castShadow=false;wall.receiveShadow=true;B.add(wall)}
 // ── mankenler
 const G=await new GLTFLoader().loadAsync(assetURL('ual/UAL1.glb')).catch(()=>null);const {clone}=await import0()
 const skin=new T.MeshStandardMaterial({color:'#d9c3a3',roughness:.62}),joint=new T.MeshStandardMaterial({color:'#8d6f4e',roughness:.5}),ringTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(const [r,k] of [[124,'#f4efe2'],[98,'#1b1b1b'],[72,'#1e6fb8'],[48,'#c8281e'],[22,'#f2c21a']]){g.fillStyle=k;g.beginPath();g.arc(128,128,r,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 const pose={upperarm_l:[0,0,1.18],upperarm_r:[0,0,-1.18],lowerarm_l:[0,0,.18],lowerarm_r:[0,0,-.18]}
 const mk=(d,z,opt={})=>{const g=new T.Group(),tilt=new T.Group();g.add(tilt);const k=H.builder(tilt);k.cyl(0,.05,0,.34,.36,.1,M.black,{n:20});k.cyl(0,.5,-.16,.025,.025,.95,M.steel);k.flush();if(G){const o=clone(G.scene);o.traverse(q=>{if(q.isSkinnedMesh){q.material=/Joint/.test(q.material.name)?joint:skin;q.castShadow=q.receiveShadow=true;q.frustumCulled=false}});o.updateMatrixWorld(true);const down=(a,b2,dir)=>{const A=o.getObjectByName(a),Bn=o.getObjectByName(b2);if(!A||!Bn)return;const p=A.getWorldPosition(new T.Vector3()),q=Bn.getWorldPosition(new T.Vector3()).sub(p).normalize(),w=A.getWorldQuaternion(new T.Quaternion()),t=new T.Quaternion().setFromUnitVectors(q,dir.normalize()).multiply(w),pw=A.parent.getWorldQuaternion(new T.Quaternion()).invert();A.quaternion.copy(pw.multiply(t));A.updateMatrixWorld(true)};const v=opt.pose||0;for(const [s,q] of [['l',1],['r',-1]]){down('upperarm_'+s,'lowerarm_'+s,new T.Vector3(q*(v===1?.9:.24),v===1?.1:-1,v===2&&q<0?.9:.05));down('lowerarm_'+s,'hand_'+s,new T.Vector3(q*(v===1?.2:.12),v===1?1:-1,v===2&&q<0?1.4:.16))}o.position.y=.1;tilt.add(o)}
  const rg=new T.Mesh(new T.CircleGeometry(.15,32),new T.MeshStandardMaterial({map:ringTex,roughness:.8}));rg.position.set(0,1.32,.165);tilt.add(rg);const hd=new T.Mesh(new T.CircleGeometry(.055,20),new T.MeshStandardMaterial({map:ringTex,roughness:.8}));hd.position.set(0,1.70,.135);tilt.add(hd)
  g.rotation.y=pi/2;const x=LX-1-d;z+=ZC;g.position.set(x,F.ground(x,z),z);B.add(g);const t={g,tilt,x,z0:z,z,d,a:0,v:0,down:0,wob:0,wv:0,phase:rnd()*6,sp:opt.sp||0,amp:opt.amp||0,hp:3};targets.push(t);if(t.amp){const r=new T.Mesh(new T.BoxGeometry(.09,.05,t.amp*2+1),M.steel);r.position.set(x,F.ground(x,z)+.02,z);r.receiveShadow=true;B.add(r)}return t}
 mk(6,-4);mk(8,2.6,{pose:2});mk(11,0,{amp:2.6,sp:.8});mk(13.5,-3.4,{pose:1});mk(15,3.6,{amp:1.6,sp:1.2,pose:2});mk(18,-1.4,{amp:3,sp:1});mk(20.5,1.8,{pose:1});mk(21.4,-4)
 async function import0(){return import1}
 // ── isabet
 const ray=new T.Ray(),hitP=new T.Vector3(),sph=new T.Sphere(),tmp=new T.Vector3(),inv=new T.Matrix4()
 const PARTS=[['Kafa',100,[0,1.70,0],.135],['Göğüs',50,[0,1.36,0],.2],['Karın',50,[0,1.08,0],.18],['Bacak',20,[.1,.72,0],.12],['Bacak',20,[-.1,.72,0],.12],['Bacak',20,[.11,.32,0],.1],['Bacak',20,[-.11,.32,0],.1],['Kol',20,[.3,1.2,.02],.085],['Kol',20,[-.3,1.2,.02],.085]]
 function castTargets(o,d,maxD){let best=null;for(const t of targets){if(t.down>0)continue;t.tilt.updateWorldMatrix(true,false);inv.copy(t.tilt.matrixWorld).invert();ray.origin.copy(o).applyMatrix4(inv);tmp.copy(o).add(d).applyMatrix4(inv).sub(ray.origin);ray.direction.copy(tmp.normalize());for(const [n,p,c,r] of PARTS){sph.center.set(...c);sph.radius=r;if(!ray.intersectSphere(sph,hitP))continue;const w=hitP.clone().applyMatrix4(t.tilt.matrixWorld),D=w.distanceTo(o);if(D<maxD&&(!best||D<best.D))best={t,n,p,D,w}}}return best}
 const holeM=new T.MeshBasicMaterial({color:'#0a0806',polygonOffset:true,polygonOffsetFactor:-4,transparent:true,opacity:.9,depthWrite:false}),holeG=new T.CircleGeometry(.022,10)
 function hole(w,parent,nx,nz){const m=new T.Mesh(holeG,holeM);parent.updateWorldMatrix?.(true,false);m.position.copy(parent.worldToLocal(w.clone()));m.lookAt(m.position.x+nx,m.position.y,m.position.z+nz);parent.add(m);decals.push(m);if(decals.length>140)decals.shift().removeFromParent()}
 const flash=new T.PointLight(0xffb45a,0,9,2);flash.position.set(0,-50,0);B.add(flash);let flashOn=false // baştan sahnede: ilk atışta gölgelendiriciler yeniden derlenmez
 const tracers=[];const trM=new T.MeshBasicMaterial({color:new T.Color(4,3,1.4),toneMapped:false,transparent:true,opacity:.8})
 const TM={isik:new T.MeshBasicMaterial({color:new T.Color(.8,3.2,1.5),toneMapped:false,transparent:true,opacity:.85}),ok:new T.MeshBasicMaterial({color:'#e9dcc0',transparent:true,opacity:.95})}
 const trG=new T.CylinderGeometry(.013,.004,1,5);trG.translate(0,.5,0)
 const shells=[]
 // namlu alevi: iki çapraz yıldız + kısa ışık
 const flT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.translate(64,64);const q=g.createRadialGradient(0,0,2,0,0,62);q.addColorStop(0,'#fffbe6');q.addColorStop(.25,'#ffd36a');q.addColorStop(.6,'#ff7a1ab0');q.addColorStop(1,'#ff4a0000');g.fillStyle=q;g.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283,k=i%2?18:62-(i%4)*8;g.lineTo(Math.cos(a)*k,Math.sin(a)*k)}g.fill();g.beginPath();g.arc(0,0,20,0,7);g.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),flM=new T.MeshBasicMaterial({map:flT,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,color:new T.Color(2.4,2,1.6)}),flG=new T.Group(),flP=new T.PlaneGeometry(1,1),fa=new T.Mesh(flP,flM),fb=new T.Mesh(flP,flM),fc=new T.Mesh(flP,flM);fb.rotation.y=pi/2;fc.rotation.x=pi/2;fc.scale.set(.5,2.1,1);fc.position.z=-.5;flG.add(fa,fb,fc);flG.visible=false;let flL=0
 function muzzleFlash(m,d,rifle){if(!flG.parent)B.parent.add(flG);flG.position.copy(m).addScaledVector(d,.1);flG.lookAt(m.x-d.x*9,m.y-d.y*9,m.z-d.z*9);flG.rotateZ(rnd()*6);flG.scale.setScalar((rifle?.62:.36)*(.85+rnd()*.35));flG.visible=true;flL=.05;flash.position.copy(m).addScaledVector(d,.3);B.worldToLocal(flash.position);flash.intensity=rifle?46:26}
 // atış: kamera ışını; S silah verisi. Saçmalı silahlar her saçma için ayrı ışın yollar
 function trace(o,d,muzzle,S,sum,first){
  const far=S.pel>1?70:S.cat==='k'?240:S.cat==='t'||S.cat==='r'?120:190,big=S.dmg>45||S.pel>1;let end=null,wall=null;const skip=o.distanceTo(muzzle)*.9;for(let q=skip;q<far;q+=q<20?.08:q<60?.14:.3){const x=o.x+d.x*q,y=o.y+d.y*q,z=o.z+d.z*q;if(y<=W.y(x,z)+.01){end=q;wall='yer';break}if(W.solidAt(x,y,z)){end=q;wall='duvar';break}}
  const D=end??far,T0=castTargets(o,d,D),A0=W.wild?.cast?.(o,d,Math.min(D,T0?T0.D:1e9)),A1=W.aliceCast?.(o,d,Math.min(D,T0?T0.D:1e9)),A3=A1&&(!A0||A1.D<A0.D)?A1:A0,A2=W.pvpCast?.(o,d,Math.min(D,T0?T0.D:1e9)),A=A2&&(!A3||A2.D<A3.D)?A2:A3,Bd=chaos.rayBodies(o,d,Math.min(D,T0?T0.D:1e9,A?A.D:1e9)),stopD=Bd?Bd.D:A?A.D:T0?T0.D:D,p=o.clone().addScaledVector(d,stopD),q=S.pel>1?.4:1;(sum.ends=sum.ends||[]).push(p)
  if(first||S.pel>1&&rnd()<.5){const L=muzzle.distanceTo(p),m=new T.Mesh(trG,TM[S.soft]||trM);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p.clone().sub(muzzle).normalize());m.position.copy(muzzle);m.scale.y=.001;B.parent.add(m);tracers.push({m,a:muzzle.clone(),b:p.clone(),t:0,L,n:S.soft?3:big?9:6.5})}
  if(Bd){if(!sum.body){sum.body=1;chaos.shoot(Bd,d,min(7,1.6+S.dmg*.06*(S.pel>1?3:1)),p)}return}
  if(A){const f=S.pel>1?max(.35,1-stopD/32):1;(sum.A.get(A.hit)||sum.A.set(A.hit,{n:0,f:A.hit}).get(A.hit)).n+=S.dmg*f;for(let i=0;i<16*q;i++)chaos.bits.emit(p.x,p.y,p.z,(rnd()-.5)*2.6-d.x,rnd()*2.4,(rnd()-.5)*2.6-d.z,{color:i%3?'#d8cdb8':'#8a7a60',s:.022,life:.9,g:4,d:1.6,flutter:2});return}
  if(T0){const t=T0.t,mul=1+floor(t.d/5)*.25,pts=Math.round(T0.p*mul/(S.pel>1?S.pel*.6:1));hole(T0.w,t.tilt,0,1);t.wv-=(T0.p>=50?3.4:2)*(big?1.5:1)*q;t.hp-=(T0.p>=100?3:T0.p>=50?2:1)*(S.pel>1?.45:S.dmg>60?3:1);const c=T0.w;for(let i=0;i<12*q;i++)chaos.bits.emit(c.x,c.y,c.z,(rnd()-.5)*2+1.5,rnd()*2,(rnd()-.5)*2,{color:i%2?'#d9c3a3':'#7a5a3a',s:.02,life:.6,g:9});if(t.hp<=0||T0.p>=100&&S.pel<2){t.down=1.4+rnd();t.hp=3}
   sum.pts+=pts;sum.head=max(sum.head,T0.p);sum.c=c;return}
  if(!wall)return;const tr=wall==='duvar'&&F.nearSolid(p.x-O.x+d.x*.08,p.z-O.z+d.z*.08,.12)
  if(tr&&tr.h>3){for(let i=0;i<18*q;i++)chaos.bits.emit(p.x,p.y,p.z,(rnd()-.5)*2.4-d.x*2.4,rnd()*2.4,(rnd()-.5)*2.4-d.z*2.4,{color:i%2?'#5a3a24':'#8a6440',s:.03+rnd()*.03,life:.9,g:9,d:.6});if(first)bank.play('impact_wood_medium',{vol:min(.7,14/stopD)})}
  else if(wall==='duvar'){chaos.spark(p,(big?14:9)*q);if(first&&rnd()<.35)bank.play('ricochet',{vol:min(.5,12/stopD)})}
  for(let i=0;i<14*q;i++)chaos.bits.emit(p.x,p.y+.02,p.z,(rnd()-.5)*2-d.x*2,1+rnd()*2.6,(rnd()-.5)*2-d.z*2,{color:wall==='yer'?(i%2?'#6b5236':'#8a7a55'):'#c9beab',s:.035,life:.7,g:9,d:.5})
  if(wall==='duvar'){const back=p.clone().addScaledVector(d,-.03),n=W.collide(back.x,back.y,back.z,.12);if(n){back.x+=n.x*(n.d-.115);back.z+=n.z*(n.d-.115);hole(back,B,n.x,n.z)}}
  if(first)bank.play(wall==='yer'?'impact_soft_medium':'impact_plate_light',{vol:min(.5,9/stopD)})
 }
 function fire(e,muzzle,S=GUNS[e.kind]){
  const o=cam.position.clone(),d0=new T.Vector3();cam.getWorldDirection(d0);const big=S.kick>1.5,sum={pts:0,head:0,c:null,A:new Map(),body:0},aimK=ctxAim()?.55:S.cat==='k'?14:S.pel>1?1.15:2.1,sp=S.sp*(1+state.rec*(S.auto?2.2:3.2)*(S.pel>1?.2:1))*aimK
  bank.play(S.snd,{vol:S.soft==='isik'?.3:big?.95:S.kick<.7?.72:.84,rate:S.soft==='isik'?1.9:1,jitter:.03});state.rec=min(1,state.rec+(S.auto?.16:.42)+S.kick*.06);kick(.0125*S.kick*(ctxAim()?.8:1)+.006,(rnd()-.5)*.011*S.kick);shake(min(.5,.09+S.kick*.1))
  if(S.soft==='isik')for(let i=0;i<9;i++)chaos.sparks.emit(muzzle.x,muzzle.y,muzzle.z,d0.x*3+(rnd()-.5)*2,d0.y*3+(rnd()-.5)*2,d0.z*3+(rnd()-.5)*2,{color:i%2?'#8dffb0':'#eaffef',s:.045,life:.25,g:0,d:5})
  if(!S.soft)for(let i=0;i<(big?26:12);i++)chaos.sparks.emit(muzzle.x+d0.x*.15,muzzle.y+d0.y*.15,muzzle.z+d0.z*.15,d0.x*(4+rnd()*8)+(rnd()-.5)*2.4,d0.y*6+(rnd()-.5)*2.4,d0.z*(4+rnd()*8)+(rnd()-.5)*2.4,{color:i%3?'#ffd27a':'#fff',s:.05,life:.09+rnd()*.05,g:0,d:7});chaos.sparks.emit(muzzle.x+d0.x*.2,muzzle.y+d0.y*.2,muzzle.z+d0.z*.2,0,0,0,{color:'#fff1c0',s:big?.42:.28,life:.05,g:0,d:0});for(let i=0;i<(S.auto?3:8);i++)chaos.bits.emit(muzzle.x+d0.x*.3,muzzle.y,muzzle.z+d0.z*.3,d0.x*(1+rnd())+(rnd()-.5)*.5,.4+rnd()*.4,d0.z*(1+rnd())+(rnd()-.5)*.5,{color:'#c9c9c9',s:.10,life:1.1,g:-.3,d:2.2,fade:1.6})
  if(!S.soft)muzzleFlash(muzzle,d0,big)
  if(!S.soft&&S.cat!=='r'&&e.kind!=='tufek'&&e.kind!=='g_s5'){const s=new T.Mesh(S.pel>1?shG:csG,S.pel>1?shM:M.steel),y=yaw();s.position.copy(muzzle).addScaledVector(d0,S.geo.m[1]*1);B.parent.add(s);shells.push({m:s,v:new T.Vector3(cos(y)*(1.6+rnd()),1.8+rnd(),-sin(y)*(1.6+rnd())),t:0});if(shells.length>60)shells.shift().m.removeFromParent();if(!S.auto||rnd()<.35)setTimeout(()=>bank.play('shell',{vol:.22}),420)}
  W.noise={x:muzzle.x-O.x,z:muzzle.z-O.z,r:big?95:70,t:performance.now()}
  for(let i=0;i<S.pel;i++){const d=d0.clone();let a=rnd()*6.283,r=S.pel>1?S.sp*Math.sqrt(rnd())*(ctxAim()?.8:1.1):sp*rnd();const u=new T.Vector3(0,1,0).cross(d0).normalize(),v=d0.clone().cross(u);d.addScaledVector(u,cos(a)*r).addScaledVector(v,sin(a)*r).normalize();trace(o,d,muzzle,S,sum,i===0)}
  for(const h of sum.A.values()){h.f(min(240,h.n),d0);slow(.03)}
  if(sum.pts){const hd=sum.head>=100;bank.play('ping',{vol:.4,rate:hd?1.4:1});bank.play('impact_wood_medium',{vol:.5});chaos.floatText((hd?'KAFA +':'+')+sum.pts,sum.c.x,sum.c.y+.35,sum.c.z,hd);if(state.run){state.run.pts+=sum.pts;state.run.hits++}chaos.event('target',hd?40:15,sum.c);if(!S.auto)slow(hd?.045:.02);W.onShot?.(hd)}
  else if(sum.A.size||sum.body)W.onShot?.()
  W.fired?.(e.kind,muzzle,sum.ends||[]);if(state.run)state.run.shots++
 }
 const csG=new T.CylinderGeometry(.0055,.0055,.022,8),shG=new T.CylinderGeometry(.0095,.0095,.062,10),shM=new T.MeshStandardMaterial({color:'#b3261c',roughness:.5})
 const hud=document.createElement('div');hud.id='rangeHud';hud.innerHTML='<b></b><span></span>';document.body.append(hud)
 const take=k=>{let i=bag.find?.(k)??-1;if(i>=0)bag.select(i,true);else{const g=Object.keys(GUNS).map(q=>bag.find?.(q)??-1).filter(q=>q>=0);if(g.length>4)bag.drop(GUNS[bag.heldEntry().kind]?bag.find(bag.heldEntry().kind):g[0]);bag.add(k,true)}bank.play('reload',{vol:.6})}
 const catalog=()=>openMenu?.({title:'Silah duvarı',icon:'crosshair',items:CATS.map(([c,l])=>({label:l,icon:'crosshair',img:itemImg?.(gunIDs.find(k=>GUNS[k].cat===c)),act:()=>openMenu({title:l,icon:'crosshair',items:gunIDs.filter(k=>GUNS[k].cat===c).map(k=>({label:GUNS[k].name,icon:'crosshair',img:itemImg?.(k),sub:GUNS[k].mag+' mermi · '+(GUNS[k].auto?'otomatik':GUNS[k].geo.p?'pompalı':GUNS[k].cat==='k'&&GUNS[k].rpm<60?'sürgülü':'tekli'),act:()=>{take(k);leaveCard?.()}}))})}))})
 function start(){if(!GUNS[bag.heldEntry().kind])take('g_t1');state.run={t:40,pts:0,hits:0,shots:0};bank.play('whistle1',{vol:.35,jitter:0});notify('40 saniye. Kafa 100, gövde 50, uzaktaki hedef daha çok yazar.',2200)}
 function stop(){const r=state.run;state.run=null;scores.submit('poligon',r.pts);bank.play('whistle2',{vol:.35,jitter:0});notify('Poligon bitti · '+r.pts+' puan · isabet %'+(r.shots?Math.round(r.hits/r.shots*100):0),3000)}
 const cand=[['g_t1','45’lik al',LANES[0]],['g_a1','Piyade tüfeği al',LANES[1]],['run','Poligonu başlat · 40 sn',LANES[2]],['g_k1','Nişancı tüfeği al',LANES[3]]]
 // başka oyuncunun atışı: iz, namlu alevi, vuruş kıvılcımı
 function remote(o,ends,S){const a=new T.Vector3(...o),n=S.kick>1.5?9:6.5;ends.forEach((q,i)=>{const b=new T.Vector3(...q),d=b.clone().sub(a),L=d.length()||1;d.divideScalar(L);if(!i&&!S.soft)muzzleFlash(a,d,S.kick>1.5);const m=new T.Mesh(trG,TM[S.soft]||trM);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);m.position.copy(a);m.scale.y=.001;B.parent.add(m);tracers.push({m,a,b,t:0,L,n});chaos.spark(b,7)})}
 return {name:'poligon',remote,state,targets,fire,castTargets,start,stop,
  world(on){hud.className='';if(!on){state.run=null;for(const k of Object.keys(GUNS)){let i;while((i=bag.find?.(k)??-1)>=0)bag.drop(i)}}},
  aim(x,y,z){return false},
  candidates(x,z){const out=[];if(x>LX-2.4&&x<LX+3)for(const [k,l,cz] of cand){const d=hypot(x-(LX-.2),z-cz);if(d<1.35&&!(k==='run'&&state.run))out.push({key:'range'+cz,label:l,d:d-.4,act:()=>k==='run'?start():take(k),ic:k==='run'?'target':'crosshair',at:[LX-.9,1.05,cz]})}if(abs(x-WX)<2.4&&z>WZ-1.6&&z<WZ){const near=gunIDs.map(k=>[k,...slotOf(k)]).filter(q=>abs(q[1]-x)<.5);out.push({key:'rangeWall',label:'Silah duvarı',d:.1,act:catalog,ic:'crosshair',at:[WX,1.5,WZ]});for(const [k,gx,gy] of near)out.push({key:'rg'+k,label:GUNS[k].name+' al',d:.35+abs(gx-x),act:()=>take(k),ic:'crosshair',at:[gx,gy,WZ-.05]})}return out},
  update(dt,c){state.rec=max(0,state.rec-dt*2.2);if(flL>0){flL-=dt;if(flL<=0)flG.visible=false}flash.intensity*=Math.exp(-dt*34)
   if(hypot(c.x-32,c.z-ZC)<60)for(const t of targets){t.wv+=(-t.wob*60-t.wv*5)*dt;t.wob+=t.wv*dt;let want=0;if(t.down>0){t.down-=dt;want=-1.5}t.a+=(want-t.a)*min(1,dt*(want?9:3.4));t.tilt.rotation.x=t.a+t.wob*.12;if(t.amp){t.phase+=dt*t.sp*(state.run?1.35:.7);t.z=t.z0+sin(t.phase)*t.amp;t.g.position.z=t.z}}
   for(let i=tracers.length-1;i>=0;i--){const q=tracers[i];q.t+=dt*260;const h=min(q.L,q.t),k=max(0,q.t-q.n);if(k>=q.L){q.m.removeFromParent();tracers.splice(i,1);continue}q.m.position.copy(q.a).lerp(q.b,k/max(.01,q.L));q.m.scale.y=max(.001,h-k)} // iz namludan önce başlamaz: kuyruk en geride namlu ucunda durur
   for(let i=shells.length-1;i>=0;i--){const q=shells[i];q.t+=dt;q.v.y-=9.8*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=dt*18;const y=W.y(q.m.position.x,q.m.position.z)+.01;if(q.m.position.y<y){q.m.position.y=y;q.v.multiplyScalar(.35);q.v.y=abs(q.v.y)*.5}if(q.t>6){q.m.removeFromParent();shells.splice(i,1)}}
   const r=state.run;if(r){r.t-=dt;if(r.t<=0)stop()}hud.className=r&&c.page==='play'?'on':'';if(r){hud.firstChild.textContent=r.pts;hud.lastChild.textContent=Math.ceil(r.t)+' sn'}
  }}
}
import {clone as import1c} from './SkeletonUtils.js'
const import1={clone:import1c}
// tabanca: takımın ahşap kabzalı olanı, namlu +x → ölçü korunur
export function pistolOf(scene){const g=new T.Group();scene.updateMatrixWorld(true);for(const n of ['pistol_b','slide_b','hammer_b','trigger_b']){const o=scene.getObjectByName('service_pistol_'+n);if(!o)continue;o.traverse(q=>{if(q.isMesh){const m=new T.Mesh(q.geometry.clone().applyMatrix4(q.matrixWorld),q.material);m.castShadow=true;g.add(m)}})}const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3());for(const m of g.children)m.position.sub(c);return g}

