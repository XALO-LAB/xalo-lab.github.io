
import * as T from './three.js'
import {dokunmatik} from './dokun.js'
import {loadModel} from './assets.js'
// ═══════════════ v16 orman hayvanları ═══════════════
// Geyik sürüleri ve tilkiler kaçar, at/inek/eşek merada otlar, kurtlar gece ava çıkar ve ateşten uzak durur.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,atan2,floor}=Math
const wrap=a=>atan2(sin(a),cos(a))
const SP={ // h: omuz-baş yüksekliği; w/g: yürüme ve koşu klibinin doğal hızı
 Deer:{h:1.45,w:1.15,g:7.6,run:9.2,hp:50,flee:19,r:.45,L:.62,n:'Karaca'},Stag:{h:2.05,w:1.25,g:8.4,run:9.6,hp:75,flee:21,r:.5,L:.72,n:'Geyik'},Fox:{h:.62,w:.75,g:5.2,run:7.8,hp:28,flee:14,r:.3,L:.36,n:'Tilki'},Wolf:{h:.98,w:1.05,g:6.8,run:7.3,hp:56,flee:0,r:.42,L:.5,n:'Kurt'},
 Cow:{h:1.62,w:1.0,g:6,run:5.6,hp:1e9,flee:0,r:.68,L:.9,n:'İnek',tame:true,snd:'moo'},Donkey:{h:1.6,w:1.05,g:6.4,run:6.2,hp:1e9,flee:0,r:.52,L:.65,n:'Eşek',tame:true,snd:'snort'}}
// kürk: köşe renginin üstüne ince kıl dokusu ve kenar ışığı
function fur(m,k){const c=m.clone();c.roughness=.93;c.metalness=0;c.envMapIntensity=.35;c.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position*100.;')
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vO;float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
{float far=clamp(1.-length(vViewPosition)*.045,0.,1.);float a=n3(vO*vec3(70.,16.,70.)),b=n3(vO*vec3(150.,34.,150.)),d=n3(vO*3.2);diffuseColor.rgb*=mix(.92,.62+.5*a+.26*b,far)*(.84+.32*d);float rim=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),3.);diffuseColor.rgb+=rim*.10*(.5+.5*b);}`)}
 c.customProgramCacheKey=()=>'fur16';return c}
export async function wild(ctx,{W,F,H,B,O}){
 const {bank,chaos,notify,hurt,knock,shake,keys,hero,fight,scores,cam,mode,state:GSt}=ctx,all=[],src={}
 for(const k of Object.keys(SP))src[k]=null
 await Promise.all(Object.keys(SP).map(async k=>{src[k]=await loadModel(k)}))
 // çit: mera
 const MR=F.MERA.r-1.2;{const b=H.builder(B),n=66,pts=[];for(let i=0;i<=n;i++){const a=i/n*2*pi;pts.push([F.MERA.x+cos(a)*MR,F.MERA.z+sin(a)*MR,a])}
  const gate=a=>abs(wrap(a+pi/2-.02))<.075
  for(let i=0;i<n;i++){const [x,z,a]=pts[i],[x2,z2,a2]=pts[i+1],y=F.ground(x,z),y2=F.ground(x2,z2);b.cyl(x,y+.5,z,.075,.06,1.36,H.MAT.beam,{n:7,rz:sin(i*7)*.03,rx:cos(i*5)*.03});if(gate((a+a2)/2))continue;for(const h of [.42,.78,1.1])b.tube([x,y+h+sin(i*3+h)*.03,z],[x2,y2+h+sin(i*5+h)*.03,z2],.035,H.MAT.beam,5);for(let t=0;t<1;t+=.125)F.addSolid(x+(x2-x)*t,z+(z2-z)*t,.1,1.05)}
  // yalak ve saman
  const tx=F.MERA.x+9,tz=F.MERA.z-14,ty=F.ground(tx,tz);b.box(tx,ty+.3,tz,2.4,.6,.8,H.MAT.stone);b.box(tx,ty+.585,tz,2.2,.02,.6,new T.MeshStandardMaterial({color:'#47666b',roughness:.05,metalness:.2}));H.rects.push([tx-1.2,tx+1.2,tz-.4,tz+.4,ty-1,ty+.6,'yalak'])
  const hay=new T.MeshStandardMaterial({color:'#cbab5a',roughness:1});for(const [x,z,r] of [[F.MERA.x-12,F.MERA.z+13,.4],[F.MERA.x-10.2,F.MERA.z+14.6,1.9]]){const y=F.ground(x,z);b.cyl(x,y+.62,z,.66,.66,1.25,hay,{n:26,rz:pi/2,ry:r});b.cyl(x,y+.62,z,.4,.4,1.27,H.MAT.woodL,{n:20,rz:pi/2,ry:r});F.addSolid(x,z,.75,1.2)}
  b.flush()}
 function make(k,x,z,o={}){const S=SP[k],q=src[k];if(!q)return null;const root=new T.Group(),inner=q.scene.clone?q.scene:q.scene;return loadModel(k).then(m=>{
  let sk=null;m.scene.traverse(n=>{if(n.isSkinnedMesh){sk=n;n.material=fur(n.material,k);n.castShadow=n.receiveShadow=true;n.frustumCulled=false}})
  root.add(m.scene);root.updateMatrixWorld(true);sk.skeleton.update();sk.computeBoundingBox();const bb=sk.boundingBox.clone().applyMatrix4(sk.matrixWorld),s=(o.h||S.h)/(bb.max.y-bb.min.y);m.scene.scale.multiplyScalar(s);m.scene.position.y=-bb.min.y*s
  const mix=new T.AnimationMixer(m.scene),A={};for(const c of m.animations){const a=mix.clipAction(c);if(c.name==='Death'){a.setLoop(T.LoopOnce);a.clampWhenFinished=true}A[c.name.replace('_HeadLow','low').replace('_Headlow','low')]=a}
  B.add(root);const a={k,S,root,sk,mix,A,x,z,y:F.ground(x,z),yaw:rnd()*6.28,v:0,vt:0,st:'idle',t:rnd()*3,cur:null,hp:S.hp,home:{x,z},tx:x,tz:z,step:0,pitch:0,id:all.length,cd:0,...o,h:o.h||S.h}
  if(k==='Wolf'){a.eyes=[];const hd=m.scene.getObjectByName('Head');const g=new T.SphereGeometry(1,8,6),em=new T.MeshBasicMaterial({color:new T.Color(2.4,1.9,.5),toneMapped:false,fog:false});a.head=hd;for(const q of [-1,1]){const e=new T.Mesh(g,em);e.visible=false;B.add(e);a.eyes.push(e)}}
  play(a,'Idle');all.push(a);return a})}
 function play(a,n,fade=.28,rate=1){if(!a.A[n])n='Idle';const q=a.A[n];if(a.cur===n){q.timeScale=rate;return}const o=a.A[a.cur];q.reset();q.timeScale=rate;q.enabled=true;q.setEffectiveWeight(1).play();if(o)o.crossFadeTo(q,fade,false);a.cur=n}
 const inMera=(x,z,m=0)=>hypot(x-F.MERA.x,z-F.MERA.z)<MR-m
 const blocked=(a,x,z)=>{if(x<F.LIM.x0+9||x>F.LIM.x1-9||abs(z)>F.LIM.z1-9)return true;if(a.S.tame&&a.pen)return !inMera(x,z,2)||!!F.nearSolid(x,z,a.S.r)||x>F.MERA.x+7.2&&x<F.MERA.x+10.8&&abs(z-F.MERA.z+14)<1.2;if(F.lakeQ(x,z)<1.05||inMera(x,z,-1))return true;if(F.rd(x,z,F.OUT)<2.5||F.rd(x,z,F.RANGE)<1)return true;return a.gh>0?false:!!F.nearSolid(x,z,a.S.r*.8)}
 // sürüler
 const jobs=[];const herd=(x,z,n,id)=>{jobs.push(make('Stag',x,z,{herd:id,range:26}));for(let i=0;i<n;i++)jobs.push(make('Deer',x+cos(i*1.7)*5,z+sin(i*1.7)*5,{herd:id,range:26,h:SP.Deer.h*(.86+.2*rnd())}))}
 herd(-70,92,4,'a');herd(-210,-150,4,'b');herd(-108,-40,3,'c');herd(-330,20,3,'d')
 jobs.push(make('Fox',-96,62,{range:32}),make('Fox',-128,-120,{range:32}),make('Fox',-30,96,{range:30}),make('Fox',-44,-70,{range:34}),make('Fox',-170,20,{range:30}))
 for(let i=0;i<3;i++)jobs.push(make('Wolf',F.POI.in.x+cos(i*2.1)*4.5,F.POI.in.z+4+sin(i*2.1)*4.5,{pack:i,range:16,h:SP.Wolf.h*(i?1:1.13)}))
 const M=F.MERA;jobs.push(make('Donkey',M.x-14,M.z+2,{pen:true,range:22,name:'Karakaçan'}))
 for(let i=0;i<4;i++)jobs.push(make('Cow',M.x+cos(i*1.6+.4)*12,M.z+5+sin(i*1.6)*10,{pen:true,range:24,name:['Sarıkız','Benekli','Pamuk','Fındık'][i]}))
 {const L=await Promise.all(jobs);all.length=0;for(const a of L)if(a){a.id=all.length;all.push(a)}}
 // ── karar
 const target=(a,x,z)=>{a.tx=x;a.tz=z}
 function wander(a,r=a.range){for(let i=0;i<12;i++){const q=rnd()*6.283,d=4+rnd()*r*.8,x=a.home.x+cos(q)*d,z=a.home.z+sin(q)*d;if(!blocked(a,x,z)){target(a,x,z);return true}}return false}
 function steer(a,dt,x,z,v){ // hedefe dön; önünde ağaç varsa boş yöne sap
  let want=atan2(x-a.x,z-a.z);const look=1+a.v*.32,at=y=>blocked(a,a.x+sin(y)*look,a.z+cos(y)*look)
  if(at(want)){for(const d of [.45,-.45,.9,-.9,1.4,-1.4,2.1,-2.1,2.8]){const s=a.side||1;if(!at(want+d*s)){want+=d*s;if(d<0)a.side=-s;break}}}
  const d=wrap(want-a.yaw);a.yaw+=max(-1,min(1,d*3))*dt*(a.v>4?3.6:2.4);a.vt=v*(abs(d)>1.7?.45:1)}
 function move(a,dt){
  // sıkışma: bir saniyede yol alamadıysa ağacın yanından sürtünerek geçer
  a.gh=max(0,(a.gh||0)-dt);a.sw=(a.sw||0)+dt;if(a.sw>1){if(a.vt>.5&&hypot(a.x-(a.ox??1e9),a.z-(a.oz??1e9))<a.vt*.3*a.sw)a.gh=1.1;a.ox=a.x;a.oz=a.z;a.sw=0}
  a.v+=(a.vt-a.v)*min(1,dt*(a.vt>a.v?3.2:5));if(a.v<.03){a.v=a.vt?a.v:0;return}const nx=a.x+sin(a.yaw)*a.v*dt,nz=a.z+cos(a.yaw)*a.v*dt;if(!blocked(a,nx,nz)){a.x=nx;a.z=nz}else if(!blocked(a,nx,a.z))a.x=nx;else if(!blocked(a,a.x,nz))a.z=nz;else{a.v*=.4;a.yaw+=dt*4*(a.side||1);if(blocked(a,a.x,a.z)){a.x+=(a.home.x-a.x)*dt*.2;a.z+=(a.home.z-a.z)*dt*.2}}a.step+=a.v*dt}
 const pos=v=>[v.x+O.x,v.y,v.z+O.z]
 const pan=a=>{const dx=a.x+O.x-cam.position.x,dz=a.z+O.z-cam.position.z,y=ctx.yaw();return max(-1,min(1,(dx*cos(y)-dz*sin(y))/(hypot(dx,dz)+4)))}
 const say=(a,n,v,R=60,o={})=>{const d=hypot(a.x+O.x-cam.position.x,a.z+O.z-cam.position.z);if(d<R)bank.play(n,{vol:v*(1-d/R)**1.5,pan:pan(a),lowpass:d>18?max(900,9000-d*140):0,...o})}
 const gaitAnim=a=>{const S=a.S,s=a.h/S.h;if(a.v<.12)return false;if(a.v<S.w*2.3)play(a,'Walk',.25,max(.4,a.v/(S.w*s)));else play(a,'Gallop',.22,max(.55,a.v/(S.g*s)));return true}
 let safe=0,pack={st:'den',t:0,howl:20,biter:0},fxT=0,heard=0
 const c0=new T.Vector3()
 function flee(a,x,z,t=4){if(a.st==='dead')return;if(a.st!=='flee')say(a,'leafstep',.8,40);a.st='flee';a.t=max(a.st==='flee'?a.t:0,t+rnd()*2);const an=atan2(a.x-x,a.z-z)+(rnd()-.5)*.7;target(a,a.x+sin(an)*40,a.z+cos(an)*40);a.fx=x;a.fz=z}
 function think(a,dt,c,near){
  const S=a.S,d=hypot(a.x-c.x,a.z-c.z);a.d=d;a.t-=dt;a.cd=max(0,a.cd-dt)
  if(a===W.riding)return
  if(a.st==='dead'){a.vt=0;if(a.t<0){a.st='idle';a.hp=S.hp;for(let i=0;i<20;i++){const q=rnd()*6.283,x=a.home.x+cos(q)*a.range,z=a.home.z+sin(q)*a.range;if(!blocked(a,x,z)&&hypot(x-c.x,z-c.z)>45){a.x=x;a.z=z;break}}a.y=F.ground(a.x,a.z);play(a,'Idle',0);a.t=2}return}
  if(a.k==='Wolf')return wolf(a,dt,c,d)
  if(S.flee&&c.page==='play'){const R=S.flee*(c.pace>4?1.35:c.pace>1?.85:.5)*(W.riding?.6:1);if(d<R&&a.st!=='flee'){for(const b of all)if(b===a||a.herd&&b.herd===a.herd&&hypot(b.x-a.x,b.z-a.z)<30)flee(b,c.x,c.z,3.5)}}
  const N=W.noise;if(N&&N.t!==a.nt&&performance.now()-N.t<900){a.nt=N.t;const q=hypot(a.x-N.x,a.z-N.z);if(q<N.r)flee(a,N.x,N.z,a.S.tame?2.5:5)}
  if(a.S.tame&&a.st==='walk'&&d<4.6&&c.pace<4.5){a.st='idle';a.t=3;a.pose='Idle'}
  if(a.st==='flee'){if(hypot(a.tx-a.x,a.tz-a.z)<3||rnd()<dt*.5){const an=atan2(a.x-a.fx,a.z-a.fz)+(rnd()-.5)*1.1;if(a.pen){if(!wander(a,20))target(a,M.x,M.z)}else target(a,a.x+sin(an)*30,a.z+cos(an)*30)}steer(a,dt,a.tx,a.tz,S.run*(a.pen?.7:1));if(a.t<0&&(d>S.flee*1.5||a.pen)){a.st='idle';a.t=2+rnd()*3;if(!a.pen&&hypot(a.x-a.home.x,a.z-a.home.z)>70)a.far=true}}
  else if(a.st==='walk'){const q=hypot(a.tx-a.x,a.tz-a.z);steer(a,dt,a.tx,a.tz,S.w*(a.far?2.1:1));if(q<1.2||a.t<0){a.st='idle';a.t=3+rnd()*7;a.far=false;a.pose=rnd()<.62?'Eating':rnd()<.5?'Idle_2':'Idle'}}
  else if(a.st==='pet'){a.vt=0;if(a.t<0)a.st='idle'}
  else{a.vt=0;if(a.t<0){a.st='walk';a.t=14;if(a.far)target(a,a.home.x,a.home.z);else if(!wander(a)){a.st='idle';a.t=4}if(near&&S.snd&&rnd()<.35)say(a,S.snd,.5,50,{jitter:.12})}}
 }
 // kurt sürüsü: tek saldırgan, diğerleri çember
 function wolf(a,dt,c,d){
  const S=a.S,den=F.POI.in
  if(a.st==='flee'){steer(a,dt,a.tx,a.tz,S.run);if(a.t<0)a.st='idle';return}
  const N=W.noise;if(N&&N.t!==a.nt&&performance.now()-N.t<900){a.nt=N.t;if(hypot(a.x-N.x,a.z-N.z)<30&&rnd()<.6){flee(a,N.x,N.z,3);return}}
  if(pack.st==='hunt'){
   if(!pack.pick||performance.now()>pack.pick){pack.pick=performance.now()+2400;const cur=all[pack.biter];if(!cur||cur.st==='dead'||cur.st==='flee'||cur.d>9&&cur.cd<=0||cur.cd>1.6){const L=all.filter(q=>q.k==='Wolf'&&q.st!=='dead'&&q.st!=='flee').sort((p,q)=>p.d+p.cd*4-q.d-q.cd*4);if(L[0])pack.biter=L[0].id}}
   const lead=pack.biter===a.id
   if(lead&&a.cd<=0&&performance.now()-(pack.last||0)>2300){steer(a,dt,c.x,c.z,d<9?S.run*1.08:S.run);if(d<1.7&&a.st!=='bite'){a.st='bite';a.t=.34;say(a,'growl',.9,40)}
    if(a.st==='bite'){a.vt=S.run*.7;if(a.t<0){a.st='idle';a.cd=2.6+rnd();const L=all.filter(q=>q.k==='Wolf'&&q.st!=='dead');pack.biter=L[floor(rnd()*L.length)]?.id;if(d<2.15&&c.P.y-a.y<1.35){bank.play('bite',{vol:.8});pack.last=performance.now();GONENCIYIZ_ORTAK.kurtIsir(c,7,{x:c.x-a.x,z:c.z-a.z})||hurt(7,{x:c.x-a.x,z:c.z-a.z},'Kurt')}}}return}
   if(a.st==='bite')a.st='idle'
   const an=a.pack*2.094+performance.now()*.00035*(a.pack%2?1:-1)+pack.off,R=a.cd>0?7.5:9.5,x=c.x+cos(an)*R,z=c.z+sin(an)*R,q=hypot(x-a.x,z-a.z);if(q>1.4)steer(a,dt,x,z,q>7?S.run:2.6);else{a.vt=0;const f=atan2(c.x-a.x,c.z-a.z);a.yaw+=wrap(f-a.yaw)*min(1,dt*4)}
   if(rnd()<dt*.18)say(a,'growl',.6,30);return}
  // dinlenme ve gece devriyesi
  const gx=pack.gx??den.x,gz=pack.gz??den.z+5,q=hypot(gx-a.x,gz-a.z)
  if(a.st==='walk'){steer(a,dt,a.tx,a.tz,q>60?S.run*.85:q>30?S.w*3.6:S.w);if(hypot(a.tx-a.x,a.tz-a.z)<1.2||a.t<0){a.st='idle';a.t=2+rnd()*5;a.pose=rnd()<.4?'Idle_2':rnd()<.3?'Idle_2low':'Idle'}}
  else{a.vt=0;if(a.t<0){a.st='walk';a.t=16;const w=rnd()*6.28;target(a,gx+cos(w)*(2+rnd()*6),gz+sin(w)*(2+rnd()*6))}}
 }
 function hunting(dt,c){
  const L=all.filter(a=>a.k==='Wolf'&&a.st!=='dead'),P=c.P,night=c.night,x=c.x,z=c.z;if(!L.length){pack.st='den';return}
  if(W.korkuGece){const Y=W.zem;if(pack.st==='hunt'||Y&&Y.st!=='yok'&&!L.every(a=>a.st==='flee')&&L.some(a=>hypot(a.x-Y.x,a.z-Y.z)<26)){pack.st='den';pack.t=20;for(const a of L)flee(a,Y?.x??c.x,Y?.z??c.z,3)}return}
  const lead=L[0],d=min(...L.map(a=>hypot(a.x-x,a.z-z))),den=hypot(x-F.POI.in.x,z-F.POI.in.z)
  safe=F.rd(x,z,F.OUT)<4||x>F.forestEdge(z)+22||W.roofed(P.x,P.z)||(W.fires||[]).some(f=>f.on&&hypot(f.x-x,f.z-z)<12)||(c.kim?c.yuzuyor:GSt().swim)||P.y-W.y(P.x,P.z)<-.5||P.y-F.ground(x,z)>1.6&&!GSt().air||!(c.kim?c.hp:fight.hp)||c.page!=='play'?1:0
  pack.t-=dt
  if(pack.st!=='hunt'){if(!safe&&(den<17&&d<22||night&&d<52&&pack.t<0)){pack.st='hunt';pack.t=26;pack.off=rnd()*6;pack.biter=L[floor(rnd()*L.length)].id;for(const a of L)a.cd=rnd()*1.5+.8;say(lead,'howl',.95,130);GONENCIYIZ_ORTAK.soyle(c.kim,night?'Sürü seni buldu.':'İne çok yaklaştın.',1800)}
   else if(night){pack.nt=(pack.nt||0)-dt;if(pack.nt<0){pack.nt=16+rnd()*16;if(!safe||rnd()<.5){const an=rnd()*6.28;for(let i=0;i<9;i++){const gx=max(F.LIM.x0+20,min(40,x+cos(an+i)*48)),gz=max(-225,min(225,z+sin(an+i)*48));if(!blocked(lead,gx,gz)&&F.rd(gx,gz,F.OUT)>22){pack.gx=gx;pack.gz=gz;break}}for(const a of L){a.st='walk';a.t=30;target(a,pack.gx+rnd()*6-3,pack.gz+rnd()*6-3)}}}
    pack.howl-=dt;if(pack.howl<0){pack.howl=38+rnd()*40;say(lead,'howl',.55,240,{lowpass:2600})}}
   else{pack.gx=pack.gz=undefined}}
  else if(safe||d>62||pack.t<0&&L.every(a=>a.cd>0)&&!night&&den>30){pack.st='den';pack.t=safe?18:12;if(safe)for(const a of L)flee(a,x,z,2)}
 }
 // ── isabet: atış ve yakın dövüş
 const seg=new T.Vector3(),fw=new T.Vector3()
 // Alice havlar: yakındaki kurtlar kaçar
 function shoo(p,r){let n=0;for(const a of all)if(a.k==='Wolf'&&a.st!=='dead'&&a.st!=='flee'&&hypot(a.x+O.x-p.x,a.z+O.z-p.z)<r){flee(a,p.x-O.x,p.z-O.z,3);n++}if(n)bank.play('bark',{vol:.7,rate:1.05});return n}
 function cast(o,d,maxD){let best=null;for(const a of all){if(a.st==='dead'||a.d>150)continue;const s=a.h;for(const [k,y,r] of [[-.42,.58,.24],[0,.58,.26],[.42,.62,.24],[.72,.85,.13]]){seg.set(a.x+O.x+sin(a.yaw)*k*a.S.L*1.25*s/a.S.h-o.x,a.y+y*s-o.y,a.z+O.z+cos(a.yaw)*k*a.S.L*1.25*s/a.S.h-o.z);const t=seg.dot(d);if(t<0||t>maxD)continue;const q=seg.lengthSq()-t*t,R=r*s;if(q<R*R&&(!best||t<best.D))best={D:t-Math.sqrt(R*R-q),a}}}
  return best&&{D:best.D,hit:(n,dir)=>damage(best.a,n,dir)}}
 function damage(a,n,dir){const c={Deer:'#9a6b42',Stag:'#7d5636',Fox:'#c8662b',Wolf:'#7c7f86',Horse:'#6d4228',Cow:'#d8d0c4',Donkey:'#837a72'}[a.k];for(let i=0;i<16;i++)chaos.bits.emit(a.x+O.x,a.y+a.h*.6,a.z+O.z,dir.x*2+(rnd()-.5)*2,1+rnd()*1.8,dir.z*2+(rnd()-.5)*2,{color:c,s:.035,life:.8,g:4,d:1.6,flutter:1})
  if(GONENCIYIZ_ORTAK.hayvanVur(a,n,dir))return;if(a.S.tame){say(a,a.S.snd,.9,80);flee(a,a.x-dir.x*4,a.z-dir.z*4,3);return}
  a.hp-=n;if(a.hp<=0){a.st='dead';a.t=70;a.vt=a.v=0;play(a,'Death',.12);if(a.k==='Wolf'&&!GONENCIYIZ_ORTAK.kurtOldu()){chaos.event('wolf',80,{x:a.x+O.x,y:a.y+1,z:a.z+O.z});scores.stat('wolf')}}
  else if(a.k==='Wolf'){a.cd=max(a.cd,1.2);a.st='idle';a.v=0;if(rnd()<.35)flee(a,a.x-dir.x*5,a.z-dir.z*5,2.4);say(a,'growl',.9,60,{rate:1.3})}
  else for(const b of all)if(b===a||a.herd&&b.herd===a.herd)flee(b,a.x-dir.x*6,a.z-dir.z*6,6)}
 function melee(P,yaw,reach,dmg){let any=false;for(const a of all){if(a.st==='dead'||a===W.riding)continue;const dx=a.x+O.x-P.x,dz=a.z+O.z-P.z,d=hypot(dx,dz)-a.S.L*.6;if(d>reach||-dx*sin(yaw)-dz*cos(yaw)<hypot(dx,dz)*.45)continue;const l=hypot(dx,dz)||1;a.x+=dx/l*.35;a.z+=dz/l*.35;damage(a,dmg,{x:dx/l,z:dz/l});bank.play('impact_punch_heavy',{vol:.55});any=true}return any}
 // ── at binme
 const R={v:0,vy:0,y:0,air:false,hd:0,hoof:0}
 function mount(a){const P=ctx.P();W.riding=a;a.pen=false;R.v=0;R.vy=0;R.air=false;R.hd=a.yaw;P.x=a.x+O.x;P.z=a.z+O.z;P.y=a.y;ctx.setYaw(a.yaw+pi);bank.play('rpg_cloth1',{vol:.5});say(a,'neigh',.6,50);notify(dokunmatik?'Çubuk ileri gaz, yana yön. Koş dörtnal, Zıpla zıplar.':'W/S gaz, A/D yön, Shift dörtnal, Boşluk zıpla, E in.',3200);fight.horse=1}
 function dismount(quiet){const a=W.riding;if(!a)return;const P=ctx.P();W.riding=null;fight.horse=0;a.v=a.vt=0;a.st='idle';a.t=6;a.home={x:a.x,z:a.z};a.range=8;a.x=P.x-O.x;a.z=P.z-O.z;a.pen=inMera(a.x,a.z,2);if(a.pen){a.home={x:M.x,z:M.z};a.range=24}
  if(!quiet){for(const s of [1,-1,.5,-.5,2,0]){const q=a.yaw+pi/2*s,x=P.x+sin(q)*1.15,z=P.z+cos(q)*1.15;if(W.ok(x,z,P.y)){P.x=x;P.z=z;break}}P.y=W.y(P.x,P.z);bank.play('rpg_cloth3',{vol:.5})}}
 const can=(x,z,y)=>{if(x<F.LIM.x0||x>F.LIM.x1||abs(z)>F.LIM.z1)return false;if(F.lakeQ(x,z)<.97||W.roofed(x+O.x,z+O.z))return false;const p=H.POOL_L;if(x>p.x0-.9&&x<p.x1+.9&&z>p.z0-.9&&z<p.z1+.9)return false;if(!H.walkable(x,z,y,.5))return false;for(const q of W.parts)if(q.blocks?.(x,z,y))return false;return W.y(x+O.x,z+O.z)<y+.55}
 // çağıran: oyun adımı. x yön, z gaz
 function ride(dt,x,z,run,jumpQ){const a=W.riding,P=ctx.P();let lx=P.x-O.x,lz=P.z-O.z;const back=z<0&&R.v<.6,want=z>0?(run?a.S.run:3.4):back?-1.3:0
  R.v+=(want-R.v)*min(1,dt*(want>R.v?1.25:z<0?3.4:1.3));if(abs(R.v)<.04)R.v=0
  R.hd-=x*dt*(2.6/(1+abs(R.v)*.11));
  if(R.v>2.5&&!R.air){const L=1.6+R.v*.36,f=h=>can(lx+sin(h)*L,lz+cos(h)*L,P.y+.4)&&can(lx+sin(h)*L*.5,lz+cos(h)*L*.5,P.y+.4);if(!f(R.hd)){for(const d of [.18,-.18,.36,-.36,.6,-.6,.9,-.9])if(f(R.hd+d)){R.hd+=Math.sign(d)*dt*(1.5+R.v*.22);break}}} // binici dizginlemese de ağaca dalmaz
  a.yaw=R.hd;const nx=lx+sin(R.hd)*R.v*dt,nz=lz+cos(R.hd)*R.v*dt
  if(can(nx,nz,P.y)){lx=nx;lz=nz}else{const s=abs(R.v);if(can(nx,lz,P.y))lx=nx;else if(can(lx,nz,P.y))lz=nz;R.v*=s>6?.25:.6;if(s>6.5){say(a,'neigh',.8,50);shake(.4)}}
  P.x=lx+O.x;P.z=lz+O.z;const g=W.y(P.x,P.z)
  if(jumpQ&&!R.air){R.air=true;R.vy=R.v>5?5.6:4.6;bank.play('snort',{vol:.4});R.y0=P.y}
  if(R.air){R.vy-=13*dt;P.y+=R.vy*dt;if(P.y<=g){P.y=g;R.air=false;bank.play('hoof',{vol:.8});bank.play('impact_soft_heavy',{vol:.4});shake(.18)}}else P.y+=(g-P.y)*min(1,dt*13)
  a.x=lx;a.z=lz;a.y=P.y;a.v=abs(R.v);hero.rotation.y=R.hd+pi
  R.hoof+=abs(R.v)*dt;const st=abs(R.v)>5?1.55:.95;if(!R.air&&R.hoof>st){R.hoof=0;const s=W.surface(P.x,P.z);bank.play(s==='footstep_concrete'||s==='gravelstep'?'hoof':'impact_soft_medium',{vol:.25+abs(R.v)*.03,rate:.85,jitter:.1});if(abs(R.v)>5)for(let i=0;i<4;i++)chaos.bits.emit(P.x-sin(R.hd)*.8,P.y+.05,P.z-cos(R.hd)*.8,-sin(R.hd)*2+(rnd()-.5)*2,1+rnd()*1.5,-cos(R.hd)*2+(rnd()-.5)*2,{color:i%2?'#5a4630':'#7b6a4a',s:.04,life:.6,g:9})}
  R.m=(R.m||0)+abs(R.v)*dt;if(R.m>25){scores.stat('ride',Math.round(R.m));R.m=0}
  return {pace:abs(R.v),air:R.air}}
 // ── çizim
 const pj=new T.Matrix4(),fr=new T.Frustum(),sp=new T.Sphere(),v3=new T.Vector3()
 const ORTAK_={all,pack,play,say,damage};W.wild={cast,alan(p,R,n){for(const a of all){if(a.st==='dead'||a.d>150||a===W.riding)continue;const x=a.x+O.x-p.x,z=a.z+O.z-p.z,l=hypot(x,a.y+a.h*.5-p.y,z);if(l<R)damage(a,n*min(1,1.18-l/R),{x:x/(l||1),y:0,z:z/(l||1)})}},shoo,melee,all,mount,dismount,ride,R,pack,get hunted(){return pack.st==='hunt'}}
 const petN=a=>a.k==='Horse'?a.name:a.name
 return {name:'hayvan',
  world(on){if(!on&&W.riding){dismount(true)}},
  aim:(x,y,z)=>{for(const a of all)if(a.st!=='dead'&&a!==W.riding&&abs(y-a.y-a.h*.55)<a.h*.5&&hypot(x-a.x,z-a.z)<a.S.L*.8)return true;return false},
  blocks:(x,z,y)=>{for(const a of all)if(a!==W.riding&&a.st!=='dead'&&a.d<8&&a.S.tame&&y<a.y+a.h*.7&&hypot(a.x-x,a.z-z)<a.S.r&&hypot(a.x-(ctx.P().x-O.x),a.z-(ctx.P().z-O.z))>a.S.r*.98)return true;return false},
  candidates(x,z){const o=[];if(W.riding){if(W.riding.custom)return o;o.push({key:'inis',label:'Attan in',d:-2,ic:'arrow-down',act:()=>dismount()});return o}
   for(const a of all)if(a.S.tame&&a.st!=='flee'){const d=hypot(a.x-x,a.z-z);if(d<2.3){const at=[a.x,a.y+a.h*.62,a.z];if(a.k==='Horse')o.push({key:'at'+a.id,label:a.name+': bin',d:d-1.2,ic:'paw-print',at,act:()=>mount(a)});o.push({key:'sev'+a.id,label:a.name+(a.k==='Cow'&&a.milk!==1?': süt sağ':': sev'),d:d-1.05,ic:a.k==='Cow'&&a.milk!==1?'milk':'heart',at,act:()=>{const f=atan2(a.x-x,a.z-z);hero.rotation.y=f+pi;a.st='pet';a.t=3;a.pose='Idle';ctx.sevPoz?.(a.x+O.x,a.z+O.z,a.y+a.h*.62,(k=>.6+1/hypot(cos(k)/(a.h*.9),sin(k)/(a.h*.26)))(atan2(x-a.x,z-a.z)-a.yaw));GONENCIYIZ_ORTAK.sev(a);if(a.k==='Cow'&&a.milk!==1){a.milk=1;setTimeout(()=>a.milk=0,90000);bank.play('drink',{vol:.4});bank.play('moo',{vol:.5});if(ctx.bag.add('milk',true)>=0)notify('Taze süt.',1200)}else{say(a,a.S.snd,.6,40);chaos.floatText('♥',a.x+O.x,a.y+a.h+.2,a.z+O.z);ctx.petAnim?.(a)}}})}}
   return o},
  update(dt,c){
   const av=GONENCIYIZ_ORTAK.hayvan(dt,c,ORTAK_);if(av)hunting(dt,av);cam.updateMatrixWorld();fr.setFromProjectionMatrix(pj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));const cx=cam.position.x-O.x,cz=cam.position.z-O.z,far=c.weather===2?60:150
   for(const a of all){const dc=hypot(a.x-cx,a.z-cz),near=dc<far;a.acc=(a.acc||0)+dt;if(!near&&a!==W.riding&&a.acc<.25){a.root.visible=false;if(a.eyes)a.eyes.forEach(e=>e.visible=false);continue}const s=min(.3,a.acc);a.acc=0
    if(av)think(a,s,GONENCIYIZ_ORTAK.hayvanBaglam(c,a,av),near);else GONENCIYIZ_ORTAK.hayvanKukla(a,s,c);if(a!==W.riding){if(av)move(a,s);const g=F.ground(a.x,a.z);a.y+=(g-a.y)*min(1,s*10)}
    sp.center.set(a.x+O.x,a.y+a.h*.5,a.z+O.z);sp.radius=a.h*1.2;const vis=near&&fr.intersectsSphere(sp);a.root.visible=vis||dc<12&&near;if(!a.root.visible){if(a.eyes)a.eyes.forEach(e=>e.visible=false);continue}
    // yamaç eğimi
    const L=a.S.L*.8,sy=sin(a.yaw),cy=cos(a.yaw),gf=a===W.riding?W.y(a.x+O.x+sy*L,a.z+O.z+cy*L):F.ground(a.x+sy*L,a.z+cy*L),gb=a===W.riding?W.y(a.x+O.x-sy*L,a.z+O.z-cy*L):F.ground(a.x-sy*L,a.z-cy*L);let pt=-atan2(gf-gb,2*L);if(a===W.riding&&R.air)pt=-R.vy*.045;a.pitch+=(max(-.5,min(.5,pt))-a.pitch)*min(1,s*8)
    a.root.position.set(a.x,a.y,a.z);a.root.rotation.set(a.pitch,a.yaw,0,'YXZ')
    if(a.st!=='dead'&&!gaitAnim(a))play(a,a.st==='idle'||a.st==='pet'?a.pose||'Idle':'Idle',.4)
    if(a===W.riding&&R.air){a.A.Gallop&&play(a,'Gallop',.1,.25)}
    a.tick=(a.tick||0)+s;if(dc<30||a.tick>(dc<70?.034:.09)){a.mix.update(a.tick);a.tick=0}
    a.sk.castShadow=dc<34
    if(a.eyes){const on=c.night&&a.st!=='dead'&&dc>3;for(let i=0;i<2;i++){const e=a.eyes[i];e.visible=on;if(!on)continue;a.head.updateWorldMatrix(true,false);v3.setFromMatrixPosition(a.head.matrixWorld);const f=a.yaw;e.position.set(v3.x-O.x+sin(f)*.14*a.h+cos(f)*(i?.055:-.055)*a.h,v3.y+.05*a.h,v3.z-O.z+cos(f)*.14*a.h-sin(f)*(i?.055:-.055)*a.h);e.scale.setScalar(.011*a.h+dc*.0011)}}
    if(a.v>2&&dc<30&&a!==W.riding){a.ss=(a.ss||0)+a.v*s;if(a.ss>1.7){a.ss=0;say(a,'leafstep',.35,30,{rate:.9})}}
   }
   W.walkers=all.filter(a=>a===W.riding||a.S.tame&&!a.pen).map(a=>({x:a.x,z:a.z}))
  }}
}

