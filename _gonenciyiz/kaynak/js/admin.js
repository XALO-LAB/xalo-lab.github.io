
import {icon} from './icons.js'
export function adminPanel($,gm){
 const panel=$('adminPanel'),body=$('adminBody'),tabs=$('adminTabs'),log=$('adminStatus')
 const sections={
  world:['Dünya','globe'],player:['Oyuncu','person-standing'],money:['Ekonomi','coins'],fun:['Eğlence','party-popper'],online:['Oyuncular','users']
 }
 let current='world',kime='ben',nereye='yanim',ara=''
 const say=msg=>{log.textContent=msg;log.classList.remove('pulse');void log.offsetWidth;log.classList.add('pulse')}
 const row=(label,inner,hint='')=>'<div class="gmRow"><span>'+label+(hint?'<small>'+hint+'</small>':'')+'</span><div>'+inner+'</div></div>'
 const btn=(id,text,ic='',cls='')=>'<button type="button" id="'+id+'" class="'+cls+'">'+(ic?icon(ic):'')+text+'</button>'
 const toggle=(id,on)=>'<button type="button" role="switch" id="'+id+'" class="switch" aria-checked="'+(!!on)+'"><i></i></button>'
 const slider=(id,min,max,step,val,fmt)=>'<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output id="'+id+'Out">'+fmt(val)+'</output>'
 const select=(id,opts,sel)=>'<select id="'+id+'">'+opts.map((o,i)=>'<option value="'+i+'"'+(i===sel?' selected':'')+'>'+o+'</option>').join('')+'</select>'
 const esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
 const x=v=>(+v).toFixed(1)+'×',pct=v=>Math.round(v*100)+'%'
 function render(){
  const s=gm.state()
  tabs.replaceChildren(...Object.entries(sections).map(([key,[name,ic]])=>{
   const b=document.createElement('button');b.type='button';b.innerHTML=icon(ic)+'<span>'+name+'</span>'
   b.setAttribute('aria-pressed',String(key===current));b.onclick=()=>{current=key;render()};return b
  }))
  let html=''
  if(current==='world'){
   html+=row('Saat',slider('gmHour',0,23.75,.25,Math.round((s.hour??13)*4)/4,h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.round(h%1*60)).padStart(2,'0')))
   html+=row('Hava',select('gmWeather',['Açık','Yağmurlu','Sisli','Karlı','Fırtına'],s.weather))
   html+='<div class="gmActions">'+btn('gmApplyWorld','Saat ve havayı uygula','cloud-lightning','hot')+'</div>'
   html+=row('Otomatik gün döngüsü',toggle('gmAuto',s.auto),'24 saat 24 dakikada döner; gece daha kısa')
   html+=row('Otomatik hava',toggle('gmHava',s.oh),'Gün içinde açık, yağmur, sis, kar')
   html+=row('Alice sakin',toggle('gmSakin',s.sakin),'Kızmaz, canavara dönüşmez. Canavarsa eski haline döner')
   html+=row('Yerçekimi',select('gmGravity',['Normal','Ay','Mars','Ağır'],s.gravity))
   html+=row('Tüm ışıklar',btn('gmLightsOn','Aç','lightbulb')+btn('gmLightsOff','Kapat','moon'))
  }
  if(current==='player'){
   html+=row('Işınlan',select('gmSpot',gm.spots.map(p=>p.name),0)+btn('gmTeleport','Git','teleport','hot'))
   html+=row('Can · '+s.hp,btn('gmHeal','İyileştir','heart')+btn('gmKill','Öldür','skull','danger'))
   html+=row('Ölümsüzlük',toggle('gmGod',s.god),'Hasar almazsın, sarhoşken düşmezsin')
   html+=row('Hayalet modu',toggle('gmGhost',s.ghost),'Duvarlardan geçersin')
   html+=row('Hız',slider('gmSpeed',.5,3,.1,s.speed,x))
   html+=row('Zıplama gücü',slider('gmJump',.6,2.5,.1,s.jump,x))
   html+=row('Boyut',slider('gmScale',.5,2,.05,s.scale,x),'Cüce ↔ dev')
   html+=row('Sarhoşluk',slider('gmDrunk',0,1.2,.05,s.drunk,pct))
   html+=row('Kafa',slider('gmHigh',0,1.5,.05,s.high,pct))
   html+=row('Tokluk',slider('gmHunger',0,100,1,100-s.hunger,n=>Math.round(n)))
   html+=row('Su',slider('gmThirst',0,100,1,100-s.thirst,n=>Math.round(n)))
   html+=row('Çiş',slider('gmPee',0,100,1,s.pee,n=>Math.round(n)))
   html+=row('Kaka',slider('gmPoop',0,100,1,s.poop,n=>Math.round(n)),'100 olunca patlarsın ve aynı haritadaki herkese bulaşır')
   html+='<div class="gmActions">'+btn('gmSober','Ayıl, kendine gel','droplets')+'</div>'
  }
  if(current==='money'){
   html+='<div class="gmBalance"><span class="coin">K</span><strong>'+s.coins.toLocaleString('tr-TR')+'</strong><small>Jeton</small></div>'
   html+=row('Miktar','<input id="gmAmount" type="number" min="1" max="100000" step="1" value="100" inputmode="numeric">')
   html+='<div class="gmActions">'+btn('gmGive','Para ver','hand-coins','hot')+btn('gmTake','Para eksilt','minus')+btn('gmReset','Sıfırla','x','danger')+'</div>'
   html+=row('Ekipman',select('gmGear',['Ekipmanı kaldır','Beyzbol sopası','Tokmak','Su tabancası'],s.gear)+btn('gmGiveGear','Ver','shield','hot'))
  }
  if(current==='fun'){
   html+=row('Disko modu',toggle('gmDisco',s.disco),'Işıklar renk değiştirir')
   html+=row('Yavaş çekim',toggle('gmSlow',s.slow),'Dünya yarı hızda akar')
   html+=row('Şimşek çaktır',btn('gmBolt','Çak','zap'))
   html+=row('Konfeti',btn('gmConfetti','Patlat','party-popper'))
   html+=row('Bok bombası',btn('gmExplode','Patla','bomb','danger'),'Her yere bok yayılır')
   html+=row('Koku · %'+Math.round(s.smell),btn('gmSmell','Sıfırla','wind'))
   html+=row('Pislikleri temizle',btn('gmClean','Temizle','spray-can'))
   html+=row('Tüm etkileri sıfırla',btn('gmClearAll','Sıfırla','x','danger'))
  }
  if(current==='online'){
   const L=gm.kisiler(),es=gm.esyalar(),o=(v,t,sec)=>'<option value="'+esc(v)+'"'+(v===sec?' selected':'')+'>'+esc(t)+'</option>'
   if(!['ben','hepsi'].includes(kime)&&!L.some(q=>q.pid===kime))kime='ben'
   html+=row('Kime','<select id="gmKime">'+o('ben','Kendime',kime)+(L.length?o('hepsi','Herkese',kime):'')+L.map(q=>o(q.pid,q.ad,kime)).join('')+'</select>')
   html+=row('Işınla','<select id="gmNereye">'+o('yanim','Benim yanıma',nereye)+o('isaret','Haritadaki işaretim',nereye)+L.map(q=>o('p:'+q.pid,q.ad+' oyuncusunun yanına',nereye)).join('')+gm.spots.filter(p=>p.id!=='roof').map(p=>o(p.id,p.name,nereye)).join('')+'</select>'+btn('gmIsinla','Işınla','teleport','hot'))
   html+=row('Can ve ihtiyaçlar',btn('gmIyi','Doldur','heart'))
   html+='<input id="gmAra" type="search" placeholder="Eşya ara, tıkla ver" autocomplete="off"><div id="gmEsya">'+es.map(e=>'<button type="button" data-k="'+e.k+'" title="'+esc(e.ad)+'"><img alt="" loading="lazy" src="'+e.img+'"><span>'+esc(e.ad)+'</span></button>').join('')+'</div>'
   html+=gm.roster().length?row('Oyuncu','<select id="gmRecipient"></select>')+row('Ekipman',select('gmGear',['Ekipmanı kaldır','Beyzbol sopası','Tokmak','Su tabancası'],0)+btn('gmGiveGear','Ver','shield','hot')):'<p class="gmNote">Odadaki arkadaşların katılınca Kime listesinde çıkar.</p>'
  }
  body.innerHTML=html
  if($('gmRecipient'))for(const p of gm.roster())$('gmRecipient').add(new Option(p.name,p.pid))
  wire()
 }
 const on=(id,fn)=>{const el=$(id);if(el)el.onclick=fn}
 const live=(id,fn,fmt)=>{const el=$(id);if(!el)return;el.oninput=()=>{fn(+el.value);$(id+'Out').textContent=fmt(+el.value)}}
 const flip=(id,fn)=>{const el=$(id);if(!el)return;el.onclick=()=>{const v=el.getAttribute('aria-checked')!=='true';el.setAttribute('aria-checked',String(v));fn(v)}}
 function wire(){
  on('gmApplyWorld',async()=>{say('Uygulanıyor…');try{const q=gm.state(),w=+$('gmWeather').value;await gm.world({...q.clock(+$('gmHour').value),weather:w,oh:q.oh&&w===q.weather});say('Uygulandı.')}catch(e){say(e.message)}})
  flip('gmHava',async v=>{try{await gm.world({oh:v,...(v?{auto:true}:{})});say(v?'Hava kendiliğinden değişir.':'Hava sabit.');render()}catch(e){say(e.message);render()}})
  flip('gmAuto',async v=>{try{const q=gm.state();await gm.world({auto:v,oh:v&&q.oh!==false,...q.clock(q.hour)});say(v?'Gün döngüsü açık.':'Saat sabitlendi.')}catch(e){say(e.message);render()}})
  const gsel=$('gmGravity');if(gsel)gsel.onchange=()=>{gm.set('gravity',+gsel.value);say('Yerçekimi: '+gsel.selectedOptions[0].text)}
  on('gmLightsOn',()=>{gm.lights(true);say('Bütün ışıklar açık.')})
  on('gmLightsOff',()=>{gm.lights(false);say('Bütün ışıklar kapalı.')})
  on('gmTeleport',()=>{const p=gm.spots[+$('gmSpot').value];gm.teleport(p.id);say('Işınlandın: '+p.name)})
  on('gmHeal',()=>{gm.heal();say('Can dolu.');render()})
  on('gmKill',()=>{gm.kill();say('Öldün. Birazdan doğarsın.');panel.close()})
  flip('gmSakin',v=>{gm.set('sakin',v);say(v?'Alice sakin.':'Alice yine kendi halinde.')})
  const ks=$('gmKime');if(ks){ks.onchange=()=>kime=ks.value;$('gmNereye').onchange=e=>nereye=e.target.value
   const adi=()=>ks.selectedOptions[0].text,yap=async(is,v,t)=>{try{await gm.yap(kime,is,v);say(t)}catch(e){say(e.message)}}
   on('gmIsinla',()=>{let v;try{v=gm.yer(nereye)}catch(e){return say(e.message)}if(kime==='ben'&&nereye==='yanim')return say('Zaten oradasın.');const y=$('gmNereye').selectedOptions[0].text;yap('isin',v,adi()+' · '+y)})
   on('gmIyi',()=>yap('iyi',null,adi()+' · dolduruldu'))
   const G=$('gmEsya'),A=$('gmAra'),suz=()=>{const t=ara.toLocaleLowerCase('tr');for(const b of G.children)b.hidden=!b.title.toLocaleLowerCase('tr').includes(t)};A.value=ara;suz();A.oninput=()=>{ara=A.value;suz()};A.onkeydown=e=>e.stopPropagation()
   G.onclick=e=>{const b=e.target.closest('button');if(b)yap('esya',{k:b.dataset.k},adi()+' · '+b.title)}}
  flip('gmGod',v=>{gm.set('god',v);say(v?'Ölümsüzsün.':'Ölümlüsün.')})
  flip('gmGhost',v=>{gm.set('ghost',v);say(v?'Hayalet modu: duvarlar yok.':'Duvarlar geri geldi.')})
  live('gmHour',()=>{},h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.round(h%1*60)).padStart(2,'0'));live('gmSpeed',v=>gm.set('speed',v),x);live('gmJump',v=>gm.set('jump',v),x);live('gmScale',v=>gm.set('scale',v),x)
  live('gmDrunk',v=>gm.set('drunk',v),pct);live('gmHigh',v=>gm.set('high',v),pct)
  const r0=n=>Math.round(n);live('gmHunger',v=>gm.set('hunger',100-v),r0);live('gmThirst',v=>gm.set('thirst',100-v),r0);live('gmPee',v=>gm.set('pee',v),r0);live('gmPoop',v=>{gm.set('poop',v);if(v>=100)panel.close()},r0)
  on('gmSober',()=>{gm.set('drunk',0);gm.set('high',0);say('Ayıldın.');render()})
  const amount=()=>Math.max(1,Math.min(100000,Math.round(+$('gmAmount').value||0)))
  on('gmGive',async()=>{await gm.coins(amount());say(amount()+' jeton eklendi.');render()})
  on('gmTake',async()=>{await gm.coins(-amount());say(amount()+' jeton eksildi.');render()})
  on('gmReset',async()=>{await gm.coins(-gm.state().coins+250);say('Bakiye 250 jetona döndü.');render()})
  on('gmGiveGear',async()=>{try{await gm.gear(+$('gmGear').value,$('gmRecipient')?.value);say('Ekipman güncellendi.')}catch(e){say(e.message)}})
  flip('gmDisco',v=>{gm.set('disco',v);say(v?'Disko!':'Disko bitti.')})
  flip('gmSlow',v=>{gm.set('slow',v);say(v?'Zaman yavaşladı.':'Zaman normal.')})
  on('gmBolt',()=>{gm.bolt();say('Gök gürledi.')})
  on('gmConfetti',()=>{gm.confetti();say('Konfeti!')})
  on('gmExplode',()=>{gm.explode();say('Patladın.');panel.close()})
  on('gmSmell',()=>{gm.smellReset();say('Koku gitti.');render()})
  on('gmClean',()=>{gm.cleanMess();say('Ev tertemiz.')})
  on('gmClearAll',()=>{gm.clearAll();say('Tüm GM etkileri sıfırlandı.');render()})
 }
 return {
  open(){if(panel.open)return;say('');render();panel.showModal()},
  refresh:()=>panel.open&&render()
 }
}

