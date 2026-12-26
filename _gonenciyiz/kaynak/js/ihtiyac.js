// İhtiyaç uyarıları (v70): göstergenin üstünde tek satırlık minik bir etiket. Ekranı kaplayan, sallanan, uçan hiçbir şey yok
// (v67'deki kenar efektlerini Salih fazla buldu, geri gelmesin). Kural bilmez, needs'i yalnız okur.
// const I=makeIhtiyac({kok, resim:(k,iyi)=>url, kaynak:k=>[x,y]|null, hedef:k=>({ad,m,aci})|null, ses:(k,esik)=>{}})
//   k: 'hunger' 'thirst' 'pee' 'poop'   kaynak: göstergenin ortası   hedef: en yakın çare; aci bakış yönüne göre radyan, 0 ileri, artı sağ
// I.guncelle(dt,needs,{gizli})  her karede. gizli: menü, masa, mini oyun      I.goster(k,esik)  uyarıyı elle açar (deneme)
// 80 ve 90'da dört saniye görünüp kaybolur; 95'ten sonra yalnız küçük resim ve yön kalır; ihtiyaç giderilince kısa bir onay çıkar
const {min,max,PI,round}=Math
export const K=['hunger','thirst','pee','poop'],ESIK=[80,90,95]
const SURE=4,YAZI={hunger:['Acıktın','Çok acıktın','Bayılmak üzeresin','Doydun'],thirst:['Susadın','Çok susadın','Bayılmak üzeresin','Kandın'],pee:['Çişin geldi','Çok sıkıştın','Kaçırmak üzeresin','Rahatladın'],poop:['Kakan geldi','Çok sıkıştın','Kaçırmak üzeresin','Rahatladın']}
export const STIL=`
.ihP{position:absolute;left:0;bottom:0;display:flex;align-items:center;height:30px;padding:0 10px 0 3px;border-radius:15px;background:#15161ae0;color:#fff;font:700 13px/1 Outfit,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transform:translateY(5px);transition:opacity .22s,transform .22s}
.ihP.var{opacity:1;transform:none}.ihP img{width:26px;height:26px;margin-right:6px;flex:none}.ihP i{display:flex;align-items:center;gap:3px;margin-left:8px;font-style:normal;font-weight:600;color:#ffffffb8;font-variant-numeric:tabular-nums}.ihP i[hidden],.ihP b[hidden]{display:none}.ihP b{font-weight:700}
.ihP svg{width:13px;height:13px;flex:none}.ihP.acil{box-shadow:0 0 0 1.5px #ff5a63}.ihP.kisa{padding-right:9px}.ihP.kisa i{margin-left:0}.ihP.kisa.yonsuz{padding-right:3px}.ihP.kisa.yonsuz img{margin-right:0}.ihP.iyi{box-shadow:0 0 0 1.5px #d4ff1e}
@media(prefers-reduced-motion:reduce){.ihP{transition:none}}`
export function makeIhtiyac({kok,resim,kaynak=()=>null,hedef=()=>null,ses=()=>{}}){
 if(!document.getElementById('ihStil')){const s=document.createElement('style');s.id='ihStil';s.textContent=STIL;document.head.append(s)}
 const D=document.createElement('div');D.className='ihP';D.setAttribute('role','status');D.innerHTML='<img alt=""><b></b><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2L21 21L12 16L3 21Z" fill="#d4ff1e"/></svg><span></span></i>';kok.append(D)
 const [im,yz,yn]=D.children,ok=yn.firstChild,mt=yn.lastChild,S={};for(const k of K)S[k]=-1
 let kuyruk=[],sim=null,t=0,yT=0,imza=''
 const koy=(el,ad,v)=>{if(el[ad]!==v)el[ad]=v}
 function ac(k,as){kuyruk=kuyruk.filter(q=>q.k!==k);if(sim?.k===k)sim=null;kuyruk[as===2?'unshift':'push']({k,as})}
 // tek görünüm: k ihtiyacı, as eşiği (3 giderildi), kisa: yazısız
 function ciz(k,as,kisa,taze){const P=kaynak(k);if(!P)return kapat()
  const im_=k+as+kisa;if(im_!==imza){imza=im_;koy(yz,'textContent',YAZI[k][as]);koy(yz,'hidden',kisa);const u=resim(k,as===3);if(im._u!==u)im.src=im._u=u;yT=0}
  if((yT-=t)<=0||taze){yT=.12;const h=as<3?hedef(k):null;koy(yn,'hidden',!h);if(h){koy(mt,'textContent',round(h.m)+' m');ok.style.transform=`rotate(${round(h.aci*180/PI)}deg)`}
   koy(D,'className','ihP var'+(as===2?' acil':as===3?' iyi':'')+(kisa?' kisa':'')+(h?'':' yonsuz'))
   const x=round(max(8,min(innerWidth-D.offsetWidth-8,P[0]-18))),ust=P[1]>innerHeight/2;D.style.left=x+'px';D.style.bottom=ust?round(innerHeight-P[1]+28)+'px':'auto';D.style.top=ust?'auto':round(P[1]+28)+'px'}}
 const kapat=()=>{if(imza){imza='';D.className=D.className.replace(' var','')}}
 return {el:D,goster:(k,as=0)=>ac(k,as),guncelle(dt,needs,{gizli=false}={}){t=min(.1,dt)
  for(const k of K){const n=+needs[k]||0,as=n>=ESIK[2]?2:n>=ESIK[1]?1:n>=ESIK[0]?0:-1;if(as>S[k])ac(k,S[k]=as);else if(S[k]>=0&&n<ESIK[S[k]]-10){if(n<60){S[k]=-1;ac(k,3)}else S[k]=as}}
  if(gizli)return kapat()
  if(!sim&&(sim=kuyruk.shift()||null)){sim.u=0;if(sim.as<3||(+needs[sim.k]||0)<60)ses(sim.as===3?'rahat':sim.k,sim.as)}
  if(sim){ciz(sim.k,sim.as,false,!sim.u);sim.u+=t;if(sim.u>(sim.as===3?1.8:SURE))sim=null;return}
  let en=null,b=ESIK[2];for(const k of K)if((+needs[k]||0)>=b){b=+needs[k];en=k}
  en?ciz(en,2,true):kapat()},sok(){D.remove()}}}
