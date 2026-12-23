
// ═══════════════ v8 karakter statları ve yetenekler ═══════════════
// The Sims / Skyrim usulü: yaptıkça gelişir. Her yetenek 1–20 seviye, eğri ~60·L^1.5 XP.
// Her seviye küçük bir bonus verir; 5, 10, 15 ve 20'de kilit açan özel yetenek (perk) var.
// Türetilmiş özellikler: Güç, Çeviklik, Odak, Dayanıklılık, Karizma.
export const SKILLS=[
 ['sarma','Sarma','leaf','Sarmayı yapa yapa ustalaş.',[[5,'Usta parmaklar','Halka %15 daha yavaş döner.'],[10,'Affedici kâğıt','İlk ıskalama sayılmaz.'],[15,'Tek nefes','Yeşil yay iki kat geniş.'],[20,'Efsane sarıcı','Her sarma +1 ekstra.']]],
 ['kavga','Kavga','hand-metal','Yumruk, tekme ve silah savurdukça gelişir.',[[5,'Ağır el','Yere serme şansı artar.'],[10,'Kasırga','Dönüş saldırısı %30 daha geniş.'],[15,'Demir yumruk','Hasar +%25.'],[20,'Mahallenin abisi','Komşular sana kolay kolay sinirlenmez.']]],
 ['nisan','Nişancılık','crosshair','Dart, sapan, köpük tabancası, fırlatma.',[[5,'Sakin el','Nişangâh titremesi -%25.'],[10,'Keskin göz','Atış sapması yarıya iner.'],[15,'Seri atış','Köpük tabancası daha hızlı.'],[20,'Sniper','Sarhoşken bile titremez.']]],
 ['basket','Basket','circle-dot','Şut attıkça gelişir.',[[5,'Bilek','Güç bölgesi genişler.'],[10,'Swish','Yan sapma neredeyse sıfır.'],[15,'Üçlükçü','Üçlükler +100 kaos.'],[20,'MVP','Her basket iki kat kaos.']]],
 ['ascilik','Aşçılık','chef-hat','Ocakta yemek yaptıkça.',[[5,'Usta göz','Ocak halkası yavaşlar.'],[10,'Hızlı ocak','Ocak halkası daha da yavaş.'],[15,'Şef','Menemen hiç yanmaz.'],[20,'Michelin','Yemek can da verir.']]],
 ['kaykay','Kaykay','gamepad-2','Kaykayla gezdikçe ve trick yaptıkça.',[[5,'Denge','Kaykay %10 daha hızlı.'],[10,'Rüzgâr','Kaykay %10 daha hızlı.'],[15,'Akıcı','Kaykay ivmesi %50 artar.'],[20,'Tony','Kickflip iki kat puan.']]],
 ['hayvan','Hayvan dostu','paw-print','Alice’le ilgilendikçe.',[[5,'Can dostu','Alice daha geç acıkır.'],[10,'Sadık','Alice daha zor sinirlenir.'],[15,'Fısıldayan','Alice daha da geç acıkır.'],[20,'Sürü lideri','Alice komşulara havlayıp seni korur.']]],
 ['dayanik','Dayanıklılık','shield','Darbe aldıkça, takla atıp kaçtıkça.',[[5,'Kalın deri','Alınan hasar -%10.'],[10,'Çevik','Takla daha sık atılır.'],[15,'Kaya','Darbede yere düşmezsin.'],[20,'Ölümsüz','Can yavaşça kendiliğinden dolar.']]],
 ['parti','Parti','party-popper','Havai fişek, konfeti, radyo, kaos.',[[5,'Ev sahibi','Kaos kombosu daha uzun sürer.'],[10,'Konfeti yağmuru','Konfeti iki kat.'],[15,'Şov','Havai fişekler daha büyük.'],[20,'Efsane gece','Kaos puanı +%25.']]]
]
const XP={rollPerfect:['sarma',45],rollTry:['sarma',12],hitNpc:['kavga',8],heavyHit:['kavga',15],ko:['kavga',40],punchProp:['kavga',3],kick:['kavga',2],
 dart:['nisan',0],bull:['nisan',35],slipperThrow:['nisan',3],slipperAir:['nisan',25],npcSlip:['nisan',20],gunHit:['nisan',4],
 swish:['basket',35],shot:['basket',6],chefPerfect:['ascilik',45],cook:['ascilik',15],skate:['kaykay',4],kickflip:['kaykay',20],trick:['kaykay',14],grind:['kaykay',18],skateCombo:['kaykay',10],block:['dayanik',4],parry:['dayanik',14],dunk:['basket',45],
 pet:['hayvan',8],fetch:['hayvan',15],dogFed:['hayvan',25],dogSit:['hayvan',5],monsterFed:['hayvan',60],dodge:['dayanik',15],hurt:['dayanik',3],
 firework:['parti',12],confetti:['parti',6],radio:['parti',5],pyramid:['parti',30],tower:['parti',20]}
export function makeStats({notify,bank,icon,fx}){
 const S=(()=>{try{return JSON.parse(localStorage.getItem('gonenciyiz.stats')||'{}')}catch{return {}}})()
 for(const [id] of SKILLS)S[id]=S[id]||0
 const save=()=>{try{localStorage.setItem('gonenciyiz.stats',JSON.stringify(S))}catch{}}
 const need=l=>Math.round(60*Math.pow(l,1.5))
 function level(id){let x=S[id]||0,l=1;while(l<20&&x>=need(l)){x-=need(l);l++}return {l,x,n:need(l)}}
 const lv=id=>level(id).l
 const perk=(id,at)=>lv(id)>=at
 // oyun içi çarpanlar
 const mult={
  rollSpeed:()=>(1-.01*lv('sarma'))*(perk('sarma',5)?.85:1),rollWidth:()=>(1+.03*lv('sarma'))*(perk('sarma',15)?2:1),rollForgive:()=>perk('sarma',10),
  meleeDmg:()=>(1+.03*lv('kavga'))*(perk('kavga',15)?1.25:1),spinReach:()=>perk('kavga',10)?1.3:1,
  wobble:()=>(1-.025*lv('nisan'))*(perk('nisan',5)?.75:1),spread:()=>perk('nisan',10)?.5:1,drunkAim:()=>perk('nisan',20)?0:1,gunRate:()=>perk('nisan',15)?.7:1,
  basketZone:()=>(1+.04*lv('basket'))*(perk('basket',5)?1.25:1),basketSide:()=>(1-.035*lv('basket'))*(perk('basket',10)?.2:1),
  cookSpeed:()=>(1-.015*lv('ascilik'))*(perk('ascilik',5)?.85:1)*(perk('ascilik',10)?.9:1),noBurn:()=>perk('ascilik',15),
  skate:()=>(1+.012*lv('kaykay'))*(perk('kaykay',5)?1.1:1)*(perk('kaykay',10)?1.1:1),skateAccel:()=>perk('kaykay',15)?1.5:1,
  hunger:()=>(perk('hayvan',5)?.6:1)*(perk('hayvan',15)?.7:1),anger:()=>perk('hayvan',10)?.6:1,
  taken:()=>(1-.015*lv('dayanik'))*(perk('dayanik',5)?.9:1),rollCd:()=>perk('dayanik',10)?.6:1,noKnock:()=>perk('dayanik',15),regen:()=>perk('dayanik',20),
  chaos:()=>perk('parti',20)?1.25:1,combo:()=>perk('parti',5)?1.5:1,confetti:()=>perk('parti',10)?2:1,bigFw:()=>perk('parti',15)?1.6:1,mvp:()=>perk('basket',20)?2:1,three:()=>perk('basket',15)
 }
 // XP kazanımı + seviye atlama
 const feed=document.createElement('div');feed.id='xpFeed';document.body.append(feed)
 function gain(id,n){
  if(!n)return
  const before=lv(id);S[id]+=n;save()
  const sk=SKILLS.find(s=>s[0]===id),el=document.createElement('div');el.className='xpLine';el.innerHTML=`${icon(sk[2])}<b>${sk[1]}</b><span>+${Math.round(n)} XP</span>`;feed.prepend(el);setTimeout(()=>el.classList.add('out'),1600);setTimeout(()=>el.remove(),2100)
  while(feed.children.length>4)feed.lastChild.remove()
  const after=lv(id)
  if(after>before){
   bank?.play('jingles_NES04',{vol:.55,jitter:0});fx?.(after)
   const p=sk[4].find(([l])=>l===after)
   notify(`${sk[1]} seviye ${after}!`+(p?` · Yeni yetenek: ${p[1]} — ${p[2]}`:''),p?4200:2200)
  }
 }
 function onEvent(key,extra=0){const r=XP[key];if(!r)return;gain(r[0],r[1]||extra)}
 // panel
 const panel=document.createElement('div');panel.id='statPanel';panel.hidden=true;document.body.append(panel)
 function attr(){const L=id=>lv(id);return [['Güç',L('kavga')*2+L('dayanik')],['Çeviklik',L('kaykay')*2+L('dayanik')],['Odak',L('sarma')+L('nisan')*2],['Dayanıklılık',L('dayanik')*3],['Karizma',L('parti')*2+L('hayvan')]]}
 function render(){
  const total=SKILLS.reduce((a,[id])=>a+lv(id),0)
  panel.innerHTML=`<div class="stCard"><div class="bpHead"><div><small>KARAKTER</small><h2>Yetenekler</h2></div><div class="bpStats"><span><b>${total}</b>toplam seviye</span></div><button class="bpX">${icon('x')}</button></div>
  <div class="stAttr">${attr().map(([n,v])=>`<div><span>${n}</span><b>${v}</b><i><u style="width:${Math.min(100,v/60*100)}%"></u></i></div>`).join('')}</div>
  <div class="stGrid">${SKILLS.map(([id,name,ic,desc,perks])=>{const {l,x,n}=level(id);return `<div class="st"><div class="stTop"><div class="bpI">${icon(ic)}</div><div><b>${name}</b><span>${desc}</span></div><em>${l}</em></div><i class="stBar"><u style="width:${l>=20?100:x/n*100}%"></u></i><small>${l>=20?'MAKS':Math.round(x)+' / '+n+' XP'}</small><ul>${perks.map(([pl,pn,pd])=>`<li class="${l>=pl?'on':''}"><b>${pl}</b>${pn}<span>${pd}</span></li>`).join('')}</ul></div>`}).join('')}</div>
  <div class="bpFoot"><kbd>I</kbd> kapat · Yaptıkça gelişirsin: sarma, kavga, nişan, basket, yemek, kaykay, Alice, takla, parti.</div></div>`
  panel.querySelector('.bpX').onclick=()=>toggle(false)
 }
 function toggle(v=panel.hidden){panel.hidden=!v;if(v)render();return v}
 panel.onclick=e=>{if(e.target===panel)toggle(false)}
 return {gain,onEvent,lv,perk,mult,toggle,get open(){return !panel.hidden}}
}

