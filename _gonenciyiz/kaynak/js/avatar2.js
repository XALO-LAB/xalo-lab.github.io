
import {kanatDon,KY,BAR} from './kanat.js'
import {oltaKamis} from './olta.js'
import {seats,salla} from './social.js'
import {eldeEsya} from './elde.js'
import {don,OLCU} from './bisiklet.js'
import {GUNS,gunPoint} from './guns.js'
import {shieldModel} from './items.js'
import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {clone as skClone} from './SkeletonUtils.js'
import {assetURL,loadModel} from './assets.js'
import {bodyOf,morphBody,armOut} from './tailor.js'
import {dress,defaultLook} from './wardrobe.js'
import {makeHair,makeBeard,HAIRS} from './hair.js'
// ═══════════════ v11 karakter sistemi: Quaternius Universal Rig (CC0) ═══════════════
// Gerçekçi oranlı temel gövdeler (Universal Base Characters), modüler kıyafetler ve saçlar,
// Universal Animation Library 1+2 klipleri. Hepsi aynı 65 kemikli iskelette (parmaklar dahil):
// klipler aktarım olmadan, kalça yüksekliği ve eklemler doğru oynar.
export const BODIES=[['Male','Erkek'],['Female','Kadın']]
const loader=new GLTFLoader(),V=T.Vector3
const GROUP=n=>/Walk|Jog|Sprint|Crouch|Swim|Slide|Climb|Jump|Roll/.test(n)?'Hareket':/Sword|Punch|Melee|Shield|Hit_|Death|Zombie|Knockback/.test(n)?'Dövüş':/Pistol|Spell|Throw/.test(n)?'Silah & büyü':/Farm|Tree|Chest|Fixing|PickUp|Push|Interact|Consume|Driving/.test(n)?'İş & eşya':'Günlük'
let lib=null
export function loadLibrary(){
 if(lib)return lib
 lib=Promise.all(['UAL1','UAL2'].map(p=>loader.loadAsync(assetURL('ual/'+p+'.glb')).then(g=>g.animations).catch(()=>[]))).then(all=>{
  const clips={}
  for(const list of all)for(const c of list){
   if(c.name==='A_TPose'||clips[c.name])continue
   // gövde oranları korunur: yalnızca dönüşler + kalça konumu (RM kliplerinde kök hareketi atılır)
   c.tracks=c.tracks.filter(t=>t.name.endsWith('.quaternion')||t.name==='pelvis.position')
   c.userData={pack:GROUP(c.name)};clips[c.name]=c}
  return clips})
 return lib
}
const cache={},morphs={},covers={},uses=new WeakMap
const load=f=>cache[f]||(cache[f]=loader.loadAsync(assetURL('ual/'+f+'.glb')))
export const SKIN={porselen:'#ffe3cf',light:'#f2c9a8',bugday:'#e4b48c',tan:'#d9a37c',olive:'#b98458',bronz:'#a06a42',brown:'#8a5a3b',dark:'#5a3a26',koyu:'#432a1c'}
export const EYE={kahve:null,ela:'#9c8a4a',yesil:'#5fae6a',mavi:'#6fb4ea',gri:'#b9c4cc'}
// göz rengi: yalnız iris halkası boyanır; göz akı, göz bebeği ve parıltı dokuda kalır
const irises={}
function irisOf(m,col){
 const k=col+(m.map?.uuid||'');if(irises[k])return irises[k];const im=m.map?.image;if(!im)return m
 const W=im.width,c=document.createElement('canvas');c.width=W;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const R=Math.round(W*.112),cx=Math.round(W*.498),cy=Math.round(im.height*.5),d=g.getImageData(cx-R,cy-R,2*R,2*R),D=d.data,q=new T.Color(col).convertLinearToSRGB()
 for(let y=0;y<2*R;y++)for(let x=0;x<2*R;x++){const i=(y*2*R+x)*4,r=Math.hypot(x-R,y-R)/R,a=D[i]/255,b=D[i+1]/255,e=D[i+2]/255,mx=Math.max(a,b,e),mn=Math.min(a,b,e);let w=1-Math.min(1,Math.max(0,(r-.94)/.06));w*=Math.min(1,Math.max(0,(mx-.07)/.12))*(1-Math.min(1,Math.max(0,(mn-.38)/.2)));if(w<=0)continue
  const l=Math.min(1.25,.34+mx*1.25)*(1-.35*Math.max(0,(r-.72)/.28)),f=.5+.5*Math.sin(Math.atan2(y-R,x-R)*37+r*9);[q.r,q.g,q.b].forEach((v,j)=>{const t=Math.min(1,v*l*(.9+.16*f)+(1-r)*.05);D[i+j]=255*((D[i+j]/255)*(1-w)+t*w)})}
 g.putImageData(d,cx-R,cy-R);const t=new T.CanvasTexture(c);t.colorSpace=m.map.colorSpace;t.flipY=m.map.flipY;t.wrapS=m.map.wrapS;t.wrapT=m.map.wrapT;t.channel=m.map.channel;t.anisotropy=4;const o=m.clone();o.map=t;return irises[k]=o
}
// eski kayıtlardaki Köylü/Avcı görünümleri modern kombine çevrilir
export const modern=l=>l&&(l.top!==undefined||l.bottom!==undefined)?l:{...defaultLook(l?.body),...(l?.skin?{skin:l.skin}:{}),...(l?.hairColor?{hairColor:l.hairColor}:{}),...(l?.beard&&l.body!=='Female'?{beard:'kisa'}:{})}
export async function makeAvatar(group,look={},{holdModel,height}={}){
 look=modern(look)
 const sex=look.body==='Female'?'Female':'Male'
 height=(height||(sex==='Female'?1.7:1.8))*(1+(look.tall||0)*.05)
 const hairC=look.hairColor||'#2a1a10',ready=HAIRS.find(h=>h[0]===look.hair)?.[2]
 const [clips,base,hairG]=await Promise.all([loadLibrary(),load('Superhero_'+sex),ready&&!look.hat&&look.outer!=='post'?load(ready):null])
 const scene=skClone(base.scene),bones={};scene.traverse(o=>{if(o.isBone&&!bones[o.name])bones[o.name]=o})
 const parts={},tint=(m,c,mix=0)=>{if(!m||!c)return m;m=m.clone();m.color=new T.Color(c).lerp(new T.Color('#ffffff'),mix);return m}
 let body=null;scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;parts[o.name]=o
  if(/super/i.test(o.name))body=o
  if(/yebrow/.test(o.name))o.material=tint(o.material,hairC)
  if(o.name==='Eyes'&&EYE[look.eye])o.material=irisOf(o.material,EYE[look.eye])})
 if(look.skin)body.material=tint(body.material,SKIN[look.skin]||look.skin,.12)
 // kıyafet, saç, sakal: gövdeden üretilen parçalar aynı iskelete bağlanır
 const key=sex+(look.build||''),geo=morphs[key]||(morphs[key]=morphBody(body.geometry,look.build)),BD=bodyOf(key,geo,body.skeleton),D=dress(BD,look)
 {const ck=key+D.coverKey;body.geometry=covers[ck]||(covers[ck]=(()=>{const n=geo.attributes.position.count,ix=geo.index.array,hid=new Uint8Array(n),o=[];for(let i=0;i<n;i++)hid[i]=D.cover(BD.Q[BD.remap[i]])?1:0;for(let t=0;t<ix.length;t+=3)if(!(hid[ix[t]]&&hid[ix[t+1]]&&hid[ix[t+2]]))o.push(ix[t],ix[t+1],ix[t+2]);const g=geo.clone();g.setIndex(o);return g})())}
 const hats=[]
 for(const q of [...D.parts,...makeHair(BD,ready?'':look.hair,hairC,!!look.hat||look.outer==='post'),...(sex==='Male'?makeBeard(BD,look.beard,hairC):[])]){
  if(q.model){hats.push(q);continue}
  const m=new T.SkinnedMesh(q.geo,q.mat);m.bind(body.skeleton,body.bindMatrix);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.userData.kind=q.kind||'cloth';m.name='c'+Object.keys(parts).length;if(q.flat){m.castShadow=false;m.renderOrder=1}parts[m.name]=m;body.parent.add(m)}
 for(const [g,kind] of [[hairG,'hair']]){if(!g)continue
  const add=skClone(g.scene);add.traverse(o=>{if(o.isBone)o.name='x_'+o.name})
  add.traverse(o=>{if(!o.isSkinnedMesh)return;o.bind(new T.Skeleton(o.skeleton.bones.map(b=>bones[b.name.slice(2)]||b),o.skeleton.boneInverses),o.bindMatrix);o.userData.kind=kind;o.material=tint(o.material,hairC);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;parts[o.name]=o});scene.add(add)}
 for(const q of hats)loadModel(q.model).then(m=>{if(!m)return;const b=bones[q.bone],inv=body.skeleton.boneInverses[body.skeleton.bones.indexOf(b)],bb=new T.Box3().setFromObject(m.scene),c=bb.getCenter(new V()),z=bb.getSize(new V()),k=q.w/z.x,g=new T.Group();m.scene.position.set(-c.x,-bb.min.y,-c.z);const w=new T.Group();w.add(m.scene);w.scale.setScalar(k);w.position.set(...q.pos);g.add(w);g.matrixAutoUpdate=false;g.matrix.copy(inv);b.add(g);g.traverse(o=>{if(o.isMesh){o.castShadow=true;if(q.tint)o.material=tint(o.material,q.tint,.35)}})})
 for(const [k,v] of Object.entries(look.hide||{}))if(v&&parts[k])parts[k].visible=false
 scene.updateMatrixWorld(true)
 const box=new T.Box3();scene.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.kind){o.skeleton.update();o.computeBoundingBox();box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld))}})
 if(box.isEmpty())box.setFromObject(scene)
 const s=height/Math.max(.1,box.max.y-box.min.y)
 const root=new T.Group();root.name='Avatar2';root.add(scene);scene.scale.setScalar(s);scene.position.y=-box.min.y*s;root.rotation.y=Math.PI
 group.add(root)
 const mixer=new T.AnimationMixer(scene),acts={}
 const act=n=>acts[n]||(clips[n]?acts[n]=mixer.clipAction(clips[n]):null)
 let lastSwingT=-9,lastSeat=0,cur=null,lock=0,lastStrike=0,lastHurt=0,wasAir=false,heldKind='',heldObj=null,lastFall=0
 const handR=bones.hand_r
 // açık el: parmaklar dinlenme pozuna yaklaşır
 const FING={l:[],r:[]};for(const n in bones){const m=/^(index|middle|ring|pinky|thumb)_\d+_(l|r)$/.exec(n);if(m)FING[m[2]].push([bones[n],bones[n].quaternion.clone(),m[1]==='thumb'?.6:1])}
 const openHand=(sd,w,curl=0)=>{for(const [b,q,k] of FING[sd]){qa.copy(q);if(curl)qa.multiply(qb.setFromAxisAngle(ZA,(sd==='r'?-1:1)*curl*k));b.quaternion.slerp(qa,w*k)}}
 function play(name,{fade=.2,once=false,rate=1,restart=false}={}){
  const a=act(name)||act('Idle_Loop');if(!a)return
  if(a===cur&&!restart){a.timeScale=rate;return}
  a.reset();a.enabled=true;a.setEffectiveTimeScale(rate);a.setEffectiveWeight(1)
  a.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);a.clampWhenFinished=once
  if(cur&&cur!==a)a.crossFadeFrom(cur,fade,true)
  a.play();cur=a;curName=a.getClip().name
  if(once)lock=a.getClip().duration/Math.max(.1,rate)*.9
 }
 // silaha göre 3'lü kombolar
 const SWORD=['Sword_Regular_A','Sword_Regular_B','Sword_Regular_C']
 const WEAPON={sopa:['Sword_Regular_A','Sword_Regular_B','Sword_Attack'],tava:['Sword_Regular_B','Sword_Regular_A','Sword_Regular_C'],
  yastik:['Sword_Regular_A','Sword_Regular_C','Sword_Regular_Combo'],uskumru:['Sword_Regular_C','Sword_Regular_A','Sword_Attack'],kilic:SWORD,paslikilic:SWORD,kralkilic:SWORD,zkilic:SWORD,iskbalta:['Sword_Regular_B','Sword_Attack','Sword_Regular_Combo'],semsiye:['Sword_Regular_B','Sword_Regular_C','Sword_Attack']}
 const IDLE={kopuk:'Pistol_Idle_Loop',sapan:'Pistol_Aim_Neutral'}
 const FIST=['Punch_Jab','Punch_Cross','Melee_Hook']
 const SOFT=new Set(['Sitting_Exit','Sitting_Enter','Jump_Land','LayToIdle','Consume','Pistol_Shoot','OverhandThrow','Hit_Chest','Hit_Head'])
 let curName=''
 // ── elde tutma: g avuç içinde (el kemiği uzayı), rot dünya yönüne göre çevrilebilir, inner modeli merkeze alır
 let heldK=1,heldType='',heldRot=null,heldTop=.12,heldGrip=.06
 const GRIP={melee:1,gun:1,squirt:1}
 function hold(kind,type){
  if(kind===heldKind)return;heldKind=kind;heldType=type||''
  // eski modelin ekran belleği bırakılır; ortak ağ yeniden gerekirse kendiliğinden yüklenir
  for(const o of [heldObj,ballObj,mopObj])o?.traverse(q=>{if(q.isMesh&&!q.geometry.userData.ortak)q.geometry.dispose()})
  if(heldObj){heldObj.removeFromParent();heldObj=heldRot=null}
  if(ballObj){ballObj.removeFromParent();ballObj=null}if(mopObj){mopObj.removeFromParent();mopObj=null}
  if(shObj){shObj.removeFromParent();shObj=null}
  if(!kind||!handR||!holdModel)return
  // kalkan: sol ön kolda
  if(kind==='zkilic'){const q=shieldModel(),h=B('hand_l');if(q&&h){scene.updateMatrixWorld(true);const w=h.getWorldScale(new V()).x||s;shObj=new T.Group();shObj.add(q);shObj.scale.setScalar(1/w);shObj.position.set(.05/w,.02/w,.07/w);q.rotation.set(0,Math.PI/2,Math.PI/2);h.add(shObj)}}
  if(kind==='basketbol'){ballObj=new T.Group();const q=new T.Group();q.position.y=-.12;ballObj.add(q);holdModel(kind,q);ballObj.visible=false;(root.parent||group).add(ballObj);dribT=0}
  if(kind==='vileda'){mopObj=new T.Group();holdModel(kind,mopObj);(root.parent||group).add(mopObj);return}
  const g=new T.Group(),rot=new T.Group(),inner=new T.Group();g.add(rot);rot.add(inner);try{holdModel(kind,inner)}catch(e){console.warn('held',kind,e)}
  if(type==='food'||kind==='iksir'){inner.updateMatrixWorld(true);const q=new T.Box3().setFromObject(inner).getSize(new V());inner.scale.setScalar(kind==='iksir'?1.35:Math.max(1.05,Math.min(1.7,.13/Math.max(q.x,q.y,q.z,.01))))}
  inner.updateMatrixWorld(true)
  const bb=new T.Box3().setFromObject(inner),c=bb.getCenter(new V()),h=bb.getSize(new V()).multiplyScalar(.5)
  scene.updateMatrixWorld(true);const ws=handR.getWorldScale(new V()).x||s
  // avuç: +Y parmaklar, +Z başparmak, -X avuç yüzü
  let r=0
  if(GRIP[type]){rot.rotation.set(Math.PI/2,0,0);inner.position.y=type==='melee'?-.05:-.06;if(kind==='tufek'){const q=gunPoint(kind,[0,0]);inner.position.y+=q[1];inner.position.z+=q[2]}gunParts=null;if(GUNS[kind]){gunParts={inner};inner.traverse(o=>{const m=/^g_\w+?__(slide|mag|pump)/.exec(o.name||'');if(m&&!gunParts[m[1]])gunParts[m[1]]=o})}}
  else if(kind==='joint'){inner.position.y=-.022;r=-.012}
  else if(type==='throw'||type==='bball'||type==='bomba'){inner.position.set(-c.x,-c.y,-c.z);r=Math.min(h.x,h.y,h.z)}
  else{// yiyecek parmak ucunda, kısa şişe avcun üstünde durur: yumruğun içinde kaybolmasın
   heldGrip=type==='food'?Math.min(h.y*.45,.03):h.y<.075?h.y*.5:.075;inner.position.set(-c.x,-bb.min.y-heldGrip,-c.z);r=Math.min(h.x,h.z,type==='food'&&h.y<.04?.12:.045)}
  heldK=kind==='joint'?.72:Math.max(.42,Math.min(.95,1.02-(type==='throw'||type==='bomba'?Math.min(.07,r):Math.max(.02,r))*9.5))
  if(type==='food')heldK=Math.min(heldK,.6)
  heldTop=bb.max.y-bb.min.y-heldGrip
  g.scale.setScalar(1/ws);g.position.set((-.028-r)/ws,(kind==='joint'?.115:type==='bball'||h.x>.07&&(type==='throw'||type==='bomba')?.1:.08)/ws,(kind==='joint'?.012:type==='food'?.048:0)/ws)
  handR.add(g);heldObj=g;heldRot=rot
 }
  let shObj=null,gunParts=null,gunAds=0,headOff=false,gunRdy=0,gunShot=-9,gunK=0
 let ballObj=null,mopObj=null,dribT=0,dribW=0,dribFrom=new V(),mopW=0,blockW=0,blockKick=0,dunkW=0
 const upright=new Set(['drink','food','smoke'])
 const X=new V(1,0,0)
 function orientHeld(tilt){
  if(!heldRot||!upright.has(heldType))return
  // dik tut; içerken şişenin ağzı yüze döner, sarmada kor ileri bakar
  scene.updateMatrixWorld(true);scene.getWorldQuaternion(qb)
  const q=new T.Quaternion().setFromAxisAngle(X.clone().applyQuaternion(qb),tilt).multiply(qb)
  heldObj.getWorldQuaternion(qc).invert();heldRot.quaternion.copy(qc.multiply(q))
 }
 const animate=(dt,time,speed,vy,air,land,turn,wave,fight={})=>{
  let held=fight.held,kind=held&&held.kind!=='fist'&&held.kind!=='gear'?held.kind:''
  if(held?.kind==='gear'&&fight.gear){kind=['','sopa','tokmak','tabanca'][fight.gear]||'';held={...held,kind,type:fight.gear===3?'squirt':'melee'}}
  const melee=held?.type==='melee',gun=held?.type==='gun'||held?.type==='squirt'
  // eller başka işteyken eşya görünmez
  const t_=fight.task||0,busy=t_===1||t_>=5&&t_<=10||fight.swim||fight.climb||fight.hp===0||fight.lie||fight.ride||fight.bmx||fight.kn&&!fight.kn.el||fight.horse||fight.zip||(fight.fall||0)>0
  hold(busy?'':kind,held?.type)
  lock=Math.max(0,lock-dt)
  // hareket, oturma/iniş/kalkış kuyruklarını keser: kayma olmaz
  if(lock>0&&(speed>.6&&SOFT.has(curName)||air&&curName!=='Jump_Start'&&SOFT.has(curName)||fight.hp>0&&curName==='Death01'&&!(fight.fall>0)&&!fight.lie&&t_!==7))lock=0
  let want='',opt={}
  const strikeNew=fight.strike&&fight.strike!==lastStrike;if(strikeNew){lastStrike=fight.strike;lastSwingT=time}
  const hurtNew=fight.hurt&&fight.hurt!==lastHurt;if(hurtNew){lastHurt=fight.hurt;const d=fight.hitDir,pw=(fight.hitPow||1)*(fight.block?.35:1);kick(d?d.x:0,d?d.z:0,pw)}
  if(fight.block&&fight.blockHit!==lastBlock){lastBlock=fight.blockHit;if(lastBlock)blockKick=1}
  const fall=fight.fall||0
  if(fight.hp===0)want='Death01',opt={once:true}
  else if(fall>0)want=fall<.35?'Hit_Knockback':fall<1.6?'Death01':'LayToIdle',opt={once:true,fade:fall<1.6?.15:.25,rate:fall<1.6&&fall>=.35?2.2:1.05}
  else if(fight.lie||fight.task===7)want='Death01',opt={once:true}
  else if(fight.climb)want='Idle_Loop',opt={fade:.15}
  else if(fight.swim)want=fight.swim===2?'Swim_Fwd_Loop':'Swim_Idle_Loop',opt={fade:.3}
  else if(fight.dunk||fight.flip>0&&fight.flip<1)want='Jump_Loop',opt={fade:.1}
  else if(fight.roll>0)want='Roll',opt={once:true,rate:1.9,fade:.08}
  else if(strikeNew&&fight.el?.k!=='balta'){
   const c=Math.max(1,Math.min(3,fight.combo||1))
   if(GUNS[kind])gunShot=performance.now()/1000
   want=GUNS[kind]?'':gun?'Pistol_Shoot':melee?(WEAPON[kind]||SWORD)[c-1]:held?.type==='bball'?'':held?.type==='throw'||held?.type==='bomba'?'OverhandThrow':/drink|food|smoke/.test(held?.type||'')?'':fight.variant?'Melee_Hook':FIST[c-1]
   if(want)opt={once:true,restart:true,fade:.08,rate:Math.max(.9,Math.min(2.4,(clips[want]?.duration||.6)/Math.max(.25,fight.dur||.55)))}
  }
  else if(hurtNew&&!lock&&!fight.block&&!fight.ride)want=(fight.hitPow||1)>1.3?'Hit_Knockback':Math.random()<.5?'Hit_Chest':'Hit_Head',opt={once:true,restart:true,fade:.09,rate:1.05}
  else if(fight.block&&!lock)want=speed>.3?'Walk_Loop':'Sword_Idle',opt={fade:.14,rate:speed>.3?Math.max(.5,speed/1.9):1}
  else if(lock>0)want=''
  else if(fight.emote&&speed<.2)want=fight.emote,opt={rate:fight.emoteRate||1}
  else if(fight.seat&&!lastSeat)want='Sitting_Enter',opt={once:true,fade:.15}
  else if(fight.seat)want='Sitting_Idle_Loop'
  else if(lastSeat&&speed<.3)want='Sitting_Exit',opt={once:true,fade:.1,rate:1.5}
  else if(fight.task===5||fight.task===6)want='Sitting_Idle_Loop'
  else if(t_===1||t_>=8&&t_<=10)want='Idle_Loop'
  else if(fight.zip||fight.kn&&!fight.kn.el)want='Jump_Loop',opt={fade:.2}
  else if(fight.horse||fight.bmx)want='Sitting_Idle_Loop',opt={fade:.2}
  else if(fight.ride)want=air?'Jump_Loop':'Idle_Loop',opt={fade:.25}
  else if(air){want=vy>1?'Jump_Start':'Jump_Loop';opt={fade:.12,restart:!!fight.jump2&&!lastJ2}}
  else if(wasAir&&!air)want='Jump_Land',opt={once:true,fade:.06,rate:1.3}
  else if(fight.egil)want=speed>.15?'Crouch_Fwd_Loop':'Crouch_Idle_Loop',opt={fade:.16,rate:speed>.15?Math.max(.6,speed/1.5):1}
  else if(fight.gesture&&speed<.3)want=['','Idle_Loop','Dance_Loop','Idle_Loop','Yes','Idle_No_Loop','Idle_FoldArms_Loop','Idle_Loop','Idle_Loop'][fight.gesture]||'Idle_Loop'
  else if(speed>5.6)want='Sprint_Loop',opt={rate:Math.max(.8,speed/7)}
  else if(speed>3.2)want='Jog_Fwd_Loop',opt={rate:Math.max(.7,speed/4.6)}
  else if(speed>.15)want='Walk_Loop',opt={rate:Math.max(.6,speed/1.9)}
  else want=IDLE[kind]||(gun&&!GUNS[kind]?'Pistol_Idle_Loop':melee&&time-lastSwingT<4?'Sword_Idle':'Idle_Loop')
  lastJ2=fight.jump2;wasAir=air;lastFall=fall;lastSeat=fight.seat?1:0
  if(want)play(want,opt)
  mixer.update(dt)
  if(OUT)spread()
  react(dt)
  // prosedürel üst gövde: basket şutu (hazırlık → bırakış, bilek kırma), dart nişanı
  const set=fight.shotSet||0,rel=fight.shotRel||0,dart=fight.dartAim?1:0
  poseW+=((set||rel||dart?1:0)-poseW)*(1-Math.exp(-dt*14))
  // nişan: göğüs bakışın yüksekliğine döner, silah nişangâhı izler
  gunW+=((fight.gunAim!=null?1:0)-gunW)*(1-Math.exp(-dt*14));if(fight.gunAim!=null)gunP=fight.gunAim;if(gunW>.02){const {up,fwd}=frame_(),a=Math.max(-.7,Math.min(.8,gunP))*.5;for(const [p,c] of [['spine_02','spine_03'],['spine_03','neck_01']])aim(B(p),B(c),up.clone().multiplyScalar(Math.cos(a)).addScaledVector(fwd,Math.sin(a)+.04),gunW);scene.updateMatrixWorld(true)}
  // sönerken son duruş kalır: yoksa kollar bir an atışa hazırlığa geri döner
  if(set||rel||dart)poseL=[set,rel,dart];if(poseW>.01)upperPose(...poseL,poseW)
  gunK+=((heldObj&&GUNS[heldKind]&&!lock&&fight.hp!==0&&!fall&&!fight.roll&&!fight.dunk&&!(t_>=2)?1:0)-gunK)*(1-Math.exp(-dt*16));if(gunK>.03&&heldObj&&GUNS[heldKind])gunPose(dt,fight,speed,gunK)
  {const off=!!fight.eye&&gunK>.03||!!fight.dl?.e;if(off!==headOff){headOff=off;const h=B('Head');if(h)h.scale.setScalar(off?.0001:1)}}
  // oturma: klip kalçası koltuk yüksekliğine ve öne hizalanır; takla ve kaykay duruşu kökü çevirir
  const bx=fight.bmx||null,sk=fight.sk||null,sy=fight.seat?(fight.sitH||.53)-.53:fight.cart?.1:fight.horse?.86+.05*Math.sin((fight.hoof||0)*(speed>5?2.1:3.3))*Math.min(1,speed*.35):fight.ride?-.03-.23*(sk?.crouch||0)+(sk?.by||0)*.35:bx?.19+.21*bx.ay-.13*bx.ck+.3*bx.sp:0,sz=fight.seat?(fight.sitZ??-.2):fight.horse?-.02:bx?.2-.06*bx.ay+.52*bx.sp:0,k=1-Math.exp(-dt*(fight.seat?14:10))
  offY+=(sy-offY)*k;offZ+=(sz-offZ)*k;rideW+=((fight.ride?1:0)-rideW)*k
    root.rotation.set(0,Math.PI+rideW*1.15,0);if(rideW>.02&&sk)root.quaternion.premultiply(qa.setFromAxisAngle(ZA,-(sk.lean*.24+sk.bal*.2)*rideW))
  if(fight.seat&&seats[fight.seat]?.[5]==='salincak'){salla.t=performance.now();salN=salla.f*legW}else salN=0
  root.position.set(0,offY,offZ-salN)
  // eğilerek yürürken baş kalkık: yere değil gittiği yere bakar
  egW+=((fight.egil&&!lock?1:0)-egW)*(1-Math.exp(-dt*12));if(egW>.02){const {up,fwd}=frame_();aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.22),egW*.85)}
  // ağza götürme: iç / ye / çek
  const mt=fight.task>=2&&fight.task<=4?fight.elapsed||0:-1,L=fight.task===2?3.3:fight.task===3?1.9:1.6
  const mw=mt<0?0:Math.min(1,mt/.35,(L-mt)/.35)
  mouthW+=(Math.max(0,mw)-mouthW)*(1-Math.exp(-dt*16))
  if(mouthW>.01)mouthPose(mouthW,fight.task)
  // iki elli işler ve jestler
  const carry=(heldKind==='basketbol'&&(air&&!fight.dunk||fight.holdBall)||heldKind==='bowling'&&!air)&&!set&&!rel&&!dart&&!lock&&!fight.seat&&!fight.ride
  const act_=carry?40:fight.task===1?1:t_===8?8:t_===9?9:t_===10?10:fight.gesture&&speed<.3&&!lock?20+fight.gesture:0
  if(act_){workId=act_;workT=fight.elapsed||0}
  workW+=((act_&&![22,24,25,26].includes(act_)?1:0)-workW)*(1-Math.exp(-dt*10))
  if(workW>.01)workPose(workId,workW,time)
  isEsya(act_===workId&&workW>.45?workId:0,time)
  if(rideW>.05&&!lock)ridePose(rideW,sk,time)
  horseW+=((fight.horse?1:0)-horseW)*(1-Math.exp(-dt*12));if(horseW>.02&&!lock)horsePose(horseW,fight.cart?0:speed,fight.hoof||0,fight.cart)
  {const n=fight.kn&&!fight.kn.el?fight.kn:null;knW+=((n?1:0)-knW)*(1-Math.exp(-dt*(n?9:16)));if(n)knL=n;if(knW>.02&&knL&&!lock)kanatPose(knW,knL,time)}
  bmxW+=((bx?1:0)-bmxW)*(1-Math.exp(-dt*14));if(bx)bmxL=bx;if(bmxW>.02&&bmxL&&!lock)bmxPose(bmxW,bmxL)
  {const n=fight.dl||null;dlW+=((n?1:0)-dlW)*(1-Math.exp(-dt*14));if(n)dlL=n;if(dlW>.02&&dlL&&!lock)dolmusPose(dlW,dlL)}
  zipW+=((fight.zip?1:0)-zipW)*(1-Math.exp(-dt*12));if(zipW>.02&&!lock){const {up,at,right,fwd}=frame_(),h=root.parent.getWorldPosition(new V());for(const [sd,s] of [['r',1],['l',-1]]){kavra(sd,at(h,1.955,0,s*.15),up,fwd,right.clone().multiplyScalar(s).addScaledVector(fwd,.3),zipW);leg(sd,at(wp('pelvis'),-.74,.16+.05*Math.sin(time*3+s),s*.11),fwd,zipW)}}
  blockKick=Math.max(0,blockKick-dt*5);blockW+=((fight.block&&!lock?1:0)-blockW)*(1-Math.exp(-dt*18));if(blockW>.01)blockPose(blockW)
  mopW+=((mopObj?1:0)-mopW)*(1-Math.exp(-dt*12));if(mopObj)mopPose(fight.mop?1:0,time,speed)
  if(ballObj)dribble(dt,speed,fight,!carry&&!set&&!rel&&!fight.dunk&&!air&&!(fight.seat||fight.hp===0||fall>0))
  dunkW+=((fight.dunk?1:0)-dunkW)*(1-Math.exp(-dt*22));if(dunkW>.02&&(fight.dunk||dunkL))dunkPose(fight.dunk||dunkL,dunkW);if(fight.dunk)dunkL={...fight.dunk}
  const fl=fight.flip||0;if(fl>0&&fl<1)flipPose(fl);if(fight.puke>0)pukePose(fight.puke)
  // futbol: ayak, kafa, el hareketleri
  {const f=fight.foot;if(f&&fight.hp!==0){const t=(performance.now()-f.t0)/1000/(f.d||.5);if(t<1||f.hold)footPose(f,Math.max(0,f.hold?Math.min(1,t):t));else fight.foot===f&&(f.k='')}}
  // olta: kamış iki elde, ucu ipi çizene bildirilir
  {const o=fight.hp===0||fall>0||fight.swim?null:fight.olta;oltaW+=((o?1:0)-oltaW)*(1-Math.exp(-dt*(o?12:9)));if(o){if(!oltaM){oltaM=oltaKamis();root.parent.add(oltaM)}oltaL=o}if(oltaW>.03&&oltaL&&!lock)oltaPose(oltaL,oltaW,dt);else if(oltaM)oltaM.visible=false;if(oltaL&&(!o||lock)&&oltaL.uc)oltaL.uc.on=0;if(!o&&oltaW<.03&&oltaL){oltaL=null;if(heldObj)heldObj.visible=true}}
  // etkinlik eşyası: taş, nal, kutu, kavanoz
  {const o=fight.hp===0||fall>0||fight.swim||lock?null:fight.el;elW+=((o?1:0)-elW)*(1-Math.exp(-dt*10));if(o&&elK!==o.k){elK=o.k;for(const k in elM)elM[k].visible=false;if(!elM[elK])root.parent.add(elM[elK]=eldeEsya(elK));elN=o.n;elT=9;elP=0}if(elK){if(elW>.03&&(o||elL))elPose(elL=o||elL,elW,dt,speed);else{elM[elK].visible=false;elK='';elL=null;if(heldObj)heldObj.visible=true}}}
  // otururken ayaklar yere basar
  legW+=((fight.seat&&!lock?1:0)-legW)*(1-Math.exp(-dt*7))
  {const y=t_===7&&(fight.elapsed||0)>1.25;yatW=y?yatW+(1-yatW)*(1-Math.exp(-dt*3.2)):0;if(yatW>.02)yatPose(yatW,time)}
  if(fight.climb&&!lock){tirU=tirU?Math.min(1,tirU+dt/1.3):fight.climb;tirU+=(fight.climb-tirU)*.35;tirmanPose(tirU)}else tirU=0
  const uz=!lock&&seats[fight.seat]?.[4]==='Şezlong';uzW+=((uz?1:0)-uzW)*(1-Math.exp(-dt*6));if(uzW>.02&&fight.seat)uzanPose(uzW,time)
  else if(legW>.02){const {fwd,up}=frame_(),gy=group_y();for(const sd of ['l','r']){let f=wp('foot_'+sd);if(salN){const b=root.parent.getWorldPosition(new V()),y=new V().crossVectors(fwd,up);f=b.addScaledVector(fwd,.36).addScaledVector(y,sd==='r'?.13:-.13);f.y=gy+.115}if(salN||f.y>gy+.13)leg(sd,new V(f.x,gy+.115,f.z).addScaledVector(fwd,.02),fwd.clone().addScaledVector(up,.3),legW)}}
  // parmaklar eldeki eşyanın kalınlığı kadar kapanır
  if(heldObj&&!lock&&!GRIP[heldType]&&!(workW>.3)&&!(dribW>.05)&&!fight.bmx)kapat('r',.92,heldK)
  if(heldKind==='joint')orientHeld(.75+mouthW*.75)
  else orientHeld(fight.task===3?-mouthW*(1.75+.06*Math.sin(time*8)):-mouthW*.55)
  // gövde merkezinden dönüş: geri takla ve taklalı smaç
  const dv=fight.dive;diveW+=((dv?1:0)-diveW)*(1-Math.exp(-dt*14));if(dv)diveL=dv;if(diveW>.02&&diveL&&!lock)divePose(diveL,diveW)
  if(dv&&dv.st>1){
   // ağdan gelen açı seyrek gelir: aradaki kare yumuşatılır
   const kk=dv.net?1-Math.exp(-dt*22):1;diveF+=(dv.f-diveF)*kk;diveT+=(dv.t-diveT)*kk
   const c=v1.set(0,1.0+offY,0),p=root.position.clone().sub(c);qa.setFromAxisAngle(YA,diveT).premultiply(qb.setFromAxisAngle(X,diveF));root.quaternion.premultiply(qa);root.position.copy(p.applyQuaternion(qa)).add(c)
  }else diveF=diveT=0
  const dk=fight.dunk,sa=fl>0&&fl<1?2*Math.PI*(fl-Math.sin(2*Math.PI*fl)*.07):dk?.kind===7&&dk.t<dk.T0*.86?2*Math.PI*(u=>u*u*(3-2*u))(Math.min(1,dk.t/(dk.T0*.86))):0
  if(bx&&!lock)don(root,bx,true)
  if(knW>.02&&knL&&!lock&&fight.kn)kanatDon(root,knL)
  if(sa){const c=v1.set(0,1.02+offY,-.02),p=root.position.clone().sub(c);qa.setFromAxisAngle(X,sa);root.quaternion.premultiply(qa);root.position.copy(p.applyQuaternion(qa)).add(c)}
 }
 // kilolu gövdelerde kollar gövdenin içine girmez
 const OUT=armOut(look.build)
 function spread(){scene.updateMatrixWorld(true);const f=new V(0,0,1).applyQuaternion(scene.getWorldQuaternion(qb)).normalize();for(const [sd,k] of [['l',1],['r',-1]]){const b=B('upperarm_'+sd),e=wp('lowerarm_'+sd).sub(wp('upperarm_'+sd)).normalize(),dn=Math.max(0,-e.y);qa.setFromAxisAngle(f,k*OUT*dn).multiply(b.getWorldQuaternion(qb));b.quaternion.copy(b.parent.getWorldQuaternion(qc).invert().multiply(qa));b.updateMatrixWorld(true)}}
 const v1=new V(),v2=new V(),qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion()
 let tirU=0,poseL=[0,0,0],yatW=0,salN=0,uzW=0,egW=0,poseW=0,mouthW=0,workW=0,workId=0,offY=0,offZ=0,rideW=0,legW=0
 let gunW=0,gunP=0,bmxW=0,bmxL=null,bmxE=.35,knW=0,knL=null,horseW=0,dlW=0,dlL=null,zipW=0,oltaW=0,oltaL=null,oltaM=null,oltaA=.8,oltaB=0,elW=0,elK='',elL=null,elN=0,elT=9,elP=0,lastBlock=0,lastJ2=0,dunkL=null
 const ZA=new V(0,0,1),YA=new V(0,1,0)
 // ── darbe: yay-sönüm gövde tepkisi. Yön dünyada verilir; bel, göğüs, boyun ve baş sırayla savrulur
 const hit={x:0,z:0,vx:0,vz:0,hx:0,hz:0,hvx:0,hvz:0}
 function kick(x,z,p=1){const l=Math.hypot(x,z);if(l<.01){const f=new V(0,0,-1).applyQuaternion(scene.getWorldQuaternion(qb));x=f.x;z=f.z}else{x/=l;z/=l}const k=8.5*Math.min(1.9,p);hit.vx+=x*k;hit.vz+=z*k}
 function react(dt){
  if(Math.abs(hit.x)+Math.abs(hit.z)+Math.abs(hit.vx)+Math.abs(hit.vz)+Math.abs(hit.hx)+Math.abs(hit.hz)<.004)return
  for(let n=Math.max(1,Math.ceil(dt/.012)),i=0,h=dt/n;i<n;i++){hit.vx+=(-hit.x*150-hit.vx*11)*h;hit.vz+=(-hit.z*150-hit.vz*11)*h;hit.x+=hit.vx*h;hit.z+=hit.vz*h
   hit.hvx+=((hit.x*1.25-hit.hx)*230-hit.hvx*13)*h;hit.hvz+=((hit.z*1.25-hit.hz)*230-hit.hvz*13)*h;hit.hx+=hit.hvx*h;hit.hz+=hit.hvz*h}
  scene.updateMatrixWorld(true)
  const turnB=(n,x,z,k)=>{const b=bones[n];if(!b)return;const a=Math.hypot(x,z)*k;if(a<.001)return;v1.set(z,0,-x).normalize();qa.setFromAxisAngle(v1,Math.min(.6,a)).multiply(b.getWorldQuaternion(qb));b.quaternion.copy(b.parent.getWorldQuaternion(qc).invert().multiply(qa));b.updateMatrixWorld(true)}
  turnB('spine_01',hit.x,hit.z,.32);turnB('spine_02',hit.x,hit.z,.38);turnB('spine_03',hit.x,hit.z,.34);turnB('neck_01',hit.hx-hit.x,hit.hz-hit.z,.7);turnB('Head',hit.hx-hit.x*.6,hit.hz-hit.z*.6,.75)
  for(const sd of ['l','r'])turnB('upperarm_'+sd,-hit.x,-hit.z,.5)
 }
 const group_y=()=>(root.parent?root.parent.getWorldPosition(new V()).y:0)
 const B=n=>bones[n]
 function aim(bone,child,dir,w){
  if(!bone||!child||w<=0)return
  bone.getWorldPosition(v1);child.getWorldPosition(v2);v2.sub(v1).normalize()
  qa.setFromUnitVectors(v2,dir.clone().normalize())
  bone.getWorldQuaternion(qb);qa.multiply(qb)
  bone.parent.getWorldQuaternion(qc).invert().multiply(qa)
  bone.quaternion.slerp(qc,Math.min(1,w));bone.updateMatrixWorld(true)
 }
 // gövde ekseni: yukarı, ileri, sağ (dünya)
 function frame_(){
  scene.updateMatrixWorld(true)
  const up=new V(0,1,0),fwd=new V(0,0,1).applyQuaternion(scene.getWorldQuaternion(qb)).setY(0).normalize()
  const right=fwd.clone().cross(up)
  return {up,fwd,right,at:(o,a,b,c)=>o.clone().addScaledVector(up,a).addScaledVector(fwd,b).addScaledVector(right,c)}
 }
 const wp=n=>B(n).getWorldPosition(new V())
 // iki kemikli ters kinematik: el hedefe, dirsek 'pole' yönüne
 function ik(side,target,pole,w){
  const a=wp('upperarm_'+side),e0=wp('lowerarm_'+side),h0=wp('hand_'+side),u=a.distanceTo(e0),v=e0.distanceTo(h0)
  const ax=target.clone().sub(a),d=T.MathUtils.clamp(ax.length(),Math.abs(u-v)+.01,u+v-.005);ax.normalize()
  const k=(u*u+d*d-v*v)/(2*d),p=pole.clone().addScaledVector(ax,-pole.dot(ax)).normalize()
  const el=a.clone().addScaledVector(ax,k).addScaledVector(p,Math.sqrt(Math.max(0,u*u-k*k)))
  aim(B('upperarm_'+side),B('lowerarm_'+side),el.sub(a),w)
  aim(B('lowerarm_'+side),B('hand_'+side),a.clone().addScaledVector(ax,d).sub(wp('lowerarm_'+side)),w)
 }
 function leg(side,target,pole,w){
  const a=wp('thigh_'+side),e0=wp('calf_'+side),h0=wp('foot_'+side),u=a.distanceTo(e0),v=e0.distanceTo(h0),fq=B('foot_'+side).getWorldQuaternion(new T.Quaternion())
  const ax=target.clone().sub(a),d=T.MathUtils.clamp(ax.length(),Math.abs(u-v)+.01,u+v-.004);ax.normalize()
  const k=(u*u+d*d-v*v)/(2*d),p=pole.clone().addScaledVector(ax,-pole.dot(ax)).normalize(),el=ax.clone().multiplyScalar(k).addScaledVector(p,Math.sqrt(Math.max(0,u*u-k*k)))
  aim(B('thigh_'+side),B('calf_'+side),el,w)
  aim(B('calf_'+side),B('foot_'+side),a.addScaledVector(ax,d).sub(wp('calf_'+side)),w)
  const f=B('foot_'+side);f.quaternion.copy(f.parent.getWorldQuaternion(qc).invert().multiply(fq));f.updateMatrixWorld(true)
 }
 function mouthPose(w,task){
  if(task===3)aim(B('neck_01'),B('Head'),frame_().up.clone().addScaledVector(frame_().fwd,-.3),w*.55)
  const {up,fwd,right,at}=frame_(),mouth=at(wp('Head'),.035,.115,0)
  // eşyanın ağza değen noktası hedefe otursun
  const tl=heldKind==='joint'?1.5:task===3?-1.75:-.55,reachY=heldKind==='joint'?-.022:task===3?heldTop:heldTop*.75
  const tip=up.clone().multiplyScalar(Math.cos(tl)*reachY).addScaledVector(fwd,Math.sin(tl)*reachY)
  const target=mouth.sub(tip)
  for(let i=0;i<2;i++){ // avuç ofsetini ölçüp düzelt
   const off=heldObj?heldObj.getWorldPosition(new V()).sub(wp('hand_r')):new V()
   ik('r',target.clone().sub(off),up.clone().multiplyScalar(-1).addScaledVector(right,.75),w);scene.updateMatrixWorld(true)}
 }
 // el yönü: parmaklar f, avuç içi p (dünya)
 const mB=new T.Matrix4()
 function palm(side,f,p,w){
  const h=B('hand_'+side),y=f.clone().normalize(),x=p.clone().multiplyScalar(side==='r'?-1:1);x.addScaledVector(y,-x.dot(y)).normalize();const z=x.clone().cross(y);mB.makeBasis(x,y,z);qa.setFromRotationMatrix(mB)
  h.parent.getWorldQuaternion(qc).invert().multiply(qa);h.quaternion.slerp(qc,Math.min(1,w));h.updateMatrixWorld(true)
 }
 // çubuğu kavrama: K çubuğun ortası. Bilek çubuğun gerisinde, avuç üstünde durur, parmaklar çevresine kapanır
 function kavra(side,K,f,p,pole,w,k=1){
  f=f.clone().normalize();p=p.clone().addScaledVector(f,-p.dot(f)).normalize();ik(side,K.clone().addScaledVector(f,-.088).addScaledVector(p,-.027),pole,w);palm(side,f,p,w);kapat(side,w,k)
 }
 // parmakları kapatma: eklemler elin başparmak ekseni çevresinde avuca doğru bükülür. Eksen dinlenme pozundan bir kez hesaplanır
 const BUK={l:[],r:[]};for(const sd of ['l','r'])for(const [b,q,k] of FING[sd]){const m=/^(index|middle|ring|pinky)_0(\d)/.exec(b.name);if(!m)continue;const z=q.clone();for(let p=b.parent;p&&p!==B('hand_'+sd);p=p.parent){const e=FING[sd].find(f=>f[0]===p);if(e)z.premultiply(e[1])}BUK[sd].push([b,q,new V(0,0,sd==='r'?1:-1).applyQuaternion(z.invert()),[0,.85,1.25,.75][+m[2]]||0])}
 function kapat(sd,w,k=1){for(const [b,q,e,a] of BUK[sd]){qa.copy(q).multiply(qb.setFromAxisAngle(e,a*k));b.quaternion.slerp(qa,Math.min(1,w))}}
 // ── sektirme: temas anında top avuca yapışık, bırakılınca yere iner, sekip avuca döner. Hız arttıkça öne ve ritim yükselir
 function dribble(dt,speed,fight,on){
  const gp=root.parent,run=Math.min(1,speed/5.6),hz=1.72+run*.62;ballObj.visible=!!(on||dribW>.02);if(heldObj)heldObj.visible=!ballObj.visible
  dribW+=((on?1:0)-dribW)*(1-Math.exp(-dt*(on?12:26)));if(!on&&dribW<.12)dribW=0
  if(!ballObj.visible){dribT=.2;return}
  const prev=dribT;dribT+=dt*hz;const t=dribT%1,r=.12,C=.36,tb=(1+C)/2,top=.86-.1*run,A=.16
  const s=Math.abs(t-tb)/(1-tb),y=t<C?top+A*Math.sin(Math.PI*t/C):r+(top-r)*s*(1+.35*(1-s))
  const {up,fwd,right}=frame_(),o=gp.getWorldPosition(new V()),side=.3-.05*run,front=.30+.34*run+.05*Math.sin(Math.PI*2*t)*run
  const ball=o.clone().addScaledVector(right,side).addScaledVector(fwd,front+(t>C?.06*Math.sin(Math.PI*(t-C)/(1-C)):0));ball.y=o.y+y
  if(Math.floor(prev-tb)<Math.floor(dribT-tb)&&on)fight.onBounce?.(ball,speed)
  // el: temasta topun üstünde, uçuşta bekleme yüksekliğinde
  const hy=o.y+(t<C?y:top)+r+.035,hp=new V(ball.x,hy,ball.z);hp.addScaledVector(fwd,-.07)
  const reach=t<C?1:.86+.14*Math.max(0,1-Math.min(t-C,1-t)*9)
  aim(B('spine_03'),B('neck_01'),up.clone().addScaledVector(fwd,.2+.12*run),dribW*.45);scene.updateMatrixWorld(true)
  ik('r',hp,right.clone().multiplyScalar(.9).addScaledVector(up,.1).addScaledVector(fwd,-.5),dribW*reach);palm('r',fwd.clone().addScaledVector(up,t<C?-.12:.22).addScaledVector(right,-.12),up.clone().multiplyScalar(-1).addScaledVector(fwd,.12),dribW)
  openHand('r',dribW*.92);openHand('l',dribW*.7)
  if(speed<3.2)ik('l',o.clone().setY(o.y+1.02).addScaledVector(right,-.33).addScaledVector(fwd,.24),right.clone().multiplyScalar(-1).addScaledVector(up,-.4),dribW*.7)
  gp.worldToLocal(ball);if(dribW<.98&&on)ball.lerp(dribFrom,1-dribW);ballObj.position.copy(ball);dribFrom.copy(ball)
  const sq=s<.16&&t>=C?(1-s/.16)*.14:0;ballObj.scale.set(1+sq*.5,1-sq,1+sq*.5);ballObj.rotation.x-=dt*(2+speed*2.4);ballObj.rotation.y+=dt*.6
 }
 // ── savunma: silah yüzün önünde çapraz, iki el
 function blockPose(w){
  const {up,fwd,right,at}=frame_(),c=wp('spine_03'),k=blockKick,dir=right.clone().multiplyScalar(-.88).addScaledVector(up,.5).addScaledVector(fwd,.05).normalize()
  aim(B('spine_03'),B('neck_01'),up.clone().addScaledVector(fwd,.22-.3*k),w*.5);scene.updateMatrixWorld(true)
  const hp=at(c,.04+.03*k,.40-.13*k,.27);ik('r',hp,right.clone().addScaledVector(up,-.7),w)
  const y=fwd.clone().addScaledVector(dir,-fwd.dot(dir)).normalize(),x=y.clone().cross(dir);mB.makeBasis(x,y,dir);qa.setFromRotationMatrix(mB);const h=B('hand_r');h.parent.getWorldQuaternion(qc).invert().multiply(qa);h.quaternion.slerp(qc,w);h.updateMatrixWorld(true)
  ik('l',hp.clone().addScaledVector(dir,.5).addScaledVector(fwd,-.035).addScaledVector(up,-.02),right.clone().multiplyScalar(-1).addScaledVector(up,-.5),w);palm('l',up.clone().addScaledVector(right,.3),fwd,w*.9);openHand('l',w)
  for(const sd of ['l','r']){const f=wp('foot_'+sd);leg(sd,f,fwd,0)}
 }
 // ── vileda: sap iki elde, baş yerde ileri geri
 function mopPose(on,t,speed){
  const {up,fwd,right}=frame_(),o=root.parent.getWorldPosition(new V()),a=on?t*7.5:0
  const F=o.clone().addScaledVector(fwd,.72+.2*Math.sin(a)*on).addScaledVector(right,.1+.16*Math.cos(a*.5)*on),top=o.clone().addScaledVector(fwd,.12+.06*Math.sin(a)*on).addScaledVector(right,.2);top.y+=1.34
  const d=top.clone().sub(F).normalize(),g=root.parent;mopObj.position.copy(g.worldToLocal(F.clone()));qa.setFromUnitVectors(YA,d);mopObj.quaternion.copy(g.getWorldQuaternion(qb).invert().multiply(qa))
  aim(B('spine_02'),B('spine_03'),up.clone().addScaledVector(fwd,.3+.12*Math.sin(a)*on),.6);scene.updateMatrixWorld(true)
  const g1=F.clone().addScaledVector(d,1.12),g2=F.clone().addScaledVector(d,.78),dn=up.clone().multiplyScalar(-1)
  ik('r',g1,right.clone().addScaledVector(dn,.6),1);ik('l',g2,right.clone().multiplyScalar(-1).addScaledVector(dn,.6),1)
  palm('r',right.clone().multiplyScalar(-1).addScaledVector(fwd,.4),fwd.clone().multiplyScalar(-.4).addScaledVector(up,.1).addScaledVector(right,-.3),.8);palm('l',right.clone().addScaledVector(fwd,.4),fwd.clone().multiplyScalar(-.6).addScaledVector(right,.2),.8)
 }
 // ── smaç çeşitleri: 0 tek el, 1 değirmen, 2 çift el, 3 tam dönüş, 4 tomahawk, 5 bacak arası, 6 ters, 7 geri takla
 // tn: 0-.42 yaklaşma (hangi çeşit olursa olsun aynı ölçek), .42 çembere vuruş, sonrası asılı kalma
 function dunkPose(d,w){
  const {up,fwd,right,at}=frame_(),V_=d.kind||0,t=d.T0?d.t<d.T0?d.t/d.T0*.42:.42+(d.t-d.T0):d.t,e=x=>x*x*(3-2*x),k=(a,b)=>e(Math.max(0,Math.min(1,(t-a)/(b-a)))),L=right.clone().multiplyScalar(-1),two=V_===2||V_===6||V_===7
  const bend=V_===4?-.42:V_===2?-.3:V_===5?.42:V_===7?.35:-.16,lift=k(.02,.22),sp=up.clone().addScaledVector(fwd,bend*k(0,.24)*(1-k(.27,.36))+(V_===6?-.12:.2)*k(.26,.42)-.1*k(.5,.7))
  aim(B('spine_01'),B('spine_02'),sp,w*lift);aim(B('spine_02'),B('spine_03'),sp,w*lift);aim(B('spine_03'),B('neck_01'),sp,w*lift);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,V_===6?-.55*k(.2,.4):.15-.45*k(.45,.7)),w*lift);scene.updateMatrixWorld(true)
  const sh=wp('upperarm_r'),c=wp('spine_03'),hd=wp('Head'),pv=wp('pelvis')
  openHand('r',w*(1-k(.44,.5)));if(two)openHand('l',w*(1-k(.44,.5)))
  const rim=new V(d.rim.x,d.rim.y+.1,d.rim.z),grip=new V(d.grip.x,d.grip.y+.035,d.grip.z),low=at(c,-.05,.42,.1),cock=at(sh,.62,-.16,.12)
  // elin izlediği yol: [an, nokta]
  const K={0:[[0,low],[.2,cock]],1:[[0,low],[.07,at(sh,-.35,.42,.1)],[.13,at(sh,-.62,.02,.16)],[.19,at(sh,-.2,-.5,.2)],[.26,at(sh,.5,-.36,.16)]],2:[[0,low],[.13,at(hd,.12,.36,.1)],[.25,at(hd,.34,-.16,.12)]],3:[[0,low],[.12,at(sh,.1,.3,.4)],[.27,at(sh,.6,.0,.22)]],4:[[0,low],[.14,at(sh,.45,.1,.3)],[.27,at(hd,-.02,-.38,.12)]],5:[[0,low],[.09,at(pv,.12,.42,.18)],[.16,at(pv,-.12,.30,-.16)],[.22,at(pv,.1,.05,-.42)],[.28,at(sh,.4,.18,-.1)]],6:[[0,low],[.14,at(hd,-.05,.38,.09)],[.27,at(hd,.42,.12,.1)]],7:[[0,low],[.24,at(c,-.12,.36,.1)],[.31,at(hd,.35,.1,.12)]]}[V_]||[[0,low],[.2,cock]]
  const last=K[K.length-1][0],Q=[...K,[Math.max(last+.06,.39),rim]];let p=Q[0][1].clone();for(let i=1;i<Q.length;i++)if(t>=Q[i-1][0])p=Q[i-1][1].clone().lerp(Q[i][1],Math.max(0,Math.min(1,(t-Q[i-1][0])/(Q[i][0]-Q[i-1][0]))));p.lerp(grip,k(.44,.52))
  const wide=right.clone().multiplyScalar(two?.11:.02);ik('r',p.clone().add(wide),right.clone().addScaledVector(up,.3).addScaledVector(fwd,-.2),w)
  if(two)ik('l',p.clone().addScaledVector(right,-.12-.06*k(.44,.52)),L.clone().addScaledVector(up,.3).addScaledVector(fwd,-.2),w)
  else{const sl=wp('upperarm_l'),free=V_===4?at(sl,.3,.55,-.05):V_===1?at(sl,.05,.35,-.45):V_===3?at(sl,-.1,.1,-.6):V_===5?at(pv,-.05,.35,-.22):at(sl,.35,.4,-.1);ik('l',low.clone().addScaledVector(right,-.2).lerp(free,k(.03,V_===5?.14:.24)).lerp(at(sl,.2,.25,-.35),V_===5?k(.18,.3):0).lerp(grip.clone().addScaledVector(right,-.2),k(.42,.58)*(d.hang===0?0:1)),L.clone().addScaledVector(up,-.3),w*(.5+.5*k(.05,.2)))}
  const cd=up.clone().addScaledVector(fwd,V_===1?-.2:-.6*(1-k(.25,.38))+.9*k(.3,.4));palm('r',t<.4?cd:fwd.clone().addScaledVector(up,-.4*k(.44,.52)),fwd.clone().addScaledVector(up,-.8),w*(V_===1||V_===5?k(.24,.34):1))
  // bacaklar: çeşide göre toplanma, makas, tek diz, sonra salınım
  const sw=t>.5?Math.sin((t-.5)*7.5)*.34*Math.exp(-(t-.5)*1.1):-.25*k(0,.3),kn=t<.4?1:Math.max(.2,1-(t-.4)*2.2),air_=k(0,.14)
  const LEG={0:[.30,.12,.18,-.05],1:[.42,.30,.34,-.34],2:[.40,-.30,.40,-.30],3:[.34,.10,.22,-.18],4:[.10,.55,.34,-.42],5:[.42,.62,.14,-.18],6:[.36,-.25,.20,-.1],7:[.50,.34,.50,.34]}[V_]
  for(const [sd,u,f] of [['l',LEG[0],LEG[1]],['r',LEG[2],LEG[3]]]){const h=wp('thigh_'+sd),q=h.clone().addScaledVector(up,-.80+u*kn*air_).addScaledVector(fwd,sw*(1-kn*.6)+f*kn*air_-.1);leg(sd,q,fwd.clone().addScaledVector(up,.2),w)}
  if(heldObj){heldObj.visible=t<.42}if(ballObj)ballObj.visible=false
 }
 // ── olta: savururken kamış omzun arkasına gider ve öne vurur; çekişmede gerilim arttıkça gövde geriye yaslanır, kamış bükülür; balık çıkınca kamış kalkar
 const oV=new V(),oX=new V(),oZ=new V(),oM=new T.Matrix4()
 function oltaPose(o,w,dt){
  const s=(performance.now()-o.t0)/1000,e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},k=(a,b)=>e((s-a)/(b-a)),c=o.st===1,g=o.st===4?Math.max(0,Math.min(1,o.g||0)):0,now=performance.now()*.001
  // kamışın yatayla açısı ve bükülmesi
  const A=c?.8+1.35*k(0,.26)-1.8*k(.28,.44)+.45*k(.55,.95):o.st===4?.72+.42*g+.03*Math.sin(now*13)*g:o.st===5?.8+.42*k(0,.4):o.st===3?.66:.76+.02*Math.sin(now*1.4)
  const Bk=c?.5*k(.22,.34)*(1-k(.40,.58))-.28*k(.42,.5)*(1-k(.5,.8)):o.st===4?.12+.72*g+.05*Math.sin(now*17)*g:o.st===5?.42-.12*k(.3,1)+.07*Math.sin(s*13)*Math.max(0,1-s/1.8):o.st===3?.3+.12*Math.sin(now*24):.05
  const q=1-Math.exp(-dt*(c?60:12));oltaA+=(A-oltaA)*q;oltaB+=(Bk-oltaB)*q
  const {up,fwd,right,at}=frame_(),lean=o.st===4?-.10-.22*g:c?-.12*k(0,.26)+.24*k(.28,.44)-.1*k(.6,.95):o.st===5?-.1:0
  if(lean){const d=up.clone().addScaledVector(fwd,lean);for(const [p,n,m] of [['spine_01','spine_02',.6],['spine_02','spine_03',.9],['spine_03','neck_01',1]])aim(B(p),B(n),d,w*m);scene.updateMatrixWorld(true)}
  const geri=Math.max(0,oltaA-1.25),D=oV.copy(fwd).multiplyScalar(Math.cos(oltaA)).addScaledVector(up,Math.sin(oltaA)).addScaledVector(right,c?-.05:o.st===5?.62*k(0,.5):.16).normalize(),N=fwd.clone().multiplyScalar(Math.sin(oltaA)).addScaledVector(up,-Math.cos(oltaA))
  const K=at(wp('spine_03'),-.17+.30*geri,.30-.20*geri-.05*g,.10+.05*geri)
  kavra('r',K,N,right.clone().multiplyScalar(-1),right.clone().multiplyScalar(.9).addScaledVector(up,-.5),w)
  const sar=o.st===4&&o.sar?now*13:0,L_=K.clone().addScaledVector(D,.25).addScaledVector(N,-.035)
  if(o.st===4)L_.addScaledVector(D,-.035*Math.sin(sar)).addScaledVector(N,-.03-.035*Math.cos(sar))
  kavra('l',L_,N,right,right.clone().multiplyScalar(-.9).addScaledVector(up,-.5),w)
  // kamış: +y yönü D, bükülme öne ve aşağı
  oZ.copy(N).multiplyScalar(-1).addScaledVector(D,N.dot(D)).normalize();oX.copy(D).cross(oZ).normalize();oM.makeBasis(oX,D,oZ);const m=oltaM,P_=m.parent;m.visible=w>.25;m.userData.bend(oltaB);m.quaternion.copy(P_.getWorldQuaternion(qc).invert()).multiply(qb.setFromRotationMatrix(oM));P_.updateMatrixWorld(true);m.position.copy(P_.worldToLocal(K.clone()));m.userData.kol.rotation.x=sar;m.updateMatrixWorld(true)
  if(heldObj)heldObj.visible=false
  const uc=o.uc||(o.uc=new V());m.userData.uc.getWorldPosition(uc);uc.on=m.visible?1:0
 }
 // ── etkinlik eşyası. Taş yandan savrulur, nal kolun sarkacıyla atılır: kol, göstergedeki güç kadar geri çekilir. Kutu iki kolda, kavanoz sol elde
 const elM={}
 // ev işlerinde eldeki eşya: 1 sarma kâğıdı, 8 sabun, 9 tava ve spatula. Yer, ellerin o karedeki yerinden çıkar
 const isM={},IS={1:['kagit'],8:['sabun'],10:['avucsu'],9:['tava','spatula']};let isK=0
 function isEsya(k,t){
  if(!IS[k])k=0;if(k!==isK){for(const n of IS[isK]||[])if(isM[n])isM[n].visible=false;isK=k}if(!k)return
  for(const n of IS[k])if(!isM[n])root.parent.add(isM[n]=eldeEsya(n));const {up,fwd,right,at}=frame_(),R=wp('middle_01_r'),L=wp('middle_01_l'),P_=root.parent,koy=(m,p,x,y)=>{m.visible=true;const z=x.clone().cross(y);oM.makeBasis(x,y,z);m.quaternion.copy(P_.getWorldQuaternion(qc).invert()).multiply(qb.setFromRotationMatrix(oM));m.position.copy(P_.worldToLocal(p))}
  P_.updateMatrixWorld(true);const x=right.clone().multiplyScalar(-1).normalize()
  if(k===1)koy(isM.kagit,at(R.add(L).multiplyScalar(.5),.028,.03,0),x,up.clone())
  else if(k===10){koy(isM.avucsu,at(R.add(L).multiplyScalar(.5),.004,0,0),x,up.clone());isM.avucsu.scale.setScalar(Math.max(.01,Math.min(1,workT/.35)*(1-Math.min(1,Math.max(0,(workT-.72)/.4)))))}
  else if(k===8)koy(isM.sabun,at(R,.01,.035,-.01),x,up.clone())
  else{const T_=at(L,-.055,.0,.235);koy(isM.tava,T_.clone(),right.clone(),up.clone());const y=up.clone().addScaledVector(right,.55).addScaledVector(fwd,-.35).normalize(),xx=fwd.clone().cross(y).normalize();koy(isM.spatula,at(R,0,.02,0),xx,y)}
 }
 function elPose(o,w,dt,yuru){
  const m=elM[elK],now=performance.now()*.001;if(o.n!==elN){elN=o.n;elT=0}elT+=dt;elP+=((o.w||0)-elP)*(1-Math.exp(-dt*18))
  const e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},{up,fwd,right,at}=frame_(),egil=(a,b)=>{const d=up.clone().addScaledVector(fwd,a).addScaledVector(right,b);for(const [p,n,k] of [['spine_01','spine_02',.6],['spine_02','spine_03',.9],['spine_03','neck_01',1]])aim(B(p),B(n),d,w*k);scene.updateMatrixWorld(true)}
  let K,D=fwd,gor=w>.3
  if(elK==='balta'){ // odun: balta omzun üstünden iner. w=1 ise kütüğe takılı kalır, çekiştirilir
   const kay=e(elT/.07),in_=e((elT-.06)/.085),kal=(o.w>.5)?1-e((elT-.62)/.2):1-e((elT-.24)/.22),vur=elT<1?in_*kal:0,kur=elT<1?kay*(1-in_):0,cek=o.w>.5&&vur>.9?Math.sin(now*34)*.05:0
   egil(-.10*kur+.34*vur+.04,0);const s=wp('spine_03'),A=1.95+.35*kur-(1.86+.35*kur)*vur+cek*.6,alt=at(s,-.16+.40*kur+.02*vur+cek*.4,.27-.05*kur+.17*vur,.02)
   const Dx=fwd.clone().multiplyScalar(Math.cos(A)).addScaledVector(up,Math.sin(A)),N=fwd.clone().multiplyScalar(Math.sin(A)).addScaledVector(up,-Math.cos(A)),as=up.clone().multiplyScalar(-1)
   kavra('l',alt,N,right,as.clone().addScaledVector(right,-.9),w);kavra('r',alt.clone().addScaledVector(Dx,.36-.2*vur),N,right.clone().multiplyScalar(-1),as.addScaledVector(right,.9),w)
   m.position.copy(alt);m.visible=gor;if(heldObj)heldObj.visible=false;const P_=m.parent;P_.updateMatrixWorld(true);oM.makeBasis(oX.copy(Dx).cross(N),Dx,N);m.quaternion.copy(P_.getWorldQuaternion(qc).invert()).multiply(qb.setFromRotationMatrix(oM));P_.worldToLocal(m.position);return}
  if(elK==='masa'){ // masada otururken: kollar masanın kıyısında, hamlede sağ el ortaya uzanıp döner
   const u=elT<1?e(elT/.26)*(1-e((elT-.46)/.4)):0,y=root.parent.getWorldPosition(new V()).y,s=wp('pelvis');egil(.16+.74*u,-.05*u)
   for(const [sd,q] of [['l',-1],['r',1]]){const z=q>0?u:0,h=at(s,0,.47+.42*z,q*(.17-.12*z));h.y=y+.835+.05*Math.sin(Math.PI*Math.min(1,z))+.006*Math.sin(now*1.3+q);ik(sd,h,up.clone().multiplyScalar(-.8).addScaledVector(right,q*.8),w);palm(sd,fwd.clone().addScaledVector(right,-q*.35).addScaledVector(up,-.08),up.clone().multiplyScalar(-1),w)}
   m.visible=false;if(heldObj)heldObj.visible=false;return}
  if(elK==='uku'){ // ukulele: sağ el telleri tarar, sol el perdelerde gezer, gövde ritimle sallanır
   const r=now*13.4,L=right.clone().multiplyScalar(-1),kl=Math.floor(now*2.1)%3;egil(.05,.05*Math.sin(now*6.7));aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.26).addScaledVector(L,.14),w*.8);scene.updateMatrixWorld(true)
   const y=L.clone().addScaledVector(up,.34).addScaledVector(fwd,.12).normalize(),z=fwd.clone().addScaledVector(up,.22);z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z),C=at(wp('spine_03'),-.17,.235,.07)
   ik('r',C.clone().addScaledVector(z,.075).addScaledVector(y,-.03).addScaledVector(x,.035*Math.sin(r)).addScaledVector(right,.055),right.clone().addScaledVector(up,-.35),w);palm('r',L.clone().addScaledVector(up,-.45-.3*Math.sin(r)),z.clone().multiplyScalar(-1),w);kapat('r',w,.35)
   kavra('l',C.clone().addScaledVector(y,.30-.035*kl),z.clone().addScaledVector(up,.35),up.clone().addScaledVector(right,.2),L.clone().addScaledVector(up,-1),w,.75)
   m.position.copy(C);m.visible=gor;if(heldObj)heldObj.visible=false;const P_=m.parent;P_.updateMatrixWorld(true);oM.makeBasis(x,y,z);m.quaternion.copy(P_.getWorldQuaternion(qc).invert()).multiply(qb.setFromRotationMatrix(oM));P_.worldToLocal(m.position);return}
  if(elK==='ahize'){ // ahize kulakta, baş hafif o yana eğik
   aim(B('neck_01'),B('Head'),up.clone().addScaledVector(right,.10).addScaledVector(fwd,.08+.02*Math.sin(now*1.7)),w*.7);scene.updateMatrixWorld(true)
   const y=up.clone().addScaledVector(fwd,-.55).normalize(),z=right.clone().multiplyScalar(-1);z.addScaledVector(y,-z.dot(y)).normalize();const x=y.clone().cross(z),C=at(wp('Head'),.035,.045,.125)
   kavra('r',C.clone().addScaledVector(z,-.02),y.clone().multiplyScalar(.35).addScaledVector(fwd,.95),z,right.clone().addScaledVector(up,-1.1),w,.7)
   m.position.copy(C);m.visible=gor;if(heldObj)heldObj.visible=false;const P_=m.parent;P_.updateMatrixWorld(true);oM.makeBasis(x,y,z);m.quaternion.copy(P_.getWorldQuaternion(qc).invert()).multiply(qb.setFromRotationMatrix(oM));P_.worldToLocal(m.position);return}
  if(elK==='ok'){ // dart: dirsek önde sabit, güç doldukça ön kol geri kırılır, bırakınca öne açılır
   const q=elT<.55?1:0,on=e(elT/.08),don=e((elT-.3)/.25),kur=q?1-on:.35+.65*elP,ile=q?on*(1-don):0,s=wp('upperarm_r')
   egil(.04+.05*ile,0);ik('r',at(s,.15+.05*kur-.07*ile,.32-.10*kur+.18*ile,.03),up.clone().multiplyScalar(-.75).addScaledVector(fwd,.65).addScaledVector(right,.2),w);kapat('r',w,q?.15:.7)
   const h=wp('hand_r');m.position.copy(h).addScaledVector(h.clone().sub(wp('lowerarm_r')).normalize(),.10).addScaledVector(fwd,.035);m.visible=gor&&!!o.h&&!q;if(heldObj)heldObj.visible=false
   const P_=m.parent;P_.updateMatrixWorld(true);oM.makeBasis(oX.copy(right).multiplyScalar(-1),up,fwd);m.quaternion.copy(P_.getWorldQuaternion(qc).invert()).multiply(qb.setFromRotationMatrix(oM));P_.worldToLocal(m.position);return}
  if(elK==='bow'){ // bowling: top arkaya sallanır, sol ayak öne kayar, bırakınca kol ileri ve yukarı devam eder
   const q=elT<.8?1:0,on=e(elT/.15),so=e((elT-.13)/.25),don=e((elT-.5)/.3),kur=q?1-on:elP,ile=q?on*(1-don):0,cok=Math.max(kur,ile)
   root.position.y-=.13*cok*w;root.updateMatrixWorld(true);egil(.16+.34*kur+.42*ile,.05*cok);const s=wp('spine_03'),c=wp('pelvis')
   ik('r',at(s,-.56+.22*kur+.30*so*ile,.06-.52*kur+.44*ile,.20),fwd.clone().multiplyScalar(-1).addScaledVector(right,.3),w)
   const h=wp('hand_r'),kol=h.clone().sub(wp('lowerarm_r'));palm('r',kol,kur>.5?fwd:fwd.clone().addScaledVector(up,.8*ile),w);kapat('r',w,q?.2:.45)
   ik('l',at(s,-.20,-.05+.16*cok,-.20-.34*cok),up.clone().multiplyScalar(-1).addScaledVector(fwd,-.6),w)
   leg('l',at(c,-.70,.12+.34*cok,-.09),fwd,w*cok);leg('r',at(c,-.68,-.12-.40*cok,.10-.26*ile),fwd.clone().addScaledVector(right,.2),w*cok);return}
  if(elK==='tas'||elK==='nal'){
   const nal=elK==='nal',q=elT<.7?1:0,on=e(elT/.11),so=e((elT-.11)/.24),don=e((elT-.4)/.3),kur=q?1-on:o.h?elP:.15,ile=q?on*(1-don):0
   egil(nal?.10+.10*kur+.16*ile:.16+.06*ile,nal?0:.10*kur-.10*ile)
   const s=wp('spine_03');K=nal?at(s,-.50+.16*kur+.42*ile+.16*so*ile,.10-.50*kur+.44*ile,.24-.05*ile):at(s,-.30+.04*kur+.10*ile,.20-.46*kur+.34*ile-.10*so*ile,.38+.10*kur-.10*ile-.34*so*ile)
   ik('r',K,nal?fwd.clone().multiplyScalar(-1).addScaledVector(right,.35):up.clone().multiplyScalar(-1).addScaledVector(fwd,-.5).addScaledVector(right,.3),w);kapat('r',w,o.h&&!q?.8:.25)
   const h=wp('hand_r'),d=h.clone().sub(wp('lowerarm_r')).normalize();m.position.copy(h).addScaledVector(d,.10);D=nal?d:fwd;gor=gor&&!!o.h&&!q;if(heldObj)heldObj.visible=false
  }else if(elK==='kutu'){
   egil(-.05,0);K=at(wp('spine_02'),.02+.008*Math.sin(now*9)*Math.min(1,yuru*.3),.36,0)
   for(const [s,k] of [['l',-1],['r',1]]){ik(s,at(K,-.10,-.07,k*.215),up.clone().multiplyScalar(-1).addScaledVector(right,k*.6),w);palm(s,fwd.clone().addScaledVector(up,-.25),right.clone().multiplyScalar(-k).addScaledVector(up,.35),w)}
   m.position.copy(K);if(heldObj)heldObj.visible=false
  }else{K=at(wp('spine_03'),-.10+.006*Math.sin(now*3),.32,-.17);kavra('l',K.clone().addScaledVector(right,-.028),fwd.clone().addScaledVector(right,.35),right,up.clone().multiplyScalar(-1).addScaledVector(right,-.5),w,.62);m.position.copy(K)}
  m.visible=gor;m.userData.set(o.w||0,now);const P_=m.parent;P_.updateMatrixWorld(true)
  if(elK==='nal'){oX.copy(right);oZ.copy(D).multiplyScalar(-1);oV.copy(oX).cross(oZ).multiplyScalar(-1);oM.makeBasis(oX,oZ,oX.clone().cross(oZ))}else oM.makeBasis(oX.copy(right).multiplyScalar(-1),up,fwd)
  m.quaternion.copy(P_.getWorldQuaternion(qc).invert()).multiply(qb.setFromRotationMatrix(oM));P_.worldToLocal(m.position)
 }
 // ── futbol. t 0–1. pas, sut, vole, mudahale, kayma, kafa, cagri, tac (topu başının üstünde tutar), tacat, dur
 const foW=(t,a,b)=>Math.max(0,Math.min(1,t/a,(1-t)/b))
 function footPose(f,t){
  const {up,fwd,right,at}=frame_(),e=x=>x*x*(3-2*x),k=(a,b)=>e(Math.max(0,Math.min(1,(t-a)/(b-a)))),pv=wp('pelvis'),L=right.clone().multiplyScalar(-1),sd=f.s==='l'?'l':'r',S=sd==='l'?-1:1,ot=sd==='l'?'r':'l',P_=[]
  const path=(Q)=>{let i=1;while(i<Q.length-1&&t>Q[i][0])i++;const a=Q[i-1],b=Q[i],u=e(Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))));return at(pv,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u,(a[3]+(b[3]-a[3])*u)*S)}
  const lean=(a,b,w)=>{const d=up.clone().addScaledVector(fwd,a).addScaledVector(right,b*S);for(const [p,c,q] of [['spine_01','spine_02',.6],['spine_02','spine_03',.9],['spine_03','neck_01',1]])aim(B(p),B(c),d,w*q);scene.updateMatrixWorld(true)}
  const arm=(q,a,b,c,w)=>ik(q,at(wp('upperarm_'+q),a,b,(q==='l'?-1:1)*c),up.clone().multiplyScalar(-.6).addScaledVector(q==='l'?L:right,.8),w)
  if(f.k==='pas'||f.k==='sut'||f.k==='vole'){
   const H=f.k==='sut',V_=f.k==='vole',w=foW(t,.10,.28),pw=f.p??.6
   leg(sd,path(V_?[[0,-.6,-.1,.12],[.24,-.18,-.38,.48],[.42,-.12,.52,.42],[.62,.02,.62,-.05],[1,-.8,.1,.1]]:H?[[0,-.82,-.1,.1],[.26,-.42,-.58,.16],[.42,-.84,.36,.06],[.62,-.42+.36*pw,.86,-.08],[1,-.85,.12,.1]]:[[0,-.84,-.05,.1],[.26,-.72,-.32,.18],[.44,-.86,.34,.06],[.66,-.70,.54,-.02],[1,-.86,.08,.1]]),fwd.clone().addScaledVector(right,S*(V_?.9:.15)),w)
   // iç ayakla pas: ayak ucu dışa döner
   {const ft=B('foot_'+sd);if(!H&&!V_){qa.setFromAxisAngle(up,-S*1.1*w).multiply(ft.getWorldQuaternion(qb));ft.quaternion.copy(ft.parent.getWorldQuaternion(qc).invert().multiply(qa));ft.updateMatrixWorld(true)}}
   lean(H?-.16*k(0,.26)+.42*k(.3,.6):V_?-.22:.12,V_?-.55:-.12,w*.8);const c=k(.22,.5);arm(ot,-.05-.1*c,.42*c-.28*(1-c),.34+.16*(1-c),w);arm(sd,-.12,-.42*c+.3*(1-c),.36,w)}
  else if(f.k==='mudahale'){const w=foW(t,.16,.34);leg(sd,path([[0,-.8,.05,.1],[.34,-.80,.72,.05],[.62,-.80,.74,-.12],[1,-.84,.1,.1]]),fwd.clone().addScaledVector(right,S*.3),w);lean(.30,-.18,w*.8);arm(ot,-.18,.22,.46,w);arm(sd,-.16,-.30,.42,w)
   root.position.y-=.10*w}
  else if(f.k==='kayma'){const w=foW(t,.14,.26),a=1.08*w,c=v1.set(0,.98+offY,-.02).clone(),p=root.position.clone().sub(c);qa.setFromAxisAngle(X,a);root.quaternion.premultiply(qa);root.position.copy(p.applyQuaternion(qa)).add(c);root.position.y-=.74*w;scene.updateMatrixWorld(true)
   const g=group_y(),p2=wp('pelvis');leg(sd,new V(p2.x,g+.12,p2.z).addScaledVector(fwd,.84).addScaledVector(right,S*.02),up,w);leg(ot,new V(p2.x,g+.13,p2.z).addScaledVector(fwd,.30).addScaledVector(right,-S*.30),up.clone().addScaledVector(right,-S*.6),w)
   ik(ot,new V(p2.x,g+.06,p2.z).addScaledVector(fwd,-.42).addScaledVector(right,-S*.34),up.clone().multiplyScalar(.2).addScaledVector(fwd,-1),w);const s_=wp('upperarm_'+sd);ik(sd,s_.clone().addScaledVector(up,.32).addScaledVector(right,S*.34).addScaledVector(fwd,-.05),up,w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.25),w)}
  else if(f.k==='kafa'){const w=foW(t,.14,.3),n=k(.30,.46)*(1-k(.6,.95));lean(-.42*(1-k(.24,.44))+.62*n,0,w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,-.45*(1-k(.24,.44))+1.0*n),w);arm('l',.02,-.05-.3*n,.42,w);arm('r',.02,-.05-.3*n,.42,w)}
  else if(f.k==='cagri'){const w=foW(t,.14,.2);ik('r',at(wp('upperarm_r'),.56,.10,.10+.10*Math.sin(t*22)),right.clone().addScaledVector(up,.2),w);openHand('r',w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.12),w*.4)}
  else if(f.k==='tac'||f.k==='tacat'){const hold_=f.k==='tac',w=hold_?t:foW(t,.02,.4),c=hold_?0:k(.05,.32),h=wp('Head'),bk=hold_?.10:.10*(1-c)
   lean(hold_?-.12:-.32*(1-c)+.4*c,0,w*.8);const b=at(wp('Head'),.36-.05*c-.18*k(.5,.9),-.12-bk+.62*c,0);for(const [q,s] of [['r',1],['l',-1]]){ik(q,b.clone().addScaledVector(right,s*.115),right.clone().multiplyScalar(s).addScaledVector(fwd,.5),w);palm(q,up.clone().addScaledVector(fwd,-.3+c),right.clone().multiplyScalar(-s),w)}openHand('r',w);openHand('l',w)}
  else if(f.k==='el'||f.k==='sicra'){ // kollar yukarı (savunma) · havada tek el uzanır
   const w=t,s=f.k==='sicra',j=.03*Math.sin(performance.now()*.011);lean(s?-.04:.10,0,w*.6);ik('r',at(wp('upperarm_r'),s?.62:.55+j,s?.16:.20,.10),right.clone().addScaledVector(up,.2),w);ik('l',at(wp('upperarm_l'),s?.30:.55-j,s?.20:.20,s?-.26:-.12),L.clone().addScaledVector(up,.1),w);openHand('r',w);openHand('l',w);palm('r',fwd,up,w*.8);palm('l',fwd,up,w*.8)
   if(!s)for(const q of ['l','r']){const h=wp('foot_'+q);leg(q,h.addScaledVector(right,(q==='l'?-1:1)*.07*w),fwd.clone().addScaledVector(right,(q==='l'?-1:1)*.2),w*.8)}else aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,-.25),w*.6)}
  else if(f.k==='al'||f.k==='sev'){ // bir şeye uzanma: p hedefin ayaktan yüksekliği. Alçaksa dizler kırılır, bel eğilir, ayaklar yerinde kalır
   const sev=f.k==='sev',w=sev?foW(t,.14,.15):foW(t,.30,.48),ok=sev?Math.sin(t*22):0,h=f.p??1,c=1-Math.min(1,h/.95),par=root.parent
   if(c>.02){const F=['l','r'].map(q=>wp('foot_'+q)),p=wp('pelvis'),d=up.clone().multiplyScalar(-.48*c*w).addScaledVector(fwd,-.12*c*w);root.position.add(par.worldToLocal(p.clone().add(d)).sub(par.worldToLocal(p)));root.updateMatrixWorld(true);['l','r'].forEach((q,i)=>leg(q,F[i],fwd.clone().addScaledVector(right,i?.25:-.25),1))}
   lean(.10+1.45*c,0,w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.9*c),w*.8);scene.updateMatrixWorld(true)
   ik(sd,par.getWorldPosition(new V()).addScaledVector(fwd,sev?.65+.09*ok:.52-.06*c).addScaledVector(up,h+(sev?.03-.02*ok:.05)).addScaledVector(right,S*.09),right.clone().multiplyScalar(S).addScaledVector(up,-.5),w)
   palm(sd,fwd.clone().addScaledVector(up,sev?-.15:.35-1.1*c),up.clone().multiplyScalar(sev?-1.4:-c).addScaledVector(fwd,.6*(1-c)).addScaledVector(right,-S*.3),w);kapat(sd,w,sev?.14+.1*ok:t<.42?.08:.08+.8*Math.min(1,(t-.42)/.12))}
  else if(f.k==='firlat'){ // eşya atma: kol başın arkasından öne savrulur, el açılır, gövde döner
   const w=foW(t,.05,.42),c=k(.04,.30),s=k(.24,.52);lean(-.20*(1-c)+.40*c,.10*(1-c)-.14*c,w*.85)
   ik('r',at(wp('upperarm_r'),.40+.14*Math.sin(Math.PI*c)-.62*s,-.20+.66*c-.12*s,.16-.10*c-.24*s),right.clone().addScaledVector(up,.25-.5*s),w)
   palm('r',up.clone().multiplyScalar(1-1.5*c).addScaledVector(fwd,-.3+1.2*c),fwd.clone().addScaledVector(up,-1.2*c),w);kapat('r',w,.55*(1-c)+.08)
   ik('l',at(wp('upperarm_l'),.06-.30*c,.42-.52*c,-.14-.16*c),L.clone().addScaledVector(up,-.5),w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.08),w*.7)}
  else if(f.k==='savur'){const w=foW(t,.10,.4),c=k(.05,.45);lean(-.1+.34*c,-.1*c,w*.8);ik('r',at(wp('upperarm_r'),.62-.55*c,.05+.50*c,.12-.22*c),right.clone().addScaledVector(up,.2),w);openHand('r',w);arm('l',.1,.2,.4,w)}
  else if(f.k==='uzan'){const w=foW(t,.16,.42),c=k(.02,.4);lean(.42,0,w*.85);ik('r',at(wp('upperarm_r'),-.36,.30+.28*c,-.02-.14*c),right.clone().addScaledVector(up,-.3),w);openHand('r',w);arm('l',-.1,-.12,.42,w)}
  else if(f.k==='pasat'){const w=foW(t,.08,.4),c=k(.02,.30);lean(-.06+.26*c,0,w*.7);for(const [q,s] of [['r',1],['l',-1]]){ik(q,at(wp('spine_03'),.02,.24+.36*c,s*(.10+.06*c)),right.clone().multiplyScalar(s).addScaledVector(up,-.4),w);palm(q,fwd.clone().addScaledVector(up,.2*(1-c)),up,w)}openHand('r',w);openHand('l',w)}
  else if(f.k==='dur'){const w=foW(t,.2,.4);leg(sd,at(pv,-.66,.34,S*.05),fwd,w);lean(-.06,0,w*.5)}
 }
 // ── kusma: öne eğilir, eller dizde, iki kez kasılır
 function pukePose(t){
  const {up,fwd,right,at}=frame_(),w=Math.min(1,t/.35,(2.5-t)/.45),h=Math.max(0,Math.sin((t-.45)*9))*(t>.45&&t<1.9?1:0),b=1.6+.35*h
  for(const [p,c,k] of [['spine_01','spine_02',.55],['spine_02','spine_03',.85],['spine_03','neck_01',1],['neck_01','Head',.8+.35*h]])aim(B(p),B(c),up.clone().addScaledVector(fwd,b*k),w)
  scene.updateMatrixWorld(true);for(const [sd,s] of [['l',-1],['r',1]]){const kn=wp('calf_'+sd);ik(sd,at(kn,.10,.06,s*.02),right.clone().multiplyScalar(s).addScaledVector(up,.3),w)}
 }
 // ── geri takla: dizler göğse, eller kaval kemiğine; açılırken gövde uzar
 let diveW=0,diveL=null,diveF=0,diveT=0
 function divePose(d,w){
  const {up,fwd,right,at}=frame_(),pv=wp('pelvis'),V3=(u,f,r)=>up.clone().multiplyScalar(u).addScaledVector(fwd,f).addScaledVector(right,r)
  const spine=(u,f,w)=>{const s=V3(u,f,0);aim(B('spine_01'),B('spine_02'),s,w);aim(B('spine_02'),B('spine_03'),s,w);aim(B('spine_03'),B('neck_01'),s,w);aim(B('neck_01'),B('Head'),V3(1,f*.6,0),w*.8);scene.updateMatrixWorld(true)}
  const L=(a,b,c,p,w)=>{for(const [sd,s] of [['l',-1],['r',1]])leg(sd,at(pv,a,b,s*c),p,w)},A2=(o,a,b,c,p,w)=>{for(const [sd,s] of [['l',-1],['r',1]])ik(sd,at(o,a,b,s*c),p(s),w)}
  const out=s=>V3(-.2,-.3,s),tk=d.k||0,ps=d.p||0
  if(d.st===1){spine(1,.05,w*.8);L(-.86,.02,.08,fwd,w);A2(wp('spine_03'),-.36,.10,.42,out,w*.8);return}
  if(d.st===3){A2(wp('spine_03'),.04,.3,.5,s=>V3(-.6,0,s*.6),w*.8);L(-.72,.12,.16,fwd,w*.8);return}
  // düz gövde: kollar yukarıda
  const base=w*(1-tk);if(base>.02){
   if(ps===1){spine(1,0,base);A2(wp('spine_03'),.42,0,.52,out,base);L(-.66,0,.5,fwd,base)}
   else if(ps===2){spine(1,-.22,base);A2(wp('spine_03'),.10,-.14,.68,out,base);L(-.82,-.24,.05,fwd,base)}
   else if(ps===3){spine(.35,1,base);L(-.10,.84,.06,V3(1,.2,0),base);A2(pv,-.02,.72,.11,out,base)}
   else if(ps===4){spine(1,.05,base);const c=wp('spine_03');ik('r',at(c,.62,.12,.12),out(1),base);ik('l',at(c,-.36,.06,-.24),V3(0,-.3,-1),base);leg('l',at(pv,-.86,-.05,-.07),fwd,base);leg('r',at(pv,-.42,.22,.10),V3(.3,1,0),base)}
   else if(ps===5){spine(1,.04,base);leg('l',at(pv,-.16,.34,.16),V3(.1,.3,-1),base);leg('r',at(pv,-.20,.40,-.16),V3(.1,.3,1),base);A2(wp('pelvis'),.04,.36,.30,s=>V3(-.5,-.2,s),base)}
   else{const o=d.o||0;spine(1,-.03,base);A2(wp('Head'),.2+.18*o,.02,.34-.26*o,out,base);L(-.88,-.02,.06,fwd,base)}
  }
  if(tk>.02){const k=w*tk;spine(1,.75,k);const q=wp('pelvis');for(const [sd,s] of [['l',-1],['r',1]]){leg(sd,at(q,-.16,.30,s*.10),V3(1.1,1,0),k);ik(sd,at(q,.05,.43,s*.15),V3(-.2,0,s),k)}}
 }
 function flipPose(k){
  const {up,fwd,right,at}=frame_(),w=Math.min(1,k/.16,(1-k)/.22),pv=wp('pelvis'),sp=up.clone().addScaledVector(fwd,k<.12?-.5:.55*w)
  aim(B('spine_01'),B('spine_02'),sp,w);aim(B('spine_02'),B('spine_03'),sp,w);aim(B('spine_03'),B('neck_01'),sp,w);scene.updateMatrixWorld(true)
  for(const [sd,s] of [['l',-1],['r',1]]){leg(sd,at(pv,-.18,.30,s*.10),fwd.clone().addScaledVector(up,1.1),w);ik(sd,at(pv,.06,.44,s*.14),right.clone().multiplyScalar(s).addScaledVector(up,-.2),w)}
 }
 let workT=0
 // yatak: baş yastıkta, bir el karında, öteki başın yanında, bir diz hafif kırık
 function yatPose(w,t){
  const {up,fwd,right,at}=frame_(),n=Math.sin(t*1.55),d=fwd.clone().multiplyScalar(-1).addScaledVector(up,.05)
  for(const [p,c] of [['spine_01','spine_02'],['spine_02','spine_03'],['spine_03','neck_01']])aim(B(p),B(c),d,w)
  aim(B('neck_01'),B('Head'),d.clone().addScaledVector(up,.38),w);scene.updateMatrixWorld(true)
  const o=wp('pelvis');for(const [sd,s,f,k] of [['r',1,.68,.5],['l',-1,.84,.1]]){leg(sd,at(o,-.02,f,s*.10),up.clone().addScaledVector(right,s*k),w);aim(B('foot_'+sd),B('ball_'+sd),up.clone().addScaledVector(fwd,.7).addScaledVector(right,s*.35),w)}
  ik('r',at(wp('spine_02'),.135+.008*n,-.02,.06),right.clone(),w);palm('r',right.clone().multiplyScalar(-1).addScaledVector(fwd,.35),up.clone().multiplyScalar(-1),w);kapat('r',w,.15)
  ik('l',at(wp('Head'),-.03,.02,-.26),right.clone().multiplyScalar(-1).addScaledVector(fwd,.5),w);palm('l',fwd.clone().multiplyScalar(-1).addScaledVector(right,.25),up,w);kapat('l',w,.35)
 }
 // havuz kenarından çıkış: eller taşa basar, gövde yükselir, bir ayak kenara, sonra ayağa. u 0-1 (game.js climbT)
 const TIR={a:[-.32,.2,-.28,.5,-.20,.66,.02,.82,.28,1,.55],y:[-.62,.2,-.56,.5,.10,.66,.42,.82,.74,1,.94],e:[.1,.2,.2,.5,.45,.66,.95,.82,.6,1,0],ra:[-.35,.5,-.32,.67,.44,1,.56],ry:[-1.4,.4,-1.1,.55,-.5,.61,.2,.67,.11,1,.11],la:[-.28,.5,-.36,.7,-.25,.88,.5,1,.55],ly:[-1.45,.5,-.74,.68,-.25,.78,.24,.88,.11,1,.11]}
 const tir=(L,u)=>{let u0=0,v=L[0];for(let i=1;i<L.length;i+=2){if(u<=L[i]){const k=(u-u0)/(L[i]-u0);return v+(L[i+1]-v)*k*k*(3-2*k)}u0=L[i];v=L[i+1]}return v}
 function tirmanPose(u){
  const {up,fwd,right}=frame_(),w=Math.min(1,u/.14,(1-u)/.1),ss=(a,b)=>{const k=Math.max(0,Math.min(1,(u-a)/(b-a)));return k*k*(3-2*k)}
  // taşın kenarı: ayak noktasından ileri -s, yukarı .34·(1-..)
  const o=root.parent.getWorldPosition(new V()).addScaledVector(fwd,.28-.83*ss(.5,.94)),E=(f,y,r)=>o.clone().addScaledVector(fwd,f).addScaledVector(up,y+.34*(1-ss(.15,.55))).addScaledVector(right,r)
  const p=wp('pelvis'),d=E(tir(TIR.a,u),tir(TIR.y,u),0).sub(p).multiplyScalar(w),par=root.parent;root.position.add(par.worldToLocal(p.clone().add(d)).sub(par.worldToLocal(p.clone())));root.updateMatrixWorld(true)
  const eg=up.clone().addScaledVector(fwd,tir(TIR.e,u));for(const [a,b] of [['spine_01','spine_02'],['spine_02','spine_03'],['spine_03','neck_01']])aim(B(a),B(b),eg,w)
  aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.25),w);scene.updateMatrixWorld(true)
  for(const [sd,s,a,y] of [['r',1,TIR.ra,TIR.ry],['l',-1,TIR.la,TIR.ly]]){const f=tir(y,u);leg(sd,E(tir(a,u),f,s*.13),fwd.clone().addScaledVector(up,.4).addScaledVector(right,s*.25),w);const b=B('ball_'+sd);if(b)aim(B('foot_'+sd),b,fwd.clone().addScaledVector(up,f<.1?-1.2:-.32),w)}
  const el=Math.min(1,u/.14)*(1-ss(.66,.84));if(el>.01)for(const [sd,s] of [['r',1],['l',-1]]){ik(sd,E(.12,.045,s*.27),right.clone().multiplyScalar(s).addScaledVector(fwd,-.7),el);palm(sd,fwd.clone().addScaledVector(right,-s*.25),up.clone().multiplyScalar(-1),el);kapat(sd,el,.06)}
 }
 // şezlong: sırt arkalığa yaslı, bir bacak uzun, öteki dizden kırık, bir el başın arkasında
 function uzanPose(w,t){
  const {up,fwd,right,at}=frame_(),n=.02*Math.sin(t*1.3),d=up.clone().multiplyScalar(.62).addScaledVector(fwd,-.78)
  for(const [p,c] of [['spine_01','spine_02'],['spine_02','spine_03'],['spine_03','neck_01']])aim(B(p),B(c),d,w)
  aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,-.12+n),w);scene.updateMatrixWorld(true)
  const o=wp('pelvis');for(const [sd,s,f,y] of [['r',1,.84,-.02],['l',-1,.50,-.03]]){leg(sd,at(o,y,f,s*.10),up.clone().addScaledVector(right,s*.15),w);const b=B('ball_'+sd);if(b)aim(B('foot_'+sd),b,sd==='r'?up.clone().addScaledVector(fwd,.45):fwd.clone().addScaledVector(up,-.25),w)}
  ik('r',at(wp('Head'),.02,-.10,.10),right.clone().addScaledVector(up,.35),w);ik('l',at(wp('spine_02'),.13+n*.4,.12,-.02),right.clone().multiplyScalar(-1),w);palm('l',right.clone().addScaledVector(fwd,.2),up.clone().multiplyScalar(-1).addScaledVector(fwd,-.6),w);kapat('l',w,.12)
 }
 function workPose(id,w,t){
  const {up,fwd,right,at}=frame_(),c=wp('spine_03'),down=up.clone().multiplyScalar(-1)
  const pr=down.clone().addScaledVector(right,.7).addScaledVector(fwd,-.3),pl=down.clone().addScaledVector(right,-.7).addScaledVector(fwd,-.3)
  const s1=Math.sin(t*9),s2=Math.cos(t*9)
  if(id===1){ik('r',at(c,-.14+.012*s1,.34,.055),pr,w);ik('l',at(c,-.14-.012*s1,.34,-.055),pl,w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.35),w*.6)}
  else if(id===8){ik('r',at(wp('Head'),.13+.03*s1,.05+.04*s2,.1),pr.clone().addScaledVector(right,.8),w);ik('l',at(c,-.02+.09*s2,.2,.04),pl,w)}
  else if(id===9){ik('r',at(c,-.10,.38+.03*s1,.17+.03*s2),pr,w);ik('l',at(c,-.24,.34+.015*Math.sin(t*4.5),-.20),pl,w);palm('l',fwd.clone().addScaledVector(right,.25),up.clone().multiplyScalar(-1).addScaledVector(right,.35),w);kapat('l',w);kapat('r',w,.8);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.3),w*.6)}
  else if(id===10){ // musluk: avuçlar suyun altında dolar, ağza kalkar
   const e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},k=e((workT-.32)/.33)*(1-e((workT-1.15)/.35)),eg=.34-.14*k
   aim(B('spine_01'),B('spine_02'),up.clone().addScaledVector(fwd,eg),w);aim(B('spine_03'),B('neck_01'),up.clone().addScaledVector(fwd,eg+.18),w);scene.updateMatrixWorld(true)
   const a=at(wp('spine_03'),-.23,.40,0).lerp(at(wp('Head'),-.115,.15,0),k),f=fwd.clone().multiplyScalar(1-1.15*k).addScaledVector(up,.10+.55*k)
   for(const [sd,s] of [['r',1],['l',-1]]){ik(sd,a.clone().addScaledVector(right,s*(.036+.05*k)),down.clone().addScaledVector(right,s*.9),w);palm(sd,f.clone().addScaledVector(right,-s*(.25+.6*k)),up.clone().addScaledVector(right,-s*.55).addScaledVector(fwd,-.5*k),w);kapat(sd,w,.32)}
   aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.45-.25*k),w*.8)}
  else if(id===40){const r=heldKind==='bowling'?.1:.115;ik('r',at(c,-.2,.3,r+.035),pr,w);ik('l',at(c,-.2,.3,-r-.035),pl,w);aim(B('hand_r'),B('middle_01_r'),fwd.clone().addScaledVector(up,.25).addScaledVector(right,-.1),w);aim(B('hand_l'),B('middle_01_l'),fwd.clone().addScaledVector(up,.25).addScaledVector(right,.1),w)}
  else if(id===21){ik('r',at(wp('upperarm_r'),.42,.12,.16+.09*Math.sin(t*8)),pr.clone().addScaledVector(right,.6),w);palm('r',up.clone().addScaledVector(right,.55*Math.sin(t*8)),fwd,w);kapat('r',w,.06)}
  else if(id===23){const o=.045+.055*Math.abs(Math.sin(t*11));ik('r',at(c,.02,.33,o),pr,w);ik('l',at(c,.02,.33,-o),pl,w);for(const [sd,s] of [['r',1],['l',-1]]){palm(sd,fwd.clone().addScaledVector(up,.75+s*.12),right.clone().multiplyScalar(-s),w);kapat(sd,w,.05)}}
  else if(id===27){ik('r',at(wp('Head'),.085,.10,.185),pr.clone().addScaledVector(right,1.6),w);palm('r',right.clone().multiplyScalar(-1).addScaledVector(up,.42).addScaledVector(fwd,-.12),down.clone().addScaledVector(fwd,.35),w);kapat('r',w,.03)}
  else if(id===28){const o=.5+.08*Math.sin(t*10);ik('r',at(wp('upperarm_r'),o,.06,.14),right,w);ik('l',at(wp('upperarm_l'),1-o,.06,-.14),right.clone().multiplyScalar(-1),w)}
 }
 // at sırtı: bacaklar iki yanda, eller dizginde, dörtnalda öne eğil
 function horsePose(w,v,ph,vg){
  const {up,at,right,fwd}=frame_(),run=Math.min(1,Math.max(0,(v-3)/6)),b=Math.sin(ph*2.1)*run,o=wp('pelvis')
  aim(B('spine_01'),B('spine_02'),up.clone().addScaledVector(fwd,.06+.38*run+.06*b),w);aim(B('spine_03'),B('neck_01'),up.clone().addScaledVector(fwd,.05+.2*run),w*.7)
  for(const [sd,s] of [['r',1],['l',-1]]){const f=o.clone().addScaledVector(right,s*.335).addScaledVector(up,-.62+.03*b).addScaledVector(fwd,.16-.16*run);if(vg)root.parent.getWorldPosition(f).addScaledVector(up,.45).addScaledVector(fwd,.5).addScaledVector(right,s*.16);leg(sd,f,vg?up.clone().addScaledVector(right,s*.3):fwd.clone().addScaledVector(right,s*.75),w)
   if(vg){kavra(sd,root.parent.getWorldPosition(new V()).addScaledVector(right,s*.625).addScaledVector(up,.925).addScaledVector(fwd,.1),fwd.clone().addScaledVector(right,s*.55),up.clone().multiplyScalar(-1),right.clone().multiplyScalar(s).addScaledVector(up,.2),w);continue}
   kavra(sd,o.clone().addScaledVector(fwd,.5+.12*run+.03*b).addScaledVector(up,.24+.05*b).addScaledVector(right,s*.085),fwd.clone().addScaledVector(up,.1),right.clone().multiplyScalar(-s).addScaledVector(up,-.45),up.clone().multiplyScalar(-1).addScaledVector(right,s*.5),w)}
 }
 // dolmuş: şoförün elleri direksiyonda, kapıda asılanınki sarı direkte, itenin avuçları arka tamponda
 function dolmusPose(w,b){
  const {up,right,fwd}=frame_(),o=root.parent.getWorldPosition(new V()),L=(x,y,f)=>o.clone().addScaledVector(right,x).addScaledVector(up,y).addScaledVector(fwd,f)
  // araba tabanı koltuğa yakın: ayaklar tabana basar, tavanda bacaklar öne uzanır
  if(b.s<8)for(const [sd,s] of [['r',1],['l',-1]])leg(sd,L(s*.12,.315,b.s?.36:.44),fwd.clone().addScaledVector(up,.8).addScaledVector(right,s*.15),w);else if(b.s<11&&b.s>8)for(const [sd,s] of [['r',1],['l',-1]])leg(sd,L(s*.15,.60,.62),up.clone().addScaledVector(right,s*.3),w)
  if(b.s===0){const e=.95,ey=up.clone().multiplyScalar(Math.sin(e)).addScaledVector(fwd,Math.cos(e)*1),dn=(b.d||0)*2.4;aim(B('spine_01'),B('spine_02'),up.clone().addScaledVector(fwd,.12),w);scene.updateMatrixWorld(true)
   for(const [sd,s] of [['r',1],['l',-1]]){const a=.75-s*dn,K=L(0,.71,.50).addScaledVector(right,s*.2*Math.cos(a)).addScaledVector(ey,.2*Math.sin(a));kavra(sd,K,fwd.clone().addScaledVector(up,.55),right.clone().multiplyScalar(-s*.35).addScaledVector(fwd,.35).addScaledVector(up,-.6),right.clone().multiplyScalar(s).addScaledVector(up,-.9),w)}}
  else if(b.s===8){aim(B('spine_01'),B('spine_02'),up.clone().addScaledVector(fwd,-.12),w);kavra('l',L(-.40,1.08,.24),fwd,right.clone().addScaledVector(fwd,.1),right.clone().multiplyScalar(-1).addScaledVector(up,-.5),w)
   ik('r',wp('spine_03').addScaledVector(right,.55).addScaledVector(up,.28).addScaledVector(fwd,-.1),right.clone().addScaledVector(up,-.3),w*.9)}
  else if(b.s===12){for(const [p,c] of [['spine_01','spine_02'],['spine_02','spine_03'],['spine_03','neck_01']])aim(B(p),B(c),up.clone().addScaledVector(fwd,.55),w);scene.updateMatrixWorld(true);for(const [sd,s] of [['r',1],['l',-1]]){ik(sd,L(s*.24,1.02,.40),right.clone().multiplyScalar(s).addScaledVector(up,-.5),w);palm(sd,up.clone().addScaledVector(fwd,.25),fwd,w)}}
 }
 // BMX: eller gidonda, ayaklar pedalda; superman'de gövde arkaya uzar, no hander'da eller açılır
 function bmxPose(w,b){
  const {up,right,fwd}=frame_(),o=root.parent.getWorldPosition(new V()),L=(x,y,f)=>o.clone().addScaledVector(right,x).addScaledVector(up,y).addScaledVector(fwd,f),n=1-b.sp
  const e=(.42+bmxE+.5*b.ay+.35*b.ck)*n+2.6*b.sp-.35*b.eh
  aim(B('spine_01'),B('spine_02'),up.clone().addScaledVector(fwd,e),w);aim(B('spine_02'),B('spine_03'),up.clone().addScaledVector(fwd,e*1.05),w);aim(B('spine_03'),B('neck_01'),up.clone().addScaledVector(fwd,e*.9),w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.12+.5*b.sp),w)
  scene.updateMatrixWorld(true)
  // kollar gidona yetişmiyorsa gövde öne eğilir: açık her karede ölçülür, birkaç karede kapanır
  const g=b.br?0:b.gd||0,pv=wp('pelvis'),cg=Math.cos(g),sg=Math.sin(g);let ac=-9
  for(const [sd,s] of [['r',1],['l',-1]]){
   // tutamağın ortası: gidonla birlikte çatalın çevresinde döner
   const x=s*.298,z=.03,kx=x*cg+z*sg,kz=-x*sg+z*cg,K=L(kx,.952,.385-kz),sh=wp('upperarm_'+sd),k=Math.max(b.eh,b.br?.45:0)
   const kol=sh.distanceTo(wp('lowerarm_'+sd))+wp('lowerarm_'+sd).distanceTo(wp('hand_'+sd));ac=Math.max(ac,(sh.distanceTo(K)-.07)/kol-.93)
   const fy=K.clone().sub(sh).normalize().multiplyScalar(.6).addScaledVector(fwd,.7),pole=right.clone().multiplyScalar(s).addScaledVector(up,-.1).addScaledVector(fwd,-.25)
   if(k>.01)ik(sd,K.lerp(wp('spine_03').addScaledVector(right,s*.62).addScaledVector(up,.16),k),pole,w);else kavra(sd,K,fy,up.clone().multiplyScalar(-1),pole,w)
   const a=(b.pd||0)+(s>0?0:Math.PI),f=L(s*.115,OLCU.gobekY-OLCU.krank*Math.cos(a)+.105,-.02+OLCU.krank*Math.sin(a)-.03)
   if(b.wh)f.lerp(L(s*.13,.62,-.02),.9)
   if(b.sp>.01)f.lerp(pv.clone().addScaledVector(fwd,-.82).addScaledVector(up,.06).addScaledVector(right,s*.1),b.sp)
   leg(sd,f,fwd.clone().addScaledVector(right,s*.4),w)}
  if(n>.9)bmxE=Math.max(0,Math.min(1.1,bmxE+Math.max(-.02,Math.min(.12,ac*1.1))))
 }
 // yelken kanat: gövde askıda yüzüstü, eller çubukta, bacaklar arkada; frende ayaklar öne sarkar
 function kanatPose(w,b,t){
  const f=b.f||0,a=1.42*(1-.72*f)*w,o=root.parent
  // önce gövde yatar: kök, karın hizasından öne döner
  qa.setFromAxisAngle(X,-a);const m=v1.set(0,1.05,0),p=root.position.clone().sub(m).applyQuaternion(qa);root.quaternion.premultiply(qa);root.position.copy(p).add(v2.set(0,yakin_(1.05,.66+.25*f,w),.12*w));scene.updateMatrixWorld(true)
  const L=(x,y,z)=>o.localToWorld(new V(x,y,z)),up=L(0,1,0).sub(L(0,0,0)).normalize(),right=L(1,0,0).sub(L(0,0,0)).normalize(),fwd=L(0,0,-1).sub(L(0,0,0)).normalize(),it=-(b.p||0)*.12
  aim(B('neck_01'),B('Head'),fwd.clone().addScaledVector(up,.95),w)
  for(const [sd,s] of [['r',1],['l',-1]]){kavra(sd,L(s*(.33-.02*f),KY+BAR.y+.56*f,BAR.z+it+.12*f),fwd,up.clone().multiplyScalar(-1),right.clone().multiplyScalar(s).addScaledVector(up,-.35),w)
   const pv=wp('pelvis'),g=pv.clone().addScaledVector(fwd,-.80*(1-f)+.12*f).addScaledVector(up,-.02-.76*f+.02*Math.sin(t*2.3+s)).addScaledVector(right,s*.075);leg(sd,g,up.clone().multiplyScalar(-1).addScaledVector(fwd,.4*f),w)}
 }
 const yakin_=(a,b,k)=>a+(b-a)*k
 function ridePose(w,sk,t){
  sk=sk||{crouch:.2,tuck:0,lean:0,grab:0,by:0,push:0,bal:0,arms:1,yaw:0}
  const {up,at,right,fwd}=frame_(),dn=up.clone().multiplyScalar(-1),q=root.parent.getWorldQuaternion(new T.Quaternion()),o=root.parent.getWorldPosition(new V()),bz=new V(0,0,1).applyQuaternion(q),bx=new V(1,0,0).applyQuaternion(q)
  const cy=Math.cos(sk.yaw||0),sy=Math.sin(sk.yaw||0),y=o.y+.195+sk.by+sk.tuck*.03
  // omuzlar ve baş gidiş yönüne döner
  for(const [n,a] of [['spine_02',-.22],['spine_03',-.26],['neck_01',-.3],['Head',-.34]]){const b=B(n);qa.setFromAxisAngle(YA,a*w).multiply(b.getWorldQuaternion(qb));b.quaternion.copy(b.parent.getWorldQuaternion(qc).invert().multiply(qa));b.updateMatrixWorld(true)}
  aim(B('spine_01'),B('spine_02'),up.clone().addScaledVector(fwd,.12+.38*sk.crouch+.25*sk.tuck),w*.6)
  for(const [sd,z] of [['r',-.2],['l',.24]]){
   const f=o.clone().addScaledVector(bz,z*cy).addScaledVector(bx,z*sy);f.y=y+(sk.pitch||0)*-z
   if(sd==='l'&&sk.push>0&&sk.push<1){const p=sk.push,s=Math.sin(p*Math.PI),g=o.clone().addScaledVector(bx,-.23).addScaledVector(bz,-.12+.62*p);g.y=o.y+.095+.2*Math.max(0,p-.62);f.lerp(g,Math.min(1,s*1.9))}
   leg(sd,f,fwd.clone().addScaledVector(bz,z*1.2),w)}
  const a=sk.arms,sw=Math.sin(t*3)*.03
  if(sk.grab){const g=o.clone().addScaledVector(bz,.02).addScaledVector(fwd,.13);g.y=o.y+.13+sk.by;ik('r',g,right.clone().addScaledVector(fwd,.4),w);ik('l',at(wp('upperarm_l'),.42,-.05,-.3),dn,w*.9)}
  else{ik('r',at(wp('upperarm_r'),-.42+.34*a-sk.bal*.3+sw,.12,.2+.26*a),dn,w*.85);ik('l',at(wp('upperarm_l'),-.42+.34*a+sk.bal*.3-sw,.1,-.2-.26*a),dn,w*.85)}
 }
 function upperPose(set,rel,dart,w){
  scene.updateMatrixWorld(true)
  const up=new V(0,1,0),fwd=new V(0,0,1).applyQuaternion(scene.getWorldQuaternion(qb)).setY(0).normalize()
  const right=B('upperarm_r').getWorldPosition(new V()).sub(B('upperarm_l').getWorldPosition(new V())).setY(0).normalize()
  const mix=(a,b,c)=>new V().addScaledVector(up,a).addScaledVector(fwd,b).addScaledVector(right,c)
  if(dart){
   aim(B('upperarm_r'),B('lowerarm_r'),mix(.15,.95,.15),w);aim(B('lowerarm_r'),B('hand_r'),mix(.85,.45,0),w)
   aim(B('upperarm_l'),B('lowerarm_l'),mix(-.9,.25,-.2),w*.6);return
  }
  const r=rel?1:0
  const k=set?Math.min(1,.55+set*.45):0
  // hazırlık: top başın üstünde, dirsek önde · bırakış: kollar yukarı-ileri uzanır, bilek aşağı kırılır
  const uaR=r?mix(.8,.62,.06):mix(.62+k*.25,.6,.22),faR=r?mix(.84,.54,-.03):mix(1,-.18,-.08),hR=r?mix(-.55,.8,0):mix(.4,-.7,0)
  const uaL=r?mix(.55,.72,-.22):mix(.55+k*.2,.55,-.4),faL=r?mix(.95,.3,.22):mix(.65,0,.75)
  aim(B('upperarm_r'),B('lowerarm_r'),uaR,w);aim(B('lowerarm_r'),B('hand_r'),faR,w);aim(B('hand_r'),B('middle_01_r'),hR,w*.8)
  aim(B('upperarm_l'),B('lowerarm_l'),uaL,w);aim(B('lowerarm_l'),B('hand_l'),faL,w)
  if(set){aim(B('spine_03'),B('neck_01'),mix(1,.08,0),w*.5)}
  if(r){ // bırakış: parmaklar açık, bilek önce yukarı sonra çembere doğru kırılır; yardımcı el topun yanından ayrılır
   const s=Math.min(1,Math.max(0,.75-rel)/.13),f=mix(1-1.05*s,.3+.7*s,0)
   aim(B('spine_03'),B('neck_01'),mix(1,.10*s,0),w*.6);aim(B('neck_01'),B('Head'),mix(1,-.02,0),w*.5)
   palm('r',f,mix(-.25-.75*s,1-.6*s,0),w);kapat('r',w,.10+.12*s);palm('l',mix(1,.25,-.10),right,w);kapat('l',w,.10)
  }
 }
 // ── silah duruşu: sağ el kabzada, namlu bakış yönünde; sol el kundakta, şarjörde ya da pompada
 const gB=new T.Matrix4(),gQ=new T.Quaternion(),gL=new T.Quaternion().setFromAxisAngle(new V(1,0,0),-Math.PI/2)
 const seg=(u,a,b)=>{const x=Math.max(0,Math.min(1,(u-a)/(b-a)));return x*x*(3-2*x)}
 function gunPose(dt,fight,speed,w){
  const G=GUNS[heldKind],q=G.geo,small=/[tr]/.test(G.cat),now=performance.now()/1000,since=now-gunShot,rl=fight.reload&&fight.reload.k===heldKind?(performance.now()-fight.reload.t0)/fight.reload.d:9,u=rl<1?rl:9
  gunRdy+=((G.omuz||fight.gunAim!=null||since<1.5||u<1||fight.eye?1:0)-gunRdy)*(1-Math.exp(-dt*(fight.gunAim!=null||since<.2?24:7)))
  const {up,fwd,right,at}=frame_(),R=gunRdy,p=Math.max(-1.1,Math.min(1.1,-(fight.gunP||0))),fp=fight.eye,rec=G.kick*Math.exp(-since*(small?13:10))*(since<2?1:0),run=Math.min(1,speed/6)
  const low=small?new V().addScaledVector(fwd,.62).addScaledVector(up,-.78).addScaledVector(right,-.12):new V().addScaledVector(fwd,.55).addScaledVector(up,-.42).addScaledVector(right,-.72)
  const pp=p+rec*(small?.16:.055)+(u<1?.22*Math.sin(Math.PI*u):0),D=low.normalize().lerp(new V().addScaledVector(fwd,Math.cos(pp)).addScaledVector(up,Math.sin(pp)),R).normalize()
  const sh=wp('upperarm_r'),a=small?at(sh,-.42+.03*Math.sin(now*9)*run,.22,-.10):at(sh,-.36+.025*Math.sin(now*9)*run,.17,-.05),b=small?at(sh,-.03+Math.sin(p)*.42,.44,-.17):at(sh,-.115+Math.sin(p)*.16,.245-.03*Math.sin(Math.abs(p)),-.075)
  if(G.omuz){b.addScaledVector(up,.085).addScaledVector(right,.075).addScaledVector(fwd,.03);const m=gunParts.uc??=gunParts.inner.getObjectByName('mermi')||0;if(m)m.visible=!(fight.gunEmpty&&u>1||u<.7)}
  {const y=gunParts.yay??=gunParts.inner.getObjectByName('yay')||0;if(y){const g=Math.max(0,(-.25-y.position.z)/.24);b.addScaledVector(fwd,.02-.22*g).addScaledVector(up,.03+.1*g).addScaledVector(right,.05*g)}}
  if(u<1)b.addScaledVector(up,-.09*Math.sin(Math.PI*u)).addScaledVector(fwd,-.05*Math.sin(Math.PI*u))
  gunAds+=((fight.gunAim!=null&&u>1?1:0)-gunAds)*(1-Math.exp(-dt*16))
  if(fp){const u2=D.clone().multiplyScalar(-up.dot(D)).add(up).normalize(),r2=D.clone().cross(u2),dn=(q.top||.07)-(q.g?q.g[0]:-.03)+(q.p?.06:.022),bob=Math.sin(now*9)*.008*run*(1-gunAds);a.set(fp.x,fp.y+bob,fp.z).addScaledVector(D,(small?.40:.29)-.08+.05*gunAds).addScaledVector(u2,-(.215+(dn-.215)*gunAds)-(u<1?.05*Math.sin(Math.PI*u):0)).addScaledVector(r2,.028+.125*(1-gunAds));b.copy(a)}
  ik('r',a.lerp(b,R).addScaledVector(D,-.032*Math.min(2.4,rec)),up.clone().multiplyScalar(-1).addScaledVector(right,small?.35:.8),w)
  // gövde ekseni: -z namlu, +y üst; doldururken hafif yana yatar
  const z=D.clone().negate(),x=up.clone().cross(z).normalize(),y=z.clone().cross(x),roll=u<1?-.42*Math.sin(Math.PI*Math.min(1,u*1.15)):0
  gB.makeBasis(x,y,z);gQ.setFromRotationMatrix(gB);if(roll)gQ.premultiply(qa.setFromAxisAngle(D,roll))
  {const h=B('hand_r');h.quaternion.slerp(h.parent.getWorldQuaternion(qc).invert().multiply(qb.copy(gQ).multiply(gL)),w);h.updateMatrixWorld(true)}
  // hareketli parçalar
  const P_=gunParts,cyc=since<.09?Math.sin(Math.PI*since/.09):0,man=q.p?seg(since,.16,.30)*(1-seg(since,.34,.50)):!G.auto&&G.cat==='k'&&G.rpm<60?seg(since,.25,.5)*(1-seg(since,.62,.9)):0,magged=!!q.mg&&u<1
  const rack=u<1&&!q.p?seg(u,.76,.86)*(1-seg(u,.9,.95)):0,open=fight.gunEmpty&&G.cat==='t'?1:0,pu=u<1&&q.p?seg(u,.86,.92)*(1-seg(u,.94,1)):0
  if(P_?.slide)P_.slide.position.z=(q.s||.05)*Math.max(q.p?0:cyc*(G.rpm<60?0:1),man,rack,open)
  if(P_?.pump)P_.pump.position.z=q.p*Math.max(man,pu)
  const out=magged?seg(u,.16,.30)*(1-seg(u,.52,.66)):0;if(P_?.mag){P_.mag.position.set(0,-.2*out,.03*out);P_.mag.visible=!(magged&&u>.31&&u<.5)}
  // sol el
  const inner=P_.inner,W=v=>inner.localToWorld(new V(...v)),grip=small?[-.028,.052,.004]:gunPoint(heldKind,[q.f[0]-.012,q.f[1]+(q.p?q.p*Math.max(man,pu):0)])
  let L=W(grip);{const t=gunParts.tut??=gunParts.inner.getObjectByName('tut')||0;if(t){t.updateWorldMatrix(true,false);t.getWorldPosition(L)}}const belt=at(wp('pelvis'),.05,.17,-.17)
  if(u<1){
   if(magged){const m=gunPoint(heldKind,q.mg);m[1]+=.03-.2*out;const M=W(m),sl=W(gunPoint(heldKind,[q.m[0]+.02,small?.03:-.02]));L.lerp(M,seg(u,.04,.16)).lerp(belt,seg(u,.28,.40)*(1-seg(u,.44,.56))).lerp(sl,seg(u,.68,.76)).lerp(W(grip),seg(u,.93,1))}
   else{const n=q.p?Math.min(6,G.mag):heldKind==='tufek'||heldKind==='g_s5'?2:4,c=Math.min(.999,u/.86)*n%1,port=W(gunPoint(heldKind,q.p?[-.03,q.g[1]-.13]:[.03,q.g[1]-.06]));if(u<.86)L.copy(belt).lerp(port,seg(c,.15,.6)*(1-seg(c,.78,1)));else L.copy(port).lerp(W(grip),seg(u,.86,.92))}}
  const hd=small?right.clone().multiplyScalar(.75).addScaledVector(D,.55).addScaledVector(up,.25):right.clone().multiplyScalar(.62).addScaledVector(D,.6).addScaledVector(up,.42);hd.normalize()
  ik('l',L.addScaledVector(hd,-.075),up.clone().multiplyScalar(-1).addScaledVector(right,-.35),w*(u<1||R>.2||!small?1:R*5));aim(B('hand_l'),B('middle_01_l'),hd,w)
 }
 function muzzle(o){const G=GUNS[heldKind];if(!G||!gunParts||gunRdy<.75||gunK<.6)return null;gunParts.inner.updateWorldMatrix(true,false);return gunParts.inner.localToWorld((o||new V()).set(...gunPoint(heldKind,G.geo.m)))}
 let gone=false;const used=new Set;root.traverse(o=>{if(o.isMesh)used.add(o.geometry)});for(const g of used)uses.set(g,(uses.get(g)||0)+1) // ekran kartındaki kopyalar son kullanıcıyla birlikte bırakılır
 return {muzzle,get tutulan(){return heldObj?.visible?heldObj:null},get tutulanTur(){return heldKind},rehold(){heldKind='·'},animate,root,parts,mixer,get clipNames(){return Object.keys(clips)},kick,dispose(){if(gone)return;gone=true;for(const g of used){const n=(uses.get(g)||1)-1;uses.set(g,n);if(!n)g.dispose()}root.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.dispose()});for(const o of [heldObj,ballObj,mopObj])o?.traverse(q=>{if(q.isMesh&&!q.geometry.userData.ortak)q.geometry.dispose()});root.removeFromParent();ballObj?.removeFromParent();mopObj?.removeFromParent()}}
}

