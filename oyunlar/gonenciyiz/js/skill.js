
// Mini oyunlar. Üç tür:
//  ring    : dönen ibre yeşil yaya girince bas (sarma, ocak, ıkınma)
//  balance : basılı tutunca ısınır, bırakınca soğur; ibreyi yeşilde tut (duş)
//  mash    : süre bitmeden hızlı hızlı bas (pompa)
// Oyun saati dışarıdan update(dt) ile ilerler; tuşlar press()/release() ile gelir.
const TAU=Math.PI*2
const dokun=matchMedia('(pointer:coarse)').matches
const wrap=a=>((a%TAU)+TAU)%TAU
const gap=(a,b)=>{const d=Math.abs(wrap(a)-wrap(b));return Math.min(d,TAU-d)}
export function skillGame(sfx){
 const el=document.createElement('div');el.id='skill';el.hidden=true
 el.innerHTML=`<div class="skTop"><b class="skTitle"></b><span class="skDots"></span></div>
 <svg class="skRing" viewBox="-60 -60 120 120"><circle r="46" class="skTrack"/><path class="skArc"/><circle r="46" class="skTrail"/><line x1="0" y1="0" x2="0" y2="-52" class="skNeedle"/><circle r="6" class="skHub"/><text y="4" class="skCenter"></text></svg>
 <div class="skBar"><i class="skZone"></i><i class="skFill"></i><b class="skMark"></b></div>
 <svg class="skAim" viewBox="-110 -110 220 220"><g class="skBoard"></g><g class="skCross"><g class="skGuc" transform="rotate(-90)"><circle r="24" class="gz"/><circle r="24" class="gy" pathLength="100" stroke-dasharray="7.6 92.4" stroke-dashoffset="-67.7"/><circle r="24" class="gd" pathLength="100"/></g><circle r="9"/><line x1="-16" x2="-5"/><line x1="5" x2="16"/><line y1="-16" y2="-5"/><line y1="5" y2="16"/></g></svg>
 <div class="skHint"></div>`
 document.body.append(el)
 el.onpointerdown=e=>{e.preventDefault();e.stopPropagation();api.press()}
 addEventListener('pointerup',()=>{if(par===null)api.release()})
 // dokunmatikte dart (v71): parmak sürüklenir nişan alır, güç dolar, bırakınca atar. Nefes parmak basılıyken tutulur
 let par=null,sonX=0,sonY=0
 addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!g||g.over||g.type!=='aim'||par!==null||e.target.closest?.('button'))return;e.preventDefault();e.stopImmediatePropagation();par=e.pointerId;sonX=e.clientX;sonY=e.clientY;g.hold=true;api.press()},true)
 addEventListener('pointermove',e=>{if(e.pointerId!==par||!g||g.over||g.type!=='aim')return;e.stopImmediatePropagation();const k=1.6/el.clientWidth;g.ux+=(e.clientX-sonX)*k;g.uy+=(e.clientY-sonY)*k;sonX=e.clientX;sonY=e.clientY},true)
 for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>{if(e.pointerId!==par)return;par=null;if(g){g.hold=false;if(t==='pointerup')api.release();else g.charge=false}},true)
 addEventListener('mousemove',e=>{if(g&&!g.over&&g.type==='aim'){const k=document.pointerLockElement?.0026:.0045;g.ux+=e.movementX*k;g.uy+=e.movementY*k}})
 addEventListener('keydown',e=>{if(g&&g.type==='aim'&&(e.code==='ShiftLeft'||e.code==='ShiftRight'))g.hold=true})
 addEventListener('keyup',e=>{if(g&&g.type==='aim'&&(e.code==='ShiftLeft'||e.code==='ShiftRight'))g.hold=false})
 const $=s=>el.querySelector(s)
 const ring=$('.skRing'),arc=$('.skArc'),needle=$('.skNeedle'),center=$('.skCenter'),bar=$('.skBar'),zone=$('.skZone'),fill=$('.skFill'),mark=$('.skMark'),hint=$('.skHint'),dots=$('.skDots'),title=$('.skTitle')
 let g=null
 const aim=$('.skAim'),cross=$('.skCross'),guc=$('.skGuc'),gucD=$('.skGuc .gd')
 const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
 {const B=$('.skBoard');let h='<circle r="104" fill="#151515"/>'
  const seg=(r0,r1,a0,a1,c)=>{const p=(r,a)=>(Math.sin(a)*r).toFixed(2)+' '+(-Math.cos(a)*r).toFixed(2);return '<path fill="'+c+'" d="M '+p(r0,a0)+' L '+p(r1,a0)+' A '+r1+' '+r1+' 0 0 1 '+p(r1,a1)+' L '+p(r0,a1)+' A '+r0+' '+r0+' 0 0 0 '+p(r0,a0)+' Z"/>'}
  for(let i=0;i<20;i++){const a0=(i-.5)*TAU/20,a1=(i+.5)*TAU/20,dark=i%2===0
   h+=seg(9.4,57,a0,a1,dark?'#1c1c1c':'#efe3c4')+seg(57,61.7,a0,a1,dark?'#d23434':'#2a9d4a')+seg(61.7,93.5,a0,a1,dark?'#1c1c1c':'#efe3c4')+seg(93.5,98,a0,a1,dark?'#d23434':'#2a9d4a')
   h+='<text x="'+(Math.sin(i*TAU/20)*104).toFixed(1)+'" y="'+(-Math.cos(i*TAU/20)*104+3).toFixed(1)+'" class="skNum">'+ORDER[i]+'</text>'}
  h+='<circle r="9.4" fill="#2a9d4a"/><circle r="3.9" fill="#d23434"/>';B.innerHTML=h}
 const dartScore=(x,y)=>{const r=Math.hypot(x,y)*98;if(r<=3.9)return [50,'Tam orta!'];if(r<=9.4)return [25,'Dış merkez'];if(r>98)return [0,'Dışarı'];let a=Math.atan2(x,-y);a=wrap(a+TAU/40);const n=ORDER[Math.floor(a/(TAU/20))%20];if(r>=93.6)return [n*2,'Çift '+n];if(r>=56.9&&r<=61.7)return [n*3,'Üçlü '+n];return [n,String(n)]}
 const arcPath=(c,w)=>{const a=c-w,b=c+w,p=t=>[Math.sin(t)*46,-Math.cos(t)*46].map(v=>v.toFixed(2)).join(' ');return 'M '+p(a)+' A 46 46 0 0 1 '+p(b)}
 function flash(kind){el.classList.remove('good','bad');void el.offsetWidth;el.classList.add(kind)}
 function setDots(){dots.innerHTML=(g.stages||[0]).map((_,i)=>'<i class="'+(i<g.hits?'on':i===g.stage?'now':'')+'"></i>').join('')}
 function newStage(){
  const s=g.stages[g.stage]
  g.t=0;g.angle=Math.random()*TAU;g.center=g.angle+(.55+Math.random()*.3)*TAU*Math.sign(s.speed);g.done=false
  arc.setAttribute('d',arcPath(g.center,s.width));title.textContent=s.label;setDots()
  hint.textContent=g.hintText||'Yeşilde bas · Boşluk / tık'
 }
 function finish(ok,reason){
  const cb=g.onDone,res={ok,hits:g.hits,misses:g.misses,score:g.score||0,reason,x:g.x,y:g.y,label:g.label}
  el.classList.add(ok?'win':'lose');hint.textContent=reason||''
  const keep=g;setTimeout(()=>{if(g===keep){el.hidden=true;g=null}},ok?650:900)
  keep.over=true;cb&&cb(res)
 }
 const api={dartScore,
  get active(){return !!g&&!g.over},
  get guc(){return g?.type==='aim'&&!g.over?g.charge?g.pow:0:-1},
  get type(){return g&&!g.over?g.type:''},
  // def: {type, stages:[{label,speed,width,dur}], strict, dur, target, title, hint}
  start(def,onDone){
   if(window.gsettings?.assist){def={...def};if(def.stages)def.stages=def.stages.map(s=>({...s,speed:s.speed*.7,width:Math.min(1.2,s.width*1.4)}));if(def.need)def.need*=.7;if(def.target)def.target=Math.ceil(def.target*.7);if(def.speed)def.speed*=.75;if(def.wobble)def.wobble*=.6;if(def.lo!=null&&def.hi!=null){const c=(def.lo+def.hi)/2,w=(def.hi-def.lo)*.7;def.lo=c-w;def.hi=c+w}}
   g={...def,onDone,hits:0,misses:0,stage:0,t:0,over:false,hold:false,v:def.start??.3,score:0,count:0,clock:0}
   el.hidden=false;el.className='sk-'+def.type
   ring.style.display=def.type==='ring'||def.type==='mash'?'':'none'
   bar.style.display=def.type==='balance'||def.type==='power'||def.type==='aim'?'':'none';if(def.type==='aim'){zone.style.left='67.7%';zone.style.width='7.6%';mark.style.left='0'}
   aim.style.display=def.type==='aim'?'':'none'
   if(def.type==='ring')newStage()
   if(def.type==='balance'){g.lo=def.lo??.55;g.hi=def.hi??.74;zone.style.left=g.lo*100+'%';zone.style.width=(g.hi-g.lo)*100+'%';title.textContent=def.title;dots.innerHTML='';hint.textContent=def.hint||'Basılı tut: sıcak · bırak: soğuk'}
   if(def.type==='power'){g.lo=def.lo??.45;g.hi=def.hi??.57;zone.style.left=g.lo*100+'%';zone.style.width=(g.hi-g.lo)*100+'%';title.textContent=def.title;dots.innerHTML=def.dots||'';fill.style.width='0';hint.textContent=def.hint||'Güç yeşilde iken bas';g.v=0}
   if(def.type==='aim'){title.textContent=def.title;dots.innerHTML=def.dots||'';hint.textContent=dokun?'Parmağını sürükle, nişan al. Güç yeşildeyken bırak.':def.hint||'Fareyle nişan al · Shift: nefesini tut · basılı tut, yeşilde bırak';g.ux=(Math.random()-.5)*.5;g.uy=(Math.random()-.5)*.5;g.ax=g.ux;g.ay=g.uy;g.seed=Math.random()*9;g.breath=1;g.hold=false;g.pow=0;g.charge=false}
   if(def.type==='mash'){title.textContent=def.title;dots.innerHTML='';arc.setAttribute('d','');hint.textContent=def.hint||'Hızlı hızlı bas!'}
  },
  cancel(){if(g){el.hidden=true;g=null}},
  press(){
   if(!g||g.over)return
   if(g.type==='ring'){
    if(g.done)return
    const s=g.stages[g.stage]
    const now=g.angle+s.speed*TAU*Math.min(.06,(performance.now()-(g.stamp||0))/1000)
    if(gap(now,g.center)<=s.width){
     g.hits++;g.done=true;flash('good');sfx?.tick?.(g.hits);g.onHit?.(g.hits,g.stage);hint.textContent=['İsabet!','Temiz!','Kusursuz!'][Math.min(2,g.hits-1)]
     setDots()
     if(!s.dur){g.stage++;if(g.stage>=g.stages.length)return finish(true,'Tamam!');newStage()}
    }else{
     g.misses++;flash('bad');sfx?.miss?.();g.onMiss?.(g.misses)
     if(g.strict)return finish(false,'Iskaladın')
     hint.textContent='Kaçtı, tekrar dene'
    }
   }else if(g.type==='balance')g.hold=true
   else if(g.type==='power'){const v=g.v;flash(v>=g.lo&&v<=g.hi?'good':'bad');g.score=v;return finish(true,v>=g.lo&&v<=g.hi?'Tam güç':v<g.lo?'Zayıf':'Sert')}
   else if(g.type==='aim'){if(!g.charge){g.charge=true;g.pow=0;g.dirP=1}}
   else if(g.type==='mash'){g.count++;flash('good');sfx?.tick?.(1)}
  },
  release(){if(!g)return;if(g.type!=='aim'){g.hold=false;return}
   if(!g.charge||g.over)return;g.charge=false
   // atış: el titremesi + saçılma + kol gücü. Güç azsa ok düşer, fazlaysa yukarı kaçar
   const n=()=>(Math.random()+Math.random()+Math.random()-1.5)*.62,e=g.pow-.715,off=Math.abs(e)<.038?0:e-Math.sign(e)*.038
   g.ax+=n()*(.095+(g.wobble||.2)*.13);g.ay+=n()*(.095+(g.wobble||.2)*.13)-off*2.1
   const [pts,label]=dartScore(g.ax,g.ay);g.score=pts;g.x=g.ax;g.y=g.ay;g.label=label;g.pushed=e;flash(pts?'good':'bad');finish(true,label+(pts?' · '+pts:''))},
  update(dt){
   if(!g||g.over)return
   g.clock+=dt
   if(g.type==='ring'){
    const s=g.stages[g.stage]
    g.t+=dt;g.angle+=s.speed*TAU*dt;g.stamp=performance.now()
    needle.setAttribute('transform','rotate('+(wrap(g.angle)*180/Math.PI).toFixed(1)+')')
    ring.classList.toggle('inside',!g.done&&gap(g.angle,g.center)<=s.width)
    center.textContent=s.dur?Math.max(0,s.dur-g.t).toFixed(1):''
    if(s.dur&&g.t>=s.dur){
     if(!g.done){g.misses++;g.onMiss?.(g.misses);if(g.strict)return finish(false,'Geç kaldın')}
     g.stage++;if(g.stage>=g.stages.length)return finish(g.hits>=g.stages.length||!g.strict,g.hits>=g.stages.length?'Tamam!':'')
     newStage()
    }
   }
   if(g.type==='balance'){
    const push=g.hold?.62:-.5,noise=Math.sin(g.clock*2.3)*.18+Math.sin(g.clock*5.1)*.1
    g.v=Math.max(0,Math.min(1,g.v+(push+noise)*dt))
    const ok=g.v>=g.lo&&g.v<=g.hi
    if(ok)g.score+=dt
    mark.style.left=g.v*100+'%';fill.style.width=Math.min(100,g.score/g.need*100)+'%'
    el.classList.toggle('hot',g.v>g.hi);el.classList.toggle('cold',g.v<g.lo)
    hint.textContent=ok?'Tam kıvamında':g.v>g.hi?'Çok sıcak!':'Buz gibi!'
    if(g.score>=g.need)return finish(true,'Mis gibi')
    if(g.clock>=g.dur)return finish(false,g.v>g.hi?'Haşlandın':'Dondun')
   }
   if(g.type==='power'){
    const ph=(g.clock*(g.speed||1.25))%2;let u=ph<1?ph:2-ph;g.v=u*u*(3-2*u)
    mark.style.left=g.v*100+'%';fill.style.width=g.v*100+'%'
    if(g.clock>=(g.dur||8))return finish(false,'Süre bitti')
   }
   if(g.type==='aim'){
    const hold=g.hold&&g.breath>0;g.breath=Math.max(0,Math.min(1,g.breath+(hold?-dt*.7:dt*.13)))
    const w=(g.wobble||.18)*(hold?.38:1)*(g.breath<=0&&g.hold?1.8:1)*(g.charge?1.2:1),t=g.clock+g.seed
    if(g.charge){g.pow+=g.dirP*dt*1.7;if(g.pow>1){g.pow=1;g.dirP=-1}if(g.pow<0){g.pow=0;g.dirP=1}}mark.style.left=g.pow*100+'%';guc.style.opacity=g.charge?1:0;gucD.setAttribute('stroke-dasharray',(g.pow*100).toFixed(1)+' 200');gucD.classList.toggle('tam',g.pow>=.677&&g.pow<=.753)
    const sx=Math.sin(t*1.7)*.55+Math.sin(t*3.9)*.25+Math.sin(t*.6)*.2,sy=Math.cos(t*1.3)*.5+Math.sin(t*4.4)*.22+Math.cos(t*.8)*.25
    g.ux=Math.max(-1.3,Math.min(1.3,g.ux));g.uy=Math.max(-1.3,Math.min(1.3,g.uy))
    g.ax=g.ux+sx*w*.55;g.ay=g.uy+sy*w*.55
    fill.style.width=g.breath*100+'%'
    cross.setAttribute('transform','translate('+(g.ax*98).toFixed(1)+' '+(g.ay*98).toFixed(1)+')')
    if(g.clock>=(g.dur||10))return finish(false,'Süre bitti')
   }
   if(g.type==='mash'){
    const left=Math.max(0,g.dur-g.clock),p=Math.min(1,g.count/g.target)
    arc.setAttribute('d',p>0?arcPath(p*Math.PI,p*Math.PI):'')
    needle.setAttribute('transform','rotate('+(p*360).toFixed(1)+')')
    center.textContent=g.count+'/'+g.target
    hint.textContent=left.toFixed(1)+' sn · hızlı bas!'
    if(g.count>=g.target)return finish(true,'Açıldı!')
    if(left<=0)return finish(false,'Taştı!')
   }
  }
 }
 return api
}

