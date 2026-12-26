
import * as T from './three.js'
import {yaziGelince} from './assets.js'
// ═══════════════ v15 skor ve istatistik katmanı ═══════════════
// Sunucu sözleşmesi (çevrimdışı sürümde build.py içindeki taklit yanıtlar, canlıda aynı adresler sunucuda karşılanır):
//   GET  /api/scores            → {users:[ad], games:{oyun:{ad:{best,total,plays,at}}}, stats:{ad:{anahtar:sayı}}}
//   POST /api/scores            ← {game,score,total}         tek oyun sonucu; best/total/plays sunucuda birleşir
//   POST /api/scores            ← {stats:{anahtar:artış}}    serbest zaman sayaçları (toplu, 6 sn'de bir)
// Sunucu yanıt vermezse sonuçlar bu tarayıcıda tutulur ve bağlantı gelince gönderilir.
// [kimlik, ad, simge, birim, küçük olan iyi mi, açıklama, toplamla sıralanır mı]
// Toplamla sıralananlarda total sürekli artar; best en uzun seri (basket) ya da en çok lobuttur (bowling).
export const GAMES=[
 ['basket','Basket','circle-dot','sayı',0,'Yay içinden 2, dışından 3 sayı. Sıralama toplam sayıya göre.',1],
 ['dart','Dart','target','puan',0,'Üç okun toplamı. En yüksek 180.'],
 ['bmx','BMX kombosu','gamepad-2','puan',0,'Bisikletle tek kombodaki en yüksek puan.'],
 ['kaykay','Kaykay','gamepad-2','puan',0,'Tek kombodaki en yüksek puan.'],
 ['strike','Bowling','trophy','puan',0,'Devrilen her lobut 1 puan, strike 20 puan. Sıralama toplam puana göre.',1],
 ['futbol','Mini kale','circle-dot','gol',0,'60 saniyede robot kalecilere atılan gol. Gönen.'],
 ['mac','Takım maçı','trophy','gol',0,'6–7 dakikalık takım maçlarında attığın goller. Sıralama toplam gole göre.',1],
 ['bmac','Basket maçı','trophy','sayı',0,'Tek maçta attığın en çok sayı. Sıralama toplam sayıya göre. Gönen.',1],
 ['poker','Poker','sparkles','fiş',0,'Tek elde kazanılan en büyük pot. Kameriyedeki oyun masası. Gönen.'],
 ['batak','Batak','sparkles','puan',0,'Bir oyunda en yüksek puan. Sıralama kazanılan oyuna göre. Gönen.',1],
 ['satranc','Satranç','trophy','galibiyet',0,'Oyun masasında arkadaşlara karşı kazanılan oyun. Gönen.',1],
 ['amiral','Amiral Battı','trophy','galibiyet',0,'Oyun masasında arkadaşlara karşı kazanılan oyun. Gönen.',1],
 ['tek','Tek','trophy','galibiyet',0,'Oyun masasında arkadaşlara karşı kazanılan oyun. Gönen.',1],
 ['adalar','Adalar','trophy','galibiyet',0,'Oyun masasında arkadaşlara karşı kazanılan oyun. Gönen.',1],
 ['onkat','Onuncu Kat','trophy','galibiyet',0,'Oyun masasında arkadaşlara karşı kazanılan oyun. Gönen.',1],
 ['poligon','Poligon','target','puan',0,'40 saniye. Kafa 100, gövde 50; uzak hedef daha çok yazar. Gönen.'],
 ['pvp','PvP','crosshair','öldürme',0,'Tek maçta en çok öldürme. Sıralama toplam öldürmeye göre.',1],
 ['kosu','Orman koşusu','footprints','sn',1,'Orman patikasında 16 halka. En kısa süre. Gönen.'],
 ['maden','Vagon turu','link','puan',0,'Eski madende bir tur: altın topla, hızlı bitir. Gönen.'],
 ['odun','Odun yarma','axe','odun',0,'45 saniyede yarılan kütük. Köy girişi.'],
 ['sektir','Taş sektirme','droplets','sekme',0,'Tek atışta en çok sekme. Göl kıyısı.'],
 ['balik','Balık turnuvası','fish','kg',0,'Üç dakikada tutulan toplam ağırlık. Göl iskelesi.'],
 ['sise','Şişe dizisi','target','sn',1,'On şişeyi sapanla kırma süresi. Tarla kenarı.'],
 ['tavuk','Kaçan tavuklar','feather','sn',1,'Sekiz tavuğu yakalama süresi. Köy.'],
 ['nal','Nal atma','magnet','puan',0,'Altı atış. Kazığa geçen 3, yakını 1. Köy kahvesi.'],
 ['posta','Posta turu','mail','sn',1,'Altı paketi dağıtma süresi. Bakkal.'],
 ['inis','Kule inişi','gauge','sn',1,'Seyir kulesinden göle bisikletle.'],
 ['kanatK','Kanat, Kartal','wind','sn',1,'Terastan sahile 12 halka. Kaçan halka 2 saniye ekler.'],
 ['dede','Denizdeki ses','volume-2','sn',1,'Susturma süresi. Kartal.'],
 ['sakla','Eşya saklambacı','eye','puan',0,'Üç turun toplamı.'],
 ['kanatG','Kanat, Gönen','wind','sn',1,'Seyir kulesinden eve 16 halka. Kaçan halka 2 saniye ekler.'],
 ['bocek','Ateş böcekleri','sparkles','böcek',0,'Bir dakikada toplanan. Yalnız gece.'],
 ['kristal','Kristal hafızası','sparkles','nota',0,'Kristal mağarada sırayla çalınan nota sayısı. Gönen.'],
 ['zindan','Mahzen','swords','kat',0,'Unutulmuş mahzende inilen en derin kat. Gönen.'],
 ['atlayis','Yüksek atlama','waves','puan',0,'34. kattan havuza tek atlayışın puanı: hareket, giriş ve hedef. Kartal.'],
 ['zemheri','Zemheri','flame','gece',0,'Karakoncolos’u taşa bağladığın geceler. Gönen ormanı, gece.',1],
 ['sarma','Ciguranzi','leaf','%',0,'Ciguranzi kalitesi.'],
 ['dus','Duş','shower-head','sn',1,'En kısa sürede temizlen.'],
 ['ikinma','Tuvalet','toilet','sn',1,'En hızlı rahatlama.'],
 ['pompa','Pompa','wrench','sn',1,'Tıkanıklığı en hızlı aç.']
]
export const FREE=[['pvpKill','PvP öldürme','crosshair'],['pvpWin','PvP galibiyet','trophy'],['pvpDeath','PvP ölüm','skull'],['kat','Mahzen katı','swords'],['kemik','İskelet','skull'],['kral','Kral Kemik','crown'],['three','Üçlük','circle-dot'],['dunk','Smaç','trophy'],['poster','Üstünden smaç','crown'],['blok','Blok','hand'],['calma','Top çalma','hand'],['strike','Strike','trophy'],['flip','Geri takla','person-standing'],['assist','Asist','footprints'],['match','Maç','trophy'],['win','Galibiyet','trophy'],['kill','Öldürme','skull'],['ko','Yere serme','hand-metal'],['death','Bayılma','heart'],['alice','Alice’e yem olma','paw-print'],['fall','Düşme','person-standing'],['blackout','Sızma','bed'],['fart','Osuruk','wind'],['wet','Altına kaçırma','droplets'],['burst','Patlama','bomb'],['drink','İçilen','beer'],['puke','Kusma','droplets'],['eat','Yenen','hamburger'],['throw','Fırlatma','rocket'],['goal','Serbest gol','circle-dot'],['kick','Şut','footprints'],['tackle','Kazanılan ikili mücadele','footprints'],['foul','Yaptığın faul','hand-metal'],['cone','Altın kozalak','sparkles'],['wolf','Püskürtülen kurt','paw-print'],['boss','Devrilen canavar','skull'],['trick','Kaykay hareketi','gamepad-2'],['rail','Korkulukta metre','gamepad-2'],['sandik','Paraşütlü sandık','package'],['gok','Göktaşı','sparkles'],['ak','Ak geyik','leaf'],['marti','Şafak martısı','feather'],['walk','Yürünen metre','footprints'],['chaos','Kaos puanı','flame']]
const KEY='gonenciyiz.scores'
export function makeScores({name,notify,bank}){
 let D=(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}})();D.users=D.users||[];D.games=D.games||{};D.stats=D.stats||{};D.queue=D.queue||[]
 let pend={},timer=0,kendi=null,listeners=new Set(),online=null
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}},me=()=>name()||'Misafir',low=g=>!!GAMES.find(x=>x[0]===g)?.[4],cum=g=>!!GAMES.find(x=>x[0]===g)?.[6]
 const changed=()=>{for(const f of listeners)f()}
 async function post(b){const res=await fetch('/api/scores',{method:'POST',headers:{'Content-Type':'application/json','X-Kartal':'scores'},body:JSON.stringify({...b,name:me()})});if(!res.ok)throw Error(res.status);return res.json()}
 async function pull(){try{const res=await fetch('/api/scores',{cache:'no-store'});if(!res.ok)throw Error(res.status);merge(await res.json());online=true;flushQueue()}catch{online=false}}
 // iki kayıt kümesini birleştirir; en iyi değer ve büyük sayaç korunur
 function merge(r){const once=JSON.stringify([D.users,D.games,D.stats]);for(const u of r.users||[])if(!D.users.includes(u))D.users.push(u);for(const [g,t] of Object.entries(r.games||{}))for(const [u,v] of Object.entries(t)){const a=(D.games[g]=D.games[g]||{})[u];D.games[g][u]=a?{best:low(g)?Math.min(a.best,v.best):Math.max(a.best,v.best),total:Math.max(a.total||0,v.total||0),plays:Math.max(a.plays||0,v.plays||0),at:Math.max(a.at||0,v.at||0)}:v}
  for(const [u,s] of Object.entries(r.stats||{})){const a=D.stats[u]=D.stats[u]||{};for(const k in s)a[k]=Math.max(a[k]||0,s[k])}if(JSON.stringify([D.users,D.games,D.stats])!==once){save();changed()}}
 async function flushQueue(){while(D.queue.length){try{await post(D.queue[0])}catch{return}D.queue.shift();save()}}
 function submit(game,score,total=score){
  if(!Number.isFinite(score))return null
  const u=me(),t=D.games[game]=D.games[game]||{},a=t[u],rec=!a||(low(game)?score<a.best:score>a.best)
  score=Math.round(score*10)/10;t[u]={best:rec?score:a.best,total:Math.round(((a?.total||0)+total)*10)/10,plays:(a?.plays||0)+1,at:Date.now()};if(!D.users.includes(u))D.users.push(u)
  D.queue.push({game,score,total});if(D.queue.length>200)D.queue.shift();save();changed();flushQueue();kendi?.()
  if(rec&&a&&!cum(game)){const G=GAMES.find(x=>x[0]===game);notify?.(G[1]+' rekoru: '+score+' '+G[3],1800);bank?.play('jingles_NES04',{vol:.4,jitter:0})}
  return {rec,rank:rank(game).findIndex(r=>r.name===u)+1}
 }
 function stat(k,n=1){if(!n)return;const s=D.stats[me()]=D.stats[me()]||{};s[k]=(s[k]||0)+n;pend[k]=(pend[k]||0)+n;if(!timer)timer=setTimeout(bosalt,6000)}
 function bosalt(){if(!timer)return;clearTimeout(timer);timer=0;const b={stats:pend};pend={};for(const q in b.stats)b.stats[q]=Math.round(b.stats[q]*10)/10;D.queue.push(b);save();changed();flushQueue();kendi?.()}
 // odadakilere yollanan kendi satırım ve onlardan gelen satır (ağ bağı game.js'te)
 const satirim=()=>{const u=me(),g={};for(const k in D.games)if(D.games[k][u])g[k]=D.games[k][u];return {g,s:D.stats[u]||{}}}
 function odadan(ad,d){if(!ad||ad===me()||!d||typeof d!=='object')return
  const sayi=v=>Number.isFinite(v)?v:0,r={users:[ad],games:{},stats:{[ad]:{}}}
  for(const G of GAMES){const v=d.g?.[G[0]];if(Number.isFinite(v?.best))r.games[G[0]]={[ad]:{best:v.best,total:sayi(v.total),plays:sayi(v.plays),at:sayi(v.at)}}}
  for(const [k] of FREE)if(Number.isFinite(d.s?.[k]))r.stats[ad][k]=d.s[k]
  merge(r)}
 const users=()=>{const u=[...D.users];if(!u.includes(me()))u.push(me());return u}
 function rank(game){const t=D.games[game]||{};const C=cum(game);return users().map(n=>{const v=t[n]||{best:null,total:0,plays:0};return {name:n,me:n===me(),...v,show:v.best==null?null:C?v.total:v.best}}).sort((a,b)=>C?(a.show==null)-(b.show==null)||b.total-a.total||b.best-a.best||a.name.localeCompare(b.name,'tr'):(a.best==null)-(b.best==null)||(low(game)?a.best-b.best:b.best-a.best)||b.total-a.total||a.name.localeCompare(b.name,'tr'))}
 const statsOf=n=>D.stats[n]||{}
 const H=window.GONENCIYIZ_HESAP;if(H){H.degisti=pull;H.bosalt=bosalt}   // ortak tablo değişince hemen, sayfa kapanırken son sayaçlar
 setTimeout(pull,300);setInterval(()=>{if(!document.hidden)pull()},30000)
 return {submit,stat,rank,users,statsOf,me,pull,satirim,odadan,set kendi(f){kendi=f},on:f=>{listeners.add(f);return()=>listeners.delete(f)},get online(){return online},data:D}
}
// ── duvardaki skor tabloları: şeffaf neon. Tek geometri, tuval dokusu yalnız skor değişince çizilir
export function makeBoards({scene,scores}){
 const list=[],caster=new T.Raycaster();caster.camera=new T.PerspectiveCamera()
 const W=512,H=512
 // şeffaf neon: zemin yok, yalnız ışıklı çizgi ve yazı. Açık duvarda doygun renk, camda ve koyu duvarda beyaz çekirdek.
 const NEON={basket:'#ff7a1a',dart:'#ff2e63',strike:'#19c8ff',sarma:'#009a47',dus:'#0a7dff',ikinma:'#d4ff1e',pompa:'#ff4fd8',futbol:'#d4ff1e',poligon:'#ff7a1a'}
 function draw(b,zorla=1){
  const c=b.c.getContext('2d'),G=GAMES.find(g=>g[0]===b.game),rows=scores.rank(b.game).filter((r,i)=>i<4),n=NEON[b.game]||'#d4ff1e',iz=JSON.stringify(rows.map(r=>[r.name,r.show,r.me]))
  if(!zorla&&b.iz===iz)return;b.iz=iz
  c.clearRect(0,0,W,H);c.lineCap=c.lineJoin='round';c.textBaseline='middle'
  const glow=(f,core,g1=26,g2=9)=>{if(!b.light){c.shadowColor='#000000b0';c.shadowBlur=10;c.shadowOffsetY=0;f(n)}c.shadowColor=n;c.shadowBlur=g1;f(n);c.shadowBlur=g2;f(n);c.shadowBlur=0;f(core)}
  const text=(t,x,y,font,al,core)=>{c.font=font;c.textAlign=al;glow(col=>{c.fillStyle=col;c.fillText(t,x,y)},core,20,7)}
  const hot=b.light?n:'#fff7ea',soft=b.light?n:'#ffffff'
  // başlık: içi boş neon tüp
  c.font='800 98px Outfit, Arial Black';c.textAlign='left';let t=G[1].toLocaleUpperCase('tr'),k=Math.min(1,448/c.measureText(t).width);c.font=`800 ${98*k|0}px Outfit, Arial Black`
glow(col=>{c.strokeStyle=col;c.lineWidth=b.light?11:col===n?14:9;c.strokeText(t,30,66)},hot);c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fillText(t,30,66);c.globalCompositeOperation='source-over';c.globalAlpha=.16;c.fillStyle=n;c.fillText(t,30,66);c.globalAlpha=1
  glow(col=>{c.strokeStyle=col;c.lineWidth=col===n?6:2.4;c.beginPath();c.moveTo(32,136);c.lineTo(W-32,136);c.stroke()},hot)
  rows.forEach((r,i)=>{const y=196+i*82,first=i===0&&r.best!=null,col=first||r.me?hot:soft;c.globalAlpha=r.best==null?.5:1
   text(String(i+1),34,y,'800 54px Outfit, Arial Black','left',col);c.font='700 54px Outfit, Arial';let m=r.name;while(c.measureText(m).width>225)m=m.slice(0,-1);text(m,92,y,'700 54px Outfit, Arial','left',col)
   text(r.show==null?'–':String(r.show).replace('.',','),W-32,y,'800 60px Outfit, Arial Black','right',col);c.globalAlpha=1})
  b.t.needsUpdate=true
 }
 function add(game,p,n,w=.72,light=false){
  const h=w*H/W,g=new T.Group();g.position.copy(p).addScaledVector(n,light?.012:.006);g.rotation.y=Math.atan2(n.x,n.z);const c=document.createElement('canvas');c.width=W;c.height=H;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  const sc=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false,fog:false}));sc.renderOrder=6;sc.raycast=()=>{};g.add(sc);scene.add(g);const b={game,g,c,t,light,m:sc.material,ph:Math.random()*9};list.push(b);draw(b);return b
 }
 // noktadan yöne ışın: çarptığı duvara asar
 function mount(game,x,y,z,dx,dz,w,max=6,light=true){caster.set(new T.Vector3(x,y,z),new T.Vector3(dx,0,dz).normalize());caster.far=max;const hit=caster.intersectObject(scene,true).find(h=>h.object.isMesh&&h.object.visible&&!h.object.isSkinnedMesh&&Math.abs((h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):new T.Vector3()).dot(caster.ray.direction))>.9);if(!hit)return null;return add(game,hit.point,new T.Vector3(-dx,0,-dz).normalize(),w,light)}
 let dirty=0,zorla=0;scores.on(()=>dirty=1);yaziGelince(()=>dirty=zorla=1)
 return {add,mount,list,update(){if(dirty){dirty=0;for(const b of list)draw(b,zorla);zorla=0}const t=performance.now()/1000;for(const b of list){const f=(t*.13+b.ph)%7;b.m.opacity=f<.09&&Math.sin(t*90)>0?.55:.97}},visible(v){list.forEach(b=>b.g.visible=b.garden?!v:v)}}
}

