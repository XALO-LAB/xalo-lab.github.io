
import {unpackItem} from './items.js'
import * as T from './three.js'
export const coats=['#df5725','#168778','#417cd9','#bb4972','#9657ce','#e29d31','#23252b','#f2efe8','#7d1f3a','#6f7442','#1f2f55','#c99a2e']
const tones=['Turuncu','Yeşil','Mavi','Pembe','Mor','Sarı','Antrasit','Krem','Bordo','Haki','Lacivert','Karamel']
const solo=crypto.randomUUID()
const styleKeys=['gender','cut','beard','style','skin','hair','hat','glasses','coat','pants','detail','height','build']
const styleFrom=values=>Object.fromEntries(styleKeys.map((key,i)=>[key,values[i]]))
export function party($,hooks){
 const panel=$('party'),status=$('partyNote'),input=$('roomCode'),nick=$('nickname')
 let lobby=null,peers=new Map(),players=[],channel=0,joining=false,busy=false,timer=0,entered=false,syncing=false,failed=0
 let palette=Math.floor(Math.random()*coats.length),lastCode='',lights=[],delay=180,previousMode='intro'
 const fragment=()=>new URLSearchParams(location.hash.slice(1)).get('oda')?.toUpperCase().slice(0,8)||''
 let handshake=null,attack=false,outfit=null
 const headers=()=>lobby?{'x-guest':lobby.token}:{'x-solo':solo}
 async function call(body,session=lobby,quick=false){
  const opening=body.action==='create'||body.action==='join'
  const controller=new AbortController()
  let cancelled=false,slow,timedOut=false
  if(opening){
   handshake=()=>{cancelled=true;controller.abort()}
   slow=setTimeout(()=>{status.textContent='İlk bağlantı biraz uzun sürüyor. İptal etmek için pencereyi kapatabilirsin.'},4500)
  }
  const timer=setTimeout(()=>{timedOut=true;controller.abort()},opening?32000:12000)
  try{
   let res=await fetch('/api/room',{method:'POST',cache:'no-store',keepalive:quick,headers:{'Content-Type':'application/json','X-Kartal':'room',...(session?{'X-Guest':session.token}:{})},body:JSON.stringify({...body,code:session?.code||body.code}),signal:controller.signal})
   let data=await res.json().catch(()=>null)
   if(!data||!res.ok)throw Object.assign(Error(data?.error||'Sunucudan beklenmeyen yanıt geldi ('+res.status+').'),{status:res.status})
   if(cancelled){if(data.token)call({action:'leave'},data,true).catch(()=>{});throw Error('İptal edildi.')}

   return data
  }catch(e){
   if(cancelled)throw Error('İşlem iptal edildi.')
   if(timedOut)throw Error('Bağlantı zaman aşımına uğradı. Tekrar dene.')
   if(!e.status)throw Error('Bağlantı kesildi. İnternetini kontrol edip tekrar dene.')
   throw e
  }finally{clearTimeout(timer);clearTimeout(slow);if(opening)handshake=null}
 }
 function view(join){
  joining=!!join
  $('codePanel').hidden=!joining;input.required=joining
  $('enterTab').classList.toggle('chosen',joining);$('createTab').classList.toggle('chosen',!joining)
  $('sendRoom').textContent=joining?'Odaya katıl':'Oda kur'
  status.textContent=''
 }
 function drawColors(){
  Array.from($('tones').children).forEach((b,i)=>{b.classList.toggle('chosen',i===palette);b.setAttribute('aria-pressed',String(i===palette))})
 }
 coats.forEach((c,i)=>{
  const b=document.createElement('button');b.type='button';b.title=tones[i];b.setAttribute('aria-label',tones[i]);b.style.background=c
  b.onclick=()=>{palette=i;drawColors()};$('tones').append(b)
 })
 drawColors()
 function fill(){
  $('joinSettings').hidden=!!lobby;$('openRoom').hidden=!lobby
  $('customize').hidden=!!lobby
  $('roomTitle').textContent=lobby?'Odan hazır':'Birlikte oyna'
  $('groupText').textContent=lobby?'Odam ve davet':'Birlikte oyna'
  if(document.body.dataset.page==='intro')$('playLabel').textContent=lobby?'Oyuna katıl':'Tek başına'
  $('rosterText').textContent=lobby?(failed?'Bağlanıyor…':(players.length||1)+'/8'):'Oda'
  if(!lobby)return
  $('inviteCode').textContent=lobby.code
  $('population').textContent=(players.length||1)+' / 8'
  $('playRoom').textContent=entered?'Oyuna dön':'Oyuna katıl'
  let sig=players.map(p=>p.pid+p.pose[8]).join()
  if(sig!==lastCode){
   lastCode=sig;$('members').replaceChildren()
   for(let p of players){
    let line=document.createElement('div'),left=document.createElement('span'),right=document.createElement('span'),dot=document.createElement('em')
    line.className='guest';dot.style.background=coats[p.coat]
    left.append(dot,document.createTextNode(p.name+(p.pid===lobby.pid?' (sen)':'')))
    right.textContent=p.pose[8]?'Gönen':'Kartal';line.append(left,right);$('members').append(line)
   }
  }
 }
 function open(){
  if(panel.open)return
  previousMode=hooks.freeze()
  if(!lobby){input.value=fragment();view(!!input.value)}
  fill();status.textContent='';panel.showModal()
  if(!lobby)nick.focus()
 }
 function close(play){
  if(busy)handshake?.()
  if(lobby&&!entered&&previousMode==='play')play=true
  panel.close()
  if(play)launch()
  else hooks.restore(previousMode)
 }
 function launch(){
  hooks.play(lobby&&!entered?Math.max(0,players.findIndex(p=>p.pid===lobby.pid)):-1)
  if(lobby)entered=true
 }
 function drop(p){hooks.remove(p.actor);p.tag.remove()}
 function leave(expired=false){
  const old=lobby;if(!old)return
  clearTimeout(timer);lobby=null;ack='';flush=0;attack=false;outfit=null;channel++;lights=[];syncing=false;entered=false;failed=0;players=[];lastCode=''
  for(let p of peers.values())drop(p)
  peers.clear();history.replaceState(null,'',location.pathname+location.search)
  if(!expired)call({action:'leave'},old,true).catch(()=>{})
  hooks.change(null);input.value=old.code;view(expired);fill()
  if(expired){status.textContent='Oturum sona erdi.';hooks.notify('Oturum sona erdi. R ile yeniden katıl.')}
 }
 function sample(all,now){
  const keep=new Set()
  for(let data of all){
   if(data.pid===lobby.pid)continue
   keep.add(data.pid)
   let p=peers.get(data.pid)
   const look=(data.style?data.style.join(','):styleKeys.map(k=>data.appearance[k]).join(','))+(data.bak?JSON.stringify(data.bak):'')
   if(data.style&&look!==p?.look)data.appearance={...styleFrom(data.style),...(data.bak?{v2:data.bak}:{})}
   if(!p){
    let tag=document.createElement('span'),dot=document.createElement('em')
    tag.className='peerName';dot.style.background=coats[data.coat];tag.append(dot,document.createTextNode(data.name));$('names').append(tag)
    p={tag,actor:hooks.create(data.appearance),history:[],pose:data.pose,name:data.name}
    tag.hidden=true;p.actor.object.visible=false
    peers.set(data.pid,p);hooks.notify(data.name+' katıldı.')
   }
   if(p.look&&p.look!==look){hooks.remove(p.actor);p.actor=hooks.create(data.appearance);p.tag.firstChild.style.background=coats[data.coat]}
   p.look=look
   p.combat=data
   hooks.dirt(p.actor.object,!!data.dirty&&data.hp>0)
   const label=data.name+' · '+Math.ceil(data.hp)
   if(p.tag.lastChild.textContent!==label)p.tag.lastChild.textContent=label
   let sample=data.pose
   if(p.history.at(-1)?.stamp!==data.seen){
    if(sample[9]!==p.pose[9]||sample[8]!==p.pose[8]||Math.hypot(p.pose[0]-sample[0],p.pose[2]-sample[2])>4.3)p.history=[]
    p.history.push({time:performance.now()-Math.min(400,Math.max(0,now-data.seen)),stamp:data.seen,pose:sample})
    if(p.history.length>7)p.history.shift()
    p.pose=sample
   }
  }
  for(let [id,p]of peers)if(!keep.has(id)){hooks.notify(p.name+' ayrıldı.');drop(p);peers.delete(id)}
 }
 let ack='',delivering=false,flush=0
 function refresh(){if(lobby&&!syncing&&!delivering){clearTimeout(timer);sync()}}
 function nearby(){
  if(!lobby)return null
  const a=hooks.pose()
  let best=Infinity,chosen
  for(const [pid,p] of peers){
   const b=p.pose,dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)
   if(!p.combat.hp||b[8]!==a[8]||(!b[21]&&!b[22])||b[11]||d>2.22||Math.abs(a[1]-b[1])>.83||performance.now()-p.history.at(-1)?.time>2900)continue
   if(hooks.blocked(new T.Vector3(...a.slice(0,3)),new T.Vector3(...b.slice(0,3)),a[8]))continue
   const yaw=Math.atan2(-dx,-dz),score=d+.9*(1-Math.cos(yaw-a[3]))
   if(score<best){best=score;chosen={pid,name:p.name,yaw,canGift:!!b[21],item:unpackItem(b),serial:b[22]}}
  }
  return chosen
 }
 async function give(body){
  const session=lobby
  if(!session||delivering)throw Error('Oda bağlantısı yok.')
  delivering=true
  try{
   while(syncing&&session===lobby)await new Promise(resolve=>setTimeout(resolve,30))
   if(session!==lobby)throw Error('Oda kapandı.')
   if(body.action!=='cancel')await call({action:'sync',pose:hooks.pose(),ack},session)
   try{return await call(body,session)}catch(e){if(e.status&&e.status<500)throw e;return await call(body,session)}
  }finally{delivering=false;if(lobby){clearTimeout(timer);timer=setTimeout(sync,60)}}
 }
 async function sync(){
  if(!lobby||syncing||delivering)return
  const rev=channel,pose=hooks.pose(),toggle=lights.shift(),drain=flush;flush=0
  syncing=true
  let begin=performance.now()
  try{
   const strike=attack;attack=false
   const appearance=outfit||undefined
   const needs=hooks.vitals()
   let data=await call({action:'sync',pose,toggle,appearance,attack:strike,ack,flush:drain,compact:true,...needs})
   if(channel!==rev)return
   hooks.offer(data.offer,lobby.pid,data.now)
   if(data.parcel&&hooks.receive(data.parcel,data.now))ack=data.parcel.id
   else if(!data.parcel)ack=''
   if(outfit===appearance)outfit=null
   players=data.players;failed=0
   hooks.roomState(data,lobby.pid,needs)
   if(pose[9]&&players.find(p=>p.pid===lobby.pid)?.pose[9]!==pose[9])hooks.denied(pose[9])
   hooks.combat(players.find(p=>p.pid===lobby.pid),data.victim);sample(players,data.now);hooks.lamps(data.lights);fill()
  }catch(e){
   if(channel!==rev)return
   if(e.status===410||e.status===401)return leave(true)
   failed++;fill()
  }finally{
   if(channel===rev){
    syncing=false
    let interval=failed?Math.min(4000,650*failed):document.hidden?4300:lights.length?30:attack?25:players.length>1?160:500
    delay=interval
    timer=setTimeout(sync,Math.max(25,interval-(performance.now()-begin)))
   }
  }
 }
 function sendLamp(n){
  if(!lobby)return
  lights.push(n);if(!syncing){clearTimeout(timer);sync()}
 }
 function render(dt,cam,time,garden,show){
  if(!lobby)return
  cam.updateMatrixWorld()
  const clock=performance.now()-Math.min(290,delay+48)
  for(let q of peers.values()){
   const a=q.actor.object,h=q.history
   if(!h.length)continue
   while(h.length>2&&h[1].time<=clock)h.shift()
   const first=h[0],last=h[1]||first,t=Math.max(0,Math.min(1.18,(clock-first.time)/Math.max(1,last.time-first.time)))
   const A=first.pose,B=last.pose,lerp=i=>A[i]+(B[i]-A[i])*t
   a.visible=show&&!!B[8]===garden
   q.tag.hidden=true
   q.actor.shade.visible=false
   if(!a.visible)continue
   a.scale.setScalar(B[24]||1)
   a.position.set(lerp(0),B[8]?lerp(1):Math.max(0,lerp(1)),lerp(2))
   if(a.position.distanceTo(cam.position)<.6){a.visible=false;continue}
   q.actor.shade.visible=true
   q.actor.shade.position.set(a.position.x,(hooks.gnd?.(a.position.x,a.position.z)||0)+.012,a.position.z)
   q.actor.shade.scale.setScalar(1+Math.max(0,a.position.y-(hooks.gnd?.(a.position.x,a.position.z)||0))*.37)
   let r=B[3]-A[3]
   a.rotation.y=A[3]+Math.atan2(Math.sin(r),Math.cos(r))*t
   const phase=A[14]||0,end=B[14]||0
   const flip=phase||end?Math.min(1,phase+((end||1)-phase)*t):0
   if(q.combat.hurt&&q.combat.hurt!==q.hurtAt){const first=q.hurtAt===undefined;q.hurtAt=q.combat.hurt;if(!first){const me=hooks.pose(),dx=a.position.x-me[0],dz=a.position.z-me[2],d=Math.hypot(dx,dz);q.hitDir=d<3.4&&d>.01?{x:dx/d,z:dz/d}:null;q.hitPow=Math.min(1.8,.8+(q.hpWas-q.combat.hp||10)/22)}}q.hpWas=q.combat.hp
   q.actor.animate(dt,time,lerp(4),lerp(5),GONENCIYIZ_CANLI.havada(q,a.position.y),lerp(6),0,B[7],{...q.combat,flip,hitDir:q.hitDir,hitPow:q.hitPow,seat:B[9],gesture:B[10],task:B[11],elapsed:A[11]===B[11]?lerp(12):B[12],held:unpackItem(B),passAngle:B[23],combo:q.combat.pose[18],dur:q.combat.pose[19],fall:B[20],lie:B[11]===7,gear:B[13]?0:q.combat.gear,...GONENCIYIZ_CANLI.uygula(q,dt)});GONENCIYIZ_CANLI.arac(q,dt)
   let v=a.position.clone();v.y+=2.22*(B[24]||1)
   if(v.distanceTo(cam.position)>23||hooks.blocked(cam.position,v,garden))continue
   v.project(cam)
   if(v.z>1||v.z<0||Math.abs(v.x)>.95||Math.abs(v.y)>.94)continue
   q.tag.hidden=false;q.tag.style.transform='translate('+((v.x+1)*innerWidth/2)+'px,'+((1-v.y)*innerHeight/2)+'px) translate(-50%,-100%)'
  }
 }
 $('meet').onsubmit=async e=>{
  e.preventDefault()
  if(busy||lobby)return
  busy=true;$('sendRoom').disabled=true;status.textContent='Bağlanıyor…'
  $('createTab').disabled=$('enterTab').disabled=true
  try{
   const data=await call({action:joining?'join':'create',code:input.value.trim().toUpperCase(),name:nick.value.trim(),coat:palette,appearance:hooks.profile().appearance,pose:hooks.pose()})
   lobby={code:data.code,token:data.token,pid:data.pid};channel++;players=data.players
   status.textContent='';hooks.change({...hooks.profile().appearance,coat:data.coat});sample(players,data.now)
   history.replaceState(null,'','#oda='+data.code)
   fill();sync()
  }catch(e){status.textContent=e.message}
  finally{busy=false;$('createTab').disabled=$('enterTab').disabled=$('sendRoom').disabled=false}
 }
 async function copy(link){
  if(!lobby)return
  const txt=link?location.origin+location.pathname+'#oda='+lobby.code:lobby.code
  try{await navigator.clipboard.writeText(txt);status.textContent=link?'Davet bağlantısı kopyalandı.':'Kod kopyalandı.'}
  catch{status.textContent=txt;status.style.userSelect='text'}
 }
 $('copyCode').onclick=()=>copy(false);$('share').onclick=()=>copy(true)
 $('cancelRoom').onclick=()=>close(false);panel.oncancel=e=>{e.preventDefault();close(false)}
 $('playRoom').onclick=()=>close(true);$('leaveRoom').onclick=()=>{leave();status.textContent='Odadan ayrıldın.'}
 $('createTab').onclick=()=>view(false);$('enterTab').onclick=()=>view(true)
 $('friends').onclick=$('roster').onclick=open
 window.addEventListener('pagehide',()=>{if(lobby)call({action:'leave'},lobby,true).catch(()=>{})})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&lobby&&!syncing){clearTimeout(timer);sync()}})
 if(fragment()&&!location.search.includes('profil'))requestAnimationFrame(open)
 return {open,launch,nearby,give,refresh,flush(n){flush=n;refresh()},roster:()=>players.map(p=>({pid:p.pid,name:p.name+(p.pid===lobby?.pid?' (sen)':'')})),
  identity(prof){if(lobby)return;nick.value=prof.name;palette=prof.appearance.coat;drawColors()},
  dress(a){if(lobby)outfit=a},punch(){if(!lobby)return;attack=true;if(!syncing){clearTimeout(timer);sync()}},headers,render,sendLamp,active:()=>!!lobby,isOpen:()=>panel.open,arkadaslar:()=>peers,positions:()=>Array.from(peers.values(),q=>q.pose)}
}

