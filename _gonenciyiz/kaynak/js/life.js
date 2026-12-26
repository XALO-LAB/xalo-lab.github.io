
import {makeBoss} from './boss.js'
import * as T from './three.js'
import {loadModel,fit} from './assets.js'
import {rects as YR,builder} from './gonen.js'
// ═══════════════ v7 teras hayatı · v17 Alice Gönen’de ═══════════════
// Teras: saksılar ve radyo. Gönen bahçesi: Alice (Belçika kurdu; Yarelon CC BY modeli, Quaternius iskeleti), kulübesi, mama kabı ve kazığı. Gezinir, seni takip eder, topu kovalar ve sana iter, sevilince kuyruk sallar,
// havai fişek/şimşekte kaçar, ıslanınca silkelenir. Teras salonu: koltuk, sehpa, sandalyeler, saksılar, lambalar,
// tekmelenebilir çöp kovası ve prosedürel lo-fi çalan radyo.
const {sin,cos,atan2,hypot,PI:pi,random:rnd,min,max,abs,floor}=Math
export function makeLife({busyHands,scene,chaos,sfx,free,notify,getAC,getP,getMode,getWeather,getRivals,onBite,onShake,navOk,others,isDown,onPeerBite,world=()=>null,onBossDown,mods={}}){
 const MOD=k=>mods[k]?mods[k]():1
 const root=new T.Group();root.name='life';scene.add(root);const yard=new T.Group();yard.name='alice';yard.visible=false;scene.add(yard);let active=false,yardBuilt=false
 const {tb,terrace}=chaos,walk=(x,z)=>{try{return !!free(x,z)}catch{return false}}
 const obstacles=[] // {x,z,r}
 let built=false,dog=null,radio=null,lamps=[]
 // kenar hücreleri (korkuluk boyu)
 const edge=terrace.filter(([x,z])=>!walk(x+.6,z)||!walk(x-.6,z)||!walk(x,z-.6))
 function place(name,x,z,h,rot,opt={}){return loadModel(name).then(m=>{if(!m)return null;const g=fit(m.scene,h,opt);g.position.set(x,0,z);g.rotation.y=rot;root.add(g);if(opt.r)obstacles.push({x,z,r:opt.r});return g})}
 const face=(x,z,tx,tz)=>atan2(tx-x,tz-z)
 function build(){
  if(built||!terrace.length)return;built=true
  const cx=(tb[0]+tb[1])/2,cz=(tb[2]+tb[3])/2
  // salon köşesi: sağ tarafta
  const [lx,lz]=chaos.spot(tb[1]-2.3,cz-1.2,1.1)
  // koltuk ve masa kaldırıldı (v13); radyo kenarda yerde
  {const [rx,rz]=chaos.spot(tb[1]-.9,cz-2.2,.4);place('Boombox',rx,rz,.34,face(rx,rz,cx,cz)).then(r=>{if(r){radio={g:r,x:rx,z:rz,on:false,node:null};chaos.targets.push({env:'k',x:rx,y:.18,z:rz,r:.24,on(){radioToggle();chaos.event('propShot',15,{x:rx,y:.6,z:rz})}})}})}
  // saksılar ve lambalar kenar boyunca
  const sorted=[...edge].sort((a,b)=>atan2(a[1]-cz,a[0]-cx)-atan2(b[1]-cz,b[0]-cx))
  const pick=n=>sorted.length?sorted[floor(n*sorted.length)%sorted.length]:null
  const plants=['Houseplant_3','Houseplant_7','Houseplant_5']
  plants.forEach((p,i)=>{const e=pick((i+.5)/plants.length);if(e&&hypot(e[0]-lx,e[1]-lz)>2.5)place(p,e[0],e[1],.9+rnd()*.5,rnd()*6,{r:.3})})
  if(false)for(const k of [.08,.58]){const e=pick(k);if(e)place('Light_Floor1',e[0],e[1],1.7,rnd()*6,{r:.25}).then(l=>{if(!l)return;l.traverse(o=>{if(o.isMesh&&/light|white|yellow|lamp/i.test(o.material.name||'')){o.material.emissive=new T.Color('#ffcf8a');lamps.push(o.material)}});if(!lamps.length)l.traverse(o=>{if(o.isMesh&&o.position.y>0){}})})}
  // tekmelenebilir çöp kovası
  if(false)loadModel('Trashcan').then(m=>{if(!m)return;const g=fit(m.scene,.75);const [x,z]=chaos.spot(cx-.8,tb[3]-1.3,.5);g.position.set(x,.375,z);g.children[0].position.y-=.375
   const b=chaos.body(g,{r:.3,h:.375,mass:1.2,bounce:.2,friction:2.5,shape:'box',kind:'trash'});b.onHit=(b,w,v)=>{sfx.play('impact_metal_light',{vol:min(.6,v*.08)})}})
 }
 // ── Gönen bahçesi: kulübe, kap ve kazık evin önünde, sahanın dışında. Dünya konumu = yerel + 1000
 const O_=1000,HOME={x:O_-17.2,z:O_-4.7},BOWL={x:O_-15.4,z:O_-4.2},STAKE=[O_-14.1,O_-4.4],GATE_E={x:O_+49.7,z:O_+4},GATE_W={x:O_-22.7,z:O_-.3}
 const G_=()=>world(),gy=(x,z)=>{const g=G_();return g?.ready?g.y(x,z,0):0}
 const walkY=(x,z,y)=>{const g=G_();if(!g?.ready)return false;return g.ok(x,z,y??g.y(x,z,0))&&!g.water(x,z)}
 function buildYard(){
  yardBuilt=true;const h=new T.Group();h.position.set(HOME.x,0,HOME.z);yard.add(h);const b=builder(h),W=(c,r=.85)=>new T.MeshStandardMaterial({color:c,roughness:r}),red=W('#8f2f22'),cream=W('#efe2c6'),dark=W('#1a1310',1),roof=W('#4a4d52',.8),pillow=W('#c9b48a',1)
  b.box(0,.06,0,1.30,.12,1.15,W('#5a3a22'));for(let i=0;i<5;i++){const y=.2+i*.135;b.box(-.55,y,0,.05,.128,1.0,red);b.box(.55,y,0,.05,.128,1.0,red);b.box(0,y,-.48,1.05,.128,.05,red);for(const s of [-1,1])b.box(s*.41,y,.48,.24,.128,.05,red)}
  {const g=new T.BufferGeometry(),q=[-.575,.81,0,.575,.81,0,0,1.2,0];for(const [z,f] of [[.5,0],[-.5,1]]){const t=new T.BufferGeometry();const v=f?[q[3],q[4],z,q[0],q[1],z,q[6],q[7],z]:[q[0],q[1],z,q[3],q[4],z,q[6],q[7],z];t.setAttribute('position',new T.Float32BufferAttribute(v,3));t.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));t.computeVertexNormals();b.push(t,red)}}
  for(const s of [-1,1]){b.box(s*.335,1.03,0,.86,.05,1.32,roof,{rz:-s*.595});b.box(s*.29,.52,.515,.045,.72,.03,cream)}b.box(0,.86,.515,.62,.05,.03,cream);b.box(0,1.245,0,.12,.05,1.34,roof)
  b.box(0,.5,.40,.56,.68,.02,dark);b.box(0,.15,.1,.95,.07,.7,pillow,{b:.03})
  {const c=document.createElement('canvas');c.width=256;c.height=72;const g=c.getContext('2d');g.fillStyle='#efe2c6';g.fillRect(0,0,256,72);g.fillStyle='#5a1d14';g.font='900 50px Outfit, Arial Black';g.textAlign='center';g.textBaseline='middle';g.fillText('ALICE',128,40);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Mesh(new T.PlaneGeometry(.46,.13),new T.MeshStandardMaterial({map:t,roughness:.7}));s.position.set(0,.985,.517);h.add(s)}
  b.flush();YR.push([HOME.x-O_-.66,HOME.x-O_+.66,HOME.z-O_-.58,HOME.z-O_+.58,-1,1.2,'kulube'])
  buildNav();loadModel('Alice').then(m=>{if(m)spawnDog(m,HOME.x,HOME.z+1.6)})
 }
 // yürünebilir en yakın nokta
 const dspot=(x,z)=>{const c=nearCell(x,z);return c<0?[x,z]:[cx_(c),cz_(c)]}
 // ── Alice (Belçika kurdu): getir, besle, otur, sev; aç bırakılır ya da dövülürse dev canavara dönüşür
 const tan=new T.Color('#b97a3a'),mask=new T.Color('#1d140e')
 let bowl=null,monsterModel=null,sakin=false
 function tint(g,map){g.traverse(o=>{if(o.isMesh&&o.material){const c=map[o.material.name];if(c){o.material=o.material.clone();c(o.material)}}})}
 function spawnDog(m,x,z){
  const g=fit(m.scene,.86);const [sx,sz]=dspot(x,z);g.position.set(sx,gy(sx,sz),sz);yard.add(g)
  const mixer=new T.AnimationMixer(g),clips={}
  for(const c of m.animations)clips[c.name.split('|').pop()]=mixer.clipAction(c)
  let cur=null
  const play=(n,fade=.25,once=false)=>{const a=clips[n];if(!a)return null;if(a===cur&&!once)return a;a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;a.enabled=true;a.setEffectiveWeight(1);if(cur&&cur!==a)a.crossFadeFrom(cur,fade,true);a.play();cur=a;return a}
  play('Idle')
  const tag=document.createElement('div');tag.className='rvTag dogTag';tag.innerHTML='<b>Alice</b><i><u></u></i><em></em>';document.body.append(tag)
  dog={g,mixer,play,clips,get cur(){return cur},state:'idle',t:0,tx:sx,tz:sz,speed:0,yaw:0,wet:0,barkT:3,name:'Alice',fetchT:0,carry:null,ball:null,giveUp:0,r0:.5,
   hunger:.35,anger:0,bond:0,monster:false,mhp:0,atkT:0,sitT:0,tag,bar:tag.querySelector('u'),label:tag.querySelector('em'),hurtT:0,base:g}
  // canavar modeli önceden hazırla
  loadModel('Alice').then(w=>{if(!w)return;const mg=fit(w.scene,3.2);mg.traverse(o=>{if(!o.isMesh)return;const m=o.material;m.color=new T.Color('#5a2a26');m.roughness=.7;m.emissive=new T.Color('#4a0502');m.emissiveIntensity=.35})
   // köz gibi yanan gözler
   {const hb=(()=>{let h=null;mg.traverse(o=>{if(o.isBone&&/^Head$/i.test(o.name))h=o});return h})();if(hb){mg.updateMatrixWorld(true);const ws=hb.getWorldScale(new T.Vector3()).x;mg.userData.head=hb;for(const sx of [-1,1]){const e=new T.Mesh(new T.SphereGeometry(.036/ws,12,8),new T.MeshBasicMaterial({color:new T.Color(6,.35,.1),toneMapped:false}));let sk=null;mg.traverse(o=>{if(o.isSkinnedMesh)sk=o});const bi=sk?.skeleton.bones.indexOf(hb)??-1;if(bi<0)continue;e.position.set(sx*.00168,-.02085,.0266).applyMatrix4(sk.bindMatrix).applyMatrix4(sk.skeleton.boneInverses[bi]);hb.add(e)}}}
   mg.visible=false;yard.add(mg);const mm=new T.AnimationMixer(mg),mc={};for(const c of w.animations)mc[c.name.split('|').pop()]=mm.clipAction(c);monsterModel={g:mg,mixer:mm,clips:mc,cur:null}})
  // mama kabı
  const {x:bx,z:bz}=BOWL;const bw=new T.Group();bw.position.set(bx,0,bz)
  const dish=new T.Mesh(new T.CylinderGeometry(.17,.13,.08,24,1,true),new T.MeshStandardMaterial({color:'#d1261c',roughness:.4,side:T.DoubleSide}));dish.position.y=.04
  const base=new T.Mesh(new T.CircleGeometry(.13,24),new T.MeshStandardMaterial({color:'#a81d16'}));base.rotation.x=-pi/2;base.position.y=.005
  const food=new T.Mesh(new T.CylinderGeometry(.14,.12,.04,20),new T.MeshStandardMaterial({color:'#7a4a22',roughness:.95}));food.position.y=.05;food.visible=false
  bw.add(dish,base,food);bw.traverse(o=>{if(o.isMesh)o.castShadow=true});yard.add(bw);bowl={g:bw,x:bx,z:bz,food}
 }
 function bark(n=1,vol=.45,rate=1.15){if(!dog)return;const P=getP(),d=hypot(dog.base.position.x-P.x,dog.base.position.z-P.z);for(let i=0;i<n;i++)sfx.play('bark',{vol:vol/(1+d*.1),rate,delay:i*.32,lowpass:rate<.7?900:0})}
 function hearts(){const p=dog.base.position;for(let i=0;i<14;i++)chaos.sparks.emit(p.x+(rnd()-.5)*.4,p.y+.8+rnd()*.3,p.z+(rnd()-.5)*.4,(rnd()-.5)*.6,1+rnd(),(rnd()-.5)*.6,{color:rnd()<.5?'#ff5a8a':'#ffb3c8',s:.07,life:1.2,g:-.5,d:1.2})}
 function pet(){if(GONENCIYIZ_ORTAK.ilet('pet'))return;if(!dog||dog.monster)return;dropBall();dog.state='pet';dog.t=0;dog.speed=0;dog.bond=min(1,dog.bond+.1);dog.anger=max(0,dog.anger-.25);dog.play('Idle_2',.2);bark(2,.35);hearts();chaos.event('pet',20,dog.base.position);notify('Alice kuyruk sallıyor.',1100)}
 function sit(){if(GONENCIYIZ_ORTAK.ilet('sit'))return;if(!dog||dog.monster)return;dropBall();dog.state='sit';dog.t=0;dog.speed=0;dog.play('Idle_2_HeadLow',.3);notify('Alice oturdu.',900);chaos.event('dogSit',10,dog.base.position)}
 function feed(){if(GONENCIYIZ_ORTAK.ilet('feed'))return;if(!bowl)return;bowl.food.visible=true;sfx.play('c_chips-stack-2',{vol:.5,rate:.7});notify('Mama kabı doldu.',1000);if(dog&&!dog.monster){dropBall();dog.state='toBowl';dog.t=0}}
 function scare(){if(GONENCIYIZ_ORTAK.ilet('scare'))return;if(!active||!dog||dog.monster||dog.tied||dog.state==='scared')return;dropBall();const P=getP(),p=dog.base.position;const a=atan2(p.x-P.x,p.z-P.z)+(rnd()-.5);const [x,z]=dspot(p.x+sin(a)*5,p.z+cos(a)*5);dog.state='scared';dog.t=0;dog.tx=x;dog.tz=z;bark(3,.5)}
 const boss=makeBoss({scene,chaos,sfx,notify,getAC,getP,gy:(x,z)=>gy(x,z),walkY:(x,z,y)=>walkY(x,z,y),shake:v=>onShake?.(v),players:()=>(others?.()||[]).filter(o=>hypot(o.x-HOME.x,o.z-HOME.z)<110).length,hurt:(n,dir)=>onBite?.(n,dir,dog?.base.position),onDown:t=>{calm(true);onBossDown?.(t)}})
 function hit(power=1,dir=null,raw=0,head=false){if(!dog?.monster&&GONENCIYIZ_ORTAK.ilet('hit',power,dir))return; // oyuncu/eşya Alice'e vurdu
  if(!dog)return
  if(dog.monster){boss.damage(raw||power*24,dir,dog,head);return}
  dog.anger=min(1.2,dog.anger+.34*power*MOD('anger')*(dog.satedT>0?.35:1));dog.bond=max(0,dog.bond-.15);dog.hurtT=.4;dropBall();sfx.play('bark',{vol:.6,rate:1.6});if(dir){dog.kx=(dog.kx||0)+dir.x*4*power;dog.kz=(dog.kz||0)+dir.z*4*power}if(!dog.tied)scare();dog.play(rnd()<.5?'Idle_HitReact_Left':'Idle_HitReact_Right',.1,true)
  if(sakin)dog.anger=0
  if(dog.anger>=1)transform()
  else notify(sakin?'Alice aldırmadı.':dog.anger>.6?'Alice hırlıyor… dikkat!':'Alice incindi.',1200)
 }
 // GM: Alice sakin. Kızmaz, dönüşmez; canavarsa eski haline döner (odada yürüten yapar, ötekiler onu izler)
 function sakinles(v){sakin=!!v;if(!sakin||!dog||GONENCIYIZ_ORTAK.kukla())return;dog.anger=0;if(dog.monster)calm(false)}
 function transform(){
  if(!dog||dog.monster||!monsterModel)return
  if(sakin&&!GONENCIYIZ_ORTAK.kukla()){dog.anger=0;return}
  dropBall();dog.monster=true;boss.start();dog.stun=0;dog.state='hunt';dog.t=0;dog.ball=null;if(dog.tied)untie()
  const p=dog.base.position;monsterModel.g.position.copy(p);monsterModel.g.visible=true;dog.base.visible=false;dog.base=monsterModel.g
  dog.mixer=monsterModel.mixer;dog.clips=monsterModel.clips
  dog.play=(n,fade=.25,once=false)=>{const M=monsterModel,a=M.clips[n];if(!a)return null;if(a===M.cur&&!once)return a;a.reset();a.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once;a.setEffectiveWeight(1);if(M.cur&&M.cur!==a)a.crossFadeFrom(M.cur,fade,true);a.play();M.cur=a;return a}
  dog.play('Attack',.1,true)
  // dönüşüm: duman, kıvılcım, kükreme
  for(let i=0;i<220;i++)chaos.bits.emit(p.x+(rnd()-.5),p.y+.3+rnd()*2,p.z+(rnd()-.5),(rnd()-.5)*3,rnd()*2.5,(rnd()-.5)*3,{color:rnd()<.5?'#1a0d0d':'#3a1010',s:.25,life:2.5,g:-.6,d:1.6})
  for(let i=0;i<120;i++)chaos.sparks.emit(p.x,p.y+1.2,p.z,(rnd()-.5)*9,rnd()*6,(rnd()-.5)*9,{color:'#ff2a1a',s:.06,life:.8,g:6,d:1.5})
  sfx.play('roar',{vol:1,rate:.8,jitter:.03});sfx.play('growl',{vol:1,rate:.55,delay:.3});sfx.play('sf_explosionCrunch_002',{vol:.6,rate:.5})
  notify('Alice canavara dönüştü. Hücumunu duvara çektir, halkayı zıplayarak geç, başına vur.',4200);chaos.event('monster',200,p);onShake?.(1.2)
 }
 function sated(){if(GONENCIYIZ_ORTAK.ilet('sated'))return; // canavar oyuncuyu yedi: doydu, uzun süre sakin
  if(!dog||!dog.monster)return
  calm(false,true)
 }
 function calm(beaten,ate=false){
  if(!dog||!dog.monster)return
  boss.reset();const p=dog.base.position.clone();monsterModel.g.visible=false;dog.base=dog.g;dog.g.position.copy(p);dog.g.visible=true;dog.monster=false;dog.anger=0;dog.hunger=beaten?.5:0
  dog.mixer=dog.g.userData.mixer||dog.mixer0;dog.clips=dog.clips0;dog.play=dog.play0
  for(let i=0;i<80;i++)chaos.bits.emit(p.x,p.y+1,p.z,(rnd()-.5)*3,rnd()*2,(rnd()-.5)*3,{color:'#f3e6d0',s:.12,life:1.5,g:-.3,d:1.4})
  dog.state=beaten?'sad':'idle';dog.t=0;dog.play(beaten?'Idle_2_HeadLow':'Idle',.3);bark(1,.3,1.3)
  if(ate){dog.hunger=0;dog.satedT=240;dog.state='sad';dog.play('Idle_2_HeadLow',.3);notify((isDown?.()?'Alice seni yedi':'Alice birini yedi')+' ve doydu. Bir süre uslu duracak.',3200);chaos.event('eaten',150,p);return}
  notify(beaten?'Alice sakinleşti… biraz küs.':'Alice mamayı görünce eski haline döndü.',2200);chaos.event(beaten?'monsterBeat':'monsterFed',250,p)
 }
// ── bağlama: mama kabının yanındaki kazığa tasma ipi
 let leash=null
 function tie(){if(GONENCIYIZ_ORTAK.ilet('tie'))return;
  if(!dog||dog.monster||!bowl||dog.tied)return
  stakeAt=STAKE
  dropBall();dog.state='toTie';dog.t=0;dog.tx=stakeAt[0];dog.tz=stakeAt[1];notify('Alice kabının yanına gidiyor.',1200)
 }
 let stakeAt=null
 function tieNow(){
  dog.tied={x:stakeAt[0],z:stakeAt[1]};dog.patience=dog.patience||0;dog.state='idle';dog.t=0
  if(!leash){const stake=new T.Mesh(new T.CylinderGeometry(.03,.035,.4,10),new T.MeshStandardMaterial({color:'#5a3a22'}));stake.position.set(dog.tied.x,.2,dog.tied.z);stake.castShadow=true
   const rope=new T.Mesh(new T.CylinderGeometry(.013,.013,1,6),new T.MeshStandardMaterial({color:'#d1261c',roughness:.6}));yard.add(stake,rope);leash={stake,rope}}
  leash.stake.visible=leash.rope.visible=true;sfx.play('rpg_beltHandle1',{vol:.5});notify('Alice bağlandı. Sabrı sınırlı.',1600)}
 function untie(){if(GONENCIYIZ_ORTAK.ilet('untie'))return;if(!dog?.tied)return;dog.tied=null;if(leash){leash.stake.visible=leash.rope.visible=false}sfx.play('rpg_cloth1',{vol:.4})}
 function updateLeash(){if(!leash||!dog?.tied)return;const a=new T.Vector3(dog.tied.x,.35,dog.tied.z),b=dog.base.position.clone();b.y+=.42;const m=a.clone().lerp(b,.5);m.y-=.08;leash.rope.position.copy(m);leash.rope.scale.y=a.distanceTo(b);leash.rope.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())}
 // ── yol bulma: bahçe, ev ve havuz başını kaplayan 0,35 m ızgara; hedeften yayılan mesafe alanı. Kapılar açık sayılır (Alice yaklaşınca açılır).
 // Duvar dışında ızgara yoktur: orada doğrudan yürür, önü kapalıysa yana kırar; içeri ve dışarı yalnız bahçe kapılarından geçer.
 const NX=208,NZ=97,NS=.35,OX=O_-22.75,OZ=O_-16.8,nav=new Uint8Array(NX*NZ),hgt=new Float32Array(NX*NZ),field=new Uint16Array(NX*NZ),qBuf=new Int32Array(NX*NZ),inside=(x,z)=>x>O_-20.9&&x<O_+47.9&&z>O_-15.2&&z<O_+15.4,zone=(x,z)=>inside(x,z)?x<O_+19.4?1:2:0
 let fieldAt=-1,yardCells=[]
 const cell=(x,z)=>{const i=floor((x-OX)/NS),k=floor((z-OZ)/NS);return i<0||k<0||i>=NX||k>=NZ?-1:k*NX+i}
 const cx_=c=>OX+(c%NX+.5)*NS,cz_=c=>OZ+(floor(c/NX)+.5)*NS
 function buildNav(){fieldAt=-1;const doors=YR.filter(r=>r[6]==='kapi').map(r=>[r,r[4]]);for(const [r] of doors)r[4]=99
  yardCells=[];for(let c=0;c<nav.length;c++){const x=cx_(c),z=cz_(c);hgt[c]=gy(x,z);nav[c]=walkY(x,z)?1:0;if(nav[c]&&inside(x,z)&&z>O_-3&&z<O_+14.6&&x<O_+18.8)yardCells.push(c)}
  for(const [r,v] of doors)r[4]=v}
 function nearCell(x,z){let c=cell(x,z);if(c>=0&&nav[c])return c;let b=-1,bd=1e9;const i0=floor((x-OX)/NS),k0=floor((z-OZ)/NS);for(let r=1;r<12&&b<0;r++)for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++){if(max(abs(i),abs(k))!==r)continue;const a=i0+i,e=k0+k;if(a<0||e<0||a>=NX||e>=NZ)continue;const q=e*NX+a;if(nav[q]){const d=hypot(cx_(q)-x,cz_(q)-z);if(d<bd){bd=d;b=q}}}return b}
 const N8=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
 function flood(goal){
  fieldAt=goal;field.fill(65535);let h=0,t=0;qBuf[t++]=goal;field[goal]=0
  while(h<t){const c=qBuf[h++],i=c%NX,k=floor(c/NX),d=field[c]+1
   for(let n=0;n<8;n++){const a=i+N8[n][0],e=k+N8[n][1];if(a<0||e<0||a>=NX||e>=NZ)continue;const q=e*NX+a;if(!nav[q]||field[q]<=d||abs(hgt[q]-hgt[c])>.3)continue;if(n>3&&(!nav[k*NX+a]||!nav[e*NX+i]))continue;field[q]=d;qBuf[t++]=q}}
 }
 function sight(x0,z0,x1,z1){const d=hypot(x1-x0,z1-z0),n=Math.ceil(d/.17);let h=null;for(let i=0;i<=n;i++){const c=cell(x0+(x1-x0)*i/max(1,n),z0+(z1-z0)*i/max(1,n));if(c<0||i&&!nav[c])return false;if(h!=null&&abs(hgt[c]-h)>.3)return false;h=hgt[c]}return true}
 // hedefe giden bir sonraki ara nokta; yol yoksa null
 const way={x:0,z:0,steps:0}
 function route(p,tx,tz){
  const a_=inside(p.x,p.z),b_=inside(tx,tz)
  if(!a_&&!b_){way.x=tx;way.z=tz;way.steps=hypot(tx-p.x,tz-p.z)/NS;return way}
  if(a_!==b_){const o=a_?{x:tx,z:tz}:p,g=hypot(o.x-GATE_E.x,o.z-GATE_E.z)<hypot(o.x-GATE_W.x,o.z-GATE_W.z)?GATE_E:GATE_W
   if(!a_){if(hypot(p.x-g.x,p.z-g.z)>1.1&&cell(p.x,p.z)<0){way.x=g.x;way.z=g.z;way.steps=hypot(tx-p.x,tz-p.z)/NS;return way}}else{tx=g.x;tz=g.z}}
  if(sight(p.x,p.z,tx,tz)){way.x=tx;way.z=tz;way.steps=hypot(tx-p.x,tz-p.z)/NS;return way}
  const goal=nearCell(tx,tz),here=nearCell(p.x,p.z);if(goal<0||here<0)return null
  if(goal!==fieldAt)flood(goal)
  if(field[here]===65535)return null
  let c=here;way.x=cx_(c);way.z=cz_(c);way.steps=field[here]
  for(let s=0;s<14&&field[c]>0;s++){let b=c;const i=c%NX,k=floor(c/NX);for(let n=0;n<8;n++){const a=i+N8[n][0],e=k+N8[n][1];if(a<0||e<0||a>=NX||e>=NZ)continue;const q=e*NX+a;if(field[q]<field[b]&&abs(hgt[q]-hgt[c])<.3&&(n<4||nav[k*NX+a]&&nav[e*NX+i]))b=q}
   if(b===c)break;c=b;if(s===0||sight(p.x,p.z,cx_(c),cz_(c))){way.x=cx_(c);way.z=cz_(c)}else break}
  return way
 }
 function dropBall(vx=0,vz=0){const b=dog?.carry;if(!b)return;dog.carry=null;b.fetch=0;if(!b.dead){chaos.wake(b);b.vel.set(vx,1.2,vz)}}
 const BALL=new Set(['ball','beach','basket','bball']),FETCH=new Set([...BALL,'terlik'])
 function findBall(p,P){
  let ball=null,bd=16
  for(const b of chaos.bodies){if(!FETCH.has(b.kind)||!(b.fetch>0)||b.dead||b.falling||b.pos.y-gy(b.pos.x,b.pos.z)>1.5||b.pos.y<-3||G_().water(b.pos.x,b.pos.z))continue
   const d=hypot(b.pos.x-p.x,b.pos.z-p.z);if(d<bd&&hypot(b.pos.x-P.x,b.pos.z-P.z)>1.7){bd=d;ball=b}}
  return ball
 }
 const setState=(d,s)=>{d.state=s;d.t=0}
 // canavar en yakın kişiye saldırır: yerel oyuncu, odadaki arkadaşlar, komşular
 function prey(p){const P=getP();let b={x:P.x,z:P.z,me:true,d:hypot(P.x-p.x,P.z-p.z)-(dog.target?.me?.6:0)};if(isDown?.())b.d=1e9;for(const o of others?.()||[]){const d=hypot(o.x-p.x,o.z-p.z)-(dog.target&&!dog.target.me&&dog.target.id===o.id?.6:0);if(d<b.d)b={...o,me:false,d}}return b}
 const ALICE={boss,get dog(){return dog},get mama(){return bowl?.food},transform,calm,sakinles,get sakin(){return sakin},pet,sit,feed,scare,tie,untie,sated,hit,parried,hearts,updateLeash,klip:()=>dog.monster?monsterModel.cur:dog.cur,bagla(){stakeAt=STAKE;tieNow()},kapi(p){G_().pet={x:p.x-O_,z:p.z-O_}}}
 function updateDog(dt){
  const d=dog,p=d.base.position,P=GONENCIYIZ_ORTAK.yakinOyuncu(getP(),p,d.monster)
  if(!d.play0){d.play0=d.play;d.clips0=d.clips;d.mixer0=d.mixer}
  d.t+=dt;d.barkT-=dt;d.fetchT-=dt;d.hurtT-=dt
  for(const b of chaos.bodies)if(b.fetch>0)b.fetch-=dt
  if(d.carry?.dead)d.carry=null
  if(d.tied&&!d.monster){
   d.patience=min(1,(d.patience||0)+dt/(15*60)*MOD('hunger'))
   if(!['idle','pace','sniff','pet','sit','eat','sad'].includes(d.state))setState(d,'idle')
   if(d.patience>=1){untie();d.patience=0;d.anger=1;notify('Alice’in sabrı taştı! İpi kopardı…',2600);transform();return updateLeash()}
  }
  updateLeash()
  if(d.satedT>0){d.satedT-=dt;d.hunger=max(0,d.hunger-dt*.01)}else d.hunger=min(1,d.hunger+dt/600*MOD('hunger'))
  if(d.hunger>.9&&!d.monster&&!(d.satedT>0)&&MOD('hunger'))d.anger=min(1.2,d.anger+dt/60)
  if(!d.monster&&d.anger>=1)transform()
  const dP=hypot(P.x-p.x,P.z-p.z)
  let want=0,arrive=.3
  if(d.monster){
   const tg=d.target=prey(p),dT=hypot(tg.x-p.x,tg.z-p.z);d.stun=max(0,(d.stun||0)-dt)
   d.tx=tg.x;d.tz=tg.z;d.atkT-=dt
   const r=route(p,tg.x,tg.z),near_=dT<2.3&&r&&r.steps<14;if(boss.b)boss.b.lost=r?0:(boss.b.lost||0)+dt
   const B=boss.step(dt,d);if(!d.monster)return;d.bossBusy=B.busy;want=B.busy||near_&&dT<1.7?0:B.want;arrive=1.5
   if(!B.busy&&near_&&d.atkT<=0){d.atkT=1.35-.15*(boss.b?.ph||1);d.play('Attack',.1,true);sfx.play('growl',{vol:.9,rate:.72})||sfx.play('bark',{vol:.9,rate:.45,lowpass:800})
    setTimeout(()=>{if(!d.monster||d.stun>0)return;const q=d.base.position;if(tg.me){const dd=hypot(P.x-q.x,P.z-q.z);if(dd<2.8&&abs(P.y-q.y)<1.8)onBite?.(22,{x:P.x-q.x,z:P.z-q.z},q)}else onPeerBite?.(tg.id,{x:tg.x-q.x,z:tg.z-q.z})},360)}
   if(rnd()<dt*.4)sfx.play('growl',{vol:.55,rate:.66})
   if(rnd()<dt*(20+20*(boss.b?.ph||1)))chaos.bits.emit(p.x+(rnd()-.5)*1.5,p.y+.5+rnd()*2.2,p.z+(rnd()-.5)*1.5,0,.6,0,{color:boss.b?.ph===3?'#5a0a05':'#1a0d0d',s:.2,life:1.4,g:-.4,d:1.2})
   if(bowl?.food.visible&&boss.b&&!B.busy&&hypot(bowl.x-p.x,bowl.z-p.z)<30){d.tx=bowl.x;d.tz=bowl.z;want=5;arrive=.8;if(hypot(bowl.x-p.x,bowl.z-p.z)<1.7){bowl.food.visible=false;if(boss.b.hp<boss.b.max*.5){calm(false);return}sfx.play('impact_tin_medium',{vol:.8,rate:.7});notify('Mama kabını devirdi. Canı yarının altına inmeden yemez.',2600)}}
  }else{
   const calmState=['idle','wander','follow','sniff','pace'].includes(d.state)
   // yeni top atıldıysa kovala
   if(calmState&&!d.tied&&!d.carry&&d.fetchT<=0){const b=findBall(p,P);if(b){d.ball=b;setState(d,'chase');bark(1,.25,1.25)}}
   if(bowl?.food.visible&&d.hunger>.4&&calmState&&(!d.tied||hypot(bowl.x-d.tied.x,bowl.z-d.tied.z)<1.3))setState(d,'toBowl')
   switch(d.state){
    case 'chase':{const b=d.ball
     if(!b||b.dead||b.falling||!(b.fetch>0)||d.t>12||hypot(b.pos.x-P.x,b.pos.z-P.z)<1){d.ball=null;d.fetchT=1;setState(d,'idle');break}
     d.tx=b.pos.x+b.vel.x*.15;d.tz=b.pos.z+b.vel.z*.15;want=5;arrive=.1
     if(hypot(b.pos.x-p.x,b.pos.z-p.z)<.6&&b.pos.y-p.y<.8){d.carry=b;d.ball=null;b.sleep=true;setState(d,'return')}
     break}
    case 'return':{const b=d.carry
     if(!b){setState(d,'idle');break}
     d.tx=P.x;d.tz=P.z;want=dP>6?4.6:3.4;arrive=1.05
     if(dP<1.25||d.t>18){dropBall((P.x-p.x)*.6,(P.z-p.z)*.6);bark(1,.35);setState(d,'idle');d.fetchT=2;d.bond=min(1,d.bond+.05);if(dP<1.6)chaos.event('fetch',40,p)}
     break}
    case 'toBowl':d.tx=bowl.x+.05;d.tz=bowl.z+.38;want=3;if(hypot(bowl.x-p.x,bowl.z-p.z)<.62){setState(d,'eat');d.play('Eating',.3)}else if(d.t>14)setState(d,'idle');break
    case 'toTie':d.tx=stakeAt[0];d.tz=stakeAt[1];want=3.4;if(hypot(d.tx-p.x,d.tz-p.z)<.7)tieNow();else if(d.t>14)setState(d,'idle');break
    case 'eat':{const a=atan2(bowl.x-p.x,bowl.z-p.z);d.yaw+=atan2(sin(a-d.yaw),cos(a-d.yaw))*min(1,dt*6);if(d.t>3.5){bowl.food.visible=false;d.hunger=0;d.anger=max(0,d.anger-.5);d.bond=min(1,d.bond+.15);if(d.tied)d.patience=max(0,(d.patience||0)-.3);setState(d,'idle');hearts();chaos.event('dogFed',30,p)}break}
    case 'pet':if(d.t>2.4)setState(d,'idle');break
    case 'sad':if(d.t>8)setState(d,'idle');break
    case 'sit':if(d.t>12||dP>8)setState(d,'idle');break
    case 'scared':want=4.4;if(d.t>4||hypot(d.tx-p.x,d.tz-p.z)<.5)setState(d,'idle');break
    case 'sniff':if(d.t>2.5)setState(d,'idle');break
    case 'pace':want=1;if(d.t>4||hypot(d.tx-p.x,d.tz-p.z)<.35)setState(d,'idle');break
    case 'wander':want=1.25;if(d.t>14||hypot(d.tx-p.x,d.tz-p.z)<.4)setState(d,'idle');break
    case 'home':want=3.2;arrive=.4;if(d.t>40||hypot(d.tx-p.x,d.tz-p.z)<.55){setState(d,'sit');d.play('Idle_2_HeadLow',.3)}else if(dP<4&&d.t>3)setState(d,'idle');break
    case 'follow':{ // oyuncunun yanında, dibinde değil
     if(dP<2.3||d.t>25||dP>38){setState(d,'idle');break}
     d.tx=P.x;d.tz=P.z;want=dP>6?4.4:dP>3.8?3:1.6;arrive=2.1;break}
    default:
     if(dP<.95&&!busyHands?.()&&d.t>.4&&!d.tied){const a=atan2(p.x-P.x,p.z-P.z);d.tx=p.x+sin(a)*1.3;d.tz=p.z+cos(a)*1.3;setState(d,'wander')}
     else if(d.tied){if(d.t>4+d.r0*4){const a=rnd()*6.28;d.tx=d.tied.x+sin(a)*1.1;d.tz=d.tied.z+cos(a)*1.1;d.r0=rnd();setState(d,'pace')}}
     else if(dP>4.2&&dP<(d.bond>.2?32:14)&&(d.bond>.2||d.t>2.5)&&!G_()?.riding)setState(d,'follow')
     else if(dP>=32&&!inside(p.x,p.z)||hypot(p.x-HOME.x,p.z-HOME.z)>60&&d.t>4){d.tx=HOME.x;d.tz=HOME.z+1.4;setState(d,'home')}
     else if(getMode()===2&&d.t>5&&d.r0<.5&&dP>5&&hypot(p.x-HOME.x,p.z-HOME.z)>3){d.r0=rnd();d.tx=HOME.x;d.tz=HOME.z+1.1;setState(d,'home')}
     else if(d.t>3+d.r0*4){d.r0=rnd();if(rnd()<.6&&yardCells.length&&inside(p.x,p.z)){let c=yardCells[0];for(let i=0;i<6;i++){c=yardCells[floor(rnd()*yardCells.length)];if(hypot(cx_(c)-p.x,cz_(c)-p.z)<12)break}d.tx=cx_(c);d.tz=cz_(c);setState(d,'wander')}else{setState(d,'sniff');d.play('Eating',.3)}}
   }
  }
  // ── hareket: ara noktaya dön, dönerken yavaşla, engelde eksen boyunca kay
  G_().pet=d.monster||zone(d.tx,d.tz)!==zone(p.x,p.z)||!inside(p.x,p.z)?{x:p.x-O_,z:p.z-O_}:{x:p.x-O_,z:p.z-O_,nogate:1}
  const goalD=hypot(d.tx-p.x,d.tz-p.z)
  if(goalD<arrive)want=0
  let da=0
  if(want>0){
   const w=route(p,d.tx,d.tz)
   if(!w){want=0;if(!d.monster){if(d.carry)dropBall();d.fetchT=3;setState(d,'idle')}}
   else{const a=atan2(w.x-p.x,w.z-p.z);da=atan2(sin(a-d.yaw),cos(a-d.yaw));d.yaw+=da*min(1,dt*(d.monster?6:9));want*=max(.12,cos(min(1.45,abs(da))));if(d.state!=='chase'&&!d.monster)want=min(want,max(.7,(goalD-arrive+.35)*3.2))}
  }
  d.speed+=(want-d.speed)*min(1,dt*(want<d.speed?9:5));if(d.speed<.02)d.speed=0
  let moved=0
  if(d.speed>0){
   const x0=p.x,z0=p.z,st=d.speed*dt,go=(x,z)=>{if(!walkY(x,z,p.y+.02))return false;const c=cell(x,z);return c<0||nav[c]||!nav[cell(p.x,p.z)]||hypot(x-way.x,z-way.z)<hypot(p.x-way.x,p.z-way.z)}
   // önü kapalıysa ağacın yanından dolaş: önce tercih ettiği yan, sonra öteki
   let ok_=false;for(const o of [0,.5*(d.side||1),-.5*(d.side||1),1.05*(d.side||1),-1.05*(d.side||1),1.6*(d.side||1),-1.6*(d.side||1)]){const x=p.x+sin(d.yaw+o)*st,z=p.z+cos(d.yaw+o)*st;if(go(x,z)){p.x=x;p.z=z;if(o)d.side=Math.sign(o);ok_=true;break}}
   moved=hypot(p.x-x0,p.z-z0)
  }
  if(abs(d.kx||0)+abs(d.kz||0)>.05){const x=p.x+d.kx*dt,z=p.z+d.kz*dt,c=cell(x,z);if((c<0||nav[c])&&walkY(x,z,p.y)){p.x=x;p.z=z}else{d.kx*=-.3;d.kz*=-.3}const f=Math.exp(-dt*5.5);d.kx*=f;d.kz*=f}
  // ilerlemiyorsa: kapıyı bekle, sonra boş hücreye geç, sonra vazgeç
  if(want>.4&&moved<want*dt*.2)d.stuck=(d.stuck||0)+dt;else d.stuck=max(0,(d.stuck||0)-dt*3)
  if(d.stuck>1.1){d.stuck=0;const c=nearCell(p.x,p.z);if(c>=0&&walkY(cx_(c),cz_(c),p.y)){p.x+=(cx_(c)-p.x)*.8;p.z+=(cz_(c)-p.z)*.8}else if(c<0){const a=d.yaw+(d.side=-(d.side||1))*1.5,x=p.x+sin(a)*.5,z=p.z+cos(a)*.5;if(walkY(x,z,p.y)){p.x=x;p.z=z}}if(!d.monster&&++d.giveUp>2){d.giveUp=0;if(d.carry)dropBall();d.fetchT=4;setState(d,'idle')}}
  else if(moved>.01)d.giveUp=0
  if(d.tied){const L=1.35,ex=p.x-d.tied.x,ez=p.z-d.tied.z,el=hypot(ex,ez);if(el>L){p.x=d.tied.x+ex/el*L;p.z=d.tied.z+ez/el*L}}
  // oyuncunun içinden geçmesin
  else if(!d.monster&&dP<.55&&dP>.01){const nx=P.x+(p.x-P.x)/dP*.55,nz=P.z+(p.z-P.z)/dP*.55,c=cell(nx,nz);if((c<0||nav[c])&&walkY(nx,nz,p.y)){p.x+=(nx-p.x)*min(1,dt*10);p.z+=(nz-p.z)*min(1,dt*10)}}
  if(!(boss.b?.act==='leap'&&boss.b.t>boss.b.tele))p.y+=(gy(p.x,p.z)-p.y)*min(1,dt*14)
  if(d.carry){const b=d.carry;b.sleep=true;b.fetch=0;b.pos.set(p.x+sin(d.yaw)*.46,p.y+.46,p.z+cos(d.yaw)*.46);b.vel.set(0,0,0)}
  d.base.rotation.y=d.yaw
  d.vis=(d.vis||0)+((moved/max(dt,1e-4))-(d.vis||0))*min(1,dt*10)
  const busy=['pet','sniff','eat','sit','sad'].includes(d.state)||d.hurtT>0||(d.monster&&(d.atkT>.75||d.stun>0||d.bossBusy))
  if(!busy)d.play(d.vis>2.3?'Gallop':d.vis>.2?'Walk':'Idle',.2)
  const ca=d.monster?monsterModel.cur:d.cur;if(ca)ca.timeScale=busy?1:d.vis>2.3?d.vis/(d.monster?5.5:3.6):d.vis>.2?max(.5,d.vis/(d.monster?2:1.1)):1
  for(const b of chaos.bodies){if(b===d.carry||b===d.ball||b.pos.y-p.y>1)continue;const ddx=b.pos.x-p.x,ddz=b.pos.z-p.z,dd=hypot(ddx,ddz)||1,R=d.monster?1:.22;if(dd<b.r+R&&d.speed>1.5){chaos.wake(b);const k=d.monster?3:.25;b.vel.x+=ddx/dd*d.speed*k;b.vel.z+=ddz/dd*d.speed*k;b.vel.y+=d.monster?2:0}
   else if(!d.monster&&b.thrown&&!b.sleep&&b.vel.length()>5&&dd<.5&&b.age>.1&&b.age<4&&!BALL.has(b.kind)&&!b.bit){b.bit=1;hit(.6)}}
  const w=getWeather();if((w===1||w===4)&&!G_().roofed(p.x,p.z))d.wet=min(1,d.wet+dt*.05);else if(d.wet>.6&&d.state==='idle'&&!d.monster&&rnd()<dt*.3){d.wet=0;d.play('Idle_HitReact_Left',.15,true);d.hurtT=.8;for(let i=0;i<60;i++)chaos.bits.emit(p.x,p.y+.5,p.z,(rnd()-.5)*4,rnd()*2,(rnd()-.5)*4,{color:'#cfefff',s:.025,life:.6,g:12,d:.5})}
  if(!d.monster&&d.barkT<0&&dP<9&&rnd()<dt*.08){bark(1+floor(rnd()*2),.3);d.barkT=6}
  if(d.monster)monsterModel.mixer.update(dt);else d.mixer0.update(dt)
 }
 function dogHud(cam,on=true){
  if(!dog)return
  boss.hud(on&&dog.monster);if(dog.monster){dog.tag.style.display='none';return}
  if(!on){dog.tag.style.display='none';return}
  const p=dog.base.position,v=new T.Vector3(p.x,p.y+(dog.monster?3.3:1.1),p.z).project(cam),d=cam.position.distanceTo(p)
  const show=v.z<1&&abs(v.x)<1.1&&abs(v.y)<1.1&&d<14
  dog.tag.style.display=show?'':'none';if(!show)return
  dog.tag.style.transform=`translate(${(v.x*.5+.5)*innerWidth}px,${(-v.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`
  dog.tag.className='rvTag dogTag'+(dog.monster?' angry':'')
  dog.bar.style.width=(dog.monster?1:1-dog.hunger)*100+'%'
  dog.label.textContent=dog.monster?'CANAVAR':dog.tied?'Bağlı · sabır %'+Math.round((dog.patience||0)*100):dog.satedT>0?'Tok':dog.anger>.6?'Sinirli':dog.hunger>.75?'Çok aç':dog.hunger>.5?'Acıktı':dog.state==='sit'?'Oturuyor':dog.state==='home'?'Eve dönüyor':'Mutlu'
 }
 // ── radyo: prosedürel lo-fi
 function radioToggle(){if(!radio)return;radio.on=!radio.on;sfx.play('ui_switch_002',{vol:.4});if(radio.on)startRadio();else stopRadio();notify(radio.on?'Radyo: Kartal Lo-Fi FM':'Radyo kapandı.',1200);if(radio.on)chaos.event('radio',10,{x:radio.x,y:.8,z:radio.z})}
 let seq=null
 function startRadio(){
  const ac=getAC();if(!ac)return
  const bus=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;bus.gain.value=0;bus.connect(lp).connect(ac.destination);radio.node=bus
  // vinil cızırtısı
  const n=ac.createBufferSource(),ng=ac.createGain(),hp=ac.createBiquadFilter();n.buffer=ac.noise;n.loop=true;hp.type='highpass';hp.frequency.value=3000;ng.gain.value=.012;n.connect(hp).connect(ng).connect(bus);n.start()
  const bpm=78,beat=60/bpm,prog=[[57,60,64,67],[53,57,60,64],[55,59,62,65],[52,55,59,62]],bassN=[45,41,43,40]
  let t0=ac.currentTime+.1,step=0
  const note=(m,t,d,v,type='sine',det=0)=>{const o=ac.createOscillator(),g=ac.createGain(),f=440*2**((m-69)/12);o.type=type;o.frequency.value=f;o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(bus);o.start(t);o.stop(t+d+.05)}
  const hit=(t,f,d,v,type='lowpass')=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=ac.noise;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(fl).connect(g).connect(bus);s.start(t,rnd()*2);s.stop(t+d+.02)}
  const kick=t=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(bus);o.start(t);o.stop(t+.32)}
  function schedule(){
   while(t0<ac.currentTime+.6){
    const bar=floor(step/16)%4,s=step%16,t=t0+(s%2?beat*.08:0) // swing
    if(s===0)prog[bar].forEach((m,i)=>{note(m,t+i*.015,beat*3.6,.035,'sine',(rnd()-.5)*12);note(m+12,t+i*.015,beat*1.2,.008,'triangle')})
    if(s===8)prog[bar].forEach((m,i)=>note(m,t+i*.02,beat*1.6,.022,'sine'))
    if(s%8===0)note(bassN[bar],t,beat*1.6,.11,'triangle')
    if(s===6||s===14)note(bassN[bar]+7,t,beat*.5,.06,'triangle')
    if(s===0||s===10)kick(t)
    if(s===4||s===12)hit(t,1800,.14,.12,'bandpass')
    if(s%2===0)hit(t,7000,.04,.03,'highpass')
    if(rnd()<.18&&s%4===2){const sc=[69,72,74,76,79];note(sc[floor(rnd()*5)]+12,t,beat*.9,.018,'sine')}
    t0+=beat/4;step++
   }
  }
  seq=setInterval(schedule,120);schedule()
 }
 function stopRadio(){clearInterval(seq);seq=null;if(radio.node){const ac=getAC();radio.node.gain.setTargetAtTime(0,ac.currentTime,.1);const n=radio.node;setTimeout(()=>n.disconnect(),600);radio.node=null}}
 // ── etkileşim
 function candidates(P){
  const out=[]
  if(active&&dog){const q=dog.base.position,d=hypot(P.x-q.x,P.z-q.z)
   if(dog.monster){if(bowl&&hypot(P.x-bowl.x,P.z-bowl.z)<1.3&&!bowl.food.visible)out.push({key:'feed',label:'Mama koy (sakinleştir)',d:.1,act:feed,ic:'heart'})}
   else if(d<1.5&&!busyHands?.()&&dog.state!=='chase'&&dog.state!=='return'){
    if(dog.tied)out.push({key:'dogTie',label:'Alice’i çöz · sabır %'+Math.round((dog.patience||0)*100),d:d-.1,act:()=>{untie();notify('Alice serbest.',1000)},ic:'link'})
    else out.push({key:'dog',label:'Alice',d:d-.1,act:'dogMenu',ic:'paw-print'})
    out.push({key:'dogPet',menu:1,label:'Alice’i sev',d:d+.4,act:pet,ic:'heart'},{key:'dogSit',menu:1,label:'Alice, otur!',d:d+.5,act:sit,ic:'paw-print'})
    if(!dog.tied&&bowl)out.push({key:'dogBind',menu:1,label:'Alice’i bağla',d:d+.6,act:tie,ic:'link'})}}
  if(active&&bowl&&!bowl.food.visible&&hypot(P.x-bowl.x,P.z-bowl.z)<1.2&&!dog?.monster)out.push({key:'feed',label:'Mama kabını doldur',d:hypot(P.x-bowl.x,P.z-bowl.z)-.4,act:feed,ic:'heart'})
  if(!active&&radio){const d=hypot(P.x-radio.x,P.z-radio.z);if(d<1.4)out.push({key:'radio',label:radio.on?'Radyoyu kapat':'Radyoyu aç',d:d-.3,act:radioToggle,ic:'music'})}
  return out
 }
 function blocked(x,z){if(!built)return false;for(const o of obstacles)if(hypot(x-o.x,z-o.z)<o.r)return true;return false}
 function update(dt,{garden,page}){
  if(page==='play'&&!garden)build()
  root.visible=!garden;const g=G_();active=!!(garden&&g?.ready);yard.visible=active
  if(active){if(!yardBuilt)buildYard();if(dog&&!GONENCIYIZ_ORTAK.alice(dt,ALICE))updateDog(dt)}
  if(garden){if(radio?.node){radio.on=false;stopRadio()}return}
  // radyo sesi uzaklıkla azalır, içeride boğuklaşır
  if(radio?.node){const ac=getAC(),P=getP(),d=hypot(P.x-radio.x,P.z-radio.z),inside=P.z>-.45;radio.node.gain.setTargetAtTime((inside?.35:1)/(1+d*.25)*(page==='play'?1:.3)*((window.gsettings||{}).music??1),ac.currentTime,.2)}
  const night=getMode()===2;for(const m of lamps)m.emissiveIntensity=night?2.4:getMode()===0?.6:0
 }
 // karşılama: canavar sersemler ve geri savrulur
 function parried(dir,power=1){if(GONENCIYIZ_ORTAK.ilet('parried',dir,power))return;if(!dog?.monster)return;dog.stun=1.5*power;dog.kx=dir.x*7;dog.kz=dir.z*7;dog.atkT=1.6;dog.play('Idle_HitReact_Left',.08,true);sfx.play('growl',{vol:.8,rate:1.15});boss.damage(90,dir,dog)}
 return {sakinles,radioToggle,parried,sit,tie,untie,route,get bowl(){return bowl},get radio(){return radio},sated,update,candidates,blocked,scare,pet,hit,feed,hud:dogHud,cast(o,dir,maxD){ // kurşun: gövde ve baş küreleri
  if(!active||!dog)return null;const q=dog.base.position,k=dog.monster?3.6:1;let b=null;for(const [f,y,r,hd] of [[-.28,.52,.2],[.05,.55,.22],[.34,.62,.19],[.52,.8,.14,1]]){const x=q.x+sin(dog.yaw)*f*k-o.x,yy=q.y+y*k-o.y,z=q.z+cos(dog.yaw)*f*k-o.z,t=x*dir.x+yy*dir.y+z*dir.z;if(t<0||t>maxD)continue;const e=x*x+yy*yy+z*z-t*t,R=r*k;if(e<R*R&&(!b||t<b.D))b={D:t-Math.sqrt(R*R-e),hit:(dm,d)=>hit(dm/16,{x:d.x,z:d.z},dm,!!hd)}}return b},
  hitCone(P,yaw,reach,power=1){if(!active||!dog)return false;const q=dog.base.position,dx=q.x-P.x,dz=q.z-P.z,d=hypot(dx,dz),R=reach+(dog.monster?1.2:.2);if(d<R&&(dx*-sin(yaw)+dz*-cos(yaw))>d*.25){hit(power,{x:dx/(d||1),z:dz/(d||1)});return true}return false},boss,transform,get dog(){return dog},get active(){return active}}
}

