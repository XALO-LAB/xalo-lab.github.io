
// ═══════════════ v13 mini oyunlar: her biri yaptığın hareketin kendisi ═══════════════
// sarma  : kağıdı çek → tütünü diz → filtreyi koy → kıvır → yala, yapıştır
// ikinma : Boşluk ile ıkın, kıvam yeşildeyken çıkan tuşa bas → bok düşer
// pompa  : W/S ile pompala, aşırı hızda su taşar
// dus    : A/D batarya, sıcaklık gecikmeli tepki verir; fareyle kirleri ov
// ocak   : W/S ocak altı, malzemeleri doğru ısıda at, karıştır, zamanında indir
// Fare imleç kilidindeyken sanal imleç kullanılır (oyun duraklamaz).
const W=760,H=460,LIME='#d4ff1e',CREAM='#f4ead2',INK='#141416',RED='#ff3d5a',BROWN='#6b4423'
const rnd=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2
export function makeMini({sfx,tone}={}){
 const el=document.createElement('div');el.id='mini';el.hidden=true
 el.innerHTML=`<div class="miCard"><div class="miTop"><b class="miTitle"></b><span class="miStep"></span></div><canvas width="${W*2}" height="${H*2}"></canvas><div class="miHint"></div></div>`
 document.body.append(el)
 const cv=el.querySelector('canvas'),c=cv.getContext('2d'),$t=el.querySelector('.miTitle'),$s=el.querySelector('.miStep'),$h=el.querySelector('.miHint')
 c.scale(2,2)
 let g=null,cb=null,raf=0,last=0
 const cur={x:W/2,y:H/2,down:false},keys={}
 const play=(n,o)=>{try{sfx?.play(n,o)}catch{}}
 const beep=(f,d=.06,v=.06,type='triangle')=>{try{tone?.({f,dur:d,vol:v,type})}catch{}}
 // ── giriş
 function toCanvas(e){const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
 addEventListener('mousemove',e=>{if(!g)return;e.stopImmediatePropagation();if(document.pointerLockElement){const r=cv.getBoundingClientRect();cur.x=clamp(cur.x+e.movementX*W/r.width,0,W);cur.y=clamp(cur.y+e.movementY*H/r.height,0,H)}else{const p=toCanvas(e);cur.x=p.x;cur.y=p.y}},true)
 const down=e=>{if(!g)return;e.stopImmediatePropagation();e.preventDefault();if(e.button!==0)return;cur.down=true;g.mouse?.('down')}
 const up=e=>{if(!g)return;if(cur.down){cur.down=false;g.mouse?.('up')}}
 addEventListener('pointerdown',down,true);addEventListener('mousedown',e=>{if(g){e.stopImmediatePropagation();e.preventDefault()}},true);addEventListener('pointerup',up,true)
 addEventListener('keydown',e=>{if(!g)return;e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return
  if(e.code==='Escape'){end({ok:false,reason:'Vazgeçtin',cancel:true});return}
  keys[e.code]=true;g.key?.(e.code,true)},true)
 addEventListener('keyup',e=>{if(!g)return;keys[e.code]=false;g.key?.(e.code,false)},true)
 // ── çizim yardımcıları
 const rr=(x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)}
 const txt=(s,x,y,size=20,col=CREAM,align='center',font='Outfit')=>{c.font=`${font==='Marker'?400:800} ${size}px ${font==='Marker'?'Marker, Outfit':'Outfit'}, sans-serif`;c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
 const bar=(x,y,w,h,v,lo,hi,label)=>{rr(x,y,w,h,h/2);c.fillStyle='#232227';c.fill();if(lo!=null){c.fillStyle='#d4ff1e44';c.fillRect(x+w*lo,y,w*(hi-lo),h)}rr(x,y,Math.max(h,w*clamp(v,0,1)),h,h/2);c.fillStyle=lo!=null&&(v<lo||v>hi)?RED:LIME;c.fill();if(label)txt(label,x,y-12,12,'#a8a39a','left')}
 const vbar=(x,y,w,h,v,lo,hi,label)=>{rr(x,y,w,h,8);c.fillStyle='#232227';c.fill();c.fillStyle='#d4ff1e40';c.fillRect(x,y+h*(1-hi),w,h*(hi-lo));const fh=h*clamp(v,0,1);rr(x,y+h-fh,w,fh,8);c.fillStyle=v<lo?'#7c7a84':v>hi?RED:LIME;c.fill();if(label)txt(label,x+w/2,y+h+16,12,'#a8a39a')}
 const keycap=(k,x,y,s=1,hot=false)=>{rr(x-22*s,y-22*s,44*s,44*s,9*s);c.fillStyle=hot?LIME:CREAM;c.fill();c.lineWidth=3;c.strokeStyle=INK;c.stroke();txt(k,x,y+1,22*s,INK)}
 const cursor=()=>{c.save();c.translate(cur.x,cur.y);c.beginPath();c.moveTo(0,0);c.lineTo(0,18);c.lineTo(5,13);c.lineTo(12,13);c.closePath();c.fillStyle=cur.down?LIME:CREAM;c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke();c.restore()}
 const pop=[]
 const say=(s,x,y,col=LIME)=>pop.push({s,x,y,col,t:0})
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
  return {title:'Sarma',steps:stages,get step(){return st},
   probe:()=>({st,t,pull,speed,torn,seg:[...seg],tip:{...tip},roll,tight,tongue,gum,tries}),
   hint(){return ['Kağıdın ucunu tut, yavaşça yukarı çek. Hızlı çekersen yırtılır.','Basılı tutup kağıt boyunca gezdir. Her bölüm dolsun, taşırma.','Filtreyi sürükle, kağıdın sol ucuna bırak.','A ve D sırayla: ritmi koru. Sıkılık yeşilde kalsın.','Dil şeridin ortasına gelince tıkla ya da Boşluk.'][st]},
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
     if(grab){const dy=lastY-cur.y;lastY=cur.y;speed=speed*.8+dy/dt*.2;if(dy>0)pull+=dy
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
   hint(){return 'Boşluk basılı: ıkın. Kıvam yeşildeyken çıkan tuşa bas. Fazla ıkınma!'},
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
  let press=0,water=.2,lastK='',lastT=0,t=0,plY=0,strokes=0
  return {title:'Pompala!',steps:['•'],get step(){return 0},
   probe:()=>({press,water,t}),
   hint(){return 'W ve S sırayla. Ritim tut: çok hızlı basarsan su taşar.'},
   key(k,d){if(!d||(k!=='KeyW'&&k!=='KeyS'))return
    if(k===lastK){water+=.04;return}
    const dtk=t-lastT;lastT=t;lastK=k;plY=k==='KeyS'?1:0;strokes++
    if(dtk<.16){water+=.09;say('Taşıyor!',W/2,110,RED);play('impact_soft_medium',{vol:.3,rate:.7})}else{press+=dtk<.45?.085:.045;play('impact_soft_medium',{vol:.25,rate:1.3+rnd()*.3})}
    if(press>=1)return {ok:true}},
   update(dt){t+=dt;press=Math.max(0,press-dt*.035);water=Math.max(.15,water-dt*.05);if(water>=1)return {ok:false,reason:'Taştı'};if(t>8)return {ok:false,reason:'Açılmadı'}},
   draw(){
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
  for(let i=0;i<5;i++)dirt.push({x:300+rnd()*160,y:110+rnd()*260,a:1})
  return {title:'Duş',steps:['•'],get step(){return 0},
   probe:()=>({mix,temp,lo,hi,comfort,dirt,t}),
   hint(){return 'A soğuk · D sıcak (su geç tepki verir). Fareyle kirleri ov. Konforda kal.'},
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
 // ═══════════ OCAK (menemen) ═══════════
 function gOcak(o){
  const steps=['Biber','Domates','Yumurta','Karıştır','İndir']
  let st=0,heat=.3,oil=.2,t=0,stir=0,lastA=null,done=0,score=0,flash=0
  const zone=[[.55,.8],[.5,.8],[.45,.72]]
  const ok=()=>oil>=zone[st][0]&&oil<=zone[st][1]
  return {title:'Menemen',steps,get step(){return st},
   probe:()=>({st,heat,oil,stir,done,score,t,zone}),
   hint(){return st<3?'W/S ocak altı. Yağ yeşildeyken malzemeye tıkla.':st===3?'Fareyi tavada daire çizerek gezdir.':'Kıvam yeşile girince Boşluk ile indir. Geç kalırsan yanar.'},
   mouse(k){if(k!=='down'||st>2)return
    const bowl={x:120+st*0,y:120+st*110};if(Math.hypot(cur.x-bowl.x,cur.y-bowl.y)>50)return
    if(ok()){score++;say('Cızzz!',W/2,90);play('impact_soft_medium',{vol:.35,rate:.8})}else say(oil<zone[st][0]?'Yağ soğuk':'Yağ çok kızgın',W/2,90,RED)
    st++;flash=.4},
   key(k,d){if(d&&st===4&&(k==='Space'||k==='Enter')){if(done>=.6&&done<=.85)score+=2;else if(done<.6)say('Çiğ kaldı',W/2,90,RED);return {ok:true,points:score,hits:score>=4?2:score>=2?1:0}}},
   update(dt){
    t+=dt;flash=Math.max(0,flash-dt);if(keys.KeyW)heat+=dt*.5;if(keys.KeyS)heat-=dt*.5;heat=clamp(heat,0,1)
    oil+=(heat-oil)*(1-Math.exp(-dt*.9))
    if(st===3){const a=Math.atan2(cur.y-260,cur.x-W/2),r=Math.hypot(cur.x-W/2,cur.y-260);if(r<150&&lastA!=null){let d=a-lastA;d=Math.atan2(Math.sin(d),Math.cos(d));stir+=Math.abs(d)}lastA=a;if(stir>TAU*3){st=4;say('Tamam, kıvam geliyor',W/2,90)}}
    if(st===4){done+=dt*(.08+oil*.22);if(done>1.05)return {ok:true,hits:0,reason:'Yandı'}}
    if(t>30)return {ok:true,hits:0}
   },
   draw(){
    c.fillStyle='#2a2b30';c.fillRect(0,0,W,H)
    // ocak ve tava
    c.beginPath();c.arc(W/2,260,170,0,TAU);c.fillStyle='#16171a';c.fill()
    for(let i=0;i<14;i++){const a=i/14*TAU;c.fillStyle=`rgba(80,140,255,${.2+heat*.7})`;c.beginPath();c.ellipse(W/2+Math.cos(a)*120,260+Math.sin(a)*120,6,10+heat*10,a,0,TAU);c.fill()}
    c.beginPath();c.arc(W/2,260,140,0,TAU);c.fillStyle='#3b3d44';c.fill();c.beginPath();c.arc(W/2,260,124,0,TAU);c.fillStyle=`rgb(${60+oil*90},${55+oil*40},${30})`;c.fill()
    c.fillStyle='#2a2a2a';c.fillRect(W/2+130,250,150,22)
    if(st>=1){for(let i=0;i<18;i++){c.fillStyle='#3cae3c';c.fillRect(W/2-90+((i*47)%180),190+((i*31)%140),12,5)}}
    if(st>=2){for(let i=0;i<14;i++){c.beginPath();c.arc(W/2-80+((i*53)%170),200+((i*37)%120),8,0,TAU);c.fillStyle='#d9381e';c.fill()}}
    if(st>=3){c.globalAlpha=.85;for(let i=0;i<3;i++){c.beginPath();c.arc(W/2-40+i*40+Math.sin(stir+i)*8,250+Math.cos(stir*1.3+i)*10,30,0,TAU);c.fillStyle=`rgb(255,${220-done*120},${120-done*90})`;c.fill()}c.globalAlpha=1}
    // malzeme kâseleri
    ;['Biber','Domates','Yumurta'].forEach((n,i)=>{const x=120,y=120+i*110,on=i===st;c.beginPath();c.arc(x,y,44,0,TAU);c.fillStyle=on?'#33343a':'#222';c.fill();c.lineWidth=on?4:1;c.strokeStyle=on?LIME:'#444';c.stroke();txt(n,x,y,14,i<st?'#666':CREAM)})
    vbar(W-80,90,30,280,oil,...(zone[Math.min(st,2)]),'Yağ')
    if(st===4)bar(W/2-150,420,300,12,done,.6,.85,'Kıvam')
    if(flash){c.fillStyle=`rgba(255,200,80,${flash*.4})`;c.fillRect(0,0,W,H)}
   }}
 }
 const GAMES={sarma:gSarma,ikinma:gIkinma,pompa:gPompa,dus:gDus,ocak:gOcak}
 function frame(now){
  if(!g)return;raf=requestAnimationFrame(frame)
  const dt=Math.min(.05,(now-(last||now))/1000);last=now
  const r=g.update(dt);if(r)return end(r)
  c.clearRect(0,0,W,H);g.draw()
  for(const p of pop){p.t+=dt;c.globalAlpha=Math.max(0,1-p.t/1.1);txt(p.s,p.x,p.y-p.t*30,26,p.col,'center','Marker');c.globalAlpha=1}
  while(pop.length&&pop[0].t>1.1)pop.shift()
  cursor()
  $s.innerHTML=g.steps.map((s,i)=>`<i class="${i<g.step?'on':i===g.step?'cur':''}">${s}</i>`).join('');$h.textContent=g.hint()
 }
 const wrap=fn=>{const o={...fn};for(const k of ['mouse','key'])if(o[k]){const f=o[k];o[k]=(...a)=>{const r=f(...a);if(r)end(r)}}return o}
 function end(r){if(!g)return;const f=cb;g=null;cb=null;cancelAnimationFrame(raf);el.hidden=true;for(const k in keys)keys[k]=false;cur.down=false;pop.length=0
  if(!r.cancel)play(r.ok?'ui_confirmation_001':'ui_error_004',{vol:.5});f?.(r)}
 return {
  start(kind,opts={},done){if(g)end({ok:false,cancel:true});g=wrap(GAMES[kind](opts));cb=done;$t.textContent=g.title;el.hidden=false;cur.x=W/2;cur.y=H/2;last=0;raf=requestAnimationFrame(frame)},
  cancel(){if(!g)return;const f=cb;cb=null;end({ok:false,cancel:true})},
  get active(){return !!g},get kind(){return g?.title||''},get step(){return g?.step},probe:()=>g?.probe?.()
 }
}

