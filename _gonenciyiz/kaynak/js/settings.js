
import {assetURL,yazilarGeldi} from './assets.js'
// ═══════════════ v9 ayarlar + tema ═══════════════
// Görüntü, ses ve erişilebilirlik. Değerler tarayıcıda saklanır, oyun her karede buradan okur.
const DEF={
 preset:'ultra',res:1,shadows:true,shadowRes:4096,bloom:1,rays:1,lens:true,grain:1,vignette:1,ca:1,fov:0,shake:1,fps:false,weatherFx:true,dogrudan:true,
 master:.9,sfx:1,amb:1,music:.8,ui:.8,
 uiScale:1,cb:false,contrast:false,reduceMotion:false,bigText:false,assist:false,bubbles:true,flash:true,aniKorku:true,
 xStyle:'nokta',xColor:'#ffffff',xSize:1,xGap:1,xWidth:2,xOpacity:.9,shoulder:1,skateHelp:true,bmx:[0,3,4]
}
const PRESETS={ultra:{res:1,shadows:true,shadowRes:4096,bloom:1,rays:1,lens:true,weatherFx:true},yuksek:{res:.9,shadows:true,shadowRes:2048,bloom:1,rays:1,lens:true,weatherFx:true},orta:{res:.75,shadows:true,shadowRes:1024,bloom:.7,rays:.5,lens:false,weatherFx:true},dusuk:{res:.6,shadows:false,shadowRes:1024,bloom:.4,rays:0,lens:false,weatherFx:false}}
export const S=(()=>{let v={};try{v=JSON.parse(localStorage.getItem('gonenciyiz.settings')||'{}')}catch{}return {...DEF,...v}})()
window.gsettings=S
const save=()=>{try{localStorage.setItem('gonenciyiz.settings',JSON.stringify(S))}catch{}}
// ── yazı tipleri ve logo
export function loadTheme(){
 const faces=[['Marker','fonts/marker.woff2','400'],['Outfit','fonts/outfit-400.woff2','400'],['Outfit','fonts/outfit-ext-400.woff2','400'],['Outfit','fonts/outfit-700.woff2','700'],['Outfit','fonts/outfit-ext-700.woff2','700'],['Outfit','fonts/outfit-800.woff2','800'],['Outfit','fonts/outfit-ext-800.woff2','800']]
 const bekle=[];for(const [f,p,w] of faces){try{const ff=new FontFace(f,`url(${assetURL(p)})`,{weight:w,display:'swap'});bekle.push(ff.load().then(x=>document.fonts.add(x)).catch(()=>{}))}catch{}}
 Promise.all(bekle).then(yazilarGeldi)
 document.documentElement.style.setProperty('--logo',`url("${assetURL('ui/logo.png')}")`)
 document.documentElement.style.setProperty('--mascot',`url("${assetURL('ui/mascot.png')}")`)
 document.body.classList.add('v9')
}
const TABS=[
 ['Görüntü','monitor',[
  ['preset','Kalite ön ayarı','select',[['ultra','Ultra'],['yuksek','Yüksek'],['orta','Orta'],['dusuk','Düşük']]],
  ['res','Çözünürlük ölçeği','range',[.5,1.5,.05,v=>Math.round(v*100)+'%']],
  ['shadows','Gölgeler','toggle'],
  ['shadowRes','Gölge kalitesi','select',[[1024,'1024'],[2048,'2048'],[4096,'4096 (Ultra)']]],
  ['bloom','Işıma (bloom)','range',[0,2,.05,v=>Math.round(v*100)+'%']],
  ['rays','Güneş ışınları','range',[0,2,.05,v=>Math.round(v*100)+'%']],
  ['lens','Kamerada yağmur ve kırağı','toggle'],
  ['weatherFx','Hava ayrıntıları (birikinti, kar, halkalar)','toggle'],
  ['grain','Film greni','range',[0,2,.05,v=>Math.round(v*100)+'%']],
  ['vignette','Vinyet','range',[0,2,.05,v=>Math.round(v*100)+'%']],
  ['ca','Renk sapması','range',[0,2,.05,v=>Math.round(v*100)+'%']],
  ['fov','Görüş alanı','range',[-12,24,1,v=>(v>0?'+':'')+v+'°']],
  ['shake','Kamera sarsıntısı','range',[0,1.5,.05,v=>Math.round(v*100)+'%']],
  ['dogrudan','Kareyi doğrudan ekrana ver (daha akıcı; sayfa yenilenince uygulanır)','toggle'],
  ['fps','FPS ve teknik bilgi (F3)','toggle']]],
 ['Nişangâh','crosshair',[
  ['xStyle','Biçim','select',[['nokta','Nokta'],['arti','Artı'],['artinokta','Artı ve nokta'],['tk','T'],['halka','Halka'],['yok','Kapalı']]],
  ['xColor','Renk','color'],
  ['xSize','Boyut','range',[.5,2.5,.05,v=>Math.round(v*100)+'%']],
  ['xGap','Boşluk','range',[0,4,.1,v=>(+v).toFixed(1)]],
  ['xWidth','Kalınlık','range',[1,6,.5,v=>v+' px']],
  ['xOpacity','Görünürlük','range',[.2,1,.05,v=>Math.round(v*100)+'%']],
  ['shoulder','Omuz kamerası','range',[-1.4,1.4,.1,v=>v==0?'Orta':v<0?'Sol':'Sağ']],
  ['skateHelp','Kaykayda numpad şeması','toggle']]],
 ['Ses','soundOn',[
  ['master','Ana ses','range',[0,1,.01,v=>Math.round(v*100)+'%']],
  ['sfx','Efektler','range',[0,1.5,.01,v=>Math.round(v*100)+'%']],
  ['amb','Ortam (deniz, yağmur, şehir)','range',[0,1.5,.01,v=>Math.round(v*100)+'%']],
  ['music','Müzik ve radyo','range',[0,1.5,.01,v=>Math.round(v*100)+'%']],
  ['ui','Arayüz sesleri','range',[0,1.5,.01,v=>Math.round(v*100)+'%']]]],
 ['Erişilebilirlik','person-standing',[
  ['uiScale','Arayüz boyutu','range',[.8,1.4,.05,v=>Math.round(v*100)+'%']],
  ['bigText','Büyük yazılar ve konuşma balonları','toggle'],
  ['contrast','Yüksek kontrast arayüz','toggle'],
  ['cb','Renk körü dostu renkler (mavi/turuncu)','toggle'],
  ['reduceMotion','Hareketi azalt (sarsıntı, bulanıklık, bantlar yok)','toggle'],
  ['flash','Ekran parlamaları (şimşek, darbe)','toggle'],
  ['aniKorku','Ani korkutma (gece ormanı)','toggle'],
  ['assist','Mini oyun yardımı (daha yavaş, daha geniş)','toggle'],
  ['bubbles','Komşu konuşma balonları','toggle']]]
]
export function makeSettings({icon,onApply}){
 const el=document.createElement('div');el.id='settingsPanel';el.hidden=true;document.body.append(el)
 let tab=0
 function row([k,label,type,opt]){
  const v=S[k]
  if(type==='toggle')return `<label class="sRow"><span>${label}</span><button class="sTog ${v?'on':''}" data-k="${k}" role="switch" aria-checked="${!!v}"><i></i></button></label>`
  if(type==='select')return `<div class="sRow"><span>${label}</span><div class="sSel">${opt.map(([o,n])=>`<button data-k="${k}" data-v="${o}" class="${String(v)===String(o)?'on':''}">${n}</button>`).join('')}</div></div>`
  if(type==='color')return `<div class="sRow"><span>${label}</span><div class="sSel sCol">${['#ffffff','#d4ff1e','#3fd4ff','#ff3d5a','#ffb000','#ff7ae0','#101010'].map(c=>`<button data-k="${k}" data-v="${c}" class="${v===c?'on':''}" style="--c:${c}" aria-label="${c}"></button>`).join('')}<input type="color" data-k="${k}" value="${v}"></div></div>`
  const [mn,mx,st,fmt]=opt
  return `<label class="sRow"><span>${label}</span><input type="range" min="${mn}" max="${mx}" step="${st}" value="${v}" data-k="${k}"><output>${fmt(+v)}</output></label>`
 }
 function render(){
  el.innerHTML=`<div class="sCard"><div class="sHead"><h2>Ayarlar</h2><button class="bpX" aria-label="Kapat">${icon('x')}</button></div>
  <div class="sTabs">${TABS.map((t,i)=>`<button data-tab="${i}" class="${i===tab?'on':''}">${t[0]}</button>`).join('')}</div>
  <div class="sBody">${TABS[tab][0]==='Nişangâh'?'<div class="sCross"></div>':''}${TABS[tab][2].map(row).join('')}</div>
  <div class="sFoot"><button class="sReset">Varsayılana dön</button><span><kbd>ESC</kbd> Kapat</span></div></div>`;prev()
 }
 // canlı nişangâh önizlemesi
 function prev(){const b=el.querySelector('.sCross'),x=document.querySelector('#cross svg');if(b&&x)b.innerHTML=x.outerHTML}
 function set(k,v){
  S[k]=v
  if(k==='preset')Object.assign(S,PRESETS[v]||{})
  save();onApply?.(S,k)
 }
 el.addEventListener('click',e=>{
  if(e.target===el)return toggle(false)
  const b=e.target.closest('button');if(!b)return
  if(b.classList.contains('bpX'))return toggle(false)
  if(b.dataset.tab){tab=+b.dataset.tab;render();return}
  if(b.classList.contains('sReset')){Object.assign(S,DEF);save();onApply?.(S,'*');render();return}
  if(b.classList.contains('sTog')){set(b.dataset.k,!S[b.dataset.k]);render();return}
  if(b.dataset.v!==undefined){const raw=b.dataset.v;set(b.dataset.k,isNaN(+raw)?raw:+raw);render()}
 })
 el.addEventListener('input',e=>{const i=e.target;if(i.type==='color'){set(i.dataset.k,i.value);prev();return}if(i.type!=='range')return;const k=i.dataset.k,def=TABS.flatMap(t=>t[2]).find(r=>r[0]===k);set(k,+i.value);i.nextElementSibling.textContent=def[3][3](+i.value);prev()})
 function toggle(v=el.hidden){el.hidden=!v;if(v)render();return v}
 return {toggle,get open(){return !el.hidden},S}
}
// ── sınıflar ve CSS değişkenleri
export function applyBody(S){
 const b=document.body.classList
 b.toggle('cb',S.cb);b.toggle('hc',S.contrast);b.toggle('bigtext',S.bigText);b.toggle('calm',S.reduceMotion);b.toggle('nobubbles',!S.bubbles)
 document.documentElement.style.setProperty('--uiz',S.uiScale)
}

