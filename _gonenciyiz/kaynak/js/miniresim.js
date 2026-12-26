// Mini oyunların görünüşü: kil çizimler + göstergeler. Kurallara dokunmaz; mini.js içindeki draw()'ların yerine çağrılır.
//   const R=miniResim(c,'assets/mini/');  R.yukle('ikinma')   // oyun açılınca; hazır değilse R.hazir('ikinma') false, eski çizim kalsın
//   draw(){R.ikinma({...})}               // her karede, dt içeride ölçülür.   R.basla() her oyunun başında.
// Koordinatlar oyundakiyle aynı: 760 × 460.
const W=760,H=460,PI=Math.PI,TAU=PI*2,{sin,cos,min,max,abs,floor}=Math,kis=(v,a=0,b=1)=>max(a,min(b,v)),yum=k=>k*k*(3-2*k)
const YESIL='#a7e03a',KREM='#fff6e2',MUREK='#17181c',KIRMIZI='#ff4a3d',MAVI='#3a9be8'
export const DOSYA={
 ikinma:['ik0','ik1','ik2','ik3','ik4','ik5','ik6','p_boklu','p_gaz'],
 pompa:['po1','po2','po3','po4','po5','po6','po_yukari','po_asagi'],
 dus:['du0','du1','du2','du3','du4','du5','du_kol','p_camur','p_kopuk'],
 sarma:['sa_masa','sa_defter','sa_kagit','sa_tutu0','sa_tutu1','sa_tutu2','sa_filtre','sa_rulo0','sa_rulo1','sa_rulo2','sa_rulo3','sa_dil']}
export const RAF=[[574,75],[642,75],[711,75]]                 // ıkınma: ödüllerin raftaki yeri
export const KIR=[[343,194],[420,225],[365,261],[432,298],[328,316],[337,127],[420,419],[343,404],[462,279]]   // duş: kir yerleri, buradan 5 tanesini seç
export function miniResim(c,yol='',{sakin=()=>false}={}){
 const R={},I={};let sonT=0,t=0,A={}
 const basla=()=>{A={};t=0;sonT=0}
 const yukle=ad=>Promise.all(DOSYA[ad].map(n=>I[n]?.p||(I[n]={},I[n].p=new Promise((r,x)=>{const i=new Image;i.onload=()=>{I[n].i=i;r()};i.onerror=x;i.src=yol+n+'.webp'}))))
 const hazir=ad=>DOSYA[ad].every(n=>I[n]?.i)
 const adim=()=>{const n=performance.now(),d=sonT?min(.05,(n-sonT)/1000):0;sonT=n;t+=d;return A.d=d}
 const res=(n,x,y,w,h,a=1,r=0)=>{const i=I[n].i;h??=w*i.height/i.width;c.save();c.globalAlpha*=a;c.translate(x,y);if(r)c.rotate(r);c.drawImage(i,-w/2,-h/2,w,h);c.restore()}
 // tam kare: değişince 120 ms'de erir
 const kare=n=>{if(A.k!==n){A.e=A.k;A.k=n;A.g=A.e?0:1}A.g=min(1,A.g+A.d/.12);c.save();if(A.g<1)c.drawImage(I[A.e].i,-6,-4,W+12,H+8);c.globalAlpha=A.g;c.drawImage(I[n].i,-6,-4,W+12,H+8);c.restore()}
 const yazi=(s,x,y,b,r=KREM,hz='center',kon=1)=>{c.font=`800 ${b}px Outfit, sans-serif`;c.textAlign=hz;c.textBaseline='middle';c.lineJoin='round';if(kon){c.strokeStyle=MUREK;c.lineWidth=b*.28;c.strokeText(s,x,y)}c.fillStyle=r;c.fillText(s,x,y)}
 const yuva=(x,y,w,h)=>{const r=min(w,h)/2;c.beginPath();c.roundRect(x-6,y-6,w+12,h+12,r+6);c.fillStyle='#0008';c.save();c.translate(0,4);c.fill();c.restore();c.fillStyle=KREM;c.fill();c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle='#2a2b32';c.fill()}
 const dolu=(x,y,w,h,r)=>{const g=min(w,h)/2;c.beginPath();c.roundRect(x,y,w,h,g);c.fillStyle=r;c.fill();c.save();c.clip();c.fillStyle='#ffffff40';w>h?c.fillRect(x,y,w,h*.38):c.fillRect(x,y,w*.38,h);c.restore()}
 // dikey gösterge: hedef aralık açık yeşil, içindeyken parlar; ibre üçgeni solda
 R.dikey=(x,y,w,h,v,lo,hi,ad,renk)=>{v=kis(v);yuva(x,y,w,h);const ic=v>=lo&&v<=hi;c.save();c.beginPath();c.roundRect(x,y,w,h,w/2);c.clip();c.fillStyle=ic?'#a7e03a99':'#a7e03a4d';c.fillRect(x,y+h*(1-hi),w,h*(hi-lo));c.fillStyle='#a7e03a';c.fillRect(x,y+h*(1-hi)-1,w,2);c.fillRect(x,y+h*(1-lo)-1,w,2);c.restore()
  const f=max(w,h*v);dolu(x+4,y+h-f+4,w-8,f-8,renk||(v>hi?KIRMIZI:ic?YESIL:'#8d9099'));const yy=y+h*(1-v);c.beginPath();c.moveTo(x+w+9,yy);c.lineTo(x+w+23,yy-9);c.lineTo(x+w+23,yy+9);c.closePath();c.fillStyle=ic?YESIL:KREM;c.strokeStyle=MUREK;c.lineWidth=4;c.stroke();c.fill();yazi(ad,x+w/2,y+h+24,15)}
 R.yatay=(x,y,w,h,v,lo,hi,ad)=>{v=kis(v);yuva(x,y,w,h);const h_=lo!=null,ic=!h_||v>=lo&&v<=hi;if(h_){c.fillStyle=ic?'#a7e03a99':'#a7e03a4d';c.fillRect(x+w*lo,y,w*(hi-lo),h)}if(v>.01)dolu(x+2,y+2,max(h-4,w*v-4),h-4,ic?YESIL:v>hi?KIRMIZI:'#8d9099');yazi(ad,x,y-17,14,KREM,'left')}
 R.tus=(k,x,y,s=1,sicak=0,basili=0)=>{const b=24*s,d=basili?3*s:0;c.beginPath();c.roundRect(x-b,y-b+7*s,b*2,b*2,11*s);c.fillStyle=sicak?'#5f8a12':'#9a917c';c.strokeStyle=MUREK;c.lineWidth=4;c.stroke();c.fill();c.beginPath();c.roundRect(x-b,y-b+d,b*2,b*2,11*s);c.fillStyle=sicak?YESIL:KREM;c.stroke();c.fill();yazi(k,x,y+1+d,26*s,MUREK,'center',0)}
 // ═ IKINMA: {strain,hits,misses,prompt:{x,y,t,max},ad:'A',son}
 R.ikinma=o=>{adim();const g=o.strain;if(o.hits>(A.h||0)){A.h=o.hits;A.iyi=.9;(A.u??=[]).push({n:o.hits-1,t:0})}if(o.misses>(A.m||0)){A.m=o.misses;A.kotu=.7;A.gaz=1.2}A.iyi=max(0,(A.iyi||0)-A.d);A.kotu=max(0,(A.kotu||0)-A.d);A.gaz=max(0,(A.gaz||0)-A.d)
  c.save();if(!sakin()&&!A.iyi){const s=g*g*3.2;c.translate(sin(t*71)*s,cos(t*83)*s*.5)}
  kare(o.son==='ok'||A.iyi?'ik5':o.son||A.kotu?'ik6':'ik'+(g<.22?0:g<.42?1:g<.62?2:g<.82?3:4));c.restore()
  for(let i=0;i<3;i++){const [x,y]=RAF[i];c.beginPath();c.ellipse(x,y+2,17,5,0,0,TAU);c.fillStyle='#0003';c.fill()}
  for(const u of A.u||[]){u.t+=A.d;const k=kis(u.t/.75),e=yum(k),[x,y]=RAF[u.n],bx=380+(x-380)*e,by=330+(y-24-330)*e-sin(e*PI)*70,z=u.t-.75,sq=z>0&&z<.3?1+.28*sin(z*21)*(1-z/.3):1;res('p_boklu',bx,by+(1-1/sq)*-20,56*sq,56/sq,1,(1-e)*-5)}
  if(A.gaz)for(let i=0;i<3;i++)res('p_gaz',380+(i-1)*(70+60*(1.2-A.gaz)),300-(1.2-A.gaz)*70-i%2*20,90+(1.2-A.gaz)*40,undefined,kis(A.gaz/.6))
  R.dikey(36,70,30,300,g,.55,.82,'Ikın')
  if(o.prompt){const p=o.prompt,k=kis(p.t/p.max),z=1.35+.06*sin(t*14),py=130,px=p.x<W/2?205:545;c.beginPath();c.arc(px,py,54,0,TAU);c.fillStyle='#17181ccc';c.fill();c.lineCap='round';c.lineWidth=9;c.strokeStyle=k<.35?KIRMIZI:YESIL;c.beginPath();c.arc(px,py,47,-PI/2,-PI/2+TAU*k);c.stroke();R.tus(o.ad,px,py-3,z*.92,1)}}
 // ═ POMPA: {press,water,plY:0|1,lastK,son}
 R.pompa=o=>{adim();A.y=(A.y??o.plY)+(o.plY-(A.y??o.plY))*(1-Math.exp(-A.d*26));if(o.plY&&!A.o)A.hal=0;A.o=o.plY;A.hal=(A.hal??1)+A.d*1.9
  c.save();if(!sakin()&&o.water>.72&&!o.son)c.translate(sin(t*60)*2,0);kare(o.son==='ok'?'po5':o.son?'po6':'po'+(o.water<.32?1:o.water<.55?2:o.water<.76?3:4));c.restore()
  if(!o.son){if(A.hal<1)for(let i=0;i<2;i++){const k=kis(A.hal-i*.2);if(k){c.beginPath();c.ellipse(378,318,60+44*k,26+20*k,0,0,TAU);c.strokeStyle=`rgba(255,255,255,${.6*(1-k)})`;c.lineWidth=5*(1-k)+1;c.stroke()}}
   const a=A.y>.55;c.save();if(a){c.translate(378,300);c.scale(.84,.84);c.translate(-380,-330)}c.drawImage(I[a?'po_asagi':'po_yukari'].i,-6,-4+(a?(1-A.y)*-26:A.y*44),W+12,H+8);c.restore()
   R.tus('W',300,34,.85,o.lastK!=='KeyW',o.lastK==='KeyW');R.tus('S',460,34,.85,o.lastK!=='KeyS',o.lastK==='KeyS')}
  R.dikey(40,80,30,290,o.press,.98,1,'Basınç',YESIL);R.dikey(W-94,80,30,290,o.water,0,.75,'Su',o.water>.75?KIRMIZI:MAVI)}
 // ═ DUŞ: {mix,temp,lo,hi,comfort (0..1),dirt:[{x,y,a}],cur:{x,y,down},son}   kir yerleri KIR'dan
 R.dus=o=>{adim();const T=o.temp;c.save();if(!sakin()&&T<o.lo-.2&&!o.son)c.translate(sin(t*55)*2.5,0);kare(o.son==='ok'?'du5':T<o.lo-.2?'du0':T<o.lo?'du1':T<=o.hi?'du2':T<o.hi+.2?'du3':'du4');c.restore()
  for(const d of o.dirt)if(d.a>0)res('p_camur',d.x,d.y,74,undefined,min(1,d.a*1.3),(d.x*7+d.y)%6)
  if(o.son!=='ok'){c.lineCap='round';c.lineWidth=3;c.strokeStyle=T>o.hi?'#ffd9c8aa':T<o.lo?'#9fd4ffcc':'#d8f3ffbb';c.beginPath();for(let i=0;i<46;i++){const u=(i*.618)%1-.5,k=(t*2.1+i*.137)%1,y=52+k*400,x=380+u*(70+k*190);c.moveTo(x,y);c.lineTo(x+u*8,y+16)}c.stroke()}
  if(T>o.hi)for(let i=0;i<5;i++){const k=(t*.35+i*.2)%1;c.beginPath();c.arc(230+i*75+sin(t+i*2)*18,430-k*380,26+k*44,0,TAU);c.fillStyle=`rgba(255,255,255,${.34*sin(k*PI)*kis((T-o.hi)/.2)})`;c.fill()}
  if(o.cur?.down)res('p_kopuk',o.cur.x+sin(t*30)*4,o.cur.y,92,undefined,.95,sin(t*18)*.2)
  R.dikey(40,60,32,310,T,o.lo,o.hi,'Sıcaklık',T>o.hi?KIRMIZI:T<o.lo?MAVI:YESIL);R.yatay(W/2+110,38,220,16,o.comfort,null,null,'Konfor')
  const kx=W-104,ky=250;c.lineWidth=12;c.lineCap='butt';for(const [a,b,r] of [[-1.25,-.1,'#3a9be8'],[.1,1.25,'#ff4a3d']]){c.beginPath();c.arc(kx,ky,72,a-PI/2,b-PI/2);c.strokeStyle=r;c.stroke()}
  c.save();c.translate(kx,ky);c.rotate((o.mix-.5)*2.4);c.drawImage(I.du_kol.i,-75,-75,150,150);c.restore();R.tus('A',kx-46,ky+88,.72);R.tus('D',kx+46,ky+88,.72)}
 // ═ SARMA: {st,pull,grab,speed,seg:[0..1.35],tip:{x,y,held},roll,tight,lastKey,tongue,gum:{a,b},tries,cur,P}
 R.sarma=o=>{adim();const P=o.P,cy=P.y+P.h/2,cx=P.x+P.w/2;c.drawImage(I.sa_masa.i,0,0,W,H)
  const kg=(a=1)=>res('sa_kagit',cx,cy,P.w*2.8/2.6,undefined,a),tut=(v,i,x)=>{if(v>.03)res('sa_tutu'+i%3,x,cy-3,34+34*min(1.2,v),undefined,kis(v*2.2),i*1.3)}
  if(o.st===0){c.fillStyle='#17181c66';c.fillRect(0,0,W,H);res('sa_defter',cx,330,380);c.save();c.beginPath();c.rect(0,0,W,352);c.clip();c.drawImage(I.sa_kagit.i,cx-148,286-o.pull,296,82);c.restore()
   if(!o.grab){const k=(t*.8)%1;c.globalAlpha=sin(k*PI);c.strokeStyle=YESIL;c.lineWidth=7;c.lineCap=c.lineJoin='round';const y=250-o.pull-k*60;c.beginPath();c.moveTo(cx-22,y+16);c.lineTo(cx,y-6);c.lineTo(cx+22,y+16);c.stroke();c.globalAlpha=1}
   R.yatay(cx-130,46,260,16,abs(o.speed)/900,0,.7,'Çekiş hızı')}
  if(o.st===1||o.st===2){kg();const n=o.seg.length,w=P.w/n;o.seg.forEach((v,i)=>tut(v,i,P.x+w*(i+.5)));if(o.st===1){o.seg.forEach((v,i)=>{const x=P.x+w*i+5,y=P.y+P.h+22;c.beginPath();c.roundRect(x,y,w-10,10,5);c.fillStyle='#17181cb0';c.fill();c.beginPath();c.roundRect(x,y,max(10,(w-10)*kis(v)),10,5);c.fillStyle=v>1.15?KIRMIZI:v>=.6?YESIL:'#c9b48a';c.fill()});res('sa_tutu0',o.cur.x,o.cur.y-16-(o.cur.down?abs(sin(t*20))*5:0),84,undefined,1,sin(t*9)*.15)}
   else{c.save();c.strokeStyle=YESIL;c.lineWidth=4;c.setLineDash([8,6]);c.lineDashOffset=-t*24;c.beginPath();c.roundRect(P.x-4,cy-26,56,52,10);c.stroke();c.restore();res('sa_filtre',o.tip.x,o.tip.y-(o.tip.held?6:0),78,undefined,1,o.tip.held?sin(t*8)*.06:0)}}
  if(o.st===3){const i=o.roll<.28?0:o.roll<.55?1:o.roll<.82?2:3;A.r=(A.r??0)+((o.lastKey==='KeyA'?-1:1)-(A.r??0))*(1-Math.exp(-A.d*14));res('sa_rulo'+i,cx,cy+A.r*5,P.w*2.8/2.6,undefined,1,A.r*.008);R.tus('A',cx-60,90,1,o.lastKey!=='KeyA',o.lastKey==='KeyA');R.tus('D',cx+60,90,1,o.lastKey!=='KeyD',o.lastKey==='KeyD');R.yatay(cx-200,340,400,18,o.tight,.25,.75,'Sıkılık');R.yatay(cx-200,396,400,12,o.roll,null,null,'Sarım')}
  if(o.st>4){A.s=(A.s||0)+A.d;const z=A.s;res('sa_rulo3',cx,cy-18*yum(kis(z/.3)),P.w*2.8/2.6*(1+.06*sin(kis(z/.4)*PI)),undefined,1,z<.5?sin(z*40)*.03*(1-z*2):0)}
  if(o.st===4){res('sa_rulo3',cx,cy,P.w*2.8/2.6);const x0=cx-250,a=x0+500*o.gum.a,b=x0+500*o.gum.b;c.fillStyle='#a7e03a59';c.beginPath();c.roundRect(a,cy-34,b-a,68,10);c.fill();c.strokeStyle=YESIL;c.lineWidth=4;c.stroke();res('sa_dil',x0+500*o.tongue,cy-78+4*sin(t*11),104);yazi('Hak '+o.tries,cx,cy+72,20)}}
 return Object.assign(R,{yukle,hazir,basla})
}
