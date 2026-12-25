
import {kinds,itemIDs} from './items.js'
import {icon} from './icons.js'
import {assetURL} from './assets.js'
// Çanta: 0-4 hızlı erişim (1-5 tuşları), 5-19 çanta. Her tüketilebilir eşyanın kalan miktarı var.
const KEY='gz-bag-v1',SIZE=20
export function makeBag({notify,gearName,locked=()=>false}){
 let slots,held=0,key='',receipt='',lastBurn=Date.now()
 const serial=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1
 const defaults=()=>{const s=Array(SIZE).fill(null);s[0]={kind:'fist'};s[1]={kind:'gear'};s[2]={kind:'beer',left:1};s[3]={kind:'sandwich',left:1};s[4]={kind:'water',left:1};s[5]={kind:'apple',left:1};return s}
 try{const d=JSON.parse(localStorage.getItem(KEY));slots=d.slots.length===SIZE?d.slots:defaults();held=d.held||0;receipt=d.receipt||'';lastBurn=d.lastBurn||Date.now()}catch{slots=defaults()}
 let kept=null
 const save=()=>{if(kept)return;try{localStorage.setItem(KEY,JSON.stringify({slots,held,receipt,lastBurn}))}catch{}}
 const fistAt=()=>Math.max(0,slots.findIndex(e=>e?.kind==='fist'))
 slots=slots.map(e=>e&&kinds[e.kind]?e:null)
 if(!slots[held])held=fistAt()
 for(const e of slots)if(e?.left!=null&&!e.serial)e.serial=serial()
 const empty=()=>slots.findIndex(e=>!e)
 const info=i=>{const e=slots[i];return e?{...kinds[e.kind],...e,name:e.kind==='gear'?gearName():kinds[e.kind].name}:null}
 function add(kind,hold=false){
  if(!kinds[kind])return -1
  let i=empty()
  if(i<0){notify('Çanta dolu. Bir şeyi bitir ya da at.');return -1}
  slots[i]={kind,left:1,serial:serial()}
  if(hold)select(i,true)
  save();key='';return i
 }
 function select(i,quiet=false){
  if(locked())return false
  const e=slots[i]
  if(!e){if(!quiet)notify('Bu yuva boş.',900);return false}
  if(e.kind==='gear'&&!gearName(true)){notify('Ekipmanın yok.',900);return false}
  const prev=slots[held]
  if(prev&&held!==i&&prev.kind==='joint'&&prev.lit){prev.lit=false;notify('Ciguranziyi söndürüp cebine koydun.',1400)}
  held=i;save();key=''
  if(!quiet)notify(info(i).name+(e.left!=null&&e.left<1?' · %'+Math.round(e.left*100):''),900)
  return true
 }
 // Eldeki eşyadan bir yudum/ısırık/nefes eksilt. Bitince boş ele döner.
 function consume(){
  const e=slots[held];if(!e||e.left==null)return null
  const k=kinds[e.kind]
  e.left=Math.max(0,e.left-1/k.uses)
  let done=false
  if(e.left<=.001){slots[held]=null;held=fistAt();done=true;if(k.uses>1)notify(k.name+' bitti.',1300)}
  save();key='';return {kind:e.kind,fx:k.fx,type:k.type,done}
 }
 function burn(){
  const now=Date.now(),dt=Math.max(0,now-lastBurn)/1000
  lastBurn=now
  const e=slots[held]
  if(e?.kind!=='joint'||!e.lit)return
  e.left-=dt*.0045
  if(e.left<=0){slots[held]=null;held=fistAt();notify('Ciguranzi kendi kendine bitti.',1500);save()}
  else if(Math.floor(now/2000)!==Math.floor((now-dt*1000)/2000))save()
 }
 burn()
 function receive(parcel,now){
  if(parcel.id===receipt)return true
  const old=parcel.remove?slots.findIndex(e=>e?.serial===parcel.remove):-1
  const i=old>=0?old:empty()
  const left=parcel.left-(parcel.lit?Math.max(0,now-parcel.at)*.0000045:0)
  const kind=itemIDs[parcel.kind??23]
  if(left>0&&i<0)return false
  if(old>=0){slots[old]=null;if(held===old)held=fistAt()}
  if(left>0){
   slots[i]={kind,left,lit:!!parcel.lit,serial:serial()}
   if(!slots[held]?.lit||old>=0)held=i
  }
  receipt=parcel.id;key='';lastBurn=Date.now();save()
  notify(left>0?parcel.from+' → '+kinds[kind].name+' · %'+Math.round(left*100):'Teslim edildi · '+parcel.from,2300)
  return true
 }
 function swap(a,b){
  if(locked()||a===b||a<0||b<0||a>=SIZE||b>=SIZE)return false
  ;[slots[a],slots[b]]=[slots[b],slots[a]]
  if(held===a)held=b;else if(held===b)held=a
  save();key='';return true
 }
 function drop(i){
  if(locked())return false
  const e=slots[i]
  if(!e||e.kind==='fist'||e.kind==='gear')return false
  slots[i]=null;if(held===i)held=fistAt();save();key='';return true
 }
 function cell(i,small){
  const e=info(i),b=document.createElement('button')
  b.type='button';b.dataset.slot=i
  const tone=!e?'empty':e.type==='tool'?'gold':e.type==='smoke'?'leaf':e.type==='food'?'pink':'ice'
  b.className='cell tone-'+tone+(i===held&&e?' equipped':'')
  b.title=e?e.name+' · Sağ tık':'Boş yuva'
  if(e)b.dataset.kind=e.kind
  b.setAttribute('aria-label',(i<5?i+1+' · ':'')+(e?e.name:'Boş'))
  b.innerHTML=(i<5?'<kbd>'+(i+1)+'</kbd>':'')+(e&&e.kind!=='fist'&&e.kind!=='gear'?'<img alt="" draggable="false" src="'+assetURL('thumbs/item-'+e.kind+'.webp')+'">':icon(e?e.icon:'plus'))+(!small&&e?'<span>'+e.name+'</span>':'')+(e&&e.left!=null?'<i class="amt" style="--a:'+(e.left*100).toFixed(0)+'%"></i>':'')+(e?.lit?'<b class="lit"></b>':'')+(!small&&e?.left!=null?'<small class="remaining">%'+Math.round(e.left*100)+'</small>':'')
  return b
 }
 return {
  find:k=>slots.findIndex(e=>e?.kind===k),refill(i){if(slots[i]){slots[i].left=1;save();key=''}},add,select,consume,burn,swap,drop,info,receive,locked,
  // maç: çanta kenara konur, maç silahları verilir, çıkışta geri gelir
  stash(){if(kept)return;kept={slots,held};slots=Array(SIZE).fill(null);slots[0]={kind:'fist'};held=0;key=''},
  unstash(){if(!kept)return;const k=kept;kept=null;slots=k.slots;held=slots[k.held]?k.held:fistAt();key='';save()},
  arm(L){if(!kept)return;slots=Array(SIZE).fill(null);L.slice(0,4).forEach((k,i)=>{slots[i]={kind:k,left:1,serial:serial()}});slots[4]={kind:'fist'};held=0;key=''},
  armExtra(k){if(!kept)return;const h=slots.findIndex(e=>e?.kind===k),i=h>=0?h:3;slots[i]={kind:k,left:1,serial:serial()};held=i;key=''},
  get kept(){return !!kept},
  organize(){
   if(locked())return false
   const current=slots[held]
   const list=slots.slice(5).filter(Boolean).sort((a,b)=>kinds[a.kind].type.localeCompare(kinds[b.kind].type)||kinds[a.kind].name.localeCompare(kinds[b.kind].name,'tr')||(b.left||0)-(a.left||0))
   slots=[...slots.slice(0,5),...list,...Array(15-list.length).fill(null)]
   held=slots.indexOf(current);save();key='';return true
  },
  delivered(id){const i=slots.findIndex(e=>e?.serial===id);if(i>=0){slots[i]=null;if(i===held)held=fistAt();save();key=''}},
  snuff(){const e=slots[held];if(!locked()&&e?.lit){e.lit=false;save();key='';notify('Söndürüldü. H ile tekrar yakabilirsin.',1500)}},
  space:()=>empty()>=0,
  get held(){return held},
  heldEntry:()=>slots[held]&&kinds[slots[held].kind]?{...slots[held],type:kinds[slots[held].kind].type}:{kind:'fist',type:'tool'},
  light(){const e=slots[held];if(e?.kind==='joint'&&!e.lit){lastBurn=Date.now();e.lit=true;save();key='';return true}return false},
  has:kind=>slots.some(e=>e?.kind===kind),
  count:()=>slots.filter(Boolean).length,
  // HUD şeridi
  paint(el,force){
   const k=slots.map(e=>e?e.kind+Math.ceil(100*(e.left||0))+(e.lit?'l':''):'-').join()+held+gearName()
   if(k===key&&!force)return;key=k
   el.replaceChildren(...[0,1,2,3,4].map(i=>{const b=cell(i,true);b.onclick=()=>select(i);return b}))
  },
  // Envanter ızgarası: sürükle-bırak, tıkla seç, çift tıkla eline al
  grid(belt,pack,onPick,selected){
   let dragged=-1
   belt.replaceChildren();pack.replaceChildren()
   for(let i=0;i<SIZE;i++){
    const b=cell(i,false)
    b.draggable=!!slots[i]
    b.setAttribute('aria-pressed',String(i===selected))
    b.ondragstart=e=>{dragged=i;e.dataTransfer.setData('text/plain',String(i))}
    b.ondragover=e=>{if(dragged>=0)e.preventDefault()}
    b.ondrop=e=>{e.preventDefault();swap(dragged,i);onPick(-1,true)}
    b.onclick=e=>{if(e.detail>=2){select(i);onPick(i,true);return}onPick(i)}
    ;(i<5?belt:pack).append(b)
   }
   return slots.filter((e,i)=>i>=5&&e).length
  }
 }
}

