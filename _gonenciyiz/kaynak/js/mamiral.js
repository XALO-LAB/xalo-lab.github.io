import {assetURL} from './assets.js'
import {tas as model,tasYukle} from './mtas.js'
import {registerTableGame,gunluk,olay} from './masa.js'
// Amiral Battı: 10x10, filo 5-4-3-3-2. Herkes filosunu aynı anda dizer. Başkasının denizinde yalnız atışlar ve batan gemiler görünür.
const {floor,max,min,abs,random,PI:pi}=Math,GEMI=[['Uçak gemisi',5],['Zırhlı',4],['Kruvazör',3],['Denizaltı',3],['Muhrip',2]],N=10,HRF='ABCDEFGHIJ'
export const hucre=(g,i)=>Array.from({length:GEMI[i][1]},(_,k)=>g.d?(g.y+k)*N+g.x:g.y*N+g.x+k)
const sigar=(F,i,g)=>{const n=GEMI[i][1];if(!(g.x>=0&&g.y>=0&&(g.d?g.x<N&&g.y+n<=N:g.x+n<=N&&g.y<N)))return false;const D=new Set(F.flatMap((q,j)=>j===i||!q?[]:hucre(q,j)));return !hucre(g,i).some(c=>D.has(c))}
export const diz=()=>{for(;;){const F=[];let ok=true;for(let i=0;i<5&&ok;i++){let t=0,g;do{g={x:floor(random()*N),y:floor(random()*N),d:random()<.5?1:0}}while(!sigar(F,i,g)&&++t<200);if(t>=200)ok=false;else F.push(g)}if(ok)return F}}
const batik=(S,p,i)=>hucre(S.F[p][i],i).every(c=>S.at[p][c]!=='.'),kalan=(S,p)=>GEMI.filter((_,i)=>!batik(S,p,i)).length,yaz=c=>HRF[floor(c/N)]+(c%N+1)
const hak=(S,p)=>S.mod==='salvo'?kalan(S,p):1
function kur(S){const A=f=>Array.from({length:S.n},f);S.F=A(diz);S.at=A(()=>'.'.repeat(100));S.hz=A(()=>false);S.ph='diz';S.bitti=null;S.who=floor(random()*S.n);S.son=null;S.log=[];S.wait=0;S.oy++;S.turnKey++;S.ol=[]}
const sag=(S,p)=>kalan(S,p)>0
// en olası kare: kalan gemilerin sığabildiği yerler sayılır, vurulmuş ama batmamış karelerden geçenler ağır basar
function olasi(a,L){const W=Array(100).fill(0);for(const n of L)for(const d of [0,1])for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(d?y+n>N:x+n>N)continue;let h=0,ok=true;const C=[];for(let k=0;k<n;k++){const c=d?(y+k)*N+x:y*N+x+k;if(a[c]==='o'||a[c]==='b'){ok=false;break}if(a[c]==='x')h++;C.push(c)}if(ok)for(const c of C)if(a[c]==='.')W[c]+=1+h*h*40}return W}
let BATIK=null
function gemi(T,i,k){const y=model('gemiler','gemi_'+i);if(y){const G=new T.Group(),D=new T.Group();y.scale.setScalar(k.c);if(k.b){y.material=BATIK||(BATIK=Object.assign(y.material.clone(),{userData:{ortak:true}}));BATIK.color.set('#7a6a64');y.position.y=-.14*k.c}G.add(y);G.userData.b=k.b?1:0;D.add(G);return D}
 const n=GEMI[i][1],c=k.c,L=n*c-.006,w=c*.62,G=new T.Group(),M=k.b?'#5b2b26':['#8d98a3','#7d8894','#8a959c','#4c5a64','#97a0a6'][i],m=new T.MeshStandardMaterial({color:M,roughness:.55,metalness:.25}),k2=new T.MeshStandardMaterial({color:k.b?'#3a1c19':'#59636d',roughness:.6,metalness:.2}),ek=(g,x,y,z,q=m)=>{const o=new T.Mesh(g,q);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o)}
 const s=new T.Shape();s.moveTo(-L/2+w*.1,-w*.36);s.lineTo(L/2-w*.9,-w/2);s.quadraticCurveTo(L/2-w*.2,-w*.35,L/2,0);s.quadraticCurveTo(L/2-w*.2,w*.35,L/2-w*.9,w/2);s.lineTo(-L/2+w*.1,w*.36);s.quadraticCurveTo(-L/2,0,-L/2+w*.1,-w*.36)
 const h=i===3?c*.22:c*.30;ek(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:8}).rotateX(-pi/2),0,0,0)
 if(i===0){ek(new T.BoxGeometry(L*.86,.0012,w*.8),-L*.03,h+.0006,0,k2);ek(new T.BoxGeometry(c*.7,c*.42,w*.22),L*.05,h+c*.21,w*.3)}
 else if(i===3){ek(new T.CapsuleGeometry(w*.24,L*.55,4,12).rotateZ(pi/2),0,h*.8,0);ek(new T.BoxGeometry(c*.4,c*.36,w*.22),0,h+c*.2,0,k2)}
 else{ek(new T.BoxGeometry(c*(n*.22),c*.34,w*.5),-c*.1,h+c*.17,0,k2);ek(new T.CylinderGeometry(c*.09,c*.11,c*.42,12),-c*.45,h+c*.21,0);for(const u of n>3?[-.32,.2,.33]:[.26])if(n>2||u>0){ek(new T.CylinderGeometry(w*.2,w*.22,c*.16,14),L*u,h+c*.08,0,k2);ek(new T.CylinderGeometry(c*.03,c*.03,c*.5,8).rotateZ(pi/2),L*u+c*.3*(u<0?-1:1),h+c*.11,0)}}
 const D=new T.Group();G.userData.b=k.b?1:0;D.add(G);return D}
// deniz levhası: ızgara, harf ve sayılar resmin içinde. 11,2 kare en; ızgara köşesi levhanın köşesinden 0,9 içeride
let suM=null,benM=null
function deniz(T,k){if(!suM){const L=new T.TextureLoader(),m=L.load(assetURL('masa/amiral-deniz.webp')),n=L.load(assetURL('masa/adalar/dalga-normal.webp'));m.colorSpace=T.SRGBColorSpace;m.anisotropy=n.anisotropy=8;n.wrapS=n.wrapT=T.RepeatWrapping;n.repeat.set(2.2,2.2);dalga=n;suM=new T.MeshStandardMaterial({map:m,normalMap:n,normalScale:new T.Vector2(.13,.13),roughness:.42,envMapIntensity:.5});benM=suM.clone();benM.color.set('#c9f0ff');for(const q of [suM,benM])q.userData.ortak=true}
 const s=11.2*k.c,G=new T.Group(),kut=(w,h,y,c,o={})=>{const q=new T.Mesh(new T.BoxGeometry(w,h,w),new T.MeshStandardMaterial({color:c,roughness:.5,...o}));q.position.set(-.3*k.c,y,-.3*k.c);q.castShadow=q.receiveShadow=true;G.add(q)}
 const m=new T.Mesh(new T.PlaneGeometry(s,s).rotateX(-pi/2),k.ben?benM:suM);m.position.set(-.3*k.c,.003,-.3*k.c);m.receiveShadow=true;G.add(m);kut(s+.36*k.c,.0026,.0013,'#a8853a',{metalness:.35,roughness:.62,envMapIntensity:.6});kut(s+1.1*k.c,.0018,.0009,'#4a2f1d');return G}
// yerleşim: dizerken kendi denizin ortada; savaşta hedef ortada, kendi denizin önünde küçük
const SAV={c:.060,x:-.05,z:-.05},BEN={c:.0245,x:.45,z:.24},DIZ={c:.060,x:.02,z:.03}
// dik telefonda yan taraf görünmez: kendi denizin hedefin önüne, ortaya gelir
const dik=()=>Object.assign(BEN,globalThis.innerWidth<globalThis.innerHeight?{x:-.05,z:.46}:{x:.45,z:.24});dik();globalThis.addEventListener?.('resize',dik)
const xy=(D,c)=>[D.x+(c%N-4.5)*D.c,D.z+(floor(c/N)-4.5)*D.c]
const hedefi=(v,me,sec)=>{const L=v.names.map((_,p)=>p).filter(p=>p!==me&&v.sag[p]>0),h=sec?.h??v.sonH?.[me];return L.includes(h)?h:L[0]??(me===0?1:0)}
// ═ olayların oynatılışı. Mermi uçarken tahta eski halinde bekler, sonuç mermi inince görünür
const UCUS=.8,ARA=.12,gosteri=(v,me,sec,q)=>me<0?izD(v,q):q===me?BEN:hedefi(v,me,sec)===q?SAV:null,izD=(v,q)=>({c:.034,x:(v.n<3?0:q%2?.2:-.2)+(v.n<3?(q?.2:-.2):0),z:v.n<3?0:q<2?-.2:.2})
function oynat(e,{v,fx,L,me,sec,serit,bank,parca}){const D=gosteri(v,me,sec,e.h),K=gosteri(v,me,sec,e.p),ad=p=>p===me?'Sen':v.names[p];let ilk=e.p===me||K?v.F[e.p].findIndex((g,i)=>g&&!hucre(g,i).every(c=>v.at[e.p][c]!=='.')):-1
 const kay=K&&ilk>=0?(()=>{const g=v.F[e.p][ilk],C=hucre(g,ilk),[x0,z0]=xy(K,C[0]),[x1,z1]=xy(K,C[C.length-1]);return L.mid((x0+x1)/2,(z0+z1)/2)})():L.at(e.p,.62)
 e.L.forEach((c,i)=>{const dl=i*ARA,h=D?(()=>{const [x,z]=xy(D,c);return L.mid(x,z)})():L.at(e.h,.55+.02*i),s=D?.c||.05,on=dl+UCUS
  fx.halka(h.x,.006,h.z,'#d4ff1e',{r0:s*1.6,r1:s*.5,t:UCUS*.9,dl});fx.halka(kay.x,.02,kay.z,'#ffdf9a',{r0:.005,r1:.035,t:.25,dl});fx.duman(kay.x,.015,kay.z,'#d8d4cc',{n:2,dl});fx.git(parca({t:'mermi',k:'{}'}),{...kay,y:.02},{...h,y:.008},{t:UCUS,dl,yay:.22,sesi:i?'':'sf_explosionCrunch_000'})
  setTimeout(()=>bank(e.v[i]?'sf_explosionCrunch_000':'watersplash1',{vol:.5,rate:e.v[i]?1.15:1}),on*1000)
  if(e.v[i]){fx.patla(h.x,.012,h.z,max(.045,s),{dl:on});if(e.L.length===1&&!e.bat.length)fx.muhur('İsabet',h.x,.10,h.z,{zemin:'#ff3b48',boy:.055,t:1.1,dl:on+.05})}else{fx.su(h.x,.006,h.z,max(.045,s),{dl:on});if(e.L.length===1)fx.muhur('Iska',h.x,.10,h.z,{zemin:'#f6f2e6',renk:'#0b0b0d',boy:.045,t:.9,dl:on+.1})}})
 const T0=UCUS+ARA*(e.L.length-1),n=e.v.filter(Boolean).length;if(e.L.length>1){const c=D?L.mid(D.x,D.z):L.at(e.h,.5);fx.muhur(n?n+' isabet':'Hepsi ıska',c.x,.13,c.z,{zemin:n?'#ff3b48':'#f6f2e6',renk:n?'#ffffff':'#0b0b0d',boy:.06,t:1.3,dl:T0+.2})}
 e.bat.forEach((g,i)=>{const c=D?L.mid(D.x,D.z-.05):L.at(e.h,.5);fx.muhur(GEMI[g][0]+' battı',c.x,.17+i*.05,c.z,{zemin:'#ff3b48',boy:.07,t:2,dl:T0+.45+i*.3,vur:.004,sesi:'ui_confirmation_001'})})
 serit(e.bat.length?(e.h===me?GEMI[e.bat[0]][0]+' battı':e.p===me?GEMI[e.bat[0]][0]+' batırdın':v.names[e.p]+' '+GEMI[e.bat[0]][0]+' batırdı'):e.L.length>1?ad(e.p)+': '+e.L.length+' atış, '+n+' isabet':ad(e.p)+': '+yaz(e.L[0])+(n?', isabet':', ıska'),e.h===me&&n?'#ff3b48':n?'#7ee04a':'#f6f2e6',T0)}
// dalga ışıltısı, sallanan gemiler, yanan isabetler
let ALEV=null,dalga=null,dumT=0;function kare(dt,live,acik,uzak){if(uzak)return;const t=performance.now()/1000;if(ALEV)ALEV.emissiveIntensity=1.15+Math.sin(t*11)*.12+Math.sin(t*17.3)*.12;if(dalga&&acik)dalga.offset.set(t*.012%1,t*.008%1);dumT-=dt;const Y=[];for(const [id,q] of live){if(q.key.startsWith('gemi|')){const i=q.o.children[0];if(i&&acik){i.rotation.x=Math.sin(t*1.1+q.T.x*40)*.03+(i.userData.b?.42:0);i.rotation.z=Math.sin(t*.8+q.T.z*50)*.018+(i.userData.b?-.10:0)}}else if(q.key.startsWith('civi|')&&q.o.userData.v)Y.push(q)}if(acik&&dumT<0&&Y.length){dumT=.32;DUM=Y[floor(random()*Y.length)]}}
let DUM=null
registerTableGame({id:'amiral',yukle:()=>tasYukle('gemiler'),yazi:.2,olay:oynat,bekle:e=>e.t==='ates'?UCUS+ARA*(e.L.length-1):0,kare(dt,live,acik,uzak,fx){kare(dt,live,acik,uzak);if(DUM){fx.duman(DUM.o.position.x,DUM.o.position.y+.012,DUM.o.position.z,'#5a5550',{n:1});DUM=null}},name:'Amiral Battı',kisa:'Filonu gizle, onlarınkini batır',min:2,max:4,izle:1,uzun:1,kam:[.88,.52,50,.035,12,.33,.76],info:'Filo 5-4-3-3-2. İki kişiden kalabalıkta herkes tek başına, ayakta kalan son filo kazanır.',
 options:[{k:'mod',ad:'Atış',v:[['tek','Sırayla tek atış'],['vur','Vuran devam eder'],['salvo','Salvo']],d:0}],
 help:'<p>Önce filonu diz: gemiye tıkla, sonra yeni yerine tıkla. Döndür düğmesi seçili gemiyi çevirir. Gemiler çapraz ve üst üste duramaz.</p><p>Sıran gelince rakibin denizinde bir kareye tıkla. Kırmızı isabet, beyaz ıska. Bütün kareleri vurulan gemi batar ve adı söylenir.</p><p>Salvo: her sırada ayakta kalan gemi sayın kadar atış yaparsın, sonuçlar birlikte açıklanır.</p>',
 setup:({n,names,opt})=>{const S={n,names:[...names],mod:opt.mod,turnKey:0,oy:0,sonH:Array(n).fill(-1)};kur(S);return S},rename(S,p,a){S.names[p]=a},
 turn:S=>S.bitti?-1:S.ph==='diz'?S.hz.map((h,p)=>h?-1:p).filter(p=>p>=0):S.who,sure:S=>S.ph==='diz'?120:S.mod==='salvo'?60:40,over:S=>!!S.bitti,
 act(S,p,m,api){if(m.k==='tekrar'){if(!S.bitti)return false;kur(S);return true}if(S.bitti)return false
  if(S.ph==='diz'){if(S.hz[p])return false;if(m.k==='diz'){S.F[p]=diz();return true}
   if(m.k==='koy'){const i=m.i|0,g={x:m.x|0,y:m.y|0,d:m.d?1:0};if(!GEMI[i]||!sigar(S.F[p],i,g))return false;S.F[p][i]=g;return true}
   if(m.k==='hazir'){S.hz[p]=true;gunluk(S,S.names[p]+' hazır');if(S.hz.every(Boolean)){S.ph='savas';S.turnKey++;api.sfx('ui_confirmation_001')}return true}return false}
  if(m.k!=='ates'||S.who!==p||S.wait>0)return false;const h=m.h|0,L=[...new Set(Array.isArray(m.L)?m.L:[])].map(c=>c|0);if(h===p||!(h>=0&&h<S.n)||!sag(S,h))return false
  const bos=[...S.at[h]].filter(c=>c==='.').length;if(L.length!==min(hak(S,p),bos)||L.some(c=>c<0||c>99||S.at[h][c]!=='.'))return false
  const once=GEMI.map((_,i)=>batik(S,h,i)),D=new Set(S.F[h].flatMap(hucre)),a=[...S.at[h]];let v=0;for(const c of L){a[c]=D.has(c)?'x':'o';if(D.has(c))v++}S.at[h]=a.join('');const yeni=GEMI.map((_,i)=>i).filter(i=>!once[i]&&batik(S,h,i));for(const i of yeni)for(const c of hucre(S.F[h][i],i))a[c]='b';S.at[h]=a.join('')
  S.son={p,h,L};S.sonH[p]=h;olay(S,{t:'ates',p,h,L,v:L.map(c=>a[c]==='o'?0:1),bat:yeni,nr:S.n>2?1:0});S.turnKey++;gunluk(S,S.names[p]+(S.n>2?' > '+S.names[h]:'')+': '+L.map(yaz).join(' ')+(L.length>1?', '+v+' isabet':v?', isabet':', ıska'));for(const i of yeni)gunluk(S,S.names[h]+': '+GEMI[i][0]+' battı');api.sfx('sf_explosionCrunch_000')
  if(!sag(S,h)){if(S.n>2)gunluk(S,S.names[h]+' saf dışı');const K=S.names.map((_,q)=>q).filter(q=>sag(S,q));if(K.length===1){S.bitti={g:K[0]};api.galip(K[0],'amiral');return true}}
  if(!(S.mod==='vur'&&v)){let q=p;do q=(q+1)%S.n;while(!sag(S,q));S.sira=q;S.wait=1.1}else S.wait=.5;return true},
 next(S){if(S.sira!=null){S.who=S.sira;S.sira=null}S.turnKey++},
 auto(S,p){if(S.ph==='diz')return {k:'hazir'};const h=S.names.map((_,q)=>q).filter(q=>q!==p&&sag(S,q))[0],B=[...S.at[h]].map((c,i)=>c==='.'?i:-1).filter(i=>i>=0),L=[];for(let n=min(hak(S,p),B.length);n>0;n--)L.push(B.splice(floor(random()*B.length),1)[0]);return {k:'ates',h,L}},
 bot(v,p){if(v.ph==='diz')return {k:'hazir'};const Q=v.names.map((_,q)=>q).filter(q=>q!==p&&v.sag[q]>0),yarali=Q.filter(q=>v.at[q].includes('x')),h=(yarali.length?yarali:Q)[floor(random()*(yarali.length||Q.length))],W=olasi(v.at[h],GEMI.filter((_,i)=>!v.F[h][i]).map(g=>g[1])),B=[...v.at[h]].map((c,i)=>({i,w:c==='.'?W[i]*(1+random()*.35)+random()*.01:-1})).filter(q=>q.w>=0).sort((a,b)=>b.w-a.w);return {k:'ates',h,L:B.slice(0,v.hak[p]).map(q=>q.i)}},
 view:(S,p)=>({n:S.n,names:S.names,ph:S.ph,who:S.wait>0||S.bitti?-1:S.who,mod:S.mod,at:S.at,hz:S.hz,sag:S.F.map((_,q)=>kalan(S,q)),hak:S.F.map((_,q)=>hak(S,q)),F:S.F.map((f,q)=>f.map((g,i)=>q===p||S.bitti||S.ph==='savas'&&batik(S,q,i)?g:null)),ol:S.ol,son:S.son,sonH:S.sonH,bitti:S.bitti,log:S.log,oy:S.oy}),
 tags:v=>v.names.map((_,p)=>({l:v.ph==='diz'?v.hz[p]?'Hazır':'Diziyor':v.sag[p]+' gemi',dim:v.ph!=='diz'&&!v.sag[p],win:v.bitti?.g===p})),
 piece(p,T){const k=JSON.parse(p.k);if(p.t==='deniz')return deniz(T,k);if(p.t==='gemi')return gemi(T,k.i,k);const G=new T.Group();if(p.t==='mermi'){const y=model('gemiler','mermi');if(y){y.scale.setScalar(.055);G.add(y);return G}const m=new T.Mesh(new T.SphereGeometry(.0075,14,10),new T.MeshStandardMaterial({color:'#2a2622',emissive:'#ff7a2a',emissiveIntensity:1.2,roughness:.4}));m.castShadow=true;G.add(m);return G}if(p.t==='iz'){const m=new T.Mesh(new T.PlaneGeometry(k.c*.98,k.c*.98).rotateX(-pi/2),new T.MeshBasicMaterial({color:'#d4ff1e',transparent:true,opacity:.35,depthWrite:false}));G.add(m);return G}
  G.userData.v=k.v;const y=model('gemiler',k.v?'isabet':'iska');if(y){y.scale.setScalar(k.c*(k.v?.8:1));if(k.v){if(!ALEV){ALEV=y.material.clone();ALEV.emissive.set('#ff6a1a');ALEV.emissiveMap=ALEV.map;ALEV.userData={ortak:true}}y.material=ALEV;y.castShadow=false}G.add(y);return G}
  const r=k.v?'#ff3b2a':'#f4f7f8',m=new T.Mesh(new T.CylinderGeometry(k.c*.17,k.c*.13,k.c*.55,14),new T.MeshStandardMaterial({color:r,roughness:.4,emissive:k.v?'#b01505':'#000',emissiveIntensity:.5}));m.position.y=k.c*.27;m.castShadow=true;const t=new T.Mesh(new T.SphereGeometry(k.c*.22,14,10),m.material);t.position.y=k.c*.55;t.castShadow=true;G.add(m,t);return G},
 table(v,{L,me,sec}){const o=[],J=JSON.stringify,koy=(q,D,ben)=>{const pre=(ben?'b':'h')+q+v.oy+v.ph[0]+'_';o.push({id:pre+'d',t:'deniz',k:J({c:D.c,ben}),...L.mid(D.x,D.z),anlik:1});v.F[q].forEach((g,i)=>{if(!g)return;const C=hucre(g,i),[x0,z0]=xy(D,C[0]),[x1,z1]=xy(D,C[C.length-1]),q2=L.mid((x0+x1)/2,(z0+z1)/2),b=v.ph!=='diz'&&C.every(c=>v.at[q][c]!=='.');o.push({id:pre+'g'+i,t:'gemi',k:J({i,c:D.c,b}),...q2,r:q2.r-(g.d?pi/2:0),y:.004,anlik:1})})
   for(let c=0;c<100;c++)if(v.at[q][c]!=='.'){const gm=v.at[q][c]==='b'||v.at[q][c]==='x'&&v.F[q].some((g,i)=>g&&hucre(g,i).includes(c)),[x,z]=xy(D,c);o.push({id:pre+c,t:'civi',k:J({v:v.at[q][c]!=='o',c:D.c}),...L.mid(x,z),y:gm?D.c*.34:.004,from:L.mid(x,z)})}
   if(v.son?.h===q)for(const c of v.son.L){const [x,z]=xy(D,c);o.push({id:pre+'i'+c,t:'iz',k:J({c:D.c}),...L.mid(x,z),y:.0045,anlik:1})}}
  if(me<0){v.names.forEach((_,q)=>koy(q,izD(v,q),false));return o}
  if(v.ph==='diz')koy(me,DIZ,true);else{koy(hedefi(v,me,sec),SAV,false);koy(me,BEN,true)}return o},
 hud(v,{me,sec}){const my=me>=0,b=[],sp=[];let line=''
  if(v.ph==='diz'){line=my&&!v.hz[me]?(typeof sec==='number'?GEMI[sec][0]+' için yeni yerini tıkla ya da döndür':'Gemiye tıkla, yerini değiştir. Bitince Hazırım de'):'Bekleniyor: '+v.names.filter((_,p)=>!v.hz[p]).join(', ')
   if(my&&!v.hz[me]){const F=v.F[me],i=typeof sec==='number'?sec:null,q=(c,o)=>({orta:xy(DIZ,c),r:DIZ.c/2,y:.004,t:'kare',...o});F.forEach((g,j)=>{for(const c of hucre(g,j))sp.push(q(c,{h:.02,m:{yerel:i===j?null:j},...(i===j?{o:.5}:{gizli:1})}))})
    if(i!=null){const D=new Set(F.flatMap(hucre)),d=F[i].d;for(let c=0;c<100;c++){const g={x:c%N,y:floor(c/N),d};if(!D.has(c)&&sigar(F,i,g))sp.push(q(c,{renk:'#ffffff',o:.13,m:{k:'koy',kal:1,i,...g}}))}
     const e=[0,1,2,3,4,5,6,7,8,9].flatMap(a=>[0,1,2,3,4,5,6,7,8,9].map(z=>({x:a,y:z,d:d?0:1}))).filter(g=>sigar(F,i,g)).sort((A,B)=>abs(A.x-F[i].x)+abs(A.y-F[i].y)-abs(B.x-F[i].x)-abs(B.y-F[i].y))[0];b.push({t:GEMI[i][0]+': döndür',m:e?{k:'koy',i,...e}:null,off:!e})}
    b.push({t:'Karıştır',m:{k:'diz'}},{t:'Hazırım',m:{k:'hazir'},c:'ana'})}}
  else{const turn=my&&v.who===me,h=my?hedefi(v,me,sec):-1,L=sec?.L||[];line=v.bitti?v.names[v.bitti.g]+' kazandı':turn?v.mod==='salvo'?'Ateş et: '+L.length+'/'+v.hak[me]+' kare seçili':'Ateş et: bir kareye tıkla':v.who>=0?'Sıra: '+v.names[v.who]:v.son?v.names[v.son.p]+' ateş etti':''
   if(my&&!v.bitti&&v.n>2)v.names.forEach((n,q)=>{if(q!==me&&v.sag[q])b.push({t:n,m:{yerel:{h:q,L:[]}},c:q===h?'ana':''})})
   if(turn){const s=v.mod==='salvo',H=min(v.hak[me],[...v.at[h]].filter(c=>c==='.').length);for(let c=0;c<100;c++)if(v.at[h][c]==='.'){const var_=L.includes(c);sp.push({orta:xy(SAV,c),r:SAV.c/2,y:.004,t:'kare',...(var_?{o:.6}:{gizli:1}),m:s?var_?{yerel:{h,L:L.filter(q=>q!==c)}}:L.length<H?{yerel:{h,L:[...L,c]}}:null:{k:'ates',h,L:[c]}})}
    if(s)b.push({t:'Ateş',m:{k:'ates',h,L},c:'ana',off:L.length!==H})}}
  if(my&&v.bitti)b.push({t:'Yeniden oyna',m:{k:'tekrar'},c:'ana'});return {title:'Amiral Battı'+(my&&v.ph!=='diz'&&v.n>2?' · '+v.names[hedefi(v,me,sec)]:''),line,btn:b,spots:sp,log:v.log}}
})
