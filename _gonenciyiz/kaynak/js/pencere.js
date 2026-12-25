// ═══════════════ Pencereler: hepsi aynı hızla ve aynı sesle açılır, kapanır ═══════════════
// Yeni bir pencere eklerken LISTE'ye yaz, kendi açılma sesini ve animasyonunu koyma. İkinci sütun oynayan parça ('' = pencerenin kendisi).
export const ACILMA=160
const LISTE=[['#menuCard',''],['#dial',null],['#loot',''],['#badgePanel','.bpCard'],['#statPanel','.stCard'],['#settingsPanel','.sCard'],['#helpCard','.helpInner'],['#matchPanel','>'],['#bkPanel','>'],['#msPanel','>'],['#pvPanel','>'],['#rdPanel','>'],['#gbig',''],['#closet',''],['#adminPanel',''],['#party','']]
export function pencereler({bank,sakin}){
 const acik=new Map(),b=document.body,hepsi=[]
 const gorunur=e=>e.tagName==='DIALOG'?e.open:/^(pvPanel|rdPanel|gbig)$/.test(e.id)?e.classList.contains('on'):!e.hidden
 const oyna=(e,ic)=>{
  if(ic===null||sakin())return
  const h=ic===''?e:ic==='>'?e.firstElementChild:e.querySelector(ic)
  // scale ayrı özellik olduğu için pencerenin kendi transform yerleşimine dokunmaz
  h?.animate([{opacity:0,scale:'.96'},{opacity:1,scale:'1'}],{duration:ACILMA,easing:'cubic-bezier(.2,.9,.3,1)'})
 }
 let secim=0
 const cal=bank.play;bank.play=function(n,...a){if(/^ui_(select|error)/.test(n))secim=performance.now();return cal.call(this,n,...a)}
 function bak(){
  let ac=0,kapa=0
  for(const [e,ic] of hepsi){const v=gorunur(e);if(v===acik.get(e))continue;acik.set(e,v);if(v){ac++;oyna(e,ic)}else kapa++}
  const p=b.dataset.page,o=acik.get('page');acik.set('page',p)
  if(p!==o){if(p==='pause'){if(!kapa&&!hepsi.some(q=>acik.get(q[0])))ac++;oyna(document.getElementById('pausePanel'),'')}else if(o==='pause'&&p==='play')kapa++}
  // bir pencereden ötekine geçiş tek açılma sesidir; seçimle kapanan pencerede seçim sesi yeter
  if(ac)bank.play('ui_open_001',{vol:.3});else if(kapa&&performance.now()-secim>90)bank.play('ui_close_001',{vol:.3})
 }
 const goz=new MutationObserver(bak)
 // Gönen'in pencereleri sonradan doğar, eklendikçe izlenir
 const bagla=()=>{for(const q of LISTE){const e=!q.var&&document.querySelector(q[0]);if(!e)continue;q.var=1;hepsi.push([e,q[1]]);acik.set(e,gorunur(e));goz.observe(e,{attributes:true,attributeFilter:['hidden','open','class']})}
  if(LISTE.every(q=>q.var))yeni.disconnect()}
 const yeni=new MutationObserver(bagla);yeni.observe(b,{childList:true});bagla()
 acik.set('page',b.dataset.page);goz.observe(b,{attributes:true,attributeFilter:['data-page']})
}
