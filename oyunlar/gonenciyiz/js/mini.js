
// ═══════════════ v13 mini oyunlar: her biri yaptığın hareketin kendisi ═══════════════
// sarma  : kağıdı çek → tütünü diz → filtreyi koy → kıvır → yala, yapıştır
// ikinma : Boşluk ile ıkın, kıvam yeşildeyken çıkan tuşa bas → bok düşer
// pompa  : W/S ile pompala, aşırı hızda su taşar
// dus    : A/D batarya, sıcaklık gecikmeli tepki verir; fareyle kirleri ov
// Fare imleç kilidindeyken sanal imleç kullanılır (oyun duraklamaz).
import {miniResim,KIR} from './miniresim.js'
const W=760,H=460,LIME='#d4ff1e',CREAM='#f4ead2',INK='#141416',RED='#ff3d5a',BROWN='#6b4423'
const rnd=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2
export function makeMini({sfx,tone,sakin}={}){
 const el=document.createElement('div');el.id='mini';el.hidden=true
 el.innerHTML=`<div class="miCard"><div class="miTop"><b class="miTitle"></b><span class="miStep"></span></div><canvas width="${W*2}" height="${H*2}"></canvas><div class="miTus" hidden></div><div class="miHint"></div></div>`
 document.body.append(el)
 const cv=el.querySelector('canvas'),c=cv.getContext('2d'),$t=el.querySelector('.miTitle'),$s=el.querySelector('.miStep'),$h=el.querySelector('.miHint'),$b=el.querySelector('.miTus')
 // dokunmatik ekranda klavye yok (v71): her aşama kendi tuşlarını düğme olarak verir; [kod, yazı]
 const dokunmatik=matchMedia('(pointer:coarse)').matches,parmak=new Map();let tusIz=''
 function tuslar(){const L=dokunmatik&&g&&!son?[...(g.tus?.()||[]),['KeyB','Vazgeç','cik']]:[],iz=L.join();if(iz===tusIz)return;tusIz=iz;parmak.clear();for(const k in keys)keys[k]=false;$b.hidden=!L.length;$b.innerHTML=L.map(([k,t,c])=>`<button data-k="${k}" class="${c||''}">${t}</button>`).join('')}
 function bas(k){if(k==='KeyB'){end({ok:false,reason:'Vazgeçtin',cancel:true});return}keys[k]=true;g.key?.(k,true)}
 c.scale(2,2)
 const R=miniResim(c,'assets/mini/',{sakin})
 let son=null // bitiş karesi: {r:sonuç,t:kalan süre}
 let gercek=.016 // kırpılmamış kare süresi: yavaş bilgisayarda çekiş hızı şişmesin
 let g=null,tur='',cb=null,raf=0,last=0
 const cur={x:W/2,y:H/2,down:false},keys={}
 const play=(n,o)=>{try{sfx?.play(n,o)}catch{}}
 const beep=(f,d=.06,v=.06,type='triangle')=>{try{tone?.({f,dur:d,vol:v,type})}catch{}}
 // ── giriş
 function toCanvas(e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
 // pointerdown iptal edilince tarayıcı basılıyken mousemove göndermez: sürükleme pointermove ile izlenir
 addEventListener('mousemove',e=>{if(g)e.stopImmediatePropagation()},true)
 addEventListener('pointermove',e=>{if(!g)return;e.stopImmediatePropagation();if(parmak.has(e.pointerId))return;if(document.pointerLockElement){const r=cv.getBoundingClientRect();cur.x=clamp(cur.x+e.movementX*W/r.width,0,W);cur.y=clamp(cur.y+e.movementY*H/r.height,0,H)}else{const p=toCanvas(e);cur.x=p.x;cur.y=p.y}},true)
 const down=e=>{if(!g)return;e.stopImmediatePropagation();e.preventDefault();if(e.button!==0)return;const tb=e.target.closest?.('.miTus button');if(tb){if(!son){parmak.set(e.pointerId,[tb.dataset.k,tb]);tb.classList.add('bas');bas(tb.dataset.k)}return}if(son&&dokunmatik&&son.t<.55)return end(son.r);if(e.pointerType==='touch'){const p=toCanvas(e);cur.x=p.x;cur.y=p.y}cur.down=true;if(!son)g.mouse?.('down')}
 const up=e=>{if(!g)return;const q=parmak.get(e.pointerId);if(q){parmak.delete(e.pointerId);q[1].classList.remove('bas');keys[q[0]]=false;if(!son)g.key?.(q[0],false);return}if(cur.down){cur.down=false;if(!son)g.mouse?.('up')}}
 addEventListener('pointerdown',down,true);addEventListener('mousedown',e=>{if(g){e.stopImmediatePropagation();e.preventDefault()}},true);addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true)
 addEventListener('keydown',e=>{if(!g)return;e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return
  if(son){if(son.t<.55)end(son.r);return}
  if(e.code==='Escape'||e.code==='KeyB'){end({ok:false,reason:'Vazgeçtin',cancel:true});return}
  keys[e.code]=true;g.key?.(e.code,true)},true)
 addEventListener('keyup',e=>{if(!g)return;keys[e.code]=false;if(!son)g.key?.(e.code,false)},true)
 // ── çizim yardımcıları
 const rr=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)}
 const txt=(s,x,y,size=20,col=CREAM,align='center',font='Outfit',kontur=0)=>{c.font=`${font==='Marker'?400:800} ${size}px ${font==='Marker'?'Marker, Outfit':'Outfit'}, sans-serif`;c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';if(kontur){c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=size*.2;c.strokeText(s,x,y);c.fillStyle=col}c.fillText(s,x,y)}
 const bar=(x,y,w,h,v,lo,hi,label)=>{rr(x,y,w,h,h/2);c.fillStyle='#232227';c.fill();if(lo!=null){c.fillStyle='#d4ff1e44';c.fillRect(x+w*lo,y,w*(hi-lo),h)}rr(x,y,Math.max(h,w*clamp(v,0,1)),h,h/2);c.fillStyle=lo!=null&&(v<lo||v>hi)?RED:LIME;c.fill();if(label)txt(label,x,y-12,12,'#a8a39a','left')}
 const vbar=(x,y,w,h,v,lo,hi,label)=>{rr(x,y,w,h,8);c.fillStyle='#232227';c.fill();c.fillStyle='#d4ff1e40';c.fillRect(x,y+h*(1-hi),w,h*(hi-lo));const fh=h*clamp(v,0,1);rr(x,y+h-fh,w,fh,8);c.fillStyle=v<lo?'#7c7a84':v>hi?RED:LIME;c.fill();if(label)txt(label,x+w/2,y+h+16,12,'#a8a39a')}
 const keycap=(k,x,y,s=1,hot=false)=>{rr(x-22*s,y-22*s,44*s,44*s,9*s);c.fillStyle=hot?LIME:CREAM;c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();txt(k,x,y+1,22*s,INK)}
 const cursor=()=>{c.save();c.translate(cur.x,cur.y);c.beginPath();c.moveTo(0,0);c.lineTo(0,18);c.lineTo(5,13);c.lineTo(12,13);c.closePath();c.fillStyle=cur.down?LIME:CREAM;c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke();c.restore()}
 const pop=[]
 const say=(s,x,y,col=LIME)=>(pop.length=0,pop.push({s,x,y,col,t:0}))
 // ═══════════ SARMA ═══════════
 function gSarma(o){
  const stages=['Kağıdı çek','Tütünü diz','Filtreyi koy','Kıvır','Yala, yapıştır']
  let st=0,t=0,miss=0,q=[],grab=false,pull=0,lastY=0,speed=0,torn=0
  const seg=new Array(10).fill(0);let spill=0
  let tip={x:640,y:380,held:false},roll=0,tight=.4,lastKey='',looseT=0
  let tongue=0,tongueDir=1,tries=2,gum={a:.42,b:.58}
  const P={x:120,y:200,w:520,h:64}
  const next=v=>{q.push(v);st++;t=0;beep(660+st*90,.08);say(['Temiz çekiş','İyi dağıldı','Yerinde','Sıkı sardın','Mühürlendi'][st-1]+'!',W/2,90);if(st>=stages.length){const avg=q.reduce((a,b)=>a+b,0)/q.length;return {ok:true,hits:3,quality:avg}}}
  const fail=r=>({ok:false,reason:r,hits:0})
  return {title:'Ciguranzi',steps:stages,get step(){return st},
   probe:()=>({st,t,pull,speed,torn,seg:[...seg],tip:{...tip},roll,tight,tongue,gum,tries}),
   tus:()=>st===3?[['KeyA','A'],['KeyD','D']]:st===4?[['Space','Yala']]:[],
   hint(){return ['Kağıdın ucunu tut, yavaşça yukarı çek. Hızlı çekersen yırtılır.','Basılı tutup kağıt boyunca gezdir. Her bölüm dolsun, taşırma.','Filtreyi sürükle, kağıdın sol ucuna bırak.','A ve D sırayla: ritmi koru. Sıkılık yeşilde kalsın.',dokunmatik?'Dil şeridin ortasına gelince dokun.':'Dil şeridin ortasına gelince tıkla ya da Boşluk.'][st]},
   mouse(k){
    if(st===0&&k==='down'&&Math.hypot(cur.x-W/2,cur.y-(300-pull))<46){grab=true;lastY=cur.y}
    if(st===0&&k==='up')grab=false
    if(st===2&&k==='down'&&Math.hypot(cur.x-tip.x,cur.y-tip.y)<40)tip.held=true
    if(st===2&&k==='up'&&tip.held){tip.held=false;if(Math.abs(tip.x-(P.x+18))<34&&Math.abs(tip.y-(P.y+P.h/2))<34){play('rpg_cloth1',{vol:.4});return next(1-Math.min(1,t/4)*.4)}else say('Uca değil!',tip.x,tip.y-40,RED)}
    if(st===4&&k==='down')return lick()
   },
   key(k,d){
    if(!d)return
    if(st===3&&(k==='KeyA'||k==='KeyD')){
     if(k===lastKey){tight+=.12;beep(220,.05,.05,'square');return}
     lastKey=k;tight+=.11;roll+=.075;play('rpg_cloth3',{vol:.15,rate:1+rnd()*.4})
    }
    if(st===4&&(k==='Space'||k==='Enter'))return lick()
   },
   update(dt){
    t+=dt
    if(st===0){
     if(grab){const dy=lastY-cur.y;lastY=cur.y;speed=speed*.8+dy/gercek*.2;if(dy>0)pull+=dy
      if(speed>900){torn++;miss++;grab=false;pull=0;speed=0;play('rpg_cloth3',{vol:.5,rate:.6});say('Yırtıldı!',W/2,180,RED);if(torn>=2)return fail('İki kağıt yırttın')}}
     if(pull>=150)return next(1-torn*.3)
     if(t>7)return fail('Kağıdı çekemedin')
    }
    if(st===1){
     const over=cur.x>P.x&&cur.x<P.x+P.w&&Math.abs(cur.y-(P.y+P.h/2))<P.h
     if(cur.down&&over){const i=clamp(Math.floor((cur.x-P.x)/P.w*seg.length),0,seg.length-1);seg[i]+=dt*1.5;if(seg[i]>1.35){spill+=dt;seg[i]=1.35}}
     if(seg.every(v=>v>=.6)){const m=seg.reduce((a,b)=>a+b,0)/seg.length,dev=Math.sqrt(seg.reduce((a,b)=>a+(b-m)**2,0)/seg.length);return next(clamp(1-dev*1.6-spill*.25,.2,1))}
     if(t>9)return fail('Tütün eksik kaldı')
    }
    if(st===2){if(tip.held){tip.x=cur.x;tip.y=cur.y}if(t>6)return fail('Filtresiz kaldı')}
    if(st===3){
     tight=Math.max(0,tight-dt*.32)
     if(tight>1){return fail('Çok sıktın, kağıt yırtıldı')}
     if(tight<.22){looseT+=dt;roll=Math.max(0,roll-dt*.12)}else looseT=0
     if(roll>=1)return next(clamp(1-Math.abs(tight-.55)*1.2,.3,1))
     if(t>10)return fail('Gevşek kaldı, dağıldı')
    }
    if(st===4){tongue+=tongueDir*dt*(.9+t*.08);if(tongue>1){tongue=1;tongueDir=-1}if(tongue<0){tongue=0;tongueDir=1}}
   },
   draw(){
    if(R.hazir('sarma'))return R.sarma({st,pull,grab,speed,seg,tip,roll,tight,lastKey,tongue,gum,tries,cur,P})
    // masa
    c.fillStyle='#3a2a1e';c.fillRect(0,0,W,H);c.fillStyle='#4a3626';for(let i=0;i<12;i++)c.fillRect(0,i*40+((i*13)%7),W,2)
    if(st===0){
     // kâğıt defteri (özgün marka)
     const bx=W/2-130,by=300
     c.save();c.translate(W/2,300-pull);rr(-60,-56,120,80,4);c.fillStyle='#fbf8ef';c.fill();c.strokeStyle='#d9d2c0';c.stroke();c.restore()
     rr(bx,by,260,130,14);c.fillStyle='#1f6b34';c.fill();rr(bx+10,by+10,240,110,10);c.strokeStyle='#bfe36a';c.lineWidth=3;c.stroke()
     txt('GÖNENGO',W/2,by+52,40,'#f4ffd9','center','Marker');txt('ince · doğal · 34. kat',W/2,by+92,14,'#bfe36a')
     c.beginPath();c.ellipse(bx+30,by+30,10,18,.6,0,TAU);c.fillStyle='#bfe36a';c.fill()
     if(!grab){c.strokeStyle=LIME;c.setLineDash([6,6]);c.beginPath();c.moveTo(W/2,260-pull);c.lineTo(W/2,120);c.stroke();c.setLineDash([])}
     bar(W/2-120,40,240,10,Math.min(1,Math.abs(speed)/900),0,.7,'Çekiş hızı')
    }
    if(st>=1&&st<=2){
     rr(P.x,P.y,P.w,P.h,6);c.fillStyle='#fbf8ef';c.fill();c.strokeStyle='#e3dccb';c.stroke()
     seg.forEach((v,i)=>{const x=P.x+P.w*i/seg.length;for(let k=0;k<Math.min(1.35,v)*26;k++){c.fillStyle=k%3?'#6b4a2b':'#8a6239';c.fillRect(x+((k*37+i*11)%50),P.y+P.h/2-8+((k*17)%16)-Math.min(1,v)*4,3,2)}
      if(st===1){c.fillStyle=v>1.15?RED:v>=.6?LIME:'#555';c.fillRect(x+4,P.y+P.h+8,P.w/seg.length-8,5)}})
     if(st===1){c.save();c.translate(cur.x,cur.y-26);rr(-28,-22,56,40,10);c.fillStyle='#2b5d3a';c.fill();txt('TÜTÜN',0,0,10,CREAM);c.restore();if(cur.down)for(let i=0;i<3;i++){c.fillStyle='#6b4a2b';c.fillRect(cur.x-6+rnd()*12,cur.y-8+rnd()*10,2,2)}}
     if(st===2){c.strokeStyle=LIME;c.setLineDash([5,5]);rr(P.x+4,P.y+P.h/2-20,30,40,6);c.stroke();c.setLineDash([]);c.save();c.translate(tip.x,tip.y);rr(-14,-20,28,40,6);c.fillStyle='#e9d9b0';c.fill();for(let i=-12;i<14;i+=5){c.fillStyle='#b9a37a';c.fillRect(i,-18,1.5,36)}c.restore()}
    }
    if(st===3){
     const r=40-roll*22;c.save();c.translate(W/2,220)
     c.fillStyle='#fbf8ef';rr(-260,-r,520,r*2,r);c.fill();for(let i=0;i<9;i++){c.strokeStyle='#e0d8c4';c.beginPath();const x=-240+((i*60+roll*600)%480);c.moveTo(x,-r);c.lineTo(x+8,r);c.stroke()}
     c.restore()
     bar(W/2-200,330,400,14,tight,.25,.75,'Sıkılık');bar(W/2-200,380,400,10,roll,null,null,'Sarım')
     keycap('A',W/2-60,80,1,lastKey!=='KeyA');keycap('D',W/2+60,80,1,lastKey!=='KeyD')
    }
    if(st===4){
     c.save();c.translate(W/2,210);c.fillStyle='#fbf8ef';rr(-250,-20,500,40,20);c.fill();c.fillStyle='#e8dcae';c.fillRect(-250+500*gum.a,-20,500*(gum.b-gum.a),6);c.restore()
     const x=W/2-250+500*tongue;c.save();c.translate(x,150);c.beginPath();c.ellipse(0,0,22,30,0,0,TAU);c.fillStyle='#ff7a93';c.fill();c.strokeStyle='#c94a63';c.beginPath();c.moveTo(0,-20);c.lineTo(0,18);c.stroke();c.restore()
     c.strokeStyle=LIME;c.lineWidth=3;c.strokeRect(W/2-250+500*gum.a,180,500*(gum.b-gum.a),60);txt('Hak: '+tries,W/2,320,16,CREAM)
    }
   }}
  function lick(){
   if(tongue>=gum.a&&tongue<=gum.b){play('impact_soft_medium',{vol:.3,rate:1.6});return next(1-Math.abs(tongue-.5)*4)}
   tries--;miss++;say('Kaydı!',W/2,120,RED);beep(180,.12,.07,'square');gum={a:.4+rnd()*.08,b:0};gum.b=gum.a+.12
   if(tries<=0)return fail('Yapışmadı, açıldı')
  }
 }
 // ═══════════ IKINMA ═══════════
 function gIkinma(o){
  const KEYS=['KeyA','KeyS','KeyD','KeyW','KeyJ','KeyK','KeyL','KeyE'],label=k=>k.slice(3)
  let strain=0,green=0,prompt=null,hits=0,misses=0,t=0,vein=0,poops=[],farts=[],win=1.5
  return {title:'Ikınma',steps:['1','2','3'],get step(){return hits},
   probe:()=>({strain,prompt,hits,misses,t}),
   tus:()=>[['Space','Ikın']],
   hint(){return dokunmatik?'Ikın düğmesini basılı tut. Kıvam yeşildeyken çıkan harfe dokun. Fazla ıkınma!':'Boşluk basılı: ıkın. Kıvam yeşildeyken çıkan tuşa bas. Fazla ıkınma!'},
   mouse(k){if(dokunmatik&&k==='down'&&prompt&&Math.hypot(cur.x-prompt.x,cur.y-prompt.y)<80)return g.key(prompt.k,true)},
   key(k,d){
    if(!d||k==='Space')return
    if(!prompt)return
    if(k===prompt.k){hits++;o.onHit?.();poops.push({x:W/2+(rnd()-.5)*14,y:205,v:0,rot:rnd()*6,land:false});prompt=null;green=0;win=Math.max(.75,win-.25);strain*=.55;say(['Bir!','İki!','Üç! Rahatladın'][hits-1]||'!',W/2,90)
     if(hits>=3)return {ok:true,hits,misses}}
    else{misses++;o.onMiss?.();farts.push({x:W/2,y:200,t:0});prompt=null;green=0;say('Yanlış tuş!',W/2,90,RED)}
   },
   update(dt){
    t+=dt
    strain=clamp(strain+(keys.Space?dt*.42:-dt*.5),0,1.05)
    if(strain>.55&&strain<.82){green+=dt;if(!prompt&&green>.35)prompt={k:KEYS[Math.floor(rnd()*KEYS.length)],t:win,max:win,x:W/2+(rnd()-.5)*240,y:110+rnd()*40}}else if(!prompt)green=0
    if(prompt){prompt.t-=dt;if(prompt.t<=0){misses++;o.onMiss?.();farts.push({x:W/2,y:200,t:0});prompt=null;say('Kaçtı…',W/2,90,RED)}}
    if(strain>.95){vein+=dt;if(vein>.6){vein=0;strain=.3;misses++;o.onMiss?.();say('Damar çıktı!',W/2,140,RED);beep(120,.25,.08,'sawtooth')}}else vein=Math.max(0,vein-dt)
    for(const p of poops)if(!p.land){p.v+=900*dt;p.y+=p.v*dt;if(p.y>360){p.land=true;p.y=360;play('impact_soft_heavy',{vol:.4,rate:1.4})}}
    farts.forEach(f=>f.t+=dt)
    if(t>22)return {ok:hits>0,hits,misses,reason:'Süre doldu'}
   },
   draw(){
    if(R.hazir('ikinma'))return R.ikinma({strain,hits,misses,prompt,ad:prompt&&label(prompt.k),son:sonuc()})
    c.fillStyle='#d9e4e8';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=46)for(let y=0;y<H;y+=46){c.strokeStyle='#c5d2d8';c.strokeRect(x,y,46,46)}
    // klozet
    c.beginPath();c.ellipse(W/2,380,150,46,0,0,TAU);c.fillStyle='#fdfdfd';c.fill();c.strokeStyle='#b9c4c9';c.lineWidth=4;c.stroke()
    c.beginPath();c.ellipse(W/2,380,112,30,0,0,TAU);c.fillStyle='#7fc4dc';c.fill()
    for(const p of poops){c.save();c.translate(p.x,p.y);c.fillStyle=BROWN;for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,-i*9,18-i*5,8-i,0,0,TAU);c.fill()}c.restore()}
    // kalça (çizgi film)
    const sq=1-strain*.08
    c.save();c.translate(W/2,170);c.scale(1+strain*.04,sq)
    c.fillStyle='#3a5d8a';c.fillRect(-150,-120,300,40)
    for(const s of [-1,1]){c.beginPath();c.ellipse(s*66,-10,84,96,0,0,TAU);c.fillStyle='#f0bf9a';c.fill();c.strokeStyle='#c98f6b';c.lineWidth=3;c.stroke()}
    c.strokeStyle='#a8714f';c.lineWidth=4;c.beginPath();c.moveTo(0,-90);c.quadraticCurveTo(-4,0,0,80);c.stroke()
    if(strain>.6){c.fillStyle='#ff9b9b55';c.beginPath();c.ellipse(-70,-20,30,18,0,0,TAU);c.ellipse(70,-20,30,18,0,0,TAU);c.fill()}
    c.restore()
    for(const f of farts)if(f.t<1.2){c.globalAlpha=1-f.t/1.2;for(let i=0;i<5;i++){c.beginPath();c.arc(f.x+(i-2)*30+f.t*20*(i-2),f.y+f.t*-60-i*6,16+f.t*30,0,TAU);c.fillStyle='#b6c46a';c.fill()}c.globalAlpha=1}
    vbar(40,90,30,280,strain,.55,.82,'Ikınma')
    if(prompt){keycap(label(prompt.k),prompt.x,prompt.y,1.3,true);c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.arc(prompt.x,prompt.y,40,-Math.PI/2,-Math.PI/2+TAU*prompt.t/prompt.max);c.stroke()}
    txt(hits+' / 3',W-70,60,30,INK,'center','Marker')
   }}
 }
 // ═══════════ POMPA ═══════════
 function gPompa(o){
  let press=0,water=.2,lastK='',lastT=0,t=0,plY=0,strokes=0,agir=0,az=false
  return {title:'Pompala!',steps:['•'],get step(){return 0},
   probe:()=>({press,water,t}),
   tus:()=>[['KeyW','Yukarı'],['KeyS','Aşağı']],
   hint(){return dokunmatik?'Yukarı ve Aşağı, sırayla. Yavaş kalırsan açılmaz, çok hızlı basarsan taşar.':'W ve S sırayla. Yavaş kalırsan açılmaz, çok hızlı basarsan taşar.'},
   key(k,d){if(!d||(k!=='KeyW'&&k!=='KeyS'))return
    if(k===lastK){water+=.04;return}
    const dtk=t-lastT;lastT=t;lastK=k;plY=k==='KeyS'?1:0;strokes++
    if(dtk<.16){water+=.09;say('Taşıyor!',W/2,110,RED);play('impact_soft_medium',{vol:.3,rate:.7})}else{const yavas=dtk>=.45;press+=yavas?.045:.085;agir=yavas&&strokes>1?agir+1:0;if(agir&&agir%2===0)say('Daha hızlı!',W/2,110);play('impact_soft_medium',{vol:.25,rate:1.3+rnd()*.3})}
    if(press>=1)return {ok:true}},
   update(dt){t+=dt;press=Math.max(0,press-dt*.035);water=Math.max(.15,water-dt*.05);if(water>=1)return {ok:false,reason:'Taştı'};if(t>5.5&&!az){az=true;say('Süre bitiyor!',W/2,150,RED)}if(t>8)return {ok:false,reason:'Açılmadı'}},
   draw(){
    if(R.hazir('pompa'))return R.pompa({press,water,plY,lastK,son:sonuc()})
    c.fillStyle='#dfe8eb';c.fillRect(0,0,W,H)
    c.beginPath();c.ellipse(W/2,350,170,60,0,0,TAU);c.fillStyle='#fff';c.fill();c.strokeStyle='#b9c4c9';c.lineWidth=4;c.stroke()
    c.beginPath();c.ellipse(W/2,350-water*40,130,40,0,0,TAU);c.fillStyle='#8aa86a';c.fill()
    const y=150+plY*90;c.fillStyle='#8a5a2b';c.fillRect(W/2-8,y-140,16,160);c.beginPath();c.ellipse(W/2,y+30,60,26,0,0,TAU);c.fillStyle='#c4281c';c.fill()
    vbar(60,100,30,260,press,.999,1,'Basınç');vbar(W-90,100,30,260,water,0,.75,'Su')
   }}
 }
 // ═══════════ DUŞ ═══════════
 function gDus(o){
  let mix=o.start??.5,temp=o.start??.5,t=0,comfort=0,dirt=[],lo=o.lo??.45,hi=o.hi??(lo+.18),drift=0,bad=0
  for(const [x,y] of [...KIR].sort(()=>rnd()-.5).slice(0,5))dirt.push({x,y,a:1})
  return {title:'Duş',steps:['•'],get step(){return 0},
   probe:()=>({mix,temp,lo,hi,comfort,dirt,t}),
   tus:()=>[['KeyA','Soğuk'],['KeyD','Sıcak']],
   hint(){return dokunmatik?'Soğuk ve Sıcak ile ayarla (su geç tepki verir). Parmağınla kirleri ov.':'A soğuk · D sıcak (su geç tepki verir). Fareyle kirleri ov. Konforda kal.'},
   update(dt){
    t+=dt;if(keys.KeyA)mix-=dt*.45;if(keys.KeyD)mix+=dt*.45;mix=clamp(mix,0,1)
    drift+=(rnd()-.5)*dt*.6;drift=clamp(drift,-.12,.12)
    temp+=(mix+drift-temp)*(1-Math.exp(-dt*1.6))
    if(temp>=lo&&temp<=hi)comfort+=dt
    if(temp>.93||temp<.05){bad+=dt;if(bad>.7)return {ok:false,reason:temp>.5?'Haşlandın':'Dondun'}}else bad=0
    if(cur.down)for(const d of dirt)if(d.a>0&&Math.hypot(cur.x-d.x,cur.y-d.y)<34)d.a-=dt*1.4
    const clean=dirt.filter(d=>d.a<=0).length
    if(comfort>=3.2&&clean>=5)return {ok:true}
    if(t>14)return {ok:false,reason:comfort<3.2?'Su ayarlanamadı':'Kirli kaldın'}
   },
   draw(){
    if(R.hazir('dus'))return R.dus({mix,temp,lo,hi,comfort:Math.min(1,comfort/3.2),dirt,cur,son:sonuc()})
    c.fillStyle='#cfe3ea';c.fillRect(0,0,W,H)
    for(let i=0;i<60;i++){c.fillStyle='#ffffff88';c.fillRect((i*97+t*300)%W,(i*53+t*600)%H,2,10)}
    // gövde silueti
    c.fillStyle='#f0bf9a';c.beginPath();c.arc(380,90,40,0,TAU);c.fill();rr(320,130,120,180,40);c.fill();rr(300,140,30,150,15);c.fill();rr(430,140,30,150,15);c.fill();rr(330,300,40,140,18);c.fill();rr(390,300,40,140,18);c.fill()
    for(const d of dirt)if(d.a>0){c.globalAlpha=d.a;c.beginPath();c.arc(d.x,d.y,20,0,TAU);c.fillStyle='#7a5a3a';c.fill();c.globalAlpha=1}
    if(cur.down){for(let i=0;i<6;i++){c.beginPath();c.arc(cur.x+(rnd()-.5)*30,cur.y+(rnd()-.5)*30,4+rnd()*6,0,TAU);c.fillStyle='#ffffffcc';c.fill()}}
    // termometre ve batarya
    vbar(60,80,34,300,temp,lo,hi,'Sıcaklık');c.fillStyle='#2b6fd6';c.fillRect(60,390,34,4)
    c.save();c.translate(W-110,230);c.beginPath();c.arc(0,0,48,0,TAU);c.fillStyle='#c9cfd4';c.fill();c.rotate((mix-.5)*2.4);c.fillStyle=INK;c.fillRect(-6,-50,12,50);c.restore();txt('A ◀ soğuk · sıcak ▶ D',W-110,300,12,INK)
    bar(W/2-150,30,300,10,Math.min(1,comfort/3.2),null,null,'Konfor')
   }}
 }
 const GAMES={sarma:gSarma,ikinma:gIkinma,pompa:gPompa,dus:gDus}
 function frame(now){
  if(!g)return;raf=requestAnimationFrame(frame)
  gercek=Math.max(.008,(now-(last||now))/1000);const dt=Math.min(.05,gercek);last=now
  if(son){son.t-=dt;if(son.t<=0)return end(son.r)}else{const r=g.update(dt);if(r)bitti(r)}
  c.clearRect(0,0,W,H);g.draw()
  for(const p of pop){p.t+=dt;c.globalAlpha=clamp((1.1-p.t)*4,0,1);txt(p.s,p.x,p.y-p.t*30,30,p.col,'center','Marker',1);c.globalAlpha=1}
  while(pop.length&&pop[0].t>1.1)pop.shift()
  if(!son&&!dokunmatik)cursor();tuslar()
  $s.innerHTML=g.steps.map((s,i)=>`<i class="${i<g.step?'on':i===g.step?'cur':''}">${s}</i>`).join('');$h.textContent=son?'':g.hint()||''
 }
 // step ve active canlı okunur: kopyalamak yerine üstüne yazılır
 const wrap=fn=>{const o=Object.create(fn);for(const k of ['mouse','key'])if(o[k]){const f=o[k];o[k]=(...a)=>{const r=f(...a);if(r)bitti(r)}}return o}
 const sonuc=()=>son&&(son.r.ok?'ok':'kotu')
 // sonuç belli olunca kare bir saniyeye yakın açık kalır: ne olduğu ve neden görünür
 function bitti(r){if(son)return;if(!R.hazir(tur))return end(r);son={r,t:r.ok?.95:1.25};cur.down=false;for(const k in keys)keys[k]=false;play(r.ok?'ui_confirmation_001':'ui_error_004',{vol:.5});if(!r.ok){pop.length=0;say(r.reason||'Olmadı',W/2,96,RED);el.firstChild.classList.add('kotu')}}
 function end(r){if(!g)return;const f=cb,bitmis=son;g=null;son=null;el.firstChild.classList.remove('kotu');cb=null;tuslar();cancelAnimationFrame(raf);el.hidden=true;for(const k in keys)keys[k]=false;cur.down=false;pop.length=0
  if(!r.cancel&&!bitmis)play(r.ok?'ui_confirmation_001':'ui_error_004',{vol:.5});f?.(r)}
 return {
  start(kind,opts={},done){if(g)end({ok:false,cancel:true});tur=kind;R.basla();R.yukle(kind).catch(()=>{});g=wrap(GAMES[kind](opts));cb=done;$t.textContent=g.title;el.hidden=false;cur.x=W/2;cur.y=H/2;last=0;raf=requestAnimationFrame(frame)},
  cancel(){if(!g)return;if(son)return end(son.r);const f=cb;cb=null;end({ok:false,cancel:true})},
  get active(){return !!g},get kind(){return g?.title||''},get step(){return g?.step},probe:()=>g?.probe?.()
 }
}

