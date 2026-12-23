
import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {clone as skClone} from './SkeletonUtils.js'
import {assetURL,loadModel} from './assets.js'
import {bodyOf,morphBody,armOut} from './tailor.js'
import {dress,defaultLook} from './wardrobe.js'
import {makeHair,makeBeard,HAIRS,BEARDS} from './hair.js'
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
const cache={},morphs={},covers={}
const load=f=>cache[f]||(cache[f]=loader.loadAsync(assetURL('ual/'+f+'.glb')))
export const SKIN={porselen:'#ffe3cf',light:'#f2c9a8',bugday:'#e4b48c',tan:'#d9a37c',olive:'#b98458',bronz:'#a06a42',brown:'#8a5a3b',dark:'#5a3a26',koyu:'#432a1c'}
export const EYE={kahve:null,ela:'#9c8a4a',yesil:'#5fae6a',mavi:'#6fb4ea',gri:'#b9c4cc'}
// eski kayıtlardaki Köylü/Avcı görünümleri modern kombine çevrilir
export const modern=l=>l&&(l.top!==undefined||l.bottom!==undefined)?l:{...defaultLook(l?.body),...(l?.skin?{skin:l.skin}:{}),...(l?.hairColor?{hairColor:l.hairColor}:{}),...(l?.beard&&l.body!=='Female'?{beard:'kisa'}:{})}
export async function makeAvatar(group,look={},{holdModel,height}={}){
 look=modern(look)
 const sex=look.body==='Female'?'Female':'Male'
 height=(height||(sex==='Female'?1.7:1.8))*(1+(look.tall||0)*.05)
 const hairC=look.hairColor||'#2a1a10',ready=HAIRS.find(h=>h[0]===look.hair)?.[2],beardM=sex==='Male'?BEARDS.find(b=>b[0]===look.beard)?.[2]:null
 const [clips,base,hairG,beardG]=await Promise.all([loadLibrary(),load('Superhero_'+sex),ready&&!look.hat?load(ready):null,beardM?load(beardM):null])
 const scene=skClone(base.scene),bones={};scene.traverse(o=>{if(o.isBone&&!bones[o.name])bones[o.name]=o})
 const parts={},tint=(m,c,mix=0)=>{if(!m||!c)return m;m=m.clone();m.color=new T.Color(c).lerp(new T.Color('#ffffff'),mix);return m}
 let body=null;scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;parts[o.name]=o
  if(/super/i.test(o.name))body=o
  if(/yebrow/.test(o.name))o.material=tint(o.material,hairC)
  if(o.name==='Eyes'&&EYE[look.eye])o.material=tint(o.material,EYE[look.eye])})
 if(look.skin)body.material=tint(body.material,SKIN[look.skin]||look.skin,.12)
 // kıyafet, saç, sakal: gövdeden üretilen parçalar aynı iskelete bağlanır
 const key=sex+(look.build||''),geo=morphs[key]||(morphs[key]=morphBody(body.geometry,look.build)),BD=bodyOf(key,geo,body.skeleton),D=dress(BD,look)
 {const ck=key+D.coverKey;body.geometry=covers[ck]||(covers[ck]=(()=>{const n=geo.attributes.position.count,ix=geo.index.array,hid=new Uint8Array(n),o=[];for(let i=0;i<n;i++)hid[i]=D.cover(BD.Q[BD.remap[i]])?1:0;for(let t=0;t<ix.length;t+=3)if(!(hid[ix[t]]&&hid[ix[t+1]]&&hid[ix[t+2]]))o.push(ix[t],ix[t+1],ix[t+2]);const g=geo.clone();g.setIndex(o);return g})())}
 const hats=[]
 for(const q of [...D.parts,...makeHair(BD,ready?'':look.hair,hairC,!!look.hat),...(sex==='Male'?makeBeard(BD,look.beard,hairC):[])]){
  if(q.model){hats.push(q);continue}
  const m=new T.SkinnedMesh(q.geo,q.mat);m.bind(body.skeleton,body.bindMatrix);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.userData.kind=q.kind||'cloth';m.name='c'+Object.keys(parts).length;parts[m.name]=m;body.parent.add(m)}
 for(const [g,kind] of [[hairG,'hair'],[beardG,'beard']]){if(!g)continue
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
  yastik:['Sword_Regular_A','Sword_Regular_C','Sword_Regular_Combo'],uskumru:['Sword_Regular_C','Sword_Regular_A','Sword_Attack'],kilic:SWORD,semsiye:['Sword_Regular_B','Sword_Regular_C','Sword_Attack']}
 const IDLE={kopuk:'Pistol_Idle_Loop',sapan:'Pistol_Aim_Neutral'}
 const FIST=['Punch_Jab','Punch_Cross','Melee_Hook']
 const SOFT=new Set(['Sitting_Exit','Sitting_Enter','Jump_Land','LayToIdle','Consume','Pistol_Shoot','OverhandThrow','Hit_Chest','Hit_Head'])
 let curName=''
 // ── elde tutma: g avuç içinde (el kemiği uzayı), rot dünya yönüne göre çevrilebilir, inner modeli merkeze alır
 let heldType='',heldRot=null,heldTop=.12,heldGrip=.06
 const GRIP={melee:1,gun:1,squirt:1}
 function hold(kind,type){
  if(kind===heldKind)return;heldKind=kind;heldType=type||''
  if(heldObj){heldObj.removeFromParent();heldObj=heldRot=null}
  if(ballObj){ballObj.removeFromParent();ballObj=null}if(mopObj){mopObj.removeFromParent();mopObj=null}
  if(!kind||!handR||!holdModel)return
  if(kind==='basketbol'){ballObj=new T.Group();const q=new T.Group();q.position.y=-.12;ballObj.add(q);holdModel(kind,q);ballObj.visible=false;(root.parent||group).add(ballObj);dribT=0}
  if(kind==='vileda'){mopObj=new T.Group();holdModel(kind,mopObj);(root.parent||group).add(mopObj);return}
  const g=new T.Group(),rot=new T.Group(),inner=new T.Group();g.add(rot);rot.add(inner);try{holdModel(kind,inner)}catch(e){console.warn('held',kind,e)}
  inner.updateMatrixWorld(true)
  const bb=new T.Box3().setFromObject(inner),c=bb.getCenter(new V()),h=bb.getSize(new V()).multiplyScalar(.5)
  scene.updateMatrixWorld(true);const ws=handR.getWorldScale(new V()).x||s
  // avuç: +Y parmaklar, +Z başparmak, -X avuç yüzü
  let r=0
  if(GRIP[type]){rot.rotation.set(Math.PI/2,0,0);inner.position.y=type==='melee'?-.05:-.06}
  else if(kind==='joint'){inner.position.y=-.022;r=-.012}
  else if(type==='throw'||type==='bball'){inner.position.set(-c.x,-c.y,-c.z);r=Math.min(h.x,h.y,h.z)}
  else{heldGrip=Math.min(h.y,.075);inner.position.set(-c.x,-bb.min.y-heldGrip,-c.z);r=Math.min(h.x,h.z,.045)}
  heldTop=bb.max.y-bb.min.y-heldGrip
  g.scale.setScalar(1/ws);g.position.set((-.028-r)/ws,(kind==='joint'?.115:type==='bball'||h.x>.07&&type==='throw'?.1:.08)/ws,(kind==='joint'?.012:0)/ws)
  handR.add(g);heldObj=g;heldRot=rot
 }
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
  const t_=fight.task||0,busy=t_===1||t_>=5&&t_<=10||fight.swim||fight.climb||fight.hp===0||fight.lie||fight.ride||fight.horse||(fight.fall||0)>0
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
  else if(fight.climb)want='ClimbUp_1m_RM',opt={once:true,fade:.1,rate:1.05}
  else if(fight.swim)want=fight.swim===2?'Swim_Fwd_Loop':'Swim_Idle_Loop',opt={fade:.3}
  else if(fight.dunk)want='Jump_Loop',opt={fade:.12}
  else if(fight.roll>0)want='Roll',opt={once:true,rate:1.9,fade:.08}
  else if(strikeNew){
   const c=Math.max(1,Math.min(3,fight.combo||1))
   want=gun?'Pistol_Shoot':melee?(WEAPON[kind]||SWORD)[c-1]:held?.type==='bball'?'':held?.type==='throw'?'OverhandThrow':/drink|food|smoke/.test(held?.type||'')?'':fight.variant?'Melee_Hook':FIST[c-1]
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
  else if(fight.horse)want='Sitting_Idle_Loop',opt={fade:.2}
  else if(fight.ride)want=air?'Jump_Loop':'Idle_Loop',opt={fade:.25}
  else if(air){want=vy>1?'Jump_Start':'Jump_Loop';opt={fade:.12,restart:!!fight.jump2&&!lastJ2}}
  else if(wasAir&&!air)want='Jump_Land',opt={once:true,fade:.06,rate:1.3}
  else if(fight.gesture&&speed<.3)want=['','Idle_Loop','Dance_Loop','Idle_Loop','Yes','Idle_No_Loop','Idle_FoldArms_Loop','Idle_Loop','Idle_Loop'][fight.gesture]||'Idle_Loop'
  else if(speed>5.6)want='Sprint_Loop',opt={rate:Math.max(.8,speed/7)}
  else if(speed>3.2)want='Jog_Fwd_Loop',opt={rate:Math.max(.7,speed/4.6)}
  else if(speed>.15)want='Walk_Loop',opt={rate:Math.max(.6,speed/1.9)}
  else want=IDLE[kind]||(gun?'Pistol_Idle_Loop':melee&&time-lastSwingT<4?'Sword_Idle':'Idle_Loop')
  lastJ2=fight.jump2;wasAir=air;lastFall=fall;lastSeat=fight.seat?1:0
  if(want)play(want,opt)
  mixer.update(dt)
  if(OUT)spread()
  react(dt)
  // prosedürel üst gövde: basket şutu (hazırlık → bırakış, bilek kırma), dart nişanı
  const set=fight.shotSet||0,rel=fight.shotRel||0,dart=fight.dartAim?1:0
  poseW+=((set||rel||dart?1:0)-poseW)*(1-Math.exp(-dt*14))
  if(poseW>.01)upperPose(set,rel,dart,poseW)
  // oturma: klip kalçası koltuk yüksekliğine ve öne hizalanır; takla ve kaykay duruşu kökü çevirir
  const sk=fight.sk||null,sy=fight.seat?(fight.sitH||.53)-.53:fight.horse?.86+.05*Math.sin((fight.hoof||0)*(speed>5?2.1:3.3))*Math.min(1,speed*.35):fight.ride?-.03-.23*(sk?.crouch||0)+(sk?.by||0)*.35:0,sz=fight.seat?(fight.sitZ??-.2):fight.horse?-.02:0,k=1-Math.exp(-dt*(fight.seat?14:10))
  offY+=(sy-offY)*k;offZ+=(sz-offZ)*k;rideW+=((fight.ride?1:0)-rideW)*k
    root.rotation.set(0,Math.PI+rideW*1.15,0);if(rideW>.02&&sk)root.quaternion.premultiply(qa.setFromAxisAngle(ZA,-(sk.lean*.24+sk.bal*.2)*rideW))
  root.position.set(0,offY,offZ)
  // ağza götürme: iç / ye / çek
  const mt=fight.task>=2&&fight.task<=4?fight.elapsed||0:-1,L=fight.task===2?3.3:fight.task===3?1.9:1.6
  const mw=mt<0?0:Math.min(1,mt/.35,(L-mt)/.35)
  mouthW+=(Math.max(0,mw)-mouthW)*(1-Math.exp(-dt*16))
  if(mouthW>.01)mouthPose(mouthW,fight.task)
  // iki elli işler ve jestler
  const carry=(heldKind==='basketbol'&&(air&&!fight.dunk||fight.holdBall)||heldKind==='bowling'&&!air)&&!set&&!rel&&!dart&&!lock&&!fight.seat&&!fight.ride
  const act_=carry?40:fight.task===1?1:t_===8?8:t_===9?9:t_===10?10:fight.gesture&&speed<.3&&!lock?20+fight.gesture:0
  if(act_)workId=act_
  workW+=((act_&&![22,24,25,26].includes(act_)?1:0)-workW)*(1-Math.exp(-dt*10))
  if(workW>.01)workPose(workId,workW,time)
  if(rideW>.05&&!lock)ridePose(rideW,sk,time)
  horseW+=((fight.horse?1:0)-horseW)*(1-Math.exp(-dt*12));if(horseW>.02&&!lock)horsePose(horseW,speed,fight.hoof||0)
  blockKick=Math.max(0,blockKick-dt*5);blockW+=((fight.block&&!lock?1:0)-blockW)*(1-Math.exp(-dt*18));if(blockW>.01)blockPose(blockW)
  mopW+=((mopObj?1:0)-mopW)*(1-Math.exp(-dt*12));if(mopObj)mopPose(fight.mop?1:0,time,speed)
  if(ballObj)dribble(dt,speed,fight,!carry&&!set&&!rel&&!fight.dunk&&!air&&!(fight.seat||fight.hp===0||fall>0))
  dunkW+=((fight.dunk?1:0)-dunkW)*(1-Math.exp(-dt*22));if(dunkW>.02&&(fight.dunk||dunkL))dunkPose(fight.dunk||dunkL,dunkW);if(fight.dunk)dunkL={...fight.dunk}
  // otururken ayaklar yere basar
  legW+=((fight.seat&&!lock?1:0)-legW)*(1-Math.exp(-dt*7))
  if(legW>.02){const {fwd,up}=frame_(),gy=group_y();for(const sd of ['l','r']){const f=wp('foot_'+sd);if(f.y>gy+.13)leg(sd,new V(f.x,gy+.115,f.z).addScaledVector(fwd,.02),fwd.clone().addScaledVector(up,.3),legW)}}
  if(heldKind==='joint')orientHeld(.75+mouthW*.75)
  else orientHeld(fight.task===3?-mouthW*(1.75+.06*Math.sin(time*8)):-mouthW*.55)
 }
 // kilolu gövdelerde kollar gövdenin içine girmez
 const OUT=armOut(look.build)
 function spread(){scene.updateMatrixWorld(true);const f=new V(0,0,1).applyQuaternion(scene.getWorldQuaternion(qb)).normalize();for(const [sd,k] of [['l',1],['r',-1]]){const b=B('upperarm_'+sd),e=wp('lowerarm_'+sd).sub(wp('upperarm_'+sd)).normalize(),dn=Math.max(0,-e.y);qa.setFromAxisAngle(f,k*OUT*dn).multiply(b.getWorldQuaternion(qb));b.quaternion.copy(b.parent.getWorldQuaternion(qc).invert().multiply(qa));b.updateMatrixWorld(true)}}
 const v1=new V(),v2=new V(),qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion()
 let poseW=0,mouthW=0,workW=0,workId=0,offY=0,offZ=0,rideW=0,legW=0
 let horseW=0,lastBlock=0,lastJ2=0,dunkL=null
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
 // ── smaç: kol geriye kurulur, top çembere indirilir, çemberde asılı kalınır
 function dunkPose(d,w){
  const {up,fwd,right,at}=frame_(),sh=wp('upperarm_r'),t=d.t,e=x=>x*x*(3-2*x),k=(a,b)=>e(Math.max(0,Math.min(1,(t-a)/(b-a))))
  const lift=k(.02,.22),sp=up.clone().addScaledVector(fwd,-.16*k(0,.24)+.2*k(.26,.42)-.1*k(.5,.7));aim(B('spine_01'),B('spine_02'),sp,w*lift);aim(B('spine_02'),B('spine_03'),sp,w*lift);aim(B('spine_03'),B('neck_01'),sp,w*lift);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.15-.45*k(.45,.7)),w*lift);scene.updateMatrixWorld(true);sh.copy(wp('upperarm_r'))
  openHand('r',w*(1-k(.44,.5)));const cock=at(sh,.62,-.16,.12),rim=new V(d.rim.x,d.rim.y+.1,d.rim.z),grip=new V(d.grip.x,d.grip.y+.035,d.grip.z),low=at(wp('spine_03'),-.05,.42,.1)
  const p=low.clone().lerp(cock,k(0,.2)).lerp(rim,k(.27,.4)).lerp(grip,k(.44,.52));ik('r',p,right.clone().addScaledVector(up,.3).addScaledVector(fwd,-.2),w)
  const lp=low.clone().addScaledVector(right,-.2).lerp(at(wp('upperarm_l'),.35,.4,-.1),k(.05,.3)).lerp(grip.clone().addScaledVector(right,-.2),k(.42,.58));ik('l',lp,right.clone().multiplyScalar(-1).addScaledVector(up,-.3),w*(.5+.5*k(.4,.55)))
  palm('r',t<.4?up.clone().addScaledVector(fwd,-.6*(1-k(.25,.38))+.9*k(.3,.4)):fwd.clone().addScaledVector(up,-.4*k(.44,.52)),fwd.clone().addScaledVector(up,-.8),w)
  const sw=t>.5?Math.sin((t-.5)*7.5)*.34*Math.exp(-(t-.5)*1.1):-.25*k(0,.3),kn=t<.4?1:Math.max(.25,1-(t-.4)*2)
  for(const [sd,o] of [['l',.12],['r',-.05]]){const h=wp('thigh_'+sd),f=h.clone().addScaledVector(up,-.78+.3*kn*(sd==='l'?1:.6)).addScaledVector(fwd,sw+o*kn-.12);leg(sd,f,fwd.clone().addScaledVector(up,.2),w)}
  if(heldObj)heldObj.visible=t<.42;if(ballObj)ballObj.visible=false
 }
 function workPose(id,w,t){
  const {up,fwd,right,at}=frame_(),c=wp('spine_03'),down=up.clone().multiplyScalar(-1)
  const pr=down.clone().addScaledVector(right,.7).addScaledVector(fwd,-.3),pl=down.clone().addScaledVector(right,-.7).addScaledVector(fwd,-.3)
  const s1=Math.sin(t*9),s2=Math.cos(t*9)
  if(id===1){ik('r',at(c,-.14+.012*s1,.34,.055),pr,w);ik('l',at(c,-.14-.012*s1,.34,-.055),pl,w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.35),w*.6)}
  else if(id===8){ik('r',at(wp('Head'),.13+.03*s1,.05+.04*s2,.1),pr.clone().addScaledVector(right,.8),w);ik('l',at(c,-.02+.09*s2,.2,.04),pl,w)}
  else if(id===9){ik('r',at(c,-.17,.42+.06*s1,.16+.06*s2),pr,w);ik('l',at(c,-.22,.4,-.2),pl,w);aim(B('neck_01'),B('Head'),up.clone().addScaledVector(fwd,.3),w*.6)}
  else if(id===10){ik('r',at(wp('Head'),-.02,.15,.03),pr,w);ik('l',at(wp('Head'),-.02,.15,-.03),pl,w);aim(B('spine_03'),B('neck_01'),up.clone().addScaledVector(fwd,.45),w*.6)}
  else if(id===40){const r=heldKind==='bowling'?.1:.115;ik('r',at(c,-.2,.3,r+.035),pr,w);ik('l',at(c,-.2,.3,-r-.035),pl,w);aim(B('hand_r'),B('middle_01_r'),fwd.clone().addScaledVector(up,.25).addScaledVector(right,-.1),w);aim(B('hand_l'),B('middle_01_l'),fwd.clone().addScaledVector(up,.25).addScaledVector(right,.1),w)}
  else if(id===21){ik('r',at(wp('upperarm_r'),.42,.12,.16+.09*Math.sin(t*8)),pr.clone().addScaledVector(right,.6),w)}
  else if(id===23){const o=.045+.055*Math.abs(Math.sin(t*11));ik('r',at(c,.02,.33,o),pr,w);ik('l',at(c,.02,.33,-o),pl,w)}
  else if(id===27){ik('r',at(wp('Head'),.1,.07,.12),pr.clone().addScaledVector(right,1.6),w)}
  else if(id===28){const o=.5+.08*Math.sin(t*10);ik('r',at(wp('upperarm_r'),o,.06,.14),right,w);ik('l',at(wp('upperarm_l'),1-o,.06,-.14),right.clone().multiplyScalar(-1),w)}
 }
 // at sırtı: bacaklar iki yanda, eller dizginde, dörtnalda öne eğil
 function horsePose(w,v,ph){
  const {up,at,right,fwd}=frame_(),run=Math.min(1,Math.max(0,(v-3)/6)),b=Math.sin(ph*2.1)*run,o=wp('pelvis')
  aim(B('spine_01'),B('spine_02'),up.clone().addScaledVector(fwd,.06+.38*run+.06*b),w);aim(B('spine_03'),B('neck_01'),up.clone().addScaledVector(fwd,.05+.2*run),w*.7)
  for(const [sd,s] of [['r',1],['l',-1]]){const f=o.clone().addScaledVector(right,s*.335).addScaledVector(up,-.62+.03*b).addScaledVector(fwd,.16-.16*run);leg(sd,f,fwd.clone().addScaledVector(right,s*.75),w)
   ik(sd,o.clone().addScaledVector(fwd,.44+.12*run+.03*b).addScaledVector(up,.26+.05*b).addScaledVector(right,s*.075),up.clone().multiplyScalar(-1).addScaledVector(right,s*.5),w)}
 }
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
  const r=Math.min(1,rel*2.2) // bırakıştan hemen sonra 1 → 0
  const k=set?Math.min(1,.55+set*.45):0
  // hazırlık: top başın üstünde, dirsek önde · bırakış: kollar yukarı-ileri uzanır, bilek aşağı kırılır
  const uaR=r?mix(.85,.5,.12):mix(.62+k*.25,.6,.22),faR=r?mix(.78,.62,0):mix(1,-.18,-.08),hR=r?mix(-.55,.8,0):mix(.4,-.7,0)
  const uaL=r?mix(.7,.6,-.25):mix(.55+k*.2,.55,-.4),faL=r?mix(.6,.75,.1):mix(.65,0,.75)
  aim(B('upperarm_r'),B('lowerarm_r'),uaR,w);aim(B('lowerarm_r'),B('hand_r'),faR,w);aim(B('hand_r'),B('middle_01_r'),hR,w*.8)
  aim(B('upperarm_l'),B('lowerarm_l'),uaL,w);aim(B('lowerarm_l'),B('hand_l'),faL,w)
  if(set){aim(B('spine_03'),B('neck_01'),mix(1,.08,0),w*.5)}
 }
 return {animate,root,parts,mixer,get clipNames(){return Object.keys(clips)},kick,dispose(){root.removeFromParent();ballObj?.removeFromParent();mopObj?.removeFromParent()}}
}

