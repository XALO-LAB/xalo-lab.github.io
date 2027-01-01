
import * as T from './three.js'
import {makeAvatar,BODIES,SKIN,EYE,modern} from './avatar2.js'
import {CLOTHES,EXTRAS,LOOKS,itemOf,acik} from './wardrobe.js'
import {HAIRS,BEARDS} from './hair.js'
import {BUILDS} from './tailor.js'
import {studioEnv} from './thumbs.js'
import {weaponStats} from './items.js'
import {assetURL} from './assets.js'
import {GAMES,FREE} from './scores.js'
import {GUNS} from './guns.js'
import {BOMBALAR,bombaBilgi} from './bomba.js'
import {SKINS,canSkin} from './skins.js'
// ═══════════════ v15 oyuncu ekranı: Envanter · Gardırop · Skorlar · Ödüller ═══════════════
// Ortada oyuncunun kendisi, arkada bulunduğu yerin bulanık görüntüsü, sağda seçili eşyanın 3B modeli.
// Ana çizici kullanılır; ikinci WebGL bağlamı açılmaz.
const V=T.Vector3,{min,max,abs,round,PI:pi}=Math
export const thumb=(slot,id)=>assetURL('thumbs/'+slot+'-'+(id||'yok')+'.webp')
const TYPE={drink:'İçecek',food:'Yiyecek',smoke:'Keyif',throw:'Fırlatılır',squirt:'Su silahı',ride:'Araç',melee:'Yakın dövüş',gun:'Atıcı',bball:'Spor',tool:'Temel',mop:'Temizlik'}
const gunText=k=>{const g=GUNS[k];return g?g.mag+' mermi. '+(g.auto?'Otomatik, basılı tut.':g.geo.p?'Pompalı.':g.cat==='k'&&g.rpm<60?'Sürgülü, dürbünlü.':g.cat==='k'?'Yarı otomatik, dürbünlü.':'Her tıkta bir atış.')+' R doldurur.':''}
const TEXT={s_alev:'6 saniye yakıt, 8 metre. Vurduğun 3 saniye daha yanar, su söndürür.',s_dondur:'Yavaşlatır, 2,5 saniyede buz kalıbına çevirir. Göle tutarsan üstünde yürünür.',s_doner:'120 mermi. Dönmesi biraz sürer, atarken yavaş yürürsün.',s_yay:'Basılı tut, ger, bırak. Ateşin yanında ok tutuşur.',s_simsek:'Yakındaki iki kişiye daha sıçrar, yağmurda dörde. Suya sıkarsan yüzen herkes çarpılır.',s_cekim:'Tıkla tut, tıkla fırlat. Tekerlek yaklaştırır. Gelen bombayı ve roketi geri yollar.',s_testere:'Basılı tut: üç çekişte çalışır. 25 saniye yakıt.',s_roket:'Tek roket, büyük patlama. Yere sıkarsan seni de uçurur.',s_sekme:'Altı bomba. Üç kez seker, üçüncüde ya da birine değince patlar.',s_kanca:'Duvara tutunur ve seni çeker. Oyuncuyu ve eşyayı sana getirir. Boşluk bırakır.',...Object.fromEntries(BOMBALAR.map(k=>[k,bombaBilgi(k).s+'. '+(bombaBilgi(k).h?bombaBilgi(k).h+' hasar, ':'')+bombaBilgi(k).R+' metre. '+bombaBilgi(k).n+' tane taşırsın, '+bombaBilgi(k).d+' saniyede biri dolar.'])),futboltop:'Ayağına gelince vur, eline alınca at.',plajtop:'Hafif. Yavaş gider, çok seker.',tenis:'Hızlı gider, çok seker.',frizbi:'Düz at, süzülsün.',zkilic:'Muhafızın kılıcı ve kalkanı. Yalnız mahzende.',zarbalet:'Avcının arbaleti. Yalnız mahzende.',zasa:'Şifacının asası. Yalnız mahzende.',iksir:'60 can verir. Tadı nar ekşisi.',paslikilic:'Mahzenden. Pası düşmüyor, keskinliği de.',iskbalta:'Ağır ama iki vuruşta dağıtır.',kralkilic:'Kral Kemik’in kılıcı. Bir tane var.',fist:'Bedava, her zaman yanında.',gear:'Yönetici verirse dolar.',beer:'Kartal’ın yerlisi. Soğuk servis edilir.',can:'Teras klasiği.',wine:'Öküzgözü. Kadeh getirmeyi unutmuşlar.',raki:'Yanında balık yoksa uskumruyla vur.',vodka:'Poyraz gibi çarpar.',whisky:'34. katın 12 yıllığı.',water:'Bir yudum yeter.',ayran:'Üstünde köpük, altında tuz.',cola:'Fıs Kola. Sonrası geğirme.',juice:'Portakaldan sıkılmış, öyle diyorlar.',milk:'Yüzde üç yağlı.',sandwich:'Kaşarlı, domatesli.',apple:'Isır, sonra koçanını düşün.',cheese:'Delikleri de sayılıyor.',durum:'Acılı olsun mu? Oldu bile.',baklava:'Dört dilim, sıfır pişmanlık.',yogurt:'Kaşıksız.',chocolate:'Boğaz sütlü.',watermelon:'Yarısı su. Çişin gelecek.',pizza:'Son dilim, sahibi belli değil.',menemen:'Soğansız.',joint:'El emeği. Yakmadan önce otur.',terlik:'Anne usulü, isabet garantili.',balon:'Dolu. Düşürme.',domates:'Atmalık.',muz:'Yere bırak, bekle.',fisek:'Yere koy, uzaklaş.',konfeti:'Çek ve bağır.',tabanca:'Tam basınç.',kaykay:'Akçaağaç tabla. Numpad hazır.',sopa:'Kül ağacı, 84 santim.',tava:'Dökme demir. TANG.',yastik:'Kimse incinmez, herkes uçar.',uskumru:'Taze sayılır.',kilic:'Plastik ama gururlu.',semsiye:'En uzun menzil, yağmurda da çalışır.',kopuk:'Otuz ok.',sapan:'Cam kırma.',beylik:'Poligondan.',tufek:'İki fişek. Ses dağdan döner.',basketbol:'Sektir, basılı tut, bırak.',bowling:'Parmak yerine avuç.',lobut:'On kardeşin biri.',croissant:'Katları say.',cake:'Mumsuz.',burger:'Çift katlı hayal, tek katlı gerçek.',vileda:'Kim yaptıysa o siler.'}
const RAIL=[['look','Kombinler','sparkles','full'],['vucut','Vücut','person-standing','full'],['hair','Saç','user','head'],['beard','Sakal','user','head'],['yuz','Ten ve göz','eye','head'],['top','Üst','shirt','top'],['outer','Dış giyim','shirt','top'],['bottom','Alt','person-standing','low'],['shoes','Ayakkabı','footprints','feet'],['hat','Şapka','crown','head'],['eyes','Gözlük','eye','head'],['extras','Aksesuar','link','top']]
const PAL=['#f2f0ea','#c9c6bd','#8d9096','#4a4c52','#17171a','#5a3a26','#a06a42','#d9b26a','#e8c23a','#d4ff1e','#6fae4e','#1f4a3a','#2f8f8a','#5aa7d6','#24406b','#2b2f6b','#6b4a8f','#a23a6a','#ff7aa8','#d4451f','#a3322b','#7a1430']
const HAIRC=['#0f0c0a','#2a1a10','#4a2c17','#6b4423','#a8743a','#d8b26a','#efe0b8','#b0402a','#7a1f2b','#8b8b8b','#e8e6e0','#3f6fd4','#2f9e7a','#ff7ae0','#d4ff1e']
const FOCUS={full:[.94,2.15],head:[1.63,.62],top:[1.27,1.15],low:[.6,1.35],feet:[.12,.62]}
const GAME_ICON=Object.fromEntries(GAMES.map(g=>[g[0],g[2]]))
export function makeLoot(o){
 const {r,bag,kinds,icon,bank,scores,itemModel}=o
 const el=document.createElement('div');el.id='loot';el.hidden=true;el.tabIndex=-1;document.body.append(el)
 el.innerHTML=`<div class="lTop"><div class="lNav"></div><div class="lWho"><b></b><span></span></div></div><section class="lLeft"></section><section class="lRight"></section><div class="lFoot"></div>`
 const nav=el.querySelector('.lNav'),left=el.querySelector('.lLeft'),right=el.querySelector('.lRight'),foot=el.querySelector('.lFoot'),who=el.querySelector('.lWho')
 const TABS=[['bag','Envanter'],['wear','Gardırop'],['score','Skorlar'],['goal','Ödüller']]
 let tab='bag',sel=0,rail='look',game='basket',armed=0,isOpen=false,L=null,focus='full'
 const play=(n,v=.35)=>bank.play(n,{vol:v}),kb=(k,t)=>`<span><kbd>${k}</kbd>${t}</span>`
 // ─────────────────────── sahne
 let S=null
 function stage(){
  if(S)return S
  const st=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.05,40),who_=new T.Group();st.add(who_);st.environment=studioEnv(r)
  st.add(new T.HemisphereLight('#fff3e4','#3a3a48',.55))
  const key=new T.DirectionalLight('#ffe6c4',3.1);key.position.set(-2.2,3.4,3.2);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-1.4,right:1.4,top:2.2,bottom:-1.2,near:.1,far:9});key.shadow.bias=-.0005;key.shadow.normalBias=.01
  const rim=new T.DirectionalLight('#8fc6ff',2.6);rim.position.set(2.6,2.4,-3);const rim2=new T.DirectionalLight('#ffb070',1.4);rim2.position.set(-3,1.2,-2.4);st.add(key,rim,rim2)
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=g.createRadialGradient(128,128,8,128,128,128);q.addColorStop(0,'rgba(6,6,8,.82)');q.addColorStop(.45,'rgba(6,6,8,.5)');q.addColorStop(1,'rgba(6,6,8,0)');g.fillStyle=q;g.fillRect(0,0,256,256)
  const fl=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));fl.rotation.x=-pi/2;const sh=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.ShadowMaterial({opacity:.4}));sh.rotation.x=-pi/2;sh.position.y=.002;sh.receiveShadow=true;st.add(fl,sh)
  // seçili eşya için ayrı küçük sahne
  const is=new T.Scene(),ic=new T.PerspectiveCamera(24,1,.05,20),ig=new T.Group();is.add(ig);is.environment=st.environment;const k2=new T.DirectionalLight('#fff0dc',2.8);k2.position.set(-2,3,3);const r2=new T.DirectionalLight('#9fd0ff',2);r2.position.set(3,1,-3);is.add(new T.HemisphereLight('#fff','#555',.7),k2,r2);ic.position.set(0,0,3)
  const bg=document.createElement('canvas');bg.width=640;bg.height=360;const bt=new T.CanvasTexture(bg);bt.colorSpace=T.SRGBColorSpace
  return S={st,cam,who:who_,av:null,job:0,rot:-.28,vr:0,is,ic,ig,ikind:'',irot:0,ivr:.7,bg,bt,y:.94,h:2.15,t:0,lightT:0}
 }
 function shoot(){ // dünyanın son karesini bulanıklaştırıp arkaya koyar
  const s=stage(),g=s.bg.getContext('2d'),W=s.bg.width,H=s.bg.height;g.filter='none';g.fillStyle='#101114';g.fillRect(0,0,W,H)
  try{const c=o.snap();const k=max(W/c.width,H/c.height)*1.12,w=c.width*k,h=c.height*k;g.filter='blur(9px) saturate(1.15) brightness(.88)';g.drawImage(c,(W-w)/2,(H-h)/2,w,h);g.filter='none'}catch(e){console.warn('görüntü',e)}
  let q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'rgba(8,8,11,.86)');q.addColorStop(.38,'rgba(8,8,11,.16)');q.addColorStop(.62,'rgba(8,8,11,.16)');q.addColorStop(1,'rgba(8,8,11,.86)');g.fillStyle=q;g.fillRect(0,0,W,H)
  q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'rgba(8,8,11,.55)');q.addColorStop(.3,'rgba(8,8,11,0)');q.addColorStop(.7,'rgba(8,8,11,.1)');q.addColorStop(1,'rgba(8,8,11,.8)');g.fillStyle=q;g.fillRect(0,0,W,H);s.bt.needsUpdate=true;s.st.background=s.bt
 }
 async function dressUp(){const s=stage(),my=++s.job,look={...L};const av=await makeAvatar(new T.Group(),look,{holdModel:itemModel}).catch(e=>{console.warn('vitrin',e);return null});if(!av)return;if(my!==s.job||!isOpen){av.dispose();return}s.av?.dispose();s.who.add(av.root);s.av=av}
 function setItem(kind){const s=stage();if(kind===s.ikind)return;s.ikind=kind;s.ig.clear();if(!kind||kind==='fist'||kind==='gear')return;const g=new T.Group();itemModel(kind,g);const b=new T.Box3().setFromObject(g),c=b.getCenter(new V()),z=b.getSize(new V());g.position.sub(c);const w=new T.Group(),k=1/max(z.y,Math.hypot(z.x,z.z),.01);w.add(g);w.scale.setScalar(k);const t=new T.Group();t.rotation.set(.22,0,z.y>max(z.x,z.z)*2.4?-.5:0);t.add(w);s.ig.add(t);s.irot=.5}
 function render(dt){
  const s=S;if(!s)return;const W=innerWidth,H=innerHeight,mob=W<860
  s.t+=dt;if(!drag){s.rot+=s.vr*dt;s.vr*=Math.exp(-dt*4);s.irot+=dt*.7}
  const [fy,fh]=FOCUS[tab==='wear'?focus:'full'],k=1-Math.exp(-dt*6);s.y+=(fy-s.y)*k;s.h+=(fh-s.h)*k
  const lr=left.getBoundingClientRect(),rr=right.getBoundingClientRect(),a=mob?0:lr.right,b=mob?W:rr.width?rr.left:W,free=max(120,b-a),vh=max(1,s.h,(s.h>1.6?1.05:s.h*.8)*H/free)/2
  s.cam.aspect=W/H;const d=(s.h>1?max(s.h,1.02*H/free):max(s.h,s.h*H/free))/2/Math.tan(13*pi/180);s.cam.position.set(0,s.y+.05,d);s.cam.lookAt(0,s.y,0);s.cam.setViewOffset(W,H,-((a+b)/2-W/2),mob?H*.16:0,W,H);s.cam.updateProjectionMatrix()
  s.who.rotation.y=pi+s.rot;const e=tab==='bag'?bag.info(sel):null,held=e&&e.kind!=='fist'?{kind:e.kind,type:e.type,left:e.left??1,lit:e.lit}:{kind:'fist',type:'tool'}
  s.av?.animate(dt,s.t,0,0,false,0,0,0,{hp:100,held:held.type==='ride'?{kind:'fist',type:'tool'}:held,emote:tab==='score'||tab==='goal'?'Idle_FoldArms_Loop':''})
  const keep={tm:r.toneMapping,te:r.toneMappingExposure,ac:r.autoClear,au:r.shadowMap.autoUpdate};r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.02;r.autoClear=true;r.shadowMap.autoUpdate=true;r.shadowMap.needsUpdate=true
  r.setRenderTarget(null);r.setScissorTest(false);r.setViewport(0,0,W,H);r.render(s.st,s.cam)
  const box=right.querySelector('.l3d');if(box&&s.ig.children.length){const q=box.getBoundingClientRect();if(q.width>10){s.ic.aspect=q.width/q.height;s.ic.position.z=1.28/2/Math.tan(12*pi/180)/min(1,s.ic.aspect);s.ic.updateProjectionMatrix();s.ig.rotation.y=s.irot;r.autoClear=false;r.setViewport(q.left,H-q.bottom,q.width,q.height);r.setScissor(q.left,H-q.bottom,q.width,q.height);r.setScissorTest(true);r.clearDepth();r.render(s.is,s.ic);r.setScissorTest(false);r.setViewport(0,0,W,H)}}
  r.toneMapping=keep.tm;r.toneMappingExposure=keep.te;r.autoClear=keep.ac;r.shadowMap.autoUpdate=keep.au
 }
 let last=0;function loop(t){if(!isOpen)return;requestAnimationFrame(loop);const dt=min(.05,(t-(last||t))/1000);last=t;watch();render(dt)}
 // ─────────────────────── üst şerit
 function chrome(){
  nav.innerHTML=`<kbd>Q</kbd>${TABS.map(([k,n])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${n}</button>`).join('')}<kbd>E</kbd>`
  who.innerHTML=`<b>${esc(o.name()||'Misafir')}</b><span><img src="${coinImg()}" alt="">${o.coins().toLocaleString('tr-TR')}</span><button class="lX" data-x="1" aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`
 }
 const esc=s=>String(s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]))
 let coin='';const coinImg=()=>coin||(coin=(()=>{const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d'),q=g.createRadialGradient(18,16,3,24,24,24);q.addColorStop(0,'#fff3b0');q.addColorStop(.5,'#f0b92e');q.addColorStop(1,'#a86c0c');g.fillStyle=q;g.beginPath();g.arc(24,24,22,0,7);g.fill();g.strokeStyle='#fff0a8';g.lineWidth=2;g.beginPath();g.arc(24,24,17,0,7);g.stroke();g.fillStyle='#7a4a06';g.font='900 20px Outfit, Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('34',24,25);return c.toDataURL()})())
 function draw(){chrome();el.dataset.tab=tab;({bag:drawBag,wear:drawWear,score:drawScore,goal:drawGoal})[tab]()}
 // ─────────────────────── ENVANTER
 const cellHTML=i=>{const e=bag.info(i);return `<button class="lc ${e?'t-'+e.type:'empty'}${i===sel?' sel':''}${i===bag.held&&e?' held':''}" data-slot="${i}" aria-label="${e?e.name:'Boş yuva'}">${e?(e.kind==='fist'||e.kind==='gear'?icon(e.icon):`<img draggable="false" src="${thumb('item',e.kind)}" alt="">`):''}${i<5?`<kbd>${i+1}</kbd>`:''}${e&&e.left!=null&&kinds[e.kind].uses>1?`<i style="--a:${round(e.left*100)}%"></i>`:''}${e?.lit?'<u></u>':''}</button>`}
 function drawBag(){
  const n=Array.from({length:15},(_,i)=>bag.info(i+5)).filter(Boolean).length
  left.innerHTML=`<h2>Çanta<em>${n}/15</em></h2><div class="lGrid">${Array.from({length:15},(_,i)=>cellHTML(i+5)).join('')}</div><h3>Hızlı erişim</h3><div class="lGrid belt">${[0,1,2,3,4].map(cellHTML).join('')}</div>`
  info();foot.innerHTML=kb('↵','Eline al')+kb('F','Kullan')+kb('1-5','Hızlı erişime taşı')+kb('X','Çöpe at')+kb('R','Düzenle')+kb('Tab','Kapat')
 }
 const bars=e=>{const f=e.fx||{},W=weaponStats[e.kind],B=[]
  if(W)B.push(['Hasar',{bat:.72,pan:.9,pillow:.12,fish:.3,sword:.45,umbrella:.4,blade:.78,axe:.92,great:1}[W.kind]||.5],['Menzil',W.reach/2.4],['Hız',1.05-W.dur],['Savunma',{sopa:.7,tava:.95,kilic:.8,semsiye:.75,yastik:.6,uskumru:.35,paslikilic:.82,iskbalta:.72,kralkilic:.98}[e.kind]||.5])
  else if(e.type==='drink'){B.push(['Susuzluk',min(1,abs(f.thirst||0)/100)]);if(f.drunk>0)B.push(['Alkol',min(1,f.drunk*3.4)]);B.push(['Çiş',min(1,(f.pee||0)/5)])}
  else if(e.type==='food')B.push(['Tokluk',min(1,abs(f.hunger||0)/100)],['Kaka',min(1,(f.poop||0)/5)])
  else if(e.type==='smoke')B.push(['Kafa',.8])
  else if(e.type==='gun')B.push(['İsabet',e.kind==='kopuk'?.7:.85],['Hız',e.kind==='kopuk'?.9:.35])
  else if(e.type==='throw')B.push(['Atış gücü',min(1,o.speed(e.kind)/26)])
  return B}
 const verb=e=>e.type==='drink'?'Yudumla':e.type==='food'?'Isır':e.type==='smoke'?(e.lit?'Çek':'Yak ve çek'):null
 function info(){
  const e=bag.info(sel);if(!e){setItem('');right.innerHTML='<div class="lNone">Boş yuva</div>';return}
  setItem(e.kind);const near=o.nearby?.(),v=verb(e),A=[]
  if(sel!==bag.held&&!(e.kind==='gear'&&/yok/.test(e.name)))A.push(['equip','↵','Eline al']);else if(e.kind!=='fist'&&sel===bag.held)A.push(['stow','↵','Elden bırak'])
  if(v)A.push(['use','F',v]);if(e.lit)A.push(['snuff','S','Söndür'])
  if(e.type!=='tool'&&o.inRoom()){A.push(['gift','G',near?.canGift?'Ver · '+esc(near.name):'Ver · yakında kimse yok',!near?.canGift],['trade','T','Takas',!near?.serial])}
  if(e.kind!=='fist'&&e.kind!=='gear')A.push(['drop','X',armed===e.serial&&armed?'Emin misin? Tekrar X':'Çöpe at'])
  right.innerHTML=`<div class="l3d">${e.kind==='fist'||e.kind==='gear'?icon(e.icon):''}</div><div class="lName t-${e.type}"><small>${e.cat&&e.cat!=='Silah'?e.cat:TYPE[e.type]||''}${sel===bag.held?' · elinde':''}</small><h2>${e.name}</h2></div><p>${TEXT[e.kind]||gunText(e.kind)}</p>${e.left!=null&&kinds[e.kind].uses>1?`<div class="lBar"><span>Kalan</span><i style="--v:${round(e.left*100)}%"></i><b>${round(e.left*100)}%</b></div>`:''}${bars(e).map(([n,v])=>`<div class="lBar seg"><span>${n}</span><i style="--v:${round(max(.04,min(1,v))*100)}%"></i></div>`).join('')}${canSkin(e.kind)?`<h3>Kaplama<em>${SKINS.find(s=>s[0]===(o.skin?.(e.kind)||''))?.[1]||''}</em></h3><div class="lSk">${SKINS.map(([id,n,c])=>`<button data-coat="${id}" class="${(o.skin?.(e.kind)||'')===id?'on':''}" style="--c:${c}" title="${n}" aria-label="${n}"></button>`).join('')}</div>`:''}<div class="lActs">${A.map(([k,key,n,off])=>`<button data-act="${k}" ${off?'disabled':''}><kbd>${key}</kbd>${n}</button>`).join('')}</div>`
 }
 function act(k){
  const e=bag.info(sel);if(!e)return;if(bag.locked()){o.notify('Önce elindeki işi bitir.');return}
  if(k!=='drop')armed=0
  if(k==='equip'){if(bag.select(sel,true)){play('rpg_beltHandle1',.5);draw()}}
  if(k==='stow'){const f=Array.from({length:20},(_,j)=>j).find(j=>bag.info(j)?.kind==='fist');bag.select(f,true);play('rpg_cloth1');draw()}
  if(k==='use'||k==='gift'||k==='trade'){if(!bag.select(sel,true))return;const near=o.nearby?.();hide();setTimeout(()=>o.itemAction(k==='use'?'use':k,near?.pid),60)}
  if(k==='snuff'){bag.snuff();draw()}
  if(k==='drop'){if(e.kind==='fist'||e.kind==='gear')return;if(armed!==e.serial){armed=e.serial;info();return}armed=0;if(bag.drop(sel)){play('ui_drop_002',.5);draw()}}
 }
 const primary=()=>{const e=bag.info(sel);if(e)act(sel===bag.held?(verb(e)?'use':'stow'):'equip')}
 let snapKey='';const watch=()=>{if(tab!=='bag'||drag)return;const k=Array.from({length:20},(_,i)=>{const e=bag.info(i);return e?e.kind+(e.serial||'')+round(100*(e.left||0))+(e.lit||''):'-'}).join()+bag.held;if(k!==snapKey){const f=snapKey;snapKey=k;if(f)draw()}}
 // ─────────────────────── GARDIROP
 const clean=()=>{L.colors=L.colors||{};L.extras=L.extras||{}}
 let hold=0;function commit(quick){clean();o.setLook({...L,colors:{...L.colors},extras:{...L.extras}},quick);dressUp();draw()}
 const sw=(list,on,attr)=>`<div class="lSw">${list.map(c=>`<button data-${attr}="${c}" style="--c:${c}" class="${on===c?'on':''}" aria-label="${c}"></button>`).join('')}<label class="lPick"><input type="color" data-${attr}pick value="${/^#[0-9a-f]{6}$/i.test(on||'')?on:'#888888'}"></label></div>`
 const pic=(slot,id,name,on,attr='pick')=>`<button class="lw ${on?'sel':''}" data-${attr}="${id}"><img draggable="false" loading="lazy" src="${thumb(slot,id)}" alt=""><span>${name}</span></button>`
 function drawWear(){
  const R=RAIL.find(x=>x[0]===rail);focus=R[3];let list='',side=''
  const none=(on,n='Yok')=>`<button class="lw none ${on?'sel':''}" data-pick="">${icon('x')}<span>${n}</span></button>`
  if(rail==='look')list=LOOKS.map(([id,n])=>pic('look',id,n,false,'preset')).join('')
  else if(rail==='hair')list=HAIRS.map(([id,n])=>pic('hair',id,n,(L.hair||'')===id)).join('')
  else if(rail==='beard')list=L.body==='Female'?'<p class="lNote">Bu gövdede sakal yok.</p>':none(!L.beard)+BEARDS.filter(x=>x[0]).map(([id,n])=>pic('beard',id,n,L.beard===id)).join('')
  else if(rail==='extras')list=EXTRAS.map(([id,n])=>pic('extras',id,n,!!L.extras?.[id],'extra')).join('')
  else if(CLOTHES[rail])list=(rail==='bottom'?'':none(!L[rail],rail==='shoes'?'Yalın ayak':'Yok'))+CLOTHES[rail].filter(x=>(x[0]||rail==='bottom')&&acik(x)).map(([id,n])=>id?pic(rail,id,n,L[rail]===id):none(!L[rail],n)).join('')
  const h2=(t,s='')=>`<div class="lName"><small>${s}</small><h2>${t}</h2></div>`
  if(rail==='vucut')side=h2(BUILDS.find(b=>b[0]===(L.build||''))[1],'Vücut')+`<div class="lSeg">${BODIES.map(([id,n])=>`<button data-body="${id}" class="${(L.body||'Male')===id?'on':''}">${n}</button>`).join('')}</div><label class="lSlide"><span>Kilo</span><input type="range" min="0" max="${BUILDS.length-1}" step="1" value="${BUILDS.findIndex(b=>b[0]===(L.build||''))}" data-build></label><div class="lTicks"><i>Sıska</i><i>Atletik</i><i>Şişman</i></div><label class="lSlide"><span>Boy</span><input type="range" min="-2" max="2" step=".25" value="${L.tall||0}" data-tall><b>${round((L.body==='Female'?170:180)*(1+(L.tall||0)*.05))} cm</b></label><label class="lField"><span>Oyuncu adı</span><input maxlength="18" value="${esc(o.name()||'')}" data-name placeholder="Adını yaz"></label>`,list=BUILDS.map(([id,n])=>`<button class="lw txt ${(L.build||'')===id?'sel':''}" data-buildset="${id}"><span>${n}</span></button>`).join('')
  else if(rail==='yuz')list=Object.entries(SKIN).map(([id,c])=>`<button class="lw dot ${(L.skin||'')===id?'sel':''}" data-skin="${id}" style="--c:${c}"><i></i></button>`).join(''),side=h2('Ten ve göz','Yüz')+'<h3>Göz rengi</h3><div class="lSeg">'+Object.keys(EYE).map(k=>`<button data-eye="${k}" class="${(L.eye||'kahve')===k?'on':''}">${{kahve:'Kahve',ela:'Ela',yesil:'Yeşil',mavi:'Mavi',gri:'Gri'}[k]}</button>`).join('')+'</div>'
  else if(rail==='hair'||rail==='beard')side=h2((rail==='hair'?HAIRS:BEARDS).find(x=>x[0]===(L[rail]||''))?.[1]||'Yok',R[1])+'<h3>Saç rengi</h3>'+sw(HAIRC,L.hairColor||'#2a1a10','hairc')
  else if(rail==='look')side=h2('Kombinler','Tek tıkla giy')+'<p>Saç, sakal, ten ve vücut değişmez.</p><div class="lActs"><button data-rand><kbd>R</kbd>Rastgele giyin</button></div>'
  else if(rail==='extras')side=h2('Aksesuar','Birden fazla takılır')
  else{const it=itemOf(rail,L[rail]||'');side=h2(it[1],R[1]);if(it[0]){side+='<h3>Ana renk</h3>'+sw(PAL,L.colors?.[rail]||it[2],'c1');if(it[3])side+='<h3>İkinci renk</h3>'+sw(PAL,L.colors?.[rail+'2']||it[3],'c2')}}
  const keep=left.querySelector('.lWear')?.scrollTop||0
  left.innerHTML=`<div class="lRail">${RAIL.map(([k,n,ic])=>`<button data-rail="${k}" class="${k===rail?'on':''}" title="${n}">${n}</button>`).join('')}</div><div class="lWear ${rail}">${list}</div>`;left.querySelector('.lWear').scrollTop=keep;right.innerHTML=side;setItem('')
  foot.innerHTML=kb('↑ ↓','Bölüm')+kb('Fare','Karakteri döndür')+kb('R','Rastgele')+kb('Tab','Kapat')
 }
 const any=a=>a[Math.floor(Math.random()*a.length)]
 function randomize(){const w=(s,p)=>Math.random()<p?any(CLOTHES[s].filter(x=>x[0]&&acik(x)))[0]:'';Object.assign(L,{top:w('top',1),bottom:w('bottom',1),shoes:w('shoes',1),outer:w('outer',.4),hat:w('hat',.3),eyes:w('eyes',.3),colors:{},extras:{}});for(const [k] of EXTRAS)if(Math.random()<.2)L.extras[k]=1;for(const s of ['top','bottom','outer'])if(Math.random()<.5)L.colors[s]=any(PAL);play('rpg_cloth1',.5);commit()}
 // ─────────────────────── SKORLAR
 const fmt=v=>v==null?'—':(round(v*10)/10).toLocaleString('tr-TR')
 function drawScore(){
  setItem('');const G=GAMES.find(g=>g[0]===game)
  left.innerHTML=`<div class="lRail">${GAMES.map(g=>`<button data-game="${g[0]}" class="${g[0]===game?'on':''}">${g[1]}</button>`).join('')}<button data-game="free" class="${game==='free'?'on':''}">Serbest</button></div><div class="lTable"></div>`
  const box=left.querySelector('.lTable')
  if(G){const R=scores.rank(game);box.innerHTML=`<h2>${G[1]}</h2><p>${G[5]}</p><table><thead><tr><th></th><th>Oyuncu</th><th>${G[6]?'Toplam '+G[3]:'En iyi'}</th><th>${game==='basket'?'En uzun seri':game==='strike'?'En çok lobut':game==='mac'?'Bir maçta en çok':G[4]?'Toplam süre':'Toplam'}</th><th>Oynama</th></tr></thead><tbody>${R.map((x,i)=>`<tr class="${x.me?'me':''} ${i<3&&x.best!=null?'p'+(i+1):''}"><td>${i+1}</td><td>${esc(x.name)}</td><td>${fmt(x.show)}${x.show!=null?' <small>'+G[3]+'</small>':''}</td><td>${fmt(G[6]?x.best:x.total)}</td><td>${x.plays||0}</td></tr>`).join('')}</tbody></table>`}
  else{const U=scores.users();box.innerHTML=`<h2>Serbest zaman</h2><p>Oyun dışında yaptıkların.</p><table class="free"><thead><tr><th>Oyuncu</th>${FREE.map(f=>`<th>${f[1]}</th>`).join('')}</tr></thead><tbody>${U.map(u=>{const s=scores.statsOf(u);return `<tr class="${u===scores.me()?'me':''}"><td>${esc(u)}</td>${FREE.map(f=>`<td>${fmt(round(s[f[0]]||0))}</td>`).join('')}</tr>`}).join('')}</tbody></table>`}
  right.innerHTML='';foot.innerHTML=kb('↑ ↓','Oyun')+kb('Tab','Kapat')+(scores.online&&!window.assetList?'':'<em>Skorlar bu cihazda tutuluyor</em>')
 }
 // ─────────────────────── ÖDÜLLER
 function drawGoal(){
  setItem('');const g=o.goals(),b=o.badges(),got=b.filter(x=>x.on).length
  left.innerHTML=`<div class="lGoals"><h2>Görevler<em>${g.filter(x=>x.done).length}/${g.length}</em></h2><div class="lg">${g.map(x=>`<div class="${x.done?'on':''}"><b>${x.name}</b><span>${x.tip}</span><em>+${x.coins}</em></div>`).join('')}</div><h2>Rozetler<em>${got}/${b.length}</em></h2><div class="lb">${b.map(x=>`<div class="${x.on?'on':''}" title="${esc(x.tip)}">${icon(x.on?x.icon:'lock')}<b>${x.name}</b><span>${x.tip}</span></div>`).join('')}</div></div>`
  right.innerHTML='';foot.innerHTML=kb('Tab','Kapat')
 }
 // ─────────────────────── girdi
 let drag=null
 el.addEventListener('contextmenu',e=>{e.preventDefault();const c=e.target.closest('[data-slot]');if(c){sel=+c.dataset.slot;armed=0;draw();primary()}})
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;const c=e.target.closest('[data-slot]')
  if(c){const i=+c.dataset.slot;if(sel!==i){sel=i;armed=0;play('ui_click_002',.3);draw()}if(bag.info(i))drag={i,x:e.clientX,y:e.clientY,g:null};return}
  if(e.target.closest('button,input,label,.lWear,.lTable,.lGoals'))return
  drag={rot:1,item:!!e.target.closest('.l3d'),x:e.clientX};el.setPointerCapture(e.pointerId)
 })
 el.addEventListener('pointermove',e=>{
  if(!drag)return
  if(drag.rot){const d=e.clientX-drag.x;drag.x=e.clientX;if(drag.item)S.irot+=d*.012;else{S.rot+=d*.0095;S.vr=d*.35}return}
  if(!drag.g){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;const k=bag.info(drag.i);drag.g=document.createElement('div');drag.g.className='lGhost';drag.g.innerHTML=k.kind==='fist'||k.kind==='gear'?icon(k.icon):`<img src="${thumb('item',k.kind)}">`;el.append(drag.g);el.classList.add('dragging')}
  drag.g.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`
  el.querySelectorAll('.lc.over').forEach(x=>x.classList.remove('over'));document.elementFromPoint(e.clientX,e.clientY)?.closest?.('[data-slot]')?.classList.add('over')
 })
 const drop=e=>{const d=drag;drag=null;if(!d||d.rot||!d.g)return;d.g.remove();el.classList.remove('dragging');const t=document.elementFromPoint(e.clientX,e.clientY),c=t?.closest?.('[data-slot]')
  if(c){const j=+c.dataset.slot;if(j!==d.i&&bag.swap(d.i,j)){sel=j;play('ui_drop_002',.4)}}else if(!t?.closest?.('.lLeft,.lRight')&&bag.select(d.i,true)){sel=d.i;play('rpg_beltHandle1',.5)}draw()}
 el.addEventListener('pointerup',drop);el.addEventListener('pointercancel',drop)
 el.addEventListener('dblclick',e=>{if(e.target.closest('[data-slot]'))primary()})
 el.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset
  if(d.x)return hide()
  if(d.tab)return go(d.tab)
  if(d.act)return act(d.act)
  if(d.coat!==undefined){const e=bag.info(sel);if(!e)return;o.setSkin(e.kind,d.coat);stage().ikind='';stage().av?.rehold?.();play('slide',.45)||play('ui_select_001');return draw()}
  if(d.rail){rail=d.rail;play('ui_click_002',.3);return draw()}
  if(d.game){game=d.game;play('ui_click_002',.3);return draw()}
  if(d.preset){const p=LOOKS.find(l=>l[0]===d.preset)[2];Object.assign(L,{top:'',bottom:'',shoes:'',outer:'',hat:'',eyes:''},structuredClone(p));L.colors={...(p.colors||{})};L.extras={...(p.extras||{})};play('rpg_cloth1',.5);return commit()}
  if('rand' in d)return randomize()
  if(d.extra){clean();L.extras[d.extra]=L.extras[d.extra]?0:1;play('ui_select_001');return commit()}
  if(d.pick!==undefined){L[rail]=d.pick;play(CLOTHES[rail]?'rpg_cloth1':'ui_select_001',.45);return commit()}
  if(d.buildset!==undefined){L.build=d.buildset;play('ui_select_001');return commit()}
  if(d.skin){L.skin=d.skin;play('ui_select_001');return commit()}
  if(d.eye){L.eye=d.eye;play('ui_select_001');return commit()}
  if(d.body&&d.body!==L.body){L.body=d.body;if(d.body==='Female')L.beard='';if(!L.hair)L.hair=d.body==='Female'?'dalgali':'dagin';play('ui_select_001');return commit()}
  if(d.hairc){L.hairColor=d.hairc;return commit()}
  if(d.c1||d.c2){clean();L.colors[rail+(d.c2?'2':'')]=d.c1||d.c2;play('ui_click_002',.3);return commit()}
 })
 el.addEventListener('change',e=>{const i=e.target,d=i.dataset;if('build' in d){L.build=BUILDS[+i.value][0];commit()}else if('tall' in d){L.tall=+i.value;commit()}else if('hairpick' in d||'haircpick' in d){L.hairColor=i.value;commit()}else if('c1pick' in d||'c2pick' in d){clean();L.colors[rail+('c2pick' in d?'2':'')]=i.value;commit()}else if('name' in d){const n=i.value.trim().replace(/[^\p{L}\p{N} _.-]/gu,'').trim();if(n)o.rename(n);chrome()}})
 function go(t){if(t===tab)return;tab=t;armed=0;play('ui_select_003',.3);S&&(S.vr=0);draw()}
 const step=(list,cur,d)=>list[(list.indexOf(cur)+d+list.length)%list.length]
 addEventListener('keydown',e=>{
  if(!isOpen||e.ctrlKey||e.metaKey||e.altKey)return
  const typing=/^(text|)$/.test(e.target.type||'x')&&e.target.matches?.('input')
  if(typing&&e.code!=='Escape'&&e.code!=='Tab'){e.stopImmediatePropagation();if(e.code==='Enter')e.target.blur();return}
  if(/^F\d+$/.test(e.code))return;e.stopImmediatePropagation();const k=e.code
  if(k==='Escape'||k==='Tab'){e.preventDefault();if(!e.repeat){if(typing)e.target.blur();hide()}return}
  if(!e.target.matches?.('input'))e.preventDefault()
  if(k==='KeyQ')return go(step(TABS.map(t=>t[0]),tab,-1));if(k==='KeyE')return go(step(TABS.map(t=>t[0]),tab,1))
  const dy=(k==='ArrowDown'||k==='KeyS')-(k==='ArrowUp'||k==='KeyW'),dx=(k==='ArrowRight'||k==='KeyD')-(k==='ArrowLeft'||k==='KeyA')
  if(tab==='bag'){
   if(dx||dy){const g=[...Array.from({length:15},(_,i)=>i+5),0,1,2,3,4],p=g.indexOf(sel);sel=g[(p+dx+dy*5+20)%20];armed=0;play('ui_click_002',.25);return draw()}
   if(e.repeat)return
   if(/^(Digit|Numpad)[1-5]$/.test(k)){const j=+k.slice(-1)-1;if(bag.info(sel)&&bag.swap(sel,j)){sel=j;play('ui_drop_002',.4);draw()}return}
   if(k==='Enter'||k==='Space')return act(sel===bag.held?'stow':'equip');if(k==='KeyF')return bag.info(sel)&&verb(bag.info(sel))?act('use'):primary()
   if(k==='KeyX'||k==='Delete')return act('drop');if(k==='KeyG')return o.inRoom()&&act('gift');if(k==='KeyT')return o.inRoom()&&act('trade');if(k==='KeyR'&&bag.organize()){play('rpg_cloth1',.5);sel=bag.held;draw()}
  }else if(tab==='wear'){if(dy){rail=step(RAIL.map(x=>x[0]),rail,dy);play('ui_click_002',.25);draw()}if(k==='KeyR'&&!e.repeat)randomize()}
  else if(tab==='score'&&dy){game=step([...GAMES.map(g=>g[0]),'free'],game,dy);play('ui_click_002',.25);draw()}
 },true)
 addEventListener('keyup',e=>{if(isOpen)e.stopImmediatePropagation()},true)
 scores.on(()=>{if(isOpen&&tab==='score')draw()})
 let after=null
 function show(t='bag',slot){if(isOpen){go(t);return}stage();shoot();o.pause();L=structuredClone(modern(o.look()));clean();tab=t;if(slot!=null)sel=slot;else sel=bag.held;armed=0;snapKey='';S.rot=-.28;S.y=FOCUS.full[0];S.h=FOCUS.full[1];isOpen=true;el.hidden=false;document.body.classList.add('looting');el.focus({preventScroll:true});draw();dressUp();last=0;requestAnimationFrame(loop);if(t==='score')scores.pull()}
 function hide(){if(!isOpen)return;isOpen=false;el.hidden=true;document.body.classList.remove('looting');S.av?.dispose();S.av=null;S.job++;drag=null;o.commitLook();o.resume()}
 return {show,hide,go,get open(){return isOpen},get tab(){return tab},el,render,get S(){return S},set rail(v){rail=v;draw()},set game(v){game=v;draw()},get sel(){return sel},act}
}

