// Adalar: gerçek kart eli, kartla takas tezgâhı, resimli kurallar. Kendi DOM'unu kurar, kural bilmez: hamleleri bugünkü adlarıyla yollar.
// const A=makeAdalarEl({kok, resim:n=>url, hamle:m=>{}, ses:(ad,o)=>{}, yer:p=>[x,y]|null, renk:[4 renk], ses…})
//   resim adları: mal_0…4, ikon_0…4, gel_<tür> (oyunda var)   yer(p): oyuncunun ekrandaki yeri (kart ona uçar), yer('tahta'), yer('banka')
// A.guncelle(v,{me,oran})  her görünüm değişince. v = madalar.js view(), oran = oran(v,me)
// A.sure(kalan,toplam)     saniyede birkaç kez
// A.takas()                "Takas" düğmesi      A.bedel('ev',h)  yapı düğmesinin içine: kartı olan dolu, eksik olan boş
// A.mod  null | takas | bekle | cevap | karsi | at | bereket | tekel      A.kapat()   A.sok()
const {min,max,abs,floor,round,sin,hypot}=Math,MAL=['Odun','Tuğla','Yün','Buğday','Taş'],MR=['#8a5a30','#c2562e','#7fae4a','#d9a420','#7b828d'],BEDEL={yol:[1,1,0,0,0],ev:[1,1,1,1,0],konak:[0,0,0,2,3],gel:[0,0,1,1,1]}
const GEL={bekci:['Bekçi','Martıyı taşı, bir kart çal'],yolisi:['Yol işi','İki yol bedava'],bereket:['Bereket','Bankadan iki kart al'],tekel:['Tekel','Bir malın hepsini topla'],p0:['Manzara','1 puan'],p1:['Fırın','1 puan'],p2:['Kahvehane','1 puan'],p3:['Çeşme','1 puan'],p4:['Kütüphane','1 puan']}
const top=L=>L.reduce((a,b)=>a+b,0),sifir=()=>[0,0,0,0,0],gp=t=>/^p\d$/.test(t),yeter=(h,b)=>b.every((n,i)=>h[i]>=n),kac=s=>String(s).replace(/[<&"]/g,'')
export const STIL=`
.ae{position:absolute;inset:0;z-index:2;pointer-events:none;font-family:Outfit,sans-serif;color:#15161a;overflow:hidden;--cw:96px;--ch:134px}
.ae *{box-sizing:border-box}
.aeK{position:absolute;left:0;top:0;width:var(--cw);height:var(--ch);border:0;padding:0;margin:0;background:none;transform-origin:50% 100%;transition:transform .34s cubic-bezier(.22,.9,.3,1),opacity .25s;will-change:transform;pointer-events:auto;cursor:default;font-family:inherit;-webkit-tap-highlight-color:transparent;touch-action:none}
.aeK.canli{cursor:pointer}.aeK.ani{transition:none}
.aeI{position:absolute;inset:0;border-radius:10px;background:#f6efdc;border:3px solid #15161a;overflow:hidden;box-shadow:0 3px 9px #0008;transition:transform .14s,box-shadow .14s,filter .2s}
.aeI img{position:absolute;left:0;top:0;width:100%;height:calc(100% - 26px);object-fit:cover;object-position:50% 62%;pointer-events:none;-webkit-user-drag:none}
.aeI b{position:absolute;left:0;right:0;bottom:0;height:26px;display:grid;place-items:center;font:900 16px/1 Outfit,sans-serif;color:#fff;border-top:3px solid #15161a}
.aeI i{position:absolute;left:3px;top:3px;width:27px;height:27px;border-radius:50%;background:#f6efdc;border:2px solid #15161a;display:grid;place-items:center}
.aeI i img{position:static;width:21px;height:21px;object-fit:contain}
.aeK.canli:hover .aeI,.aeK.canli:focus-visible .aeI{transform:translateY(-14px);box-shadow:0 0 0 4px #d4ff1e,0 12px 20px #0009}.aeK.canli:focus-visible{outline:none}
.aeK.gel .aeI img{height:calc(100% - 50px)}.aeK.gel .aeI b{height:50px;background:#f6efdc;color:#15161a;font-size:15px;padding:3px 4px;gap:1px;align-content:center;text-align:center}.aeK.gel .aeI small{font:700 11px/1.1 Outfit,sans-serif;opacity:.8}
.aeK.oyna .aeI{box-shadow:0 0 0 4px #d4ff1e,0 4px 12px #0009}.aeK.uyku .aeI{filter:saturate(.35) brightness(.72)}
.aeK.titre .aeI{animation:aeTit .3s}@keyframes aeTit{20%,60%{transform:translateX(-7px)}40%,80%{transform:translateX(7px)}}
.aeK.yok .aeI{background:#0003;border:3px dashed #fff9;box-shadow:none}.aeK.yok .aeI img{opacity:.28;filter:grayscale(1)}.aeK.yok .aeI b{background:none!important;border:0;font-size:13px}.aeK.yok .aeI i{display:none}
.aeT{position:absolute;pointer-events:auto;background:#f6efdc;border:4px solid #15161a;border-radius:20px;box-shadow:0 14px 40px #000a;padding:12px 14px 14px;display:grid;grid-template-columns:minmax(0,1fr);gap:10px;animation:aeAc .24s cubic-bezier(.2,.9,.3,1)}
@keyframes aeAc{from{transform:translateY(40px);opacity:0}}
.aeT[hidden]{display:none}
.aeH{display:flex;align-items:center;gap:10px;font:900 21px/1.1 Outfit,sans-serif;padding-right:44px;min-height:30px}.aeH s{width:18px;height:18px;border-radius:50%;border:3px solid #15161a;flex:none}
.aeX{position:absolute;right:10px;top:9px;width:36px;height:36px;border:3px solid #15161a;border-radius:50%!important;background:#fff;font:900 17px/1 Outfit,sans-serif;cursor:pointer;display:grid;place-items:center;padding:0}
.aeS{position:absolute;left:18px;right:18px;top:-4px;height:5px;background:#15161a33}.aeS u{display:block;height:100%;background:#2c8a1e;transform-origin:0 50%}.aeS.az u{background:#e02433}
.aeB{display:grid;grid-template-columns:1fr 40px 1fr;gap:6px;align-items:center}
.aeB.tek{grid-template-columns:1fr}
.aeO{position:relative;border:3px solid #15161a;border-radius:14px;height:calc(var(--ch)*.74 + 40px);background:#235c45 radial-gradient(#ffffff14 1px,#0000 1.5px) 0 0/7px 7px;box-shadow:inset 0 4px 12px #0007}
.aeO>u{position:absolute;left:12px;top:7px;text-decoration:none;font:900 16px/1 Outfit,sans-serif;color:#fff}.aeO.v>u{color:#ffb3a6}.aeO.a>u{color:#c8f58f}
.aeO>em{position:absolute;inset:26px 14px 8px;display:grid;place-items:center;text-align:center;font:700 16px/1.25 Outfit,sans-serif;color:#fff;opacity:.75}
.aeO .yuva{position:absolute;top:29px;width:calc(var(--cw)*.74);height:calc(var(--ch)*.74);border:3px dashed #ffffff66;border-radius:9px}
.aeOk{display:grid;place-items:center}.aeOk svg{width:38px;height:38px}
.aeP{display:flex;gap:8px;align-items:center;justify-content:center}.aeP>span{font:800 15px/1.15 Outfit,sans-serif;margin-right:4px;max-width:150px}
.aeP button{position:relative;width:calc(var(--cw)*.62);height:calc(var(--ch)*.56);border:0;background:none;padding:0;cursor:pointer}
.aeP button .aeI{border-radius:8px;box-shadow:3px 3px 0 -1px #f6efdc,3px 3px 0 1px #15161a,6px 6px 0 -1px #f6efdc,6px 6px 0 1px #15161a}.aeP .aeI b{height:20px;font-size:12px;border-top-width:2px}.aeP .aeI img{height:calc(100% - 20px)}.aeP .aeI i{display:none}
.aeP button:hover:not(:disabled) .aeI,.aeP button:focus-visible .aeI{transform:translateY(-5px)}.aeP button:focus-visible{outline:3px solid #2a8cff;outline-offset:4px;border-radius:8px}.aeP button:disabled{cursor:default}.aeP button:disabled .aeI{filter:grayscale(1) opacity(.45)}
.aeP button em{position:absolute;right:-9px;top:-9px;z-index:1;background:#15161a;color:#fff;border-radius:12px;padding:4px 7px;font:900 12px/1 Outfit,sans-serif;font-style:normal}
.aeP button em.iyi{background:#d4ff1e;color:#15161a;box-shadow:0 0 0 2px #15161a}
.aeF{display:flex;gap:10px;align-items:stretch;justify-content:flex-end;flex-wrap:wrap}
.aeF button,.aeR button{border:4px solid #15161a;border-radius:15px!important;background:#fff;color:#15161a;font:900 18px/1.05 Outfit,sans-serif;padding:11px 18px;cursor:pointer;min-height:52px}
.aeF .ana,.aeR button{background:#d4ff1e}.aeF .buyuk{flex:1 1 auto}.aeF button:disabled{background:#d9d2c1;color:#15161a88;border-color:#15161a55;cursor:default}.aeF button:hover:not(:disabled),.aeR button:hover{filter:brightness(.94)}.aeF button:focus-visible,.aeR button:focus-visible,.aeX:focus-visible{outline:3px solid #2a8cff;outline-offset:2px}
.aeN{display:flex;align-items:center;gap:10px;margin-right:auto;font:800 15px/1.2 Outfit,sans-serif}
.pip{display:inline-flex;gap:4px;align-items:center}.pip img{width:22px;height:22px;object-fit:contain}.pip img.bos{filter:grayscale(1);opacity:.28}
.aeR{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
.aeR>div{display:grid;gap:8px;align-content:start;border:3px solid #15161a;border-radius:14px;background:#fff;padding:10px 12px;font:900 17px/1.1 Outfit,sans-serif}.aeR p{margin:0;display:flex;align-items:center;gap:8px}.aeR s{width:15px;height:15px;border-radius:50%;border:2px solid #15161a;flex:none}
.aeR .d{margin-left:auto;font-size:15px}.aeR .hayir{opacity:.6;background:#f3dedb}.aeR .hayir .d{color:#c1202c}.aeR .evet{background:#eaf8d3;box-shadow:0 0 0 4px #7ee04a}.aeR .karsi{box-shadow:0 0 0 4px #ffc93a}.aeR button{min-height:44px;padding:8px;font-size:17px}
.nok{display:inline-flex;gap:4px}.nok i{width:8px;height:8px;border-radius:50%;background:#15161a;animation:aeN 1s infinite}.nok i:nth-child(2){animation-delay:.15s}.nok i:nth-child(3){animation-delay:.3s}@keyframes aeN{0%,60%,100%{opacity:.2}30%{opacity:1}}
.aeM{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.aeM span{width:34px;height:42px;border:2px solid #15161a;border-radius:6px;background:#f6efdc;display:grid;place-items:center;margin-left:-14px}.aeM span:first-child,.aeM u+span{margin-left:0}.aeM img{width:28px;height:28px;object-fit:contain}.aeM u{text-decoration:none;font:900 18px/1 Outfit,sans-serif}
.aeBd{display:inline-flex;gap:3px;align-items:center;vertical-align:middle}.aeBd img{width:23px;height:23px;object-fit:contain}.aeBd img.bos{filter:grayscale(1) brightness(1.3);opacity:.32}
@media(max-width:700px),(max-height:559px){.ae{--cw:66px;--ch:94px}.aeI{border-width:2px;border-radius:8px}.aeI b{height:19px;font-size:12px;border-top-width:2px}.aeI img{height:calc(100% - 19px)}.aeI i{width:21px;height:21px}.aeI i img{width:16px;height:16px}.aeT{padding:10px;gap:8px;border-width:3px}.aeH{font-size:17px}.aeB{grid-template-columns:1fr 24px 1fr;gap:3px}.aeOk svg{width:24px;height:24px}.aeO{height:calc(var(--ch)*.74 + 36px)}.aeO>em{font-size:13px;inset:24px 6px 4px}.aeO>u{font-size:14px;left:8px}.aeP{gap:7px}.aeP>span{display:none}.aeP button{width:52px;height:64px}.aeF button{font-size:15px;padding:9px 11px;min-height:46px;border-width:3px}.aeN{flex:1 1 100%;flex-wrap:wrap;font-size:13px}.pip img{width:18px;height:18px}.aeR{grid-template-columns:1fr}.aeR>div{padding:7px 10px}.aeK.gel .aeI b{height:36px;font-size:11px}.aeK.gel .aeI img{height:calc(100% - 36px)}.aeK.gel .aeI small{font-size:8.5px}}
@media(max-height:559px) and (min-width:701px){.aeT{grid-template-columns:minmax(120px,auto) minmax(0,1fr)}.aeT:has(.aeR)>.aeF{grid-row:1;grid-column:2}.aeF button{min-height:42px;padding:6px 14px}.aeR button{min-height:38px;padding:4px 8px}.aeH{padding-right:0}.aeT>.aeB,.aeT>.aeF,.aeT>.aeR{grid-column:1/-1}.aeT>.aeP{grid-row:1;grid-column:2;padding-right:44px}.aeN{flex:0 1 auto}.aeR{grid-template-columns:repeat(3,1fr)}}
@media(prefers-reduced-motion:reduce){.aeK{transition:opacity .15s}.aeT,.nok i,.aeK.titre .aeI{animation:none}}
`
const OK='<svg viewBox="0 0 40 40" fill="none" stroke="#15161a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14h26l-8-8"/><path d="M34 27H8l8 8"/></svg>'
export function makeAdalarEl({kok,resim,hamle,ses=()=>{},yer=()=>null,renk=['#d4ff1e','#ff5a3c','#3aa0ff','#f4f0e6']}){
 if(!document.getElementById('aeStil')){const s=document.createElement('style');s.id='aeStil';s.textContent=STIL;document.head.append(s)}
 const K=document.createElement('div');K.className='ae';const Tz=document.createElement('div');Tz.className='aeT';Tz.hidden=true;K.append(Tz);kok.append(K)
 const C=[[],[],[],[],[]],A=[[],[],[],[],[]],G=new Map();let bos=[],v=null,me=-1,oran=[4,4,4,4,4],Y={mod:null,ver:sifir(),al:sifir()},tzKey='',ilk=true,sonKey='',srm=null,gonderilen=0
 const img=n=>`<img src="${resim(n)}" alt="" draggable="false">`,yuzM=i=>`<div class="aeI">${img('mal_'+i)}<i>${img('ikon_'+i)}</i><b style="background:${MR[i]}">${MAL[i]}</b></div>`
 const benim=()=>v&&!v.bitti&&v.who===me,Vv=()=>Y.mod==='cevap'?v.tk.iste.map((n,i)=>min(n,v.bm[i])):Y.mod==='bekle'?v.tk.ver:Y.mod?Y.ver:sifir(),Aa=()=>Y.mod==='cevap'?v.tk.ver:Y.mod==='bekle'?v.tk.iste:Y.mod?Y.al:sifir()
 // ═ kart öğeleri
 function yeni(ic,ad,x,y,s=.4,sin_=''){const b=document.createElement('button');b.type='button';b.className='aeK ani '+sin_;b.innerHTML=ic;b.setAttribute('aria-label',ad);b.style.transform=`translate(${x}px,${y}px) scale(${s})`;b.style.opacity=0;K.append(b);tut(b);return b}
 const git=(b,x,y,r=0,s=1,z=1,dl=0)=>{if(b.classList.contains('ani')){b.offsetWidth;b.classList.remove('ani')}b.style.transitionDelay=dl+'ms';b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s})`;b.style.opacity=1;b.style.zIndex=z}
 const ucur=(b,h,dl=0)=>{b.disabled=true;b.tabIndex=-1;b.style.pointerEvents='none';git(b,h[0]-cw/2,h[1]-ch/2,0,.35,60,dl);b.style.transitionDuration='.45s';setTimeout(()=>b.style.opacity=0,300+dl);setTimeout(()=>b.remove(),620+dl)}
 let cw=96,ch=134
 // yerleşim kutusu: açılış hareketi ölçüyü kaydırmaz
 const kutu=e=>{let x=0,y=0;const w=e.offsetWidth,h=e.offsetHeight;for(let q=e;q&&q!==K;q=q.offsetParent){x+=q.offsetLeft+q.clientLeft*(q!==e);y+=q.offsetTop+q.clientTop*(q!==e)}return {x,y,w,h}},nerede=k=>yer(k)||(k==='tahta'?[K.clientWidth*.55,K.clientHeight*.38]:k==='banka'?[K.clientWidth*.8,K.clientHeight*.3]:[K.clientWidth*.5,-40]),deste=i=>{const e=Tz.querySelector(`[data-d="${i}"]`);if(!e)return nerede('banka');const q=kutu(e);return [q.x+q.w/2,q.y+q.h/2]}
 // ═ görünüm değişti
 function guncelle(yv,o={}){const eski=v;v=yv;me=o.me;oran=o.oran||oran;const son=(v.ol||[]).at(-1),yeniOlay=v.oy+'_'+(v.zn||0)+'_'+v.turNo+'_'+(v.log?.length||0)
  // tezgâhın hâli
  const on=Y.mod;let m=null;if(me>=0&&!v.bitti){if(v.ph==='at7'&&v.az?.[me]>0)m='at';else if(v.tk){if(v.who===me)m='bekle';else if(v.tk.cev[me]===null)m=on==='karsi'?'karsi':'cevap'}else if(benim()&&v.ph==='ana'&&on==='takas')m='takas';else if(benim()&&(v.ph==='ana'||v.ph==='zar')&&(on==='bereket'||on==='tekel')&&!v.oyn)m=on}
  if(m!==on){if(!(on==='bekle'&&m==='takas')){if(on!=='takas'||m!=='bekle'){Y.ver=sifir();Y.al=sifir()}}Y.mod=m;gonderilen=0;if(m==='cevap')ses('ui_select_001')}
  if(on==='bekle'&&!v.tk&&benim()&&v.ph==='ana'&&eski&&top(eski.bm)===top(v.bm)&&eski.bm.every((n,i)=>n===v.bm[i])){Y.mod='takas';Y.ver=[...eski.tk.ver];Y.al=[...eski.tk.iste]} // geri çekince teklif elde kalır, düzeltip yeniden sorulur
  if(Y.bk&&eski&&eski.bm.some((n,i)=>n!==v.bm[i]))Y={mod:null,ver:sifir(),al:sifir()}
  for(let i=0;i<5;i++)Y.ver[i]=min(Y.ver[i],v.bm[i])
  // elin sayısı
  const kime=son?.t==='takas'&&(son.p===me||son.q===me)?(son.p===me?son.q:son.p):son?.t==='banka'||son?.t==='yapi'||son?.t==='gel'||son?.t==='at'||son?.t==='bereket'?'banka':son?.t==='tekel'?son.p:son?.t==='cal'?(son.p===me?son.q:son.p):'banka',kimden=son?.t==='zar'||son?.t==='basla'?'tahta':kime;let s=0
  for(let i=0;i<5;i++){const h=me>=0?v.bm[i]:0;while(C[i].length>h)ucur(C[i].pop(),nerede(kime),40*s++);while(C[i].length<h){let b=A[i].pop();if(!b){const n=nerede(kimden);b=yeni(yuzM(i),MAL[i],n[0]-cw/2,n[1]-ch/2);b.dl=ilk?0:70*s++}b.mal=i;b.tur='m';C[i].push(b)}}
  if(s&&!ilk)ses('kartkay',{vol:.5})
  // gelişme kartları
  const gor=new Set();(me>=0?v.gl:[]).forEach((c,j)=>{const id=c.t+'_'+c.n+'_'+v.gl.slice(0,j).filter(q=>q.t===c.t&&q.n===c.n).length;gor.add(id);let b=G.get(id);if(!b){const n=nerede('banka');b=yeni(`<div class="aeI">${img('gel_'+c.t)}<b>${GEL[c.t][0]}<small></small></b></div>`,GEL[c.t].join(': '),n[0]-cw/2,n[1]-ch/2,.4,'gel');b.tur='g';b.gt=c.t;G.set(id,b)}
   const can=!gp(c.t)&&benim()&&(v.ph==='zar'||v.ph==='ana')&&!v.tk&&!v.oyn&&c.n<v.turNo;b.oyna=can;b.classList.toggle('oyna',can&&!Y.mod);b.classList.toggle('uyku',!gp(c.t)&&benim()&&!can&&c.n>=v.turNo);const sm=b.querySelector('small'),t=!gp(c.t)&&c.n>=v.turNo?'Sonraki turda':GEL[c.t][1];if(sm.textContent!==t)sm.textContent=t})
  for(const [id,b] of G)if(!gor.has(id)){ucur(b,nerede('tahta'));G.delete(id)}
  ciz();ilk=false}
 // ═ tezgâh
 const pip=(i,n,o)=>`<span class="pip">${Array.from({length:o},(_,k)=>`<img src="${resim('ikon_'+i)}" alt="" class="${k<n?'':'bos'}">`).join('')}</span>`
 const mini=L=>L.flatMap((n,i)=>Array(n).fill(`<span>${img('ikon_'+i)}</span>`)).join('')
 const banka=()=>{const L=Y.ver,I=Y.al,g=top(L)&&top(I)&&!L.some((n,i)=>n&&I[i]);return !!g&&!L.some((n,i)=>n%oran[i])&&L.reduce((t,n,i)=>t+n/oran[i],0)===top(I)&&I.every((n,i)=>n<=v.banka[i])}
 const teklifOlur=()=>top(Y.ver)>0&&top(Y.al)>0&&!Y.ver.some((n,i)=>n&&Y.al[i])
 function tezgah(){const m=Y.mod;Tz.hidden=!m;if(!m){tzKey='';return}
  const h=v.bm,az=v.az?.[me]||0,bs=m==='bereket'?min(2,top(v.banka)):0,ad=q=>kac(v.names[q]),bas={takas:'Takas',bekle:'Teklifin masada',cevap:`${v.tk?ad(v.who):''} takas istiyor`,karsi:`${v.tk?ad(v.who):''} için karşı teklif`,at:`7 geldi: ${az} kart at`,bereket:'Bereket: bankadan iki kart seç',tekel:'Tekel: bir mal seç, hepsi sana gelsin'}[m]
  const ozel=m==='cevap'||m==='karsi'?renk[v.who]:m==='at'?'#e02433':renk[me],yuva=n=>Array.from({length:n},(_,k)=>`<div class="yuva" data-y="${k}"></div>`).join('')
  const Vk=(e,b)=>`<div class="aeO v" data-z="v"><u>${b}</u>${e||''}</div>`,Ak=(e,b)=>`<div class="aeO a" data-z="a"><u>${b}</u>${e||''}</div>`,ok=`<div class="aeOk">${OK}</div>`
  let g='',p='',f=''
  if(m==='tekel')p='<div class="aeP">'+MAL.map((t,i)=>`<button type="button" data-d="${i}" data-a="tekel" aria-label="${t}">${yuzM(i)}</button>`).join('')+'</div>'
  else{g=m==='at'?`<div class="aeB tek">${Vk(yuva(az),'Atılacak')}</div>`:m==='bereket'?`<div class="aeB tek">${Ak(yuva(bs),'Alacağın')}</div>`:`<div class="aeB">${Vk(!top(Vv())&&m!=='cevap'?'<em>Elinden kart seç</em>':'','Verirsin')}${ok}${Ak(!top(Aa())?'<em>Aşağıdan iste</em>':'','Alırsın')}</div>`
   if(m==='takas'||m==='karsi'||m==='bereket'){const dolu=m==='bereket'&&top(Y.al)>=bs;p=`<div class="aeP"><span>${m==='bereket'?'':'İstediğin'}</span>`+MAL.map((t,i)=>`<button type="button" data-d="${i}" data-a="al" aria-label="${t} iste"${Y.ver[i]||dolu||m==='bereket'&&Y.al[i]>=v.banka[i]||top(Y.al)>=9?' disabled':''}>${yuzM(i)}</button>`).join('')+'</div>'}
   if(m==='takas'){const L=Y.ver.map((n,i)=>n?[i,n]:null).filter(Boolean),b=banka();f=`<div class="aeN">${L.length?L.map(([i,n])=>pip(i,n%oran[i]||oran[i],oran[i])).join('')+`<span>${b?'Banka kabul eder':L.length===1&&L[0][1]%oran[L[0][0]]?`Banka ${oran[L[0][0]]} ister`:top(Y.al)?'Bankaya uymuyor':'Banka tamam, bir kart iste'}</span>`:'<span>Bankaya aynı maldan '+(min(...oran)<4?min(...oran)+' ya da 4':'4')+' kart</span>'}</div><button type="button" data-a="banka"${b?' class="ana"':' disabled'}>Bankayla değiş</button><button type="button" data-a="sor" class="ana"${teklifOlur()&&v.tks<6?'':' disabled'}>${v.tks>=6?'Teklif hakkı bitti':'Herkese sor'}</button>`}
   if(m==='karsi')f=`<button type="button" data-a="vaz">Vazgeç</button><button type="button" data-a="karsiYolla" class="ana"${teklifOlur()?'':' disabled'}>Karşı teklifi yolla</button>`
   if(m==='cevap'){const y=yeter(h,v.tk.iste),s=h.map((n,i)=>n-v.tk.iste[i]+v.tk.ver[i]),b=y&&['konak','ev','gel','yol'].find(b=>yeter(s,BEDEL[b])&&!yeter(h,BEDEL[b]));f=`<div class="aeN">${y?b?'<span>Bununla '+{konak:'konak',ev:'ev',gel:'gelişme kartı',yol:'yol'}[b]+(b==='gel'?' alabilirsin':' yapabilirsin')+'</span>':'':'<span>İstenen kart sende yok</span>'}</div><button type="button" data-a="hayir">Hayır</button><button type="button" data-a="degistir">Değiştir</button><button type="button" data-a="kabul" class="ana buyuk"${y?'':' disabled'}>Kabul</button>`}
   if(m==='bekle'){p='<div class="aeR">'+v.tk.cev.map((c,q)=>q===me?'':`<div class="${c===null?'':c===0?'hayir':c===1?'evet':'karsi'}"><p><s style="background:${renk[q]}"></s>${ad(q)}<span class="d">${c===null?'<span class="nok"><i></i><i></i><i></i></span>':c===0?'Hayır':c===1?'Kabul':'Karşı teklif'}</span></p>${c&&c!==1?`<div class="aeM">${mini(c.ver)}<u>için</u>${mini(c.iste)}</div>`:''}${c?`<button type="button" data-a="sec" data-p="${q}"${c!==1&&!yeter(h,c.iste)?' disabled':''}>${c===1?'Değiş':yeter(h,c.iste)?'Kabul et':'Kartın yetmiyor'}</button>`:''}</div>`).join('')+'</div>';f='<button type="button" data-a="geri">Teklifi geri çek</button>'}
   if(m==='at')f=`<div class="aeN"><span>${top(Y.ver)<az?'Elinden '+(az-top(Y.ver))+' kart daha seç':'Hazır'}</span></div><button type="button" data-a="at" class="ana"${top(Y.ver)===az?'':' disabled'}>At</button>`
   if(m==='bereket')f=`<button type="button" data-a="bereket" class="ana"${top(Y.al)===bs?'':' disabled'}>Al</button>`}
  const k=JSON.stringify([m,g,p,f,bas]);if(k===tzKey)return;const yeniMi=!tzKey||JSON.parse(tzKey)[0]!==m;tzKey=k;const od=K.contains(document.activeElement)?document.activeElement.dataset:null,oa=od&&(od.a||'')+(od.d||'')+(od.p||'')
  Tz.style.animation=yeniMi?'':'none';Tz.innerHTML=`<div class="aeS"><u></u></div><div class="aeH"><s style="background:${ozel}"></s>${bas}</div>${['takas','karsi','bereket','tekel'].includes(m)?'<button type="button" class="aeX" data-a="kapat" aria-label="Kapat">✕</button>':''}${g}${p}${f?`<div class="aeF">${f}</div>`:''}`;if(oa)for(const b of Tz.querySelectorAll('button'))if((b.dataset.a||'')+(b.dataset.d||'')+(b.dataset.p||'')===oa)b.focus({preventScroll:true});sureYaz()}
 // ═ yerleştir
 function yelpaze(L,z,s){const n=L.length,w=cw*s,a=max(0,z.w-22-w),ad=n>1?min(w*.62,a/(n-1)):0,x0=z.x+(z.w-w-ad*(n-1))/2-cw*(1-s)/2,y=z.y+29-ch*(1-s);return L.map((_,i)=>[x0+ad*i,y])}
 function ciz(){if(!v)return;const W=K.clientWidth,H=K.clientHeight,dar=W<=700||H<560,sol=W>=1000?312:8,sag=W>=1000?W-16:W-8;cw=dar?66:96;ch=dar?94:134;tezgah()
  const cok=H<560?34:H<620?18:0,Hy=H-ch-(dar?10:14)+cok;Object.assign(Tz.style,{width:min(dar?W-12:830,sag-sol)+'px',left:(dar?6:(sol+sag-min(830,sag-sol))/2)+'px',bottom:H-Hy+(dar?8:20)+'px'})
  const Vs=Vv(),As=Aa(),et=Y.mod==='takas'||Y.mod==='karsi'||Y.mod==='at',L=[],F=[]
  for(let i=0;i<5;i++)C[i].forEach((b,j)=>(j>=C[i].length-Vs[i]?F:L).push(b));const Gl=[...G.values()]
  // el: aynı mal üst üste, mallar arasında açıklık
  const adim=[];let t=0;L.forEach((b,i)=>{if(i)t+=L[i-1].mal===b.mal?cw*.36:cw*1.04;adim.push(t)});Gl.forEach((b,i)=>{t+=i||L.length?(i?cw*.62:cw*1.16):0;adim.push(t)});const top_=L.length+Gl.length,gen=t+cw,yr=sag-sol-14,k=gen>yr?(yr-cw)/t:1,x0=(sol+sag-(gen>yr?yr:gen))/2,or=(sol+sag)/2
  ;[...L,...Gl].forEach((b,i)=>{const x=x0+adim[i]*k,u=(x+cw/2-or)/max(300,yr/2);b.el_=1;git(b,x,Hy+u*u*16,u*5,1,10+i,b.dl||0);b.dl=0;const can=b.tur==='g'?b.oyna&&!Y.mod:et?!Y.al[b.mal]:benim()&&v.ph==='ana'&&!v.tk&&!Y.mod;b.canli=can;b.classList.toggle('canli',!!can);b.disabled=!can;b.classList.toggle('uyku',b.tur==='m'?!!(et&&Y.al[b.mal]):b.classList.contains('uyku'))})
  const zv=Tz.querySelector('[data-z=v]'),za=Tz.querySelector('[data-z=a]')
  // eksik kartların boş yeri
  const ek=Y.mod==='cevap'?v.tk.iste.map((n,i)=>n-Vs[i]):sifir(),bk=ek.join();if(bk!==sonKey){sonKey=bk;for(const b of bos)b.remove();bos=[];ek.forEach((n,i)=>{for(let j=0;j<n;j++){const b=yeni(yuzM(i).replace(MAL[i]+'</b>','Sende yok</b>'),MAL[i]+' sende yok',W/2,H/2,.4,'yok');b.disabled=true;bos.push(b)}})}
  if(zv){const q=kutu(zv),T_=[...F,...bos];yelpaze(T_,q,.74).forEach(([x,y],i)=>{const b=T_[i];git(b,x,y,0,.74,30+i);b.canli=et;b.classList.toggle('canli',et);b.classList.remove('uyku');if(!b.classList.contains('yok'))b.disabled=!et});yuvalar(zv,q)}
  // istenen kartlar
  let s=0;for(let i=0;i<5;i++){while(A[i].length>As[i])ucur(A[i].pop(),deste(i));while(A[i].length<As[i]){const n=Y.mod==='cevap'?nerede(v.who):deste(i),b=yeni(yuzM(i),MAL[i]+' geri koy',n[0]-cw/2,n[1]-ch/2,.5);b.mal=i;b.tur='a';b.dl=Y.mod==='cevap'?50*s++:0;A[i].push(b)}}
  if(za){const q=kutu(za),D=A.flat(),e2=['takas','karsi','bereket'].includes(Y.mod);yelpaze(D,q,.74).forEach(([x,y],i)=>{const b=D[i];git(b,x,y,0,.74,30+i,b.dl||0);b.dl=0;b.canli=e2;b.classList.toggle('canli',e2);b.disabled=!e2});yuvalar(za,q)}}
 function yuvalar(z,q){const Y_=z.querySelectorAll('.yuva');if(!Y_.length)return;yelpaze([...Y_],{...q,x:0,y:0},.74).forEach(([x],i)=>Y_[i].style.left=x+cw*.13-3+'px')}
 // ═ dokunma: karta bas geçsin, istersen sürükle
 const sars=b=>{b.classList.remove('titre');b.offsetWidth;b.classList.add('titre');ses('ui_error_001',{vol:.3})}
 function bas(b){if(!b.canli)return;if(b.tur==='g'){if(b.gt==='bereket'||b.gt==='tekel'){Y={mod:b.gt,ver:sifir(),al:sifir()};ses('ui_select_001');return ciz()}return hamle({k:'oyna',t:b.gt})}
  const i=b.mal;if(b.tur==='a'){Y.al[i]--;A[i].splice(A[i].indexOf(b),1);A[i].push(b)}else{if(!Y.mod)Y={mod:'takas',ver:sifir(),al:sifir()};const j=C[i].indexOf(b),ver=j>=C[i].length-Y.ver[i];if(ver){C[i].splice(j,1);C[i].splice(C[i].length-Y.ver[i]+1,0,b);Y.ver[i]--}else{if(Y.mod==='at'&&top(Y.ver)>=v.az[me])return sars(b);C[i].splice(j,1);C[i].splice(C[i].length-Y.ver[i],0,b);Y.ver[i]++}}
  ses('kartkay',{vol:.45});ciz()}
 function tut(b){let p=null;b.addEventListener('pointerdown',e=>{if(!b.canli||e.button)return;p={x:e.clientX,y:e.clientY,t:b.style.transform,s:0}});b.addEventListener('pointermove',e=>{if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!p.s&&hypot(dx,dy)<9)return;if(!p.s){p.s=1;b.setPointerCapture(e.pointerId);b.classList.add('ani');b.style.zIndex=90}b.style.transform=`translate(${dx}px,${dy}px) `+p.t})
  const bit=e=>{if(!p)return;const q=p;p=null;if(!q.s)return;b.sur=performance.now();b.classList.remove('ani');const dy=e.clientY-q.y,yukari=dy<-50,asagi=dy>50,ele=b.tur==='a'||C[b.mal]&&Y.mod&&C[b.mal].indexOf(b)>=C[b.mal].length-Y.ver[b.mal];if(b.tur==='g'?yukari:ele?asagi:yukari)bas(b);else ciz()};b.addEventListener('pointerup',bit);b.addEventListener('pointercancel',()=>{if(p?.s){p=null;b.classList.remove('ani');ciz()}p=null});b.addEventListener('click',()=>{if(performance.now()-(b.sur||-999)<80)return;bas(b)})}
 Tz.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.a,yolla=m=>{if(performance.now()-gonderilen<350)return;gonderilen=performance.now();hamle(m)}
  if(a==='al'){const i=+b.dataset.d;Y.al[i]++;ses('kartkay',{vol:.45});ciz()}
  else if(a==='kapat'||a==='vaz'){Y.mod=v.tk&&v.who!==me?'cevap':null;Y.ver=sifir();Y.al=sifir();ses('ui_click_002');ciz()}
  else if(a==='sor')yolla({k:'teklif',ver:[...Y.ver],iste:[...Y.al]});else if(a==='banka'){Y.bk=1;yolla({k:'banka',ver:[...Y.ver],al:[...Y.al]})}
  else if(a==='kabul')yolla({k:'cevap',v:1});else if(a==='hayir')yolla({k:'cevap',v:0})
  else if(a==='degistir'){Y={mod:'karsi',ver:v.tk.iste.map((n,i)=>min(n,v.bm[i])),al:[...v.tk.ver]};ses('ui_select_001');ciz()}
  else if(a==='karsiYolla')yolla({k:'cevap',karsi:{ver:[...Y.ver],iste:[...Y.al]}});else if(a==='sec')yolla({k:'sec',p:+b.dataset.p});else if(a==='geri')yolla({k:'geri'})
  else if(a==='at')yolla({k:'at',m:[...Y.ver]});else if(a==='bereket')yolla({k:'oyna',t:'bereket',al:[...Y.al]});else if(a==='tekel')yolla({k:'oyna',t:'tekel',m:+b.dataset.d})})
 function sureYaz(){const u=Tz.querySelector('.aeS u');if(!u||!srm)return;const k=max(0,min(1,srm[0]/srm[1]));u.style.transform=`scaleX(${k})`;u.parentNode.classList.toggle('az',srm[0]<=5)}
 const ro=new ResizeObserver(()=>ciz());ro.observe(K)
 return {el:K,guncelle,ciz,sure(k,t){srm=[k,t||20];sureYaz()},takas(){if(benim()&&v.ph==='ana'&&!v.tk){Y={mod:'takas',ver:sifir(),al:sifir()};ses('ui_select_001');ciz()}},kapat(){Y={mod:null,ver:sifir(),al:sifir()};ciz()},get mod(){return Y.mod},
  bedel:(y,h)=>{const e=[...h];return '<span class="aeBd">'+BEDEL[y].flatMap((n,i)=>Array.from({length:n},()=>{const d=e[i]-->0;return `<img src="${resim('ikon_'+i)}" alt="${MAL[i]}${d?'':' eksik'}" class="${d?'':'bos'}">`})).join('')+'</span>'},
  sok(){ro.disconnect();K.remove()}}}
