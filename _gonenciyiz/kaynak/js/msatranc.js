import {registerTableGame,gunluk,olay} from './masa.js'
import {basla,hamleler,oyna,sah,tehdit,anahtar,yetersiz,matEder,yaz,dusun,beyaz,puanla} from './satranc.js'
import {tas as model,tasYukle} from './mtas.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
// Satranç masası: tahta, taşlar, saat, berabere kuralları. Kuralların kendisi satranc.js'te.
const {floor,max,random,PI:pi}=Math,K=.078,UST=.0335,TAS={Q:'Vezir',R:'Kale',B:'Fil',N:'At'},dk=n=>floor(n/60)+':'+String(floor(n%60)).padStart(2,'0')
function kur(S){S.s=basla();S.id=S.s.b.map((p,k)=>p==='.'?0:k+1);S.al=[];S.H={[anahtar(S.s)]:1};S.son=null;S.bitti=null;S.tk=-1;S.dn=!S.dn;S.renk=S.dn?[1,0]:[0,1];S.saat=[S.sn,S.sn];S.gc=[];S.wait=0;S.turnKey++;S.no=0;S.log=[];S.oy++;S.ol=[]}
const bit=(S,g,t,api)=>{S.bitti={g,t};S.tk=-1;S.turnKey++;gunluk(S,t);api.sfx(g<0?'ui_select_001':'ui_confirmation_001');if(g>=0)api.galip(g,'satranc')}
// parçalar: gövdeler torna, at kesit
let G=null,M=null
function govde(T){if(G)return G;const V=(L)=>L.map(([x,y])=>new T.Vector2(x,y)),tor=(L,n=28)=>new T.LatheGeometry(V(L),n),kut=(w,h,d,x,y,z)=>new T.BoxGeometry(w,h,d).translate(x,y,z),top=(r,y,sy=1)=>new T.SphereGeometry(r,20,14).scale(1,sy,1).translate(0,y,0)
 const tab=r=>[[0,0],[r,0],[r,.005],[r*.94,.0085],[r*.80,.010],[r*.78,.013]],cat=(...L)=>{const g=mergeGeometries(L.map(q=>{const n=q.index?q.toNonIndexed():q;n.deleteAttribute('uv');return n}));g.userData.ortak=true;return g}
 const s=new T.Shape(),n=[[-.013,.012],[-.015,.024],[-.010,.036],[-.011,.047],[-.007,.058],[-.004,.066],[.000,.060],[.008,.056],[.019,.043],[.021,.037],[.016,.033],[.007,.038],[.004,.036],[.011,.026],[.014,.012]];s.moveTo(...n[0]);s.splineThru(n.slice(1,5).map(q=>new T.Vector2(...q)));s.lineTo(...n[5]);s.lineTo(...n[6]);s.splineThru(n.slice(7,9).map(q=>new T.Vector2(...q)));s.lineTo(...n[9]);s.lineTo(...n[10]);s.lineTo(...n[11]);s.lineTo(...n[12]);s.splineThru(n.slice(13).map(q=>new T.Vector2(...q)));s.closePath()
 const at=new T.ExtrudeGeometry(s,{depth:.010,bevelEnabled:true,bevelThickness:.0035,bevelSize:.0025,bevelSegments:3,curveSegments:10}).translate(0,0,-.005).rotateY(pi/2)
 G={P:cat(tor([...tab(.021),[.009,.020],[.0065,.032],[.012,.034],[.012,.036],[.006,.038],[0,.038]]),top(.0105,.045)),
  R:cat(tor([...tab(.024),[.014,.020],[.0125,.040],[.017,.043],[.018,.056],[.013,.056],[.013,.050],[0,.050]]),...[0,1,2,3,4].map(i=>kut(.007,.006,.0055,0,.058,.0155).rotateY(i*pi*.4))),
  N:cat(tor([...tab(.024),[.017,.015],[0,.016]]),at),
  B:cat(tor([...tab(.023),[.010,.022],[.007,.044],[.0135,.046],[.0135,.048],[.007,.050],[.0115,.057],[.010,.066],[.004,.074],[0,.076]]),top(.0038,.0785)),
  Q:cat(tor([...tab(.026),[.013,.024],[.0085,.056],[.0155,.058],[.0155,.061],[.009,.063],[.0165,.081],[.013,.082],[.010,.079],[0,.081]]),top(.0048,.086),...Array.from({length:8},(_,i)=>new T.SphereGeometry(.0026,8,6).translate(Math.sin(i*pi/4)*.0155,.083,Math.cos(i*pi/4)*.0155))),
  K:cat(tor([...tab(.027),[.014,.024],[.0092,.060],[.0165,.062],[.0165,.065],[.0095,.067],[.0155,.084],[.011,.088],[0,.090]]),kut(.0042,.016,.0042,0,.0975,0),kut(.0125,.0042,.0042,0,.0985,0))}
 M=['#efe3c8','#2c2320'].map((c,i)=>new T.MeshPhysicalMaterial({color:c,roughness:i?.32:.42,clearcoat:.5,clearcoatRoughness:.25,envMapIntensity:i?1.1:.6}));return G}
function tahta(T){const y=model('satranc_tahta_h','satranc_tahta');if(y){const G=new T.Group();y.scale.setScalar(K);y.position.y=UST-.01*K;y.castShadow=true;G.add(y);return G}
 const n=1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),e=n*.05,q=(n-2*e)/8;g.fillStyle='#4a2f1d';g.fillRect(0,0,n,n)
 for(let y=0;y<8;y++)for(let x=0;x<8;x++){const a=(x+y)%2;g.fillStyle=a?'#8a5a35':'#e6cfa2';g.fillRect(e+x*q,e+y*q,q,q);g.save();g.beginPath();g.rect(e+x*q,e+y*q,q,q);g.clip();g.strokeStyle=a?'#0002':'#7a4a1a1c';for(let i=0;i<9;i++){g.lineWidth=1+random()*3;const u=e+y*q+random()*q;g.beginPath();g.moveTo(e+x*q,u);g.bezierCurveTo(e+x*q+q*.3,u+random()*14-7,e+x*q+q*.6,u+random()*14-7,e+x*q+q,u+random()*8-4);g.stroke()}g.restore()}
 g.strokeStyle='#d8b26a';g.lineWidth=4;g.strokeRect(e-4,e-4,n-2*e+8,n-2*e+8);g.fillStyle='#ecd9ae';g.font='800 30px Outfit, Arial';g.textAlign='center';g.textBaseline='middle'
 for(let i=0;i<8;i++){g.fillText('abcdefgh'[i],e+(i+.5)*q,n-e/2);g.fillText(String(8-i),e/2,e+(i+.5)*q);g.save();g.translate(e+(i+.5)*q,e/2);g.rotate(pi);g.fillText('abcdefgh'[i],0,0);g.restore();g.save();g.translate(n-e/2,e+(i+.5)*q);g.rotate(pi);g.fillText(String(8-i),0,0);g.restore()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;const w=K*8/.9,G=new T.Group(),k=new T.Mesh(new T.BoxGeometry(w,UST-.001,w),new T.MeshStandardMaterial({color:'#3a2416',roughness:.5}));k.position.y=(UST-.001)/2;k.castShadow=k.receiveShadow=true;const u=new T.Mesh(new T.PlaneGeometry(w,w).rotateX(-pi/2),new T.MeshStandardMaterial({map:t,roughness:.45,envMapIntensity:.5}));u.position.y=UST;u.receiveShadow=true;G.add(k,u);return G}
const yon=(v,me)=>me>=0&&!v.renk[me]?-1:1,yer=(k,y)=>[((k&7)-3.5)*K*y,(3.5-(k>>3))*K*y]
const DG={P:1,N:3,B:3,R:5,Q:9},fark=(v,p)=>{let d=0;for(const q of v.s.b)if(DG[q.toUpperCase()])d+=DG[q.toUpperCase()]*(beyaz(q)?1:-1);if(!v.renk[p])d=-d;return d>0?' +'+d:''}
// şahı tehdit eden taşların kareleri: tek tek kaldırıp bakılır
const cekenler=s=>{const w=s.w,k=s.b.indexOf(w?'K':'k');return s.b.map((p,i)=>{if(p==='.'||beyaz(p)===!!w)return -1;const b=s.b.map((q,j)=>j===i||q==='.'||beyaz(q)===!!w?q:'.').map((q,j)=>q==='.'&&s.b[j]!=='.'&&j!==k?(w?'P':'p'):q);return tehdit(b,k,!w)?i:-1}).filter(i=>i>=0)}
// ═ olayların oynatılışı
function oynat(e,{v,fx,L,me,serit,live,hareket,devir,bank}){const y=yon(v,me),yr=k=>{const [x,z]=yer(k,y);return L.mid(x,z)},ad=p=>p===me?'Sen':v.names[p],tas=i=>live.get('t'+v.oy+'_'+i)
 if(e.t==='oyna'){const T=e.k.toUpperCase(),q=tas(e.i),A=yr(e.a),B=yr(e.b),d=Math.hypot(B.x-A.x,B.z-A.z),sure=(T==='P'?.34:T==='N'?.5:.42)+d*.35,agir=T!=='P',p=v.renk.indexOf(beyaz(e.k)?1:0)
  if(q){if(e.tf){q.o.position.set(A.x,UST,A.z)}hareket(q,{sure,yuk:T==='N'?.085:.022,egik:T==='N'?.22:.13,son:t=>{bank('impact_wood_medium',{vol:agir?.45:.28,rate:agir?1.25:1.7});if(agir||e.al)fx.toz(t.x,UST,t.z);if(e.al)fx.titre(.002);if(e.tf){fx.halka(t.x,UST+.01,t.z,'#ffd23f',{r0:.02,r1:.12,t:.7});fx.muhur(TAS[e.tf],t.x,.15,t.z,{zemin:'#ffd23f',renk:'#0b0b0d',boy:.05,t:1.2})}}})}
  if(e.al){const c=tas(e.al[0]),l=d||1;if(c)devir(c,{dl:sure*.86,yon:[(B.x-A.x)/l,(B.z-A.z)/l],son:()=>bank('impact_wood_medium',{vol:.3,rate:1.5})})}
  if(e.rok){const r=tas(e.rok);if(r)hareket(r,{dl:.16,sure:.55,yuk:.06,son:()=>bank('impact_wood_medium',{vol:.4,rate:1.2})});serit(ad(p)+(p===me?' rok yaptın':' rok yaptı'))}
  if(e.sah&&!v.bitti?.m){const w=v.s.w,k=yr(v.s.b.indexOf(w?'K':'k')),h=v.renk.indexOf(w);for(let i=0;i<3;i++)fx.halka(k.x,UST+.004,k.z,'#ff2a2a',{r0:.03,r1:.085,t:.5,dl:sure+i*.28});fx.muhur('Şah',k.x*.86,.12,k.z*.86,{zemin:'#ff3b48',boy:.05,t:1.1,dl:sure,sesi:'ui_error_004'});for(const i of cekenler(v.s))fx.cizgi(yr(i),k,'#ff2a2a',{y:UST+.02,dl:sure,t:.9});serit(h===me?'Şahın tehdit altında':v.names[h]+' şah altında',h===me?'#ff3b48':'#ffd23f',sure)}}
 else if(e.t==='mat'){const k=yr(v.s.b.indexOf(v.s.w?'K':'k'));for(const i of cekenler(v.s))fx.cizgi(yr(i),k,'#ff2a2a',{y:UST+.02,dl:.5,t:1.6});fx.muhur('Mat',k.x*.55,.12,k.z*.55,{zemin:'#ff3b48',boy:.09,t:2.6,dl:1.5,vur:.003,sesi:'ui_confirmation_001'});serit(ad(e.p)+(e.p===me?' mat ettin':' mat etti'),e.p===me?'#7ee04a':'#ffd23f',1.2)}}
registerTableGame({id:'satranc',yukle:()=>tasYukle('satranc_h','satranc_siyah_h','satranc_tahta_h'),yazi:.2,olay:oynat,name:'Satranç',kisa:'Mat eden kazanır',min:2,max:2,izle:1,uzun:1,kam:[.80,.52,52,.05,12,.33,.84],info:'Fazla oturanlar maçı izler. Yeniden oynarken renkler değişir.',
 options:[{k:'sn',ad:'Süre',v:[[300,'5 dakika'],[600,'10 dakika'],[1800,'30 dakika'],[0,'Süresiz']],d:1},{k:'zor',ad:'Bot',v:[[0,'Kolay bot'],[1,'Orta bot'],[2,'Zor bot']],d:1}],
 help:'<p>Taşa tıkla, sonra gideceği yere tıkla. Yalnız kurala uygun kareler işaretlenir.</p><p>Şah tehdit altındayken korunmak zorunludur. Kaçışı kalmayan mat olur, tehdit yokken hamlesi kalmayan pat olur ve oyun berabere biter.</p><p>Rok, geçerken alma ve terfi vardır. Aynı konum üç kez olursa ya da 50 hamle taş alınmaz ve piyon oynanmazsa sırası gelen beraberlik isteyebilir. Beş tekrar ve 75 hamlede kendiliğinden berabere biter.</p><p>Süresi biten kaybeder. Rakibin hiçbir yoldan mat edemiyorsa berabere.</p>',
 setup:({names,bots,opt})=>{const S={names:[...names],bots:[...bots],sn:opt.sn,zor:opt.zor,dn:random()<.5,turnKey:0,oy:0};kur(S);return S},
 rename(S,p,n,b){S.names[p]=n;S.bots[p]=b},turn:S=>S.bitti?-1:S.renk.indexOf(S.s.w),sure:(S,p)=>S.sn&&p>=0?max(.1,S.saat[p]):86400,over:S=>!!S.bitti,
 act(S,p,m,api){if(m.k==='tekrar'){if(!S.bitti)return false;kur(S);api.sfx('kartkar');return true}if(S.bitti)return false;const sira=S.renk[p]===S.s.w
  if(m.k==='cekil'){bit(S,1-p,S.names[p]+' çekildi',api);return true}
  if(m.k==='teklif'){if(S.tk>=0||S.sontk===S.no)return false;S.tk=p;S.sontk=S.no;gunluk(S,S.names[p]+' berabere teklif etti');return true}
  if(m.k==='cevap'){if(S.tk!==1-p)return false;if(m.v)bit(S,-1,'Anlaşarak berabere',api);else{S.tk=-1;gunluk(S,'Teklif geri çevrildi')}return true}
  if(!sira)return false
  if(m.k==='talep'){if(S.H[anahtar(S.s)]>=3)bit(S,-1,'Üç kez tekrar, berabere',api);else if(S.s.h>=100)bit(S,-1,'50 hamle kuralı, berabere',api);else return false;return true}
  if(m.k==='sure'){if(!S.sn||api.left()>.05)return false;S.saat[p]=0;if(matEder(S.s.b,S.renk[1-p]))bit(S,1-p,S.names[p]+' süresini bitirdi',api);else bit(S,-1,'Süre bitti, rakibin taşı yetmiyor: berabere',api);return true}
  if(m.k!=='oyna')return false;const L=hamleler(S.s),h=L.find(q=>q.a===m.a&&q.b===m.b&&(q.t||'')===(m.t||''));if(!h)return false
  if(S.sn)S.saat[p]=S.bots[p]?max(10,api.left()):max(0,api.left());const s=S.s,t=yaz(s,h),n=oyna(s,h),T=s.b[h.a].toUpperCase(),gk=T==='P'&&h.b===s.ep?h.b+(s.w?-8:8):h.b,al=S.id[gk]
  if(al){S.al.push([al,s.b[gk]]);S.id[gk]=0}S.id[h.b]=S.id[h.a];S.id[h.a]=0;if(T==='K'&&Math.abs(h.b-h.a)===2){const g=h.b>h.a,e=g?h.b+1:h.b-2;S.id[(h.a+h.b)/2]=S.id[e];S.id[e]=0}
  S.s=n;S.no++;S.son=[h.a,h.b];if(S.tk===1-p)S.tk=-1;S.turnKey++;olay(S,{t:'oyna',a:h.a,b:h.b,k:s.b[h.a],i:S.id[h.b],al:al?S.al[S.al.length-1]:0,rok:T==='K'&&Math.abs(h.b-h.a)===2?S.id[(h.a+h.b)/2]:0,tf:h.t||'',sah:sah(n)?1:0});const a=anahtar(n);S.H[a]=(S.H[a]||0)+1;if(!n.h)S.gc=[];S.gc.push(a);S.gc=S.gc.slice(-10);gunluk(S,(s.w?Math.ceil(S.no/2)+'. ':Math.ceil(S.no/2)+'… ')+t);api.sfx(al?'fis':'kartkoy')
  if(!hamleler(n).length){if(sah(n))bit(S,p,S.names[p]+' mat etti',api),S.bitti.m=1,olay(S,{t:'mat',p});else bit(S,-1,'Pat, berabere',api)}else if(yetersiz(n.b))bit(S,-1,'Mat edecek taş kalmadı, berabere',api);else if(S.H[a]>=5)bit(S,-1,'Beş kez tekrar, berabere',api);else if(n.h>=150)bit(S,-1,'75 hamle kuralı, berabere',api);return true},
 auto:(S)=>S.sn?{k:'sure'}:null,
 bot(v,p){const w=v.renk[p],d=puanla(v.s.b)*(w?1:-1);if(v.tk===1-p)return {k:'cevap',v:d<-60?1:0};if((v.tek>=3||v.s.h>=100)&&d<50)return {k:'talep'};const m=dusun(v.s,v.zor,v.gc||[]);return m?{k:'oyna',...m}:'dusun'},
 view:(S,p)=>({names:S.names,s:S.s,id:S.id,al:S.al,renk:S.renk,saat:S.saat.map(q=>Math.ceil(q)),sn:S.sn,zor:S.zor,son:S.son,bitti:S.bitti,ol:S.ol,tk:S.tk,tek:S.H[anahtar(S.s)]||1,no:S.no,oy:S.oy,stk:S.sontk,log:S.log,gc:S.bots[p]?S.gc:0}),
 tags:v=>v.names.map((_,p)=>({l:v.sn?dk(v.saat[p]):v.renk[p]?'Beyaz':'Siyah',saat:v.sn&&!v.bitti?1:0,s:(v.sn?v.renk[p]?'Beyaz':'Siyah':'')+fark(v,p),win:v.bitti?.g===p})),
 piece(p,T){const G=new T.Group();if(p.t==='tahta')return tahta(T);if(p.t==='iz'){const m=new T.Mesh(new T.PlaneGeometry(K,K).rotateX(-pi/2),new T.MeshBasicMaterial({color:p.color,transparent:true,opacity:.42,depthWrite:false}));G.add(m);return G}
  const y=model(beyaz(p.k)?'satranc_h':'satranc_siyah_h',p.k.toUpperCase());if(y){y.scale.setScalar(.153*K);if(p.k.toUpperCase()==='N')y.rotation.y=beyaz(p.k)?.35:-.35;G.add(y);return G}
  const g=govde(T),m=new T.Mesh(g[p.k.toUpperCase()],M[beyaz(p.k)?0:1]);m.castShadow=m.receiveShadow=true;G.add(m);return G},
 table(v,{L,me}){const y=yon(v,me),o=[{id:'tahta',t:'tahta',...L.mid(0,0),r:L.me+(y<0?pi:0),anlik:1}],at=(k)=>{const [x,z]=yer(k,y);return L.mid(x,z)}
  if(v.son)v.son.forEach((k,i)=>o.push({id:'iz'+i+'_'+k,t:'iz',color:'#d4ff1e',...at(k),y:UST+.0008,anlik:1}));if(sah(v.s)){const k=v.s.b.indexOf(v.s.w?'K':'k');o.push({id:'sah'+k,t:'iz',color:'#ff2a2a',...at(k),y:UST+.0014,anlik:1})}
  if(v.bitti?.m){const w=v.s.w,k=v.s.b.indexOf(w?'K':'k'),b=v.s.b.map((q,i)=>i===k?'.':q);for(const [dx,dy] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]){const X=(k&7)+dx,Y=(k>>3)+dy,j=Y*8+X;if(X<0||X>7||Y<0||Y>7||v.s.b[j]!=='.'&&beyaz(v.s.b[j])===!!w)continue;if(tehdit(b,j,!w))o.push({id:'kac'+j,t:'iz',color:'#ff7a5a',...at(j),y:UST+.001,anlik:1})}}
  v.s.b.forEach((p,k)=>{if(p==='.')return;const q=at(k);o.push({id:'t'+v.oy+'_'+v.id[k],t:'tas',k:p,...q,y:UST,yat:v.bitti?.m&&p===(v.s.w?'K':'k')?1:0,r:q.r+((beyaz(p)?1:-1)*y>0?pi:0),anlik:1})})
  const n=[0,0];v.al.forEach(([i,p])=>{const w=beyaz(p)?1:0,u=n[w]++,on=(w?-1:1)*y>0,q=L.mid((on?1:-1)*(K*4+.098+(u%2)*.05),(on?1:-1)*(.27-floor(u/2)*.05));o.push({id:'t'+v.oy+'_'+i,t:'tas',k:p,...q,s:.8})});return o},
 hud(v,{me,sec}){const my=me>=0,turn=my&&!v.bitti&&v.renk[me]===v.s.w,b=[],sp=[],y=yon(v,me);let tk=null;const sq=k=>({orta:yer(k,y),y:UST,r:K/2,t:'kare'})
  if(turn){const L=hamleler(v.s),T=sec&&typeof sec==='object'?sec:null,a=T?T.a:sec;if(T&&L.some(q=>q.a===T.a&&q.b===T.b))tk={anahtar:'tf'+v.no,ad:'Piyon son sıraya geldi',renk:'#ffd23f',sure:0,not:'Hangi taşa dönüşsün?',btn:[...[...'QRBN'].map(t=>({t:TAS[t],m:{k:'oyna',a:T.a,b:T.b,t},c:t==='Q'?'ana':''})),{t:'Vazgeç',m:{yerel:null}}]}
   for(const k of new Set(L.map(q=>q.a)))sp.push({...sq(k),h:.07,m:{yerel:k===a?null:k},...(k===a?{o:.6}:{gizli:1})})
   if(a!=null&&!T)for(const q of L.filter((q,i)=>q.a===a&&(!q.t||q.t==='Q'))){const al=v.s.b[q.b]!=='.'||q.b===v.s.ep&&v.s.b[a].toUpperCase()==='P';sp.push({...sq(q.b),t:al?'halka':'dolu',...(al?{r:K*.47}:{en:K*.36,boy:K*.36}),renk:al?'#ff4a3a':'#2f7a3a',o:al?.55:.8,h:al?.07:0,m:q.t?{yerel:{a,b:q.b}}:{k:'oyna',a,b:q.b}})}
   if(v.tek>=3||v.s.h>=100)b.push({t:'Berabere iste',m:{k:'talep'}})}
  if(my&&!v.bitti){if(v.tk===1-me)tk=tk||{anahtar:'br'+v.stk,ad:v.names[1-me]+' berabere istiyor',renk:'#d4ff1e',sure:0,not:'Kabul edersen oyun berabere biter.',btn:[{t:'Kabul',m:{k:'cevap',v:1},c:'ana'},{t:'Geri çevir',m:{k:'cevap',v:0}}]};else if(!b.length){b.push({t:v.tk===me?'Teklif edildi':'Berabere teklif et',m:{k:'teklif'},off:v.tk===me||v.stk===v.no});if(v.no>1)b.push(sec==='cekil'?{t:'Evet, çekil',m:{k:'cekil'},c:'kir'}:{t:'Çekil',m:{yerel:'cekil'}})}}
  if(my&&v.bitti)b.push({t:'Yeniden oyna',m:{k:'tekrar'},c:'ana'})
  const c=v.renk.indexOf(v.s.w);return {title:'Satranç'+(my?' · '+(v.renk[me]?'Beyaz':'Siyah')+' sensin':''),line:v.bitti?v.bitti.t+(v.bitti.g>=0?'. '+v.names[v.bitti.g]+' kazandı':''):(sah(v.s)?'Şah! ':'')+(turn?sec!=null&&sec!=='cekil'?'Taşın gideceği kareye tıkla':'Oynayacağın taşa tıkla':'Sıra: '+v.names[c]+(v.s.w?' (beyaz)':' (siyah)')),btn:b,teklif:tk,spots:sp,log:v.log}}
})
