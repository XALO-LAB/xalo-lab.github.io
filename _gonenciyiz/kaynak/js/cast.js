
import * as T from './three.js'
import {videoId} from './television.js'
import {net} from './net.js'
const {min,max,round,abs,hypot}=Math
const W=960,H=540
export function level(d,p,door){
 const [x,y,z]=d.point
 const distance=hypot(x-p.x,z-p.z,y-(p.y+1.54))
 if(d.local){let k=1;if(d.audio)k=p.inside==='salon'?.42:p.inside?.85:1;else k=p.inside===d.zone?1:.3;return k/(1+(max(0,distance-1.5)/d.range)**(d.audio?1.45:1.74))}
 const outdoor=p.z<0||p.x>9
 const same=d.room==='study'?p.x>4&&p.x<9&&p.z>8&&p.z<17:p.z>0&&p.z<8&&p.x<9
 let wall=same?1:outdoor?.49+.22*door:p.z>=17?.085:.29
 return wall/(1+(max(0,distance-1.5)/d.range)**1.74)
}
export const positionAt=(s,now)=>max(0,s.offset+(s.playing?max(0,now-s.changed):0))/1000
const clock=n=>[Math.floor(n/3600),Math.floor(n/60)%60,Math.floor(n%60)].slice(n>=3600?0:1).map(v=>String(v).padStart(2,'0')).join(':')
const vp=new T.Matrix4()
// Perspective homography: convert the local panel axes and top left corner to
// homogeneous CSS coordinates. The same iframe moves, its video never gets copied.
export function project(d,cam,w,h,playing=false){
 if(d.audio)return null
 const [x,y,z]=d.point,[nx,nz]=d.front,size=d.width
 const dx=cam.position.x-x,dz=cam.position.z-z
 if(dx*nx+dz*nz<.17)return null
 if(d.room==='living'&&(cam.position.z>8.05||abs(cam.position.x)>9.1))return null
 if(d.room==='study'&&(cam.position.z<8||cam.position.z>17||cam.position.x<4))return null
 vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 let a=new T.Vector4(nz*size/W,0,-nx*size/W,0).applyMatrix4(vp)
 let b=new T.Vector4(0,-size/W,0,0).applyMatrix4(vp)
 let o=new T.Vector4(x-nz*size/2,y+size*H/W/2,z+nx*size/2,1).applyMatrix4(vp)
 let center=o.w+.5*(W*a.w+H*b.w)
 function col(v){return [(v.x+v.w)*w/(2*center),(v.w-v.y)*h/(2*center),0,v.w/center]}
 if(center<.2)return null
 const A=col(a),B=col(b),C=col(o),m=[...A,...B,0,0,1,0,...C]
 let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity
 const points=[]
 for(let [u,v] of [[0,0],[W,0],[W,H],[0,H]]){
  let q=A[3]*u+B[3]*v+C[3]
  if(q<.17)return null
  let i=(A[0]*u+B[0]*v+C[0])/q,j=(A[1]*u+B[1]*v+C[1])/q
  points.push([i,j])
  x1=min(x1,i);x2=max(x2,i);y1=min(y1,j);y2=max(y2,j)
 }
 if(x2-x1<8||y2-y1<6||x2<0||x1>w||y2<0||y1>h)return null
 // Intersect the skewed display with the viewport. Keep it on its surface as
 // the first edge leaves the frame, stop locally when most of it is gone.
 if(x1<0||y1<0||x2>w||y2>h){
  let clipped=points
  for(const [axis,limit,sign]of [[0,0,1],[0,w,-1],[1,0,1],[1,h,-1]]){
   const output=[]
   let p=clipped.at(-1)
   for(const q of clipped){
    let a=sign*(p[axis]-limit),b=sign*(q[axis]-limit)
    if((a>=0)!==(b>=0)){
     let k=a/(a-b)
     output.push([p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k])
    }
    if(b>=0)output.push(q)
    p=q
   }
   clipped=output
   if(!clipped.length)return null
  }
  const area=poly=>abs(poly.reduce((sum,p,i)=>{const q=poly[(i+1)%poly.length];return sum+p[0]*q[1]-p[1]*q[0]},0))
  if(!playing&&area(clipped)<=.5*area(points))return null
 }
 return {transform:'matrix3d('+m.join(',')+')',score:1/(.23+hypot((x1+x2-w)/w,(y1+y2-h)/h)),x1,y1,x2,y2}
}
let api
export function loadPlayer(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(api)return api
 api=new Promise((resolve,reject)=>{
  let script=document.createElement('script')
  let timer=setTimeout(()=>fail(),15000)
  function fail(){clearTimeout(timer);api=null;script.remove();reject(Error('YouTube bağlantısı kurulamadı.'))}
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);resolve(window.YT)}
  script.onerror=fail;script.src='https://www.youtube.com/iframe_api';document.head.append(script)
 })
 return api
}
export function media(cam,$,hooks){
 const plane=$('videoPlane'),status=$('videoStatus'),url=$('videoURL')
 // yerel cihazlar: sunucuya bağlı olmayan Gönen ekranları ve hoparlör
 let locals=[],outside=false
 const pool=()=>outside?locals:screens
 let screens=[],selected='tv',listen='',mode='intro',hidden=false,online=false,sending=false,polling=false
 let source='',player=null,ready=false,token=0,applied=-1,blocked=false,ended=false,nowDelta=0,serverStamp=0
 let lastFix=0,volume=83,target=0,lastLevel=-1,nextPoll=0,priorTag='',prevTime=0,localPause=false
 const finished=new Map()
 let loadedId='',stateTime=0,playerState=-1,stalled=false
 let scope=0,away=false,want='',since=0,requestSeq=0,posted=0,lastError='',toastTime=0
 const time=()=>performance.now()+nowDelta
 const find=key=>screens.find(d=>d.slot===key)||locals.find(d=>d.slot===key)
 const channel=()=>find(listen)
 const current=()=>find(selected)
 const live=d=>!!d?.state.video
 const available=d=>live(d)&&finished.get(d.slot)!==d.state.revision
 function endHere(){
  const d=channel()
  if(!live(d))return
  ended=true;finished.set(d.slot,d.state.revision);info()
  note('Video sona erdi. Yeniden izlemek için “Başa al”a bas.')
 }
 const at=d=>positionAt(d.state,time())
 function note(msg){
  status.textContent=msg
  if(mode==='play'&&!away&&performance.now()>toastTime){hooks.notify(msg);toastTime=performance.now()+2200}
 }
 const activeMode=()=>mode==='tv'||mode==='play'||mode==='pause'
 function info(){
  let d=current(),on=live(d)
  $('deviceName').textContent=d?.name||'Ekran'
  status.dataset.shared=hooks.shared()?'yes':'no'
  $('stateText').textContent=!online?'Bağlanıyor…':!on?'Yayın yok':d.state.playing?(!available(d)?'Sona erdi':stalled?'Bağlantı bekleniyor':playerState===1?(hooks.shared()?'Ortak yayın':'Oynatılıyor'):'Yükleniyor…'):'Duraklatıldı'
  $('broadcast').disabled=!online||sending
  $('broadcast').textContent=on?'Değiştir':'Yayınla'
  $('deck').hidden=$('external').hidden=$('privateControls').hidden=!on
  $('hideLocal').textContent=hidden?'Bende göster':'Bende gizle'
  $('pauseAll').disabled=on&&!available(d)
  $('pauseAll').textContent=d?.state.playing?'Duraklat':'Devam ettir'
  if(on)$('external').href='https://www.youtube.com/watch?v='+d.state.video
  $('roomTime').textContent=on?clock(at(d)):''
 }
 function switchTo(key){
  selected=key;status.textContent='';url.value='';priorTag='';info();hooks.refresh()
 }
 function receive(data,t0,seq){
  if(!data.screens||data.now<serverStamp||data.screens.some(d=>(find(d.slot)?.state.revision??0)>d.state.revision))return
  let t1=performance.now()
  posted=seq;serverStamp=data.now;nowDelta=data.now-(t0+t1)*.5
  let prev=current()?.state.revision
  if(online===false)status.textContent=''
  screens=data.screens;online=true
  if(!current())selected=screens[0].slot
  if(prev!==current()?.state.revision){hooks.refresh();status.textContent=''}
  info()
 }
 async function query(action,payload={}){
  let write=!!action,epoch=scope
  if(write&&current()?.local)return control(action,payload)
  if(write&&(!current()||sending)||!write&&(polling||sending))return
  if(write){sending=true;info()}else polling=true
  let t0=performance.now(),seq=++requestSeq,slot=selected,rev=current()?.state.revision
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000)
  try{
   const res=await fetch('/api/screens',{cache:'no-store',signal:controller.signal,headers:hooks.headers(),...(write?{
    method:'POST',headers:{...hooks.headers(),'Content-Type':'application/json','X-Kartal':'screens'},body:JSON.stringify({slot,revision:rev,action,...payload})
   }:{})})
   const data=await res.json();if(scope!==epoch)return
   if(res.ok||res.status===409)receive(data,t0,seq)
   if(res.status===409){note('Yayın az önce değişti. Güncel kumandayla tekrar dene.');return}
   if(!res.ok)throw Error(data.error)
   if(write&&selected===slot){
    hidden=false;localPause=false;ended=false;listen=slot
    if(action==='load'){url.value='';if(mode==='tv')hooks.done()}
    status.textContent=!hooks.shared()?'Bu yayın yalnız bu oturumda açık.':action==='stop'?'Yayın herkes için sona erdi.':'Oynatma ve duraklatma tüm odayı etkiler.'
    if(action==='stop'&&source===slot)resetPlayer()
    hooks.refresh()
   }
  }catch(e){
   if(scope===epoch&&seq>=posted){online=false;status.textContent='Ortak sunucuya ulaşılamadı. Yeniden bağlanıyor…'}
  }finally{
   clearTimeout(timeout)
   if(scope!==epoch)return
   if(write)sending=false;else polling=false
   info()
  }
 }
 // Odadayken Gönen ekranları da ortak: son durum odanın nesnesinde durur (yayin_<ekran>), sonradan giren de aynı yerden izler
 function paylas(d){
  if(!net.odada)return
  const s=d.state,v={v:s.video,o:round(positionAt(s,time())*1000),p:s.playing,t:round(net.saat()),n:s.revision}
  d.oda=net.code;d.iz=JSON.stringify(v);net.koy('yayin_'+d.slot,v)
 }
 function esle(){
  for(const d of locals){
   if(!net.odada){d.oda='';continue}
   const v=net.kv.get('yayin_'+d.slot)||null,yeni=d.oda!==net.code,iz=JSON.stringify(v)
   if(!yeni&&iz===d.iz)continue
   d.oda=net.code;d.iz=iz
   if(!v&&yeni&&net.host&&live(d)){paylas(d);continue} // odayı kuranın açık yayını odaya geçer
   if(!v&&!live(d))continue
   Object.assign(d.state,v?{video:v.v,offset:v.o,playing:v.p,changed:time()-(net.saat()-v.t),revision:v.n}:{video:'',offset:0,playing:0,changed:0,revision:d.state.revision+1})
   if(source===d.slot){ended=localPause=false;if(!v?.v)resetPlayer()}
   info();hooks.refresh()
  }
 }
 function control(action,payload){
  const d=current(),s=d.state,t=time(),pos=positionAt(s,t)*1000
  if(action==='load')Object.assign(s,{video:payload.video,offset:(payload.start||0)*1000,playing:1,changed:t})
  else if(action==='stop')Object.assign(s,{video:'',offset:0,playing:0,changed:t})
  else if(action==='pause')Object.assign(s,{offset:pos,playing:0,changed:t})
  else if(action==='resume')Object.assign(s,{offset:pos,playing:1,changed:t})
  else if(action==='restart')Object.assign(s,{offset:0,playing:1,changed:t})
  s.revision++;paylas(d);hidden=false;localPause=ended=false;listen=d.slot;status.textContent=''
  if(action==='load'){url.value='';if(mode==='tv')hooks.done()}
  if(action==='stop'&&source===d.slot)resetPlayer()
  info();hooks.refresh()
 }
 function resetPlayer(){
  token++;playerState=-1;stalled=false;loadedId='';ready=false;source='';applied=-1;blocked=ended=localPause=false;lastError=''
  try{player?.destroy()}catch{}
  player=null;plane.replaceChildren();plane.hidden=true;away=false;lastLevel=-1
 }
 function bind(d){
  source=listen=d.slot;loadedId=d.state.video;stateTime=performance.now()
  let stamp=++token
  const frame=document.createElement('iframe')
  frame.title=d.name+' · YouTube';frame.allow="autoplay; encrypted-media; fullscreen; picture-in-picture 'none'";frame.allowFullscreen=false
  frame.referrerPolicy='strict-origin-when-cross-origin'
  const params=new URLSearchParams({enablejsapi:'1',autoplay:d.state.playing?'1':'0',controls:'1',playsinline:'1',rel:'0',origin:location.origin,start:String(Math.floor(at(d)))})
  frame.src='https://www.youtube.com/embed/'+d.state.video+'?'+params
  plane.replaceChildren(frame)
  const valid=()=>token===stamp
  loadPlayer().then(YT=>{
   if(!valid())return
   player=new YT.Player(frame,{events:{
    onReady:event=>{
     if(!valid())return
     player=event.target;ready=true;player.setVolume(round(target));lastLevel=round(target);volume=target
     if(!document.hidden&&activeMode()&&!plane.hidden)sync(true);else player.pauseVideo()
    },
    onStateChange:event=>{
     if(!valid()||!ready)return
     playerState=event.data;stateTime=performance.now()
     if(event.data===1){
      stalled=false
      if(document.hidden||!activeMode()||plane.hidden||hidden){player.pauseVideo();return}
      let wasLocal=localPause||blocked
      blocked=localPause=ended=false;lastError=''
      let next=channel()
      if(wasLocal&&live(next)&&next.state.playing&&abs(player.getCurrentTime()-at(next))>1.7)player.seekTo(at(next),true)
      if(mode==='tv'&&hooks.shared())status.textContent='Oynatma ve duraklatma tüm odayı etkiler.'
     }
     if(event.data===2&&!away&&!plane.hidden&&!document.hidden&&channel()?.state.playing&&performance.now()-lastFix>650)localPause=true
     if(event.data===0)endHere()
    },
    onAutoplayBlocked:()=>{if(valid()&&!away){blocked=true;note('Oynatmak için ekrana yaklaşıp E ile “Yayına eşitle”ye bas.')} },
    onError:event=>{
     if(!valid())return
     lastError=[101,150].includes(event.data)?'Bu video başka sitelerde oynatılamıyor.':event.data===100?'Video bulunamadı veya gizli.':'YouTube videoyu açamadı. Başka bir bağlantı deneyebilirsin.'
     note(lastError)
    }
   }})
  }).catch(()=>{if(valid()){lastError='YouTube yanıt vermedi. “Yayına eşitle” ile yeniden dene.';note(lastError)}})
 }
 function sync(force=false){
  let d=channel()
  if(!ready||!live(d)||document.hidden||plane.hidden||!activeMode())return
  let s=d.state,where=at(d),duration=player.getDuration?.()||0,now=performance.now()
  let change=s.revision!==applied
  if(change||force){
   const initial=applied<0
   stateTime=now;stalled=false;applied=s.revision;lastFix=now;ended=blocked=localPause=false;lastError=''
   if(loadedId!==s.video){
    loadedId=s.video
    let spec={videoId:s.video,startSeconds:where}
    if(s.playing)player.loadVideoById(spec);else player.cueVideoById(spec)
    return
   }
   if(duration>0&&where>=duration+.5&&s.playing){player.pauseVideo();endHere();return}
   if(initial&&!s.playing){player.cueVideoById({videoId:s.video,startSeconds:where});return}
   if((!initial||force)&&abs(player.getCurrentTime()-where)>.38)player.seekTo(where,true)
   if(s.playing){if(!initial||![1,3].includes(player.getPlayerState()))player.playVideo()}else player.pauseVideo()
   return
  }
  if(ended||localPause||blocked||lastError||!s.playing)return
  if(duration>0&&where>duration+1&&playerState!==1){
   player.pauseVideo();endHere();return
  }
  if(now-lastFix<4800||player.getPlayerState()!==1)return
  if(duration>0&&where<duration-.35&&abs(player.getCurrentTime()-where)>1.85){player.seekTo(where,true);lastFix=now}
 }
 function place(pos){
  // Keep the same iframe mounted below the 3D canvas. Only the depth-tested
  // aperture is removed off camera, so the audio transport keeps its clock.
  plane.hidden=false
  plane.style.width=W+'px';plane.style.height=H+'px'
  plane.style.transform=pos?pos.transform:'translate3d(0,0,0)'
  plane.style.opacity=pos?'1':'0'
  away=!pos
 }
 function closest(p){
  return pool().filter(d=>{
   const [x,,z]=d.point,[nx,nz]=d.front,dx=p.x-x,dz=p.z-z
   if(d.audio)return (d.spots||[d.point]).some(q=>hypot(p.x-q[0],p.z-q[2])<1.35)
   if(d.local)return dx*nx+dz*nz>.06&&hypot(dx,dz)<d.reach&&abs(dx*nz-dz*nx)<d.width*.5+.9
   if(d.room==='study'?(p.x<4||p.x>9||p.z<8||p.z>17):(p.z<0||p.z>8))return false
   return dx*nx+dz*nz>.06&&Math.hypot(dx,dz)<(d.slot==='tv'?3.75:3.18)&&Math.abs(dx*nz-dz*nx)<d.width*.5+1.08
  }).sort((a,b)=>Math.hypot(a.point[0]-p.x,a.point[2]-p.z)-Math.hypot(b.point[0]-p.x,b.point[2]-p.z))[0]
 }
 function draw(context){
  const {p,garden,door,loud}=context
  if(outside!==!!garden){outside=!!garden;listen='';want='';if(source)resetPlayer();if(!pool().includes(current()))selected=pool()[0]?.slot||selected}
  if(!activeMode()||hidden||document.hidden){
   if(source)resetPlayer()
   return
  }
  cam.updateMatrixWorld()
  let d=current(),pos=null
  {
   let best=0,choice='',positions={}
   for(let display of pool()){
    if(!available(display))continue
    let b=project(display,cam,innerWidth,innerHeight,source===display.slot&&playerState===1&&!away)
    if(!b)continue
    positions[display.slot]=b
    if(b.score>best){best=b.score;choice=display.slot}
   }
   if(choice!==want){want=choice;since=performance.now()}
   if(choice&&(!positions[listen]||performance.now()-since>240))listen=choice
   if(!choice&&!available(channel())){
    const nearest=pool().filter(q=>available(q)&&q.state.playing).sort((a,b)=>level(b,p,door)-level(a,p,door))[0]
    listen=nearest?.slot||''
   }
   d=channel();pos=positions[listen]
  }
  if(!live(d)){if(source)resetPlayer();return}
  target=round((loud?Number($('gain').value):0)*level(d,p,door)*(context.duck??1))
  if(source!==d.slot||!ready&&loadedId!==d.state.video){
   if(source)resetPlayer()
   place(pos)
   bind(d)
  }
  place(pos)

  let t=performance.now(),k=1-Math.exp(-min(240,t-prevTime)/215);prevTime=t
  volume+=(target-volume)*k
  if(ready){
   if(round(volume)!==lastLevel){lastLevel=round(volume);player.setVolume(lastLevel)}
   sync()
  }
  return pos?d:null
 }
 function wake(){
  if(document.hidden)return
  esle()
  if(activeMode()&&performance.now()>nextPoll){nextPoll=performance.now()+1700;query()}
  if(mode==='tv'&&live(current())&&source===selected&&!away){
   const duration=ready?player.getDuration?.()||0:0
   $('roomTime').textContent=clock(duration?min(at(current()),duration):at(current()))
   if(current().state.playing&&available(current())&&!ended&&playerState!==1&&!localPause&&!blocked&&!lastError&&performance.now()-stateTime>8500&&!stalled){
    stalled=true;note('Video yüklenmedi. “Yayına eşitle”yi dene veya YouTube’da aç.')
   }
   if(online&&current().state.playing)$('stateText').textContent=ended||!available(current())?'Sona erdi':lastError?'Video açılamadı':blocked?'Oynatma izni gerekli':stalled?'Bağlantı bekleniyor':localPause?'Sende duraklatıldı':playerState===1?(hooks.shared()?'Ortak yayın':'Oynatılıyor'):'Yükleniyor…'
  }
 }
 setInterval(wake,350)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){resetPlayer()}else{nextPoll=0;wake();hooks.refresh()}})
 $('cinema').onscroll=()=>{if(mode==='tv')hooks.refresh()}
 $('tvForm').onsubmit=e=>{
  e.preventDefault()
  let result=videoId(url.value.trim())
  if(!result){note('Geçerli bir YouTube video bağlantısı gir.');url.focus();return}
  query('load',{video:result.id,start:result.start});url.blur()
 }
 $('pauseAll').onclick=()=>query(current()?.state.playing?'pause':'resume')
 $('off').onclick=()=>query('stop');$('replay').onclick=()=>query('restart')
 $('catchUp').onclick=()=>{hidden=false;status.textContent='';if(!ready||lastError||stalled){resetPlayer()}else{player.unMute();sync(true)}info();hooks.refresh()}
 $('join').onclick=()=>{hidden=false;listen=selected;hooks.done()}
 function hide(){
  hidden=!hidden
  if(hidden)resetPlayer()
  info();hooks.refresh()
  if(mode==='play')hooks.notify(hidden?'Yayın sende gizlendi. K ile geri getir.':'Yayın görünür.')
 }
 $('hideLocal').onclick=hide
 $('gain').oninput=()=>hooks.refresh()
 info();query()
 return {draw,hide,closest,
  addLocal(d){if(!locals.some(q=>q.slot===d.slot))locals.push({local:true,...d,state:{slot:d.slot,video:'',offset:0,playing:0,changed:0,revision:0}})},
  level(){const d=channel();return d?.audio&&playerState===1&&!localPause?min(1,target/60):0},get locals(){return locals},control,
  resetScope(){
   scope++;resetPlayer();finished.clear();screens=[];online=sending=polling=hidden=false
   serverStamp=posted=0;selected='tv';listen='';status.textContent='';url.value='';query()
  },
  open(p){
   let d=closest(p)
   if(!d)return false
   switchTo(d.slot);$('cinema').scrollTop=0;hidden=false;info();return true
  },
  close(){if(live(current()))listen=selected},
  page(next){
   mode=next
   if(!activeMode()){if(source)resetPlayer();return}
   nextPoll=0;wake()
  }}
}

