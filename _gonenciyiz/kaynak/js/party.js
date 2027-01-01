
import {unpackItem} from './items.js'
import * as T from './three.js'
import {net,end} from './net.js'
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
  $('partyPvp').hidden=!lobby
  $('partyPvp').textContent='PvP maçı';$('share').hidden=location.protocol==='file:' // dosyadan açılan oyunun bağlantısı başkasında çalışmaz
  $('joinSettings').hidden=!!lobby;$('openRoom').hidden=!lobby
  $('customize').hidden=!!lobby
  $('roomTitle').textContent=lobby?'Odan hazır':'Birlikte oyna'
  $('groupText').textContent=lobby?'Odam ve davet':'Birlikte oyna'
  $('share').hidden=$('copyCode').hidden=lobby?.solo;if(lobby?.solo)$('roomTitle').textContent='Botlarla oyun'
  if(document.body.dataset.page==='intro')$('playLabel').textContent=lobby?'Oyuna katıl':'Tek başına'
  $('rosterText').textContent=lobby?(failed?'Bağlanıyor…':(players.filter(p=>!p.bot).length||1)+(lobby.solo?'':'/8')):'Oda'
  if(!lobby)return
  $('inviteCode').textContent=lobby.code
  $('population').textContent=(players.filter(p=>!p.bot).length||1)+(lobby.solo?'':' / 8')
  $('playRoom').textContent=entered?'Oyuna dön':'Oyuna katıl'
  let sig=players.map(p=>p.pid+p.pose[8]).join()
  if(sig!==lastCode){
   lastCode=sig;$('members').replaceChildren()
   for(let p of players){
    let line=document.createElement('div'),left=document.createElement('span'),right=document.createElement('span'),dot=document.createElement('em')
    line.className='guest';dot.style.background=coats[p.coat]
    left.append(dot,document.createTextNode(p.name+(p.pid===lobby.pid?' (sen)':'')))
    right.textContent=(p.bot?'Bot':p.pose[8]?'Gönen':'Kartal');line.append(left,right);$('members').append(line)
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
  if(expired&&net.mode)end()
  clearTimeout(timer);lobby=null;ack='';flush=0;attack=false;outfit=null;channel++;lights=[];syncing=false;entered=false;failed=0;players=[];lastCode=''
  for(let p of peers.values())drop(p)
  peers.clear();history.replaceState(null,'',location.pathname+location.search)
  if(!expired)call({action:'leave'},old,true).catch(()=>{})
  hooks.change(null);input.value=old.code;view(expired);fill()
  if(expired){const m=typeof expired==='string'?expired:'Oturum sona erdi.';status.textContent=m;hooks.notify(m+' R ile yeni oda.',3200)}
 }
 function sample(all,now){
  const keep=new Set()
  for(let data of all){
   if(data.pid===lobby.pid)continue
   keep.add(data.pid)
   let p=peers.get(data.pid)
   const look=net.mode?JSON.stringify(data.appearance):data.style?data.style.join(','):styleKeys.map(k=>data.appearance[k]).join(',')
   if(data.style&&look!==p?.look)data.appearance=styleFrom(data.style)
   if(!p){
    let tag=document.createElement('span'),dot=document.createElement('em')
    tag.className='peerName';dot.style.background=coats[data.coat];tag.append(dot,document.createTextNode(data.name));$('names').append(tag)
    p={tag,actor:hooks.create(data.appearance),history:[],pose:data.pose,name:data.name}
    tag.hidden=true;p.actor.object.visible=false
    peers.set(data.pid,p);if(!data.bot)hooks.notify(data.name+' katıldı.')
   }
   if(p.look&&p.look!==look){hooks.remove(p.actor);p.actor=hooks.create(data.appearance);p.tag.firstChild.style.background=coats[data.coat]}
   p.look=look
   p.combat=data;p.bot=!!data.bot;p.pid=data.pid;if(net.mode&&p.x)data.hp=p.x.h
   hooks.dirt(p.actor.object,!!(net.mode?p.x?.dr:data.dirty)&&data.hp>0)
   const label=data.name+' · '+Math.ceil(data.hp)
   if(p.tag.lastChild.textContent!==label)p.tag.lastChild.textContent=label
   let sample=data.pose
   if((!net.mode||performance.now()-(p.at||0)>1600)&&p.history.at(-1)?.stamp!==data.seen){
    if(sample[9]!==p.pose[9]||sample[8]!==p.pose[8]||Math.hypot(p.pose[0]-sample[0],p.pose[2]-sample[2])>4.3)p.history=[]
    p.history.push({time:performance.now()-Math.min(400,Math.max(0,now-data.seen)),stamp:data.seen,pose:sample,soft:!!net.mode})
    if(p.history.length>7)p.history.shift()
    p.pose=sample
   }
  }
  for(let [id,p]of peers)if(!keep.has(id)){hooks.notify(p.name+' ayrıldı.');drop(p);peers.delete(id)}
 }
 // oyuncudan oyuncuya duruş akışı: gönderenin saatine göre dizilir, 120 ms geriden oynatılır
 net.on('_pose',(d,pid)=>{const p=peers.get(pid);if(!p||!d?.p)return;const now=performance.now(),off=now-d.t;if(d.t<=(p.lastT||0)&&d.t>p.lastT-5000)return;p.lastT=d.t;p.off=p.off===undefined||off<p.off||off-p.off>400?off:p.off+Math.min(6,(off-p.off)*.04);const h=p.history,t=d.t+p.off;let l=h.at(-1);if(l&&(l.soft||t<=l.time)){h.length=0;l=null} // yavaş kanaldan gelen duruş akışı kesmez
  if(l&&(d.p[9]!==l.pose[9]||d.p[8]!==l.pose[8]||(d.x.z||'')!==(p.x?.z||'')||Math.hypot(l.pose[0]-d.p[0],l.pose[2]-d.p[2])>5))h.length=0
  h.push({time:t,stamp:0,pose:d.p});if(h.length>14)h.shift();p.pose=d.p;p.x=d.x;p.at=now;if(p.combat)p.combat.hp=d.x.h})
 net.on('_left',pid=>{const p=peers.get(pid);if(p){hooks.notify(p.name+' ayrıldı.');drop(p);peers.delete(pid);players=players.filter(q=>q.pid!==pid);fill()}})
 net.on('_closed',m=>{if(lobby)leave(m)})
 let ack='',delivering=false,flush=0,sendT=0
 function refresh(){if(lobby&&!syncing&&!delivering){clearTimeout(timer);sync()}}
 function nearby(){
  if(!lobby)return null
  const a=hooks.pose()
  let best=Infinity,chosen
  for(const [pid,p] of peers){
   const b=p.pose,dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)
   if(p.bot||!p.combat.hp||b[8]!==a[8]||(!b[21]&&!b[22])||b[11]||d>2.22||Math.abs(a[1]-b[1])>.83||performance.now()-p.history.at(-1)?.time>2900)continue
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
   let data=await call({action:'sync',pose,toggle,appearance,attack:strike,ack,flush:drain,compact:true,...needs,...(net.mode?{hp:hooks.hp(),lights:hooks.lightBits()}:{})})
   if(channel!==rev)return
   hooks.offer(data.offer,lobby.pid,data.now)
   if(data.parcel&&hooks.receive(data.parcel,data.now))ack=data.parcel.id
   else if(!data.parcel)ack=''
   if(outfit===appearance)outfit=null
   players=data.players;failed=0
   hooks.roomState(data,lobby.pid,needs)
   if(pose[9]&&players.find(p=>p.pid===lobby.pid)?.pose[9]!==pose[9])hooks.denied(pose[9])
   if(!data.p2p)hooks.combat(players.find(p=>p.pid===lobby.pid),data.victim);sample(players,data.now);if(Number.isInteger(data.lights))hooks.lamps(data.lights);fill()
  }catch(e){
   if(channel!==rev)return
   if(e.status===410||e.status===401)return leave(true)
   failed++;fill()
  }finally{
   if(channel===rev){
    syncing=false
    let interval=failed?Math.min(4000,650*failed):document.hidden?4300:net.mode?(lights.length?30:260):lights.length?30:attack?25:players.length>1?160:500
    delay=interval
    timer=setTimeout(sync,Math.max(25,interval-(performance.now()-begin)))
   }
  }
 }
 function sendLamp(n){
  if(!lobby)return
  lights.push(n);if(!syncing){clearTimeout(timer);sync()}
 }
 // başkasının oltası: durum, yer, gerilim, balık. Nesne aynı kalır, avatar ucunu ona yazar
 function oltaOku(q,a){if(!a)return q.olta=null;const n=performance.now(),o=q.olta||(q.olta={x:a[1],z:a[2],t0:n});if(o.st!==a[0]){o.st=a[0];o.t0=n}o.x=a[1];o.z=a[2];o.g=a[3];o.k=a[4];o.kg=a[5];o.sar=a[6];o.cek=a[7];o.yon=q.actor.object.rotation.y;return o}
 function render(dt,cam,time,garden,show){
  if(!lobby)return
  if(net.mode){sendT-=dt;if(sendT<=0){sendT=Math.max(-.05,sendT)+.08;net.pose(hooks.fast());net.flush()}}
  cam.updateMatrixWorld()
  const clock=performance.now()-(net.mode?190:Math.min(290,delay+48))
  for(let q of peers.values()){
   const a=q.actor.object,h=q.history;q.vis=false
   if(!h.length)continue
   while(h.length>2&&h[1].time<=clock)h.shift()
   const first=h[0],last=h[1]||first,t=Math.max(0,Math.min(net.mode?2.2:1.18,(clock-first.time)/Math.max(1,last.time-first.time)))
   const A=first.pose,B=last.pose,lerp=i=>A[i]+(B[i]-A[i])*t
   const X=net.mode?q.x||{}:{};a.visible=show&&!!B[8]===garden&&(X.z||'')===(net.mode?hooks.zone():'')
   q.tag.hidden=true
   q.actor.shade.visible=false
   if(!a.visible)continue
   a.scale.setScalar(B[24]||1);q.vis=true
   a.position.set(lerp(0),B[8]||q.x?.dv||q.x?.kn?lerp(1):Math.max(0,lerp(1)),lerp(2));const DL=X.dl&&hooks.koltuk?.(X.dl[0]);if(DL)a.position.set(DL.x,DL.y,DL.z)
   if(a.position.distanceTo(cam.position)<.6){a.visible=false;continue}
   q.actor.shade.visible=true
   q.actor.shade.position.set(a.position.x,(hooks.gnd?.(a.position.x,a.position.z)||0)+.012,a.position.z)
   q.actor.shade.scale.setScalar(1+Math.max(0,a.position.y-(hooks.gnd?.(a.position.x,a.position.z)||0))*.37)
   let r=B[3]-A[3]
   if(DL){a.rotation.set(DL.rx,DL.yaw,DL.rz,'YXZ');q.dl=1;q.actor.shade.visible=X.dl[0]===12}else{if(q.dl){q.dl=0;a.rotation.set(0,0,0)}a.rotation.y=A[3]+Math.atan2(Math.sin(r),Math.cos(r))*t}
   const phase=A[14]||0,end=B[14]||0,pn=performance.now();if(net.mode){const f=X.fo;if(f){if(q.fo?.id!==f[1])q.fo={id:f[1],k:f[0],t0:pn,d:f[2],p:f[3],s:f[4],hold:f[5]}}else if(q.fo?.hold)q.fo=null;const d=X.dk;if(d){if(q.dk?.id!==d[0])q.dk={id:d[0],t0:pn-d[1]*1000,kind:d[2],T0:d[3],hang:d[4],dir:d[5],rim:{x:d[6],y:d[7],z:d[8]},grip:{x:d[6],y:d[7],z:d[9]},s:1};q.dk.t=(pn-q.dk.t0)/1000}else q.dk=null}
   {const u=X.elt?.[0]==='uku'?X.elt[2]:0;if(u!==(q.uku||0)){q.uku=u;q.ukuSus?.();q.ukuSus=u?hooks.uku?.(u,q.actor?.group?.position||a.position):null}}
   const C=net.mode?{...q.combat,hp:X.h??100,strike:X.s,strikeAt:0,hurt:X.hu||q.combat.hurt,block:X.b,gunP:X.g,gunAim:X.ga?X.g:null,reload:X.rl?rl(q,X.rl):null,swim:X.sw,climb:X.cl,horse:X.hz,dl:X.dl?{s:X.dl[0],d:X.dl[1],k:X.dl[2]}:null,cart:X.ct,zip:X.zp,dive:X.dv?{st:X.dv[0],f:X.dv[1],t:X.dv[2],k:X.dv[3],p:X.dv[4],o:X.dv[5],net:1}:null,roll:X.ro,egil:X.eg,emote:X.em||'',foot:q.fo||null,olta:oltaOku(q,X.olt),el:X.elt?Object.assign(q.el||={},{k:X.elt[0],w:X.elt[1],n:X.elt[2],h:X.elt[3]}):null,dunk:q.dk||null,shotSet:X.ss||0,shotRel:X.sr||0,variant:X.va,puke:X.pu,gear:X.ge}:q.combat;const flip=phase||end?Math.min(1,phase+((end||1)-phase)*t):0
   if(C.hurt&&C.hurt!==q.hurtAt){const first=q.hurtAt===undefined;q.hurtAt=C.hurt;if(!first){const me=hooks.pose(),dx=a.position.x-me[0],dz=a.position.z-me[2],d=Math.hypot(dx,dz);q.hitDir=d<3.4&&d>.01?{x:dx/d,z:dz/d}:null;q.hitPow=Math.min(1.8,.8+(q.hpWas-C.hp||10)/22)}}q.hpWas=C.hp
   q.actor.animate(dt,time,lerp(4),lerp(5),GONENCIYIZ_CANLI.havada(q,a.position.y),lerp(6),0,B[7],{...C,flip,hitDir:q.hitDir,hitPow:q.hitPow,seat:B[9],gesture:B[10],task:B[11],elapsed:A[11]===B[11]?lerp(12):B[12],held:unpackItem(B),passAngle:B[23],combo:B[18],dur:B[19],fall:B[20],lie:B[11]===7,gear:B[13]?0:C.gear,...GONENCIYIZ_CANLI.uygula(q,dt)});GONENCIYIZ_CANLI.arac(q,dt)
   const tg=hooks.tag?.(q,C);if(tg!==q.tcls){q.tcls=tg;q.tag.className='peerName '+(tg||'')}if(tg==='yok'||net.mode&&C.hp<=0||hooks.perde?.(q))continue
   if(net.mode){const l=hooks.canYok?.()?q.name:q.name+' · '+Math.ceil(C.hp);if(q.tag.lastChild.textContent!==l)q.tag.lastChild.textContent=l}
   let v=a.position.clone();v.y+=2.22*(B[24]||1)
   if(v.distanceTo(cam.position)>(tg==='dost'?60:23)||tg!=='dost'&&hooks.blocked(cam.position,v,garden))continue
   v.project(cam)
   if(v.z>1||v.z<0||Math.abs(v.x)>.95||Math.abs(v.y)>.94)continue
   q.tag.hidden=false;q.tag.style.transform='translate('+((v.x+1)*innerWidth/2)+'px,'+((1-v.y)*innerHeight/2)+'px) translate(-50%,-100%)'
  }
 }
 // silah doldurma hareketi alıcının saatinde oynar
 const rl=(q,r)=>{if(q.rl?.id!==r[2])q.rl={id:r[2],k:r[0],t0:performance.now(),d:r[1]};return q.rl}
 async function enter(body){
  try{if(nick.value.trim()&&!body.solo)localStorage.setItem('gz-nick',nick.value.trim())}catch{}
  const data=await call({...body,name:nick.value.trim()||hooks.profile().name||'Oyuncu',coat:palette,appearance:hooks.outfit(),pose:hooks.pose()},null)
  lobby={code:data.code,token:data.token,pid:data.pid,solo:!!body.solo,name:data.name};channel++;players=data.players
  status.textContent='';hooks.change({...hooks.outfit(),coat:data.coat});sample(players,data.now)
  if(!body.solo)history.replaceState(null,'','#oda='+data.code)
  fill();sync()
  if(body.action==='create'&&!body.solo)window.GONENCIYIZ_HESAP?.davet?.(data.code).then(m=>{if(m&&lobby?.code===data.code){status.textContent=m;hooks.notify(m,3200)}})
 }
 $('meet').onsubmit=async e=>{
  e.preventDefault()
  if(busy||lobby)return
  busy=true;$('sendRoom').disabled=true;status.textContent='Bağlanıyor…'
  $('createTab').disabled=$('enterTab').disabled=true
  try{
   await enter({action:joining?'join':'create',code:input.value.trim().toUpperCase()})
  }catch(e){status.textContent=e.message}
  finally{busy=false;$('createTab').disabled=$('enterTab').disabled=$('sendRoom').disabled=false}
 }
 async function copy(link){
  if(!lobby)return
  const txt=link?(location.protocol==='file:'?'Gönenciyiz odam: '+lobby.code+' (oyunu aç, R, Odaya katıl)':location.origin+location.pathname+'#oda='+lobby.code):lobby.code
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
 return {open,launch,nearby,p2p:()=>!!lobby&&!!net.mode,solo:()=>!!lobby?.solo,async bots(){if(lobby)return;await enter({action:'create',solo:true});entered=true},leave,me:()=>lobby?.pid||'',myName:()=>lobby&&(players.find(p=>p.pid===lobby.pid)?.name||lobby.name)||'',peers,sync:()=>refresh(),give,refresh,flush(n){flush=n;refresh()},roster:()=>players.map(p=>({pid:p.pid,name:p.name+(p.pid===lobby?.pid?' (sen)':'')})),
  identity(prof){if(lobby)return;let k='';try{k=localStorage.getItem('gz-nick')||''}catch{}nick.value=k||prof.name;palette=prof.appearance.coat;drawColors()},
  dress(a){if(lobby)outfit={...a,v2:{...(a.v2||hooks.outfit().v2),skins:hooks.outfit().v2.skins}}},punch(){if(!lobby)return;attack=true;if(!syncing){clearTimeout(timer);sync()}},headers,render,sendLamp,active:()=>!!lobby,isOpen:()=>panel.open,positions:()=>Array.from(peers.values(),q=>q.pose)}
}

