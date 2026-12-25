
// ═══════════════ v15 hızlı menü: iç içe geçen çark ═══════════════
// Fare hareketi dilim seçer · sol tık girer · sağ tık ya da Q geri döner · tekerlek sayfa değiştirir · 1-8 doğrudan seçer.
// Q basılı tutulup bırakılırsa işaretli dilim çalışır.
const TAU=Math.PI*2
export function makeDial({icon,bank,onClose}){
 const el=document.createElement('div');el.id='dial';el.hidden=true
 el.innerHTML='<div class="dlWrap"><svg viewBox="-300 -300 600 600" aria-hidden="true"></svg><div class="dlItems"></div><div class="dlCore"><small></small><b></b><span></span></div></div>'
 document.body.append(el)
 const svg=el.querySelector('svg'),box=el.querySelector('.dlItems'),core=el.querySelector('.dlCore'),[kick,name,sub]=[...core.children]
 let stack=[],page=0,sel=-1,dx=0,dy=0,openAt=0,anim=0
 const cur=()=>stack[stack.length-1],per=8,shown=()=>cur().items.slice(page*per,page*per+per),pages=()=>Math.ceil(cur().items.length/per)
 const arc=(a0,a1,r0,r1)=>{const p=(r,a)=>(Math.sin(a)*r).toFixed(1)+' '+(-Math.cos(a)*r).toFixed(1),l=a1-a0>Math.PI?1:0;return `M${p(r1,a0)}A${r1} ${r1} 0 ${l} 1 ${p(r1,a1)}L${p(r0,a1)}A${r0} ${r0} 0 ${l} 0 ${p(r0,a0)}Z`}
 function draw(dir=0){
  const it=shown(),n=Math.max(it.length,1),w=TAU/n,g=.022;sel=-1
  svg.innerHTML=it.map((x,i)=>`<path data-i="${i}" class="${x.off?'off':''}" d="${n===1?arc(.001,TAU-.001,112,282):arc(i*w-w/2+g,i*w+w/2-g,112,282)}"/>`).join('')+`<circle r="101"/>`
  box.innerHTML=it.map((x,i)=>{const a=i*w,R=199;return `<div data-i="${i}" class="${x.off?'off':''}" style="left:${(50+Math.sin(a)*R/6).toFixed(2)}%;top:${(50-Math.cos(a)*R/6).toFixed(2)}%">${x.img?`<img src="${x.img}" alt="">`:icon(x.icon||'sparkles')}<span>${x.label}</span>${x.items||x.sub_?'<i></i>':''}</div>`}).join('')
  if(dir){el.firstChild.animate([{transform:`scale(${dir>0?.82:1.14})`,opacity:.2},{transform:'none',opacity:1}],{duration:150,easing:'cubic-bezier(.2,.9,.3,1)'})}
  label()
 }
 function label(){const m=cur(),x=shown()[sel];kick.textContent=stack.length>1?stack.map(s=>s.title).slice(0,-1).join(' › '):'';name.textContent=x?x.label:m.title;sub.textContent=x?(x.off&&x.why||x.sub||''):pages()>1?`Sayfa ${page+1} / ${pages()}`:''}
 function mark(i){if(i===sel)return;sel=i;svg.querySelectorAll('path').forEach((p,k)=>p.classList.toggle('on',k===i));box.childNodes.forEach((p,k)=>p.classList.toggle('on',k===i));if(i>=0)bank?.play('ui_click_002',{vol:.18});label()}
 function move(x,y){dx+=x;dy+=y;const l=Math.hypot(dx,dy),R=110;if(l>R){dx*=R/l;dy*=R/l}if(l<26)return mark(-1);const n=shown().length;mark(n?Math.round((Math.atan2(dx,-dy)/TAU+1)*n)%n:-1)}
 function open(menu){stack=[menu];page=0;dx=dy=0;openAt=performance.now();el.hidden=false;draw(1);bank?.play('ui_open_001',{vol:.3})}
 function close(){if(el.hidden)return;el.hidden=true;stack=[];onClose?.()}
 function back(){if(stack.length>1){stack.pop();page=0;dx=dy=0;draw(-1);bank?.play('ui_close_001',{vol:.25})}else close()}
 function choose(i=sel){const x=shown()[i];if(!x)return false;if(x.off){bank?.play('ui_error_002',{vol:.3});return false}
  const k=typeof x.items==='function'?x.items():x.items
  if(k){stack.push({title:x.label,items:k});page=0;dx=dy=0;draw(1);bank?.play('ui_select_001',{vol:.35});return true}
  bank?.play('ui_select_001',{vol:.35});const keep=x.keep;if(!keep)close();x.act?.();if(keep&&!el.hidden){if(cur().refresh)cur().items=cur().refresh();draw()}return true}
 function turn(d){if(el.hidden||pages()<2)return;page=(page+(d>0?1:-1)+pages())%pages();draw();bank?.play('ui_click_002',{vol:.25})}
 el.addEventListener('pointermove',e=>{if(document.pointerLockElement)return;const r=el.firstChild.getBoundingClientRect();dx=(e.clientX-r.left-r.width/2)*.5;dy=(e.clientY-r.top-r.height/2)*.5;move(0,0)})
 el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(document.pointerLockElement)return;if(e.button===0){if(!choose())close()}else if(e.button===2)back()})
 el.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation()});el.addEventListener('wheel',e=>{turn(e.deltaY)},{passive:true})
 return {open,close,back,choose,move,turn,active:()=>!el.hidden,release(){if(performance.now()-openAt>260&&sel>=0)choose()},get depth(){return stack.length},el}
}
// ── animasyon adları
export const CLIP_TR={Idle_Loop:'Ayakta dur',Dance_Loop:'Dans',Idle_Talking_Loop:'Konuş',Idle_FoldArms_Loop:'Kollarını bağla',Idle_No_Loop:'Hayır',Yes:'Evet',Idle_Rail_Call:'Birini çağır',Idle_Rail_Loop:'Korkuluğa yaslan',Idle_Torch_Loop:'Meşale tut',Idle_Lantern_Loop:'Fener tut',Idle_TalkingPhone_Loop:'Telefonla konuş',Idle_Tired_Loop:'Yorgun',Idle_Shield_Loop:'Kalkanla bekle',Sitting_Idle_Loop:'Otur',Sitting_Talking_Loop:'Otururken konuş',Sitting_Enter:'Yere çök',Sitting_Exit:'Kalk',GroundSit_Idle_Loop:'Bağdaş kur',GroundSit_Enter:'Yere otur',GroundSit_Exit:'Yerden kalk',Crouch_Idle_Loop:'Çömel',Crouch_Fwd_Loop:'Çömelerek yürü',Crawl_Fwd_Loop:'Sürün',Crawl_Idle_Loop:'Yere yat',Walk_Formal_Loop:'Ağır abi yürüyüşü',Walk_Loop:'Yürü',Walk_Carry_Loop:'Taşıyarak yürü',Jog_Fwd_Loop:'Koş',Sprint_Loop:'Depar',Push_Loop:'İt',Fixing_Kneeling:'Diz çöküp tamir et',Interact:'Uzan',PickUp_Table:'Masadan al',PickUp_Kneeling:'Yerden al',Consume:'Ye',Driving_Loop:'Araba kullan',Farm_Harvest:'Topla',Farm_PlantSeed:'Tohum ek',Farm_Watering:'Sula',Farm_ScatteringSeeds:'Serp',TreeChopping_Loop:'Odun kes',Mining_Loop:'Kazma salla',Chest_Open:'Sandık aç',Fishing_Cast:'Olta at',Fishing_Idle_Loop:'Balık bekle',Fishing_Reel_Loop:'Olta sar',Fishing_Catch:'Balığı çek',Zombie_Idle_Loop:'Zombi',Zombie_Walk_Fwd_Loop:'Zombi yürüyüşü',Zombie_Scratch:'Zombi pençesi',Punch_Jab:'Direkt',Punch_Cross:'Kroşe',Melee_Hook:'Aparkat',Melee_Knee:'Diz',Roll:'Takla',Slide_Loop:'Kay',Slide_Start:'Kaymaya başla',Death01:'Yığıl',Death02:'Geriye düş',LayToIdle:'Yerden doğrul',Spell_Simple_Shoot:'Büyü fırlat',Spell_Simple_Idle_Loop:'Büyü hazırla',Spell_Double_Shoot:'Çift büyü',Spell_Double_Idle_Loop:'Çift elle büyü',Sword_Attack:'Kılıç savur',Sword_Idle:'Kılıçla bekle',Sword_Block:'Blok',Shield_Dash_RM:'Kalkan hücumu',Swim_Idle_Loop:'Havada yüz',Swim_Fwd_Loop:'Kulaç at',Hit_Chest:'Göğsüne darbe',Hit_Head:'Kafasına darbe',Hit_Knockback:'Savrul',OverhandThrow:'Fırlat',ClimbUp_1m_RM:'Tırman',LiftAir_Fall:'Boşlukta süzül',NinjaJump_Start:'Ninja zıplayışı',Backflip:'Geri takla',Counter_Idle_Loop:'Tezgâhta bekle',Counter_Enter:'Tezgâha geç',Counter_Give:'Uzat',Counter_Show:'Göster',Counter_Angry:'Tezgâhta sinirlen'}
export const clipName=n=>CLIP_TR[n]||n.replace(/_(Loop|RM)\b/g,'').replace(/_/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2')

