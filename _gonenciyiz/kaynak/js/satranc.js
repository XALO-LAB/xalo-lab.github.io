// Satranç kuralları ve bilgisayar oyuncusu. Çizim ve masa bağı msatranc.js'te. Kare: 0..63, x=k&7 (a..h), y=k>>3 (0 beyazın ilk sırası).
// Taşlar: beyaz büyük harf, siyah küçük harf. Hamle: {a,b,t} (nereden, nereye, terfi).
const BAS='RNBQKBNRPPPPPPPP'+'.'.repeat(32)+'pppppppprnbqkbnr',{abs,floor,max,min}=Math
export const beyaz=p=>p<'a'&&p!=='.'
export const basla=()=>({b:[...BAS],w:1,c:'KQkq',ep:-1,h:0})
const AT=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]],FIL=[[1,1],[1,-1],[-1,-1],[-1,1]],KALE=[[1,0],[-1,0],[0,1],[0,-1]],HEP=[...FIL,...KALE],YON={B:FIL,R:KALE,Q:HEP}
// k karesini w tarafı (1 beyaz) tehdit ediyor mu
export function tehdit(b,k,w){const x=k&7,y=k>>3,q=c=>w?c:c.toLowerCase(),dy=w?-1:1
 for(const d of [-1,1]){const X=x+d,Y=y+dy;if(X>=0&&X<8&&Y>=0&&Y<8&&b[Y*8+X]===q('P'))return true}
 for(const [i,j] of AT){const X=x+i,Y=y+j;if(X>=0&&X<8&&Y>=0&&Y<8&&b[Y*8+X]===q('N'))return true}
 for(let n=0;n<8;n++){const [i,j]=HEP[n],f=q(n<4?'B':'R');let X=x+i,Y=y+j,u=1;while(X>=0&&X<8&&Y>=0&&Y<8){const p=b[Y*8+X];if(p!=='.'){if(p===f||p===q('Q')||u===1&&p===q('K'))return true;break}X+=i;Y+=j;u++}}
 return false}
export const sah=(s,w=s.w)=>tehdit(s.b,s.b.indexOf(w?'K':'k'),!w)
function ham(s,yem){const b=s.b,w=!!s.w,L=[]
 for(let k=0;k<64;k++){const p=b[k];if(p==='.'||beyaz(p)!==w)continue;const x=k&7,y=k>>3,T=p.toUpperCase()
  if(T==='P'){const d=w?1:-1,son=w?7:0,ek=(n)=>{if(n>>3===son)for(const t of 'QNRB')L.push({a:k,b:n,t});else L.push({a:k,b:n})}
   for(const i of [-1,1]){const X=x+i,n=(y+d)*8+X;if(X>=0&&X<8&&(b[n]!=='.'?beyaz(b[n])!==w:n===s.ep))ek(n)}
   const n=k+d*8;if(b[n]==='.'){if(!yem||n>>3===son)ek(n);if(!yem&&y===(w?1:6)&&b[n+d*8]==='.')L.push({a:k,b:n+d*8})}continue}
  const at=(X,Y)=>{if(X<0||X>7||Y<0||Y>7)return false;const n=Y*8+X,q=b[n];if(q==='.'){if(!yem)L.push({a:k,b:n});return true}if(beyaz(q)!==w)L.push({a:k,b:n});return false}
  if(T==='N')for(const [i,j] of AT)at(x+i,y+j);else if(T==='K'){for(const [i,j] of HEP)at(x+i,y+j)
   if(!yem&&k===(w?4:60)&&!tehdit(b,k,!w)){if(s.c.includes(w?'K':'k')&&b[k+1]==='.'&&b[k+2]==='.'&&!tehdit(b,k+1,!w))L.push({a:k,b:k+2});if(s.c.includes(w?'Q':'q')&&b[k-1]==='.'&&b[k-2]==='.'&&b[k-3]==='.'&&!tehdit(b,k-1,!w))L.push({a:k,b:k-2})}}
  else for(const [i,j] of YON[T]){let X=x+i,Y=y+j;while(at(X,Y)){X+=i;Y+=j}}}
 return L}
const HAK={0:'Q',4:'KQ',7:'K',56:'q',60:'kq',63:'k'}
export function oyna(s,m){const b=s.b.slice(),p=b[m.a],T=p.toUpperCase(),w=s.w,al=b[m.b]!=='.';b[m.b]=m.t?(w?m.t:m.t.toLowerCase()):p;b[m.a]='.'
 if(T==='P'&&m.b===s.ep)b[m.b+(w?-8:8)]='.';if(T==='K'&&abs(m.b-m.a)===2){const g=m.b>m.a;b[g?m.b+1:m.b-2]='.';b[(m.a+m.b)/2]=w?'R':'r'}
 let c=s.c;if(c)for(const k of [m.a,m.b])if(HAK[k])c=[...c].filter(q=>!HAK[k].includes(q)).join('')
 return {b,w:w?0:1,c,ep:T==='P'&&abs(m.b-m.a)===16?(m.a+m.b)/2:-1,h:T==='P'||al?0:s.h+1}}
const gecerli=(s,m)=>{const n=oyna(s,m);return !sah(n,s.w)}
export const hamleler=s=>ham(s).filter(m=>gecerli(s,m))
// üç kez tekrar için: geçerken alma yalnız gerçekten alınabiliyorsa konumu değiştirir
// kısa özet: iki ayrı 32 bitlik toplam, konum başına 14 harf
const ozet=t=>{let a=0x811c9dc5,b=5381;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=(Math.imul(b,33)+c)>>>0}return a.toString(36)+b.toString(36)}
export const anahtar=s=>ozet(s.b.join('')+s.w+s.c+(s.ep>=0&&hamleler(s).some(m=>m.b===s.ep&&s.b[m.a].toUpperCase()==='P')?s.ep:''))
export function yetersiz(b){const L=[];b.forEach((p,k)=>{if(p!=='.'&&p!=='K'&&p!=='k')L.push([p.toUpperCase(),((k&7)+(k>>3))&1])});return !L.length||L.length===1&&'NB'.includes(L[0][0])||L.every(([t,r])=>t==='B'&&r===L[0][1])}
// w tarafı kurala uygun herhangi bir hamle dizisiyle mat edebilir mi (süre bitince, FIDE 6.9). Tek at ya da tek renk filler
// yalnız karşı tarafın kendi taşı kaçışı kapatabiliyorsa mat eder.
export function matEder(b,w){const A=[],R=[];b.forEach((p,k)=>{if(p==='.'||p.toUpperCase()==='K')return;(beyaz(p)===!!w?A:R).push([p.toUpperCase(),((k&7)+(k>>3))&1])});if(!A.length)return false
 if(A.length===1&&A[0][0]==='N')return R.some(([t])=>t!=='Q');if(A.every(([t,r])=>t==='B'&&r===A[0][1]))return R.some(([t,r])=>t==='N'||t==='P'||t==='B'&&r!==A[0][1]);return true}
const HARF={N:'A',B:'F',R:'K',Q:'V',K:'Ş'},kare=k=>'abcdefgh'[k&7]+((k>>3)+1)
export function yaz(s,m){const T=s.b[m.a].toUpperCase(),al=s.b[m.b]!=='.'||T==='P'&&m.b===s.ep,n=oyna(s,m),son=sah(n)?hamleler(n).length?'+':'#':'';if(T==='K'&&abs(m.b-m.a)===2)return (m.b>m.a?'0-0':'0-0-0')+son
 let u='';if(T!=='P'&&T!=='K'){const e=hamleler(s).filter(q=>q.b===m.b&&q.a!==m.a&&s.b[q.a]===s.b[m.a]);if(e.length)u=e.every(q=>(q.a&7)!==(m.a&7))?kare(m.a)[0]:e.every(q=>q.a>>3!==m.a>>3)?kare(m.a)[1]:kare(m.a)}else if(T==='P'&&al)u=kare(m.a)[0]
 return (HARF[T]||'')+u+(al?'x':'')+kare(m.b)+(m.t?'='+HARF[m.t]:'')+son}
// ═════ bilgisayar: alfa-beta. Her çağrıda ms kadar düşünür, bitmediyse null döner; masa kare kare yeniden çağırır.
const DEG={P:100,N:320,B:330,R:500,Q:900,K:0},ORTA=k=>{const x=k&7,y=k>>3;return 3.5-max(abs(x-3.5),abs(y-3.5))}
export function puanla(b){let v=0,ag=0;for(let k=0;k<64;k++){const p=b[k];if(p!=='.'&&!'KkPp'.includes(p))ag+=DEG[p.toUpperCase()]}
 for(let k=0;k<64;k++){const p=b[k];if(p==='.')continue;const w=beyaz(p),T=p.toUpperCase(),x=k&7,y=w?k>>3:7-(k>>3),o=ORTA(k);let q=DEG[T]
  if(T==='P'){q+=y*y*(ag<2600?3.2:1.3)+(x>2&&x<5?y>1&&y<5?16:-12:0);const g=w?8:-8;for(const d of [-1,1])if(x+d>=0&&x+d<8&&b[k+d-g]===p)q+=6}
  else if(T==='N')q+=o*13-(y===0?14:0);else if(T==='B')q+=o*6-(y===0?12:0);else if(T==='R')q+=y===6?18:0;else if(T==='Q')q+=o*2;else q+=ag<2600?o*12:(y===0?x===6||x===2||x===1?34:x===4?0:-6:-34*y)
  v+=w?q:-q}return v}
const sira=(b,L)=>{for(const m of L)m.o=(b[m.b]!=='.'?DEG[b[m.b].toUpperCase()]*10-DEG[b[m.a].toUpperCase()]+5000:0)+(m.t==='Q'?9000:0);return L.sort((p,q)=>q.o-p.o)}
function sakin(s,a,z,d){const e=s.w?puanla(s.b):-puanla(s.b);if(e>=z||d<=0)return e;if(e>a)a=e;for(const m of sira(s.b,ham(s,true))){const n=oyna(s,m);if(sah(n,s.w))continue;const v=-sakin(n,-z,-a,d-1);if(v>=z)return v;if(v>a)a=v}return a}
function ara(s,d,a,z,u){const c=sah(s);if(d<=0&&!c)return sakin(s,a,z,6);if(s.h>=100)return 0;let n=0;for(const m of sira(s.b,ham(s))){const q=oyna(s,m);if(sah(q,s.w))continue;n++;const v=-ara(q,d-1<0?0:d-1,-z,-a,u+1);if(v>=z)return v;if(v>a)a=v}return n?a:c?-1e5+u:0}
let is=null
const YOL=[{d:1,g:130},{d:2,g:30},{d:4,g:6}]
export function dusun(s,zor=1,gec=[],ms=9){const k=s.b.join('')+s.w+zor;if(!is||is.k!==k){const L=sira(s.b,hamleler(s));if(!L.length)return null;is={k,L:L.map(m=>({m,v:0})),d:1,i:0,A:-1e9,t:0}}
 const J=is,Y=YOL[zor]||YOL[1],t0=performance.now();for(;;){const e=J.L[J.i],n=oyna(s,e.m);let v=-ara(n,J.d-1,-1e9,-(J.A-Y.g*2),1);if(gec.includes(anahtar(n)))v=min(v,v>150?0:v);e.v=v;if(v>J.A)J.A=v;J.i++
  if(J.i>=J.L.length){J.L.sort((p,q)=>q.v-p.v);const g=performance.now()-t0+J.t;if(J.d>=Y.d||J.d>=3&&g>900||J.L[0].v>9e4){is=null;const best=J.L[0].v,U=J.L.filter(e=>e.v>best-Y.g&&(best<9e4||e.v===best));const {a,b,t}=U[floor(Math.random()*U.length)].m;return t?{a,b,t}:{a,b}}J.d++;J.i=0;J.A=-1e9}
  if(performance.now()-t0>ms){J.t+=performance.now()-t0;return null}}}
