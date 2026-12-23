
import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {assetURL,loadModel} from './assets.js'
// ═══════════════ v16 poligon ═══════════════
// Cansız mankenler rayda kayar, vurulunca geriye yatar ve kalkar. Kafa 100, gövde 50, uzuv 20; mesafe çarpanı.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,floor}=Math
export async function range({bank,chaos,notify,scores,fight,cam,hero,shake,kick,icon,bag,kinds,hurt,yaw},{W,H,F,B,O}){
 const M=H.MAT,b=H.builder(B),R=F.RANGE,LX=-34.5,targets=[],decals=[],state={run:null,muzzle:0,rec:0}
 // sundurmalı atış hattı
 b.box(LX+.9,.06,0,4.6,.14,18,M.deck);H.platforms.push({x0:LX-1.4,x1:LX+3.2,z0:-9,z1:9,y:()=>.13})
 for(const z of [-8.8,-3,3,8.8])for(const x of [LX-1.1,LX+3])b.box(x,1.45,z,.16,2.9,.16,M.beam),H.rects.push([x-.08,x+.08,z-.08,z+.08,-1,2.9,'direk'])
 b.box(LX+.95,3.0,0,5.4,.12,19,M.beam,{rz:-.07});b.box(LX+.95,3.12,0,5.6,.05,19.2,M.roof,{rz:-.07,s:2.4});for(let i=0;i<7;i++)b.box(LX+.95,2.86,-9+i*3,5.2,.14,.1,M.beam,{rz:-.07})
 for(let i=0;i<5;i++){const z=-7+i*3.5;b.box(LX-.9,.98,z,.62,.06,2.5,M.woodL);b.box(LX-.9,.52,z-1.1,.5,.9,.08,M.beam);b.box(LX-.9,.52,z+1.1,.5,.9,.08,M.beam);H.rects.push([LX-1.21,LX-.59,z-1.25,z+1.25,-1,1.02,'tezgah']);if(i<4)b.box(LX-.7,1.3,z+1.75,1.4,2.3,.06,M.woodL),H.rects.push([LX-1.4,LX,z+1.71,z+1.79,-1,2.4,'bolme'])}
 for(let i=0;i<3;i++){b.box(LX+2.5,.5,-6+i*6,.5,.08,2.2,M.woodL);for(const k of [-.9,.9])b.box(LX+2.5,.28,-6+i*6+k,.42,.36,.08,M.beam);H.rects.push([LX+2.25,LX+2.75,-7.1+i*6,-4.9+i*6,-1,.55,'bank'])}
 // çit, tabela, mesafe levhaları
 for(const s of [-1,1])for(let x=R.x0+4;x<LX-2;x+=2.4){b.cyl(x,.55,s*(R.z1-1),.06,.07,1.1,M.beam,{n:8});if(x+2.4<LX-2)for(const y of [.5,.95])b.box(x+1.2,y,s*(R.z1-1),2.4,.09,.05,M.woodL)}
 for(const s of [-1,1])H.rects.push([R.x0+4,LX-2,s*(R.z1-1)-.08,s*(R.z1-1)+.08,-1,1,'cit'])
 const sign=(t,x,z,w,h,y,bg='#f3ead2',fg='#1d1a16',ry=pi/2)=>{const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,256,c.height);g.fillStyle=fg;g.font=`900 ${c.height*.62|0}px Outfit, Arial Black`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,128,c.height*.53);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.BoxGeometry(w,h,.04),new T.MeshStandardMaterial({map:tx,roughness:.8}));m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;B.add(m)}
 for(const d of [10,20,30,40])sign(d+' m',LX-1.4-d,-R.z1+1.3,.9,.45,.95),b.box(LX-1.4-d,.4,-R.z1+1.3,.07,.8,.07,M.beam)
 sign('POLİGON',LX-1.5,0,3.2,.62,3.45,'#7c1f16','#fff1d8');sign('GÖNEN AVCILIK 1934',LX-1.52,0,2.3,.2,2.98,'#1d1a16','#f3ead2')
 // saman balyaları (kurşun tutar)
 const hay=new T.MeshStandardMaterial({color:'#c9a552',roughness:1});for(let i=0;i<13;i++)for(let j=0;j<2+(i%3===1);j++)b.box(R.x0+7.4+(j%2)*.2,.4+j*.78,-12+i*2,1.05,.76,1.9,hay,{b:.09,ry:(rnd()-.5)*.09})
 H.rects.push([R.x0+6.8,R.x0+8.1,-13,13,-1,1.6,'saman']);b.flush()
 // ── mankenler
 const G=await new GLTFLoader().loadAsync(assetURL('ual/UAL1.glb')).catch(()=>null);const {clone}=await import0()
 const skin=new T.MeshStandardMaterial({color:'#d9c3a3',roughness:.62}),joint=new T.MeshStandardMaterial({color:'#8d6f4e',roughness:.5}),ringTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');for(const [r,k] of [[124,'#f4efe2'],[98,'#1b1b1b'],[72,'#1e6fb8'],[48,'#c8281e'],[22,'#f2c21a']]){g.fillStyle=k;g.beginPath();g.arc(128,128,r,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 const pose={upperarm_l:[0,0,1.18],upperarm_r:[0,0,-1.18],lowerarm_l:[0,0,.18],lowerarm_r:[0,0,-.18]}
 const mk=(d,z,opt={})=>{const g=new T.Group(),tilt=new T.Group();g.add(tilt);const k=H.builder(tilt);k.cyl(0,.05,0,.34,.36,.1,M.black,{n:20});k.cyl(0,.5,-.16,.025,.025,.95,M.steel);k.flush();if(G){const o=clone(G.scene);o.traverse(q=>{if(q.isSkinnedMesh){q.material=/Joint/.test(q.material.name)?joint:skin;q.castShadow=q.receiveShadow=true;q.frustumCulled=false}});o.updateMatrixWorld(true);const down=(a,b2,dir)=>{const A=o.getObjectByName(a),Bn=o.getObjectByName(b2);if(!A||!Bn)return;const p=A.getWorldPosition(new T.Vector3()),q=Bn.getWorldPosition(new T.Vector3()).sub(p).normalize(),w=A.getWorldQuaternion(new T.Quaternion()),t=new T.Quaternion().setFromUnitVectors(q,dir.normalize()).multiply(w),pw=A.parent.getWorldQuaternion(new T.Quaternion()).invert();A.quaternion.copy(pw.multiply(t));A.updateMatrixWorld(true)};const v=opt.pose||0;for(const [s,q] of [['l',1],['r',-1]]){down('upperarm_'+s,'lowerarm_'+s,new T.Vector3(q*(v===1?.9:.24),v===1?.1:-1,v===2&&q<0?.9:.05));down('lowerarm_'+s,'hand_'+s,new T.Vector3(q*(v===1?.2:.12),v===1?1:-1,v===2&&q<0?1.4:.16))}o.position.y=.1;tilt.add(o)}
  const rg=new T.Mesh(new T.CircleGeometry(.15,32),new T.MeshStandardMaterial({map:ringTex,roughness:.8}));rg.position.set(0,1.32,.165);tilt.add(rg);const hd=new T.Mesh(new T.CircleGeometry(.055,20),new T.MeshStandardMaterial({map:ringTex,roughness:.8}));hd.position.set(0,1.70,.135);tilt.add(hd)
  g.rotation.y=pi/2;const x=LX-1.4-d;g.position.set(x,F.ground(x,z),z);B.add(g);const t={g,tilt,x,z0:z,z,d,a:0,v:0,down:0,wob:0,wv:0,phase:rnd()*6,sp:opt.sp||0,amp:opt.amp||0,hp:3};targets.push(t);if(t.amp){const r=new T.Mesh(new T.BoxGeometry(.09,.05,t.amp*2+1),M.steel);r.position.set(x,F.ground(x,z)+.02,z);r.receiveShadow=true;B.add(r)}return t}
 mk(9,-5);mk(10,4,{pose:2});mk(17,0,{amp:3.2,sp:.8});mk(20,-7,{pose:1});mk(23,7,{amp:2.4,sp:1.2,pose:2});mk(29,-3,{amp:4.4,sp:.9});mk(33,5,{pose:1});mk(38,-6,{amp:3,sp:1.5});mk(40,1,{pose:2});mk(26,-9)
 async function import0(){return import1}
 // ── isabet
 const ray=new T.Ray(),hitP=new T.Vector3(),sph=new T.Sphere(),tmp=new T.Vector3(),inv=new T.Matrix4()
 const PARTS=[['Kafa',100,[0,1.70,0],.135],['Göğüs',50,[0,1.36,0],.2],['Karın',50,[0,1.08,0],.18],['Bacak',20,[.1,.72,0],.12],['Bacak',20,[-.1,.72,0],.12],['Bacak',20,[.11,.32,0],.1],['Bacak',20,[-.11,.32,0],.1],['Kol',20,[.3,1.2,.02],.085],['Kol',20,[-.3,1.2,.02],.085]]
 function castTargets(o,d,maxD){let best=null;for(const t of targets){if(t.down>0)continue;t.tilt.updateWorldMatrix(true,false);inv.copy(t.tilt.matrixWorld).invert();ray.origin.copy(o).applyMatrix4(inv);tmp.copy(o).add(d).applyMatrix4(inv).sub(ray.origin);ray.direction.copy(tmp.normalize());for(const [n,p,c,r] of PARTS){sph.center.set(...c);sph.radius=r;if(!ray.intersectSphere(sph,hitP))continue;const w=hitP.clone().applyMatrix4(t.tilt.matrixWorld),D=w.distanceTo(o);if(D<maxD&&(!best||D<best.D))best={t,n,p,D,w}}}return best}
 const holeM=new T.MeshBasicMaterial({color:'#0a0806',polygonOffset:true,polygonOffsetFactor:-4,transparent:true,opacity:.9,depthWrite:false}),holeG=new T.CircleGeometry(.022,10)
 function hole(w,parent,nx,nz){const m=new T.Mesh(holeG,holeM);parent.updateWorldMatrix?.(true,false);m.position.copy(parent.worldToLocal(w.clone()));m.lookAt(m.position.x+nx,m.position.y,m.position.z+nz);parent.add(m);decals.push(m);if(decals.length>140)decals.shift().removeFromParent()}
 const flash=new T.PointLight(0xffb45a,0,9,2);let flashOn=false
 const tracers=[];const trM=new T.MeshBasicMaterial({color:new T.Color(4,3,1.4),toneMapped:false,transparent:true,opacity:.8})
 const shells=[]
 // atış: kamera ışını; e.kind beylik | tufek
 function fire(e,muzzle){
  const rifle=e.kind==='tufek',o=cam.position.clone(),d=new T.Vector3();cam.getWorldDirection(d);const sp=(rifle?.0018:.006)*(1+state.rec*3.2)*(fight.steady?1:1);d.x+=(rnd()-.5)*sp*2;d.y+=(rnd()-.5)*sp*2;d.z+=(rnd()-.5)*sp*2;d.normalize()
  let D=rifle?190:120,end=null,wall=null;const skip=o.distanceTo(muzzle)*.9;for(let q=skip;q<D;q+=q<20?.08:q<60?.14:.3){const x=o.x+d.x*q,y=o.y+d.y*q,z=o.z+d.z*q;if(y<=W.y(x,z)+.01){end=q;wall='yer';break}if(W.solidAt(x,y,z)){end=q;wall='duvar';break}}
  const T0=castTargets(o,d,end??D),A=W.wild?.cast?.(o,d,Math.min(end??D,T0?T0.D:1e9));const stopD=A?A.D:T0?T0.D:end??D,p=o.clone().addScaledVector(d,stopD)
  bank.play(rifle?'rifle':'gun',{vol:rifle?.95:.8,jitter:.03});state.rec=min(1,state.rec+(rifle?.8:.42));kick(rifle?.052:.024,(rnd()-.5)*(rifle?.02:.014));shake(rifle?.34:.16)
  for(let i=0;i<(rifle?26:14);i++)chaos.sparks.emit(muzzle.x+d.x*.15,muzzle.y+d.y*.15,muzzle.z+d.z*.15,d.x*(4+rnd()*8)+(rnd()-.5)*2.4,d.y*6+(rnd()-.5)*2.4,d.z*(4+rnd()*8)+(rnd()-.5)*2.4,{color:i%3?'#ffd27a':'#fff',s:.05,life:.09+rnd()*.05,g:0,d:7});chaos.sparks.emit(muzzle.x+d.x*.2,muzzle.y+d.y*.2,muzzle.z+d.z*.2,0,0,0,{color:'#fff1c0',s:.38,life:.05,g:0,d:0});for(let i=0;i<8;i++)chaos.bits.emit(muzzle.x+d.x*.3,muzzle.y,muzzle.z+d.z*.3,d.x*(1+rnd())+(rnd()-.5)*.5,.4+rnd()*.4,d.z*(1+rnd())+(rnd()-.5)*.5,{color:'#c9c9c9',s:.10,life:1.1,g:-.3,d:2.2,fade:1.6})
  {const L=muzzle.distanceTo(p),m=new T.Mesh(new T.CylinderGeometry(.006,.006,min(L,7),4),trM);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),p.clone().sub(muzzle).normalize());chaos.env&&B.parent.add(m);tracers.push({m,a:muzzle.clone(),b:p.clone(),t:0,L})}
  {const s=new T.Mesh(new T.CylinderGeometry(.006,.006,.022,8),M.steel),y=yaw();s.position.copy(muzzle).addScaledVector(d,-.25);B.parent.add(s);shells.push({m:s,v:new T.Vector3(cos(y)*(1.6+rnd()),1.8+rnd(),-sin(y)*(1.6+rnd())),t:0});setTimeout(()=>bank.play('shell',{vol:.22}),420)}
  W.noise={x:muzzle.x-O.x,z:muzzle.z-O.z,r:rifle?95:70,t:performance.now()}
  if(A){A.hit(rifle?60:28,d);return}
  if(T0){const t=T0.t,mul=1+floor(t.d/10)*.5,pts=Math.round(T0.p*mul);hole(T0.w,t.tilt,0,1);t.wv-=(T0.p>=50?3.4:2)*(rifle?1.5:1);t.hp-=T0.p>=100?3:T0.p>=50?2:1;bank.play('ping',{vol:.4,rate:T0.p>=100?1.4:1});bank.play('impact_wood_medium',{vol:.5});const c=T0.w;for(let i=0;i<12;i++)chaos.bits.emit(c.x,c.y,c.z,(rnd()-.5)*2+1.5,rnd()*2,(rnd()-.5)*2,{color:i%2?'#d9c3a3':'#7a5a3a',s:.02,life:.6,g:9});chaos.floatText((T0.p>=100?'KAFA +':'+')+pts,c.x,c.y+.35,c.z,T0.p>=100);if(t.hp<=0||T0.p>=100){t.down=1.4+rnd();t.hp=3}
   if(state.run){state.run.pts+=pts;state.run.hits++}chaos.event('target',T0.p>=100?40:15,c);W.onHit?.()}
  else if(wall){for(let i=0;i<14;i++)chaos.bits.emit(p.x,p.y+.02,p.z,(rnd()-.5)*2-d.x*2,1+rnd()*2.6,(rnd()-.5)*2-d.z*2,{color:wall==='yer'?(i%2?'#6b5236':'#8a7a55'):'#c9beab',s:.035,life:.7,g:9,d:.5});if(wall==='duvar'){const back=p.clone().addScaledVector(d,-.03),n=W.collide(back.x,back.y,back.z,.12);if(n){back.x+=n.x*(n.d-.115);back.z+=n.z*(n.d-.115);hole(back,B,n.x,n.z)}}bank.play(wall==='yer'?'impact_soft_medium':'impact_plate_light',{vol:min(.5,9/stopD)})}
  if(state.run)state.run.shots++
 }
 const hud=document.createElement('div');hud.id='rangeHud';hud.innerHTML='<b></b><span></span>';document.body.append(hud)
 const take=k=>{let i=bag.find?.(k)??-1;if(i>=0){bag.select(i,true);bag.refill?.(i)}else bag.add(k,true);bank.play('reload',{vol:.6})}
 function start(){if(!/beylik|tufek/.test(bag.heldEntry().kind))take('beylik');state.run={t:40,pts:0,hits:0,shots:0};bank.play('whistle1',{vol:.35,jitter:0});notify('40 saniye. Kafa 100, gövde 50, uzaktaki hedef daha çok yazar.',2200)}
 function stop(){const r=state.run;state.run=null;scores.submit('poligon',r.pts);bank.play('whistle2',{vol:.35,jitter:0});notify('Poligon bitti · '+r.pts+' puan · isabet %'+(r.shots?Math.round(r.hits/r.shots*100):0),3000)}
 // tezgâhtaki silahlar
 for(const [n,z,ry] of [['p',-7,0],['p',.4,.4]]){const m=await loadModel('Pistol');if(m){const g=pistolOf(m.scene);g.scale.setScalar(1);g.rotation.set(pi/2,0,ry);g.position.set(LX-.9,1.03,z);B.add(g)}}
 const cand=[['beylik','Tabanca al',-7],['tufek','Av tüfeği al',-3.5],['run','Poligonu başlat · 40 sn',0],['beylik','Tabanca al',3.5],['tufek','Av tüfeği al',7]]
 return {name:'poligon',state,targets,fire,castTargets,start,
  world(on){hud.className='';if(!on){state.run=null;for(const k of ['beylik','tufek']){let i;while((i=bag.find?.(k)??-1)>=0)bag.drop(i)}}},
  aim(x,y,z){return false},
  candidates(x,z){const out=[];if(x>LX-2.4&&x<LX+3)for(const [k,l,cz] of cand){const d=hypot(x-(LX-.2),z-cz);if(d<1.35&&!(k==='run'&&state.run))out.push({key:'range'+cz,label:l,d:d-.4,act:()=>k==='run'?start():take(k),ic:k==='run'?'target':'crosshair',at:[LX-.9,1.05,cz]})}return out},
  update(dt,c){state.rec=max(0,state.rec-dt*1.5)
   if(hypot(c.x+55,c.z)<70)for(const t of targets){t.wv+=(-t.wob*60-t.wv*5)*dt;t.wob+=t.wv*dt;let want=0;if(t.down>0){t.down-=dt;want=-1.5}t.a+=(want-t.a)*min(1,dt*(want?9:3.4));t.tilt.rotation.x=t.a+t.wob*.12;if(t.amp){t.phase+=dt*t.sp*(state.run?1.35:.7);t.z=t.z0+sin(t.phase)*t.amp;t.g.position.z=t.z}}
   for(let i=tracers.length-1;i>=0;i--){const q=tracers[i];q.t+=dt*260;const f=min(q.L,q.t);if(q.t>q.L+7){q.m.removeFromParent();q.m.geometry.dispose();tracers.splice(i,1);continue}q.m.position.copy(q.a).lerp(q.b,max(0,min(1,(f-3.5)/max(.01,q.L))))}
   for(let i=shells.length-1;i>=0;i--){const q=shells[i];q.t+=dt;q.v.y-=9.8*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=dt*18;const y=W.y(q.m.position.x,q.m.position.z)+.01;if(q.m.position.y<y){q.m.position.y=y;q.v.multiplyScalar(.35);q.v.y=abs(q.v.y)*.5}if(q.t>6){q.m.removeFromParent();shells.splice(i,1)}}
   const r=state.run;if(r){r.t-=dt;if(r.t<=0)stop()}hud.className=r&&c.page==='play'?'on':'';if(r){hud.firstChild.textContent=r.pts;hud.lastChild.textContent=Math.ceil(r.t)+' sn'}
  }}
}
import {clone as import1c} from './SkeletonUtils.js'
const import1={clone:import1c}
// tabanca: takımın ahşap kabzalı olanı, namlu +x → ölçü korunur
export function pistolOf(scene){const g=new T.Group();scene.updateMatrixWorld(true);for(const n of ['pistol_b','slide_b','hammer_b','trigger_b']){const o=scene.getObjectByName('service_pistol_'+n);if(!o)continue;o.traverse(q=>{if(q.isMesh){const m=new T.Mesh(q.geometry.clone().applyMatrix4(q.matrixWorld),q.material);m.castShadow=true;g.add(m)}})}const b=new T.Box3().setFromObject(g),c=b.getCenter(new T.Vector3());for(const m of g.children)m.position.sub(c);return g}

