
import {rollMotion} from './rhythm.js'
import * as T from './three.js'

const {PI,sin,cos}=Math,V=T.Vector3
// The network ID is the index. The height is the top of the cushion.
export const seats=[null,
 ...[-6.43,-5.4,-4.37].map(x=>[x,1.17,PI,.71,'Koltuk']),
 ...[-5.92,-4.88].map(x=>[x,7.05,0,.69,'Koltuk']),
 ...[-.43,.67,1.77].map(x=>[x,2.89,0,.65,'Hasır koltuk']),
 [-2.44,1.16,-PI/2,.624,'Sandalye'],[3.78,1.16,PI/2,.624,'Sandalye'],
 ...[8.35,10.1].map(x=>[x,1.6,PI,.44,'Şezlong'])]
export const gestures=['Selam','Dans','Alkış','Evet','Hayır','Kolları bağla','Asker selamı','Tezahürat']
export const sitOffset=id=>id?seats[id][3]-.825:0
const smooth=(x,l,h)=>T.MathUtils.smoothstep(x,l,h)
// Nefes: çek (0-.75 sn), tut, bırak (1.45-2.3 sn). Görev 3.3 sn sürer.
export const inhale=t=>smooth(t,0,.75)*(1-smooth(t,1.45,2.3))
// İçme hareketi: şişe ağza gider, iki yudum, iner.
export const sip=t=>smooth(t,.15,.6)*(1-smooth(t,1.2,1.75))
// Isırık: el ağza, çiğne, in. Görev 1.6 sn.
export const bite=t=>smooth(t,.1,.45)*(1-smooth(t,.95,1.4))
export function posture(root){
 const find=n=>root.getObjectByName(n), head=find('Head'),chest=find('Chest')
 const limbs=['R','L'].map((side,i)=>({
  s:i?1:-1,...Object.fromEntries(['UpperArm','LowerArm','Wrist','Middle1','UpperLeg','LowerLeg','Foot'].map(k=>[k,find(k+side)]))
 }))
 const fingers=[]
 root.traverse(b=>{if(b.isBone&&/^(Thumb|Index|Middle|Ring|Pinky)[1234][RL]$/.test(b.name))fingers.push(b)})
 const bones=[...new Set([head,chest,...fingers,...limbs.flatMap(l=>Object.values(l).filter(b=>b.isBone))])].map(b=>[b,b.quaternion.clone(),b.position.clone()])
 const inv=new T.Matrix4(),local=new T.Matrix4()
 const point=b=>new V().setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv)
 function aim(b,child,d,axis=child.position){
  local.copy(b.matrixWorld).invert().multiply(root.matrixWorld)
  b.quaternion.multiply(new T.Quaternion().setFromUnitVectors(axis.clone().normalize(),d.transformDirection(local)))
  b.updateWorldMatrix(false,true)
 }
 function reach(l,x,y,z,hand){
  const {UpperArm:a,LowerArm:b,Wrist:c,Middle1:f,s}=l
  const start=point(a),u=point(b).distanceTo(start),v=point(c).distanceTo(point(b))
  const goal=new V(x,y,z),axis=goal.clone().sub(start),r=T.MathUtils.clamp(axis.length(),Math.abs(u-v)+.001,u+v-.001)
  axis.normalize()
  const h=(u*u+r*r-v*v)/(2*r),pole=new V(.66*s,-1,-.45)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const elbow=axis.clone().multiplyScalar(h).addScaledVector(pole,Math.sqrt(Math.max(0,u*u-h*h)))
  aim(a,b,elbow);aim(b,c,goal.sub(point(b)))
  aim(c,f,hand||new V(-s*(z>.32?.66:.25),y>1.47?.46:y<1.17?-.53:.14,.87))
 }
 // Measure the pinch from the actual knuckles after locomotion, then solve the arm
 // for the offset from that pinch to the mouth. All targets are in body space.
 const index=find('Index3R'),middle=find('Middle3R'),palm=find('Middle2R')
 function gripPose(l,held,cup,t,task,time,passAngle){
  const smoke=held.type==='smoke',drink=held.type==='drink',wrap=held.kind==='durum'
  const f=task===2?inhale(t):task===3?sip(t):task===4?bite(t):0
  const give=task===11?smooth(t,0,.4):0
  const tilt=drink?f*(1.69+.065*sin(t*8)):wrap?f*.97:0
  const y=smoke?new V(.975,.22,0).normalize():new V(0,0,1)
  const z=smoke?new V(0,0,1):drink||wrap?new V(-1,0,0):new V(0,-1,0)
  const x=y.clone().cross(z)
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
  const tiltQ=new T.Quaternion().setFromAxisAngle(new V(1,0,0),-tilt)
  q.premultiply(tiltQ)
  const mouth=new V(0,.00023,.00116).applyMatrix4(head.matrixWorld).applyMatrix4(inv)
  const rest=new V(-.235+.11*give,point(chest).y-.21+.15*give+.014*sin(time*3),.36+.23*give)
  if(smoke)rest.x=-.18
  if(give)rest.applyAxisAngle(new V(0,1,0),give*T.MathUtils.clamp(passAngle,-1.5,1.5))
  const contact=cup.userData.contact.clone().applyQuaternion(tiltQ)
  const desired=rest.lerp(mouth.sub(contact),f)
  const wrist=l.Wrist
  function orient(){
   const parent=local.copy(inv).multiply(wrist.parent.matrixWorld)
   wrist.quaternion.setFromRotationMatrix(new T.Matrix4().extractRotation(parent)).invert().multiply(q)
   wrist.updateWorldMatrix(false,true)
  }
  function grasp(){
   if(smoke)return point(index).lerp(point(middle),.5)
   return point(palm).lerp(point(wrist),.21).addScaledVector(z.clone().applyQuaternion(tiltQ),drink||wrap?-.047:-.042)
  }
  orient()
  const goal=desired.clone().sub(grasp()).add(point(wrist))
  reach(l,goal.x,goal.y,goal.z,y)
  orient()
  cup.position.copy(grasp())
  cup.quaternion.copy(tiltQ).multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),PI))
 }
 let posed=false
 return {
  restore(){if(posed)for(const [b,q,p] of bones){b.quaternion.copy(q);b.position.copy(p)}posed=false},
  apply({seat,gesture:g,task,elapsed:t,flip=0,held,cup,gear,punch,combo,passAngle=0},time,air){
   const holding=cup?.visible&&held
   if(!seat&&!g&&!task&&!air&&!holding&&!gear&&!punch)return
   for(const [b,q,p] of bones){q.copy(b.quaternion);p.copy(b.position)}
   posed=true
   for(const b of fingers){
    const right=b.name.endsWith('R'),pinch=/^(Index|Middle)/.test(b.name),joint=Number(b.name.at(-2))
    if(task===1){
     const m=rollMotion(t)
     if(b.name.startsWith('Thumb'))b.rotation.set(-.38-.2*m.grip,(right?-1:1)*(.5+.26*m.turn),joint===1?.57:.05)
     else if(joint>1)b.rotateX(pinch?-.19-.7*m.grip+.09*m.twist:-.66-.42*m.grip)
    }else if((holding||gear)&&right){
     const smoke=held?.type==='smoke',wide=held?.type==='food'&&held.kind!=='durum'
     if(b.name.startsWith('Thumb')){
      b.rotation.set(...(joint===1?[-.33,-.54,.62]:joint===2?[-.51,.24,-.18]:[-.63,.16,-.08]))
     }else if(joint===1)b.rotation.set(.01,0,({Index:.172,Middle:.017,Ring:-.15,Pinky:-.30})[b.name.slice(0,-2)])
     else {
      const flex=smoke&&pinch?[0,0,.17,.20,.16]:smoke||gear?[0,0,1.26,1.42,.92]:wide?[0,0,.53,.84,.71]:[0,0,.82,1.06,.8]
      b.rotation.set(-flex[joint],0,smoke&&pinch&&joint===2?(b.name.startsWith('Index')?-.08:.08):0)
     }
    }
   }
   const tuck=Math.sin(Math.PI*flip)
   if(tuck){head.rotateX(.37*tuck);chest.rotateX(.32*tuck)}
   if(task===1){const m=rollMotion(t);head.rotateX(.3+.06*m.grip-.15*m.finish);chest.rotateX(.075*m.lift);head.rotateY(.08*sin(t*2))}
   else if(task===2)head.rotateX(.09-.17*inhale(t))
   else if(task===3){const f=sip(t);head.rotateX(-.42*f*(1+.15*sin(t*7)*f));chest.rotateX(-.12*f)}
   else if(task===4){const f=bite(t);head.rotateX(.06*f+.05*sin(t*14)*smooth(t,.4,.6)*(1-smooth(t,.9,1.1)))}
   else if(task===6){head.rotateX(.22+.06*sin(t*5));chest.rotateX(.12+.04*sin(t*5))}
   else if(g===4)head.rotateX(.25*sin(time*9))
   else if(g===5)head.rotateY(.48*sin(time*9))
   else if(g===2)chest.rotateZ(.22*sin(time*6))
   root.updateWorldMatrix(true,true);inv.copy(root.matrixWorld).invert()
   for(const l of limbs){
    const {s,UpperLeg:a,LowerLeg:b,Foot:c}=l
    if(seat||air){
     // The exported foot is an independent IK control parented to Root.
     const ankle=c.getWorldPosition(new V()).applyMatrix4(local.copy(b.matrixWorld).invert())
     const tilt=seat?seats[seat][3]-.417:0
     aim(a,b,new V(s*.1,seat?-tilt:(s>0?-.47:-1)*(1-tuck)+.49*tuck,seat?1:(s>0?.94:.16)+tuck*.79))
     aim(b,c,new V(0,-1,seat?.13:-.8-.55*tuck),ankle)
     c.position.copy(ankle).applyMatrix4(b.matrixWorld).applyMatrix4(local.copy(c.parent.matrixWorld).invert())
     c.updateWorldMatrix(false,true)
    }
    if(punch&&!seat&&!air&&s===(combo===1?-1:1)){
     // Keep the free fist up beside the cheek, without snapping on entry/exit.
     const weight=smooth(punch,0,.27)*(1-smooth(punch,.73,1))
     const target=point(l.Wrist).lerp(point(head).add(new V(s*.174,-.135,.10)),weight)
     const hand=point(l.Middle1).sub(point(l.Wrist)).normalize().lerp(new V(-s*.21,.77,.57),weight)
     reach(l,target.x,target.y,target.z,hand)
    }else if(task===1){
     const m=rollMotion(t)
     const dir=new V(-s*(.77+.11*m.turn),.31+.48*m.twist,.86)
     reach(l,s*.18,m.y,.30,dir.clone())
     const grip=point(find(s<0?'Index3R':'Index3L')),wrist=point(l.Wrist)
     const contact=new V(s*(.062-.012*m.press+.006*m.finish),m.y+.071+.011*s*m.twist,.41-.012*s*m.twist)
     const corrected=wrist.add(contact.sub(grip))
     reach(l,corrected.x,corrected.y,corrected.z,dir)
    }
    else if(holding&&s<0)gripPose(l,held,cup,t,task,time,passAngle)
    else if(task===2&&s<0){
     const f=inhale(t)
     reach(l,-.234+.105*f,1.115+.405*f,.292-.083*f,new V(.92,.52,.34))
    }else if(task===3&&s<0){
     const f=sip(t)
     reach(l,-.2+.17*f,1.1+.5*f,.3-.08*f,new V(.85,.6*f-.1,.4))
    }else if(task===4&&s<0){
     const f=bite(t)
     reach(l,-.2+.18*f,1.1+.42*f,.3-.04*f,new V(.8,.35*f,.5))
    }else if(task===8){
     reach(l,s*.24,1.5+.05*sin(time*4+s),.12)
    }else if(g===2)reach(l,s*.409,1.43+s*.26*sin(time*6),.216+.08*cos(time*6))
    else if(g===3)reach(l,s*(.176+.105*cos(time*12)),1.37,.349)
    else if(g===6)reach(l,-s*.129,1.24+.046*s,.246)
    else if(g===7&&s<0)reach(l,-.139,1.668,.186)
    else if(g===8)reach(l,s*.32,1.71+.075*sin(time*9),.12)
    else if(seat&&g!==1)reach(l,s*.194,1.093,.315)
    else if(air)reach(l,s*(.44-.225*tuck),1.25-.08*tuck,-.045+.411*tuck)
   }
  }
 }
}
// Sarma modeli: karton filtre (ağız ucu z=0), ağartılmamış koni, bükülmüş uç. left 0-1 boyu kısaltır.
export function jointModel(ctx,parent,light=false){
 const {group,tube,bulb}=ctx
 const g=group(parent),kraft='#c39a62',kraftDark='#a8814d'
 tube([0,0,.002],[0,0,-.03],.0066,'#eee2c3',g,.0068)
 tube([0,0,.0025],[0,0,.0005],.0045,'#9a7f55',g,.0047)
 const body=group(g,0,0,-.03)
 tube([0,0,0],[0,0,-.092],.0071,kraft,body,.0138)
 tube([0,0,-.02],[0,0,-.08],.0074,kraftDark,body,.0126).scale.set(1.004,1,.35)
 const tip=group(g,0,0,-.122)
 const twist=tube([0,0,0],[0,0,-.018],.0138,kraft,tip,.0035)
 const emberMat=new T.MeshBasicMaterial({color:0xff6e28})
 const ember=tube([0,0,.004],[0,0,-.005],.0142,emberMat,tip,.0136)
 const ash=tube([0,0,-.005],[0,0,-.015],.0132,'#8f8d86',tip,.0095)
 const glowMat=new T.MeshBasicMaterial({color:0xff7a2e,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending})
 const glow=bulb(0,0,-.002,.03,.03,.03,glowMat,tip);glow.castShadow=glow.receiveShadow=false
 const fire=light?new T.PointLight(0xff7a30,0,.9,2):null
 if(fire){fire.position.set(0,0,-.01);tip.add(fire)}
 const wisp=Array.from({length:5},()=>{const w=bulb(0,0,0,1,1,1,new T.MeshBasicMaterial({color:0xd8e6ed,transparent:true,depthWrite:false}),g);w.castShadow=false;return w})
 return {g,set(left=1,lit=false,t=0,f=0){
  const k=.22+.78*Math.max(0,Math.min(1,left))
  body.scale.z=k;tip.position.z=-.03-.092*k
  const r=.0071+(.0138-.0071)*k;tip.scale.set(r/.0138,r/.0138,1)
  twist.visible=!lit;ember.visible=ash.visible=glow.visible=lit
  const flick=.85+.15*Math.sin(t*31)*Math.sin(t*7)
  ember.material.color.setRGB(1,.18+.42*f,.03+.1*f)
  glow.scale.setScalar(.011*(.9+1.4*f)*flick);glow.material.opacity=(.35+.5*f)*(lit?1:0)
  if(fire)fire.intensity=lit?(.1+.6*f)*flick:0
  wisp.forEach((w,i)=>{
   const u=(t*.45+i/5)%1;w.visible=lit&&f<.3
   if(!w.visible)return
   w.position.set(tip.position.x+.02*Math.sin(u*9+i),tip.position.y+u*.22,tip.position.z-.01+.02*Math.cos(u*7))
   const s=.006+u*.03;w.scale.set(s,s*1.4,s);w.material.opacity=.22*(1-u);if(w.material.opacity<.008)w.visible=false
  })
 }}
}
export function prop(ctx,rig){
 const {group,tube,bulb,box}=ctx
 const holder=group(rig),mist=group(holder),sheet=group(holder)
 const joint=jointModel(ctx,holder,true),paper=joint.g
 const anchors=['R','L'].map(side=>'Index3'+side)
 let tips
 const strips=Array.from({length:12},(_,i)=>box(0,0,0,.173,.0016,.008,i===11?'#d3ae75':'#eee1be',0,sheet))
 const bits=Array.from({length:18},(_,i)=>bulb(-.071+i*.0084,.006,.009*sin(i*7),.006,.005,.006,i%3?'#65733d':'#a29555',sheet))
 sheet.name='RollSheet'
 const curls=Array.from({length:26},()=>{
  const m=new T.MeshBasicMaterial({color:0xd8e6ed,transparent:true,depthWrite:false})
  let w=bulb(0,0,0,1,1,1,m,mist);w.castShadow=w.receiveShadow=false
  return w
 })
 const sparks=Array.from({length:6},()=>{const o=bulb(0,0,0,.004,.004,.004,new T.MeshBasicMaterial({color:0xffb050,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),holder);o.castShadow=false;return o})
 return ({seat,task,elapsed:t,held},big)=>{
  holder.visible=task===1||task===2
  if(!holder.visible){joint.set(1,false,0,0);return}
  holder.position.y=sitOffset(seat)+(big?.03:0)
  sheet.visible=task===1;paper.visible=task===1;mist.visible=task===2
  sparks.forEach(o=>o.visible=false)
  if(task===1){
   const m=rollMotion(t),p=smooth(m.turn,.54,1)
   if(!tips)tips=anchors.map(name=>rig.getObjectByName(name))
   const center=new V(0,m.y+.05,-.415)
   if(tips.every(Boolean)){
    const [a,b]=tips.map(o=>holder.worldToLocal(o.getWorldPosition(new V())))
    center.lerpVectors(a,b,.5);center.y+=.017
   }
   sheet.visible=p<.99;paper.visible=p>.01
   sheet.position.copy(center);sheet.rotation.set(m.twist,0,.08*m.pulse)
   const bend=.05+5.45*m.turn+.64*m.lift,rad=.091/bend
   strips.forEach((leaf,i)=>{
    const angle=(i-5.5)*bend/12
    leaf.position.set(0,rad*(1-cos(angle)),rad*sin(angle))
    leaf.rotation.x=-angle
   })
   bits.forEach((b,i)=>{b.visible=i/18>p;b.position.z=.009*sin(i*7)*(1-m.turn);b.position.y=.006+.006*m.turn})
   joint.set(1,false,t,0)
   paper.position.copy(center);paper.position.x-=.081;paper.position.y+=.012
   paper.rotation.set(m.twist,-PI/2,.03*sin(t*9))
   paper.scale.set(1.38*p,1.38*p,1.36)
   return
  }
  const f=inhale(t),left=held?.left??1
  joint.set(left,false,t,f)
  paper.scale.setScalar(1.45)
  paper.position.set(.13-.116*f,1.202+.411*f,-.346+(.176-(big?.127:0))*f)
  paper.rotation.set(-.25+.125*f,-.225,.1)
  sparks.forEach((o,i)=>{
   const u=(t*1.3+i/6)%1
   o.visible=false
   o.position.set(paper.position.x-.02+.03*sin(i*9+t*5)*u,paper.position.y+.01+u*.12,paper.position.z-.17*left-.02*u)
   o.material.opacity=(1-u)*f
  })
  curls.forEach((w,i)=>{
   const exhale=i>=8,u=exhale?(t-1.5-(i-8)*.06)/1.7:(t*.9+i/8)%1
   w.visible=exhale&&u>=0&&u<1
   if(!w.visible)return
   if(exhale)w.position.set(.07*sin(u*6+i*.28)+u*.28,1.605+u*u*.62,-.19-.9*u-(big?.12:0))
   else w.position.set(paper.position.x+.055+.03*sin(7*u+t*4),paper.position.y-.02+u*.36,paper.position.z-.19*left-u*.07)
   const r=exhale?.045+u*.22:.014+u*.06
   w.scale.set(r*1.3,r,r*1.14)
   w.material.opacity=(exhale?.36:.24)*(1-u)**1.5
   if(w.material.opacity<.009)w.visible=false
  })
 }
}

