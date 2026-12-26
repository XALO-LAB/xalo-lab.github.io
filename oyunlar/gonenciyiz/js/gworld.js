
import * as T from './three.js'
import * as F from './forest.js'
import * as H from './gonen.js'
// ═══════════════ v16 Gönen dünyası: kurulum, fizik sorguları, ışık, kapılar ═══════════════
const {sin,cos,abs,min,max,hypot,floor,PI:pi}=Math,O=F.O
export const POOL={x0:O.x+H.POOL_L.x0,x1:O.x+H.POOL_L.x1,z0:O.z+H.POOL_L.z0,z1:O.z+H.POOL_L.z1,w:H.FY-.14,floor:H.FY-1.75,deep:H.FY-1.98}
export const SPAWN=[O.x+H.SPAWN_L[0],O.z+H.SPAWN_L[1]]
export function makeGonen({B,renderer,cam,bank,chaos,notify,time,parts=[]}){
 B.position.set(O.x,0,O.z)
 const W={H,F,ready:false,loading:null,est:null,plant:null,grass:null,parts:[],O}
 let quality=1,envT=9
 W.load=(progress=()=>{})=>W.loading||(W.loading=(async()=>{
  // Kartal'da uçarken yükleme bekler, kare hızı düşmez; bulutta sürer
  const tick=async()=>{do await new Promise(q=>setTimeout(q,W.bekle?.()?120:16));while(W.bekle?.())}
  progress(.05,'Arazi yükseltiliyor…');await tick();F.prepare();progress(.2,'Toprak, patikalar…');await tick();F.terrain(B);progress(.32,'13 bin ağaç dikiliyor…');await tick()
  W.plant=await F.planting(B,renderer);progress(.55,'Ev kuruluyor…');await tick();W.lake=F.lakeMesh(B);W.pool=F.poolMesh(B,H.POOL_L,POOL.w);W.est=await H.buildEstate(B);progress(.75,'Bahçe…');await tick();await H.plantGarden(B);W.grass=F.grass(B)
  // sabit sayıda nokta ışık: seyahatte gölgelendiriciler yeniden derlenmesin
  W.lights=W.est.lamps.filter(Boolean).slice(0,7).map(l=>{const p=new T.PointLight(0xffc98a,0,l.r*1.5,1.6);p.position.set(l.x,l.y,l.z);p.userData=l;B.add(p);return p})
  W.torch=new T.SpotLight(0xfff0d2,0,46,.46,.55,1.15);W.torch.position.set(0,-40,0);B.add(W.torch,W.torch.target)
  for(const [i,f] of parts.entries()){progress(.78+.2*i/parts.length,'Orman uyanıyor…');await tick();const q=await f({W,F,H,B,O});if(q)W.parts.push(q)}
  W.onReady?.(W.est);W.ready=true;W.setQuality(quality);progress(1,'Hazır');return W})())
 const L=(x,z)=>[x-O.x,z-O.z]
 W.y=(x,z,y)=>H.floorY(x-O.x,z-O.z,y)
 W.top=(x,z,py)=>W.ready?H.topAt(x-O.x,z-O.z,py):-1e3
 W.ok=(x,z,py=0,me)=>{x-=O.x;z-=O.z;if(x<F.LIM.x0||x>F.LIM.x1||z<F.LIM.z0||z>F.LIM.z1)return false;if(!W.ready)return true;if(!H.walkable(x,z,py,.33,me))return false;const h=H.floorY(x,z,py);if(h>py+.34)return false;for(const p of W.parts)if(p.blocks?.(x,z,py))return false;return true}
 W.water=(x,z)=>{x-=O.x;z-=O.z;const p=H.POOL_L;if(x>p.x0+.05&&x<p.x1-.05&&z>p.z0+.05&&z<p.z1-.05)return {w:POOL.w,pool:true,depth:2};if(F.lakeQ(x,z)<1.12&&H.floorY(x,z)<F.LAKE.level+.1){const d=F.LAKE.level-F.ground(x,z);if(d>0)return {w:F.LAKE.level,pool:false,depth:d}}return null}
 W.ceil=(x,z)=>{x-=O.x;z-=O.z;{const h=H.hutAt(x,z);if(h)return h.cy}if(H.inCellar(x,z)&&(x<H.STAIR.x0||z>H.STAIR.z1))return .05;for(const r of W.roofs||[])if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])return r[4];return H.roofed(x,z)&&z<H.HOUSE.z1?H.WALLH:1e3}
 W.indoor=(x,z)=>H.indoor(x-O.x,z-O.z)||!!H.hutAt(x-O.x,z-O.z);W.roofed=(x,z)=>{x-=O.x;z-=O.z;if(H.roofed(x,z))return true;for(const r of W.roofs||[])if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])return true;return false}
 // kamera ve mermi için dolu nokta
 W.solidAt=(x,y,z,p=0)=>{x-=O.x;z-=O.z
  if(y>H.WALLH-.06){const r=W.est?.roof;if(r&&y<r.h(x,z)&&y>H.WALLH-.02)return true}
  for(const r of H.rects)if(r[6]!=='cam'&&x>r[0]-p&&x<r[1]+p&&z>r[2]-p&&z<r[3]+p&&y<r[5]&&y>r[4])return true
  const s=F.nearSolid(x,z,p);return !!(s&&y<s.y+s.h)}
 W.camHit=(x,y,z,p)=>{const a=x-O.x,b=z-O.z;if(H.hutHit(a,y,b,p))return true;for(const r of H.rects)if(r[5]>1.1&&r[6]!=='cam'&&a>r[0]-p&&a<r[1]+p&&b>r[2]-p&&b<r[3]+p&&y<r[5]&&y>r[4])return true;if(y>H.WALLH-.12&&W.est?.roof){const h=W.est.roof.h(a,b);if(h>0&&b<H.HOUSE.z1)return y<h+.1}for(const r of W.roofs||[])if(a>r[0]&&a<r[1]&&b>r[2]&&b<r[3]&&y>r[4]-.1&&y<r[4]+1)return true;const s=F.nearSolid(a,b,p*.6);return !!(s&&s.h<3&&s.r>.3&&y<s.y+s.h)}
 // cisimler: en derin girişin normali
 const nrm={x:0,z:0,d:0,tag:''}
 W.collide=(px,py,pz,r)=>{const x=px-O.x,z=pz-O.z;let best=0;nrm.d=0
  for(const q of H.rects){if(py-r*.6>q[5]||py+r<q[4])continue;const dx=max(q[0]-x,0,x-q[1]),dz=max(q[2]-z,0,z-q[3]);
   if(dx||dz){const d=hypot(dx,dz);if(d<r&&r-d>best){best=r-d;nrm.x=(x<q[0]?-dx:x>q[1]?dx:0)/d;nrm.z=(z<q[2]?-dz:z>q[3]?dz:0)/d;nrm.d=best;nrm.tag=q[6]}}
   else{const a=[x-q[0],q[1]-x,z-q[2],q[3]-z],m=min(...a),i=a.indexOf(m);if(m+r>best){best=m+r;nrm.x=i===0?-1:i===1?1:0;nrm.z=i===2?-1:i===3?1:0;nrm.d=best;nrm.tag=q[6]}}}
  const s=F.nearSolid(x,z,r);if(s&&py-r<s.y+s.h){const d=hypot(x-s.x,z-s.z)||1e-4,p=s.r+r-d;if(p>best){nrm.x=(x-s.x)/d;nrm.z=(z-s.z)/d;nrm.d=p;nrm.tag='agac'}}
  return nrm.d>0?nrm:null}
 W.place=(x,z)=>{x-=O.x;z-=O.z;const r=H.roomName(x,z);if(r)return 'Gönen · '+r;if(x>58&&hypot(x-F.POI.koy.x,z-F.POI.koy.z)>60)return 'Gönen · Tarlalar';let b=null,d=26;for(const p of Object.values(F.POI)){const q=hypot(x-p.x,z-p.z)*(p.n==='Köy'?.42:1);if(q<d&&p.n!=='Ev'){d=q;b=p}}return 'Gönen · '+(b?b.n:F.surface(x,z)==='dirt'?'Patika':'Orman')}
 W.surface=(x,z)=>{x-=O.x;z-=O.z;if(H.hutAt(x,z))return 'footstep_wood';if(H.indoor(x,z))return !H.inCellar(x,z)&&(x<H.HOUSE.k&&z>-10.9||x>H.HOUSE.s&&z>-11.1)?'footstep_wood':'footstep_concrete';if(x>H.HOUSE.x0&&x<H.HOUSE.s&&z<H.HOUSE.z1&&z>F.PLOT.z0)return 'footstep_concrete';if(x<H.HOUSE.x0&&x>F.PLOT.x0&&z<H.DECK.z1&&z>F.PLOT.z0)return 'footstep_concrete';if(x>F.COURT.x0&&x<F.COURT.x1&&z>F.COURT.z0&&z<F.COURT.z1)return 'footstep_concrete';if(abs(z-H.GATEZ)<.5&&x>F.PLOT.x0&&x<F.PLOT.x1)return 'footstep_concrete';if(x>F.PLOT.x0&&x<F.PLOT.x1&&z>F.PLOT.z0&&z<F.PLOT.z1)return 'footstep_grass';for(const p of H.platforms)if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)return 'footstep_wood';return {gravel:'gravelstep',dirt:'footstep_grass',grass:'footstep_grass',forest:'leafstep'}[F.surface(x,z)]}
 W.candidates=P=>{const x=P.x-O.x,z=P.z-O.z,out=[];for(const d of W.est.doors)if(d.kind==='hand'){const q=hypot(d.x-x,d.z-z);if(q<1.55)out.push({key:'kapi'+d.name,label:d.name+(d.open?'nı kapat':'nı aç'),d:q-.75,act:()=>{d.open=!d.open;W.reach?.(d);bank.play('impact_metal_light',{vol:.35,rate:1.7})},ic:'hand',at:[d.x,d.h,d.z],ar:.5})}for(const p of W.parts)if(p.candidates)out.push(...p.candidates(x,z,P));return out}
 W.canopy=(x,z)=>F.canopy(x-O.x,z-O.z)
 // ── ışık: güneş gölgesi oyuncuyu izler
 const dir=new T.Vector3(),ndir=new T.Vector3(),rx=new T.Vector3(),ry=new T.Vector3(),tgt=new T.Vector3(),c3=new T.Color(),FOG=[[.0056,'#c99a86'],[.0046,'#a9c4cf'],[.0062,'#222b47']]
 // gölge kamerası ışık düzleminde tam doku adımlarıyla kayar: yürürken ve bakarken gölge kenarı titremez
 W.light=(sun,sunDir,P)=>{sun.intensity*=1-.5*(W.korku||0);ndir.copy(sunDir).normalize();if(ndir.y<.3){ndir.y=.42;ndir.normalize()}if(dir.lengthSq()<.5||dir.angleTo(ndir)>.0012)dir.copy(ndir);W.sd=dir;rx.set(dir.z,0,-dir.x).normalize();ry.crossVectors(dir,rx);const k=62/(sun.shadow.mapSize.x||4096);tgt.set(P.x-sin(W.yaw||0)*9,P.y,P.z-cos(W.yaw||0)*9);{const a=tgt.dot(rx),b=tgt.dot(ry);tgt.addScaledVector(rx,Math.round(a/k)*k-a).addScaledVector(ry,Math.round(b/k)*k-b)}sun.target.position.copy(tgt);sun.position.copy(tgt).addScaledVector(dir,80);const s=sun.shadow.camera;if(s.right!==31){Object.assign(s,{left:-31,right:31,top:31,bottom:-31,near:4,far:190});s.updateProjectionMatrix();sun.shadow.normalBias=.035}}
 W.unlight=sun=>{W.hemi?.groundColor.set(0xbaa0b2);sun.target.position.set(0,0,0);const s=sun.shadow.camera;Object.assign(s,{left:-18,right:18,top:18,bottom:-18,near:.1,far:65});s.updateProjectionMatrix();sun.shadow.normalBias=.018}
 let can=0,wd=1
 const c4=new T.Color()
 W.sky=(scene,hemi,base,mode,weather,dt,P,g)=>{W.gun=g||W.gun;const f=g?[g.gf]:FOG[mode];wd+=([1,1.35,3.2,1.6,1.7][weather]-wd)*min(1,dt*.5);can+=(W.canopy(P.x,P.z)-can)*min(1,dt*1.2);const ind=W.indoor(P.x,P.z)?1:0;{const q=W.korku||0;scene.fog.density=f[0]*wd*(1+can*.25)*(1-q)*(W.pus??1)+q*max(f[0]*wd,.026+.016*can)};g?c3.copy(g.gc):c3.set(f[1]);{const wk=g?min(.7,g.wk*1.05):weather?.7:0;if(wk>.01)c3.lerp(c4.set(mode===2?'#2a3040':weather===3?'#d3dbe2':'#98a5ab'),wk)};if(W.korku>0&&mode===2)c3.lerp(c4.setRGB(.036,.054,.088),W.korku*.95);scene.fog.color.copy(c3);W.hemi=hemi;g&&!(ind&&mode!==2)?hemi.groundColor.copy(g.gg):hemi.groundColor.set(mode===2?'#8f93a2':ind?'#c9c2b4':'#b4b3a4');hemi.intensity=base*(1-can*(mode===2?.2:.3))*(ind?.78:1)*(g?g.gk:mode===2?3.3:1.12)*(1-.25*(W.korku||0));W.fogColor=c3;W.can=can}
 // ── her kare
 const lc=new T.Vector3(),tv=new T.Vector3(),td=new T.Vector3()
 W.update=(dt,{P,page,mode,weather,sunDir,sunColor,sunI,night,pace,yaw,scene,gs,vx=0,vz=0})=>{
  if(!W.ready)return;H.feet.y=P.y;W.wx=weather;if(W.zone){W.yaw=yaw;F.tickUniforms(dt,dir,sunColor,0,0);torch(dt,P,page,yaw,gs);const c={P,page,mode,weather,night,pace,yaw,scene,vx,vz,x:P.x-O.x,z:P.z-O.z};W.range?.update(dt,c);W.zones.update(dt,c);return}W.est.tick?.(dt,{sitting:W.sitTag?.()==='salincak',level:W.speakerLevel?.()||0});W.yaw=yaw;time.value;const wind=[1,1.4,.5,.8,2.6][weather]
  F.tickUniforms(dt,dir,sunColor,sunI*(weather?.15:1),wind)
  lc.set(cam.position.x-O.x,cam.position.y,cam.position.z-O.z);F.uniforms.camU.value.copy(lc);F.uniforms.eyeU.value.set(P.x,P.y+1.15+(W.riding?.9:0),P.z);const g=W.grass.userData.U;g.uP.value.set(P.x-O.x,P.z-O.z,P.y-W.y(P.x,P.z)<.12?1:0,0)
  W.easeQ(dt);{const e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],l=hypot(fx,fz)||1,h=Math.atan(Math.tan(cam.fov*pi/360)*cam.aspect),k=l<.62?-1:cos(min(3.1,h/l+.22));W.grass.userData.U.uF.value.set(fx/l,fz/l,k);W.grass.userData.ele(lc.x,lc.z)}W.plant.update(cam);{const u=F.uniforms.snowU,w=weather===3?1:0;u.value+=max(-dt/30,min(dt/22,w-u.value))}
  const lk=W.lake.material.uniforms;lk.fogC.value.copy(scene.fog.color);lk.fogD.value=scene.fog.density;{const g=W.gun;lk.dk.value=g?g.dk:mode===2?.16:mode===0?.75:1;g?lk.sky.value.copy(g.ls):lk.sky.value.set(mode===2?'#1c2747':mode===0?'#e8a98c':'#a9cfe2')}
  const pk=W.pool.material.uniforms;pk.fogC.value.copy(scene.fog.color);pk.fogD.value=scene.fog.density;pk.dk.value=lk.dk.value;pk.sky.value.copy(lk.sky.value)
  if(!W.torchUser&&page==='play'){const w=night&&(W.can||0)>.3&&!W.indoor(P.x,P.z);if(w&&!W.torchOn){W.torchOn=true;bank.play('ui_switch_002',{vol:.4});if(!W.torchTip){W.torchTip=1;notify('Fener açıldı. T: aç, kapat.',1900)}}else if(W.torchOn&&!night)W.torchOn=false}
  torch(dt,P,page,yaw,gs)
  const on=W.gun?max(W.gun.la,weather?.5:0):mode===2?1:mode===0?.62:weather?.5:.28;for(const l of W.lights)l.intensity+=((l.userData.i*on)-l.intensity)*min(1,dt*3);H.MAT.lamp.color.setRGB(1.6*(.45+on),1.25*(.45+on),.8*(.45+on))
  doors(dt,P);for(const p of W.parts)p.update?.(dt,{P,page,mode,weather,night,pace,yaw,scene,vx,vz,x:P.x-O.x,z:P.z-O.z})
 }
 function torch(dt,P,page,yaw,gs){const t=W.torch,on=W.torchOn&&page!=='intro'&&!(W.fenerYok>performance.now());t.intensity+=((on?95*(W.fenerK||1):0)-t.intensity)*min(1,dt*14);if(on){const f=gs.first?0:.35,s=sin(yaw),c=cos(yaw);tv.set(-s,0,-c);cam.getWorldDirection(td);t.position.set(P.x-O.x+c*.28-s*.35,P.y+1.35,P.z-O.z-s*.28-c*.35);t.target.position.copy(t.position).addScaledVector(td,9);t.target.updateMatrixWorld()}}
 // ── kapılar
 let motor=0
 const others=()=>W.others?.()||[]
 function doors(dt,P){const me={x:P.x-O.x,z:P.z-O.z},all=[me,...others().map(v=>({x:v[0]-O.x,z:v[2]-O.z})),...(W.walkers||[]),...(W.pet?[W.pet]:[]),...(W.dolmusKapi?[W.dolmusKapi]:[])];let run=0
  for(const d of W.est.doors){const near=d.kind==='hand'?d.open||all.slice(1).some(p=>!p.nogate&&d.pass(p)):all.some(p=>!(p.nogate&&d.kind==='gate')&&d.near(p));if(d.kind==='hand'&&d.open&&all.every(q=>hypot(d.x-q.x,d.z-q.z)>16))d.open=false;if(near)d.hold=d.kind==='gate'?2.6:.5;else d.hold=max(0,(d.hold||0)-dt);const want=near||d.hold>0?1:0,t=d.t;if(want!==t){const s=d.speed*dt;d.t=want>t?min(1,t+s):max(0,t-s);d.set(T.MathUtils.smootherstep(d.t,0,1));
    if(d.kind==='gate'){run=max(run,1-min(1,hypot(d.x-me.x,d.z-me.z)/34));if(t===0||t===1)bank.play('bell',{vol:.12,rate:1.6});if(d.t===0||d.t===1)bank.play('impact_metal_light',{vol:.5,rate:.55})}
    else if(t===0||d.t===0)bank.play('rpg_doorOpen',{vol:.28,rate:d.kind==='slide'?1.5:d.kind==='hand'?1.25:1})}
   if(d.beacon){const mv=d.t>0&&d.t<1,b=mv?(sin(performance.now()*.014)>0?1:.12):.06;d.beacon.material.color.setRGB(3*b,1.1*b,.05*b)}}
  motor+=(run-motor)*min(1,dt*8);bank.level('gatemotor',motor*.42,{tc:.06})}
 // ── ortam sesi
 W.sound=(k,{night,weather})=>{const P=W.last||{x:0,z:0},x=P.x-O.x,z=P.z-O.z,ind=W.indoor(P.x,P.z)?.25:1,lk=max(0,1-max(0,hypot(x-F.LAKE.x,z-F.LAKE.z)-20)/46),dry=weather===0||weather===2||weather===3?1:.25
  bank.level('birds',k*ind*dry*(night?0:.5)*(weather===3?.3:1));const su=night?W.sus??1:1;bank.level('cricket',k*ind*dry*(night?.42:.05)*su);bank.level('frogs',k*ind*lk*(night?.5:.16)*su);bank.level('leaves',k*ind*(.10+.16*(W.can||0))*[1,1.4,.6,.8,2.6][weather]*(weather===4?1:su));bank.level('flies',k*(W.flyNear||0)*.5,{tc:.2});bank.level('fire',k*(W.fireNear||0)*.6,{tc:.2})}
 W.hush=()=>{for(const n of ['birds','cricket','frogs','leaves','flies','fire','gatemotor'])bank.level(n,0,{tc:.2})}
 W.extra=(b,dt)=>{for(const f of W.extras||[])f(b,dt)};W.noKick=b=>b.match||W.foot?.noKick(b);W.soft=(x,z)=>{const s=W.surface(x,z);return s==='footstep_grass'||s==='leafstep'?.82:1};W.drag=(x,z,b)=>{const s=W.surface(x,z);return (s==='footstep_grass'?1:s==='leafstep'?1.9:s==='gravelstep'?2.4:.6)*([1,.72,.95,1.7,.62][W.wx||0])}
 let qNow=0;const applyQ=v=>{qNow=v;if(W.plant)W.plant.quality=v;W.grass?.userData.quality(v)};W.setQuality=v=>{quality=v;if(!qNow||!W.ready)applyQ(v)}
 W.easeQ=dt=>{if(Math.abs(quality-qNow)>.004)applyQ(qNow+max(-dt*.05,min(dt*.05,quality-qNow)))} // ayrıntı hedefe yavaş kayar: yürürken gözle görünmez
 return W
}

