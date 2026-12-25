
import {segmentHair,fitModel,groom} from './looks.js'
import {posture,prop,sitOffset,jointModel,inhale} from './social.js'
import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {clone} from './SkeletonUtils.js'
import {skater} from './avatar.js'
import {coats} from './party.js'
import {model as itemModel} from './items.js'
export const swatches={skin:['#ffe1c4','#e3a478','#b7784e','#925634','#5a372c','#f6cfb2','#c99168','#fff0e0','#f0c29e','#d49a6a','#a8693f','#7a4a2e','#4a2c22','#e8b48c'],hair:['#2c2426','#65402c','#b75a2b','#e3c085','#a6acbb','#532433','#386585','#e590ae','#f1ede0','#c33b22','#3f8a4f','#6c3f9e','#0f0d10','#8a5a33','#d9772f','#f6e2a8','#d8d8d8','#8c1c2e','#1f4f7a','#ff7eb6','#2fb5a8','#9b8cff','#ff9f1c','#7a7a52'],coat:coats,pants:['#243649','#41464e','#808375','#ba9266','#e6dccc','#111318','#6b2f2f','#2f5d3a','#5b6fa6','#c9c4b5']}
export const starter={style:0,gender:0,cut:0,beard:1,coat:1,pants:0,skin:1,hair:0,hat:0,glasses:0,detail:0,build:0,height:0}
// Beden: genişlik çarpanı (iri/kaslı model dışı stil için), boy: ölçek
export const builds=[1,.86,1.1,1.14,1.24,.76,1.16,1.08,1.14,1.3],heights=[1,1.07,.91,1.14,.84,1.035]
export const gearNames=['Yumruk','Beyzbol sopası','Tokmak','Su tabancası']
export const cooldown=[.535,.71,1.01,.38]
let model
export const readyModel=Promise.resolve(null) // eski model kaldırıldı (v12): tüm insanlar Universal Rig
export function character(ctx,look){
 const {hero,group,mesh,box,bulb,tube}=ctx
 const style={...starter,...look}
 const colors=Object.fromEntries(Object.entries(swatches).map(([key,set])=>[key,set[style[key]]]))
 let extras,grip,rig,move,lastGear=-1,anim=null,actionTime=0,hurtTime=0,downTime=0,stroke=-1,injury=-1
 const packs=[]
 const coat=colors.coat,accent='#ffde9c',black='#202837',blue='#299bad'
 function customize(head,body,hand,big=false){
  const factor=big?1.46:1
  grip=hand;extras=group(body)
  groom(ctx,head,style,colors,big)
  if(style.hat===1||style.hat===2){
   const k=style.hat===1?'#19394a':coat
   bulb(0,.098,0,.124,.093,.134,k,head)
   tube([0,.067,0],[0,.096,0],.125,k,head)
   if(style.hat===1){
    bulb(0,.071,-.108,.122,.013,.101,k,head)
    box(0,.109,-.125,.052,.034,.008,accent,.003,head)
    bulb(0,.19,0,.014,.007,.014,accent,head)
   }else bulb(0,.205,0,.038,.035,.038,accent,head)
  }
  if(style.hat===3){
   for(let i of [-1,1]){
    bulb(i*.121,-.009,0,.034,.059,.053,black,head)
    bulb(i*.146,-.009,0,.016,.046,.041,coat,head)
   }
   let arc=mesh(new T.TorusGeometry(.136,.012,6,20,Math.PI),black,0,.021,0,head)
   arc.scale.y=1.19
  }
  // Yeni başlıklar: 4 Fes, 5 Kovboy, 6 Kasket, 7 Taç
  if(style.hat===4){tube([0,.085,0],[0,.19,0],.105,'#b5141f',head,.085);tube([0,.19,0],[.05,.17,-.02],.006,black,head);bulb(.06,.12,-.03,.012,.04,.012,black,head)}
  if(style.hat===5){const brown='#7a4a25';tube([0,.07,0],[0,.08,0],.25,brown,head);tube([0,.08,0],[0,.19,0],.12,brown,head,.105);bulb(0,.19,0,.105,.03,.1,brown,head);tube([0,.09,0],[0,.11,0],.122,'#2b1a10',head)}
  if(style.hat===6){bulb(0,.105,.01,.135,.06,.15,'#5b5348',head);box(0,.088,-.135,.2,.012,.09,'#4a443b',.005,head);bulb(0,.16,.01,.02,.01,.02,'#4a443b',head)}
  if(style.hat===7){tube([0,.12,0],[0,.17,0],.11,'#e7b53b',head);for(let i=0;i<8;i++){const a=i*Math.PI/4;tube([Math.sin(a)*.105,.17,Math.cos(a)*.105],[Math.sin(a)*.1,.22,Math.cos(a)*.1],.016,'#e7b53b',head,.002);bulb(Math.sin(a)*.112,.145,Math.cos(a)*.112,.012,.012,.012,i%2?'#c0263a':'#2a7fd4',head)}}
  if(style.glasses>=3){
   const gold='#d9b45a'
   if(style.glasses===3)for(const i of [-1,1]){const r=mesh(new T.TorusGeometry(.03,.004,6,20),black,.05*i,0,-.126,head);bulb(.05*i,0,-.128,.027,.027,.003,'#a9c6d8',head)}
   if(style.glasses===4)for(const i of [-1,1]){box(.05*i,-.004,-.127,.07,.05,.006,'#3d4a3a',.02,head);box(.05*i,.022,-.129,.07,.004,.004,gold,0,head);box(.096*i,0,-.061,.006,.008,.129,gold,0,head)}
   if(style.glasses===5){box(0,.005,-.128,.2,.07,.03,'#ff7a2e',.03,head);box(0,.005,-.142,.18,.05,.004,'#7fd3ff',.01,head);tube([-.1,.005,-.12],[.1,.005,-.12],.008,black,head);bulb(0,.005,.02,.12,.02,.13,black,head).scale.y=.25}
   box(0,.006,-.124,.03,.006,.006,style.glasses===4?gold:black,0,head)
  }
  if(style.glasses&&style.glasses<3){
   const c=style.glasses===1?black:'#b96c38'
   for(let i of [-1,1]){
    box(.05*i,0,-.126,.085,.049,.013,c,.01,head)
    box(.047*i,.012,-.134,.046,.005,.002,'#bac5d2',0,head)
    box(.096*i,0,-.061,.008,.014,.129,c,.002,head)
   }
   box(0,.006,-.124,.05,.01,.008,c,0,head)
  }
  if(style.detail===1&&big){
   const z=.222
   for(let i of [-1,1]){
    for(const side of [-1,1])box(i*.163,.04,side*z,.048,.39,.035,black,.014,extras)
    box(i*.163,.237,0,.048,.032,z*2.1,black,.014,extras)
    box(i*.14,.045,-z*1.12,.052,.041,.014,accent,.003,extras)
   }
   box(0,-.025,z+.103,.353,.424,.197,black,.054,extras)
   box(0,-.076,z+.195,.318,.193,.074,coat,.027,extras)
   box(0,.11,z+.204,.117,.045,.009,accent,.005,extras)
   box(0,-.034,z+.235,.27,.01,.01,accent,0,extras)
  }
  // Yeni aksesuarlar: 3 Atkı, 4 Papyon, 5 Pelerin
  if(style.detail===3){const m=mesh(new T.TorusGeometry(big?.15:.12,big?.04:.032,8,20),'#c0392b',0,big?.2:.17,0,extras);m.rotation.x=Math.PI/2;tube([.05,big?.17:.14,big?-.17:-.12],[.07,big?-.05:-.08,big?-.19:-.14],big?.035:.028,'#c0392b',extras,.03)}
  if(style.detail===4){for(const i of [-1,1])bulb(i*.035,big?.17:.15,big?-.19:-.14,.035,.022,.012,'#1d1d24',extras);bulb(0,big?.17:.15,big?-.19:-.145,.012,.012,.012,'#1d1d24',extras)}
  if(style.detail===5){const c=mesh(new T.PlaneGeometry(big?.6:.48,big?1:.85),new T.MeshStandardMaterial({color:'#7d1f3a',side:T.DoubleSide,roughness:.7}),0,big?-.28:-.25,big?.24:.17,extras);c.rotation.x=.12}
  if(style.detail===2){
   for(let i of [-1,1])tube([i*.109,.196,-.094],[0,.019,big?-.213:-.166],.008,accent,extras)
   bulb(0,.006,big?-.213:-.166,.031,.035,.009,accent,extras)
  }
  head.scale.multiplyScalar(factor)
 }
 function equip(k){
  if(!grip||k===lastGear)return
  lastGear=k
  for(const n of grip.children)n.geometry.dispose()
  grip.clear()
  if(!k)return
  if(k===3){
   box(0,0,.015,.064,.18,.085,black,.02,grip)
   box(0,.081,-.091,.113,.127,.371,blue,.024,grip)
   tube([0,.081,-.261],[0,.081,-.33],.042,'#ed7244',grip)
   tube([0,.177,-.092],[0,.177,.06],.059,accent,grip)
  }else{
   tube([0,0,.13],[0,0,-.36],.025,black,grip,.026)
   for(let j=0;j<5;j++)tube([0,0,.1-j*.05],[0,0,.085-j*.05],.028,accent,grip)
   if(k===1){
    tube([0,0,-.189],[0,0,-.744],.026,'#cb874d',grip,.061)
    bulb(0,0,-.741,.061,.051,.046,'#cb874d',grip)
    for(let j=0;j<2;j++)tube([0,0,-.68+j*.04],[0,0,-.66+j*.04],.061,black,grip)
   }else{
    box(0,0,-.39,.16,.337,.175,black,.03,grip)
    for(let i of [-1,1])box(0,.161*i,-.39,.187,.048,.194,'#e49330',.017,grip)
   }
  }
 }
 // Parent the prop to the animation root. The pose solver drives its grip point.
 let cup,cupKind='',cupModel,cupJoint
 const heightsByItem={beer:.239,can:.128,wine:.314,raki:.324,vodka:.304,whisky:.219,water:.254,ayran:.104,cola:.128,juice:.17,milk:.18,durum:.172,apple:.08,cheese:.05,sandwich:.051,baklava:.04,yogurt:.064,chocolate:.016,watermelon:.065,pizza:.02,menemen:.042}
 function holdItem(held,task,time,elapsed,dead){
  const kind=held&&held.kind!=='fist'&&held.kind!=='gear'?held.kind:''
  cup.visible=!!kind&&!dead&&(!task||task>=2&&task<=4||task===11)
  if(kind!==cupKind){
   cup.traverse(n=>{if(n.isMesh){n.geometry.dispose();if(n.material.transparent)n.material.dispose()}})
   cup.clear();cupModel=cupJoint=null;cupKind=kind
   if(kind==='joint'){cupJoint=jointModel(ctx,cup);cupJoint.g.position.z=.034}
   else if(kind)cupModel=itemModel(ctx,kind,cup,1)
  }
  const contact=cup.userData.contact
  if(cupJoint){
   cupJoint.set(held.left,held.lit,time,task===2?inhale(elapsed):0)
   contact.set(0,0,-.034)
  }
  if(cupModel){
   const scale=held.type==='food'?.61+.39*held.left:1
   const h=(heightsByItem[kind]||.08)*scale
   cupModel.scale.setScalar(scale)
   const upright=held.type==='drink'||kind==='durum'
   cupModel.position.y=-h*(upright?.41:.5)
   contact.set(0,upright?h*.59:.014,upright?0:-.041*scale)
  }
 }
 rig=group(hero);rig.scale.setScalar(heights[style.height]||1);if(style.gender)rig.scale.x*=.916
 const showProp=prop(ctx,rig),big=style.style===1||!model
 if(style.style===1||!model){
  cup=group(rig)
  move=skater({...ctx,hero:rig,...colors,customize,style})
  const w=builds[style.build]||1;rig.scale.x*=w;rig.scale.z*=w
 }else{
  const body=clone(model.scene),mixer=new T.AnimationMixer(body),clips={}
  body.rotation.y=Math.PI;rig.add(body);cup=group(body)
  body.traverse(o=>{
   if(!o.isMesh)return
   const pack=o.name.startsWith('Backpack')
   if(pack)packs.push(o)
   o.material=o.material.clone();o.userData.shared=true;o.castShadow=true;o.frustumCulled=false
   fitModel(o,style)
   if(pack)o.material.color.set(({Brown:'#4a3126',Green:coat,LightGreen:'#263344',Gold:accent})[o.material.name]||black)
   else o.material.color.set(({Skin:colors.skin,Hair:colors.hair,Green:coat,LightGreen:new T.Color(coat).lerp(new T.Color('#fff6d7'),.28),Brown:colors.pants,Brown2:'#473c33',Grey:'#f4ecdd',Eyebrows:colors.hair,Eye:'#272633'})[o.material.name]||black)
   o.material.roughness=.82
   // Kumaş: yumuşak yüzey parlaması (sheen) ile kadife/pamuk hissi
   if(!pack&&['Green','LightGreen','Brown','Brown2'].includes(o.material.name)){
    const c=o.material.color.clone(),m=new T.MeshPhysicalMaterial({color:c,roughness:.9,sheen:1,sheenRoughness:.5,sheenColor:c.clone().lerp(new T.Color('#fff4e0'),.45)})
    m.name=o.material.name;o.material=m
   }
   if(o.material.name==='Skin'){o.material.roughness=.62}
  })
  function socket(key,x,y,z){
   const socket=group(body.getObjectByName(key),x/100,y/100,z/100)
   socket.scale.setScalar(.01);socket.rotation.y=Math.PI
   return socket
  }
  const head=socket('Head',0,.115,0),chest=socket('Chest',0,-.092,0),hand=socket('Middle1R',0,0,0)
  hand.rotation.set(0,Math.PI/2,0)
  customize(head,chest,hand)
  for(const item of model.animations){
   const name=item.name.split('|').pop().replace('Man_','')
   clips[name]=mixer.clipAction(item)
  }
  const rigPose=posture(body)
  move=(dt,time,speed,vy,air,land,turn,wave,hit,k,dead,social)=>{
   const {seat,task,gesture:g}=social
   const combo=social.combo||1,fall=social.fall||0
   const reverse=hit&&combo===2&&(k===1||k===2||social.swing)
   const react=social.react||0
   const name=dead||social.lie||fall>0&&fall<2.35?'Death':social.roll>0?'Roll':react>0&&!hit?(['HitRecieve','HitRecieve_2','U_Hit_Chest','U_Hit_Head'][(social.reactKind||1)-1]||'HitRecieve'):hit?(social.swing||k===1||k===2?'Sword_Slash':k===3||social.gunHold?(speed>.15?'Gun_Shoot':'Idle_Gun_Shoot'):combo===3?'Kick_Right':combo===2?(social.variant?'Kick_Left':'Punch_Right'):'Punch_Left'):social.emote&&!speed?social.emote:g===1?'Wave':air||seat||task&&!(task>=2&&task<=4)||g?'Idle_Neutral':social.gunHold?(speed>3.5?'Run_Shoot':speed>.15?'Walk':'Idle_Gun_Pointing'):speed>3.5?'Run':speed>.15?'Walk':k===3?'Idle_Gun':social.swing?'Idle_Sword':'Idle_Neutral'
   const clip=clips[name]||clips.Idle_Neutral,duration=clip.getClip().duration
   rigPose.restore()
   if(anim!==clip||hit>0&&actionTime===0){
    const getUp=anim&&/Death$/.test(anim.getClip().name)&&!dead&&!fall&&!social.lie
    const fromHit=anim&&/(Punch|Kick|Slash|Shoot)/.test(anim.getClip().name),fade=getUp?.45:hit?(fromHit?.105:.083):fromHit?.16:.16
    const locomotion=anim&&['Run','Walk'].includes(name)&&/\|(Walk|Run)$/.test(anim.getClip().name)
    const phase=locomotion?(anim.time/anim.getClip().duration)%1:0
    if(anim&&clip!==anim)anim.fadeOut(fade)
    clip.reset();clip.time=reverse?duration*.98:duration*phase
    if(anim&&clip!==anim)clip.fadeIn(fade)
    clip.play();anim=clip
    if(dead||hit||fall||social.lie||react>0||social.roll>0){clip.setLoop(T.LoopOnce,1);clip.clampWhenFinished=true}
    else if(social.emote===name){if(name==='Death'){clip.setLoop(T.LoopOnce,1);clip.clampWhenFinished=true}else{clip.setLoop(T.LoopRepeat,Infinity);clip.clampWhenFinished=false}}
    else if(/(Idle|Walk|Run)/.test(name)){clip.setLoop(T.LoopRepeat,Infinity);clip.clampWhenFinished=false}
   }
   clip.timeScale=dead?1.6:fall||social.lie?1.9:social.roll>0?1.5:social.emote===name&&!hit?(social.emoteRate||1):react>0&&!hit?1.35:hit?duration/(social.dur||cooldown[k])*(combo===3&&!k?1.15:1)*(reverse?-1:1):name==='Run'?speed/3.29:name==='Walk'?Math.max(.27,speed/1.56):1
   if(hit&&!k&&!social.swing){
    // Map authored extension peaks (70% fists, 55% kick) to gameplay impact.
    const kickish=combo===3||combo===2&&social.variant,peak=kickish?.55:.70,contact=kickish?.62:.54
    const u=hit<contact?hit/contact*peak:peak+(hit-contact)/(1-contact)*(1-peak)
    clip.time=duration*u;clip.timeScale=0
   }
   mixer.update(dt)
   body.position.y=sitOffset(seat)-land*.044+(g===2&&!seat?.053*Math.abs(Math.sin(time*6)):0)
   body.rotation.z=turn*.038
   social.punch=!k&&combo!==3&&!social.swing?hit:0
   rigPose.apply(social,time,air&&!dead)
  }
 }
 cup.name='HandItem';cup.userData.contact=new T.Vector3()
 return (dt,time,speed,vy,air,land,turn,wave,fight={})=>{
  const k=fight.gear||0,dead=fight.hp===0
  equip(k)
  const social=dead?{}:{gear:k,cup,passAngle:fight.passAngle||0,seat:fight.seat,gesture:fight.gesture||(wave?1:0),task:fight.task,elapsed:fight.elapsed,flip:fight.flip||0,held:fight.held,combo:fight.combo||1,dur:fight.dur||cooldown[k],fall:fight.fall||0,lie:fight.lie,react:fight.react||0,reactKind:fight.reactKind||1,swing:fight.swing||0,roll:fight.roll||0,gunHold:fight.gunHold||0,emote:fight.emote||'',emoteRate:fight.emoteRate||1,variant:fight.variant||0}
  grip.visible=!social.task&&!social.gesture&&!social.seat
  holdItem(fight.held,social.task,time,social.elapsed,dead||!!social.lie||!!social.fall)
  extras.visible=!(social.seat&&style.detail===1)
  for(const part of packs)part.visible=style.detail===1&&!social.seat
  if(stroke!==fight.strike){stroke=fight.strike;actionTime=stroke?0:5}
  if(injury!==fight.hurt){injury=fight.hurt;hurtTime=injury?.28:0}
  const dur=social.dur||cooldown[k],hit=actionTime<dur&&!dead&&!social.fall?Math.max(.001,actionTime/dur):0
  move(dt,time,speed,vy,air,land,turn,wave,hit,k,dead,social)
  showProp(social,big)
  const lying=dead||social.lie||social.fall>0&&social.fall<2.35
  downTime=lying?Math.min(1,downTime+dt*2.4):Math.max(0,downTime-dt*4)
  const phase=social.flip||0
  const angle=-2*Math.PI*(phase-Math.sin(2*Math.PI*phase)*.09)
  // The turn completes as the foot reaches its maximum extension.
  const c=hit?social.combo:0,u=Math.min(1,Math.max(0,(hit-.035)/.59)),e=u*u*u*(u*(u*6-15)+10)
  rig.rotation.y=c===3?-2*Math.PI*e:0
  const lean=c?Math.sin(Math.PI*hit)*(c===3?.05:.08):0
  rig.rotation.x=angle+hurtTime*.88+(big?downTime*1.4:0)-lean
  // Rotate about the pelvis. Do not rotate the camera or the collision shape.
  rig.position.y=.97*(1-Math.cos(angle))+(big?downTime*.14:0)+(c===3?.06*Math.sin(Math.PI*e):0)
  rig.position.z=-.97*Math.sin(angle)
  actionTime+=dt;hurtTime=Math.max(0,hurtTime-dt)
 }
}

