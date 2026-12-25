// Adalar kuralları (çizimsiz). Tahta: 19 altıgen, 54 köşe, 72 kenar. Mal sırası: 0 odun, 1 tuğla, 2 yün, 3 buğday, 4 taş.
const {floor,max,min,random,hypot,atan2,PI:pi,round,sqrt}=Math
export const MAL=['odun','tuğla','yün','buğday','taş'],TUR=['orman','kil','otlak','tarla','tas','corak'],BOY=.07
export const BEDEL={yol:[1,1,0,0,0],ev:[1,1,1,1,0],konak:[0,0,0,2,3],gel:[0,0,1,1,1]},SINIR={yol:15,ev:5,konak:4}
export const NOKTA=n=>n?6-Math.abs(7-n):0
export const H=[],V=[],E=[]
{const vi=new Map(),ei=new Map();[3,4,5,4,3].forEach((n,r)=>{for(let i=0;i<n;i++){const h={x:(i-(n-1)/2)*sqrt(3)*BOY,z:(r-2)*1.5*BOY,v:[],e:[]},q=H.length;for(let k=0;k<6;k++){const a=k*pi/3,x=h.x+Math.sin(a)*BOY,z=h.z-Math.cos(a)*BOY,key=round(x*1e3)+','+round(z*1e3);let v=vi.get(key);if(v==null){v=V.length;vi.set(key,v);V.push({x,z,h:[],e:[],k:[]})}V[v].h.push(q);h.v.push(v)}
  for(let k=0;k<6;k++){const a=h.v[k],b=h.v[(k+1)%6],key=min(a,b)+','+max(a,b);let e=ei.get(key);if(e==null){e=E.length;ei.set(key,e);E.push({a,b,x:(V[a].x+V[b].x)/2,z:(V[a].z+V[b].z)/2,r:atan2(-(V[b].z-V[a].z),V[b].x-V[a].x),h:[]});V[a].e.push(e);V[b].e.push(e);V[a].k.push(b);V[b].k.push(a)}E[e].h.push(q);h.e.push(e)}H.push(h)}})}
// kıyı kenarları saat yönünde
export const KIYI=E.map((e,i)=>i).filter(i=>E[i].h.length===1).sort((a,b)=>(atan2(E[a].x,-E[a].z)+2*pi)%(2*pi)-(atan2(E[b].x,-E[b].z)+2*pi)%(2*pi))
const kar=(L)=>{for(let i=L.length-1;i>0;i--){const j=floor(random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L},komsuH=H.map((h,i)=>H.map((q,j)=>j).filter(j=>j!==i&&hypot(H[j].x-h.x,H[j].z-h.z)<BOY*1.8))
export function tahtaKur(karisik){const tur=kar([0,0,0,0,1,1,1,2,2,2,2,3,3,3,3,4,4,4,5]),pul=Array(19).fill(0),L=[5,2,6,3,8,10,9,12,11,4,8,10,9,4,5,6,3,11],ac=i=>(atan2(H[i].x,-H[i].z)+2*pi)%(2*pi),D=[[],[],[]];H.forEach((h,i)=>D[hypot(h.x,h.z)<.01?2:hypot(h.x,h.z)<BOY*2?1:0].push(i))
 if(karisik){for(let t=0;t<999;t++){kar(L);let k=0;for(let i=0;i<19;i++)pul[i]=tur[i]===5?0:L[k++];if(!pul.some((n,i)=>(n===6||n===8)&&komsuH[i].some(j=>pul[j]===6||pul[j]===8)))break}}
 else{const bas=floor(random()*6)*pi/3,sir=[...D[0],...D[1],...D[2]].map(i=>({i,h:D[0].includes(i)?0:D[1].includes(i)?1:2,a:(ac(i)-bas+pi/6+.01+4*pi)%(2*pi)})).sort((a,b)=>a.h-b.h||a.a-b.a);let k=0;for(const q of sir)if(tur[q.i]!==5)pul[q.i]=L[k++]}
 const it=kar([0,1,2,3,4,5,5,5,5]);return {tur,pul,marti:tur.indexOf(5),isk:[0,3,7,10,13,17,20,23,27].map((k,i)=>({e:KIYI[k],t:it[i]}))}}
export const evOk=(S,k,p,kur)=>!S.ev[k]&&V[k].k.every(q=>!S.ev[q])&&(kur||V[k].e.some(e=>S.yol[e]===p))
export const yolOk=(S,e,p,ev=-1)=>S.yol[e]<0&&(ev>=0?E[e].a===ev||E[e].b===ev:[E[e].a,E[e].b].some(u=>S.ev[u]?S.ev[u].p===p:V[u].e.some(q=>q!==e&&S.yol[q]===p)))
export const adet=(S,p)=>({yol:S.yol.filter(q=>q===p).length,ev:S.ev.filter(q=>q?.p===p&&q.t===1).length,konak:S.ev.filter(q=>q?.p===p&&q.t===2).length})
export const yeter=(el,b)=>b.every((n,i)=>el[i]>=n)
export const oran=(S,p)=>{const o=[4,4,4,4,4];for(const {e,t} of S.isk)if([E[e].a,E[e].b].some(k=>S.ev[k]?.p===p)){if(t===5)for(let i=0;i<5;i++)o[i]=min(o[i],3);else o[t]=2}return o}
export function yolBoy(S,p){let en=0;const kul=new Set(),git=(u,n)=>{en=max(en,n);if(n&&S.ev[u]&&S.ev[u].p!==p)return;for(const e of V[u].e)if(S.yol[e]===p&&!kul.has(e)){kul.add(e);git(E[e].a===u?E[e].b:E[e].a,n+1);kul.delete(e)}};const U=new Set();S.yol.forEach((q,e)=>{if(q===p){U.add(E[e].a);U.add(E[e].b)}});for(const u of U)git(u,0);return en}
export function uzunHesap(S){const L=Array.from({length:S.n},(_,p)=>yolBoy(S,p)),m=max(...L);S.uzL=L;if(m<5){S.uzun=-1;return}if(S.uzun>=0&&L[S.uzun]===m)return;const A=L.map((l,p)=>l===m?p:-1).filter(p=>p>=0);S.uzun=A.length===1?A[0]:-1}
export const puanAcik=(S,p)=>{const a=adet(S,p);return a.ev+a.konak*2+(S.uzun===p?2:0)+(S.kalab===p?2:0)}
// zarın ürettiği: her oyuncuya 5 sayı. Banka yetmezse kural: birden çok kişi hak ediyorsa kimse almaz.
export function uret(S,z){const V5=Array.from({length:S.n},()=>[0,0,0,0,0]);H.forEach((h,i)=>{if(S.pul[i]!==z||S.marti===i||S.tur[i]===5)return;for(const k of h.v){const q=S.ev[k];if(q)V5[q.p][S.tur[i]]+=q.t}});for(let m=0;m<5;m++){const A=V5.map((v,p)=>v[m]?p:-1).filter(p=>p>=0),t=A.reduce((a,p)=>a+V5[p][m],0);if(t>S.banka[m]){if(A.length===1)V5[A[0]][m]=S.banka[m];else for(const p of A)V5[p][m]=0}}return V5}
// köşenin değeri, bot ve süre dolunca için
export const kose=(S,k,p)=>{let v=0;const var_=new Set();S.ev.forEach((q,i)=>{if(q?.p===p)for(const h of V[i].h)var_.add(S.tur[h])});const t=new Set();for(const h of V[k].h){v+=NOKTA(S.pul[h]);if(S.tur[h]!==5&&!var_.has(S.tur[h])&&!t.has(S.tur[h])){t.add(S.tur[h]);v+=1.5}}if(S.isk.some(q=>E[q.e].a===k||E[q.e].b===k))v+=1;return v}
