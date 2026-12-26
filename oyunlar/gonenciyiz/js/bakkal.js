import * as T from './three.js'
import {net} from './net.js'
import {loadModel,assetURL} from './assets.js'
import {makeSepet,UC,YUVA} from './sepet.js'
// ═══════════════ v59 Bakkal sepeti ═══════════════
// Terastan sepet iner, 34 kat aşağıda havuzdaki flamingonun üstünde Nuri Bakkal doldurur, sepet geri çekilir.
//   kv 'sepet' {id,by,ev:'in'|'dol'|'cik',te,mal:[tür…],not:[komşu…],yolcu:pid|0,ver:[komşu…]}   ev yoksa makara boştur
//   duruş paketi (yürüten) x.sp=[ip boyu,x,z,uzama] : ötekiler aynı yerde görür · yolcu x.em ile oturur, yeri zaten duruşunda
//   olaylar: sptt [ad,…] ses ve görüntü (zil, düşen mal, balon, terlik, martı) · spyolcu 1/0 binmek ister, iner · spyum [figür,altın] yumurta açıldı · raf bitleri yönetene gider, kv 'raf' herkeste aynı raf
const {sin,cos,abs,min,max,hypot,atan2,floor,round,random:rnd,PI:pi,exp}=Math,kis=(v,a,b)=>min(b,max(a,v)),yuv=v=>round(v*100)/100,yum=t=>t*t*(3-2*t)
const YER={x:1.6,z:-10.02},DIP=90.35,KATY=k=>-92.8+(k-5)*3.2+.60,FLM={x:.72,z:-13.32,y:-90.36},KOM_Z=k=>-7.42-(.65+.18*sin((k-5)*.14))
// komşular: [ad, ister (ikon), ödül yazısı]
const KOM=[['Çamaşır asan',0,'+25 jeton'],['Tıraş olan',1,'+30 jeton'],['Kedi',2,'Kedi seninle geliyor'],['Mangalcı',3,'Köfte koydu'],['Balonlu çocuk',4,'Bugün balon atmayacak'],['Bağlamacı',5,'Senin için çalıyor'],['Uyuyan dede',-1,''],['Dürbünlü teyze',7,'']]
export const FIG=['Nuri Bakkal','Komşu teyze','Sepet','Vapur','Flamingo','Deniz simidi','Kara kedi','Robot kaleci','İstMarina','Demli çay','Bisiklet','Lale']
const MAL={y:[['apple',8],['cheese',9],['milk',9],['baklava',13],['burger',15],['pizza',14],['cake',14],['croissant',11],['durum',15],['watermelon',10]],o:[['balon',20],['domates',20],['fisek',30],['konfeti',26],['frizbi',24],['plajtop',22],['kopuk',35],['sapan',32]],b:[['b_el',30],['b_sakiz',36],['b_zipzip',42],['b_tavuk',50],['b_osuruk',34],['b_delik',60]],k:[['s_roket',250],['s_kanca',250],['s_simsek',250],['kaykay',250]]}
export function makeBakkal(ctx){
 const {scene,P,bank,chaos,bag,kinds,notify,account}=ctx,me=()=>net.pid||'ben',saat=()=>net.odada?net.saat():Date.now()
 const kok=new T.Group();kok.name='bakkal';scene.add(kok);let A=null,s=null,yuk=null,V=null,ben=false,kagit=false,yolcu=false,mars=null
 const S={w:0,yan:0,zil:0,savur:0,t:0,dus:0,oto:false,fren:0,serbest:0,yum:null,hiz:0,ruz:{x:0,z:0},son:{}},K=[],yukler=[],uc=[],anlik=new Map()
 const D=(()=>{try{return JSON.parse(localStorage.getItem('gonenciyiz.sepet'))||{}}catch{return {}}})(),sakla=()=>{try{localStorage.setItem('gonenciyiz.sepet',JSON.stringify(D))}catch{}}
 D.fig||=0;if(D.borc){const n=D.borc;D.borc=0;sakla();setTimeout(()=>{ctx.para(n);notify('Yarım kalan bakkal alışverişinin parası geri geldi: '+n+' jeton',3600)},9000)}
 // ═════ günün düzeni: herkeste aynı
 const gun=()=>floor((saat()+108e5)/864e5),zar=t=>()=>((t=t*16807%2147483647)/2147483647)
 let G=null;function gunluk(){const g=gun();if(G?.g===g)return G;const r=zar(g*7919%2147483646+1),pick=a=>a[floor(r()*a.length)],kar=a=>[...a].map(q=>[r(),q]).sort((x,y)=>x[0]-y[0]).map(q=>q[1]),var_=a=>a.filter(q=>kinds[q[0]]);const kom=kar([0,1,2,3,4,5,6,7]).slice(0,5);let k=30-floor(r()*3);const yer=kom.map((n,i)=>{const q={n,kat:k,x:(i%2?1:-1)*(1.05+r()*.35)};k-=4+floor(r()*2);return q});const mal=[...kar(var_(MAL.y)).slice(0,2),pick(var_(MAL.o)),pick(var_(MAL.b)),g%7===3?pick(var_(MAL.k)):pick(var_(MAL.o)),['yumurta',40]];if(mal[4][0]===mal[2][0])mal[4]=var_(MAL.b)[g%2]
  return G={g,yer,mal}}
 // ═════ modeller
 function yukle(){return yuk||=(async()=>{const L=await Promise.all(['arac','bakkal','komsu','yumurta'].map(n=>loadModel('sepet/sepet_'+n))),p={};for(const q of L)q?.scene.traverse(o=>{if(o.isMesh){p[o.name]=o;o.material.envMapIntensity=.7}});if(!p.makara||!p.sepet)throw Error('sepet modeli gelmedi');const h=new T.Group();for(const q of L)if(q)h.add(q.scene);ctx.env(h);A=p
  s=makeSepet(T,p,{enUzun:DIP});s.g.position.set(YER.x,0,YER.z);kok.add(s.g);const n=k=>{const m=new T.Mesh(p[k].geometry,p[k].material);m.castShadow=m.receiveShadow=true;return m};A.kop=n
  const f=A.flm=new T.Group();f.add(n('flamingo'));A.nuri=n('nuri');A.nuri2=n('nuri_kol');A.nuri2.visible=false;for(const q of [A.nuri,A.nuri2]){q.position.set(0,.28,0);q.rotation.y=-.5;f.add(q)}f.position.set(FLM.x,FLM.y,FLM.z);f.rotation.y=pi/2;f.visible=false;kok.add(f)
  rafKur()})().catch(e=>{yuk=null;console.error('bakkal',e)})}
 const ikon=new T.TextureLoader().load(assetURL('sepet_ikon.webp'));ikon.colorSpace=T.SRGBColorSpace
 const im=new Image();im.src=assetURL('sepet_ikon.webp')
 function balon(i){const c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.arc(96,82,76,0,7);g.fill();g.beginPath();g.moveTo(74,150);g.lineTo(96,190);g.lineTo(118,150);g.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const ciz=()=>{g.drawImage(im,i*128,0,128,128,40,26,112,112);t.needsUpdate=true};if(im.complete&&im.width)ciz();else im.addEventListener('load',ciz);const m=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false}));m.scale.setScalar(.82);return m}
 function komKur(){if(K.length&&K.g===gunluk().g)return;for(const q of K)q.m.removeFromParent();K.length=0;K.g=gunluk().g;for(const y of gunluk().yer){const g=new T.Group(),m=A.kop('komsu_'+(y.n+1));g.add(m);const Y=KATY(y.kat);g.position.set(YER.x+y.x,Y,KOM_Z(y.kat));m.rotation.y=pi;g.scale.setScalar(1.12);const i=KOM[y.n][1];const b=i<0?null:balon(i);if(b){b.position.set(0,1.75,-.6);g.add(b);b.position.x=y.x>0?.75:-.75}g.visible=false;kok.add(g);K.push({...y,m:g,ic:m,b,y:Y,f:rnd()*6,at:0})}if(ctx.gece())K.forEach((q,i)=>q.gizli=i>2)}
 const biten=n=>D.mut?.g===gun()&&D.mut.l.includes(n),bitir_=n=>{if(D.mut?.g!==gun())D.mut={g:gun(),l:[]};D.mut.l.push(n);sakla()}
 // ═════ hâl
 const yay=v=>{V=v;if(net.odada)net.koy('sepet',v);uygula(v)},degis=x=>V&&yay({...V,...x}),olay=(...a)=>{net.send('sptt',a);goster(a)}
 net.on('kv:sepet',(v,f)=>{if(f===net.pid)return;V=v;uygula(v)});net.on('sptt',(a,f)=>{if(V&&Array.isArray(a))goster(a,f)});net.on('spyolcu',(v,f)=>{if(ben&&V&&!V.yolcu&&v&&V.ev==='bos')degis({yolcu:f});else if(ben&&V?.yolcu===f&&!v)degis({yolcu:0})});net.on('spkol',(v,f)=>{if(ben)S.yardim=v?performance.now()+400:0})
 net.on('_closed',()=>{if(!ben&&V){V=null;uygula(null)}});net.on('_left',p=>{if(V?.yolcu===p&&ben)degis({yolcu:0});if(V?.by===p){V=null;if(net.host&&net.odada)net.koy('sepet',null);uygula(null)}})
 function uygula(v){if(!v){if(yolcu)in_(true);if(s){s.S.th=null}yukSil();return}if(!s)return;const y=v.yolcu===me();if(y&&!yolcu){yolcu=true;notify('Sepettesin. B: teras',2200)}else if(!y&&yolcu)in_(true);const L=[...v.mal.slice(0,v.n??0)];if(yukler.an!==L.join()+v.not.length+v.ev){yukler.an=L.join()+v.not.length+v.ev;yukKur(v,L)}}
 function yukSil(){for(const m of yukler)m.removeFromParent();yukler.length=0;yukler.an=''}
 function yukKur(v,L){yukSil();yukler.an=L.join()+v.not.length+v.ev;const n=v.not.length+(v.ev==='in'?1:0);for(let i=0;i<min(n,4)&&v.ev==='in';i++){const m=new T.Mesh(new T.PlaneGeometry(.16,.2),new T.MeshStandardMaterial({color:'#fffdf4',side:T.DoubleSide,roughness:.9}));m.position.set(-.06+i*.05,-.58+i*.012,.02*i);m.rotation.set(-pi/2+.15,0,i*.5);s.sepet.add(m);yukler.push(m)}L.forEach((k,i)=>{const g=new T.Group(),[x,y,z]=YUVA[i%YUVA.length];malModel(k,g);g.position.set(x,y,z);g.rotation.y=i*1.7;s.sepet.add(g);yukler.push(g)})}
 function malModel(k,g){if(k==='yumurta'){g.add(A.kop('yumurta_alt'),A.kop('yumurta_ust'));g.scale.setScalar(2)}else if(k[0]==='#'){const m=new T.Sprite(new T.SpriteMaterial({map:ikonT(+k.slice(1)),depthWrite:false}));m.scale.setScalar(.2);m.position.y=.05;g.add(m)}else{ctx.model(k,g);const b=new T.Box3().setFromObject(g),q=b.getSize(new T.Vector3()),e=max(q.x,q.y,q.z);if(e>.3)g.scale.setScalar(.3/e)}}
 const ikT=[],ikonT=i=>ikT[i]||=(()=>{const t=ikon.clone();t.repeat.set(.1,1);t.offset.set(i*.1,0);t.needsUpdate=true;return t})()
 // ═════ makaraya geçiş, alışveriş kâğıdı
 const el=(id,h='')=>{const d=document.createElement('div');d.id=id;d.innerHTML=h;document.body.append(d);return d},kg=el('sbKagit'),hud=el('sbHud','<b></b><small>kat</small><i></i>'),halka=el('sbHalka','<i></i><b></b>'),tus=el('sbTus')
 let sec=[];const top_=()=>sec.reduce((a,i)=>a+gunluk().mal[i][1],0),adi=k=>k==='yumurta'?'Sürpriz yumurta':kinds[k].name
 function ac(){if(ctx.mesgul()||kagit||ben)return;if(V)return notify('Sepeti '+(net.room()?.players.get(V.by)?.name||'biri')+' kullanıyor.',1800);if(!s){notify('Makara hazırlanıyor.',1200);return yukle()}ben=true;S.oto=false;sec=[];yay({id:floor(rnd()*1e9),by:me(),ev:'bos',te:saat(),mal:[],n:0,not:[],ver:[],yolcu:0});ctx.dur(true);kagit=true;ciz();kg.className='on';ctx.unlock();bank.play('ui_open_001',{vol:.4});const [x,z]=[YER.x+.1,YER.z+.95];P.x=x;P.z=z;ctx.yaw(0)}
 function ciz(){const L=gunluk().mal,p=ctx.cuzdan(),t=top_();kg.innerHTML='<div class="k"><h2>Nuri Bakkal</h2>'+L.map(([k,f],i)=>{const n=sec.filter(q=>q===i).length,yok=t+f>p||sec.length>=5;return '<button type="button" data-i="'+i+'" class="'+(n?'on ':'')+(yok?'yok':'')+'"><img src="'+(k==='yumurta'?assetURL('thumbs/yumurta.webp'):ctx.resim(k))+'" alt=""><span>'+adi(k)+'</span><b>'+f+'</b>'+(n?'<em>'+n+'</em>':'')+'</button>'}).join('')+'<p><span>Toplam <b>'+t+'</b></span><span>Cüzdan <b>'+p+'</b></span></p><div class="a"><button type="button" data-a="sarkit" class="h">Sarkıt</button><button type="button" data-a="sil">Sil</button><button type="button" data-a="vaz">Vazgeç</button></div></div>'}
 kg.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i!==undefined){const i=+b.dataset.i;if(sec.length>=5)return notify('Sepete en çok 5 parça sığar.',1500);if(top_()+gunluk().mal[i][1]>ctx.cuzdan())return notify('Paran yetmiyor.',1300);sec.push(i);bank.play('paper',{vol:.4});return ciz()}const a=b.dataset.a;if(a==='sil'){sec=[];ciz()}else if(a==='vaz')birak();else sarkit()}
 function sarkit(){if(!ben||!kagit)return;kagit=false;kg.className='';ctx.lock();const t=top_();if(t>ctx.cuzdan())return birak();if(t){D.borc=t;sakla();ctx.para(-t)}S.oden=t;S.id=0;komKur();S.dik=0;S.t=0;degis({ev:'in',te:saat(),mal:sec.map(i=>gunluk().mal[i][0])});bank.play('impact_wood_medium',{vol:.4});ipucu('<kbd>S</kbd> indir <kbd>W</kbd> çek <kbd>A</kbd><kbd>D</kbd> dengele <kbd>E</kbd> al, ver <kbd>Boşluk</kbd> zil')}
 const ipucu=(h,ms=7000)=>{tus.innerHTML=h;tus.className='on';clearTimeout(tus.z);tus.z=setTimeout(()=>tus.className='',ms)}
 function birak(){if(yolcu){net.send('spyolcu',0,V?.by);return in_(true)}if(!ben)return;kagit=false;kg.className='';ctx.dur(false);ctx.lock();if(V.ev==='bos'){ben=false;V=null;if(net.odada)net.koy('sepet',null);uygula(null);return}S.oto=true;S.birakti=true;notify('Sepet kendi kendine çıkıyor.',1800)}
 function bitir(){ctx.dur(false);kagit=false;kg.className='';ctx.lock();hud.className=halka.className=tus.className='';S.oto=S.birakti=false;S.serbest=0;yukSil();if(s){s.S.uz=0;s.S.h=.55;s.S.x=s.S.z=s.S.vx=s.S.vz=0;s.S.th=null}}
 // ═════ olaylar herkeste
 const ses=(ad,q,v=.7,o={})=>{const p=dinleyen(),d=hypot(q.x-p.x,q.y-p.y,q.z-p.z);if(d<40)bank.play(ad,{vol:v*(1-d/40),...o})},dinleyen=()=>ben&&!S.birakti||yolcu?s.dunya():P,by=()=>s.dunya(new T.Vector3())
 function goster([t,a,b]){if(!s)return;const q=by();if(t==='zil')ses('bell',q,.6);else if(t==='dus'){const g=new T.Group();malModel(a,g);g.position.copy(q);kok.add(g);uc.push({m:g,t:0,v:new T.Vector3((rnd()-.5)*2,1.5,-1.2),tur:'dus'});ses('swing',q,.5)}
  else if(t==='balon'||t==='terlik'){const k=K.find(k=>k.n===a);if(!k)return;const g=new T.Group();ctx.model(t==='balon'?'balon':'terlik',g);g.scale.setScalar(2);const o=k.m.position.clone();o.y+=1.3;g.position.copy(o);kok.add(g);uc.push({m:g,t:0,o,tur:t})}
  else if(t==='al'||t==='ver'){const k=K.find(k=>k.n===a);if(!k)return;const g=new T.Group();malModel(t==='al'?'#8':'#'+max(0,KOM[a][1]),g);g.scale.multiplyScalar(2);const o=k.m.position.clone();o.y+=1.2;kok.add(g);uc.push({m:g,t:0,o,tur:t});ses('rpg_cloth1',q,.7);if(t==='ver'){k.mutlu=1;ses('ui_confirmation_002',q,.6);chaos.burst(o.x,o.y+.5,o.z,26,{color:'#ffd23f',s:.09,life:1,g:3},2.4,2.4);if(a===5)S.saz=performance.now()+180000}}
  else if(t==='mal'){const i=b,g=new T.Group();malModel(a,g);g.scale.multiplyScalar(1.4);const o=new T.Vector3(FLM.x-.7,FLM.y+1,FLM.z);kok.add(g);uc.push({m:g,t:0,o,tur:'mal'});ses('ui_drop_002',q,.6,{rate:.85+i*.08});nuriPoz()}
  else if(t==='marti')martiGel(a);else if(t==='kapti')ses('swing',q,.6)}
 const nuriPoz=()=>{if(!A?.nuri)return;S.nz=.2}
 let mr=null;function martiGel(k){mr||=(()=>{const g=ctx.marti();kok.add(g);return {g,L:g.children[1],R:g.children[2]}})();mr.t=0;mr.kac=0;mr.k=k;mr.g.visible=true;ctx.marti_ses()}
 // ═════ yürüten
 const havaKayb=()=>{const L=V.mal,i=L.findIndex(k=>k!=='-');if(i<0||V.ev!=='cik')return;const k=L[i],y=[...L];y.splice(i,1);degis({mal:y,n:y.length});return k}
 function yurut(dt){const v=s.S;S.t+=dt;const q=by(),h0=v.h,inis=V.ev==='in',cikis=V.ev==='cik';const J=ctx.joy();let kol=S.oto?1:S.w||(abs(J[1])>.3?Math.sign(J[1]):0),yan=S.oto?0:S.yan||(abs(J[0])>.3?J[0]:0)
  // rüzgâr: ortadaki katlarda esintiler
  const t=S.t,g=v.h>5&&v.h<86?1.5*max(0,sin(t*.55+1))*sin(t*.17+V.id%7):0;S.ruz.x+=(g*1.25-S.ruz.x)*min(1,dt*1.4);S.ruz.z=.25*sin(t*.4)
  let dur=1;if(!S.oto)for(const k of K){if(k.gizli)continue;const d=q.y-(k.y+1.7);if(abs(d)<4&&(isteyen(k)||k.n===4&&!k.mutlu))dur=.35}
  if(V.ev==='dol'||V.ev==='bos')kol=0
  if(S.serbest){S.serbest+=dt;v.v=min(34,v.v+9.8*dt);if(S.serbest>0){const dip=DIP-2;if(v.h<dip-.1&&!S.yay_){v.h+=v.v*dt}else{S.yay_=(S.yay_||0)+dt;const u=S.yay_;v.h=dip-7*exp(-u*.75)*abs(sin(u*1.9));if(u>5){S.serbest=0;S.yay_=0;v.v=0}}}v.th=null;return}
  s.adim(dt,{kol,yan,ruzgar:S.ruz,yuk:V.mal.length*1.5+(V.yolcu?6:0),dur});if(kol>0){const ek=(S.oto?2.2:S.yardim>performance.now()?.8:0);v.h=max(.55,v.h-7.5*ek*dt)}
  if(v.h<=.56&&kol>0)v.uz=max(0,v.uz-dt/.8)
  // tık tık: mandal sesi
  if(abs(v.v)>.4){S.tik=(S.tik||0)-dt*abs(v.v);if(S.tik<0){S.tik=.9;const p=dinleyen();bank.play('impact_metal_light',{vol:p===P?.18:.1,rate:1.5})}}
  // çok sallanırsa bir mal düşer
  S.dus-=dt;if(abs(v.x)>2.5&&S.dus<0&&cikis){S.dus=4;const k=havaKayb();if(k)olay('dus',k)}
  // komşular
  for(const k of K){if(k.gizli)continue;const d=abs(q.y-(k.y+1.7));if(k.n===4&&!k.mutlu&&d<2&&k.at!==V.ev&&!S.oto){k.at=V.ev;olay('balon',4);setTimeout(()=>s.vur(1.9*(rnd()<.5?-1:1),-.6),600)}}
  // martı: çıkışta yiyecek kokusu
  if(cikis&&!S.oto&&!S.mart&&v.h<70&&v.h>14&&V.mal.some(k=>kinds[k]?.type==='food')){S.mart=1;if(S.zorla??rnd()<.35){S.martT=2.6;olay('marti')}}
  if(S.martT>0){S.martT-=dt;if(S.martT<=0){const i=V.mal.findIndex(k=>kinds[k]?.type==='food');if(i>=0){const y=[...V.mal];y.splice(i,1);degis({mal:y,n:y.length});olay('kapti');notify('Martı kaptı. Zille kovabilirsin.',2200)}}}
  // dip: Nuri doldurur
  if(inis&&v.h>=DIP-.02&&!S.oto){S.dolum=0;S.dn=0;degis({ev:'dol',te:saat()})}
  if(V.ev==='dol'){S.dolum+=dt;v.x*=1-dt*3;v.z*=1-dt*3;v.vx=v.vz=0;const L=[...V.mal,...V.not.map(n=>'#'+KOM[n][1])],i=floor((S.dolum-.8)/.38);if(i>=S.dn&&S.dn<L.length){olay('mal',L[S.dn],S.dn);S.dn++;const n=S.dn;setTimeout(()=>V&&degis({n}),260)}else if(S.dolum>.8+L.length*.38+.7){olay('zil');degis({ev:'cik',te:saat(),mal:L,n:L.length});S.mart=0;ipucu('<kbd>W</kbd> çek'+(L.some(k=>k[0]==='#')?' <kbd>E</kbd> komşuya ver':''),5000)}}
  if(S.oto&&inis&&v.h<=.56)return teslim();if(S.oto&&V.ev==='dol')degis({ev:'cik',mal:[...V.mal],n:V.mal.length});if(cikis&&v.h<=.56&&v.uz<=.01)return teslim();if(inis&&!S.oto&&v.h<=.56&&S.w>0&&v.uz<=.01&&S.t>2)teslim()}
 const isteyen=k=>k.gizli||KOM[k.n][1]<0||biten(k.n)?false:V.ev==='in'?!V.not.includes(k.n)&&k.n!==7||k.n===7&&!k.mutlu:V.ev==='cik'&&V.mal.includes('#'+KOM[k.n][1])&&!V.ver.includes(k.n)
 const hedef=()=>{if(!V||!ben||S.oto)return null;const y=by().y;let b=null;for(const k of K){if(!isteyen(k))continue;const d=abs(y-(k.y+1.7));if(d<3.2&&(!b||d<b.d))b={k,d}}return b}
 function eBas(){const b=hedef();if(!b)return;if(b.d>1.75)return bank.play('ui_error_004',{vol:.3});const n=b.k.n;if(n===7){b.k.mutlu=1;olay('al',7);return notify(dedikodu(),4200)}if(V.ev==='in'){olay('al',n);degis({not:[...V.not,n]});b.k.al=1}
  else{const y=[...V.mal];y.splice(y.indexOf('#'+KOM[n][1]),1);if(n===3)y.push('burger');bitir_(n);olay('ver',n);degis({mal:y,n:y.length,ver:[...V.ver,n]});chaos.floatText(KOM[n][2],b.k.m.position.x,b.k.y+2.4,b.k.m.position.z-1,true);if(n===0)ctx.para(25);if(n===1)ctx.para(30);if(n===2)S.kedi=1}}
 function dedikodu(){const L=[...ctx.kisiler()];if(!L.length)return 'Teyze: Bugün apartmanda ses yok, herkes uyuyor galiba.';const q=L[floor(rnd()*L.length)];return 'Teyze: '+q.ad+(q.oturan?' oturmuş, keyfine diyecek yok.':q.gonen?' Gönen’e gitmiş, bana haber vermedi.':q.hiz>2?' terasta koşup duruyor.':' evin içinde dolanıyor, bir şey arıyor.')}
 function zil(){if(performance.now()<S.zil)return;S.zil=performance.now()+900;olay('zil');if(S.martT>0){S.martT=0;if(mr)mr.kac=1;chaos.floatText('Kaçtı!',by().x,by().y+1,by().z,true)}const k=K.find(k=>k.n===6&&!k.gizli);if(k&&abs(by().y-(k.y+1.7))<6&&!k.mutlu){k.mutlu=1;setTimeout(()=>{olay('terlik',6);setTimeout(()=>s.vur(-2.2,-.8),600)},700)}}
 function teslim(){const L=V.mal.filter(k=>k[0]!=='#'),n=V.ver.length,yarim=V.ev==='in';ben=false;const y=S.birakti;V=null;D.borc=0;sakla();if(net.odada)net.koy('sepet',null);bitir();if(yarim){if(L.length)notify('Sepet boş döndü, paran geri geldi.',2200);const g=S.oden||0;S.oden=0;if(g)ctx.para(g);return}S.oden=0;let yu=0;L.forEach((k,i)=>{if(k==='yumurta'){yu++;return}setTimeout(()=>{if(bag.add(k,true)<0)chaos.spawn?.(k,YER.x+(rnd()-.5),1.2,YER.z+1.4);bank.play('rpg_cloth1',{vol:.4});chaos.floatText(adi(k),YER.x,1.6+i*.12,YER.z+.7,true)},250*i)});if(S.kedi){S.kedi=0;kediGel()}if(n>=3){ctx.basari('gul');yu++}for(let i=0;i<yu;i++)S.sira=(S.sira||0)+1;if(!y&&L.length)scoresSay()}
 const scoresSay=()=>ctx.stat('sepet')
 // ═════ sepete binmek
 function bin(){if(!V||V.ev!=='bos'||V.yolcu)return;net.send('spyolcu',1,V.by)}
 function in_(teras){if(!yolcu)return;yolcu=false;S.hiz=0;if(teras)ctx.warp(YER.x-.9,YER.z+1.3);P.y=0}
 // ═════ yumurta: üç sallama, figür
 function yumurtaAc(){S.sira--;S.yum={t:0,n:0,g:null};const g=new T.Group(),a=A.kop('yumurta_alt'),b=A.kop('yumurta_ust');g.add(a,b);g.scale.setScalar(3.2);g.a=a;g.b=b;kok.add(g);S.yum.g=g;ipucu('<kbd>E</kbd> yumurtayı salla',6000)}
 function yumSalla(){const y=S.yum;if(!y||y.ac||y.s>0)return;y.n++;y.s=.4;bank.play('impact_plate_light',{vol:.4,rate:1+y.n*.15});if(y.n>=3){tus.className='';let f=floor(rnd()*12),al=rnd()<.08;const bit=f+(al?12:0);y.ac=1;y.t=0;y.f=f;y.al=al;y.yeni=!(D.fig>>bit&1);net.send('spyum',[f,al?1:0]);cikar(y);if(y.yeni){D.fig|=1<<bit;sakla();rafYolla()}else ctx.para(20);setTimeout(()=>{buyuk(FIG[f],al?'Altın':y.yeni?'Yeni figür':'Sende vardı, 20 jeton');if(D.fig!==undefined&&(D.fig&4095)===4095&&y.yeni)ctx.basari('raf')},350)}}
 function cikar(y){const m=figur(y.f,y.al);m.scale.setScalar(3.4);kok.add(m);y.m=m;bank.play('plop',{vol:.6});bank.play('bell',{vol:.35,rate:y.al?1.5:1.1});const p=y.g.position;chaos.burst(p.x,p.y+.15,p.z,y.al?80:40,{color:y.al?'#ffd23f':'#ff6a8a',s:.035,life:1.1,g:5},2.8,2.6)}
 let altM=null;const figur=(f,al)=>{const m=A.kop('fig_'+(f+1));if(al)m.material=altM||=(()=>{const q=new T.MeshStandardMaterial({color:'#e0a83a',metalness:.9,roughness:.25});ctx.env({traverse:h=>h({isMesh:true,material:q})});return q})();return m}
 const big=el('sbBig','<b></b><span></span>');function buyuk(a,b){big.children[0].textContent=a;big.children[1].textContent=b;big.className='on';clearTimeout(big.z);big.z=setTimeout(()=>big.className='',2400)}
 net.on('spyum',(d,f)=>{const q=ctx.kisi(f);if(!q||!s||!Array.isArray(d))return;const g=new T.Group();g.a=A.kop('yumurta_alt');g.b=A.kop('yumurta_ust');g.add(g.a,g.b);g.scale.setScalar(3.2);g.position.set(q.x-sin(q.a)*.7,q.y+1.35,q.z-cos(q.a)*.7);kok.add(g);const y={g,f:kis(d[0]|0,0,11),al:!!d[1],ac:1,t:0,n:3,uzak:1};cikar(y);S.yum2=y})
 function yumKare(y,dt){y.t+=dt;y.s=max(0,(y.s||0)-dt);const g=y.g;if(!y.uzak){const a=ctx.yon();g.position.set(P.x+cos(a)*.62+sin(a)*.7,P.y+1.42,P.z-sin(a)*.62+cos(a)*.7);g.rotation.y=a}
  if(!y.ac){g.scale.setScalar(3.2*(1+y.n*.07+(y.s?.08*sin(y.s*30):0)));g.rotation.z=y.s?.35*sin(y.s*40):.05*sin(y.t*4);if(y.t>9){y.t=0;yumSalla()}return true}
  const u=y.t;g.rotation.z=0;g.b.position.set(0,min(.5,u*1.4)-max(0,u-.4)**2*.9,-u*.25);g.b.rotation.x=-u*7;g.b.visible=u<1.1;const m=y.m;if(m){const o=g.position;m.position.set(o.x,o.y+.02+.24*yum(min(1,u/.5))+.02*sin(u*3),o.z);m.rotation.y=u*3.2;const e=u>2.7?max(.01,1-(u-2.7)/.35):1;m.scale.setScalar(3.4*e*min(1,.3+u*2));g.scale.setScalar(3.2*e)}if(u>3.05){g.removeFromParent();m?.removeFromParent();return false}return true}
 // ═════ raf: odadakilerin bulduğu bütün figürler
 let raf=null;function rafKur(){raf=new T.Group();const m=A.kop('raf');raf.add(m);raf.position.set(...ctx.rafYer.p);raf.rotation.y=ctx.rafYer.a;raf.scale.setScalar(ctx.rafYer.s||1.5);raf.f=[];kok.add(raf);rafCiz()}
 const bitler=()=>D.fig|(net.odada?net.kv.get('raf')||0:0)
 function rafCiz(){if(!raf)return;const b=bitler();if(raf.b===b)return;raf.b=b;for(const q of raf.f)q.removeFromParent();raf.f=[];for(let i=0;i<24;i++){const f=i%12,al=i>11,var_=b>>i&1,m=figur(f,al);if(!var_){m.material=raf.k||=new T.MeshStandardMaterial({color:'#1c1410',roughness:1});m.castShadow=false}m.position.set(-.40+(i%6)*.16,.012+(3-floor(i/6))*.18,.02);m.scale.setScalar(1.55);m.rotation.y=[3,4,10].includes(f)?1.13:0;raf.add(m);raf.f.push(m)}}
 function rafYolla(){if(net.odada){if(net.host)net.koy('raf',(net.kv.get('raf')||0)|D.fig);else net.send('raf',D.fig,net.yonetici)}rafCiz()}
 net.on('raf',(b,f)=>{if(net.host&&Number.isInteger(b)&&b>=0&&b<1<<24){const e=net.kv.get('raf')||0;if((e|b)!==e)net.koy('raf',e|b);rafCiz()}});net.on('kv:raf',()=>rafCiz());let rafT=0
 // ═════ kedi: sütü alınca beş dakika peşinde
 let kedi=null;function kediGel(){kedi?.m.removeFromParent();const m=figur(6,false);m.scale.setScalar(4.6);m.position.set(YER.x,0,YER.z+1.2);kok.add(m);kedi={m,t:300,f:0};notify('Kedi sepetle geldi. Beş dakika peşinde.',2600)}
 const miyav=()=>{ctx.ton({f:620,to:880,d:.12,v:.05,type:'triangle'});ctx.ton({f:880,to:480,d:.34,v:.05,type:'triangle',delay:.11})}
 function kediKare(dt){const k=kedi;k.t-=dt;const p=k.m.position,dx=P.x-p.x,dz=P.z-p.z,d=hypot(dx,dz);if(k.t<0||d>30||ctx.bahce()){k.m.removeFromParent();kedi=null;return}if(d>1.5){const v=min(4,d*1.5)*dt;p.x+=dx/d*v;p.z+=dz/d*v;k.f+=dt*9;p.y=.16*abs(sin(k.f));k.m.rotation.y=atan2(dx,dz)}else p.y*=.8;if(rnd()<dt*.07)miyav()}
 let esT=0;function esit(dt){if((esT-=dt)>0||!net.odada)return;esT=.6;const k=net.kv.get('sepet')||null;if(ben){if(k&&k.by!==me()&&saat()-V.te>1500){notify('Sepeti başkası da tutmuş, seninki geri geldi.',2000);teslimZor()}else if(!k)net.koy('sepet',V)}else if((k?.id)!==(V?.id)&&k?.by!==me()){V=k;uygula(k)}else if(k&&k.by===me()&&!ben)net.koy('sepet',null)}
 const teslimZor=()=>{const n=S.oden||0;S.oden=0;ben=false;D.borc=0;sakla();V=net.kv.get('sepet');bitir();if(n)ctx.para(n)}
 // ═════ her kare
 let uzT=0;function kare(dt){if(ctx.bahce()){kok.visible=false;if(yolcu)birak();if(ben){if(kagit)birak();else teslim()}return}kok.visible=true;if(!s){uzT+=dt;if(uzT>6)yukle();return}
  esit(dt);const v=s.S,uz=V&&!ben?ctx.uzak(V.by):null;if(ben)yurut(dt);else if(uz){s.kur(uz[0],uz[1],uz[2],uz[3])}else if(!V&&v.h>.56){v.th=null;v.h=max(.55,v.h-30*dt)}else if(!V)v.uz=max(0,v.uz-dt);if(!s)return;s.kare(dt)
  const q=by(),asagi=q.y<-3||S.zoomAsagi;A.flm.visible=asagi;for(const k of K)k.m.visible=asagi&&!k.gizli;if(asagi){if(!K.length)komKur();const t=performance.now()/1000;A.flm.position.y=FLM.y+.05*sin(t*.9);A.flm.rotation.y=pi/2+.03*sin(t*.5);S.nz=max(0,(S.nz||0)-dt);const kol=V?.ev==='dol'?!(S.nz>0):q.y<FLM.y+8;A.nuri2.visible=kol;A.nuri.visible=!kol;const e=S.nz>0?1-.10*sin(S.nz/.2*pi):1;A.nuri.scale.set(2-e,e,2-e)
   for(const k of K){k.ic.position.y=.006*sin(t*2+k.f)+(k.mutlu?.10*abs(sin(t*5+k.f)):0);const a=kis(atan2(q.x-k.m.position.x,-(q.z-k.m.position.z)),-.87,.87);k.m.rotation.y+=((abs(q.y-k.y)<9?-a:0)-k.m.rotation.y)*min(1,dt*4);if(k.b){k.b.visible=V&&!k.mutlu&&!(V.ev==='in'&&V.not.includes(k.n))&&!biten(k.n)&&(V.ev==='in'||isteyenGor(k));k.b.position.y=1.75+.04*sin(t*3+k.f)}
    if(k.n===3&&abs(q.y-k.y)<12&&rnd()<dt*9)ctx.duman(k.m.position.x+.7,k.y+1.4,k.m.position.z-.5)}}
  if(V&&S.id!==V.id){S.id=V.id;for(const k of K){k.mutlu=0;k.at=0}}
  // uçanlar
  for(let i=uc.length-1;i>=0;i--){const u=uc[i],p=u.m.position;u.t+=dt;let b=false;if(u.tur==='dus'){u.v.y-=9.8*dt;p.addScaledVector(u.v,dt);u.m.rotation.x+=dt*5;if(p.y<FLM.y+.1){b=true;ses('watersplash',p,.8);chaos.burst(p.x,FLM.y+.2,p.z,30,{color:'#dff6ff',s:.08,life:.9,g:9},2,4)}}
   else{const T_=u.tur==='mal'?.36:u.tur==='al'?.5:.6,k=min(1,u.t/T_),h=q.clone();h.y-=.5;const A_=u.tur==='ver'?h:u.o,B_=u.tur==='ver'?u.o:h;p.lerpVectors(A_,B_,k);p.y+=(u.tur==='mal'?.7:1)*sin(k*pi);u.m.rotation.x+=dt*(u.tur==='terlik'?14:5);if(k>=1){b=true;if(u.tur==='balon'){ses('watersplash',q,.7);chaos.burst(q.x,q.y,q.z,40,{color:'#8fd8ff',s:.05,life:.8,g:9},3,2)}else if(u.tur==='terlik')ses('impact_soft_medium',q,.8);else if(u.tur==='mal')s.sepet.position.y-=.03}}if(b){u.m.removeFromParent();uc.splice(i,1)}}
  if(mr?.g.visible){mr.t+=dt;const u=mr.t,a=u<1.9?u*1.9:1.9*1.9,r=u<1.9?6-u*.8:max(.2,4.5-(u-1.9)*7);if(mr.kac){mr.g.position.x+=dt*9;mr.g.position.y+=dt*5}else mr.g.position.set(q.x+cos(a)*r,q.y+(u<1.9?3.4:max(.1,3.4-(u-1.9)*5)),q.z-abs(sin(a))*r*.6-.4);mr.g.rotation.y=-a;{const c=sin(mr.t*11)*.6;if(mr.L)mr.L.rotation.z=c;if(mr.R)mr.R.rotation.z=-c};if(u>(mr.kac?5:4.2))mr.g.visible=false;else if(u>2.7&&!mr.kac)mr.kac=1}
  ruzgarCiz(dt,q)
  if(S.yum&&!yumKare(S.yum,dt))S.yum=null;if(S.yum2&&!yumKare(S.yum2,dt))S.yum2=null;if(S.sira>0&&!S.yum&&!ben&&!ctx.mesgul())yumurtaAc();if(kedi)kediKare(dt)
  rafT-=dt;if(rafT<0){rafT=6;if(net.odada&&D.fig&&(D.fig&~(net.kv.get('raf')||0)))rafYolla();rafCiz()}
  if(S.saz>performance.now())sazCal(dt)
  if(yolcu){P.x=q.x;P.y=q.y-.62;P.z=q.z}
  arayuz(q)}
 const isteyenGor=k=>V.ev==='cik'&&V.mal.includes('#'+KOM[k.n][1])
 // bağlama: kısa bir ezgi, ses kodla üretilir
 const EZ=[0,2,3,5,3,2,0,-2,0,3,5,7,5,3,2,0];let sz=0,si=0;function sazCal(dt){if((sz-=dt)>0)return;sz=.22+(si%4===3?.22:0);const f=220*2**(EZ[si++%EZ.length]/12);ctx.ton({f,d:.35,v:.05,type:'triangle'})}
 // rüzgâr çizgileri yönü gösterir
 const rz=new T.InstancedMesh(new T.BoxGeometry(1,.012,.012),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6,depthWrite:false}),16),ro=new T.Object3D(),RZ=Array.from({length:16},()=>[rnd()*8-4,rnd()*5-2.5,rnd()*2-1]);rz.frustumCulled=false;rz.visible=false;kok.add(rz)
 function ruzgarCiz(dt,q){const w=S.ruz.x,on=(ben||yolcu)&&abs(w)>.25&&q.y<-3;rz.visible=on;if(!on)return;RZ.forEach((r,i)=>{r[0]+=w*6*dt;if(r[0]>4)r[0]-=8;if(r[0]<-4)r[0]+=8;ro.position.set(q.x+r[0],q.y+r[1],q.z+r[2]);ro.scale.set(.3+abs(w)*.7,1,1);ro.updateMatrix();rz.setMatrixAt(i,ro.matrix)});rz.instanceMatrix.needsUpdate=true}
 let av=new T.Vector3();function arayuz(q){const on=(ben&&!kagit&&!S.birakti)||yolcu;document.body.classList.toggle('sepette',on||kagit);if(!on){if(hud.className)hud.className=halka.className='';return}const kat=kis(floor((q.y+.9+92.8)/3.2)+5,4,34),t=String(kat);if(hud.children[0].textContent!==t)hud.children[0].textContent=t;hud.className='on';hud.children[2].style.top=(4+92*(1-(kat-4)/30))+'%'
  const b=hedef();if(b){(b.k.b?b.k.b.getWorldPosition(av):av.copy(b.k.m.position)).project(ctx.cam);const ok=b.d<1.75;halka.className='on'+(ok?' ok':'');halka.style.transform='translate('+((av.x+1)/2*innerWidth)+'px,'+((1-av.y)/2*innerHeight)+'px)';halka.children[0].style.transform='scale('+(1+max(0,b.d-1)*.7).toFixed(2)+')';const e='E';if(halka.children[1].textContent!==e)halka.children[1].textContent=e}else halka.className=''}
 halka.onclick=()=>eBas()
 // ═════ kamera: makaradaki sepeti dışarıdan izler, yolcu çevresine bakar
 const kp=new T.Vector3(),kh=new T.Vector3();let kd=0;function kamera(cam,dt){if(!s)return false;const q=by();if(yolcu){const y=ctx.yon(),e=ctx.egim(),r=3.1;cam.position.set(q.x+sin(y)*cos(e)*r,q.y+.5+sin(e)*r,min(q.z+cos(y)*cos(e)*r,-9.4));cam.lookAt(q.x,q.y+.1,q.z);const f=60+min(18,abs(s.S.v)*.6*(s.S.v>12?1:0));if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}return true}
  if(!ben||kagit&&!s||S.birakti){kd=0;return false}kd=min(1,kd+dt/.9);const u=yum(kd),dip=V.ev==='dol'||q.y<FLM.y+7?yum(kis((FLM.y+7-q.y)/4.5,0,1)):0;if(kagit){kp.set(YER.x-1.5,2.2,YER.z-3.4);kh.set(YER.x+.5,1.2,YER.z-1.2)}else{kp.set(q.x+2.2-dip*.3,q.y+1.15+dip*1.0,q.z-4.1-dip*2.6);kh.set(q.x*.5+YER.x*.5,q.y-.25-dip*.3,q.z+2.6-dip*2.2)}
  if(kd<=dt/.9+1e-6){S.k0=cam.position.clone();S.h0=ctx.bak(cam)}cam.position.lerpVectors(S.k0,kp,u);const h=S.h0.clone().lerp(kh,u);cam.lookAt(h);if(cam.fov!==50){cam.fov=50;cam.updateProjectionMatrix()}return true}
 // ═════ tuşlar
 function key(e,d){const c=e.code;if(S.yum&&!S.yum.ac&&c==='KeyE'&&!ben){if(d&&!e.repeat)yumSalla();return true}if(kagit){if(!d)return true;if(c==='KeyB'||c==='Escape')birak();else if(/^Digit[1-6]$/.test(c))kg.querySelector('[data-i="'+(+c[5]-1)+'"]').click();else if(c==='KeyS'||c==='Enter')sarkit();return c!=='F11'}
  if(yolcu){if(c==='KeyB'){if(d)birak();return true}return /^(Key[WASDEQZFJ]|Space|Arrow|Shift)/.test(c)}if(!ben||S.birakti)return false
  if(c==='KeyB'){if(d&&!e.repeat)birak();return true}const y={KeyW:['w',1],ArrowUp:['w',1],KeyS:['w',-1],ArrowDown:['w',-1],KeyA:['yan',-1],ArrowLeft:['yan',-1],KeyD:['yan',1],ArrowRight:['yan',1]}[c];if(y){e.preventDefault?.();if(d)S[y[0]]=y[1];else if(S[y[0]]===y[1])S[y[0]]=0;return true}if(c==='Space'){e.preventDefault?.();if(d&&!e.repeat)zil();return true}if(c==='KeyE'){if(d&&!e.repeat)eBas();return true}
  if(/^Shift/.test(c)){if(d&&!e.repeat&&V.yolcu&&V.ev==='in'&&s.S.uz>.99&&!S.serbest){S.serbest=.01;S.yay_=0;s.S.v=2;olay('zil');ctx.basari('bungee')}return true}return /^(Key[QZFJRXCGHTUIOLNM]|Digit)/.test(c)}
 function adaylar(){if(!s||ben||yolcu||S.yum)return [];const d=hypot(P.x-YER.x,P.z-YER.z);if(d>1.9)return [];if(!V)return [{key:'sepet',label:'Bakkala sepet sarkıt',d:d-1,ic:'package',act:ac,at:[YER.x-1000,1,YER.z-1000]}];const L=[];if(V.ev==='bos'&&!V.yolcu)L.push({key:'sepetbin',label:'Sepete bin',d:d-1,ic:'person-standing',act:bin,at:[YER.x-1000,1,YER.z-1000]});else if(V.ev==='cik')L.push({key:'sepetkol',label:'Kolu birlikte çevir',d:d-1,ic:'hand',act(){net.send('spkol',1,V.by);S.kolT=performance.now()+2500;S.kolA=performance.now()},at:[YER.x-1000,1,YER.z-1000]});return L}
 setInterval(()=>{if(S.kolT>performance.now()&&V)net.send('spkol',1,V.by)},300)
 return {ac,birak,kare,kamera,key,adaylar,bin,S,D,K,YER,get V(){return V},get s(){return s},get A(){return A},yukle,sarkit,gunluk,rafCiz,get kagit(){return kagit},sec:i=>{sec.push(i);ciz()},
  get on(){return ben&&!S.birakti||yolcu},get yolcu(){return yolcu},get isOpen(){return kagit},yer(x,z){return hypot(x-YER.x,z-YER.z)>.34},
  paket(x){if(ben&&s){const v=s.S;x.sp=[yuv(v.h),yuv(v.x),yuv(v.z),yuv(v.uz)]}if(yolcu){x.em='Sitting_Idle_Loop';x.sb=1};return x}}
}
