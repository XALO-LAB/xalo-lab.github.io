
import {rollMotion} from './rhythm.js'
import {inhale,sip,bite,seats} from './social.js'
import * as T from './three.js'
import {mergeGeometries} from './BufferGeometryUtils.js'

export function skater({hero,group,mesh,box,bulb,tube,gpu,coat='#df5725',skin,hair,pants,customize,style}){
 const {PI,sin,cos,abs,max,min}=Math
 const shadow='#392c36',zip='#fad591',wool='#ffc586',cream='#ffefcf',navy='#172d3d',jeans=pants,cap='#164448',glove=skin
 const hips=group(hero,0,.91,0),body=group(hips,0,.014,0),head=group(body,0,.662,-.012),pairs=[]
 function oval(part,x,y,z,w,h,d,k){return bulb(x,y,z,w,h,d,k,part)}
 function block(o,x,y,z,w,h,d,k,r=.017){return box(x,y,z,w,h,d,k,r,o)}
 function taper(o,x,y,z,r,h,t,k,flat=1){let obj=mesh(new T.CylinderGeometry(t,r,h,14),k,x,y,z,o);obj.scale.z=flat;return obj}
 block(hips,0,-.02,0,.461,.226,.302,navy,.089)
 block(body,0,.281,.003,.562,.578,.371,coat,.103)
 block(body,0,.04,.001,.528,.095,.351,shadow,.04)
 block(body,0,.042,.002,.53,.021,.355,zip,.009)
 oval(body,0,.563,0,.264,.101,.167,shadow)
 oval(body,0,.558,.111,.288,.115,.138,coat)
 oval(body,0,.532,.139,.251,.088,.113,shadow)
 taper(body,0,.651,-.008,.115,.202,.111,skin)
 block(body,0,.298,-.187,.022,.513,.012,navy,0);block(body,0,.451,-.203,.027,.061,.012,zip)
 block(body,-.138,.379,-.19,.117,.112,.018,cream,.009)
 block(body,-.139,.378,-.202,.064,.067,.009,cap)
 for(let s of [-1,1]){
  block(body,s*.178,.189,-.188,.027,.154,.012,shadow).rotation.z=-s*.46
  tube([s*.099,.567,-.146],[s*.112,.414,-.202],.009,cream,body)
 }
 // The jacket number and crest are a single embroidered panel.
 let patch=document.createElement('canvas');patch.width=384;patch.height=384
 let c=patch.getContext('2d')
 c.fillStyle=coat;c.fillRect(0,0,384,384);c.textAlign='center'
 c.font='bold 40px sans-serif';c.fillStyle=cream;c.fillText('K A R T A L',192,57)
 c.lineWidth=17;c.strokeStyle=shadow;c.font='900 265px sans-serif';c.strokeText('34',192,284);c.fillText('34',192,284)
 c.lineWidth=8;c.strokeStyle=zip
 for(let j=0;j<2;j++){c.beginPath();for(let i=61;i<=323;i++)c.lineTo(i,321+j*18+6*sin(i*.095));c.stroke()}
 let map=new T.CanvasTexture(patch);map.colorSpace=T.SRGBColorSpace
 let badge=mesh(new T.PlaneGeometry(.349,.349),new T.MeshLambertMaterial({map}),0,.294,.190,body);badge.castShadow=false
 // Profile, curls and a five-panel cap
 oval(head,0,.145,0,.208,.239,.204,skin)
 block(head,0,.097,-.055,.341,.238,.287,skin,.094)
 let eyes=[]
 for(let s of [-1,1]){
  oval(head,s*.197,.107,-.012,.042,.064,.034,skin)
  oval(head,s*.205,.107,-.034,.022,.033,.014,'#b65c43')
  let eye=group(head,s*.079,.123,-.199)
  oval(eye,0,0,0,.021,.026,.01,hair);oval(eye,.004,.01,-.009,.007,.007,.004,cream)
  eyes.push(eye);block(head,s*.079,.174,-.202,.07,.014,.014,hair,.006).rotation.z=.09*s
 }
 oval(head,0,.084,-.204,.03,.028,.023,'#c66e47')
 tube([-.041,.04,-.194],[.035,.043,-.194],.008,hair,head)
 for(let s of [-1,1]){
  let arm=group(body,s*.303,.477,.005),elbow=group(arm,0,-.292,.002),leg=group(hips,s*.132,-.034,0),shin=group(leg,0,-.386,0),foot=group(shin,0,-.36,0)
  oval(arm,0,-.022,0,.117,.121,.149,coat)
  taper(arm,0,-.151,0,.097,.253,.118,coat,1.16)
  for(let j=0;j<2;j++)taper(arm,0,-.114-.045*j,0,.118-.004*j,.022,.12-.004*j,cream,1.16)
  oval(elbow,0,0,0,.098,.106,.117,coat)
  taper(elbow,0,-.126,0,.079,.269,.103,coat,1.1)
  taper(elbow,0,-.249,0,.073,.068,.079,shadow,1.13)
  taper(elbow,0,-.261,0,.077,.016,.078,zip,1.13)
  if(s<0){taper(elbow,0,-.307,0,.079,.049,.079,navy);block(elbow,-.078,-.3,.001,.023,.068,.073,'#43636a')}
  oval(elbow,0,-.354,0,.066,.096,.075,glove)
  const thumb=group(elbow,-s*.048,-.351,-.049),digits=[];oval(thumb,0,0,0,.03,.063,.029,skin)
  for(let j=0;j<4;j++){const d=group(elbow,s*.017,-.381+abs(j-1.5)*.007,(j-1.5)*.029);digits.push(d);oval(d,0,-.032,0,.038,.047,.018,skin)}
  oval(leg,0,-.039,0,.125,.132,.153,navy)
  taper(leg,0,-.203,0,.103,.329,.125,jeans,1.23)
  block(leg,.102*s,-.206,.024,.072,.163,.168,navy,.026)
  block(leg,.128*s,-.161,.024,.036,.057,.171,jeans,.013)
  block(leg,.147*s,-.16,.061,.008,.02,.025,zip,.002)
  oval(shin,0,.016,0,.103,.117,.126,jeans)
  taper(shin,0,-.163,0,.075,.31,.109,jeans,1.13)
  taper(shin,0,-.288,0,.086,.068,.093,navy,1.11)
  taper(shin,0,-.342,0,.074,.058,.074,cream)
  block(foot,0,-.037,-.05,.198,.138,.344,cream,.05)
  block(foot,0,-.038,.04,.2,.156,.174,cap,.047)
  block(foot,0,-.102,-.052,.214,.052,.365,'#ecbd8b',.021)
  block(foot,0,-.081,-.051,.215,.032,.367,cream,.014)
  block(foot,s*.098,-.017,-.043,.012,.036,.147,coat,.004).rotation.x=.3
  for(let j=0;j<3;j++)block(foot,0,.032,-.065-j*.032,.104,.013,.012,'#b0afa6',.005)
  digits[0].name='Index3'+(s>0?'R':'L')
  pairs.push({arm,elbow,leg,shin,foot,s,thumb,digits})
 }
 const anchor=group(head,0,.124,-.011)
 anchor.scale.setScalar(1.19)
 if(style.gender)head.scale.set(1.018,1,.98)
 customize(anchor,group(body,0,.318,0),group(pairs[1].elbow,-.055,-.4,0),true)
 // One vertex-coloured mesh per bone. The joint transforms stay independent.
 let cloth=new T.MeshStandardMaterial({roughness:.82,vertexColors:true})
 function bind(g){
  let shapes=[]
  for(let m of [...g.children]){
   if(m.isGroup){bind(m);continue}
   if(!m.isMesh||m.material.map)continue
   m.updateMatrix();let geom=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   geom.applyMatrix4(m.matrix);geom.deleteAttribute('uv')
   let arr=new Float32Array(geom.attributes.position.count*3)
   for(let i=0;i<arr.length;i+=3)m.material.color.toArray(arr,i)
   geom.setAttribute('color',new T.BufferAttribute(arr,3));shapes.push(geom);g.remove(m);m.geometry.dispose()
  }
  if(shapes.length)mesh(mergeGeometries(shapes),cloth,0,0,0,g)
 }
 bind(hips)
 let step=0,motion=0,run=0,leap=0,lean=0,side=0
 return function animate(dt,time,speed,vy,air,land,turn,wave,punch,k,dead,{seat,task,gesture:g,elapsed:t,flip=0,combo=1,cup,held}){
  const blend=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k))
  motion=blend(motion,min(1,speed/2.3),15);run=blend(run,max(0,min(1,(speed-3)/2.7)),10)
  lean=blend(lean,turn,10);leap=blend(leap,air?1:0,air?19:24);side=blend(side,wave>0?1:0,10)
  step+=speed*dt*(3.86-1.18*run)
  let gait=motion*(1-leap),bend=max(0,land)*.125,swing=sin(step),breath=sin(time*2.61)*(1-motion)
  hips.position.y=.91+(.035+.031*run)*gait*(.5-abs(swing))-bend-.048*leap
  hips.rotation.z=lean*.077*motion
  body.position.y=.014+breath*.008
  body.rotation.x=-.04*motion-.157*run-.09*leap-bend*1.6
  body.rotation.y=.158*swing*gait+.048*breath
  head.rotation.y=-body.rotation.y*.7+.28*sin(time*.73)*(1-motion)+lean*.43
  head.rotation.x=.076*run+.036*breath+.038*leap
  if(seat)hips.position.y=seats[seat][3]+.14
  if(g===4)head.rotation.x+=.31*sin(time*9)
  if(g===5)head.rotation.y+=.46*sin(time*9)
  if(g===2)hips.rotation.z+=.16*sin(time*6)
  if(task===1){head.rotation.x=-.34+.13*rollMotion(t).finish;head.rotation.y=.06*sin(t*2)}
  if(task===3)head.rotation.x=.42*sip(t)
  for(let eye of eyes)eye.scale.y=sin(time*1.76)>.993?.14:1
  for(let {arm,elbow,leg,shin,foot,s} of pairs){
   let v=s*swing*gait,lift=max(0,s*cos(step))*gait,flex=lift*(.84+run*.68)
   leg.rotation.x=v*(.56+run*.34)+.43*flex+bend*3.85+leap*(s>0?.98:.019)
   leg.rotation.z=s*(.027+leap*.113)
   shin.rotation.x=-flex-.074-7.4*bend-leap*(s>0?.91:1.14)
   foot.rotation.x=-(leg.rotation.x+shin.rotation.x)*(1-leap)*.71-.3*lift+leap*.21
   arm.rotation.x=-v*(.55+run*.48)-.16-.32*run-s*.56*leap
   arm.rotation.z=s*(.12+.038*breath+.32*leap+.092*run)
   elbow.rotation.x=.22+.16*gait+.8*run+.63*leap+.15*v
   if(punch&&!k&&combo===3&&s>0){
    const e=sin(Math.PI*min(1,punch<.62?punch*.5/.62:.5+(punch-.62)*.5/.38))
    leg.rotation.x=1.66*e;shin.rotation.x=-.95*e*(1-e);foot.rotation.x=-.57*e
   }else if(punch&&(!k&&combo!==3&&s===(combo===2?1:-1)||k&&s>0)){
    let extension=Math.sin(Math.PI*Math.pow(punch,1.12))
    arm.rotation.x=extension*(k===2?2.1:1.47)
    arm.rotation.z=-s*.24+(k===1?.44:0)*extension
    elbow.rotation.x=extension*.32
    body.rotation.y+=s*.42*extension
   }
   elbow.rotation.z=0
   if(flip){
    const tuck=sin(PI*flip)
    leg.rotation.x=leg.rotation.x*(1-tuck)+2.09*tuck
    shin.rotation.x=shin.rotation.x*(1-tuck)-2.2*tuck
    arm.rotation.x=arm.rotation.x*(1-tuck)+.77*tuck
   }
   if(seat){leg.rotation.x=1.47;shin.rotation.x=-1.5;foot.rotation.x=0;elbow.rotation.x=1.14}
   if(g===2||g===8){arm.rotation.z=s*(g===2?1.3+.7*s*sin(time*6):2.46);elbow.rotation.x=.47+.27*cos(time*9)}
   if(g===3||g===6){arm.rotation.x=1;arm.rotation.z=-s*.27;elbow.rotation.x=.82;elbow.rotation.z=-s*(g===3?.58+.22*sin(time*12):1.48)}
   if(g===7&&s<0){arm.rotation.z=-1.85;elbow.rotation.z=-2.27;elbow.rotation.x=1.5}
   const hand=pairs[s>0?1:0]
   if(task===1){
    const m=rollMotion(t)
    arm.rotation.x=.19+.14*m.lift;arm.rotation.z=-.58*s
    elbow.rotation.x=1.29+.22*m.lift+.09*m.pulse+.22*m.finish+.12*s*m.twist
    elbow.rotation.z=-s*(.245+.09*m.lift+.045*m.turn+.044*m.press-.02*m.finish)
    hand.thumb.rotation.z=-s*(.38+.43*m.grip)
    hand.digits.forEach((d,i)=>d.rotation.z=-s*(i<2?.17+.65*m.grip:.91))
    continue
   }
   if(s<0){hand.thumb.rotation.z=0;hand.digits.forEach(d=>d.rotation.z=0)}
   if(s>0){
    const {digits,thumb}=pairs[1],holding=cup?.visible
    thumb.rotation.z=holding||k?-.62:0
    digits.forEach((d,i)=>{d.rotation.z=holding&&held.type==='smoke'&&i<2?-.06:holding||k?-1.04:punch?-1.35:0})
    if(holding){
     const f=task===3?sip(t):task===4?bite(t):task===2?inhale(t):0
     const pass=task===11?T.MathUtils.smoothstep(t,0,.4):0
     const angle=f*(held.type==='drink'?1.68:held.kind==='durum'?.97:0)
     cup.rotation.x=angle
     hero.updateWorldMatrix(true,true)
     const v=(o,x=0,y=0,z=0)=>hero.worldToLocal(o.localToWorld(new T.Vector3(x,y,z)))
     const mouth=v(head,0,.04,-.217),contact=cup.userData.contact.clone()
     contact.z*=-1;contact.applyQuaternion(cup.quaternion)
     const goal=new T.Vector3(.24-.1*pass,v(body).y+.23+.17*pass,-.37-.21*pass).lerp(mouth.sub(contact),f)
     const anchor=held.type==='smoke'?new T.Vector3(0,-.427,-.029):new T.Vector3(-.072,-.407,0)
     const a=v(arm),dir=goal.clone().sub(a),r=T.MathUtils.clamp(dir.length(),.14,.698)
     dir.normalize()
     const h=(.292**2+r*r-anchor.lengthSq())/(2*r),pole=new T.Vector3(.7,-1,.42)
     pole.addScaledVector(dir,-pole.dot(dir)).normalize()
     const elbowGoal=a.addScaledVector(dir,h).addScaledVector(pole,Math.sqrt(Math.max(0,.292**2-h*h)))
     function aim(b,axis,target){
      const local=b.parent.worldToLocal(hero.localToWorld(target.clone())).sub(b.position).normalize()
      b.quaternion.setFromUnitVectors(axis.clone().normalize(),local)
      b.updateWorldMatrix(false,true)
     }
     aim(arm,elbow.position,elbowGoal);aim(elbow,anchor,goal)
     cup.position.copy(v(elbow,...anchor.toArray()))
    }
   }
   if(s<0&&(!g||g===1)){arm.rotation.z-=1.92*side;elbow.rotation.z=-(1.13+.43*sin(time*11))*side}
  }
 }
}

