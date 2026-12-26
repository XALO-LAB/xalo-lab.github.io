import {KAPI,KOLI} from './onkatkart.js'
// Onuncu Kat kuralları (çizimsiz). Kart numarası c, tanımı K(c).
// Bela: g güç, e koli, kat, ceza, gece, kacis, almaz, fark. Eşya: yer, b artı, fiyat, buyuk, yalniz, degil, kac, kacGece.
// Oyuncu O[p]: kat, el, on:[{c,k kuşanılı,t torpil,r çırak}], mes, huy, cm çift maaş, iy iki yüzlü, cirak, kal kalıcı tebligat, sn sonraki savaş, olu.
// S.y: cevap bekleyen tek soru. S.is: sırayla işlenecek işler. S.sonra: işler bitince geçilecek evre. Üçünü akis() yürütür.
const {floor,max,min,random,ceil}=Math
export const KART=[];for(const [L,d] of [[KAPI,0],[KOLI,1]])for(const k of L)for(let i=0;i<k.adet;i++)KART.push({...k,d})
export const K=c=>KART[c]
const kar=L=>{for(let i=L.length-1;i>0;i--){const j=floor(random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L},zar6=()=>1+floor(random()*6),cik=(L,c)=>{const i=L.indexOf(c);if(i>=0)L.splice(i,1);return i>=0}
export const has=(o,t,id)=>o[t==='meslek'?'mes':'huy'].some(c=>K(c).id===id)
export const uyar=(o,k)=>(!k.yalniz||has(o,...k.yalniz))&&(!k.degil||!has(o,...k.degil))
export const guc=(o,ciplak)=>o.kat+(ciplak?0:o.on.reduce((a,q)=>a+(q.k?K(q.c).b:0),0))
const buyukler=o=>o.on.filter(q=>K(q.c).buyuk&&!q.t&&!q.r)
// kuşanabilir mi: null ya da yerinden çıkacak eşyalar
export function giyer(o,c,tor,cir){const k=K(c);if(k.tur!=='esya'||!tor&&!uyar(o,k)||cir&&(!o.cirak||o.on.some(q=>q.r)))return null;if(k.buyuk&&!tor&&!cir&&!has(o,'huy','cimri')&&buyukler(o).some(q=>q.c!==c))return null;if(tor||cir||k.yer==='yok')return []
 const G=o.on.filter(q=>q.k&&!q.t&&!q.r&&q.c!==c);if(k.yer[0]!=='e'||k.yer.length>3)return G.filter(q=>K(q.c).yer===k.yer);const E=G.filter(q=>/^el/.test(K(q.c).yer));if(k.yer==='el2')return E;const u=E.reduce((a,q)=>a+ +K(q.c).yer[2],0);return u<2?[]:[E.sort((a,b)=>K(a.c).b-K(b.c).b)[0]]}
export const elSinir=o=>has(o,'huy','cimri')?6:5
const kalVar=(o,t)=>o.kal.flatMap(c=>K(c).etki).filter(e=>e[0]===t)
// savaş gücü: [oyuncular, belalar, kazanır mı]
export function gucler(S,sv=S.sv){const T=[sv.p,...(sv.yar!=null?[sv.yar]:[])].map(p=>S.O[p]);let A=sv.a,B=sv.b;for(const o of T)A+=guc(o,o.se||kalVar(o,'sonrakiesya').length)+(o.sn||0)+kalVar(o,'sonraki').reduce((a,e)=>a+e[1],0)
 for(const b of sv.bel)B+=belaGuc(S,b,sv);return [A,B,A>B||A===B&&T.some(o=>has(o,'meslek','kapici'))]}
export function belaGuc(S,b,sv=S.sv){const k=K(b.c),T=[sv.p,...(sv.yar!=null?[sv.yar]:[])].map(p=>S.O[p]);let g=k.g;for(const e of b.ek)g+=K(e.c).g;for(const [t,id,n] of k.fark||[])if(T.some(o=>has(o,t,id)&&!(n>0&&(t==='huy'?o.iy!=null&&o.huy.length===1:o.cm!=null&&o.mes.length===1))))g+=n;return max(1,g)}
export const belaKoli=b=>max(1,K(b.c).e+b.ek.reduce((a,e)=>a+(K(e.c).koli||0),0))
export const savasKoli=sv=>sv.bel.reduce((a,b)=>a+belaKoli(b),0),savasKat=sv=>sv.bel.reduce((a,b)=>a+K(b.c).kat,0),geceVar=sv=>sv.bel.some(b=>K(b.c).gece)
export const kacBonus=(S,p,b)=>{const o=S.O[p],k=K(b.c);return (has(o,'huy','yardimsever')?1:0)+o.on.reduce((a,q)=>a+(q.k?(K(q.c).kac||0)+(k.gece?K(q.c).kacGece||0:0):0),0)+kalVar(o,'kacis').reduce((a,e)=>a+e[1],0)+(k.kacis||0)}
const kovalar=(S,p,b)=>!(K(b.c).almaz>=S.O[p].kat)
// ═ kart hareketi
const LOG=(S,t)=>{S.log.push(t);if(S.log.length>6)S.log.shift()},ad=(S,p)=>S.names[p]
// son olaylar: masa çizimi oynatır. Gizli kart yazılmaz
const ol=(S,e)=>{S.on=(S.on||0)+1;S.ol=[...(S.ol||[]),{...e,n:S.on}].slice(-8)}
const at=(S,...L)=>{for(const c of L)if(c!=null)S[K(c).d?'atO':'atK'].push(c)}
function cek(S,d){const D=d?S.koli:S.kapi,A=d?S.atO:S.atK;if(!D.length&&A.length){D.push(...kar(A.splice(0)))}return D.length?D.pop():null}
const elAl=(S,p,d,n)=>{let k=0;while(k<n){const c=cek(S,d);if(c==null)break;S.O[p].el.push(c);k++}return k}
function kaybet(S,p,q){const o=S.O[p];o.on.splice(o.on.indexOf(q),1);at(S,q.c,q.t);ol(S,{t:'kayip',p,c:q.c});LOG(S,ad(S,p)+' kaybetti: '+K(q.c).ad)}
function duzelt(S,p){const o=S.O[p];if(o.cm!=null&&!o.mes.length){at(S,o.cm);o.cm=null}if(o.iy!=null&&!o.huy.length){at(S,o.iy);o.iy=null}if(o.cm==null)while(o.mes.length>1)at(S,o.mes.shift());if(o.iy==null)while(o.huy.length>1)at(S,o.huy.shift());for(const q of o.on)if(q.k&&!q.t&&!uyar(o,K(q.c))){q.k=0;q.r=0}
 const B=buyukler(o);if(B.length>1&&!has(o,'huy','cimri')&&!S.is.some(j=>j.k==='fazlaB'&&j.p===p))S.is.push({k:'fazlaB',p})}
const katla=(S,p,n)=>{const o=S.O[p],k=o.kat;o.kat=max(1,o.kat+n);if(o.kat!==k)ol(S,{t:'kat',p,k:o.kat-k});if(o.kat!==k)LOG(S,ad(S,p)+' '+(o.kat>k?o.kat-k+' kat çıktı':k-o.kat+' kat indi')+' ('+o.kat+')');return o.kat!==k}
// ═ etkiler: hedef varsa true
function etki(S,p,e,api){const o=S.O[p],[t,v]=e;if(o.olu)return true
 const sec=(L,amac='kayip',ek={})=>{if(!L.length)return false;if(L.length===1&&amac==='kayip'){kaybet(S,p,L[0]);duzelt(S,p);return true}S.y={t:'sec',p,L:L.map(q=>q.c),amac,...ek};return true}
 if(t==='kat'){let n=v;if(v==='zar'){n=zar6();LOG(S,'Zar '+n)}katla(S,p,-n);return true}
 if(t==='kaybet'){if(v==='tasinan'||v==='hepsi'){const L=o.on.filter(q=>v==='hepsi'?q.k:!q.k);for(const q of L)kaybet(S,p,q);duzelt(S,p);return !!L.length}
  if(v==='para1000')return para(S,p,1000)
  const L=o.on.filter(q=>v==='buyuk'?K(q.c).buyuk:v==='kucuk'?!K(q.c).buyuk:v==='enIyi'?1:v==='el'?q.k&&/^el/.test(K(q.c).yer):q.k&&K(q.c).yer===v);if(v==='enIyi'){const m=max(...L.map(q=>K(q.c).b));return sec(L.filter(q=>K(q.c).b===m))}return sec(L)}
 if(t==='el'){const n=v==='hepsi'?o.el.length:min(v,o.el.length);for(let i=0;i<n;i++)at(S,o.el.splice(floor(random()*o.el.length),1)[0]);if(n)LOG(S,ad(S,p)+' elinden '+n+' kart attı');return n>0}
 if(t==='meslek'||t==='huy'){const L=o[t==='meslek'?'mes':'huy'];if(!L.length)return false;LOG(S,ad(S,p)+(t==='meslek'?' mesleğini':' huyunu')+' kaybetti');at(S,...L.splice(0));duzelt(S,p);return true}
 if(t==='meslekdegis'||t==='huydegis'){const m=t==='meslekdegis',L=o[m?'mes':'huy'],i=S.atK.findLastIndex(c=>K(c).tur===(m?'meslek':'huy')),y=i>=0?S.atK.splice(i,1)[0]:null;at(S,...L.splice(0));if(y!=null){L.push(y);LOG(S,ad(S,p)+' artık '+K(y).ad)}duzelt(S,p);return true}
 if(t==='komsuAl'){for(const d of [1,S.n-1]){const q=(p+d)%S.n;if(o.el.length&&!S.O[q].olu&&q!==p){S.O[q].el.push(o.el.splice(floor(random()*o.el.length),1)[0]);LOG(S,ad(S,q)+', '+ad(S,p)+' elinden bir kart çekti')}}return true}
 if(t==='sonraki'){o.sn=(o.sn||0)+v;return true}
 if(t==='vergi'){if(!o.on.length)return false;S.y={t:'sec',p,L:o.on.map(q=>q.c),amac:'vergi'};return true}
 if(t==='para')return para(S,p,v,1)
 if(t==='tahliye'){tahliye(S,p,api);return true}return true}
function para(S,p,n,cezali){const o=S.O[p],t=o.on.reduce((a,q)=>a+K(q.c).fiyat,0);if(t<n||!o.on.length){for(const q of [...o.on])kaybet(S,p,q);duzelt(S,p);if(cezali)katla(S,p,-1);return true}S.y={t:'sec',p,L:o.on.map(q=>q.c),amac:'para',kalan:n};return true}
function tahliye(S,p,api){const o=S.O[p],Y=[...o.el.splice(0),...o.on.splice(0).flatMap(q=>q.t!=null?[q.c,q.t]:[q.c])];if(o.cirak!=null){Y.push(o.cirak);o.cirak=null}o.kal=o.kal.filter(c=>{const s=K(c).etki[0][0]!=='kacis';if(!s)at(S,c);return s});o.olu=true;o.sn=0;ol(S,{t:'tahliye',p});LOG(S,ad(S,p)+' tahliye oldu');api.sfx('rpg_doorClose_2')
 const R=S.O.map((_,q)=>q).filter(q=>q!==p&&!S.O[q].olu).map(q=>[q,S.O[q].kat+random()*.5]).sort((a,b)=>b[1]-a[1]).map(q=>q[0]);S.yigin={p,L:Y};S.is.unshift({k:'yigin',R})}
// ═ evreler
const evre=(S,ph)=>{S.ph=ph;S.turnKey++}
// tahliye olan sonraki oyuncunun turunda katı, mesleği ve huyuyla döner; kartlarını kendi turunda çeker
function turBas(S,p,api){let q=p;S.who=q;S.turNo++;S.pz=0;S.teb=0;S.O.forEach((h,i)=>{if(h.olu){h.olu=false;h.yeni=true;LOG(S,ad(S,i)+' geri döndü')}});const o=S.O[q];if(o.yeni){o.yeni=false;elAl(S,q,0,4);elAl(S,q,1,4)}if(S.turNo>600){const m=max(...S.O.map(o=>o.kat*100+guc(o)));return bitir(S,[S.O.findIndex(o=>o.kat*100+guc(o)===m)],api)}evre(S,'bas')}
function bitir(S,W,api){S.bitti={g:W};S.y=null;S.is=[];S.sonra=null;S.ph='sonuc';S.turnKey++;LOG(S,W.map(p=>ad(S,p)).join(' ve ')+' '+S.T+'. kata çıktı');for(const p of W)api.galip(p,'onkat');api.sfx('ui_confirmation_001')}
const savas=(S,c)=>{S.sv={p:S.who,yar:null,pay:null,bel:[{c,kop:0,ek:[]}],a:0,b:0,oy:[],em:[],gk:{},atl:[],tks:0,sor:[],ph:'karar',no:0};evre(S,'savas');LOG(S,ad(S,S.who)+' savaşta: '+K(c).ad)}
function savasSon(S,sonraki){const v=S.sv;for(const b of v.bel){if(!b.kop)at(S,b.c);for(const e of b.ek)if(!e.kop)at(S,e.c)}at(S,...v.atl);for(const p of [v.p,v.yar])if(p!=null){const o=S.O[p];o.sn=0;o.kal=o.kal.filter(c=>{const s=!/^sonraki/.test(K(c).etki[0][0]);if(!s)at(S,c);return s})}S.sv=null;S.sonra=sonraki}
function belaCik(S,i){const v=S.sv,b=v.bel.splice(i,1)[0];if(!b.kop)at(S,b.c);for(const e of b.ek)if(!e.kop)at(S,e.c);return b}
function yengi(S,api){const v=S.sv,p=v.p,o=S.O[p],n=savasKoli(v),kt=savasKat(v),W=[],bs=v.bel.length;api.sfx('bell');ol(S,{t:'yen',p,q:v.yar,b:v.bel.map(b=>b.c),e:n});LOG(S,ad(S,p)+(v.yar!=null?' ve '+ad(S,v.yar):'')+' yendi');katla(S,p,min(kt,S.T-o.kat));o.kal=o.kal.filter(c=>{const s=K(c).etki[0][0]!=='kacis';if(!s)at(S,c);return s})
 if(o.kat>=S.T)W.push(p);const y=v.yar;if(y!=null&&has(S.O[y],'huy','yardimsever')){katla(S,y,min(bs,S.T-S.O[y].kat));if(S.O[y].kat>=S.T)W.push(y)}
 if(W.length){savasSon(S,null);return bitir(S,W,api)}
 if(y==null){const k=elAl(S,p,1,n);LOG(S,ad(S,p)+' '+k+' koli aldı')}else{const L=[];for(let i=0;i<n;i++){const c=cek(S,1);if(c!=null)L.push(c)}const h=min(v.pay.n,L.length);S.paylas={L,al:{[y]:h,[p]:L.length-h},sira:v.pay.once?[y,p]:[p,y]};S.is.push({k:'pay'})}
 savasSon(S,'son')}
function kacis(S,api){const v=S.sv;S.ph='kacis';S.turnKey++;LOG(S,ad(S,v.p)+' kaçıyor');const J=[];for(const p of [v.p,v.yar])if(p!=null){S.O[p].kurtul=0;for(const b of [...v.bel].sort((a,c)=>belaGuc(S,c)-belaGuc(S,a)))J.push({k:'kac',p,b})}S.is.push(...J);S.sonra='kacbit'}
// işleri ve soruları yürütür
export function akis(S,api){for(let g=0;g<500;g++){if(S.y||S.bitti)return;const j=S.is.shift()
 if(j){if(j.k==='et'){if(!etki(S,j.p,j.e,api)&&j.y)S.is.unshift(...j.y.map(e=>({k:'et',p:j.p,e})))}
  else if(j.k==='teb')S.y={t:'itiraz',p:j.p,c:j.c}
  else if(j.k==='fazlaB'){const L=buyukler(S.O[j.p]);if(L.length>1&&!has(S.O[j.p],'huy','cimri')){S.is.unshift(j);S.y={t:'sec',p:j.p,L:L.map(q=>q.c),amac:'kayip'}}}
  else if(j.k==='yigin'){const Y=S.yigin;if(!Y.L.length||!j.R.length){at(S,...Y.L);S.yigin=null}else{const p=j.R.shift();S.is.unshift(j);S.y={t:'yigin',p}}}
  else if(j.k==='pay'){const Q=S.paylas,p=Q.sira.find(p=>Q.al[p]>0);if(p==null||!Q.L.length)S.paylas=null;else{S.is.unshift(j);const o=Q.sira.find(q=>q!==p);if(!(Q.al[o]>0)){S.O[p].el.push(...Q.L.splice(0));Q.al[p]=0}else S.y={t:'pay',p}}}
  else if(j.k==='kac'){const o=S.O[j.p];if(o.olu||o.kurtul)continue;if(!kovalar(S,j.p,j.b)){LOG(S,K(j.b.c).ad+', '+ad(S,j.p)+' ile ilgilenmedi');continue}S.y={t:'kacsor',p:j.p,b:j.b}}
  if(S.y)S.turnKey++;continue}
 const s=S.sonra;if(!s)return;S.sonra=null
 if(s==='kacbit')savasSon(S,'son')
 else if(S.O[S.who].olu)turBas(S,(S.who+1)%S.n,api)
 else evre(S,s)}throw Error('akış durmadı')}
const zarla=(S,p,amac,ek)=>{S.zno=(S.zno||0)+1;S.y={t:'zar',p,no:S.zno*97+S.turNo,n:zar6(),amac,ek:0,gec:[],...ek};S.turnKey++}
function zarBit(S,api){const y=S.y;S.y=null;S.turnKey++;const o=S.O[y.p];if(y.amac==='kacis'){const t=y.n+y.ek+kacBonus(S,y.p,y.b);ol(S,{t:t>=5?'kacti':'yakalandi',p:y.p,c:y.b.c});if(t>=5)LOG(S,ad(S,y.p)+' kaçtı: '+K(y.b.c).ad+' (zar '+y.n+', toplam '+t+')');else{LOG(S,ad(S,y.p)+' yakalandı: '+K(y.b.c).ad+' (zar '+y.n+', toplam '+t+')');api.sfx('hurt');S.is.unshift(...K(y.b.c).ceza.map(e=>({k:'et',p:y.p,e})))}}
 else{const H=S.O[y.q],i=H.on.find(q=>q.c===y.c);if(y.n>=4&&i){H.on.splice(H.on.indexOf(i),1);at(S,i.t);o.on.push({c:i.c,k:0,t:null,r:0});LOG(S,ad(S,y.p)+' aldı: '+K(i.c).ad)}else if(y.n<4){LOG(S,ad(S,y.p)+' yakayı ele verdi');katla(S,y.p,-1)}}}
// ═ kurulum
export function kur(S){const N=KART.length;S.kapi=kar([...Array(N).keys()].filter(c=>!K(c).d));S.koli=kar([...Array(N).keys()].filter(c=>K(c).d));S.atK=[];S.atO=[];S.log=[];S.ol=[];S.O=Array.from({length:S.n},()=>({kat:1,el:[],on:[],mes:[],huy:[],cm:null,iy:null,cirak:null,kal:[],sn:0,olu:false,yeni:false,kurtul:0}));for(let p=0;p<S.n;p++){elAl(S,p,0,4);elAl(S,p,1,4)}S.hz=Array(S.n).fill(false);S.who=floor(random()*S.n);S.turNo=0;S.sv=null;S.y=null;S.is=[];S.sonra=null;S.yigin=S.paylas=S.tkl=S.bitti=null;S.tkn={};S.wait=0;S.oy++;S.pz=0;S.teb=0;S.kapiSon=null;evre(S,'kur')}
export const bekleyen=S=>{if(S.bitti)return -1;const y=S.y;if(y)return y.t==='zar'?S.O.map((_,p)=>p).filter(p=>!y.gec.includes(p)&&(p===y.p||!S.O[p].olu)):y.p;if(S.ph==='kur')return S.hz.map((h,p)=>h?-1:p).filter(p=>p>=0);if(S.ph==='savas'){const v=S.sv;return v.ph==='teklif'?v.tek.q:v.ph==='pencere'?S.O.map((o,p)=>p).filter(p=>p!==v.p&&p!==v.yar&&!S.O[p].olu&&!v.gec.includes(p)):v.p}return S.who}
export const sure=S=>{const y=S.y;if(y)return {itiraz:5,zar:4,kacsor:8,sec:15,yigin:12,pay:20}[y.t];return S.ph==='kur'?60:S.ph==='savas'?{karar:45,pencere:6,teklif:15}[S.sv.ph]:S.ph==='yok'?30:S.ph==='fazla'?25:45}
// ═ hamle
const kendi=(S,p)=>S.who===p&&!S.y&&!S.sv&&/^(bas|yok|son)$/.test(S.ph)
export const satisTopla=(S,p,L)=>{const f=L.map(c=>K(c).fiyat||0).sort((a,b)=>b-a);return f.reduce((a,b)=>a+b,0)+(has(S.O[p],'huy','pazarlikci')&&!S.pz?f[0]||0:0)}
export function hamle(S,p,m,api){const r=yap(S,p,m,api);if(r!==false)akis(S,api);return r}
function yap(S,p,m,api){const o=S.O[p],y=S.y,v=S.sv,c=m.c,elde=o?.el.includes(c)
 if(m.k==='tekrar'){if(!S.bitti)return false;kur(S);return true}if(S.bitti||!o)return false
 if(y){if(y.t==='zar'){if(y.gec.includes(p))return false;if(m.k==='gec'){y.gec.push(p);if(S.O.every((q,i)=>y.gec.includes(i)||q.olu&&i!==y.p))zarBit(S,api);return true}
   if(m.k==='hile'&&elde&&K(c).tur==='zar'&&!y.hile&&m.n>=1&&m.n<=6){cik(o.el,c);at(S,c);y.n=m.n|0;y.no+=31;y.hile=1;y.gec=[];S.turnKey++;LOG(S,ad(S,p)+' Hileli Zar: '+y.n);return true}
   if(p!==y.p||y.amac!=='kacis'||!elde)return false;if(m.k==='zekle'&&has(o,'meslek','avukat')&&y.ek<3){cik(o.el,c);at(S,c);y.ek++;LOG(S,ad(S,p)+' zara +1');return true}
   if(m.k==='yinele'&&has(o,'huy','pazarlikci')&&!y.yin&&!y.hile&&y.n+y.ek+kacBonus(S,p,y.b)<5){cik(o.el,c);at(S,c);y.yin=1;y.no+=31;y.n=zar6();y.gec=[];S.turnKey++;LOG(S,ad(S,p)+' zarı yineledi: '+y.n);return true}return false}
  if(y.p!==p)return false
  if(y.t==='itiraz'){const k=K(y.c);if(m.k==='oyna'&&elde&&K(c).tur==='itiraz'){cik(o.el,c);at(S,c,y.c);S.y=null;ol(S,{t:'itiraz',p,c:y.c});LOG(S,ad(S,p)+' itiraz etti: '+k.ad+' iptal');return true}if(m.k!=='gec')return false;S.y=null;if(k.kalici)o.kal.push(y.c);else{at(S,y.c);S.is.unshift(...k.etki.map(e=>({k:'et',p,e,y:k.yoksa})))}LOG(S,k.ad+': '+ad(S,p));return true}
  if(y.t==='kacsor'){if(m.k==='cirak'&&o.cirak!=null){const t=o.on.find(q=>q.r);at(S,o.cirak);o.cirak=null;if(t)kaybet(S,p,t);o.kurtul=1;S.y=null;LOG(S,ad(S,p)+' çırağı bırakıp kaçtı');return true}if(m.k!=='zar')return false;const b=y.b;api.sfx('zar');zarla(S,p,'kacis',{b});return true}
  if(y.t==='sec'){if(m.k!=='sec'||!y.L.includes(c))return false;const q=o.on.find(q=>q.c===c);S.y=null;S.turnKey++;if(q)kaybet(S,p,q);duzelt(S,p);const f=K(c).fiyat;if(y.amac==='para'&&y.kalan>f)S.y={t:'sec',p,L:o.on.map(q=>q.c),amac:'para',kalan:y.kalan-f};else if(y.amac==='vergi'&&f)S.is.unshift(...S.O.map((h,i)=>i).filter(i=>i!==p&&!S.O[i].olu).map(i=>({k:'et',p:i,e:['para',f]})));if(S.y&&!S.y.L.length)S.y=null;return true}
  if(y.t==='yigin'){if(m.k!=='sec'||!cik(S.yigin.L,c))return false;o.el.push(c);S.y=null;return true}
  if(y.t==='pay'){if(m.k!=='sec'||!cik(S.paylas.L,c))return false;o.el.push(c);S.paylas.al[p]--;S.y=null;return true}return false}
 if(o.olu)return false
 const k=elde?K(c):null,sahne=S.ph!=='kacis'&&S.ph!=='kur',kisi=q=>Number.isInteger(q)&&S.O[q]&&!S.O[q].olu
 // kuşanma
 const kurar=S.ph==='kur'&&!S.hz[p],benim=kendi(S,p)||kurar
 if(m.k==='giy'){const q=o.on.find(q=>q.c===c),tor=m.tor!=null?m.tor:null;if(v||!(q||elde&&benim)||q?.k||tor!=null&&(!o.el.includes(tor)||K(tor).tur!=='torpil'||!benim))return false;const X=giyer(o,c,tor!=null||q?.t!=null,m.cir);if(!X)return false;for(const u of X)u.k=0;if(tor!=null)cik(o.el,tor);if(q){q.k=1;q.r=m.cir?1:0;if(tor!=null)q.t=tor}else{cik(o.el,c);o.on.push({c,k:1,t:tor,r:m.cir?1:0})}LOG(S,ad(S,p)+' kuşandı: '+K(c).ad);api.sfx('kartkoy');return true}
 if(m.k==='cikar'){const q=o.on.find(q=>q.c===c);if(v||!q||!q.k)return false;if(K(c).buyuk&&(q.t||q.r)&&!has(o,'huy','cimri')&&buyukler(o).length)return false;q.k=0;q.r=0;return true}
 if(m.k==='tasi'){if(v||!benim||k?.tur!=='esya'||k.buyuk&&!has(o,'huy','cimri')&&buyukler(o).length)return false;cik(o.el,c);o.on.push({c,k:0,t:null,r:0});return true}
 if(m.k==='birak'){if(!o.mes.includes(c)&&!o.huy.includes(c))return false;cik(o.mes,c);cik(o.huy,c);at(S,c);duzelt(S,p);LOG(S,ad(S,p)+' bıraktı: '+K(c).ad);return true}
 if(m.k==='oyna'&&k&&/^(meslek|huy|ikihuy|ikimeslek|cirak)$/.test(k.tur)){const ek=/^iki/.test(k.tur);if(!(benim||S.who===p&&sahne||ek&&sahne))return false
  if(k.tur==='meslek'||k.tur==='huy'){const L=k.tur==='meslek'?o.mes:o.huy,iki=k.tur==='meslek'?o.cm!=null:o.iy!=null;if(L.some(q=>K(q).id===k.id))return false;cik(o.el,c);if(L.length>=(iki?2:1))at(S,L.shift());L.push(c);duzelt(S,p)}
  else if(k.tur==='cirak'){if(o.cirak!=null)return false;cik(o.el,c);o.cirak=c}else{const t=k.tur==='ikihuy'?'iy':'cm';if(o[t]!=null||!(t==='iy'?o.huy:o.mes).length)return false;cik(o.el,c);o[t]=c}LOG(S,ad(S,p)+' açtı: '+k.ad);api.sfx('kartkoy');return true}
 if(S.ph==='kur'){if(m.k!=='hazir'||S.hz[p])return false;S.hz[p]=true;if(S.hz.every(Boolean))turBas(S,S.who,api);return true}
 if(!sahne)return false
 // her an oynanan kartlar
 const degisti=()=>{if(v){if(v.ph!=='karar'&&v.ph!=='teklif'){v.ph='karar';S.turnKey++}v.no++;api.enaz?.(15)}}
 if(m.k==='oyna'&&k){if(k.tur==='tebligat'){if(!kisi(m.h)||v?.ph==='teklif')return false;cik(o.el,c);if(p===S.who)S.teb++;ol(S,{t:'teb',p,q:m.h,c});LOG(S,ad(S,p)+' > '+ad(S,m.h)+': '+k.ad);S.is.push({k:'teb',p:m.h,c});degisti();api.sfx('kartkoy');return true}
  if(k.tur==='katcik'){const h=kisi(m.h)?m.h:p;if(S.O[h].kat>=S.T-1)return false;cik(o.el,c);at(S,c);LOG(S,ad(S,p)+': '+k.ad);katla(S,h,1);degisti();return true}
  if(k.tur==='katcal'){if(!kisi(m.h)||m.h===p||S.O[m.h].kat<2||o.kat>=S.T-1)return false;cik(o.el,c);at(S,c);LOG(S,ad(S,p)+': '+k.ad);katla(S,m.h,-1);katla(S,p,1);degisti();return true}}
 if(v)return savasta(S,p,m,api,k,degisti)
 // takas
 if(m.k==='takas'){const q=m.h,V=(m.ver||[]),A=(m.al||[]);if(!kisi(q)||q===p||S.tkl||(S.tkn[p]||0)>=3||!V.length&&!A.length||!V.every(c=>o.on.some(i=>i.c===c))||!A.every(c=>S.O[q].on.some(i=>i.c===c)))return false;S.tkn[p]=(S.tkn[p]||0)+1;S.tkl={p,q,ver:[...new Set(V)],al:[...new Set(A)],t:20};LOG(S,ad(S,p)+', '+ad(S,q)+' ile takas istiyor');return true}
 if(m.k==='takasc'){const T=S.tkl;if(!T||T.q!==p&&T.p!==p)return false;S.tkl=null;if(!m.v||T.q!==p){LOG(S,'Takas olmadı');return true}const G=S.O[T.p];if(!T.ver.every(c=>G.on.some(i=>i.c===c))||!T.al.every(c=>o.on.some(i=>i.c===c)))return true;const gec=(A,B,L)=>{for(const c of L){const i=A.on.find(i=>i.c===c);A.on.splice(A.on.indexOf(i),1);at(S,i.t);B.on.push({c,k:0,t:null,r:0})}};gec(G,o,T.ver);gec(o,G,T.al);duzelt(S,T.p);duzelt(S,p);LOG(S,ad(S,T.p)+' ve '+ad(S,p)+' takas yaptı');return true}
 if(S.who!==p)return false
 if(m.k==='sat'){const L=[...new Set(m.L||[])];if(S.ph==='fazla'||!L.length||o.kat>=S.T-1||!L.every(c=>K(c)?.fiyat&&(o.el.includes(c)||o.on.some(q=>q.c===c))))return false;const t=satisTopla(S,p,L),n=floor(t/1000);if(n<1)return false;if(has(o,'huy','pazarlikci'))S.pz=1;for(const c of L)if(cik(o.el,c))at(S,c);else{const q=o.on.find(q=>q.c===c);o.on.splice(o.on.indexOf(q),1);at(S,q.c,q.t)}LOG(S,ad(S,p)+' '+t+' liralık eşya sattı');katla(S,p,min(n,S.T-1-o.kat));api.sfx('rpg_handleCoins');return true}
 if(m.k==='cal'&&S.ph!=='fazla'){const q=kisi(m.h)&&m.h!==p&&S.O[m.h].on.find(i=>i.c===m.e);if(!has(o,'meslek','emlakci')||!elde||!q||K(q.c).buyuk)return false;cik(o.el,c);at(S,c);LOG(S,ad(S,p)+', '+ad(S,m.h)+' eşyasına göz koydu');api.sfx('zar');zarla(S,p,'hirsiz',{q:m.h,c:m.e});return true}
 if(S.ph==='bas'&&m.k==='kapi'){let x;if(m.fal){if(!has(o,'meslek','falci')||!elde||!S.atK.length)return false;x=S.atK.pop();cik(o.el,c);at(S,c)}else x=cek(S,0);if(x==null){evre(S,'yok');return true}S.kapiSon={c:x,n:S.turNo};ol(S,{t:'kapi',p,c:x});api.sfx('rpg_doorOpen');const t=K(x).tur;if(t==='bela')savas(S,x);else if(t==='tebligat'){LOG(S,'Kapıdan tebligat: '+K(x).ad);S.is.push({k:'teb',p,c:x});S.sonra='yok'}else{LOG(S,ad(S,p)+' kapıdan aldı: '+K(x).ad);o.el.push(x);evre(S,'yok')}return true}
 if(S.ph==='yok'){if(m.k==='ara'&&k?.tur==='bela'){cik(o.el,c);savas(S,c);return true}if(m.k==='yokla'){elAl(S,p,0,1);LOG(S,ad(S,p)+' kapıyı yokladı');evre(S,'son');return true}}
 if(S.ph==='son'&&m.k==='bitir'){if(o.el.length>elSinir(o))evre(S,'fazla');else turBas(S,(p+1)%S.n,api);return true}
 if(S.ph==='fazla'&&m.k==='ver'){const L=[...new Set(m.L||[])],n=o.el.length-elSinir(o);if(L.length!==n||!L.every(c=>o.el.includes(c)))return false;const C=S.O.map((q,i)=>i).filter(i=>!S.O[i].olu||i===p),d=min(...C.map(i=>S.O[i].kat));L.forEach(c=>cik(o.el,c));if(o.kat===d){at(S,...L);LOG(S,ad(S,p)+' '+n+' fazla kart attı')}else{const R=C.filter(i=>S.O[i].kat===d).sort((a,b)=>(a-p+S.n)%S.n-(b-p+S.n)%S.n);L.forEach((c,i)=>S.O[R[i%R.length]].el.push(c));LOG(S,ad(S,p)+' '+n+' fazla kartı verdi: '+R.map(i=>ad(S,i)).join(', '))}turBas(S,(p+1)%S.n,api);return true}
 return false}
function savasta(S,p,m,api,k,degisti){const v=S.sv,o=S.O[p],c=m.c,b=v.bel[m.i|0],ici=p===v.p||p===v.yar
 if(v.ph==='teklif'){if(m.k==='teklifc'&&p===v.tek.q){const T=v.tek;v.tek=null;v.ph='karar';S.turnKey++;if(m.v===1){v.yar=p;v.pay={n:T.n,once:T.once};LOG(S,ad(S,p)+' yardıma geldi ('+T.n+' koli)')}else if(m.v===2){v.kar={q:p,n:max(0,min(savasKoli(v),m.n|0)),once:T.once};LOG(S,ad(S,p)+' '+v.kar.n+' koli istiyor')}else LOG(S,ad(S,p)+' yardım etmedi');return true}return false}
 if(v.ph==='pencere'&&m.k==='gec'){if(ici||v.gec.includes(p))return false;v.gec.push(p);if(!bekleyen(S).length)yengi(S,api);return true}
 if(m.k==='oyna'&&k){const g0=gucler(S),son=t=>{if(S.sv){const g=gucler(S);ol(S,{t:'oy',p,c,a:g[0]-g0[0],b:g[1]-g0[1],kz:g[2]?1:0})}LOG(S,ad(S,p)+': '+t);degisti();api.sfx('kartkoy');return true},ele=()=>cik(o.el,c)
  if(k.tur==='tek'){ele();v.atl.push(c);v.oy.push({c,s:m.h?1:0});if(m.h)v.b+=k.g;else v.a+=k.g;return son(k.ad+(m.h?', belaya +':', oyunculara +')+k.g)}
  if(k.tur==='ek'){if(!b)return false;ele();b.ek.push({c,kop:0});return son(k.ad+' '+K(b.c).ad)}
  if(k.tur==='ikiz'){if(!b||v.bel.length>5)return false;ele();v.atl.push(c);v.bel.push({c:b.c,kop:1,ek:b.ek.map(e=>({c:e.c,kop:1}))});return son(k.ad+', '+K(b.c).ad)}
  if(k.tur==='davetsiz'){const e=m.c2;if(!o.el.includes(e)||K(e).tur!=='bela'||v.bel.length>5)return false;ele();cik(o.el,e);v.atl.push(c);v.bel.push({c:e,kop:0,ek:[]});return son('Davetsiz Misafir, '+K(e).ad)}
  if(k.tur==='bela'){if(!k.gece||!geceVar(v)||v.bel.length>5)return false;ele();v.bel.push({c,kop:0,ek:[]});return son('Gece belası, '+k.ad)}
  if(k.tur==='yanlis'){const e=m.c2;if(!b||!o.el.includes(e)||K(e).tur!=='bela')return false;ele();cik(o.el,e);v.atl.push(c);belaCik(S,m.i|0);v.bel.splice(m.i|0,0,{c:e,kop:0,ek:[]});return son('Yanlış Daire, '+K(e).ad)}
  if(k.tur==='gonder'){if(!b||!ici)return false;ele();v.atl.push(c);gonder(S,m.i|0);return S.sv?son('Baklava Kutusu'):true}
  if(k.tur==='otokac'){ele();v.atl.push(c);LOG(S,ad(S,p)+': '+k.ad+', herkes kaçtı');savasSon(S,'son');S.turnKey++;return true}return false}
 if(m.k==='guc'&&k&&ici){const f=m.t==='falci',g=v.gk[p+m.t]||0;if(!/^(falci|kapici)$/.test(m.t)||!has(o,'meslek',m.t)||g>=3||f&&!geceVar(v))return false;v.gk[p+m.t]=g+1;cik(o.el,c);at(S,c);v.a+=f?3:1;ol(S,{t:'oy',p,c,a:f?3:1,b:0,kz:gucler(S)[2]?1:0});LOG(S,ad(S,p)+' kart attı, +'+(f?3:1));degisti();return true}
 if(m.k==='emlak'&&k&&!ici&&has(o,'meslek','emlakci')&&(m.h===v.p||m.h===v.yar&&m.h!=null)&&!v.em.includes(p+'-'+m.h)){v.em.push(p+'-'+m.h);cik(o.el,c);at(S,c);v.a-=2;ol(S,{t:'oy',p,c,a:-2,b:0,kz:gucler(S)[2]?1:0});LOG(S,ad(S,p)+', '+ad(S,m.h)+' için –2');degisti();return true}
 if(p!==v.p||v.ph!=='karar')return false
 if(m.k==='yen'){if(!gucler(S)[2])return false;v.ph='pencere';v.gec=[];v.kar=null;S.turnKey++;if(!bekleyen(S).length)yengi(S,api);return true}
 if(m.k==='kac'){kacis(S,api);return true}
 if(m.k==='avukat'&&b&&has(o,'meslek','avukat')&&o.el.length>=3){at(S,...o.el.splice(0));LOG(S,ad(S,p)+' elini attı, bela kavgasız gitti');gonder(S,m.i|0);if(S.sv)degisti();return true}
 if(m.k==='yardim'){const q=m.h;if(v.yar!=null||v.tks>=5||!S.O[q]||S.O[q].olu||q===p)return false;v.tks++;v.sor.push(q);v.kar=null;v.tek={q,n:max(0,min(savasKoli(v),m.n|0)),once:m.once?1:0};v.ph='teklif';S.turnKey++;LOG(S,ad(S,p)+', '+ad(S,q)+' yardım etsin istiyor: '+v.tek.n+' koli');return true}
 if(m.k==='karsi'&&v.kar&&v.yar==null){const T=v.kar;v.kar=null;if(m.v&&!S.O[T.q].olu){v.yar=T.q;v.pay={n:T.n,once:T.once};LOG(S,ad(S,T.q)+' yardıma geldi ('+T.n+' koli)')}return true}return false}
function gonder(S,i){const v=S.sv,n=belaKoli(v.bel[i]),b=belaCik(S,i),k=elAl(S,v.p,1,n);LOG(S,K(b.c).ad+' gitti, '+ad(S,v.p)+' '+k+' koli aldı');if(!v.bel.length){savasSon(S,'son');S.turnKey++}}
// takas süresi ve botların takas cevabı
export function tik(S,dt,api){const T=S.tkl;if(!T)return false;if(S.sv){S.tkl=null;return true}const o=T.t;T.t-=dt;if(T.t<=0){S.tkl=null;return true}if(S.bots[T.q]&&T.t<18.2&&!S.y){const f=L=>L.reduce((a,c)=>a+K(c).fiyat+(K(c).b||0)*60,0);hamle(S,T.q,{k:'takasc',v:f(T.ver)>f(T.al)*1.2?1:0},api);S.tkl=null;return true}return floor(o)!==floor(T.t)&&floor(T.t)%5===0}
// ═ bot: yalnız view alanları (O[p].el başkaları için boş)
const deg=c=>{const k=K(c);return k.tur==='esya'?k.b*3+k.fiyat/200:({katcik:14,katcal:12,otokac:9,gonder:8,itiraz:5,zar:6,cirak:6,torpil:6,ikiz:5,ek:4,davetsiz:4,yanlis:4,tebligat:4,meslek:5,huy:5,ikihuy:4,ikimeslek:4}[k.tur]||(k.tur==='tek'?k.g*2:k.tur==='bela'?6-k.g/4:3))}
const enAz=L=>L.reduce((a,c)=>deg(c)<deg(a)?c:a),enCok=L=>L.reduce((a,c)=>deg(c)>deg(a)?c:a)
function giyin(v,p){const o=v.O[p],E=o.el;for(const c of E){const k=K(c);if(k.tur==='meslek'&&(!o.mes.length||o.cm!=null&&o.mes.length<2&&!has(o,'meslek',k.id))||k.tur==='huy'&&(!o.huy.length||o.iy!=null&&o.huy.length<2&&!has(o,'huy',k.id)))return {k:'oyna',c};if(k.tur==='cirak'&&o.cirak==null)return {k:'oyna',c};if(v.ph!=='kur'&&(k.tur==='ikihuy'&&o.iy==null&&o.huy.length&&E.some(q=>K(q).tur==='huy')||k.tur==='ikimeslek'&&o.cm==null&&o.mes.length&&E.some(q=>K(q).tur==='meslek')))return {k:'oyna',c}}
 let b=null,bk=0;const tor=E.find(c=>K(c).tur==='torpil');for(const c of [...E,...o.on.filter(q=>!q.k).map(q=>q.c)]){const k=K(c);if(k.tur!=='esya')continue;const X=giyer(o,c);const g=X?k.b+(k.kac||0)*.4+(k.kacGece||0)*.1-X.reduce((a,q)=>a+K(q.c).b+(K(q.c).kac||0)*.4+(K(q.c).kacGece||0)*.1,0):0;if(g>bk){bk=g;b={k:'giy',c}}if(k.b>=2){if(giyer(o,c,0,1)&&k.b>bk){bk=k.b;b={k:'giy',c,cir:1}}if(tor!=null&&k.b>=3&&k.b>bk){bk=k.b;b={k:'giy',c,tor}}}}return b}
function satar(v,p){const o=v.O[p];if(o.kat>=v.T-1)return null;const L=[...o.el.filter(c=>K(c).tur==='esya'),...o.on.filter(q=>!q.k).map(q=>q.c)].sort((a,b)=>K(b).fiyat-K(a).fiyat),X=[];for(const c of L){X.push(c);if(satisTopla(v,p,X)>=1000)return {k:'sat',L:X}}return null}
export function bot(v,p){const o=v.O[p],E=o.el,y=v.y,tur=t=>E.filter(c=>K(c).tur===t),agir=b=>K(b.c).ceza.some(e=>e[0]==='tahliye'||e[0]==='kaybet'&&/hepsi|para/.test(e[1])||e[0]==='kat'&&(e[1]==='zar'||e[1]>1))
 if(y){if(y.t==='zar'){if(p===y.p&&y.amac==='kacis'){const ek=5-(y.n+y.ek+kacBonus(v,p,y.b));if(ek>0){const z=tur('zar');if(z.length&&!y.hile&&agir(y.b))return {k:'hile',c:z[0],n:6};if(has(o,'meslek','avukat')&&ek<=3-y.ek&&E.length>=ek&&agir(y.b))return {k:'zekle',c:enAz(E)};if(has(o,'huy','pazarlikci')&&!y.yin&&!y.hile&&E.length)return {k:'yinele',c:enAz(E)}}}return {k:'gec'}}
  if(y.t==='itiraz'){const i=tur('itiraz');return i.length&&!/^(t_kayip|t_topal|t_huysuz)$/.test(K(y.c).id)?{k:'oyna',c:i[0]}:{k:'gec'}}if(y.t==='kacsor')return o.cirak!=null&&agir(y.b)?{k:'cirak'}:{k:'zar'}
  if(y.t==='sec')return {k:'sec',c:enAz(y.L)};if(y.t==='yigin')return {k:'sec',c:enCok(v.yigin.L)};return {k:'sec',c:enCok(v.paylas.L)}}
 if(v.ph==='kur')return giyin(v,p)||{k:'hazir'}
 if(v.sv){const s=v.sv,[A,B,kaz]=gucler(v),yok=has(o,'meslek','kapici')?0:1
  if(s.ph==='teklif'){const g=v.O[s.p].kat+savasKat(s)>=v.T,yeni=gucler(v,{...s,yar:p});return !g&&yeni[2]&&s.tek.n>=1?{k:'teklifc',v:1}:{k:'teklifc',v:0}}
  if(s.ph==='pencere'){const f=v.O[s.p],teh=f.kat+savasKat(s)>=v.T;if(!teh&&!(f.kat>=v.T-3&&random()<.5)&&random()>.15)return {k:'gec'};const kp=[s.p,s.yar].some(q=>q!=null&&has(v.O[q],'meslek','kapici')),F=A-B+(kp?1:0),L=[];for(const c of E){const k=K(c);if(k.tur==='tek')L.push([k.g,{k:'oyna',c,h:1}]);if(k.tur==='ek'&&k.g>0)L.push([k.g,{k:'oyna',c,i:0}]);if(k.tur==='bela'&&k.gece&&geceVar(s))L.push([k.g,{k:'oyna',c}]);if(k.tur==='ikiz')L.push([max(...s.bel.map(b=>belaGuc(v,b))),{k:'oyna',c,i:s.bel.reduce((a,b,i)=>belaGuc(v,b)>belaGuc(v,s.bel[a])?i:a,0)}]);if(k.tur==='davetsiz')for(const e of tur('bela'))L.push([K(e).g,{k:'oyna',c,c2:e}])}if(has(o,'meslek','emlakci')&&E.length&&!s.em.includes(p+'-'+s.p))L.push([2,{k:'emlak',c:enAz(E),h:s.p}]);if(teh)for(const c of tur('katcal'))if(f.kat>1&&o.kat<v.T-1&&s.p!==p)L.push([f.kat+savasKat(s)-1<v.T?99:1,{k:'oyna',c,h:s.p}])
   const U=L.filter(q=>q[0]>=F).sort((a,b)=>a[0]-b[0]);if(U.length)return U[0][1];if(teh&&L.reduce((a,q)=>a+q[0],0)>=F&&L.length)return L.sort((a,b)=>b[0]-a[0])[0][1];return {k:'gec'}}
  if(kaz)return {k:'yen'};const son=o.kat+savasKat(s)>=v.T,ek=B-A+(yok||0);if(s.kar)return {k:'karsi',v:!son||s.kar.n<=savasKoli(s)?1:0}
  const T=tur('tek').sort((a,b)=>K(a).g-K(b).g),t1=T.find(c=>K(c).g>=ek);if(t1!=null&&(ek<=5||son))return {k:'oyna',c:t1,h:0};if((ek<=6||son)&&T.reduce((a,c)=>a+K(c).g,0)>=ek)return {k:'oyna',c:T[T.length-1],h:0}
  if(has(o,'meslek','falci')&&geceVar(s)&&E.length&&ek<=3*(3-(s.gk[p+'falci']||0))&&ek<=3*E.length)return {k:'guc',t:'falci',c:enAz(E)};if(has(o,'meslek','kapici')&&ek<=3-(s.gk[p+'kapici']||0)&&ek<=E.length)return {k:'guc',t:'kapici',c:enAz(E)}
  if(s.yar==null&&s.tks<2){const n=savasKoli(s),C=v.O.map((_,q)=>q).filter(q=>q!==p&&!v.O[q].olu&&!s.sor.includes(q)&&gucler(v,{...s,yar:q})[2]).sort((a,b)=>v.O[a].kat-v.O[b].kat);if(C.length)return {k:'yardim',h:C[0],n:ceil(n/2),once:0}}
  const kv=s.bel.filter(b=>!(K(b.c).almaz>=o.kat)),g=tur('gonder');if(kv.some(agir)){const i=s.bel.reduce((a,b,i)=>belaGuc(v,b)>belaGuc(v,s.bel[a])?i:a,0);if(g.length)return {k:'oyna',c:g[0],i};if(tur('otokac').length)return {k:'oyna',c:tur('otokac')[0]};if(has(o,'meslek','avukat')&&E.length>=3&&s.bel.length===1)return {k:'avukat',i}}
  return {k:'kac'}}
 if(v.ph==='fazla'){const L=[...E].sort((a,b)=>deg(a)-deg(b));return {k:'ver',L:L.slice(0,E.length-elSinir(o))}}
 const g=giyin(v,p);if(g)return g;const kc=tur('katcik');if(kc.length&&o.kat<v.T-1)return {k:'oyna',c:kc[0],h:p};const cl=tur('katcal');if(cl.length&&o.kat<v.T-1){const h=v.O.map((_,q)=>q).filter(q=>q!==p&&!v.O[q].olu&&v.O[q].kat>1).sort((a,b)=>v.O[b].kat-v.O[a].kat)[0];if(h!=null)return {k:'oyna',c:cl[0],h}}
 const st=satar(v,p);if(st)return st
 if(v.ph==='bas'){if(o.kat===1&&has(o,'meslek','emlakci')&&E.length>3){for(let q=0;q<v.n;q++){const i=q!==p&&!v.O[q].olu&&v.O[q].on.find(i=>!K(i.c).buyuk&&K(i.c).b>=3);if(i)return {k:'cal',c:enAz(E),h:q,e:i.c}}}return {k:'kapi'}}
 if(v.ph==='yok'){const B=tur('bela').filter(c=>gucler(v,{p,yar:null,bel:[{c,ek:[]}],a:0,b:0})[0]-K(c).g>=2).sort((a,b)=>K(b).g-K(a).g);return B.length?{k:'ara',c:B[0]}:{k:'yokla'}}
 const tb=tur('tebligat');if(tb.length&&!v.teb){const h=v.O.map((_,q)=>q).filter(q=>q!==p&&!v.O[q].olu&&v.O[q].kat>=o.kat).sort((a,b)=>v.O[b].kat-v.O[a].kat)[0];if(h!=null)return {k:'oyna',c:tb[0],h}}
 return {k:'bitir'}}
export function oto(v,p){const y=v.y,E=v.O[p].el;if(y)return y.t==='kacsor'?{k:'zar'}:y.t==='zar'||y.t==='itiraz'?{k:'gec'}:bot(v,p);if(v.ph==='kur')return giyin(v,p)||{k:'hazir'};if(v.sv)return v.sv.ph==='teklif'?{k:'teklifc',v:0}:v.sv.ph==='pencere'?{k:'gec'}:gucler(v)[2]?{k:'yen'}:{k:'kac'};if(v.ph==='fazla')return bot(v,p);return {k:{bas:'kapi',yok:'yokla',son:'bitir'}[v.ph]}}
export function gorus(S,p){const y=S.y;return {n:S.n,T:S.T,names:S.names,ph:S.ph,who:S.bitti?-1:S.who,O:S.O.map((o,q)=>({...o,say:o.el.length,el:q===p?o.el:[],g:guc(o)})),sv:S.sv&&{...S.sv},y:y&&(y.t==='itiraz'||y.t==='zar'||y.t==='kacsor'||y.p===p?y:{t:y.t,p:y.p}),yigin:S.yigin&&{p:S.yigin.p,L:S.yigin.p===p||y?.t==='yigin'&&y.p!==p?[]:S.yigin.L},paylas:S.paylas,tkl:S.tkl,dk:[S.kapi.length,S.koli.length],au:[S.atK[S.atK.length-1]??null,S.atO[S.atO.length-1]??null],hz:S.hz,turNo:S.turNo,pz:S.pz,teb:S.teb,kapiSon:S.kapiSon,ol:S.ol,bitti:S.bitti,oy:S.oy,log:S.log}}
export function kontrol(S){const L=[...S.kapi,...S.koli,...S.atK,...S.atO];for(const o of S.O){L.push(...o.el,...o.mes,...o.huy,...o.kal,...o.on.flatMap(q=>q.t!=null?[q.c,q.t]:[q.c]));for(const t of ['cm','iy','cirak'])if(o[t]!=null)L.push(o[t]);if(o.kat<1||o.kat>S.T)throw Error('kat '+o.kat)}if(S.sv){L.push(...S.sv.atl);for(const b of S.sv.bel){if(!b.kop)L.push(b.c);for(const e of b.ek)if(!e.kop)L.push(e.c)}}if(S.yigin)L.push(...S.yigin.L);if(S.paylas)L.push(...S.paylas.L);if(S.y?.t==='itiraz')L.push(S.y.c);for(const j of S.is)if(j.k==='teb')L.push(j.c)
 if(L.length!==KART.length||new Set(L).size!==KART.length)throw Error('kart sayısı '+L.length+'/'+new Set(L).size+' '+S.ph)}
