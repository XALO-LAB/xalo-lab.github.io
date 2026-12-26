// İhtiyaç uyarıları: açlık ekranı kenardan ısırır, susuzluk kenarları çatlatır, çiş alttan yükselir, kaka üstten akar.
// Ekranın ortası hep açık kalır, hiçbir şey yanıp sönmez. Kural bilmez, needs'i yalnız okur.
// const I=makeIhtiyac({kok, resim:(k,iyi)=>url, kaynak:k=>[x,y]|null, hedef:k=>({ad,m,aci})|null, ses:(k,siddet)=>{}, azHareket:()=>bool})
//   k: 'hunger' 'thirst' 'pee' 'poop'   resim: aclik/susuz/cis/kaka.webp, iyi ise aclik_iyi.webp…  kaynak: sol alttaki göstergenin ortası
//   hedef: en yakın çare; aci bakış yönüne göre radyan, 0 ileri, artı sağ
// I.guncelle(dt,needs,{don,gizli})  her karede. don: kameranın dönüş hızı (rad/sn, çiş onunla çalkalanır). gizli: menü, masa, mini oyun
//   döner {k, e, sars}: en acil ihtiyaç, 0-1 şiddet, 0-1 karın gurultusu darbesi (kamera ve yürüyüş için)
// I.goster(k)  uyarıyı elle açar (deneme)     I.sok()
const {min,max,sin,cos,PI,floor,abs,hypot,atan2}=Math,TAU=PI*2,ara=(x,a,b)=>min(1,max(0,(x-a)/(b-a))),yum=x=>x*x*(3-2*x)
export const K=['hunger','thirst','pee','poop'],BAS=75,ACIL=95,ESIK=[80,90,95]
const YAZI={hunger:['Acıktın','Çok acıktın','Açlıktan bayılacaksın','Doydun'],thirst:['Susadın','Çok susadın','Susuzluktan bayılacaksın','Kandın'],pee:['Çişin geldi','Çok sıkıştın','Altına kaçırmak üzeresin','Rahatladın'],poop:['Kakan geldi','Çok sıkıştın','Altına yapmak üzeresin','Rahatladın']}
const RENK={hunger:'#ffb347',thirst:'#7fd0f5',pee:'#ffd429',poop:'#c98a52'}
export const STIL=`
.ih{position:absolute;inset:0;overflow:hidden;pointer-events:none;font-family:Outfit,sans-serif;font-weight:800;color:#15161a}.ih canvas{position:absolute;inset:0;width:100%;height:100%}
.ihU{position:absolute;left:0;top:0;display:grid;justify-items:center;width:340px;margin:-70px 0 0 -170px;opacity:0;will-change:transform,opacity}
.ihU img{width:132px;height:132px;filter:drop-shadow(0 5px 0 #0004)}.ihU b{margin-top:-6px;background:#fff;border:4px solid #15161a;border-radius:16px;padding:8px 18px;font:900 25px/1.1 inherit;font-family:inherit;white-space:nowrap}.ihU.acil b{background:#e02433;color:#fff}
.ihU.iyi b{background:#d4ff1e}
.ihU.titre img{animation:ihT .34s infinite}@keyframes ihT{25%{transform:rotate(-5deg) translateX(-3px)}75%{transform:rotate(5deg) translateX(3px)}}
.ihY{display:inline-flex;align-items:center;gap:8px;background:#15161a;color:#fff;border-radius:14px;padding:5px 12px 5px 7px;font:800 17px/1 inherit;font-family:inherit;margin-top:6px;white-space:nowrap}.ihY svg{width:24px;height:24px;flex:none;transition:transform .12s linear}.ihY[hidden]{display:none}
.ihD{position:absolute;display:flex;align-items:center;gap:0;transform-origin:0 100%;transition:opacity .25s,transform .25s;opacity:0;transform:scale(.6)}.ihD.var{opacity:1;transform:none}.ihD img{width:52px;height:52px;margin-right:-8px;z-index:1}.ihD .ihY{margin:0;padding-left:14px;font-size:15px}.ihD.acil .ihY{background:#e02433}
@media(max-width:700px){.ihU img{width:104px;height:104px}.ihU b{font-size:20px;padding:7px 14px}.ihU{margin-top:-56px}}
@media(prefers-reduced-motion:reduce){.ihU.titre img{animation:none}}`
const OK='<svg viewBox="0 0 24 24"><path d="M12 2.5L20 20L12 15.5L4 20Z" fill="#d4ff1e" stroke="#15161a" stroke-width="1.5" stroke-linejoin="round"/></svg>'
const rs=n=>{let s=n*7919+13;return ()=>(s=(s*16807)%2147483647)/2147483647}
export function makeIhtiyac({kok,resim,kaynak=()=>null,hedef=()=>null,ses=()=>{},azHareket=()=>false}){
 if(!document.getElementById('ihStil')){const s=document.createElement('style');s.id='ihStil';s.textContent=STIL;document.head.append(s)}
 const D=document.createElement('div');D.className='ih';D.setAttribute('aria-hidden','true');D.innerHTML=`<canvas></canvas><div class="ihD"><img alt=""><span class="ihY">${OK}<span></span></span></div><div class="ihU"><img alt=""><b></b><span class="ihY">${OK}<span></span></span></div><div class="ihS" role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></div>`
 D.removeAttribute('aria-hidden');kok.append(D);const cv=D.querySelector('canvas'),c=cv.getContext('2d'),U=D.querySelector('.ihU'),Dk=D.querySelector('.ihD'),oku=D.querySelector('.ihS');let W=0,H=0,OL=1,t=0,cizT=0,catlak=null,bos=true,son=null,kd=null,eY=0
 const S={};for(const k of K)S[k]={e:0,n:0,as:-1,gur:4,once:0};let kuyruk=[],su=0,suV=0,sars=0,ku=[]
 const olc=()=>{const r=D.getBoundingClientRect();W=r.width;H=r.height;OL=min(1,1000/max(1,W));cv.width=Math.round(W*OL);cv.height=Math.round(H*OL);c.setTransform(OL,0,0,OL,0,0);catlak=null;bos=false},ro=new ResizeObserver(olc);ro.observe(D);olc()
 // ── ısırıklar: yeri belli, şiddet arttıkça sırayla açılır
 const ISIR=[[0,.70,.9],[1,.24,1],[.80,1,.8],[0,.27,1.05],[1,.66,1.1],[.24,0,.9],[.62,0,.7],[0,.93,.8],[1,.95,.95],[.20,1,.7]]
 function isirik(e){const R0=min(W,H)*.135;for(let i=0;i<ISIR.length;i++){const [x,y,s]=ISIR[i],p=ara(e*ISIR.length,i,i+.75);if(!p)continue;const b=p<1?1.18*yum(p)-.18*p*p:1,R=R0*s*b,X=x*W,Y=y*H,ic=atan2(H/2-Y,W/2-X),dik=y===0||y===1,nx=dik?0:x?-1:1,ny=dik?(y?-1:1):0
   const yol=g=>{c.beginPath();const n=5;for(let j=0;j<n;j++){const a=(j/(n-1)-.5)*2.35,ux=nx*cos(a)-ny*sin(a),uy=nx*sin(a)+ny*cos(a);c.moveTo(X+ux*R*.62+R*.40+g,Y+uy*R*.62);c.arc(X+ux*R*.62,Y+uy*R*.62,max(0,R*.40+g),0,TAU)}c.moveTo(X+R*.66+g,Y);c.arc(X,Y,max(0,R*.66+g),0,TAU)}
   c.fillStyle='#15161a';yol(9);c.fill();c.fillStyle='#e9b26a';yol(5);c.fill();c.fillStyle='#2a1509';yol(-3);c.fill()
   if(p<1&&!S.hunger['b'+i]){S.hunger['b'+i]=1;for(let q=0;q<9;q++)ku.push({x:X+nx*R,y:Y+ny*R,vx:(nx+(rnd()-.5)*1.6)*160,vy:(ny+(rnd()-.5)*1.6)*160-60,r:3+rnd()*5,t:0})}}
  for(let i=0;i<ISIR.length;i++)if(e*ISIR.length<i)S.hunger['b'+i]=0}
 const rnd=rs(5)
 // ── çatlak toprak: hücre hücre, kenardan içeri yerleşir
 function catlakYap(){const r=rs(3),a=max(62,min(W,H)*.105),nx=Math.ceil(W/a)+2,ny=Math.ceil(H/a)+2,P=[],L=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([(i-.5+(j%2)*.5+(r()-.5)*.6)*a,(j-.5+(r()-.5)*.6)*a])
  for(const [x,y] of P){const d=min(x,W-x,y,H-y);if(d>min(W,H)*.21)continue;let g=[[x-a,y-a],[x+a,y-a],[x+a,y+a],[x-a,y+a]]
   for(const [u,v] of P){const ax=u-x,ay=v-y,m=ax*ax+ay*ay;if(!m||m>a*a*5)continue;const f=([p,q])=>(p-x)*ax+(q-y)*ay-m/2,y2=[];for(let i=0;i<g.length;i++){const A=g[i],B=g[(i+1)%g.length],fa=f(A),fb=f(B);if(fa<=0)y2.push(A);if(fa*fb<0){const k=fa/(fa-fb);y2.push([A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k])}}g=y2}
   if(g.length<3)continue;const n=r(),yolu=k=>{const p=new Path2D;g.forEach(([u,v],i)=>p[i?'lineTo':'moveTo'](x+(u-x)*k,y+(v-y)*k));p.closePath();return p};L.push({x,y,d:max(0,d)/min(W,H)/.21+n*.16,arka:yolu(1.02),ust:yolu(.80),r1:`hsl(${31+n*6},${48+n*8}%,${60+n*10}%)`,r2:`hsl(${29+n*5},45%,${46+n*6}%)`})}
  return catlak=L}
 function kuru(e){const L=catlak||catlakYap(),es=.30+.72*e;c.lineJoin='round';const ac=L.map(h=>yum(ara(es*min(1,e*6)-h.d,0,.12)));c.fillStyle='#2f1c0d';c.strokeStyle='#2f1c0d';c.lineWidth=5;L.forEach((h,i)=>{if(!ac[i])return;c.globalAlpha=ac[i];c.fill(h.arka);c.stroke(h.arka)})
  L.forEach((h,i)=>{const k=ac[i];if(!k)return;c.save();c.globalAlpha=k;c.translate(h.x,h.y+(1-k)*14);c.scale(.6+.4*k,.6+.4*k);c.translate(-h.x,-h.y);c.lineWidth=9;c.strokeStyle=c.fillStyle=h.r2;c.translate(0,4);c.fill(h.ust);c.stroke(h.ust);c.translate(0,-4);c.strokeStyle=c.fillStyle=h.r1;c.fill(h.ust);c.stroke(h.ust);c.restore()});c.globalAlpha=1}
 // ── çiş: alttan yükselen, dönünce çalkalanan sıvı
 function sivi(e){const h=H*(.02+.20*e),y0=H-h,dalga=(x,f,b)=>y0+sin(x/W*TAU*1.6+t*2.1*f+b)*(4+7*e)+sin(x/W*TAU*3.7-t*3.1*f+b*2)*(2+4*e)+(x/W-.5)*su*H*.5
  for(const [f,b,o,r1,r2] of [[.7,2,-9,'#ffe98acc','#ffd84a99'],[1,0,0,'#ffd429e6','#e8a40ae6']]){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=8)c.lineTo(x,dalga(x,f,b)+o);c.lineTo(W,H);c.closePath();const g=c.createLinearGradient(0,y0,0,H);g.addColorStop(0,r1);g.addColorStop(1,r2);c.fillStyle=g;c.fill();if(f===1){c.beginPath();for(let x=0;x<=W+20;x+=8)c[x?'lineTo':'moveTo'](x,dalga(x,f,b)+2);c.strokeStyle='#fff8c4';c.lineWidth=5;c.stroke()}}
  for(let i=0;i<14;i++){const u=(t*(.16+.05*(i%4))+i*.37)%1,x=((i*.618+.07)%1)*W+sin(t*2+i)*8,y=H-u*h*.92,r=(3+i%4*2)*(1-u*.4);c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle='#fffbdccc';c.lineWidth=2.5;c.stroke()}}
 // ── kaka: üstten akan çamur, uçlarında damla; yeşil koku buharı
 function akma(e){const b=H*(.012+.045*e),n=max(7,floor(W/120)),a=W/n;const yol=k=>{c.beginPath();c.moveTo(-20,-20);c.lineTo(-20,b);for(let i=0;i<n;i++){const s=.35+.65*abs(sin(i*2.4+1)),L=b+H*(.025+.15*e)*s*(.92+.08*sin(t*1.3+i))+k,x=i*a,w=a*.27*(.8+.4*abs(sin(i*1.7)))+k,m=x+a/2;c.bezierCurveTo(m-w*1.7,b+k,m-w,b+k,m-w,L-w);c.arc(m,L-w,w,PI,0,true);c.bezierCurveTo(m+w,b+k,m+w*1.7,b+k,x+a,b+k)}c.lineTo(W+20,-20);c.closePath()}
  c.save();for(let i=0;i<7;i++){const u=(t*.13+i/7)%1,x=((i*.618+.1)%1)*W,y=H*(.10+.20*e)+u*H*.13;c.globalAlpha=.42*e*sin(u*PI);c.strokeStyle='#9ac53a';c.lineWidth=9;c.lineCap='round';c.beginPath();for(let j=0;j<=8;j++){const v=j/8;c[j?'lineTo':'moveTo'](x+sin(v*7+t*3+i)*11,y+v*52)}c.stroke()}c.restore()
  c.fillStyle='#15161a';yol(4);c.fill();c.fillStyle='#7a4a26';yol(0);c.fill();c.save();c.clip();for(let i=0;i<n;i++){const s=.35+.65*abs(sin(i*2.4+1)),L=b+H*(.025+.15*e)*s*(.92+.08*sin(t*1.3+i)),w=a*.27*(.8+.4*abs(sin(i*1.7))),m=i*a+a/2;c.beginPath();c.moveTo(m-w*.45,b*.6);c.lineTo(m-w*.45,L-w*1.1);c.strokeStyle='#b27a48';c.lineWidth=max(4,w*.26);c.lineCap='round';c.stroke()}c.restore()}
 const CIZ={hunger:isirik,thirst:kuru,pee:sivi,poop:akma}
 function yon(el,k){const h=hedef(k);const Y=el.querySelector('.ihY');Y.hidden=!h;if(!h)return;Y.lastElementChild.textContent=h.ad+' '+Math.round(h.m)+' m';const s=Y.querySelector('svg');let a=h.aci*180/PI,o=s._a??a;a=o+((a-o+540)%360+360)%360-180;s._a=a;s.style.transform=`rotate(${a}deg)`}
 function ac(k,as){if(U._k===k)U._u=9;kuyruk=kuyruk.filter(q=>q.k!==k);kuyruk[as===2?'unshift':'push']({k,as})}
 function uyari(dt){
  if(!U._k){const q=kuyruk.shift();if(!q)return;if(q.as<3&&S[q.k].n<BAS)return;U._k=q.k;U._as=q.as;U._u=0;U.querySelector('img').src=resim(q.k,q.as===3);const m=YAZI[q.k][q.as];U.querySelector('b').textContent=m;oku.textContent=m;U.className='ihU'+(q.as===2?' acil titre':q.as===1?' titre':q.as===3?' iyi':'');ses(q.as===3?'rahat':q.k,q.as)}
  U._u+=dt;const u=U._u,son_=U._as===3?1.5:U._as===2?3.6:2.8,P=kaynak(U._k)||[60,H-60],hx=W/2,hy=H*.27;let p=yum(ara(u,0,.42)),q=yum(ara(u,son_,son_+.42)),x,y,s,o=1
  if(azHareket()){x=hx;y=hy;s=1;o=ara(u,0,.2)*(1-ara(u,son_,son_+.3))}else{const k=q?1-q:p;x=P[0]+(hx-P[0])*k;y=P[1]+(hy-P[1])*k-sin(k*PI)*H*.10;const z=ara(u,.36,.62);s=q?.3+.7*(1-q):.25+.75*p+(z>0&&z<1?sin(z*PI)*.13:0);o=q?1-ara(q,.7,1):ara(u,0,.1)}
  if(U._as<3)yon(U,U._k);else U.querySelector('.ihY').hidden=true
  U.style.transform=`translate(${x}px,${y}px) scale(${s})`;U.style.opacity=o;if(u>son_+.45){U._k=null;U.style.opacity=0}}
 function guncelle(dt,needs,{don=0,gizli=false}={}){dt=min(.1,dt);t+=dt;let en=null,eb=0
  for(const k of K){const s=S[k],n=+needs[k]||0;s.n=n;const as=n>=ESIK[2]?2:n>=ESIK[1]?1:n>=ESIK[0]?0:-1;if(as>s.as)ac(k,s.as=as);else if(s.as>=0&&n<ESIK[s.as]-10){if(n<60&&s.as>=0){s.as=-1;ac(k,3)}else if(n>=60)s.as=as}
   const h=ara(n,BAS,100);if(h>eb){eb=h;en=k}}
  for(const k of K){const s=S[k],h=k===en&&!gizli?ara(s.n,BAS,100):0;s.e+=(h-s.e)*(1-Math.exp(-dt*(h>s.e?1.6:3.2)));if(s.e<.004)s.e=0}
  sars=max(0,sars-dt*1.7);if(en&&!gizli&&S[en].n>=ESIK[0]){const s=S[en];s.gur-=dt;if(s.gur<0){s.gur=15-10*eb+rnd()*3;sars=.35+.65*eb;ses(en+'_ara',eb)}}
  suV+=(-su*38-suV*2.4-max(-3,min(3,don))*1.1)*dt;su+=suV*dt;su=max(-.12,min(.12,su))
  D.style.visibility=gizli?'hidden':'';if(!gizli)uyari(dt)
  const acil=en&&S[en].n>=ESIK[0]&&!(U._k===en);if(en&&acil&&!gizli){const P=kaynak(en);if(Dk._k!==en){Dk._k=en;Dk.querySelector('img').src=resim(en)}if(P){Dk.style.left=P[0]-26+'px';if(P[1]<H/2){Dk.style.top=P[1]+30+'px';Dk.style.bottom=''}else{Dk.style.bottom=H-P[1]+30+'px';Dk.style.top=''}}yon(Dk,en);Dk.classList.toggle('acil',S[en].n>=ACIL);Dk.classList.add('var')}else Dk.classList.remove('var')
  cizT+=dt;if(cizT>.045){const dd=cizT;cizT=0;const v=!gizli&&(K.some(k=>S[k].e)||ku.length);if(v||bos===false){c.clearRect(0,0,W,H);bos=!v;if(v){const g=sars*5*(azHareket()?0:1);c.save();c.translate(sin(t*47)*g,cos(t*39)*g);for(const k of K)if(S[k].e)CIZ[k](S[k].e);ku=ku.filter(p=>(p.t+=dd)<.8);for(const p of ku){p.vy+=520*dd;p.x+=p.vx*dd;p.y+=p.vy*dd;c.fillStyle='#e9b26a';c.beginPath();c.arc(p.x,p.y,p.r*(1-p.t),0,TAU);c.fill()}c.restore();bos=false}}}
  return {k:en,e:en?S[en].e:0,sars}}
 return {el:D,guncelle,goster:(k,as=0)=>ac(k,as),sok(){ro.disconnect();D.remove()}}}
