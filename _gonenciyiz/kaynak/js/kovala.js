import * as T from './three.js'
import {net} from './net.js'
import {S as GS} from './settings.js'
import {KIM,kovalayan,terlik,yazi} from './kovalayan.js'
import {kovalaSes,televizyon,sonVurus} from './kovalases.js'
// ═══════════════ v73 sarı odalarda kovalamaca ═══════════════
// Tur R (odada net.koy 'sariTur'): {no, k: kovalayan, t0, al: alınan kasetler}. İçeride kimse yokken giren yeni turu açar, sonra giren katılır.
// Kovalayan Y'yi içeridekilerden numarası en küçük olan yürütür ('sariY' ile saniyede 10), ötekilerde kukladır. Yakalanma herkesin kendi ekranında bulunur.
// Yetenekler 'sariYet' ile duyurulur, etkisini herkes kendi üstünde hesaplar.
// Y.st: bekle (henüz gelmedi) · gel (belirdi, kart açık) · kov · ara (izi yitirdi) · hazir (yetenek öncesi duruş) · dal (düz atılış) · sersem (duvara çarptı) · mola (soluklanıyor)
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,floor,atan2,exp,round}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>atan2(sin(a),cos(a)),m2=v=>round(v*100)/100
// her: yetenek arası (sn) · haz: duruş süresi · uz: en çok bu uzaklıkta
const HUY={
 yayin:{her:15,haz:.7,uz:60},ey:{her:8,haz:.75,uz:11,gor:1},pike:{her:8.5,haz:.8,uz:15,gor:1,dal:11.2,sur:1.05},tempo:{her:6,haz:0,uz:20,gor:1},
 kukre:{her:13,haz:.9,uz:22},terlik:{her:4.2,haz:.45,uz:13,gor:1},vurus:{her:1e9,haz:0,uz:0},boga:{her:6.5,haz:.85,uz:18,gor:1,dal:10.4,sur:2.6}
}
const KASET=3,ILK=9,YORUL=34,MOLA=6.5
export function kovalamaca(ctx,z,{N,C,HH,root,S:hal,rects}){
 const {bank,notify,shake,chaos,store}=ctx,zaman=()=>performance.now()/1000,ben=()=>net.pid||'ben'
 // ── ekran
 const el=(id,h)=>{const e=document.createElement('div');e.id=id;e.innerHTML=h;document.body.append(e);return e}
 const vhs=el('kvVhs','<i></i><b>● KAYIT</b><span></span>'),kart=el('kvKart','<small>KOVALAYAN</small><b></b><span></span><p></p>'),yon=el('kvYon','<svg viewBox="0 0 40 24"><path d="M20 2 38 22H2z"/></svg>'),tvK=el('kvTv','<div class="ek"></div><small></small>'),soh=el('kvSoh',''),kar=el('kvKar','<canvas width="160" height="90"></canvas><b></b><span></span>')
 const ses=kovalaSes(ctx),tv=televizyon(tvK),kc=kar.querySelector('canvas').getContext('2d')
 // ── kasetler, kapı lambası, afişler, terlikler, halka
 const kasT=yazi(256,160,(g,w,h)=>{g.fillStyle='#16161a';g.fillRect(0,0,w,h);g.fillStyle='#f3ecd8';g.fillRect(22,16,w-44,64);g.fillStyle='#d1261c';g.fillRect(22,16,w-44,16);g.fillStyle='#1b1b1f';g.font='900 30px Marker,Outfit,sans-serif';g.textAlign='center';g.fillText('İZLEME',w/2,66);g.fillStyle='#3a3a42';for(const x of [82,174]){g.beginPath();g.arc(x,116,22,0,7);g.fill()}g.fillStyle='#f3ecd8';for(const x of [82,174]){g.beginPath();g.arc(x,116,8,0,7);g.fill()}})
 const kasM=new T.MeshStandardMaterial({map:kasT,roughness:.5,emissive:'#ffffff',emissiveMap:kasT,emissiveIntensity:.35}),siyah=new T.MeshStandardMaterial({color:'#16161a',roughness:.5}),isikM=new T.MeshBasicMaterial({color:new T.Color(.5,1.5,1.9),transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
 const kaset=Array.from({length:KASET},()=>{const g=new T.Group(),m=new T.Mesh(new T.BoxGeometry(.38,.24,.06),[siyah,siyah,siyah,siyah,kasM,kasM]),s=new T.Mesh(new T.CylinderGeometry(.3,.3,HH,20,1,true),isikM);s.position.y=HH/2;m.position.y=1.05;m.castShadow=true;g.add(m,s);g.userData.m=m;for(const q of [m,s]){q.userData.noStream=1;q.frustumCulled=false}g.visible=false;root.add(g);return g})
 const lambaM=new T.MeshBasicMaterial({toneMapped:false}),lamba=new T.Mesh(new T.SphereGeometry(.09,14,10),lambaM);lamba.userData.noStream=1;root.add(lamba)
 const afG=new T.PlaneGeometry(1.15,1.5),afis=[0,1,2].map(()=>{const m=new T.InstancedMesh(afG,new T.MeshStandardMaterial({roughness:.85}),8);m.frustumCulled=false;root.add(m);return m})
 const atik=Array.from({length:3},()=>{const g=terlik();g.scale.setScalar(1.5);g.visible=false;root.add(g);return {g,t:-1}})
 const halkaM=new T.MeshBasicMaterial({color:new T.Color(2.2,.5,.4),transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false}),halka=new T.Mesh(new T.RingGeometry(.9,1,64).rotateX(-pi/2),halkaM);halka.position.y=.06;halka.frustumCulled=false;halka.userData.noStream=1;halka.visible=false;root.add(halka)
 // ── durum
 let R=null,K=KIM[0],M=null,D=null,icte=false,yT=0,bekT=0,bendeydi=false,yeniT=0
 const Y={st:'yok',t:0,x:0,z:0,a:0,v:0,hx:0,hz:0,ha:0,hv:0,he:0,av:'',gx:0,gz:0,gT:9,yet:0,yor:0,hizK:1,yoX:0,yoZ:0,yoT:0,gor:false,kod:0,da:0,ses:0}
 const B={yavas:0,sok:0,yak:null,canli:0,t0:0,kart:0,uyari:0,kalp:0,ad:0,sonSt:'',sohT:0,ekran:0,dok:0}
 // ── harita: hücreler arası geçiş, hedefe uzaklık (enine arama), düz görüş
 let gec=null,uz=new Int16Array(N*N),uzKimden=-1
 const hc=v=>clamp(floor(v/C),0,N-1),no=(x,v)=>hc(v)*N+hc(x),orta=i=>[(i%N+.5)*C,(floor(i/N)+.5)*C],YON=[1,-1,N,-N]
 function haritala(){gec=new Uint8Array(N*N*4);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4;if(i<N-1&&z.free((i+1)*C,(j+.5)*C,.3)){gec[k]=1;gec[k+5]=1}if(j<N-1&&z.free((i+.5)*C,(j+1)*C,.3)){gec[k+2]=1;gec[((j+1)*N+i)*4+3]=1}}uzKimden=-1}
 function dol(hedef,d=uz){d.fill(-1);d[hedef]=0;const q=[hedef];for(let h=0;h<q.length;h++){const k=q[h];for(let y=0;y<4;y++)if(gec[k*4+y]){const m=k+YON[y];if(d[m]<0){d[m]=d[k]+1;q.push(m)}}}return d}
 const duz=(x,v,a,b,pad=.3)=>{const d=hypot(a-x,b-v),n=Math.ceil(d/.3);for(let i=1;i<=n;i++)if(!z.free(x+(a-x)*i/n,v+(b-v)*i/n,pad))return false;return true}
 // hedefe giden yolda düz yürünebilen en uzak nokta: köşeler kesilir, koşu kırık kırık olmaz
 function yolNokta(hx,hz){if(duz(Y.x,Y.z,hx,hz,.36))return [hx,hz];const h=no(hx,hz);if(uzKimden!==h){dol(h);uzKimden=h}let k=no(Y.x,Y.z),en=orta(k);for(let a=0;a<6&&uz[k]>0;a++){let y=0;while(y<4&&!(gec[k*4+y]&&uz[k+YON[y]]===uz[k]-1))y++;if(y>3)break;k+=YON[y];const p=orta(k);if(a&&!duz(Y.x,Y.z,p[0],p[1],.36))break;en=p}return en}
 // ── içeridekiler
 const arkadaslar=()=>{const L=[];if(net.odada)for(const [id,q] of ctx.team()?.peers||[])if(!q.bot&&q.x?.z==='sari')L.push({id,x:q.pose[0]-z.wx,z:q.pose[2]-z.wz,v:q.pose[4]||0,yk:q.pose[2]-z.wz<-500,ad:q.name});return L}
 const herkes=c=>{const L=arkadaslar().filter(q=>!q.yk);if(!B.yak)L.push({id:ben(),x:c.x,z:c.z,v:c.pace||0});return L}
 const yurutur=()=>arkadaslar().every(q=>ben()<q.id)
 // ═════ tur
 const koyTur=()=>{if(net.odada)net.koy('sariTur',R)}
 function kimGelsin(){const son=store.d.sariSon||(store.d.sariSon=[]),L=KIM.map((_,i)=>i).filter(i=>!son.includes(KIM[i].k)),k=D?.zorla??L[floor(rnd()*L.length)];son.push(KIM[k].k);while(son.length>4)son.shift();store.save();return k}
 function turAc(){const v=net.odada&&net.kv.get('sariTur');R=v&&arkadaslar().length?{...v}:{no:floor(rnd()*1e9)+1,k:kimGelsin(),t0:round(net.saat()),al:0};if(R!==v)koyTur();K=KIM[R.k]||KIM[0];return R.no}
 net.on('kv:sariTur',()=>{const v=net.kv.get('sariTur');if(!icte||!R||!v)return;if(v.no===R.no){const yeni=v.al&~R.al;R.al|=v.al;if(yeni)kasetAlindi(false);return}
  if(v.t0<R.t0||v.t0===R.t0&&v.no<R.no){R={...v};K=KIM[R.k];ctx.turYenile()}else koyTur()})
 // kurulum: duvarlar hazır, tohumlu rasgele gelir; kaset yerleri başlangıçtan, çıkıştan ve birbirinden uzak
 function kur(r,S){
  haritala();const d0=dol(0,new Int16Array(N*N)),L=[no(S.x,S.z)];for(let h=0;h<KASET;h++){let en=-1,ep=-1;for(let t=0;t<40;t++){const k=floor(r()*N*N);if(d0[k]<6||L.includes(k))continue;const [x,v]=orta(k),p=min(...L.map(q=>{const [a,b]=orta(q);return hypot(a-x,b-v)}))+r()*6;if(p>ep){ep=p;en=k}}L.push(en<0?floor(r()*N*N):en)}
  kaset.forEach((g,i)=>{const [x,v]=orta(L[i+1]);g.position.set(x,0,v);g.visible=!(R.al>>i&1)})
  const yan=S.x>N*C-1;lamba.position.set(yan?S.x-.1:S.x,2.42,yan?S.z:S.z-.1)
  // afişler: kovalayanın rengi ve sözü, rasgele duvarlarda
  const Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),bir=new T.Vector3(1,1,1),m=new T.Matrix4(),duvar=rects.filter(q=>q[1]-q[0]>3||q[3]-q[2]>3);afis.forEach((a,i)=>{a.material.map?.dispose();a.material.map=afisCiz(K,K.afis[i],i);a.material.needsUpdate=true;let n=0;for(let t=0;t<8;t++){const q=duvar[floor(r()*duvar.length)],s=r()<.5?-1:1,x=(q[0]+q[1])/2+(r()-.5)*(q[1]-q[0]>3?2:0),v=(q[2]+q[3])/2+(r()-.5)*(q[3]-q[2]>3?2:0),en=q[1]-q[0]>3;m.compose(new T.Vector3(en?x:x+s*.108,1.42+r()*.1,en?v+s*.108:v),Q.setFromAxisAngle(UP,en?(s>0?0:pi):(s>0?pi/2:-pi/2)),bir);a.setMatrixAt(n++,m)}a.count=n;a.instanceMatrix.needsUpdate=true})
  M?.sil();M=kovalayan(ctx,K);M.obj.visible=false;root.add(M.obj)
  Object.assign(Y,{st:'bekle',t:ILK,v:0,av:'',yet:5,yor:0,hizK:1,gT:9,gor:false,ses:0,kod:0});Object.assign(B,{yavas:0,sok:0,yak:null,canli:0,t0:zaman(),kart:0,uyari:0,sonSt:'',ekran:0});icte=true;yT=0;bendeydi=false;yeniT=arkadaslar().length?1.5:0;halka.visible=false;for(const q of atik)q.t=-1,q.g.visible=false
  vhs.className='on';kartCiz();tvK.querySelector('small').textContent=K.ad;tvK.style.setProperty('--kv',K.renk[1]);if(K.yt?.length)tv.ac(K.yt);soh.replaceChildren()}
 const kartCiz=()=>{const [a,b,c]=['b','span','p'].map(q=>kart.querySelector(q));a.textContent=K.ad;b.textContent=K.alt;c.textContent=K.ipucu;kart.style.setProperty('--y',K.renk[0]);kart.style.setProperty('--z',K.renk[1])}
 function afisCiz(K,t,i){return yazi(384,512,(g,w,h)=>{const [y,b]=K.renk;g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle=y;if(i===0)for(let k=0;k<6;k+=2)g.fillRect(k*w/6,0,w/6,h*.62);else if(i===1){g.beginPath();g.arc(w/2,h*.34,118,0,7);g.fill();g.fillStyle=b;g.beginPath();g.arc(w/2,h*.34,70,0,7);g.fill()}else for(let k=-3;k<6;k++){g.save();g.translate(k*96,0);g.beginPath();g.moveTo(0,h*.62);g.lineTo(48,h*.62);g.lineTo(208,0);g.lineTo(160,0);g.fill();g.restore()}
   g.fillStyle=b;g.fillRect(0,h*.62,w,h*.38);g.fillStyle=y;g.textAlign='center';g.textBaseline='middle';g.font='900 74px Outfit,sans-serif';g.fillText(t,w/2,h*.8,w-44);for(let k=0;k<500;k++){g.fillStyle='rgba(60,40,10,'+rnd()*.14+')';g.fillRect(rnd()*w,rnd()*h,1+rnd()*5,1+rnd()*3)}g.strokeStyle='rgba(40,26,6,.5)';g.lineWidth=8;g.strokeRect(0,0,w,h)})}
 const kalan=()=>{let n=0;for(let i=0;i<KASET;i++)n+=R&&!(R.al>>i&1)?1:0;return n}
 function kasetAlindi(benim){const n=KASET-kalan();kaset.forEach((g,i)=>g.visible=!(R.al>>i&1));bank.play(n===KASET?'jingles_PIZZA03':'ui_confirmation_001',{vol:.45});notify(n===KASET?'Üç kaset tamam. Çıkış kapısı açıldı, haritada yeşil.':(benim?'Kaset alındı: ':'Arkadaşın kaset buldu: ')+n+' / '+KASET,2400)}
 // ═════ yürütenin işi
 const dur=(st,t,o)=>Object.assign(Y,{st,t,...o}),duyur=(tip,o={})=>{const d=[tip,m2(Y.x),m2(Y.z),m2(Y.a),m2(o.x??0),m2(o.z??0)];net.yakin('sariYet',d);yetenek(d)}
 function dog(L){ // en yakın oyuncudan 5–8 hücre uzakta, kimsenin göremediği bir köşede
  const p=L[0];dol(no(p.x,p.z));uzKimden=-1;const A=[];for(let k=0;k<N*N;k++)if(uz[k]>=5&&uz[k]<=8)A.push(k);if(!A.length)for(let k=0;k<N*N;k++)if(uz[k]>=4)A.push(k);A.sort(()=>rnd()-.5);const k=A.find(k=>L.every(q=>!duz(...orta(k),q.x,q.z,.02)))??A[0]??N*N-1;[Y.x,Y.z]=orta(k);Y.a=atan2(p.x-Y.x,p.z-Y.z)}
 function yurut(dt,c){
  const L=herkes(c);Y.t-=dt;if(!L.length){Y.v*=exp(-dt*6);return}
  if(Y.st==='bekle'){if(Y.t<=0){dog(L);dur('gel',1.5,{v:0,av:L[0].id})}return}
  // av: en yakın; yeni ava geçmek için belirgin daha yakın olmalı
  let p=null,pd=1e9;for(const q of L){const d=hypot(q.x-Y.x,q.z-Y.z)-(q.id===Y.av?3:0);if(d<pd){pd=d;p=q}}Y.av=p.id;const d=hypot(p.x-Y.x,p.z-Y.z),H=HUY[K.huy]
  const gor=d<26&&duz(Y.x,Y.z,p.x,p.z,.05);Y.gor=gor;Y.canli=max(0,(Y.canli||0)-dt)
  if(gor||Y.canli>0||p.v>4.2&&d<11||d<3.2){Y.gx=p.x;Y.gz=p.z;Y.gT=0}else Y.gT+=dt
  Y.yet-=dt;if(Y.st==='kov')Y.yor+=dt
  if(Y.st==='gel'){Y.v=0;Y.a+=wrap(atan2(p.x-Y.x,p.z-Y.z)-Y.a)*min(1,dt*6);if(Y.t<=0)dur('kov',0,{gx:p.x,gz:p.z,gT:0,yor:0});return}
  if(Y.st==='sersem'||Y.st==='mola'){Y.v*=exp(-dt*7);if(Y.t<=0)dur('kov',0,{yor:Y.st==='mola'?0:Y.yor,gx:p.x,gz:p.z,gT:0});return}
  if(Y.st==='hazir'){Y.v*=exp(-dt*9);if(!H.dal||Y.t>.22)Y.a+=wrap(atan2(p.x-Y.x,p.z-Y.z)-Y.a)*min(1,dt*9);if(Y.t<=0){
    if(H.dal)return dur('dal',H.sur,{da:Y.a})
    if(K.huy==='terlik'){const s=d/12.5,nx=p.x+(p.x-(Y.px??p.x))*s,nz=p.z+(p.z-(Y.pz??p.z))*s;duyur('at',{x:nx,z:nz})}else if(K.huy==='ey')duyur('dalga');else if(K.huy==='kukre')duyur('karart');else if(K.huy==='yayin'){Y.canli=4.5;duyur('canli')}
    dur('kov',0)}return}
  if(Y.st==='dal'){const h=wrap(atan2(p.x-Y.x,p.z-Y.z)-Y.da);Y.da+=clamp(h,-1,1)*dt*(K.huy==='boga'?.55:.35);Y.a=Y.da;Y.v+=(H.dal-Y.v)*min(1,dt*9);const x=Y.x+sin(Y.da)*Y.v*dt,v=Y.z+cos(Y.da)*Y.v*dt;if(z.free(x,v,.42)){Y.x=x;Y.z=v}else{duyur('tos');return dur('sersem',K.huy==='boga'?2.4:1.3,{yet:H.her,v:0})}if(Y.t<=0)dur('kov',0,{yet:H.her});return}
  // oyuncunun hızı (terlik öndelemesi ve dönüşleri kesmek için)
  const e=min(1,dt*6);Y.ox=(Y.ox??p.x)+(p.x-(Y.ox??p.x))*e;Y.oz=(Y.oz??p.z)+(p.z-(Y.oz??p.z))*e;const hvx=(p.x-Y.ox)*6,hvz=(p.z-Y.oz)*6;Y.px=p.x-hvx;Y.pz=p.z-hvz
  if(Y.yor>YORUL&&d>4)return dur('mola',MOLA)
  if(Y.yet<=0&&d<H.uz&&d>2.6&&Y.st==='kov'&&(!H.gor||gor&&(!H.dal||duz(Y.x,Y.z,p.x,p.z,.42)))){Y.yet=H.her*(.85+rnd()*.3);if(K.huy==='tempo')duyur('ses');else{duyur('haz');return dur('hazir',H.haz)}}
  // hedef: görüyorsa az önü, yitirdiyse son görülen yer, oraya da vardıysa gezinir
  let hx,hz;if(Y.gT<2.2){Y.st='kov';const s=gor?min(.35,d/14):0;hx=Y.gx+hvx*s;hz=Y.gz+hvz*s;if(s&&!duz(p.x,p.z,hx,hz,.3)){hx=Y.gx;hz=Y.gz}}
  else{if(Y.st!=='ara'){Y.st='ara';Y.wx=Y.gx;Y.wz=Y.gz;Y.wt=0}Y.wt+=dt;if(hypot(Y.wx-Y.x,Y.wz-Y.z)<.9||Y.wt>7){Y.wt=0;const k=no(p.x,p.z),h=[[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,-2],[1,-2],[-1,2]][floor(rnd()*8)],gi=clamp(k%N+h[0],0,N-1),gj=clamp(floor(k/N)+h[1],0,N-1);[Y.wx,Y.wz]=orta(gj*N+gi)}hx=Y.wx;hz=Y.wz}
  // hız: lastik bant. Çok uzaksa yetişir, ensendeyse bir nebze bırakır; hata yapmayan koşucu kaçabilir
  let hz_=Y.st==='ara'?3.4:K.hiz*(d>15?1.22:d>9?1.1:d<2.6?.97:1)*(Y.canli>0?1.1:1)*(GS.assist&&L.length<2?.86:1);if(K.huy==='tempo'){Y.hizK=clamp(Y.hizK+(gor?dt*.045:-dt*.22),1,1.3);hz_*=Y.hizK}
  if(K.huy==='vurus'&&Y.st==='kov'){const s=sonVurus(K.ezgi,(net.saat()-R.t0)/1000);hz_*=.24+1.03*exp(-s*3.9)}
  yuru(dt,hx,hz,hz_)}
 function yuru(dt,hx,hz,v){
  Y.yoT-=dt;if(Y.yoT<=0||hypot(Y.yoX-Y.x,Y.yoZ-Y.z)<.35){Y.yoT=.12;[Y.yoX,Y.yoZ]=yolNokta(hx,hz)}
  const dx=Y.yoX-Y.x,dz=Y.yoZ-Y.z,l=hypot(dx,dz);if(l<.05){Y.v*=exp(-dt*5);return}
  // gövde döner, hız yönü gövdeyi izler: keskin dönüşte kendiliğinden yavaşlar
  const fark=wrap(atan2(dx,dz)-Y.a),don=K.huy==='boga'?4.4:8.5;Y.a=wrap(Y.a+clamp(fark*9,-don,don)*dt);const hv=v*max(.3,cos(min(1.4,abs(fark))));Y.v+=(hv-Y.v)*min(1,dt*(hv>Y.v?K.huy==='vurus'?14:3.2:7))
  // yürüyüş hedefe doğru çekilir ki geniş kavis duvara sürtmesin
  const k=clamp(abs(fark)*.9,.25,1),mx=sin(Y.a)*(1-k)+dx/l*k,mz=cos(Y.a)*(1-k)+dz/l*k,q=hypot(mx,mz)||1,sx=mx/q*Y.v*dt,sz=mz/q*Y.v*dt,x0=Y.x,z0=Y.z;if(z.free(Y.x+sx,Y.z+sz,.3)){Y.x+=sx;Y.z+=sz}else if(z.free(Y.x+sx,Y.z,.3))Y.x+=sx;else if(z.free(Y.x,Y.z+sz,.3))Y.z+=sz
  // sıkışırsa hücre ortasına süzülür
  if(hypot(Y.x-x0,Y.z-z0)<Y.v*dt*.15){if((Y.kod+=dt)>.35){const [a,b]=orta(no(Y.x,Y.z)),g=min(1,dt*5);Y.x+=(a-Y.x)*g;Y.z+=(b-Y.z)*g}}else Y.kod=0}
 // ═════ yetenekler: her ekranda
 const uzak=()=>hypot(Y.x-B.x,Y.z-B.z),yakinlik=(r=24)=>clamp(1-uzak()/r,0,1)
 const soyle=()=>{if(M){M.kafaYeri(v3);chaos.floatText(K.soz[floor(rnd()*K.soz.length)],v3.x,v3.y+.35,v3.z,true)}}
 function yetenek([tip,x,v,a,hx,hz]){
  if(!icte||!M)return;const d=hypot(x-B.x,v-B.z),g=clamp(1.15-d/26,.08,1)
  if(tip==='haz'){soyle();Y.ses=1;ses.bagir(K.huy,g);return}
  if(tip==='ses'){ses.bagir(K.huy,g*.8);Y.ses=.6;return}
  if(tip==='dalga'){halka.position.set(x,.06,v);halka.userData.t=0;halka.userData.v=0;halka.visible=true;Y.ses=1}
  if(tip==='karart'){B.sok=3.6;Y.ses=1;shake(.5*g);bank.play('ui_switch_002',{vol:.5,rate:.5})}
  if(tip==='canli'){B.canli=4.5;ses.bagir('yayin',.9);sohbet(5)}
  if(tip==='at'){const q=atik.find(q=>q.t<0)||atik[0],l=hypot(hx-x,hz-v)||1;Object.assign(q,{t:0,x,z:v,dx:(hx-x)/l,dz:(hz-v)/l,vur:0});q.g.visible=true;ses.bagir('terlik',g)}
  if(tip==='tos'){shake(.7*g);bank.play('impact_soft_heavy',{vol:.9*g,rate:.7});bank.play('bonk',{vol:.6*g});for(let i=0;i<16;i++)chaos.bits.emit(x+z.wx+sin(a)*.5,1+rnd(),v+z.wz+cos(a)*.5,(rnd()-.5)*3,1+rnd()*2,(rnd()-.5)*3,{color:i%2?'#d8cc92':'#a8985e',s:.05,life:.9,g:7})}}
 net.on('sariYet',d=>{if(!yurutur())yetenek(d)})
 // Küçük numaralı biri sonradan girerse kovalayan ona son haliyle devredilir, baştan başlamaz.
 net.on('sariDevir',m=>{if(!icte||!yurutur()||m[0]!==R?.no||Y.st!=='bekle')return;const [,st,x,v,a,t]=m;yeniT=0;if(st==='bekle')Y.t=min(Y.t,t);else Object.assign(Y,{x,z:v,a,v:0}),dur(st==='mola'?'mola':'kov',st==='mola'?max(1.5,t):0)})
 net.on('sariY',m=>{if(!icte||yurutur()||m[0]!==R?.no)return;const [,st,x,v,a,hiz,av,gor]=m,yeni=/yok|bekle/.test(Y.st)||hypot(x-Y.x,v-Y.z)>6;Object.assign(Y,{st,hx:x,hz:v,ha:a,v:hiz,av,gor:!!gor,t:1});if(yeni)Object.assign(Y,{x,z:v,a})})
 net.on('sariYak',()=>{if(icte&&yurutur()&&Y.st!=='mola')dur('mola',3.2)})
 const SOHBET=['KAÇÇÇ','arkanda arkanda','sola dön sola','bu oda sonsuz mu','F','klip alın','yakalandı yakalandı','abi dur bi','duvara yapış','ışığı takip et','koş kardeşim koş','kaset orada işte','haritaya bak','kalp atışım hızlandı','terledim','yayın efsane'],AD=['mavi_34','gönenli','kartal34','sarikiz','uykusuz','cayci','misafir7','deniz_k','tostcu']
 const sohbet=n=>{B.soh=n;B.sohT=0}
 // ═════ yakalanma
 function yakala(){B.yak={t:0,d:zaman()-B.t0};ctx.kilit(true);net.yakin('sariYak',1);if(yurutur())dur('mola',3.2);const k=store.d.sariDefter||(store.d.sariDefter={}),q=k[K.k]||(k[K.k]=[0,0]);q[0]++;store.save();soyle();ses.bagir(K.huy,1);ses.dur()
  if(GS.aniKorku!==false){bank.play('roar',{vol:.7,rate:.7,jitter:0});shake(.9)}}
 const sure=s=>s<60?round(s)+' saniye':floor(s/60)+' dakika '+round(s%60)+' saniye'
 const v3=new T.Vector3(),bak=new T.Vector3()
 function kare(dt,c,S){
  if(!R||!M)return;const t=zaman(),oyun=c.page==='play';B.x=c.x;B.z=c.z;tv.sus(!/^(play|pause|menu)$/.test(c.page)&&!oyun)
  if(c.page==='pause'&&!net.odada)return
  const bende=yurutur();yeniT-=dt;if(bendeydi&&!bende&&Y.st!=='yok')net.yakin('sariDevir',[R.no,Y.st,m2(Y.x),m2(Y.z),m2(Y.a),m2(Y.t)]);bendeydi=bende
  if(bende){if(!oyun&&!net.odada)return;yurut(min(dt,.05),c);if(net.kalabalik&&yeniT<=0&&(yT-=dt)<=0){yT=.1;net.yakin('sariY',[R.no,Y.st,m2(Y.x),m2(Y.z),m2(Y.a),m2(Y.v),Y.av,Y.gor?1:0])}}
  else if(!/yok|bekle/.test(Y.st)){const e=1-exp(-dt*10);Y.hx+=sin(Y.ha)*Y.v*dt*.8;Y.hz+=cos(Y.ha)*Y.v*dt*.8;Y.x+=(Y.hx-Y.x)*e;Y.z+=(Y.hz-Y.z)*e;Y.a+=wrap(Y.ha-Y.a)*e;Y.canli=max(0,(Y.canli||0)-dt)}
  const var_=!/yok|bekle/.test(Y.st),d=var_?uzak():99,acik=var_&&d<30&&duz(c.x,c.z,Y.x,Y.z,.03),kov=/kov|hazir|dal/.test(Y.st)
  // geldi: kart, söz, ezgi
  if(var_&&B.sonSt!=='v'){B.sonSt='v';B.kart=5;ses.basla(K.ezgi);M.obj.visible=true;ses.cizirti(.5,.25);ses.bagir(K.huy,.7);if(GS.flash!==false)B.sok=.5;sohbet(K.k==='htalks'?4:0)}
  kart.className=B.kart>0&&oyun?'on':'';B.kart-=dt
  // gövde
  Y.ses=max(0,Y.ses-dt*(Y.st==='hazir'?0:1.1));const vs=sonVurus('davul',(net.saat()-R.t0)/1000);M.obj.position.set(Y.x,0,Y.z);M.obj.rotation.y=Y.a+pi;if(var_)M.kare(dt,t,{v:Y.v,ses:max(Y.ses,K.huy==='vurus'?.5*exp(-vs*4):.22+.2*sin(t*9)*(kov?1:0)),vur:vs,dal:Y.st==='dal',poz:Y.st==='mola'||Y.st==='sersem'?'sersem':''})
  if(var_&&Y.v>.4&&(B.ad+=Y.v*dt)>(K.hayvan?1.5:Y.v>4?1.55:1)){B.ad=0;const g=clamp(1-d/20,0,1),yan=c.yaw;if(g>0){const dx=Y.x-c.x,dz=Y.z-c.z;bank.play(K.hayvan?'hoof':'footstep_carpet',{vol:(K.hayvan?.7:.9)*g*g+.08*g,rate:.75,pan:clamp((dx*cos(yan)-dz*sin(yan))/(d+1.5),-1,1),lowpass:acik?0:900})}}
  // ses: yakınlık ve duvar
  {const dx=Y.x-c.x,dz=Y.z-c.z,g=var_&&!B.yak&&oyun?clamp(1.08-d/30,.07,1)**1.3:0;ses.kare({g,acik:acik?1:0,p:(dx*cos(c.yaw)-dz*sin(c.yaw))/(d+2),hizli:kov?1:0,kis:tv.caliyor?.9:0,t0:K.huy==='vurus'?(net.saat()-R.t0)/1000:null});tv.kare(dt,var_&&!B.yak&&oyun?min(1,(GS.master??1)*(GS.music??1)*(.12+.88*g)):0)}
  // kalp, yön oku, kenar kızarması
  const teh=var_&&kov?clamp(1-d/13,0,1):0;if(teh>0&&!B.yak){B.kalp-=dt;if(B.kalp<0){B.kalp=1-.58*teh;bank.play('impact_soft_heavy',{vol:.12+.35*teh,rate:.42,jitter:0});bank.play('impact_soft_heavy',{vol:.08+.25*teh,rate:.36,jitter:0,delay:.16})}}
  vhs.style.setProperty('--t',teh.toFixed(2));{const s=floor(t-B.t0),y=('0'+floor(s/60)).slice(-2)+':'+('0'+s%60).slice(-2);if(vhs.y!==y){vhs.y=y;vhs.lastChild.textContent=y}}vhs.classList.toggle('on',oyun&&!ctx.photo?.());vhs.classList.toggle('sakin',!!GS.reduceMotion)
  {const a=wrap(atan2(-(Y.x-c.x),-(Y.z-c.z))-c.yaw),g=oyun&&!B.yak&&var_&&Y.st!=='mola'&&d<16&&abs(a)>.62;yon.className=g?'on':'';if(g){yon.style.transform=`translate(-50%,-50%) rotate(${-a}rad) translateY(calc(var(--r)*-1))`;yon.style.opacity=.35+.65*clamp(1-d/16,0,1)}}
  tvK.classList.toggle('gizli',!oyun)
  // kasetler
  kaset.forEach((g,i)=>{if(!g.visible)return;const m=g.userData.m;m.rotation.y=t*1.6+i;m.position.y=1.05+.07*sin(t*2.2+i);if(!B.yak&&hypot(g.position.x-c.x,g.position.z-c.z)<1.05){R.al|=1<<i;koyTur();kasetAlindi(true);chaos.burst(g.position.x+z.wx,1.1,g.position.z+z.wz,18,{color:'#8fe6ff',s:.035,life:.8,g:3},1.5,2)}})
  {const a=!kalan(),p=.6+.4*sin(t*(a?4:9));lambaM.color.setRGB(a?.2:2.4*p,a?2.4*p:.15,.15)}
  // dalga
  if(halka.visible){const u=halka.userData;u.t+=dt;const r=u.t*12.5;halka.scale.set(r,1,r);halkaM.opacity=.85*clamp(1-r/10,0,1);const q=hypot(halka.position.x-c.x,halka.position.z-c.z);if(!u.v&&r>=q){u.v=1;if(q<9.5&&duz(halka.position.x,halka.position.z,c.x,c.z,.03)){B.yavas=max(B.yavas,1.7);shake(.5);chaos.floatText('Sersemledin',c.P.x,c.P.y+2.1,c.P.z)}}if(r>10)halka.visible=false}
  // terlik
  for(const q of atik){if(q.t<0)continue;q.t+=dt;q.x+=q.dx*12.5*dt;q.z+=q.dz*12.5*dt;q.g.position.set(q.x,1.25+.5*sin(min(1,q.t/.9)*pi),q.z);q.g.rotation.set(q.t*9,q.t*14,0);if(!q.vur&&hypot(q.x-c.x,q.z-c.z)<.55){q.vur=1;B.yavas=max(B.yavas,1.5);bank.play('splat',{vol:.5});bank.play('impact_punch_medium',{vol:.7});shake(.45);chaos.floatText('Terlik!',c.P.x,c.P.y+2.1,c.P.z,true);q.t=9}else if(!z.free(q.x,q.z,.06)){bank.play('impact_soft_medium',{vol:.4});q.t=9}if(q.t>2.2){q.t=-1;q.g.visible=false}}
  // yavaşlama ve ışık
  B.yavas=max(0,B.yavas-dt);{const h=B.yavas>0?.52:1;if(h!==B.hiz){B.hiz=h;ctx.hiz(h)}}
  {const s=B.sok>0;B.sok=max(0,B.sok-dt);const k=s?(K.huy==='kukre'&&B.sok>.3?.05:rnd()<.5?.15:.8):acik&&d<9&&rnd()<dt*5?.35:1;if(s||B.iz){for(const l of z.lamps)l.k=k;B.iz=s||k<1}ctx.panel(s?max(.12,k):1)}
  // canlı yayın sohbeti
  B.canli=max(0,B.canli-dt);vhs.classList.toggle('canli',B.canli>0);if(B.soh>0){B.sohT-=dt;if(B.sohT<=0){B.soh--;B.sohT=.5+rnd()*.5;const p=document.createElement('p'),b=document.createElement('b');b.textContent=AD[floor(rnd()*AD.length)];b.style.color=`hsl(${floor(rnd()*360)} 85% 72%)`;p.append(b,' '+SOHBET[floor(rnd()*SOHBET.length)]);soh.append(p);while(soh.children.length>5)soh.firstChild.remove();setTimeout(()=>p.remove(),5200)}}
  // temas
  if(!B.yak&&var_&&oyun&&/kov|dal|ara/.test(Y.st)&&d<(K.hayvan?1.25:1.0)&&t-B.t0>3&&acik)yakala()
  if(B.yak){const q=B.yak;q.t+=dt;if(q.t>1.35&&!q.k){q.k=1;karCiz();kar.className='on';kar.querySelector('b').textContent=K.ad+' yakaladı';kar.querySelector('span').textContent=sure(q.d)+' dayandın · '+(KASET-kalan())+' / '+KASET+' kaset';ses.cizirti(1.5,.35)}if(q.k&&q.t<4)karCiz();if(q.t>3.4&&!q.c){q.c=1;ctx.cik()}}}
 function karCiz(){const d=kc.createImageData(160,90);for(let i=0;i<d.data.length;i+=4){const v=rnd()*(rnd()<.03?255:150);d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}kc.putImageData(d,0,0)}
 // yakalanınca kamera yüzüne yapışır
 function kamera(cam,dt){const q=B.yak;if(!q||GS.aniKorku===false||!M)return false;M.kafaYeri(v3);const e=min(1,q.t/.22),f=K.hayvan?1.9:1.02-.16*e,s=GS.reduceMotion?0:.02,a=Y.a;cam.position.set(v3.x+sin(a)*f+(rnd()-.5)*s,v3.y+.02+(rnd()-.5)*s,v3.z+cos(a)*f);bak.copy(v3);cam.lookAt(bak);cam.fov=58-8*e;cam.updateProjectionMatrix();Y.ses=1;return true}
 return {turAc,kur,kare,kamera,kalan,tohum:()=>R.no,get K(){return K},Y,B,get R(){return R},tv,
  hud:()=>[R&&B.sonSt==='v'?K.ad:'Sarı odalar',!R?'':kalan()?'Kaset '+(KASET-kalan())+' / '+KASET:'Çıkış açık'],
  mini(g){const t=zaman();for(const q of kaset)if(q.visible&&(hypot(q.position.x-B.x,q.position.z-B.z)<11||hal().vis[no(q.position.x,q.position.z)])){g.fillStyle='#39c6ff';g.fillRect(q.position.x-.6,q.position.z-.4,1.2,.8)}const S=hal();if(!kalan()&&S){g.fillStyle=sin(t*6)>0?'#3dff7a':'#e8ffe0';g.beginPath();g.arc(S.x,S.z,1,0,7);g.fill()}if(!/yok|bekle/.test(Y.st)&&uzak()<17){g.fillStyle='#ff2e2e';g.beginPath();g.arc(Y.x,Y.z,.85+.2*sin(t*9),0,7);g.fill()}},
  kactin(){const k=store.d.sariDefter||(store.d.sariDefter={}),q=k[K.k]||(k[K.k]=[0,0]);q[1]++;store.save();return {ilk:q[1]===1,hepsi:KIM.every(a=>k[a.k]?.[1]>0),kac:KIM.filter(a=>k[a.k]?.[1]>0).length,say:KIM.length,sure:sure(zaman()-B.t0)}},
  bitir(){icte=false;tv.kapat();ses.dur();M?.sil();M=null;ctx.hiz(1);B.hiz=1;B.yak=null;B.sok=0;ctx.kilit(false);ctx.panel(1);for(const e of [vhs,kart,yon,kar])e.className='';soh.replaceChildren();halka.visible=false;for(const q of atik)q.t=-1,q.g.visible=false;for(const g of kaset)g.visible=false;Y.st='yok'},
  set zorla(v){D={zorla:v}}}
}
