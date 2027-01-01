
import * as T from './three.js'
import {net} from './net.js'
import {dk} from './dokun.js'
import {MASA,keceYazi} from './gmasa.js'
import {tas,fis,resimAl} from './mtas.js'
import {zarAt,zarKare} from './zarfizik.js'
import {masaFx} from './masafx.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
// ═══════════════ v22 oyun masası ═══════════════
// Kameriyedeki altı kişilik masa. Oyunlar eklentidir: registerTableGame({...}) ile gelir, masa kodu değişmez.
// Kuralları odayı kuran oyuncunun tarayıcısı yürütür; herkese yalnız kendi görmesi gerekeni yollar (view). Kapalı kartlar ağa çıkmaz.
// v28 ekleri (hepsi isteğe bağlı):
//  turn(S)      dizi dönerse hepsi aynı anda beklenir (kart atma, takas cevabı, gemi dizme). Süre ortaktır.
//  sure(S,p)    bu bekleyiş kaç saniye; yoksa time, o da yoksa 30.
//  tik(S,dt,api)yönetici her karede çağırır, true dönerse durum yayılır (araya girme penceresi, botların tepkisi).
//  bot(...)     'dusun' dönerse sonraki karede yeniden çağrılır.
//  izle:1       fazla oturanlar oyunu izler (p=-1).   uzun:1  masa boşalırsa oyun 10 dakika bekler.
//  yuz(g,f,W,H) oyunun kendi kart yüzü; f=null kartın sırtı. Eldeki kartlar {id,f} olur, legal ve play id ile çalışır.
//  kam:[yükseklik,uzaklık,açı,ileri,…,[6] dik telefonda tahta enine sığsın diye geri çekilme]  bu oyuna özel bakış.
//  hud(v,{me,sec}) ve table(v,{...,sec}): sec yerel seçimdir, hamlesi {yerel:x} olan düğme ya da nokta değiştirir, ağa çıkmaz.
//  hud().log    son olaylar, yazı dizisi.   spots: {orta:[x,z]|x,z, r, m, t:'halka'|'dolu'|'kare'|'kenar', renk, o, h, en, boy, a, gizli}
//  hud().panel içinde <button data-m='{hamle}'> çalışır.
//  Hamleler numaralıdır: çift tıklama ya da yeniden gönderme bir işi iki kez yapmaz. {kal:1} taşıyan hamleler art arda verilebilir.
//  api.left() kalan süre, api.ekle(sn) uzatır, api.galip(p,oyun) en az iki insanın bitirdiği oyunda galibiyet yazar.
// v43 ekleri:
//  olay(S,{t,...})  olan biteni S.ol içine numarayla yazar; view bunu ol olarak verir (gizli bilgi yalnız ilgilisine).
//  olay(e,{v,fx,L,me,dl,serit,live})  masa görmediği olayı bir kez oynatır. dl: zar durana kadar bekleme (sn).
//  yukle() modelleri indirir, true dönerse parçalar yeniden kurulur. kare(dt,live,acik) her karede. zarModeli() kendi zarı.
//  kart parçası: cev açılarak iner, cer çerçeve rengi, kar karartılmış, don dönerek gelir. olay(e,{parca}) uçurmak için aynı kartı kurar.
//  bekle(e,v) saniye verirse parçalar o olay bitene kadar eski yerinde kalır. parça yat:1 yavaşça devrilir.
//  hareket(q,{sure,dl,yuk,egik,son}) taşı kaldırıp götürür, devir(q,{dl,yon}) devirip yerine zıplatır.
//  {t:'die',v,atis:{no,i,s:[..],aci}}  gerçek zar atışı. hud().teklif süreli kart: {ad,renk,al,ver,not,btn}. spots[].ip üstüne gelince yazı.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,floor,round,exp,atan2}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,SEATS=6,TURN=30
export const GAMES=new Map(),byTurn=[]
export function registerTableGame(d){for(const k of ['id','name','min','max','setup','view','turn','act'])if(d[k]===undefined)throw Error('Masa oyunu eksik alan: '+k);GAMES.set(d.id,d);for(const f of byTurn)f(d);return d}
// ── kart yardımcıları: 'AS' as maça, 'TD' karo on
export const SUITS='SHDC',RANKS='23456789TJQKA',SYM={S:'♠',H:'♥',D:'♦',C:'♣'},rk=c=>RANKS.indexOf(c[0])+2,red=c=>c[1]==='H'||c[1]==='D',rl=c=>c[0]==='T'?'10':{J:'V',Q:'K',K:'P'}[0]||c[0]
export const deck=()=>{const L=[];for(const s of SUITS)for(const r of RANKS)L.push(r+s);return L}
export const shuffle=(L,r=rnd)=>{for(let i=L.length-1;i>0;i--){const j=floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L}
export const gunluk=(S,t)=>{(S.log=S.log||[]).push(t);if(S.log.length>6)S.log.shift()}
export const olay=(S,e)=>{S.on=(S.on||0)+1;S.ol=[...(S.ol||[]),{...e,n:S.on}].slice(-6)}
export const sortHand=(L,koz='')=>[...L].sort((a,b)=>('SHCD'.indexOf(a[1])-(a[1]===koz?9:0))-('SHCD'.indexOf(b[1])-(b[1]===koz?9:0))||rk(b)-rk(a))
const LAB={T:'10',J:'J',Q:'Q',K:'K',A:'A'},lab=c=>LAB[c[0]]||c[0]
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export function makeMasa(ctx){
 const {bank,scene,notify,icon,scores,P}=ctx,C={x:MASA.x+1000,y:MASA.y,z:MASA.z+1000},me=()=>net.mode?net.pid:'ben',isHost=()=>!net.mode||net.host
 // ═════ yönetici tarafı
 let S=null
 const fresh=()=>({s:Array(SEATS).fill(null),sel:GAMES.keys().next().value,opt:{},run:null,n:0})
 const BOTN=['Kapıcı Rıza','Selin','Hayri Dayı','Ece','Bakkal Nuri','Yasemin','Şükrü','Defne']
 const newBot=()=>{const used=new Set(S.s.filter(Boolean).map(q=>q.name));return {id:'bot'+floor(rnd()*1e6),name:shuffle(BOTN.filter(n=>!used.has(n)))[0]||'Bot',bot:1}}
 const opts=d=>Object.fromEntries((d.options||[]).map(o=>[o.k,S.opt[d.id+'.'+o.k]??o.v[o.d||0][0]]))
 const humans=()=>S.s.filter(q=>q&&!q.bot)
 function op(from,o){if(!S)S=fresh();const i=S.s.findIndex(q=>q?.id===from),R=S.run
  if(o.k==='bak')return share(from)
  if(o.k==='otur'){const n=o.i|0,q=S.s[n];if(n<0||n>=SEATS)return;if(q&&!q.bot&&q.id!==from)return tell(from,'Bu yerde biri oturuyor. Başka bir sandalyeye geç.');S.don=0;if(i>=0&&i!==n)out(i);S.s[n]={id:from,name:String(o.n||'Oyuncu').slice(0,16)};if(R){const p=R.ids.indexOf(n);if(p>=0)R.d.rename?.(R.st,p,S.s[n].name,false)}return share()}
  if(i<0)return
  if(o.k==='kalk'){out(i);return share()}
  if(o.k==='hamle'){const A=S.ak=S.ak||{},p=R?R.ids.indexOf(i):-1;if(o.i){if(o.i<=A[from])return share(from);A[from]=o.i}if(p<0||!move(p,o.m))share(from,o.i);return}
  if(o.k==='bitir'){if(R)S.run=null;for(let j=0;j<SEATS;j++)if(S.s[j]?.bot)S.s[j]=null;return share()}
  if(R)return
  if(o.k==='sec'&&GAMES.has(o.v))S.sel=o.v
  else if(o.k==='ayar')S.opt[S.sel+'.'+o.a]=o.v
  else if(o.k==='bot'){const n=o.i|0;S.s[n]=S.s[n]?.bot?null:S.s[n]||newBot()}
  else if(o.k==='basla')return begin(from)
  share()}
 function out(i){const q=S.s[i],R=S.run;if(!q)return;if(S.ak)delete S.ak[q.id];const p=R?R.ids.indexOf(i):-1;if(p>=0&&humans().length>1){S.s[i]={...newBot()};R.d.rename?.(R.st,p,S.s[i].name,true)}else if(p>=0&&R.d.uzun&&!R.d.over?.(R.st)){S.s[i]={...newBot(),name:q.name};S.don=600}else S.s[i]=null;if(!humans().length&&!S.don){S.run=null;S.s.fill(null)}}
 function begin(from){const d=GAMES.get(S.sel);let n=S.s.filter(Boolean).length;if(n>d.max){for(let j=SEATS-1;j>=0&&n>d.max;j--)if(S.s[j]?.bot){S.s[j]=null;n--}if(n>d.max&&!d.izle)return tell(from,d.name+' en çok '+d.max+' kişiyle oynanır.')}
  // eksik yerlere bot: önce boşluğu en büyük yere
  while(n<d.min){let b=-1,bg=-1;for(let j=0;j<SEATS;j++)if(!S.s[j]){let g=9;for(let k=0;k<SEATS;k++)if(S.s[k]){const e=abs(k-j);g=min(g,e,SEATS-e)}if(g>bg){bg=g;b=j}}S.s[b]=newBot();n++}
  let ids=S.s.map((q,j)=>q?j:-1).filter(j=>j>=0);if(ids.length>d.max){const b=S.s.findIndex(q=>q?.id===from);ids=[b,...ids.filter(j=>j!==b)].slice(0,d.max).sort((a,b)=>a-b)}const R={d,ids,opt:opts(d),st:null,t:0,left:TURN,think:0,who:-1,whos:[],th:{}};S.run=R;R.st=d.setup({n:ids.length,names:ids.map(j=>S.s[j].name),bots:ids.map(j=>!!S.s[j].bot),opt:R.opt,rnd});sfx('kartkar');settle();share()}
 const api={rnd,left:()=>S.run?.left||0,enaz:n=>{if(S.run)S.run.left=max(S.run.left,n)},ekle:(n,m=180)=>{if(S.run)S.run.left=min(max(m,S.run.left),S.run.left+n)},galip:(p,g)=>{const R=S.run;if(R&&R.ids.filter(i=>S.s[i]&&!S.s[i].bot).length>1)api.score(p,g,1,1)},sfx:n=>sfx(n),score:(p,g,v,t)=>{const q=S.run&&S.s[S.run.ids[p]];if(!q||q.bot)return;if(q.id===me())scores.submit(g,v,t??v);else net.send('mp',{g,v,t:t??v},q.id)}}
 function move(p,m){const R=S.run;try{if(R.d.act(R.st,p,m,api)===false)return false}catch(e){console.error('masa',R.d.id,e);return false}settle();share();return true}
 function settle(){const R=S.run;if(!R)return;const t=R.st.wait>0?-1:R.d.turn(R.st),W=[].concat(t).filter(p=>p>=0),k=R.st.turnKey+'|'+(Array.isArray(t)?'*':t);R.whos=W;R.who=W.length?W[0]:-1;if(k!==R.key){R.key=k;R.left=R.tt=R.d.sure?.(R.st,R.who)||R.d.time||TURN;R.th={}}}
 function hostTick(dt){if(!S)return;if(net.mode){for(let i=0;i<SEATS;i++){const q=S.s[i];if(q&&!q.bot&&q.id!==me()&&!ctx.team().peers.has(q.id)){out(i);share()}}}
  if(S.don>0){S.don-=dt;if(S.don<=0){S.don=0;S.run=null;S.s.fill(null);share()}return}
  const R=S.run;if(!R)return;if(R.d.tik){let c=false;try{c=R.d.tik(R.st,dt,api)}catch(e){console.error('masa',e)}if(c){settle();share()}}
  if(R.st.wait>0){R.st.wait-=dt;if(R.st.wait<=0){R.st.wait=0;try{R.d.next?.(R.st,api)}catch(e){console.error('masa',e)}settle();share()}return}
  if(R.d.over?.(R.st)){return}
  if(!R.whos.length)return;R.left-=dt
  for(const p of [...R.whos]){const q=S.s[R.ids[p]];if(q&&!q.bot&&R.left>0)continue
   R.th[p]=(R.th[p]??.7+rnd()*1.1)-dt;if(R.th[p]>0&&R.left>0)continue
   let ok=false;try{const m=q&&!q.bot&&R.d.auto?R.d.auto(R.st,p):R.d.bot(R.d.view(R.st,p),p,api);if(m==='dusun'){R.th[p]=0;continue}R.th[p]=.6+rnd();ok=move(p,m)}catch(e){console.error('masa botu',e)}
   if(ok){R.stuck=0;break}R.stuck=(R.stuck||0)+1;R.th[p]=.3;R.left=max(R.left,1);if(R.stuck>6){const m=R.d.auto?.(R.st,p);R.stuck=0;if(m)move(p,m)}}}
 const viewFor=pid=>{const R=S.run,i=S.s.findIndex(q=>q?.id===pid),p=R?R.ids.indexOf(i):-1;return {s:S.s.map(q=>q&&{id:q.id,name:q.name,bot:q.bot?1:0}),sel:S.sel,opt:S.opt,n:S.n,ak:S.ak?.[pid]||0,run:R?{id:R.d.id,ids:R.ids,p,who:R.who,bk:R.whos,tt:R.tt||TURN,left:round(R.left),v:R.d.view(R.st,p)}:null}}
 const tell=(pid,t)=>pid===me()?notify(t,2200):net.send('mn',t,pid)
 let beat=0
 const sakla=()=>{if(!net.odada||!net.host)return;const R=S?.run;net.sakla('masa',S&&S.s.some(Boolean)?{...S,run:R&&{...R,d:R.d.id}}:null)}
 net.on('_yonetici',()=>{S=null;if(!net.host)return;const k=net.kasa.masa;if(!k)return;S=structuredClone(k);const d=S.run&&GAMES.get(S.run.d);if(d)S.run.d=d;else S.run=null;share()})
 net.on('_bitti',()=>{S=V=null;yol=[];benim=false;refresh();draw()})
 function share(only,red){if(!S)return;const gor=pid=>red?{...viewFor(pid),red}:viewFor(pid);if(!only)S.n++;if(net.mode)for(const [pid,q] of ctx.team().peers)if(!q.bot&&(!only||only===pid))net.send('ms',gor(pid),pid);if(!only)sakla();if(!only||only===me())got(structuredClone(gor(me())))}
 function sfx(n){if(net.mode)net.send('mf',n);play(n)}
 net.on('mo',(o,from)=>{if(net.host)op(from,o)});net.on('ms',(v,from)=>{if(!net.host&&from===net.yonetici)got(v)});// nabız: durum değişmediyse yalnız sıra numarası gider, kaçıran yeniden ister
 net.on('mb',(d,from)=>{if(net.host||from!==net.yonetici)return;if(V?.n===d.n){recv=performance.now();if(V.run)V.run.left=d.l}else if(seatI>=0||ctx.inG())ask({k:'bak'})});net.on('mn',t=>notify(t,2200));net.on('mf',n=>{if(!net.host)play(n)});net.on('mp',d=>scores.submit(d.g,d.v,d.t))
 const ask=o=>{if(isHost())op(me(),o);else net.send('mo',o,net.yonetici)}
 const play=n=>{const d=hypot(P.x-C.x,P.z-C.z);if(ctx.inG()&&d<26)bank.play(n,{vol:.75/(1+d*.12)})}
 // ═════ görünen durum
 let V=null,mode='',seatI=-1,lookT=0,recv=0
 // gönderilip yanıtı beklenen hamleler. Yanıt gelmezse (bağlantı, yönetici değişimi) aynı numarayla yeniden gider
 let yol=[],no=0,sonT=0,oturT=0,benim=false
 function got(v){V=v;recv=performance.now();if(v.red&&yol.some(q=>q.i===v.red))bank.play('ui_error_004',{vol:.3});if(yol.length){yol=yol.filter(q=>q.i>(v.ak||0));if(!yol.length)for(const e of el.querySelectorAll('.gidiyor'))e.classList.remove('gidiyor')}const Y=yeniOlay(v),bk=max(0,...Y.map(e=>GAMES.get(v.run.id).bekle?.(e,v.run.v)||0));if(bekZ){clearTimeout(bekZ);bekZ=0}if(bk){oynat(Y);gecT=performance.now()+bk*1000;bekZ=setTimeout(()=>{bekZ=0;refresh();draw()},bk*1000)}else{refresh();if(Y.length)oynat(Y)}draw()
  const R=v.run,b=!!R&&seatI>=0&&R.p>=0&&(R.bk||[]).includes(R.p);if(b&&!benim){if(mode==='masa')bank.play('ui_pluck_001',{vol:.4});else{bank.play('ui_pluck_001',{vol:.6});notify('Masada sıra sende.',2600)}}benim=b
  if(net.mode&&!net.host&&seatI>=0&&mySeat()<0&&(!v.s[seatI]||v.s[seatI].bot)&&recv-oturT>2000){oturT=recv;ask({k:'otur',i:seatI,n:ctx.name()})}}
 function yolBak(){if(!yol.length)return;const t=performance.now();if(t-yol[0].t<2500)return;if(++yol[0].s>5){yol=[];for(const e of el.querySelectorAll('.gidiyor'))e.classList.remove('gidiyor');notify('Hamle gitmedi. Yeniden dene.',2200);return ask({k:'bak'})}for(const q of [...yol]){q.t=t;ask({k:'hamle',m:q.m,i:q.i})}}
 // ═════ olaylar: görülmemiş olan bir kez oynar, sonradan gelen eskileri oynatmaz
 let bekZ=0,gorN=-1,gorK='',zarS=0,gecT=0,gecZ=0
 function yeniOlay(v){const R=v.run,O=R?.v.ol||[],k=R?R.id+R.ids:'',m=O.length?O[O.length-1].n:0;if(k!==gorK||gorN<0){gorK=k;gorN=k?m:-1;return []}if(m<gorN)gorN=0;const Y=O.filter(e=>e.n>gorN);gorN=m;return root.visible?Y.slice(-4):[]}
 // ağırlığı olan taşıma: kalkar, eğilir, oturur
 const hareket=(q,{sure=.45,dl=0,yuk=.02,egik=.14,son}={})=>{const a=q.o.position.clone();q.yolda=0;q.har={t:-dl,fn(t){const o=q.o,k=min(1,max(0,t/(fx.az()?.2:sure))),e=k<.5?2*k*k:1-(2-2*k)**2/2,T_=q.T,dx=T_.x-a.x,dz=T_.z-a.z,d=hypot(dx,dz)||1;o.position.set(a.x+dx*e,a.y+(T_.y-a.y)*e+sin(pi*min(1,k*1.02))*yuk,a.z+dz*e);q.r=T_.r;const w=t>sure?exp(-(t-sure)*13)*.05*sin((t-sure)*46):-sin(pi*2*k)*egik;o.quaternion.setFromAxisAngle(hv.set(dz/d,0,-dx/d),w).multiply(hq.setFromAxisAngle(hu,T_.r));o.scale.setScalar(T_.s);if(k>=1&&son){const f=son;son=null;f(T_)}return t>=sure+.3}}}
 const hv=new T.Vector3(),hu=new T.Vector3(0,1,0),hq=new T.Quaternion()
 const devir=(q,{dl=0,yon=[1,0],r=.022,son}={})=>{const a=q.o.position.clone(),s0=q.o.scale.x,r0=q.r;q.yolda=0;q.har={t:-dl,fn(t){if(t<0)return false;const o=q.o,T_=q.T,f=min(1,t/.42),aci=1.45*(f<1?f**2.3:1-.10*exp(-(t-.42)*9)*abs(sin((t-.42)*17))),k=min(1,max(0,(t-.62)/.5)),e=k<.5?2*k*k:1-(2-2*k)**2/2,A=aci*(1-e),ka=.05*min(1,t/.42);if(t>.42&&son){son();son=null}o.position.set(a.x+yon[0]*ka+(T_.x-a.x-yon[0]*ka)*e,a.y+sin(A)*r+(T_.y-a.y)*e+sin(pi*k)*.07,a.z+yon[1]*ka+(T_.z-a.z-yon[1]*ka)*e);o.quaternion.setFromAxisAngle(hv.set(yon[1],0,-yon[0]),A).multiply(hq.setFromAxisAngle(hu,r0+(T_.r-r0)*e));o.scale.setScalar(s0+(T_.s-s0)*e);if(k>=1)q.r=T_.r;return k>=1}}}
 function oynat(Y){const R=V.run,d=GAMES.get(R.id);let dl=0;if(zarS>0){dl=zarS;gecT=performance.now()+dl*1000;zarS=0}for(const e of Y)try{d.olay?.(e,{v:R.v,fx,L,me:R.p,dl,serit,live,bank:play,parca:p=>build(p,d),hareket,devir,sec})}catch(x){console.error('masa olayı',x)}}
 const mySeat=()=>V?V.s.findIndex(q=>q?.id===me()):-1
 // masa düzeni: koltuk açısı a; r merkeze uzaklık, yan sağa kayma. Koordinat masa merkezine göre metre
 const ang=i=>i/SEATS*pi*2,L={n:SEATS,seat:p=>ang(V.run.ids[p]),at(p,r,yan=0){const a=ang(V.run.ids[p]);return {x:sin(a)*r+cos(a)*yan,z:cos(a)*r-sin(a)*yan,r:a}},get me(){const p=V.run?.p??-1;return p>=0?ang(V.run.ids[p]):seatI>=0?ang(seatI):0},
  // merkezdeki ortak alan: bana dönük
  mid(x,z){const a=L.me;return {x:sin(a)*z+cos(a)*x,z:cos(a)*z-sin(a)*x,r:a}},R:.86}
 // ── parçalar
 const root=new T.Group();root.name='masa-oyunu';root.position.set(C.x,C.y,C.z);scene.add(root);root.visible=false
 const fx=masaFx(root,(n,o)=>{if(ctx.inG()&&hypot(P.x-C.x,P.z-C.z)<14)bank.play(n,o)})
 const CW=.082,CH=.115,atlas=(()=>{const W=160,H=224,c=document.createElement('canvas');c.width=W*13;c.height=H*5;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle'
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){const s=SUITS[j],r=RANKS[i],x=i*W,y=j*H,k=s==='H'||s==='D'?'#c81f2e':'#16181d',l=LAB[r]||r;g.fillStyle='#fdfcf7';g.fillRect(x,y,W,H);g.fillStyle=k;const cr=()=>{g.font='800 44px Outfit, Arial';g.fillText(l,x+26,y+30);g.font='38px serif';g.fillText(SYM[s],x+26,y+68)};cr();g.save();g.translate(x*2+W,y*2+H);g.rotate(pi);cr();g.restore()
   if(/[JQK]/.test(r)){g.strokeStyle=k;g.lineWidth=3;g.strokeRect(x+48,y+36,W-96,H-72);g.globalAlpha=.10;g.fillRect(x+48,y+36,W-96,H-72);g.globalAlpha=1;g.font='900 76px Georgia, serif';g.fillText(l,x+W/2,y+H/2-10);g.font='34px serif';g.fillText(SYM[s],x+W/2,y+H/2+46);g.beginPath();const cx=x+W/2,cy=y+58;g.moveTo(cx-20,cy+8);g.lineTo(cx-22,cy-10);g.lineTo(cx-9,cy);g.lineTo(cx,cy-15);g.lineTo(cx+9,cy);g.lineTo(cx+22,cy-10);g.lineTo(cx+20,cy+8);g.closePath();g.fill()}
   else{g.font=(r==='A'?'104':'86')+'px serif';g.fillText(SYM[s],x+W/2,y+H/2+6)}}
  {const y=H*4;g.fillStyle='#16324f';g.fillRect(0,y,W,H);g.strokeStyle='#e8c35a';g.lineWidth=5;g.strokeRect(10,y+10,W-20,H-20);g.lineWidth=1.6;g.save();g.beginPath();g.rect(16,y+16,W-32,H-32);g.clip();for(let i=-H;i<W+H;i+=15){g.beginPath();g.moveTo(i,y);g.lineTo(i+H,y+H);g.moveTo(i+H,y);g.lineTo(i,y+H);g.stroke()}g.restore();g.fillStyle='#16324f';g.beginPath();g.arc(W/2,y+H/2,34,0,7);g.fill();g.strokeStyle='#e8c35a';g.lineWidth=4;g.stroke();g.fillStyle='#e8c35a';g.font='900 38px Outfit, Arial';g.fillText('G',W/2,y+H/2+2)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return {t,W:1/13,H:1/5}})()
 // iskambil resmi çizimle aynı göz düzeninde: inince doku ve eldeki kartlar birlikte değişir
 let isk='',iskS=null;const iskYukle=()=>iskS||(iskS=resimAl('masa/iskambil.webp').then(i=>{if(!i){iskS=null;return}atlas.t.dispose();atlas.t.image=i;atlas.t.anisotropy=8;atlas.t.needsUpdate=true;isk=i.src;el.style.setProperty('--isk','url('+isk+')');cache.delete('.mHand');draw()}))
 const cardM=new T.MeshStandardMaterial({map:atlas.t,roughness:.42,envMapIntensity:.35}),edgeM=new T.MeshStandardMaterial({color:'#efece2',roughness:.7}),shape=(()=>{const s=new T.Shape(),w=CW/2,h=CH/2,r=.007;s.moveTo(-w+r,-h);s.lineTo(w-r,-h);s.quadraticCurveTo(w,-h,w,-h+r);s.lineTo(w,h-r);s.quadraticCurveTo(w,h,w-r,h);s.lineTo(-w+r,h);s.quadraticCurveTo(-w,h,-w,h-r);s.lineTo(-w,-h+r);s.quadraticCurveTo(-w,-h,-w+r,-h);return s})(),faceG=new Map()
 const face=(i,j,back)=>{const k=i+','+j;if(faceG.has(k))return faceG.get(k);const g=new T.ShapeGeometry(shape,4),p=g.attributes.position,u=g.attributes.uv;for(let n=0;n<p.count;n++)u.setXY(n,(i+.5+p.getX(n)/CW)*atlas.W,1-(j+.5-p.getY(n)/CH)*atlas.H);g.rotateX(-pi/2);if(back){g.rotateZ(pi)}g.translate(0,back?-.0004:.0004,0);g.userData.ortak=true;faceG.set(k,g);return g}
 const yuzler=new Map(),duzG=(()=>{const g=new T.ShapeGeometry(shape,4),p=g.attributes.position,u=g.attributes.uv;for(let n=0;n<p.count;n++)u.setXY(n,p.getX(n)/CW+.5,p.getY(n)/CH+.5);g.rotateX(-pi/2);g.userData.ortak=true;const b=g.clone();b.rotateZ(pi);b.translate(0,-.0004,0);b.userData.ortak=true;return [g,b]})()
 const yuz=(d,f)=>{const k=d.id+'|'+(f??'');let y=yuzler.get(k);if(!y){const c=document.createElement('canvas'),z=d.yuzK||1;c.width=256*z;c.height=360*z;const g=c.getContext('2d');g.scale(z,z);d.yuz(g,f??null,256,360);yuzler.set(k,y={c,url:'',m:null})}return y}
 const yuzUrl=(d,f)=>{const u=d.yuzRes?.(f);if(u)return u;const y=yuz(d,f);return y.url||(y.url=y.c.toDataURL('image/webp',.92))},yuzM=(d,f)=>{const y=yuz(d,f);if(!y.m){const t=new T.CanvasTexture(y.c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;y.m=new T.MeshStandardMaterial({map:t,roughness:.45,envMapIntensity:.35});y.m.userData.ortak=true}return y.m}
 const ozel=(d,p)=>{const g=new T.Group(),a=new T.Mesh(duzG[0],yuzM(d,p.f)),b=new T.Mesh(duzG[1],yuzM(d,null));a.castShadow=true;a.receiveShadow=b.receiveShadow=true;a.userData.f=p.f;g.add(a,b);return g}
 function card(f){const g=new T.Group(),a=new T.Mesh(f?face(RANKS.indexOf(f[0]),SUITS.indexOf(f[1])):face(0,4),cardM),b=new T.Mesh((()=>{const k='sirt';if(!faceG.has(k)){const q=face(0,4).clone();q.rotateZ(pi);q.translate(0,-.0004,0);faceG.set(k,q)}return faceG.get(k)})(),cardM);a.castShadow=true;a.receiveShadow=b.receiveShadow=true;g.add(a,b);g.userData.a=a;return g}
 const CHIP=[[1000,'#e3b341'],[500,'#7b3fb5'],[100,'#1c1d22'],[50,'#1f63c4'],[25,'#1d8a4a'],[10,'#c4283a'],[5,'#dfe3e8'],[1,'#f0a04a']],chipM=CHIP.map(([,k])=>[new T.MeshStandardMaterial({map:(()=>{const c=document.createElement('canvas');c.width=256;c.height=16;const g=c.getContext('2d');g.fillStyle=k;g.fillRect(0,0,256,16);g.fillStyle=k==='#dfe3e8'?'#2b4d8c':'#f7f4ea';for(let i=0;i<8;i++)g.fillRect(i*32,0,12,16);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),roughness:.5}),new T.MeshStandardMaterial({color:k,roughness:.5}),new T.MeshStandardMaterial({color:'#f4f0e4',roughness:.6})]),chipG=new T.CylinderGeometry(.021,.021,.0052,28,1,true),capG=new T.CircleGeometry(.021,28).rotateX(-pi/2),capI=new T.RingGeometry(.0105,.0145,28).rotateX(-pi/2);for(const g of [chipG,capG,capI])g.userData.ortak=true
 function chips(v){const g=new T.Group();let k=0,k3=0;for(let i=0;i<CHIP.length&&v>0&&k<5;i++){let n=floor(v/CHIP[i][0]);if(!n)continue;v-=n*CHIP[i][0];n=min(n,10);const x=(k%3)*.046-(k<3?0:-.023),z=-floor(k/3)*.041;for(let j=0;j<n;j++){const f=fis(CHIP[i][0]),m=f||new T.Mesh(chipG,chipM[i][0]);if(f){m.scale.setScalar(.01);m.position.set(x+(rnd()-.5)*.002,j*.0053,z+(rnd()-.5)*.002);m.rotation.y=rnd()*6;g.add(m);k3=1;continue}m.position.set(x+(rnd()-.5)*.002,.0026+j*.0053,z+(rnd()-.5)*.002);m.rotation.y=rnd()*6;m.castShadow=m.receiveShadow=true;g.add(m)}if(k3){k++;continue}const t=new T.Mesh(capG,chipM[i][1]),q=new T.Mesh(capI,chipM[i][2]);t.position.set(x,.0052+(n-1)*.0053,z);q.position.set(x,.0054+(n-1)*.0053,z);t.receiveShadow=true;g.add(t,q);k++}return g}
 const dieM=[1,2,3,4,5,6].map(n=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fbf8f0';g.fillRect(0,0,128,128);g.fillStyle=n===1?'#c81f2e':'#1a1b20';const D={1:[[64,64]],2:[[34,34],[94,94]],3:[[34,34],[64,64],[94,94]],4:[[34,34],[94,34],[34,94],[94,94]],5:[[34,34],[94,34],[64,64],[34,94],[94,94]],6:[[34,30],[94,30],[34,64],[94,64],[34,98],[94,98]]}[n];for(const [x,y] of D){g.beginPath();g.arc(x,y,n===1?17:12,0,7);g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,roughness:.35})})
 const die=v=>{const q={1:[1,6,2,5,3,4],2:[1,6,2,5,3,4]};const s=.034,o=7-v,r=[1,2,3,4,5,6].filter(n=>n!==v&&n!==o),m=new T.Mesh(new T.BoxGeometry(s,s,s),[dieM[r[0]-1],dieM[6-r[0]],dieM[v-1],dieM[o-1],dieM[r[1]-1],dieM[6-r[1]]]);m.position.y=s/2;m.castShadow=m.receiveShadow=true;const g=new T.Group();g.add(m);return g}
 // atılan zar: köşeleri yuvarlak, yüzleri sabit (üst 1, ön 2, sağ 3); üste gelen yüz atışın sonuna göre döndürülür
 let zarG=null;const atilan=(p,d)=>{const g=new T.Group();let m=d.zarModeli?.();if(!m){zarG||(zarG=Object.assign(new RoundedBoxGeometry(.034,.034,.034,3,.005),{userData:{ortak:true}}));m=new T.Mesh(zarG,[dieM[2],dieM[3],dieM[0],dieM[5],dieM[1],dieM[4]]);m.castShadow=m.receiveShadow=true}const k=new T.Group();k.add(m);k.quaternion.copy(atis(p,d).zar[p.atis.i].ic);g.add(k);return g}
 const atislar=new Map(),atis=(p,d)=>{const a=p.atis,k=d.id+a.no+'|'+a.s;let q=atislar.get(k);if(!q){if(atislar.size>8)atislar.clear();atislar.set(k,q=zarAt(a.no,a.s,a.aci||0))}return q},ZH=.62
 function text(p){const c=document.createElement('canvas'),g=c.getContext('2d'),f='800 64px Outfit, Arial';g.font=f;const w=Math.ceil(g.measureText(p.text).width)+24;c.width=w;c.height=84;g.font=f;g.textBaseline='middle';g.fillStyle=p.color||'#f3e6bf';g.fillText(p.text,12,44);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const h=p.size||.05,m=new T.Mesh(new T.PlaneGeometry(h*w/84,h).rotateX(-pi/2),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.y=.001;const G=new T.Group();G.add(m);return G}
 const disc=k=>{const g=new T.Group(),y=k.text==='D'&&tas('fisler','dagitici');if(y){y.scale.setScalar(.0105);g.add(y);return g}const m=new T.Mesh(new T.CylinderGeometry(.024,.024,.006,32),new T.MeshStandardMaterial({color:k.color||'#f6f3ea',roughness:.4}));m.position.y=.003;m.castShadow=true;g.add(m);if(k.text){const t=text({text:k.text,size:.03,color:'#16181d'});t.position.y=.0065;g.add(t)}return g}
 const susM=new Map(),sus=(g,p)=>{const ek=(c,o,s,y)=>{const k=c+o;if(!susM.has(k))susM.set(k,new T.MeshBasicMaterial({color:c,transparent:o<1,opacity:o,depthWrite:o===1,toneMapped:false}));const q=new T.Mesh(duzG[0],susM.get(k));q.scale.set(s,1,1+(s-1)*.72);q.position.y=y;g.add(q)};if(p.cer)ek(p.cer,1,1.09,-.0007);if(p.kar)ek('#0b0b0d',.55,1,.0007);return g}
 const build=(p,d)=>p.t==='card'?sus(d.yuz?ozel(d,p):card(p.f),p):p.t==='chips'?chips(p.v):p.t==='die'?p.atis?atilan(p,d):die(p.v):p.t==='text'?text(p):p.t==='disc'?disc(p):d.piece?.(p,T)||new T.Group()
 const live=new Map(),kill=o=>{o.removeFromParent();o.traverse(q=>{if(q.isMesh&&!q.geometry.userData.ortak){q.geometry.dispose();for(const m of [q.material].flat())if(m.map&&!m.userData.ortak&&m!==cardM&&!dieM.includes(m)&&!chipM.flat().includes(m)){m.map.dispose();m.dispose()}}})}
 const STD=new Set(['card','chips','die','text','disc']);let yuzId='',cizK='';
 function yenile(){for(const [,q] of live)kill(q.o);live.clear();yuzler.clear();refresh();cache.clear();draw()}
 // oyun seçilince iner, başlayınca hazır olur. Yetişmezse masa en çok 6 sn boş bekler, eski taşlar görünüp değişmez
 const bekliyor=d=>!!d?.ist&&!d.tam&&performance.now()<d.sonB
 function onYukle(d){if(!d?.yukle||d.ist)return;d.ist=1;const bit=()=>{if(d.tam)return;d.tam=1;if(V?.run?.id===d.id)yenile()};d.sonB=performance.now()+6000;setTimeout(()=>{if(!d.tam&&V?.run?.id===d.id)yenile()},6050);d.yukle().then(bit,bit)}
 function refresh(){const R=V?.run,d=R&&GAMES.get(R.id);let want=[];if(d&&!d.yuz&&want&&!d.piece)iskYukle();if(d)keceYazi.opacity=(d.yazi??1);onYukle(d);const ilk=cizK!==(R?R.id+R.ids:'');cizK=R?R.id+R.ids:'';if(ilk)fx.temizle();if(d&&d.id!==yuzId){if(yuzId)for(const [k,y] of yuzler)if(!k.startsWith(d.id+'|')){if(y.m){y.m.map.dispose();y.m.dispose()}yuzler.delete(k)}yuzId=d.id}{const b=bekliyor(d)&&mode==='masa';$('.mKur').hidden=!b;if(d&&!b)try{want=d.table?.(R.v,{me:R.p,n:R.ids.length,L,seats:R.ids,sec})||[]}catch(e){console.error('masa çizimi',e)}}
  const ids=new Set();for(const p of want){ids.add(p.id);const key=p.t+'|'+(p.f??'')+'|'+(p.v??'')+'|'+(p.text??'')+'|'+(p.color??'')+'|'+(p.k??'')+(p.cer?'|c'+p.cer:'')+(p.kar?'|kar':'')+(p.atis?'|'+p.atis.no:'');let q=live.get(p.id);const yeniZ=p.atis&&q?.key!==key;const T_={x:p.x||0,y:p.y||0,z:p.z||0,r:p.r||0,s:p.s||1,yat:p.yat||0,up:p.t==='card'&&!p.f?0:1}
   if(q&&q.key!==key){const o=build(p,d);o.position.copy(q.o.position);o.quaternion.copy(q.o.quaternion);root.add(o);kill(q.o);q.o=o;q.key=key;if(p.t==='card'&&!q.up&&p.f)q.fl=1;if(p.t==='die')q.fl=1.4;q.up=T_.up;q.T=T_}
   else if(!q){const o=build(p,d),f=p.from||{x:0,z:0};root.add(o);o.position.set(f.x,.05,f.z);q={o,key,T:T_,r:T_.r+(p.cev?0:p.don?3:p.t==='card'?1.2:0),fl:p.cev?1:0,up:T_.up,dl:p.dl||0};if(p.dl)o.visible=false;if(p.anlik){o.position.set(T_.x,T_.y,T_.z);q.r=T_.r}if(!p.anlik)q.yolda=1;q.kart=p.t==='card';live.set(p.id,q)}
   else{if(!p.anlik&&hypot(q.T.x-T_.x,q.T.z-T_.z)>.012)q.yolda=1;q.T=T_}
   q.oz=!STD.has(p.t);if(yeniZ){const a=atis(p,d);q=live.get(p.id);q.at={z:a.zar[p.atis.i],t:ilk?99:0,vur:p.atis.i?[]:[...a.vur]};if(!ilk)zarS=a.sure/ZH}}
  for(const [id,q] of live)if(!ids.has(id)){kill(q.o);live.delete(id)}
  spots=((d&&R&&seatI>=0?d.hud?.(R.v,{me:R.p,sec})?.spots:null)||[]).map(s=>{if(!s.orta)return {rot:0,...s};const q=L.mid(s.orta[0],s.orta[1]);return {...s,x:q.x,z:q.z,rot:q.r}});marks()}
 // tıklanabilir masa noktaları: Catan gibi tahta oyunları için
 let spots=[],hover=-1;const ringG=new T.RingGeometry(.026,.036,32).rotateX(-pi/2),ringM=[new T.MeshBasicMaterial({color:'#d4ff1e',transparent:true,opacity:.75,depthWrite:false}),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:1,depthWrite:false})],markR=new T.Group();root.add(markR)
 const plaka=new T.PlaneGeometry(1,1).rotateX(-pi/2),dolu=new T.CircleGeometry(.5,28).rotateX(-pi/2),markM=new Map(),mat=(k,o)=>{const q=k+o;if(!markM.has(q))markM.set(q,new T.MeshBasicMaterial({color:k,transparent:true,opacity:o,depthWrite:false}));return markM.get(q)}
 function marks(){while(markR.children.length)markR.remove(markR.children[0]);for(const s of spots){const t=s.t||'halka',r=s.r||.036,m=new T.Mesh(t==='halka'?ringG:t==='dolu'?dolu:plaka,s.renk||s.o||t!=='halka'?mat(s.renk||'#d4ff1e',s.o||.6):ringM[0]);m.position.set(s.x,(s.y||0)+.004,s.z);m.rotation.y=(s.rot||0)+(s.a||0);if(t==='halka')m.scale.setScalar(m.userData.k=r/.036);else m.scale.set(s.en||r*2,1,s.boy||r*2);m.visible=!s.gizli;m.userData.m=m.material;markR.add(m)}hover=-1}
 function hov(i){if(i===hover)return;const o=markR.children[hover],n=markR.children[i];if(o){o.material=o.userData.m;o.visible=!spots[hover]?.gizli}hover=i;if(n){n.material=ringM[1];n.visible=true;if(spots[i].t&&spots[i].t!=='halka')n.material=mat('#ffffff',.5)}{const q=$('.mIp'),t=spots[i]?.ip;q.hidden=!t;if(t)q.textContent=t}ctx.canvas.style.cursor=i>=0?'pointer':''}
 const ray=new T.Raycaster(),pl=new T.Plane(new T.Vector3(0,1,0),-C.y),hit=new T.Vector3(),nis=e=>ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),ctx.cam)
 // yüksek taşlarda (h) ışın taşın gövdesine de bakar; üst üste binende kameraya yakın olan seçilir
 function pick(e){if(!spots.length)return -1;nis(e);let b=-1,bd=9;const at=(h,f)=>{pl.constant=-C.y-h;if(!ray.ray.intersectPlane(pl,hit))return;f(hit.x-C.x,hit.z-C.z)}
  spots.forEach((s,i)=>{if(!s.h)return;for(let k=1;k<4;k++)at(s.h*k/4,(x,z)=>{const d=hypot(x-s.x,z-s.z);if(d<(s.hr||.02)){const u=ray.ray.origin.distanceTo(hit)-5;if(u<bd){bd=u;b=i}}})});if(b>=0)return b
  at(spots[0].y||0,(x,z)=>spots.forEach((s,i)=>{let d;if(s.t==='kare'){d=max(abs(x-s.x),abs(z-s.z));const a=s.rot||0,X=(x-s.x)*cos(a)-(z-s.z)*sin(a),Z=(x-s.x)*sin(a)+(z-s.z)*cos(a);d=max(abs(X),abs(Z));if(d>s.r*1.02)return}else{d=hypot(x-s.x,z-s.z);if(d>(s.r||.036)*1.5)return}if(d<bd){bd=d;b=i}}));return b}
 // büyüteç: masadaki açık kartın üstüne gelince büyüğü görünür
 const kartAlti=e=>{nis(e);for(const h of ray.intersectObject(root,true))if(h.object.userData.f!=null)return h.object.userData.f;return null}
 // ═════ arayüz
 const el=document.createElement('div');el.id='masa';el.hidden=true;el.innerHTML='<div class="mTop"><b></b><div class="mCip"></div></div><div class="mTags"></div><div class="mKur" hidden><i></i>Masa kuruluyor</div><div class="mSide"></div><div class="mBot"><div class="mSira" role="status"></div><div class="mAct"></div><div class="mHand"></div></div><aside hidden></aside><ol class="mLog" hidden></ol><img class="mBuyuk" alt="" hidden><div class="mOlay" role="status"></div><div class="mTek" hidden></div><div class="mIp" hidden></div>';document.body.append(el);const $=s=>el.querySelector(s)
 const pn=document.createElement('div');pn.id='msPanel';pn.hidden=true;document.body.append(pn)
 const kart=(c,x='')=>isk?'<button class="kt isk '+x+'" data-c="'+c+'" aria-label="'+lab(c)+' '+SYM[c[1]]+'" style="background-position:'+(RANKS.indexOf(c[0])/12*100).toFixed(3)+'% '+SUITS.indexOf(c[1])*25+'%"></button>':'<button class="kt '+(red(c)?'kr ':'')+x+'" data-c="'+c+'"><i>'+lab(c)+'<u>'+SYM[c[1]]+'</u></i><b>'+SYM[c[1]]+'</b></button>'
 const ozKart=(d,q,x)=>'<button class="kt oz '+x+(q.sec?' sec':'')+'" data-c="'+q.id+'" data-f="'+esc(q.f)+'"'+(q.ad?' aria-label="'+esc(q.ad)+'"':'')+' style="background-image:url('+yuzUrl(d,q.f)+')">'+(q.kisa?'<span class="ktK">'+esc(q.kisa)+'</span>':'')+'</button>'
 let H=null,num=0,help=false,sk=0,skH='',sec=null,emin=0,eminT=0,sonSn=-1,bildi=[];try{bildi=JSON.parse(localStorage.getItem('gz-masa-kural'))||[]}catch{}
 // oyunun kendi eli: d.ozel verilirse el, takas ve kural sayfası oradan gelir. {guncelle(v,{me}),sure(k,t),mod,kapat,kural:{ac,kapat,acik},sok}
 let oz=null,ozId='',ozMod=null,ozS=0
 const ozKapat=()=>{oz?.sok();oz=null;ozId='';ozMod=null;el.classList.remove('ozel','mesgul')},ozYer=p=>{const r=el.querySelector('.mTag[data-s="'+V?.run?.ids[p]+'"]')?.getBoundingClientRect();return r?.width?[r.x+r.width/2,r.y+r.height/2]:null}
 function ozAc(d){if(ozId!==d.id)ozKapat();if(!d.ozel||oz)return;ozId=d.id;oz=d.ozel({kok:el,yer:ozYer,hamle:m=>doMove(m),ses:(a,o)=>a==='kartkay'?play(a,o?.vol):bank.play(a,{vol:.3,...o})});el.classList.add('ozel')}
 // tezgâh açılınca yer seçimi düşer, düğmeler bekler; teklif gelince kural sayfası kapanır
 function ozBak(left,tt){if(!oz)return;const m=oz.mod;if(m!==ozMod){ozMod=m;el.classList.toggle('mesgul',!!m);if(m){if(m==='cevap'||m==='at')oz.kural?.kapat();if(sec){sec=null;draw();refresh()}}}const t=performance.now();if(m&&t-ozS>200){ozS=t;oz.sure(max(0,left),tt)}}
 function draw(){const kal=gecT-performance.now();if(kal>0&&mode==='masa'&&V?.run){clearTimeout(gecZ);gecZ=setTimeout(draw,kal+20);return}const open=mode==='masa';el.hidden=!open;const run=V?.run,d=run&&GAMES.get(run.id);if(!open||run){if(!pn.hidden){pn.hidden=true}}else drawLobby();if(!open||!run){ozKapat();H=null;$('.mTek').hidden=$('.mIp').hidden=true;$('.mOlay').className='mOlay';for(const s of ['.mTags','.mSira','.mAct','.mHand'])html(s,'');$('.mTop').hidden=true;$('.mSide').hidden=!open||!run;$('aside').hidden=$('.mLog').hidden=$('.mBuyuk').hidden=true;return}
  $('.mTop').hidden=$('.mSide').hidden=false;if(!d){ozKapat();H=null;put('.mTop b','Oyun masası');html('.mCip','<span>“'+esc(run.id)+'” oyunu bu dosyada yok</span>');html('.mSide','<button data-a="etraf">Etrafa bak</button><button data-a="kalk">Kalk</button>');for(const s of ['.mHand','.mSira','.mAct','.mTags'])html(s,'');$('aside').hidden=true;return}ozAc(d);H=d.hud?.(run.v,{me:run.p,sec,oz})||{};{const l=$('.mLog');l.hidden=!H.log?.length;if(H.log)html('.mLog',H.log.map(t=>{const n=V.s.find(q=>q&&t.startsWith(q.name+' ')||q&&t.startsWith(q.name+':'))?.name;return '<li>'+(n?'<b>'+esc(n)+'</b>'+esc(t.slice(n.length)):esc(t))+'</li>'}).join(''))}if(!d.yuz)$('.mBuyuk').hidden=true;{const [ad,...cip]=(H.title||d.name).split(' · ');put('.mTop b',ad);html('.mCip',[...cip.map(t=>({t})),...(H.cip||[])].map(c=>'<span>'+(c.renk?'<s style="background:'+c.renk+'"></s>':'')+esc(c.t)+'</span>').join(''))
   const ben=run.p>=0&&!run.v.bitti&&(run.bk||[run.who]).includes(run.p),bitti=!!run.v.bitti;$('.mBot').classList.toggle('tahta',!!H.spots);$('.mSira').className='mSira'+(bitti?' bitti':ben?' ben':'');html('.mSira',H.line||ben?'<small>'+(bitti?'Oyun bitti':ben?'Sıra sende':run.p<0?'İzliyorsun':'Bekle')+'</small><strong>'+esc(H.line||'Hamleni yap')+'</strong><em></em>':'')
   if(oz?.kural)help=false // resimli kuralı olan oyunda önceki oyundan açık kalan yazılı kural boş kutu bırakıyordu
   const kn=run.id+(oz?.kural?'-resimli':'');if(run.p>=0&&!bildi.includes(kn)){bildi.push(kn);try{localStorage.setItem('gz-masa-kural',JSON.stringify(bildi))}catch{}if(oz?.kural)oz.kural.ac(0);else help=true}}
  teklifCiz(d);html('.mSide','<button data-a="menu" class="mMn">Menü</button>'+(d.sade?'<button data-a="sade">Sade <kbd>T</kbd></button>':'')+'<button data-a="yardim">Kurallar</button><button data-a="saka">Şaka yap</button><button data-a="yakin">'+(yk.hs<1?'Uzaklaş':'Yakınlaş')+'</button><button data-a="etraf">Etrafa bak</button><button data-a="kalk">Kalk <kbd>B</kbd></button><button data-a="bitir"'+(emin?' class="kir">Herkes için bitsin mi?':'>Oyunu bitir')+'</button>')
  if(innerWidth>700)el.style.setProperty('--sh',$('.mSide').offsetHeight+'px');else el.style.removeProperty('--sh')
  html('.mHand',(H.hand||[]).map(c=>{const o=c.id!=null,x=H.legal?H.legal.includes(o?c.id:c)?'ok':H.parlak?'':'yok':'';return o?ozKart(d,c,x):kart(c,x+(H.koz===c[1]?' koz':''))}).join(''));$('.mHand').style.setProperty('--n',(H.hand||[]).length)
  let a=(H.btn||[]).map((b,i)=>'<button data-b="'+i+'" class="'+(b.c||'')+'"'+(b.renk?' style="background:'+b.renk+';color:'+(b.yazi||'#0b0b0d')+'"':'')+(b.off?' disabled':'')+'>'+b.t+'</button>').join('');if(H.num){num=clamp(num||H.num.v,H.num.min,H.num.max);if(H.num.key!==H.nk){}a+='<label class="mNum"><input type="range" min="'+H.num.min+'" max="'+H.num.max+'" step="'+H.num.step+'" value="'+num+'">'+(H.num.hazir||[]).map(([t,v])=>'<button data-n="'+v+'">'+t+'</button>').join('')+'<button data-b="num" class="ana">'+H.num.t+' <em>'+num+'</em></button></label>'}
  html('.mAct',a);{const h=$('.mAct').offsetHeight;$('.mBot').style.setProperty('--ah',(h?h+8:0)+'px')}const as=$('aside');as.hidden=!(help||sk||H.panel);if(!as.hidden)html('aside',sk?sakaPanel():help?(H.panel||'')+'<h3>'+d.name+'</h3>'+(d.help||'')+'<div class="asAlt"><button data-a="yardim" class="ana">Anladım</button></div>':H.panel);if(!as.hidden){const r=$('.mSira').getBoundingClientRect(),q=$('.mTags').parentNode&&as.getBoundingClientRect();as.style.maxHeight=r.height&&r.left<q.right&&innerWidth>700?max(170,r.top-q.top-14)+'px':''}
  html('.mTags',run.ids.map((s,p)=>{const t=(d.tags?.(run.v)||[])[p]||{},q=V.s[s];return '<div class="mTag'+(p===run.p?' kendi':'')+((run.bk||[run.who]).includes(p)?' sira':'')+(t.dim?' sonuk':'')+(t.win?' kazandi':'')+'" data-s="'+s+'"><b>'+(t.renk?'<s style="background:'+t.renk+'"></s>':'')+esc(q?.name||'')+'</b>'+(t.l!=null?'<span'+(t.saat?' data-saat="'+t.saat+'"':'')+'>'+t.l+'</span>':'')+(t.s?'<em>'+t.s+'</em>':'')+'<i></i></div>'}).join(''));yerles();if(oz){oz.guncelle(run.v,{me:run.p});yerles()}}
 const cache=new Map(),html=(s,h)=>{h=dk(h);if(cache.get(s)===h)return;cache.set(s,h);$(s).innerHTML=h},put=(s,t)=>{const e=$(s);if(e.textContent!==t)e.textContent=t}
 // olay şeridi: ne olduğunu tek cümleyle söyler
 let seT=0;function serit(t,renk='',dl=0){clearTimeout(seT);seT=setTimeout(()=>{const e=$('.mOlay');e.textContent=t;e.style.background=renk||'';e.className='mOlay on';seT=setTimeout(()=>e.className='mOlay',2600)},dl*1000)}
 // süreli kart: teklifler ve sorular. Halka saniyede bir iner, son 5 saniyede kızarır
 let tekSn=-1,tekA='';const malK=L=>L.map(q=>'<span class="tkM">'+(q.u?'<img src="'+q.u+'" alt="'+esc(q.t)+'">':'<b>'+esc(q.t)+'</b>')+'<i>'+q.n+'</i></span>').join('')
 function teklifCiz(){const t=H?.teklif,e=$('.mTek');if(!t){e.hidden=true;tekA='';return}html('.mTek','<div class="tkH" style="background:'+t.renk+(t.koyu?';color:#fff':'')+'"><b>'+esc(t.ad)+'</b>'+(t.sure===0?'':'<span class="tkS"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><circle class="u" cx="20" cy="20" r="16"/></svg><em></em></span>')+'</div><div class="tkG">'+(t.al?'<div class="tkY"><u class="al">Alırsın</u><u class="ver">Verirsin</u><div>'+malK(t.al)+'</div><s>→</s><div>'+malK(t.ver)+'</div></div>':'')+(t.govde||'')+'<p class="tkN">'+esc(t.not||'')+'</p><div class="tkB">'+t.btn.map((b,i)=>"<button data-m='"+JSON.stringify(b.m).replace(/'/g,'&#39;')+"' class='"+(b.c||'')+"'"+(b.renk?" style='background:"+b.renk+";color:#0b0b0d'":'')+(b.off?' disabled':'')+'>'+b.t+(t.btn.length>1?'<kbd>'+(i+1)+'</kbd>':'')+'</button>').join('')+'</div></div>');e.hidden=false;tekSn=-1;if(tekA!==t.anahtar){tekA=t.anahtar;bank.play('ui_pluck_001',{vol:.5,rate:1.3})}}
 addEventListener('keydown',e=>{if(mode!=='masa'||e.repeat||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName||''))return;const n=/^(?:Digit|Numpad)([1-9])$/.exec(e.code),d=GAMES.get(V?.run?.id);if(n&&H?.teklif){e.stopImmediatePropagation();const b=$('.mTek').querySelectorAll('.tkB button')[+n[1]-1];if(b&&!b.disabled)b.click()}else if(e.code==='KeyT'&&d?.sade){e.stopImmediatePropagation();act('sade')}},true)
 // bir adın üstüne gelince onun taşları parlar
 el.addEventListener('pointerover',e=>{const t=e.target.closest?.('.mTag'),d=GAMES.get(V?.run?.id);if(d?.vurgu)d.vurgu(t?V.run.ids.indexOf(+t.dataset.s):-1)})
 el.addEventListener('pointerout',e=>{if(e.target.closest?.('.mTag'))GAMES.get(V?.run?.id)?.vurgu?.(-1)})
 function drawLobby(){pn.hidden=false;const d=GAMES.get(V?.sel)||[...GAMES.values()][0];onYukle(d);const o=(k,v)=>V?.opt?.[d.id+'.'+k]??v,mine=mySeat()
  const h='<div class="mp"><h2>Oyun masası</h2><h3>1. Oyunu seç</h3><div class="mgames">'+[...GAMES.values()].map(g=>'<button data-g="'+g.id+'" class="'+(g===d?'on':'')+'"><img src="assets/masa/kapak/'+g.id+'.webp" alt="" onerror="this.remove()"><b>'+g.name+'</b><em>'+(g.min===g.max?g.min:g.min+'–'+g.max)+' kişi</em></button>').join('')+'</div><p class="mnote">'+(d.info||'')+'</p><h3>2. Ayarla</h3><div class="mrow">'+(d.options||[]).map(q=>'<div><label>'+(q.ad||'')+'</label><div class="mseg" data-k="'+q.k+'">'+q.v.map(([v,n],i)=>'<button data-v="'+i+'" class="'+(v===o(q.k,q.v[q.d||0][0])?'on':'')+'">'+n+'</button>').join('')+'</div></div>').join('')+'</div><h3>3. Oyuncular</h3><ul class="mseats">'+(V?.s||Array(SEATS).fill(null)).map((q,i)=>'<li class="'+(q?q.bot?'bot':q.id===me()?'me':'':'bos')+'"><span>'+(q?esc(q.name):'Boş')+'</span>'+(q&&!q.bot?'':'<button data-bot="'+i+'">'+(q?'Çıkar':'Bot ekle')+'</button>')+'</li>').join('')+'</ul><footer>'+(mine>=0?'<button data-a="basla">'+d.name+' başlat'+((n=>n<d.min?'<small>'+(d.min-n)+' bot oturur</small>':'')((V?.s||[]).filter(Boolean).length))+'</button>':'')+'<button data-a="etraf" class="ghost">Etrafa bak</button><button data-a="kalk" class="ghost">Kalk</button></footer></div>'
  if(pn.dataset.h!==h){pn.dataset.h=h;pn.innerHTML=h}}
 // şaka paneli: hedef masadaki insanlardan seçilir
 const sakaKim=()=>{const L=(V?.s||[]).filter(q=>q&&!q.bot&&q.id!==me()&&ctx.team().peers.has(q.id));if(!L.some(q=>q.id===skH))skH=L[0]?.id||'';return L}
 const sakaPanel=()=>{const L=sakaKim();return '<h3>Şaka yap</h3>'+(L.length?'<p>Kime?</p>'+L.map(q=>'<button data-sh="'+esc(q.id)+'" class="'+(q.id===skH?'ana':'')+'">'+esc(q.name)+'</button>').join('')+'<p>Ne yapılsın?</p>':'<p>Masada başka oyuncu yok, yalnız sesler çalışır.</p>')+ctx.saka.liste.filter(s=>s[0]!=='dans'&&s[0]!=='kagit'&&(L.length||!s[4])).map(s=>'<button data-sk="'+s[0]+'">'+s[1]+'</button>').join('')+'<p><button data-a="saka">Kapat</button></p>'}
 const sakaYap=k=>{sakaKim();ctx.saka.yap(k,skH||undefined)}
 let uzanSay=0 // her hamlede oturan kolunu masaya uzatır
 const doMove=(m,e)=>{if(!m)return;if(m.oz){oz?.[m.oz]?.();return}if('yerel' in m){sec=m.yerel;bank.play('ui_click_002',{vol:.18});draw();refresh();return}const t=performance.now(),j=JSON.stringify(m);if(yol.some(q=>q.j===j)||!m.kal&&(yol.some(q=>!q.m.kal)||t-sonT<250))return;if(!m.kal){sec=null;sonT=t}bank.play('ui_click_002',{vol:.25});num=0;no=Math.max(no+1,Date.now());uzanSay++;yol.push({i:no,m,j,t,s:0});e?.classList.add('gidiyor');ask({k:'hamle',m,i:no})}
 pn.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;bank.play('ui_click_002',{vol:.25});if(b.dataset.g)ask({k:'sec',v:b.dataset.g});else if(b.dataset.bot)ask({k:'bot',i:+b.dataset.bot});else if(b.dataset.v){const k=b.closest('.mseg').dataset.k,d=GAMES.get(V.sel);ask({k:'ayar',a:k,v:d.options.find(o=>o.k===k).v[+b.dataset.v][0]})}else act(b.dataset.a)})
 el.addEventListener('click',e=>{if(oz&&e.target.closest('.ae,.ak'))return;const k=e.target.closest('.kt');if(k){const id=k.classList.contains('oz')?(H?.hand||[]).find(q=>String(q.id)===k.dataset.c)?.id:k.dataset.c,m=H?.legal?.includes(id)&&H.play?.(id);if(m)doMove(m,k);return}const b=e.target.closest('button');if(b){if(b.dataset.n){num=+b.dataset.n;const i=el.querySelector('.mNum input'),q=el.querySelector('.mNum em');if(i)i.value=num;if(q)q.textContent=num;bank.play('ui_click_002',{vol:.18});return}if(b.dataset.a==='menu'){el.classList.toggle('menu');return}if(b.dataset.a){if(b.dataset.a!=='bitir')el.classList.remove('menu');return act(b.dataset.a)}if(b.dataset.sh){skH=b.dataset.sh;draw();return}if(b.dataset.sk)return sakaYap(b.dataset.sk);if(b.dataset.m)return doMove(JSON.parse(b.dataset.m),b);if(b.dataset.b==='num')return doMove(H?.num?.m(num),b);const q=H?.btn?.[+b.dataset.b];if(q&&!q.off)doMove(q.m,b);return}})
 el.addEventListener('input',e=>{if(e.target.type==='range'){num=+e.target.value;const m=el.querySelector('.mNum em');if(m)m.textContent=num}})
 const buyut=(d,f,x)=>{const b=$('.mBuyuk');if(f==null){b.hidden=true;return}const u=yuzUrl(d,f);if(b.src!==u)b.src=u;b.hidden=false;b.classList.toggle('sol',x>innerWidth/2)}
 addEventListener('pointermove',e=>{if(mode!=='masa')return;const d=GAMES.get(V?.run?.id);if(spots.length&&e.target===ctx.canvas)hov(pick(e));else if(hover>=0)hov(-1);{const q=$('.mIp');if(!q.hidden)q.style.transform='translate('+min(innerWidth-240,e.clientX+18)+'px,'+(e.clientY+16)+'px)'}if(d?.buyut){const k=e.target.closest?.('.kt.oz');buyut(d,k?k.dataset.f:e.target===ctx.canvas?kartAlti(e):null,e.clientX)}})
 ctx.canvas.addEventListener('click',e=>{if(mode!=='masa'||!spots.length||kaydi||oz?.mod)return;const i=pick(e);if(i>=0)doMove(spots[i].m)})
 function act(a){if(a==='yakin')return yk.hs<1?uzak():yakinlas(.5);if(a==='basla')ask({k:'basla'});else if(a==='etraf')close();else if(a==='kalk'){close();ctx.stand()}else if(a==='bitir'){clearTimeout(eminT);if(emin||V?.run?.v?.bitti){emin=0;ask({k:'bitir'})}else{emin=1;eminT=setTimeout(()=>{emin=0;draw()},3500);draw()}}else if(a==='sade')GAMES.get(V?.run?.id)?.sade?.();else if(a==='yardim'&&oz?.kural){sk=0;oz.kural.ac(0);draw()}else if(a==='yardim'){help=!help;sk=0;draw()}else if(a==='saka'){sk=sk?0:1;draw()}}
 function open(){if(seatI<0)return;mode='masa';document.body.classList.add('masada');ctx.unlock();ctx.canvas.style.cursor='';if(!V)ask({k:'bak'});draw();refresh()}
 function close(){if(!mode)return;mode='';uzak();par.clear();help=false;sk=0;document.body.classList.remove('masada');ctx.canvas.style.cursor='';draw();ctx.lock()}
 // ═════ yakınlaşma: tekerlek ya da iki parmak, imlecin gösterdiği yere. Görüş h noktası çevresinde küçülür: nokta ekranda yerinde kalır
 // görüş = c + s·(ilk görüş). hs,hx,hz hedef; s,x,z her karede ona yaklaşır
 const yk={s:1,x:0,z:0,hs:1,hx:0,hz:0},EN_YAKIN=.3
 const masada=(x,y)=>{pl.constant=-C.y;ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),ctx.cam);if(!ray.ray.intersectPlane(pl,hit))return null;const d=hypot(hit.x-C.x,hit.z-C.z),k=min(1,.95/(d||1));return [(hit.x-C.x)*k,(hit.z-C.z)*k]}
 // bakılan orta nokta masanın içinde kalır
 function sinir(){const R=.72*(1-yk.hs),d=hypot(yk.hx,yk.hz);if(d>R){yk.hx*=R/d;yk.hz*=R/d}}
 function yakinlas(o,h){const s=clamp(yk.hs*o,EN_YAKIN,1);if(s===yk.hs)return;if(s<yk.hs){const r=s/yk.hs,[x,z]=h||[0,0];{const px=yk.hx+(x-yk.x)/yk.s*yk.hs,pz=yk.hz+(z-yk.z)/yk.s*yk.hs;yk.hx=px+(yk.hx-px)*r;yk.hz=pz+(yk.hz-pz)*r}}else{const r=(1-s)/(1-yk.hs);yk.hx*=r;yk.hz*=r}yk.hs=s;sinir();yakinDugme()}
 const uzak=()=>{yk.hs=1;yk.hx=yk.hz=0;yakinDugme()},yakinDugme=()=>{const b=el.querySelector('[data-a="yakin"]');if(b){const t=yk.hs<1?'Uzaklaş':'Yakınlaş';if(b.textContent!==t)b.textContent=t}}
 let yakinOyun='';function yakinAdim(dt){const oy=V?.run?.id||'';if(oy!==yakinOyun){yakinOyun=oy;uzak()}const k=1-exp(-dt*11);yk.s+=(yk.hs-yk.s)*k;yk.x+=(yk.hx-yk.x)*k;yk.z+=(yk.hz-yk.z)*k;if(yk.hs===1&&yk.s>.999){yk.s=1;yk.x=yk.z=0}}
 ctx.canvas.addEventListener('wheel',e=>{if(mode!=='masa')return;e.preventDefault();const d=clamp(e.deltaY*(e.deltaMode?30:1),-240,240);yakinlas(exp(d*.0016),masada(e.clientX,e.clientY))},{passive:false})
 // yakındayken sürüklemek masayı kaydırır, iki parmak açmak yakınlaştırır. Sürükleme hamle sayılmaz
 const par=new Map();let kaydi=0;const ara=()=>{const [a,b]=[...par.values()];return [hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2]}
 ctx.canvas.addEventListener('pointerdown',e=>{if(mode!=='masa')return;if(!par.size)kaydi=0;par.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY})})
 addEventListener('pointermove',e=>{const p=par.get(e.pointerId);if(!p||mode!=='masa')return
  if(par.size===2){const [d0]=ara();p.x=e.clientX;p.y=e.clientY;const [d,x,y]=ara();kaydi=1;if(d0>20&&d>20)yakinlas(d0/d,masada(x,y));return}
  if(!kaydi&&hypot(e.clientX-p.x0,e.clientY-p.y0)<7)return;const a=masada(p.x,p.y),b=masada(e.clientX,e.clientY);p.x=e.clientX;p.y=e.clientY;if(yk.hs>=1)return;kaydi=1;if(a&&b){yk.hx+=a[0]-b[0];yk.hz+=a[1]-b[1];sinir()}})
 for(const n of ['pointerup','pointercancel'])addEventListener(n,e=>par.delete(e.pointerId))
 // ═════ kare
 let camK=0;const cp=new T.Vector3(),ct=new T.Vector3(),v3=new T.Vector3();let mx=0,my=0;addEventListener('mousemove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5})
 function view(cam,dt){ // oturanın gözünden biraz yukarı ve öne: masa bütünüyle görünür
  camK+=((mode==='masa'?1:0)-camK)*(1-exp(-dt*7));if(camK<.004||seatI<0){camK=0;if(cam.view?.enabled)cam.clearViewOffset();return false}
  const a=ang(seatI),y=C.y,K=GAMES.get(V?.run?.id)?.kam||[1.12,1.12,54,.10],asp=cam.aspect<1?max(1.35,(K[6]||0)/cam.aspect):1;cp.set(C.x+sin(a)*K[1]*asp,y+K[0]*asp,C.z+cos(a)*K[1]*asp);ct.set(C.x+sin(a)*K[3]+cos(a)*mx*.12,y,C.z+cos(a)*K[3]-sin(a)*mx*.12+my*0);yakinAdim(dt);if(yk.s<.999){const u=1-yk.s;ct.x-=cos(a)*mx*.12*u;ct.z+=sin(a)*mx*.12*u;for(const v of [cp,ct]){v.x=C.x+yk.x+(v.x-C.x)*yk.s;v.y=y+(v.y-y)*yk.s;v.z=C.z+yk.z+(v.z-C.z)*yk.s}}const from=cam.position.clone(),q=cam.quaternion.clone(),f=cam.fov
  if(fx.sars){cp.x+=(rnd()-.5)*fx.sars*2;cp.y+=(rnd()-.5)*fx.sars*2;ct.x+=(rnd()-.5)*fx.sars}cam.position.copy(cp);cam.lookAt(ct);if(camK<.996){const k=camK*camK*(3-2*camK);cam.position.lerpVectors(from,cp,k);const q2=cam.quaternion.clone();cam.quaternion.copy(q).slerp(q2,k);cam.fov=f+(K[2]-f)*k}else cam.fov=K[2]
  // masa ekranda biraz yukarı çıkar: alttaki el ve düğmeler, yakın kenardaki fişlerin üstünü örtmez
  cam.setViewOffset(cam.aspect*1000,1000,0,(cam.aspect<1?40:K[4]??58)*camK,cam.aspect*1000,1000);cam.updateProjectionMatrix();return true}
 function yerles(){if(mode==='masa'&&V?.run){const K5=GAMES.get(V.run.id)?.kam?.[5]||0,cam=ctx.cam,left=V.run.left-(performance.now()-recv)/1000,tt=V.run.tt||TURN;ozBak(left,tt);{const e=$('.mSira em'),sn=(V.run.bk||[]).length&&tt<=300&&!V.run.v.bitti?max(0,Math.ceil(left)):-1;if(e&&sn!==sonSn){const ben=$('.mSira').classList.contains('ben');e.textContent=sn<0?'':sn+' sn';$('.mSira').classList.toggle('az',ben&&sn>=0&&sn<=7);if(ben&&sn>0&&sn<=5&&sn<sonSn)bank.play('ui_click_002',{vol:.3});sonSn=sn}else if(e&&sn>=0&&!e.textContent)e.textContent=sn+' sn'}{const e=$('.mTek');if(!e.hidden){const em=e.querySelector('.tkS em'),sn=max(0,Math.ceil(left));if(em&&sn!==tekSn){tekSn=sn;em.textContent=sn;e.querySelector('.u').style.strokeDashoffset=(100.5*(1-clamp(sn/tt,0,1))).toFixed(1);const az=sn<=5;e.classList.toggle('az',az);if(az&&sn>0)bank.play('ui_click_002',{vol:.3})}}}const W=innerWidth>700,as=$('aside'),lg=$('.mLog'),sol=W&&!as.hidden?as.offsetLeft+as.offsetWidth+62:56,sag=W&&!lg.hidden?lg.offsetTop+lg.offsetHeight+34:88,lx=W&&!lg.hidden?lg.offsetWidth+70:420,hr=$('.mHand'),h0=hr.firstChild?.getBoundingClientRect();for(const t of el.querySelectorAll('.mTag')){const s=+t.dataset.s,a=ang(s),mine=s===seatI;let X,Y;if(mine&&oz){const g=$('.mSira').getBoundingClientRect();X=14+t.offsetWidth/2;Y=(g.height?g.top:innerHeight-70)-t.offsetHeight/2-10}else if(mine){const ta=innerWidth>=1000&&H?.spots;X=h0?max(ta?372:64,h0.left-68):ta?372:80;Y=h0?h0.left>140?h0.top+h0.height*.6:h0.top-38:innerHeight-46}else{v3.set(C.x+sin(a)*1.06,C.y+.16,C.z+cos(a)*1.06).project(cam);X=clamp((v3.x+1)*innerWidth/2,max(sol,t.offsetWidth/2+6),innerWidth-max(56,t.offsetWidth/2+6));const kac=W&&K5&&abs(X-innerWidth/2)<innerWidth*.09&&v3.y>0;if(kac)X-=innerWidth*K5;const tw=t.offsetWidth/2+10,th=t.offsetHeight/2,sd=$('.mSide');Y=clamp((1-v3.y)*innerHeight/2,kac?148:W&&X<$('.mTop').offsetWidth+70?118:W&&X+tw>innerWidth-lx+56?max(sag,sag-26+th):W&&X+tw>sd.offsetLeft?max(92,sd.offsetTop+sd.offsetHeight+th+10):th+12,innerHeight-(oz?(innerHeight<560?186:W?168:112)+th:60))}t.style.transform='translate('+X.toFixed(1)+'px,'+Y.toFixed(1)+'px) translate(-50%,-50%)';const ss=t.querySelector('[data-saat]');if(ss&&t.classList.contains('sira')){const n=max(0,Math.ceil(left)),x=floor(n/60)+':'+String(n%60).padStart(2,'0');if(ss.textContent!==x)ss.textContent=x;ss.classList.toggle('az',n<=30)}if(t.classList.contains('sira'))t.lastChild.style.transform=tt>3600?'scaleX(0)':'scaleX('+clamp(left/tt,0,1).toFixed(3)+')'}}}
 function update(dt,{garden,page,seatTag}){
  const near=garden&&hypot(P.x-C.x,P.z-C.z)<60;root.visible=!!near
  if(!net.mode&&S&&S.s.some(q=>q&&!q.bot&&q.id!==me())){S=null;V=null;refresh()} // odadan çıkınca masa sıfırlanır
  if(net.mode&&!net.host&&S){S=null}
  const i=garden&&/^masa\d$/.test(seatTag)?+seatTag[4]:-1
  if(i!==seatI){const o=seatI;seatI=i;if(i>=0){if(isHost()&&!S)S=fresh();ask({k:'otur',i,n:ctx.name()});open()}else if(o>=0){yol=[];benim=false;ask({k:'kalk'});close()}}
  if(isHost()){hostTick(dt);beat-=dt;if(beat<0){beat=2.5;if(net.mode&&S&&S.s.some(Boolean))net.send('mb',{n:S.n,l:S.run?round(S.run.left):0})}}
  else if(V&&performance.now()-recv>9000&&net.mode&&seatI>=0){recv=performance.now();ask({k:'otur',i:seatI,n:ctx.name()})}
  yolBak();if(!near)return
  fx.update(dt);GAMES.get(V?.run?.id)?.kare?.(dt,live,mode==='masa',seatI<0&&hypot(P.x-C.x,P.z-C.z)>8,fx)
  const k=1-exp(-dt*9);for(const q of live.values()){if(q.dl>0){q.dl-=dt;if(q.dl<=0){q.o.visible=true;if(q.kart)play('kartkay')}continue}const p=q.o.position,t=q.T
   if(q.har){q.har.t+=dt;if(q.har.fn(q.har.t))q.har=null;continue}
   if(q.at){const a=q.at;if(!a.bit){a.t+=dt*ZH;while(a.vur.length&&a.vur[0][0]<=a.t){const v=a.vur.shift()[1];if(a.t<9)bank.play('impact_wood_medium',{vol:min(.5,.1+v*.28),rate:1.9+rnd()*.3})}a.bit=zarKare(a.z,a.t,p,q.o.quaternion);p.x+=t.x;p.y+=t.y;p.z+=t.z;q.yolda=0}continue}
   const d=hypot(p.x-t.x,p.z-t.z);p.x+=(t.x-p.x)*k;p.z+=(t.z-p.z)*k;q.fl=max(0,q.fl-dt*2.6);const y=t.y+min(.09,d*.35)+(q.fl>0?sin(min(1,q.fl)*pi)*.09:0);p.y+=(y-p.y)*min(1,k*1.8);let w=t.r-q.r;w=atan2(sin(w),cos(w));q.r+=w*k;q.o.rotation.set(0,q.r,q.fl>0?q.key[0]==='d'?q.fl*9:pi*q.fl*(q.fl>1?1:1):0);if(t.yat||q.ya){q.ya=(q.ya||0)+clamp(t.yat-(q.ya||0),-dt*2,dt*1.1);const u=q.ya*q.ya*(3-2*q.ya);q.o.rotation.z+=1.45*u;p.y=t.y+.026*sin(min(1.57,1.45*u))}let e=1;if(q.yolda&&d<.002){q.yolda=0;if(q.oz){q.kon=.18;fx.toz(t.x,t.y,t.z)}}if(q.kon>0){q.kon-=dt;e=1-.12*sin(pi*clamp(q.kon/.18,0,1))}q.o.scale.set(t.s,t.s*e,t.s)}
  for(const m of markR.children)if(m.userData.k)m.scale.setScalar(m.userData.k*(1+.08*sin(performance.now()*.006+m.id)))
  yerles()
 }
 window.GonenMasa={register:registerTableGame,gunluk,deck,shuffle,sortHand,SUITS,RANKS,SYM,THREE:T};dispatchEvent(new Event('gonenmasa'))
 byTurn.push(()=>{if(mode)draw()})
 return {fx,yenile,yk,yakinlas,sakaYap,sakaAc:()=>act('saka'),update,view,open,close,oyunlar:GAMES,get isOpen(){return mode==='masa'},get seated(){return seatI>=0},get uzan(){return uzanSay},get V(){return V},get S(){return S},ask,live,get oz(){return oz},get hud(){return H},get spots(){return spots},pick,get sec(){return sec},get run(){return S?.run},doMove,
  candidates:()=>seatI>=0&&!mode?[{key:'masa',label:'Masaya dön',d:-10,act:open,ic:'trophy'}]:[]}
}

