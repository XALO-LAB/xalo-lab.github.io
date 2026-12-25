
import {icon} from './icons.js'
import * as T from './three.js'
import {swatches,starter,readyModel,gearNames} from './people.js'
import {software} from './software.js'
import {adminPanel} from './admin.js'
const names={gender:['Cinsiyet','Erkek','Kadın'],
 cut:['Saç stili','Dağınık','Kısa','Kıvırcık','Küt','At kuyruğu','Topuz','Kel','İbik','Afro','Uzun düz','Rasta','Yandan tıraş','Kâkül','Dikenli','Mullet','Bob','Çift topuz','Örgü','Yan ayrık','Asker','Uzun dalgalı','Yüksek at kuyruğu','Afro puf','Dalgalı kısa','Yarım topuz','Uzun kâkül'],
 beard:['Sakal','Yok','Tam','Bıyık','Keçi','Kirli','Uzun','Favori','Çene','Pala bıyık','Kısa tam','Sivri keçi','Viking','Fu Manchu','Kalın bıyık','Dudak altı','Çember','Favori ve bıyık','Dev sakal'],
 build:['Beden','Normal','İnce','Atletik','Göbekli','İri','Çok ince','Kaslı','Armut','Geniş omuz','Güreşçi'],height:['Boy','Normal','Uzun','Kısa','Çok uzun','Çok kısa','Biraz uzun'],
 style:['Model','A · Modüler','Kaykaycı'],
 hat:['Başlık','Yok','Şapka','Bere','Kulaklık','Fes','Kovboy','Kasket','Taç'],glasses:['Gözlük','Yok','Siyah','Kehribar','Yuvarlak','Pilot','Kayak'],detail:['Aksesuar','Yok','Çanta','Kolye','Atkı','Papyon','Pelerin'],
 skin:['Ten','Açık','Buğday','Bronz','Kahve','Koyu','Porselen','Zeytin','Süt','Şeftali','Bal','Tarçın','Kakao','Kum'],
 hair:['Saç rengi','Siyah','Kestane','Bakır','Sarı','Gri','Bordo','Mavi','Pembe','Platin','Kızıl','Yeşil','Mor','Kuzguni','Fındık','Turuncu','Buğday sarısı','Gümüş','Şarap','Gece mavisi','Şeker pembe','Turkuaz','Lila','Altın','Haki'],
 coat:['Üst','Turuncu','Yeşil','Mavi','Pembe','Mor','Sarı','Siyah','Beyaz','Bordo','Haki','Lacivert','Hardal'],
 pants:['Alt','Lacivert','Antrasit','Haki','Taba','Krem','Siyah','Kiremit','Orman','Kot mavi','Taş']}
// Ayna yüz ve vücut, gardırop kıyafet değiştirir.
const modes={mirror:['style','gender','build','height','skin','cut','hair','beard'],wardrobe:['hat','glasses','coat','pants','detail'],profile:[]}
export function studio($,hooks){
 const panel=$('closet'),admin=$('adminPanel'),picture=$('portrait'),account=$('accountStatus')
 let profile={name:'',appearance:{...starter}},draft,info,soloGear=0,stage,cam,renderer,preview,angle=Math.PI-.35,move=0,allow=false,clock=0,prev=0,drag=null
 function out(msg){$('adminStatus').textContent=msg}
 async function api(payload,search=''){
  const res=await fetch('/api/profile'+search,{cache:'no-store',...(payload?{method:'POST',headers:{...hooks.headers(),'Content-Type':'application/json','X-Kartal':'profile'},body:JSON.stringify(payload)}:{})})
  const body=await res.json()
  if(!res.ok)throw Error(body.error||'Bağlantı kurulamadı.')
  return body
 }
 function world(data){
  if(data.world&&!hooks.inRoom())hooks.weather(data.world)
  if('admin' in data){
   allow=data.admin
   $('adminToggle').hidden=!allow
   if(!allow&&admin.open)admin.close()
  }
  if('gear' in data){soloGear=data.gear;hooks.gear(soloGear)}
 }
 function setProfile(next){
  profile={...next,appearance:{...starter,...next.appearance}};hooks.changed(profile)
  $('playerLabel').textContent=profile.name||'Karakterim'
  $('customize').title='Karakterini düzenle'
 }
 function ui(){
  $('login').hidden=!!info?.logged||!info
  $('accountLink').hidden=!info
  if(info){
   $('login').href=$('accountLink').href=info.auth
   $('accountLink').textContent=info.logged?'Oturumu kapat':'Kayıt ol / Giriş'
  }
  $('apply').textContent=info?.logged?(info.profile?'Hesabıma kaydet':'Karakterimi kaydet ve kayıt ol'):'Misafir olarak kullan'
  account.textContent=info?.logged?(info.profile?'Karakterin hesabına kayıtlı.':'İlk kayıtta oyun profilin oluşur.'):info?'Karakterini saklamak için ChatGPT ile giriş yap.':'Misafir oturumu'
 }
 const invite=new URLSearchParams(location.hash.slice(1)).get('oda')||''
 const initial=api(null,'?oda='+encodeURIComponent(invite)).then(data=>{
  info=data;world(data);ui()
  if(data.profile)flags=data.milestones||0
  else try{flags=Number(sessionStorage.getItem('kartalStars'))&0xffff}catch{}
  wallet()
  if(data.profile)setProfile(data.profile)
  if(!data.profile)try{
   const saved=JSON.parse(sessionStorage.getItem('visitor'))
   if(saved?.appearance)setProfile(saved)
  }catch{}
 }).catch(()=>{ui();account.textContent='Hesap bağlantısı kurulamadı. Misafir olarak devam edebilirsin.'})
 readyModel.then(()=>hooks.changed(profile))
 initial.then(()=>{
  if(new URLSearchParams(location.search).has('profil')){
   history.replaceState(null,'',location.pathname+location.hash)
   open()
  }
 })
 setInterval(async()=>{if(!document.hidden&&!hooks.inRoom())try{world(await api(null,'?world=1'))}catch{}},7500)
 const controls=[]
  let bag=false,pending=Promise.resolve()
 function persist(a){
  const next={name:profile.name,appearance:a}
  setProfile(next)
  if(info?.logged&&next.name){
   pending=pending.then(async()=>{
    const first=!info.profile
    const result=await api({action:'save',...next})
    info.profile=result.profile
    if(first)await syncRewards()
   }).catch(()=>hooks.notify('Profil kaydedilemedi. Değişiklik bu oturumda geçerli.'))
  }else try{sessionStorage.setItem('visitor',JSON.stringify(next))}catch{}
 }
 async function syncRewards(){
  for(const [flag] of goals)if(flags&flag)await api({action:'reward',flag})
 }
 const goals=[[1,'Çift zıplama','Havadayken tekrar zıpla.',25],[2,'Biraz dinlen','Bir koltuğa veya sandalyeye otur.',25],[4,'Gönen yolcusu','Salondaki geçitten Gönen’e git.',50],[16,'Kombo ustası','Üç vuruşluk kombo yap: yumruk, alttan, dönerek.',30],
  [2048,'Yerçekimi benim','34. kattan havuza 800 puanlık atla.',34],[8,'Buzdolabı felsefesi','Buzdolabını 5 kez açıp bir şey almadan kapat.',20,1],[32,'Meyhane','Bir oturuşta 10 içki iç.',40,1],[64,'Yerçekimiyle kavgalı','Sarhoşken 3 kez yere düş.',25,1],[128,'Disko 34','Gizli kodu gir.',34,1],[256,'Martı vergisi','Logoya üst üste 7 kez tıkla.',7,1],[512,'Kartal 34','Kum torbasına toplam 34 kez vur.',34,1],[1024,'Marmara’ya karşı','Gece terasta 20 saniye kıpırdamadan denize bak.',20,1]]
 let flags=0,barKey='',face=false,total=250
 function wallet(){
  let n=250
  $('goals').replaceChildren()
  for(const [bit,label,tip,reward,secret] of goals){
   const done=flags&bit
   if(done)n+=reward
   const row=document.createElement('div')
   row.className=(done?'done':'')+(secret&&!done?' secret':'')
   row.innerHTML='<b>'+(done?'✓':secret?'?':'○')+'</b><div><strong>'+(secret&&!done?'Gizli ödül':label)+'</strong><small>'+(secret&&!done?'Oyunun içinde bir yerde saklı. Kurcala.':tip)+'</small></div><em>+'+reward+' K</em>'
   $('goals').append(row)
  }
  n+=info?.coins||0
  total=n
  $('cash').textContent=$('balance').textContent=n.toLocaleString('tr-TR')
 }
 async function reward(bit){
  if(!info)await initial
  if(flags&bit)return
  flags|=bit
  if(info?.logged&&info.profile){
   try{const r=await api({action:'reward',flag:bit});flags|=r.milestones}
   catch{flags&=~bit;wallet();hooks.notify('Ödül kaydedilemedi. Tekrar deneyebilirsin.');return}
  }else try{sessionStorage.setItem('kartalStars',flags)}catch{}
  wallet()
  const goal=goals.find(g=>g[0]===bit)
  hooks.notify((goal[4]?'Gizli ödül · ':'')+goal[1]+'   ·   +'+goal[3]+' jeton',2400)
 }
 // ===== Envanter: çanta game.js'ten gelir (hooks.bag) =====
 let picked=-1,afterClose=null
 const pop=$('itemActions'),pack=hooks.bag
 const dismiss=()=>{pop.hidden=true;pop.replaceChildren()}
 const selected=()=>picked>=0?pack.info(picked):null
 const tell=msg=>$('itemHint').textContent=msg
 function details(){
  const e=selected()
  $('itemName').textContent=e?e.name:'Boş yuva'
  tell(!e?'Buraya bir eşya sürükle':e.type==='tool'?e.name==='Ekipman yok'?'GM ekipman verebilir':'H · Vur':
   (e.cat||'Ciguranzi')+' · %'+Math.round(e.left*100)+' kaldı'+(e.lit?' · yanıyor':''))
  $('useItem').disabled=!e||picked===pack.held||e.name==='Ekipman yok'
  $('useItem').textContent=picked===pack.held?'Elinde':'Eline al'
  $('dropItem').disabled=!e
 }
 function pick(i){
  picked=i;details()
  panel.querySelectorAll('[data-slot]').forEach(c=>c.setAttribute('aria-pressed',String(+c.dataset.slot===i)))
 }
 function slots(){
  dismiss()
  const n=pack.grid($('beltEdit'),$('storageGrid'),(i,refresh)=>{if(refresh){picked=i<0?pack.held:i;slots()}else pick(i)},picked)
  $('capacity').textContent=n+' / 15'
  worn();details()
 }
 function place(i){
  if(!selected())return
  if(pack.swap(picked,i)){picked=i;slots()}
 }
 function actions(x,y){
  dismiss()
  const e=selected()
  if(!e)return
  if(pack.locked())return tell('Önce devam eden işlemi tamamla.')
  const i=picked,near=hooks.nearby()
  const head=document.createElement('strong');head.textContent=e.name+(e.left!=null?'  ·  %'+Math.round(e.left*100):'')
  pop.append(head)
  function row(ic,label,action,disabled=false){
   const b=document.createElement('button');b.type='button';b.innerHTML=icon(ic);b.append(label);b.disabled=disabled
   b.onclick=()=>{
    const cur=pack.info(i)
    if(!cur||cur.kind!==e.kind||cur.serial!==e.serial||pack.locked()){slots();tell('Eşya değişti veya kullanımda.');return}
    action()
   }
   pop.append(b);return b
  }
  function run(key){
   if(!pack.select(i,true))return
   afterClose=()=>hooks.itemAction(key,near?.pid);panel.close()
  }
  if(e.type!=='tool'){
   row(e.icon,e.type==='drink'?'Yudumla':e.type==='food'?'Isır':e.lit?'Çek':'Yak ve çek',()=>run('use'))
   if(e.lit)row('flame','Söndür',()=>{pack.snuff();slots()})
  }
  if(i!==pack.held)row('hand','Eline al',()=>{if(pack.select(i,true))slots()},e.name==='Ekipman yok')
  else if(e.kind!=='fist')row('hand','Elden bırak',()=>{pack.select(Array.from({length:20},(_,j)=>j).find(j=>pack.info(j)?.kind==='fist'),true);slots()})
  if(e.type!=='tool'&&hooks.inRoom()){
   row('hand-platter',near?'Ver · '+near.name:'Ver · Oyuncuya yaklaş',()=>run('gift'),!near?.canGift)
   row('scale',near?'Takas · '+near.name:'Takas · Oyuncuya yaklaş',()=>run('trade'),!near?.serial)
  }
  const line=document.createElement('div');line.setAttribute('aria-label','Hızlı erişim');pop.append(line)
  for(let j=0;j<5;j++){
   const b=document.createElement('button');b.textContent=j+1;b.disabled=j===i;b.title=pack.info(j)?.name||'Boş'
   b.onclick=()=>{if(pack.info(i)?.serial===e.serial&&pack.info(i)?.kind===e.kind)place(j);else slots()}
   line.append(b)
  }
  if(e.type!=='tool'){
   const remove=row('trash-2','Çöpe at',()=>{
    if(!remove.dataset.confirm){remove.dataset.confirm='1';remove.textContent='Silinecek · Onayla';return}
    if(pack.drop(i)){picked=pack.held;slots()}
   })
   remove.className='discard'
  }
  pop.hidden=false;pop.style.left='0px';pop.style.top=panel.scrollTop+'px'
  const rect=pop.getBoundingClientRect(),box=panel.getBoundingClientRect()
  const left=x-box.left+6
  pop.style.left=Math.max(6,Math.min(panel.clientWidth-rect.width-6,left+rect.width>panel.clientWidth?left-rect.width-14:left))+'px'
  pop.style.top=(panel.scrollTop+Math.max(6,Math.min(panel.clientHeight-rect.height-6,y-box.top-18)))+'px'
 }
 function atCell(){
  const cell=panel.querySelector('[data-slot="'+picked+'"]')
  if(cell){const r=cell.getBoundingClientRect();actions(r.right,r.top)}
 }
 panel.addEventListener('contextmenu',e=>{
  if(!bag)return
  e.preventDefault()
  const cell=e.target.closest('[data-slot]')
  if(!cell)return dismiss()
  pick(+cell.dataset.slot)
  actions(e.clientX,e.clientY)
 })
 panel.addEventListener('pointerdown',e=>{if(!pop.contains(e.target))dismiss()})
 panel.addEventListener('scroll',dismiss)
 panel.addEventListener('cancel',e=>{if(!pop.hidden){e.preventDefault();dismiss()}})
 $('organize').onclick=()=>{if(pack.organize()){picked=pack.held;slots()}else tell('Eşyalar kullanımda.')}
 // Üzerindekiler: başlık, gözlük, aksesuar tek tıkla çıkar / geri tak
 const last={hat:0,glasses:0,detail:0}
 function worn(){
  $('wornGrid').replaceChildren(...['hat','glasses','detail'].map(key=>{
   const v=draft[key],b=document.createElement('button');b.type='button'
   b.className='cell tone-'+(v?'ice equipped':'empty')
   b.innerHTML=icon(key==='hat'?'crown':key==='glasses'?'scan-face':'shirt')+'<span>'+(v?names[key][1+v]:names[key][0]+' yok')+'</span>'
   b.title=v?'Çıkar':last[key]?'Geri tak':'Gardıroptan seç'
   b.onclick=()=>{if(v){last[key]=v;draft[key]=0}else if(last[key])draft[key]=last[key];else{hooks.notify('Gardıroba git (yatak odası).',1600);return}worn()}
   return b
  }))
 }
 function tab(which){
  dismiss()
  for(const [id,page] of [['items','slotsPane'],['quests','missions']]){
   $(page).hidden=id!==which;$(id).setAttribute('aria-pressed',String(id===which))
  }
  if(which==='items')slots()
 }
 for(const id of ['items','quests'])$(id).onclick=()=>tab(id)
 $('useItem').onclick=()=>{if(picked>=0&&hooks.bag.select(picked))slots()}
 $('dropItem').onclick=atCell
 $('closeup').onclick=()=>{face=!face;angle=Math.PI-.24;render(0)}
 function inventory(initialSlot,context=false){
  if(panel.open||admin.open)return
  hooks.pause()
  bag=true;panel.classList.add('inventory');picked=initialSlot??pack.held;afterClose=null
  draft={...profile.appearance,...hooks.outfit()}
  const before=JSON.stringify(draft)
  $('closetTitle').textContent='Envanter';setMode('bag')
  $('profileForm').hidden=true;$('bagPane').hidden=false
  $('accountLink').hidden=true
  account.textContent='Çanta bu tarayıcıda saklanır.'
  tab('items');panel.showModal();panel.scrollTop=0
  // An offer or a burning item can change the inventory while the room is live.
  const snapshot=()=>Array.from({length:20},(_,i)=>{
   const e=pack.info(i);return e?[e.kind,e.serial,Math.round(100*e.left),e.lit,i===pack.held].join(':'):'-'
  }).join('|')
  let lastView=snapshot()
  const watch=setInterval(()=>{
   if(!panel.open||!bag)return
   const next=snapshot()
   if(next===lastView)return
   if(!pop.hidden||$("slotsPane").hidden)return
   lastView=next
   slots()
  },500)
  if(context)atCell()
  panel.addEventListener('close',()=>{
   clearInterval(watch);bag=false;dismiss();panel.classList.remove('inventory')
   $('profileForm').hidden=false;$('bagPane').hidden=true
   $('closetTitle').textContent='Karakterim'
   if(before!==JSON.stringify(draft))persist(draft)
   ui();hooks.resume();afterClose?.();afterClose=null
  },{once:true})
 }
 window.addEventListener('keydown',e=>{
  if(bag&&panel.open&&!$('slotsPane').hidden&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
   if(/^Digit[1-5]$/.test(e.code)){e.preventDefault();if(!e.repeat)place(+e.code.at(-1)-1);return}
   if(e.code==='KeyF'){e.preventDefault();if(!e.repeat)atCell();return}
  }
  if(bag&&panel.open&&e.code==='Tab'&&!e.altKey&&!e.ctrlKey){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)panel.close()
  }
 },true)
 // Kaydırmalı seçim: her satır bir kaydırıcı; renklerde renk noktası
 let pendingDress=0
 const dress=()=>{if(pendingDress)return;pendingDress=requestAnimationFrame(()=>{pendingDress=0;redress()})}
 for(const key of ['style','gender','build','height','skin','cut','hair','beard','hat','glasses','coat','pants','detail']){
  const [label,...values]=names[key],row=document.createElement('div')
  row.className='optionRow slideRow '+key;row.dataset.key=key
  row.innerHTML='<span>'+label+'</span><div class="slide"><button type="button" class="step" aria-label="Önceki">‹</button><input type="range" min="0" max="'+(values.length-1)+'" step="1" aria-label="'+label+'"><button type="button" class="step" aria-label="Sonraki">›</button><output></output></div>'
  $('options').append(row)
  const input=row.querySelector('input'),out=row.querySelector('output'),[prevB,nextB]=row.querySelectorAll('.step')
  const set=i=>{
   i=(i+values.length)%values.length
   if(key==='gender'&&draft.gender!==i){draft.cut=i?4:0;draft.beard=i?0:1}
   if(key==='cut'&&[1,2,5,6].includes(draft.hat))draft.hat=0
   face=['skin','hair','beard','cut','hat','glasses'].includes(key)
   angle=key==='detail'&&i===1?.4:key==='detail'&&i===5?.2:key==='cut'?Math.PI*.62:Math.PI-.29
   draft[key]=i;move=0;$('previewMove').textContent='Yürü';dress()
  }
  input.oninput=()=>set(+input.value)
  prevB.onclick=()=>set(draft[key]-1);nextB.onclick=()=>set(draft[key]+1)
  controls.push(()=>{const v=draft[key]||0;input.value=v;out.textContent=values[v];out.style.setProperty('--dot',swatches[key]?swatches[key][v]:'transparent');out.classList.toggle('dot',!!swatches[key])})
 }
 function setMode(mode){
  const keep=mode==='bag'?[]:modes[mode]||[]
  $('options').querySelectorAll('.slideRow').forEach(r=>r.hidden=!keep.includes(r.dataset.key))
  $('profileForm').classList.toggle('nameOnly',mode==='profile')
  $('profileForm').classList.toggle('noName',mode==='mirror'||mode==='wardrobe')
  $('modeHint').textContent=mode==='profile'?'Görünümünü evdeki aynalardan, kıyafetlerini yatak odasındaki gardıroptan değiştirirsin.':''
 }
 function prepare(){
  if(renderer)return
  const gl=picture.getContext('webgl2',{alpha:true,antialias:true})
  renderer=gl?new T.WebGLRenderer({canvas:picture,context:gl,alpha:true,antialias:true}):software(picture)
  stage=new T.Scene();stage.userData.preview=true;stage.userData.sky={mode:1}
  stage.add(new T.HemisphereLight(0xfff6ec,0xb5b3cc,2.22))
  const light=new T.DirectionalLight(0xffefd1,2.1);light.position.set(2.1,4.9,3)
  const rim=new T.DirectionalLight(0xffcc87,2.5);rim.position.set(-1,2,-2);stage.add(light,rim)
  cam=new T.PerspectiveCamera(32,1,.03,15);cam.position.set(0,1.2,3.78);cam.lookAt(0,.935,0)
 }
 function redress(){
  controls.forEach(f=>f())
  if(preview)hooks.remove(preview)
  const g=new T.Group();stage.add(g)
  preview=hooks.make(draft,g,true);render(0)
 }
 function render(dt){
  const w=picture.clientWidth,h=picture.clientHeight
  if(!w||!h)return
  if(cam.aspect!==w/h||cam.userData.h!==h){
   cam.aspect=w/h;cam.userData.h=h;cam.updateProjectionMatrix();renderer.setPixelRatio(1.65);renderer.setSize(w,h)
   picture.style.removeProperty('width');picture.style.removeProperty('height')
  }
  const height=draft.style?1.69:1.61
  cam.position.set(0,face?height+.036:1.2,face?(draft.style?1.84:1.37):Math.max(draft.style?4.24:3.93,1.56/cam.aspect))
  cam.lookAt(0,face?height:draft.style?1.036:.952,0)
  const caption=face?'Tam boy':'Yüze yaklaş'
  if($('closeup').textContent!==caption)$('closeup').textContent=caption
  clock+=dt;preview.object.rotation.y=angle
  preview.animate(dt,clock,move===1?2.64:move===2?5.1:0,0,false,0,0,move===3?1:0,{hp:100,gear:0,strike:move===4?Math.floor(clock/1.22)+1:0,combo:move===4?Math.floor(clock/1.22)%3+1:1})
  renderer.render(stage,cam)
 }
 function tick(t){if(!panel.open)return;render(Math.min(.08,(t-prev)/1000));prev=t;requestAnimationFrame(tick)}
 async function open(mode='profile'){
  if(panel.open||(mode==='profile'&&hooks.busy()))return
  if(hooks.inRoom()&&mode==='profile'){hooks.room();return}
  await Promise.all([initial,readyModel])
  if(panel.open)return
  if(mode!=='profile')hooks.pause()
  prepare();setMode(mode)
  move=0;$('previewMove').textContent='Yürü';face=mode==='mirror';angle=Math.PI-.35;$('playerName').value=profile.name;draft={...profile.appearance};ui()
  $('closetTitle').textContent=mode==='mirror'?'Ayna':mode==='wardrobe'?'Gardırop':'Karakterim'
  panel.showModal();redress();prev=performance.now();requestAnimationFrame(tick)
  if(mode!=='profile')panel.addEventListener('close',()=>{if(JSON.stringify(draft)!==JSON.stringify(profile.appearance))persist({...draft});hooks.resume()},{once:true})
 }
 picture.onpointerdown=e=>{picture.setPointerCapture(e.pointerId);drag=e.clientX}
 picture.onpointermove=e=>{if(drag!==null){angle+=(e.clientX-drag)*.019;drag=e.clientX}}
 picture.onlostpointercapture=()=>drag=null
 $('spinL').onclick=()=>angle-=.6;$('spinR').onclick=()=>angle+=.6
 $('previewMove').onclick=()=>{move=(move+1)%5;$('previewMove').textContent=['Yürü','Koş','Selam','Vur','Dur'][move]}
 $('profileForm').onsubmit=async e=>{
  e.preventDefault();const name=$('playerName').value.trim().replace(/[^\p{L}\p{N} _.-]/gu,'').trim()
  if(!name){account.textContent='Bir karakter adı gir.';return}
  const next={name,appearance:{...draft}}
  $('apply').disabled=true
  try{
   await pending
   if(info?.logged){
    const first=!info.profile
    const result=await api({action:'save',...next});info.profile=result.profile;setProfile(result.profile)
    if(first)await syncRewards()
   }else{try{sessionStorage.setItem('visitor',JSON.stringify(next))}catch{}setProfile(next)}
   panel.close()
  }catch(err){account.textContent=err.message}finally{$('apply').disabled=false}
 }
 $('customize').onclick=()=>open('profile')
 for(const d of [admin,panel])d.querySelector('[data-close]').onclick=()=>d.close()
// GM paneli: oyun içi kancalar game.js'ten gelir, sunucu işlemleri api ile yapılır.
 const gm=adminPanel($,{
  ...hooks.gm,
  state:()=>({...hooks.gm.state(),...hooks.current(),clock:hooks.clock,coins:total,gear:soloGear}),
  world:setWorld,

  async coins(delta){const r=await api({action:'coins',delta});if(info)info.coins=r.coins;wallet()},
  roster:hooks.roster,async gear(g,pid='solo'){const result=await api({action:'give',pid,gear:g});if(pid==='solo')world(result)}
 })
 // dünya ayarı: verilen alanlar değişir, kalanı şimdiki hâliyle yazılır
 async function setWorld(p){const q=hooks.current(),data=await api({action:'world',sky:q.sky,weather:q.weather,auto:q.auto,oh:q.oh,o:q.o,hs:q.auto?undefined:q.hs??undefined,...p});hooks.weather(data.world);hooks.refresh()}
 function manage(){
  if(!allow||admin.open||panel.open)return
  hooks.pause();gm.open()
 }
 $('adminToggle').onclick=manage
 return {uyku(o){api({action:'uyku',o}).catch(()=>{})},world:p=>setWorld(p).catch(e=>hooks.notify(e.message)),stopClock(){setWorld({auto:false,hs:hooks.current().hour}).catch(e=>hooks.notify(e.message))},async refreshWorld(){world(await api(null,'?world=1'))},
  effect:(key,value)=>api({action:'effect',key,value}),inventory,reward,has:bit=>!!(flags&bit),mirror:()=>open('mirror'),wardrobe:()=>open('wardrobe'),manage,profile:()=>profile,solo:()=>soloGear,modal:()=>panel.open||admin.open,rename(n){profile={...profile,name:n};persist(profile.appearance)},goalList:()=>goals.map(([b,n,t,c,sec])=>({name:sec&&!(flags&b)?'Gizli görev':n,tip:sec&&!(flags&b)?'Oyunun içinde bir yerde saklı.':t,coins:c,done:!!(flags&b)})),coins:d=>gm&&api({action:'coins',delta:d}).then(r=>{if(info)info.coins=r.coins;wallet()}).catch(()=>{}),balance:()=>total}
}

