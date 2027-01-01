import * as T from './three.js'
import {loadModel} from './assets.js'
// ═══════════════ v73 sarı odaların kovalayanları: kim oldukları, huyları ve çizgi film kafaları ═══════════════
// Hepsi karikatürdür: kafalar burada basit şekillerden kurulur, gerçek kişinin fotoğrafı ya da sesi kullanılmaz; kulüplerin arması yoktur.
// Yeni kovalayan: KIM'e bir satır, kafası için KAFA'ya bir işlev. Alanlar:
//   ad, alt (kart yazısı), ipucu, renk [yazı, zemin], hiz (m/sn), huy (kovala.js → HUY), ezgi (kovalases.js → EZGI), soz (bağırdıkları)
//   yt: YouTube video numaraları; sırayla denenir, [numara, başlangıç saniyesi] da olur. Hiçbiri açılmazsa kendi ezgisi çalar.
const {sin,cos,abs,min,max,PI:pi}=Math
export const KIM=[
 {k:'htalks',ad:'HTalks',alt:'Canlı yayında kovalıyor',ipucu:'Yayına girince yerini bilir. Köşe dön, izini kaybettir.',renk:['#ffffff','#e0203a'],hiz:5.25,huy:'yayin',ezgi:'jenerik',
  yt:['eGm9cKQcJc0','P17_JXH1Skg','rTlVASAe6w4'],soz:['Yayındayız!','Nereye?','Gel, konuşalım!'],
  look:{body:'Male',build:'iri',top:'kapsonlu',bottom:'jogger',shoes:'spor',hair:'',colors:{top:'#17181d',bottom:'#2a2c33'}},afis:['CANLI','YAYIN','HTALKS']},
 {k:'reis',ad:'Eyyy!',alt:'Kürsüsüyle geliyor',ipucu:'“Eyyy” dalgası yavaşlatır. Duvarın arkasına geç.',renk:['#ffffff','#b3121f'],hiz:5.05,huy:'ey',ezgi:'miting',tall:2,
  yt:['aZSXNXfbO3k','A2Rgd5SEc8M','faOnqKTJHmQ'],soz:['Eyyy!','Eeeyyy!'],
  look:{body:'Male',build:'',top:'gomlek',outer:'blazer',bottom:'kumas',shoes:'bot',hair:'',colors:{top:'#f4f6fa',outer:'#1d2740',bottom:'#1d2740',shoes:'#15120f'}},afis:['EYYY!','EYYYYY!','EY!']},
 {k:'kartal',ad:'Kara Kartal',alt:'Beşiktaş',ipucu:'Çığlık atınca düz dalar. O an yana kaç.',renk:['#ffffff','#101012'],hiz:5.1,huy:'pike',ezgi:'kartal',
  yt:['1hLsI4Gnb2k','4RuVGpK9Lyc','J4d7cb9JBL8'],soz:['Kartal gol gol!','Şşşt!'],
  look:{body:'Male',build:'iri',top:'futbol',bottom:'basket_sort',shoes:'kosu',hair:'',colors:{top:'#f4f4f4',top2:'#0e0e10',bottom:'#0e0e10',bottom2:'#ffffff'}},afis:['KARA KARTAL','SİYAH BEYAZ','1903']},
 {k:'kanarya',ad:'Sarı Kanarya',alt:'Fenerbahçe',ipucu:'Seni gördükçe hızlanır. Gözünden kaybol, yavaşlar.',renk:['#ffe21a','#10214f'],hiz:4.9,huy:'tempo',ezgi:'kanarya',
  yt:['pTPGgM6sWZY','-2qoKPQug4g','lfX8RR0wILM'],soz:['Cik!','Cik cik!','Oley!'],
  look:{body:'Male',build:'ince',top:'futbol',bottom:'basket_sort',shoes:'kosu',hair:'',colors:{top:'#ffdf12',top2:'#14275e',bottom:'#14275e',bottom2:'#ffdf12'}},afis:['SARI KANARYA','SARI LACİVERT','1907']},
 {k:'aslan',ad:'Aslan',alt:'Galatasaray',ipucu:'Kükreyince ışıklar söner. Haritaya bak.',renk:['#ffc21a','#8e0f1c'],hiz:5.2,huy:'kukre',ezgi:'aslan',
  yt:['LtoQ_-tx0NE','WziLVz-G8D4','P64v5mRcvJw'],soz:['Kükre!','Re re re!'],
  look:{body:'Male',build:'iri',top:'futbol',bottom:'basket_sort',shoes:'kosu',hair:'',colors:{top:'#f8b21c',top2:'#a3101e',bottom:'#f4f0e4',bottom2:'#a3101e'}},afis:['ASLAN','SARI KIRMIZI','1905']},
 {k:'anne',ad:'Terlikli Anne',alt:'Eve gelmiyorsun demek',ipucu:'Terlik düz uçar. Zikzak çiz.',renk:['#fff3d6','#b8326a'],hiz:4.85,huy:'terlik',ezgi:'anne',yt:[],soz:['Gel buraya!','Baban duysun!','Terliği yedin!'],
  look:{body:'Female',build:'dolgun',top:'uzunkol',bottom:'bol_kot',shoes:'corap',hair:'',colors:{top:'#7c4f8f',bottom:'#3e7a68',shoes:'#e9dfcf'}},afis:['YEMEK HAZIR','TERLİK!','MONTUNU GİY']},
 {k:'davul',ad:'Davulcu',alt:'Ramazan, sahur vakti',ipucu:'Yalnız davula vurunca atılır. Arada uzaklaş.',renk:['#ffe9c2','#7a2b14'],hiz:5.0,huy:'vurus',ezgi:'davul',yt:[],soz:['Sahura kalkın!','Bahşiş!','Uyan!'],
  look:{body:'Male',build:'dolgun',top:'gomlek',outer:'yelek',bottom:'kumas',shoes:'bot',hair:'',colors:{top:'#f3ede0',outer:'#8d1f1f',bottom:'#2b2622'}},afis:['SAHUR VAKTİ','BAHŞİŞ','UYAN!']},
 {k:'boga',ad:'Kaçan Boğa',alt:'Bayram sabahı ipini kopardı',ipucu:'Düz koşar, zor döner. Köşede duvara toslat.',renk:['#fff0dc','#4a2a17'],hiz:4.8,huy:'boga',ezgi:'boga',yt:[],soz:['Möööö!'],hayvan:true,afis:['DANA KAÇTI','TUTUN!','İPİ KOPARDI']}
]
export const kimNo=k=>max(0,KIM.findIndex(q=>q.k===k))
// ── şekil yardımcıları
const G={kure:new T.SphereGeometry(1,24,18),yarim:new T.SphereGeometry(1,28,14,0,2*pi,0,pi/2),koni:new T.ConeGeometry(1,1,14),kutu:new T.BoxGeometry(1,1,1),boru:new T.CylinderGeometry(1,1,1,24),halka:new T.TorusGeometry(1,.14,10,32)}
const mats=new Map(),mat=(c,o={})=>{const k=c+JSON.stringify(o);let m=mats.get(k);if(!m)mats.set(k,m=new T.MeshStandardMaterial({color:c,roughness:.62,envMapIntensity:.35,...o}));return m}
const parla=(r,g,b)=>new T.MeshBasicMaterial({color:new T.Color(r,g,b),toneMapped:false})
function alet(g){
 const koy=(geo,m,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(geo,typeof m==='string'?mat(m):m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(rx,ry,rz);q.castShadow=true;q.frustumCulled=false;q.userData.noStream=1;g.add(q);return q}
 return {koy,kure:(...a)=>koy(G.kure,...a),kutu:(...a)=>koy(G.kutu,...a),koni:(...a)=>koy(G.koni,...a),boru:(...a)=>koy(G.boru,...a),yarim:(...a)=>koy(G.yarim,...a),halka:(...a)=>koy(G.halka,...a),
  // iki yana birden: f(yön)
  cift:f=>{for(const s of [-1,1])f(s)}}
}
export function yazi(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// gözler: ak, bebek, üst kapak; ağız: ses açıldıkça büyür. Kafa uzayı: y=0 boyun, +z ön.
function gozler(a,{x=.066,y=.25,z=.15,r=.042,ak='#ffffff',bebek='#1a1210',kas,kasK=.02,kasE=.35,kapak}={}){
 const L=[];a.cift(s=>{a.kure(ak,s*x,y,z,r,r*1.08,r*.7);L.push(a.kure(bebek,s*x*.92,y-.004,z+r*.55,r*.46,r*.5,r*.32));a.kure(parla(1.6,1.6,1.6),s*x*.92+.008,y+.012,z+r*.86,r*.12);if(kapak)a.kure(kapak,s*x,y+.014,z-.004,r*1.1,r*1.0,r*.76,-.5);if(kas)a.kutu(kas,s*x,y+r*1.5,z+.02,r*2.3,kasK,.03,0,0,s*kasE)})
 return L
}
const agizYap=(a,y,z,w=.06,ic='#3a0d10')=>{const m=a.kure(ic,0,y,z,w,.012,.03),d=a.kutu('#fbf6ea',0,y+.008,z+.018,w*1.2,.012,.012);return s=>{m.scale.y=.012+s*.05;m.position.y=y-s*.03;d.position.y=y+.004+s*.006}}
const SKIN='#e0ab86'
// ── kafalar: her biri agiz(0..1) döndürür
const KAFA={
 htalks(g){const a=alet(g),sac='#2a1c14';a.kure(SKIN,0,.21,0,.165,.205,.165);a.kure(sac,0,.30,-.035,.172,.135,.165);a.kure(sac,0,.375,.045,.13,.05,.1,-.25);a.kure(sac,0,.095,.03,.150,.105,.137);a.kure(SKIN,0,.165,.088,.108,.072,.075)
  gozler(a,{kas:sac,kasE:-.12,y:.25});a.kure('#d79a75',0,.205,.172,.03,.034,.036);a.cift(s=>{a.kure(SKIN,s*.165,.215,-.01,.026,.045,.03);a.boru('#17181d',s*.178,.22,-.01,.062,.045,.062,0,0,pi/2);a.boru('#e0203a',s*.203,.22,-.01,.036,.008,.036,0,0,pi/2)})
  a.halka('#17181d',0,.24,-.01,.19,.205,.19);a.boru('#17181d',-.12,.135,.14,.008,.18,.008,pi/2-.25,0,-.55);a.kure('#17181d',-.045,.118,.215,.026,.02,.026);return agizYap(a,.135,.162,.05)},
 reis(g){const a=alet(g),kir='#b9b6b0';a.kure('#dba583',0,.21,0,.150,.222,.160);a.kure('#dba583',0,.11,.045,.108,.085,.108);a.cift(s=>{a.kure(kir,s*.128,.262,-.035,.040,.095,.115);a.kure('#dba583',s*.152,.205,.0,.026,.052,.03);a.kure('#c98f70',s*.064,.208,.143,.036,.012,.02)})
  a.kure(kir,0,.305,-.085,.135,.11,.105);a.kure('#cfccc5',.008,.372,-.022,.128,.062,.128,.1,0,-.06);a.kure('#cfccc5',-.03,.392,.05,.085,.028,.06,.35,0,.12);a.kutu('#a3121c',0,-.06,.118,.045,.05,.03);a.koni('#b3121f',0,-.175,.135,.036,.24,.018,pi);gozler(a,{r:.033,y:.243,x:.06,z:.14,kas:'#8d877d',kasK:.022,kasE:.28,kapak:'#cf9877'});a.kure('#cf9676',0,.198,.170,.028,.05,.042);a.cift(s=>a.kure('#9b968d',s*.026,.150,.166,.034,.013,.018,0,0,s*-.22));return agizYap(a,.118,.148,.05)},
 kartal(g){const a=alet(g),k='#121215';a.kure(k,0,.23,-.01,.175,.205,.185);a.kure('#f5f5f2',0,.20,.055,.140,.12,.13);a.kure('#f5b81c',0,.20,.19,.058,.05,.10);a.koni('#f5b81c',0,.165,.285,.045,.11,.05,pi-.25);for(let i=0;i<5;i++)a.koni(k,0,.40-i*.045,-.06-i*.045,.035,.16-i*.012,.055,-.75-i*.22)
  a.cift(s=>{a.koni(k,s*.13,.34,-.07,.03,.13,.05,-.9,0,-s*.5);a.kutu(k,s*.07,.315,.15,.11,.035,.05,0,s*.25,-s*.42)});gozler(a,{ak:'#ffd94a',r:.038,x:.07,y:.27,z:.148});const alt=a.kure('#d99a10',0,.16,.17,.042,.018,.085);return s=>{alt.rotation.x=s*.55;alt.position.y=.16-s*.035}},
 kanarya(g){const a=alet(g),s0='#ffdf12';a.kure(s0,0,.23,0,.185,.195,.18);a.kure('#fff0a0',0,.17,.07,.13,.10,.125);a.koni('#ff8a1f',0,.20,.225,.05,.13,.04,pi/2);for(const [x,r] of [[-.04,.5],[0,0],[.04,-.5]])a.koni(s0,x,.455,-.01,.024,.13,.03,-.35,0,r);a.boru('#14275e',0,.325,0,.172,.045,.168);a.cift(s=>a.kure('#ff9a7a',s*.125,.185,.115,.032,.022,.02));gozler(a,{r:.052,x:.082,y:.262,z:.13});const alt=a.koni('#e36f10',0,.172,.205,.036,.09,.02,pi/2);return s=>{alt.rotation.x=pi/2+s*.7;alt.position.y=.172-s*.03}},
 aslan(g){const a=alet(g),t='#e3a548',y1='#8e2a14',y2='#b8431a';for(let h=0;h<2;h++)for(let i=0;i<18;i++){const q=i/18*2*pi+h*.17,r=h?.185:.165;a.koni(i%2?y1:y2,sin(q)*r,.225+cos(q)*r,-.03-h*.05,.055,.17,.05,-.25*cos(q),0,-q)}a.kure(y1,0,.22,-.09,.19,.20,.12)
  a.kure(t,0,.225,.02,.158,.168,.145);a.cift(s=>{a.kure(t,s*.115,.375,.0,.045,.045,.025);a.kure('#f3d9a8',s*.042,.165,.155,.052,.04,.045)});a.kure('#5c2418',0,.205,.19,.032,.022,.022);gozler(a,{ak:'#fff1b8',bebek:'#2a1405',r:.036,y:.262,x:.064,z:.13,kas:y1,kasE:.38});const d=[];a.cift(s=>d.push(a.koni('#fffbe8',s*.035,.118,.178,.011,.042,.011,pi)));const ag=agizYap(a,.125,.150,.055);return s=>{ag(s*1.35)}},
 anne(g){const a=alet(g),ten='#e6b592',don=mat('#ffffff',{map:yazi(256,256,(k,w,h)=>{k.fillStyle='#c93a63';k.fillRect(0,0,w,h);for(let i=0;i<26;i++){const x=(i*97)%w,y=(i*53+i*i*7)%h;for(let p=0;p<5;p++){k.fillStyle=i%3?'#ffe9a8':'#ffffff';k.beginPath();k.arc(x+9*cos(p*1.256),y+9*sin(p*1.256),6,0,7);k.fill()}k.fillStyle='#3f8a5a';k.beginPath();k.arc(x,y,4,0,7);k.fill()}})})
  a.kure(ten,0,.21,.012,.158,.19,.158);a.kure(don,0,.245,-.025,.192,.2,.178);a.kure(don,0,.06,-.01,.15,.09,.14);a.kure(ten,0,.205,.062,.136,.165,.118);a.kure('#3a241a',0,.352,.122,.075,.014,.03,.5);a.cift(s=>{a.kure('#f09a8a',s*.088,.175,.152,.03,.022,.014);a.kure(don,s*.05,.015,.115,.045,.03,.03,0,0,s*.5)})
  gozler(a,{r:.036,y:.242,x:.058,z:.152,kas:'#3a241a',kasE:.45,kasK:.016});a.kure('#d99e7c',0,.196,.182,.026,.032,.028);return agizYap(a,.13,.165,.045)},
 davul(g){const a=alet(g),s0='#2b1a12';a.kure('#d39a72',0,.21,0,.168,.198,.165);a.kure(s0,0,.29,-.045,.172,.12,.15);a.boru('#a81a1e',0,.43,-.01,.115,.15,.115);a.boru('#a81a1e',0,.355,-.01,.128,.02,.128);a.boru('#14100e',.06,.47,-.06,.008,.12,.008,.2,0,.8);a.kure('#14100e',.12,.41,-.075,.018,.045,.018)
  gozler(a,{kas:s0,y:.245,kasE:.15});a.kure('#c98a62',0,.2,.175,.036,.042,.042);a.cift(s=>{a.kure(s0,s*.045,.155,.165,.052,.022,.024,0,0,s*.3);a.koni(s0,s*.108,.168,.158,.016,.07,.016,0,0,-s*.9);a.kure('#d39a72',s*.168,.21,0,.026,.045,.03)});return agizYap(a,.112,.152,.045)}
}
// ── elde, sırtta, önde taşıdıkları (oyuncu yönü: ön −z)
const YUK={
 htalks(g){const c=new T.Group();c.position.set(0,1.86,.02);const t=yazi(640,400,(k,w,h)=>{k.clearRect(0,0,w,h);k.lineWidth=20;k.strokeStyle='#e0203a';k.strokeRect(10,10,w-20,h-20);k.fillStyle='#e0203a';k.fillRect(0,h-74,w,74);k.fillStyle='#fff';k.font='900 46px Outfit,sans-serif';k.textBaseline='middle';k.fillText('HTALKS',28,h-36);k.textAlign='right';k.fillText('CANLI',w-28,h-36);k.fillStyle='#ff4a5e';k.beginPath();k.arc(w-196,h-37,13,0,7);k.fill()});const m=new T.Mesh(new T.PlaneGeometry(1.06,.66),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,toneMapped:false,depthWrite:false}));m.rotation.y=pi;m.position.z=-.20;m.frustumCulled=false;c.add(m);g.add(c);return (t,v)=>{c.position.y=1.80+.02*sin(t*9)*min(1,v/3);c.rotation.z=.03*sin(t*6)}},
 reis(g){const c=new T.Group(),a=alet(c),t=yazi(512,512,(k,w,h)=>{k.fillStyle='#7a4a24';k.fillRect(0,0,w,h);for(let i=0;i<60;i++){k.fillStyle='rgba(50,24,8,.13)';k.fillRect((i*83)%w,0,3+i%5,h)}k.fillStyle='#b3121f';k.fillRect(40,120,w-80,210);k.fillStyle='#fff';k.textAlign='center';k.textBaseline='middle';k.font='900 150px Outfit,sans-serif';k.fillText('EYYY!',w/2,230,w-110)});const on=new T.MeshStandardMaterial({map:t,roughness:.5}),h=new T.MeshStandardMaterial({color:'#7a4a24',roughness:.5}),q=new T.Mesh(G.kutu,[h,h,h,h,h,on]);q.scale.set(.74,.86,.34);q.position.y=.62;q.frustumCulled=false;q.castShadow=true;c.add(q)
  a.kutu('#5b3417',0,1.08,.02,.84,.06,.46,.18);for(let i=-3;i<=3;i++){a.boru('#1b1b1f',i*.085,1.20,-.10+abs(i)*.012,.007,.2,.007,.5,0,i*.05);a.kure(i%2?'#26262b':'#3f7bd6',i*.088,1.30,-.05+abs(i)*.012,.026,.034,.026)}c.position.set(0,0,-.54);c.scale.setScalar(.82);g.add(c);return (t,v)=>{c.position.y=.05+.05*abs(sin(t*8))*min(1,v/3);c.rotation.z=.05*sin(t*8)*min(1,v/3)}},
 kartal:g=>kanat(g,'#121215','#f5f5f2',1),kanarya:g=>kanat(g,'#ffdf12','#14275e',.62),
 aslan(g){const P=[];for(let i=0;i<9;i++)P.push(new T.Mesh(G.kure,mat(i>6?'#8e2a14':'#e3a548')));P.forEach((m,i)=>{m.scale.setScalar(i>6?.075:.035);m.frustumCulled=false;m.userData.noStream=1;g.add(m)});return (t,v)=>P.forEach((m,i)=>m.position.set(.03*i*sin(t*5-i*.35),.95-.02*i+.004*i*i,.16+i*.065))},
 davul(g){const c=new T.Group(),a=alet(c);a.boru('#a3361c',0,0,0,.33,.34,.33,0,0,pi/2);a.cift(s=>{a.boru('#f3e6c6',s*.178,0,0,.318,.02,.318,0,0,pi/2);a.halka('#5b3417',s*.172,0,0,.325,.325,.18,0,pi/2)});for(let i=0;i<10;i++){const q=i/10*2*pi;a.kutu('#f3e6c6',0,sin(q)*.335,cos(q)*.335,.34,.012,.012,0,0,i%2?.18:-.18)}c.position.set(0,1.02,-.44);g.add(c);const tk=new T.Group(),b=alet(tk);b.boru('#c98d3a',0,-.16,0,.016,.34,.016);b.kure('#f3e6c6',0,-.35,0,.05);tk.userData.el=[.03,.10,0,0,0,pi];g.userData.el=tk;return (t,v,vur)=>{const k=max(0,1-vur*5);c.scale.setScalar(1+.07*k);tk.rotation.z=pi+.5*k}},
 anne(g){const e=terlik();e.scale.setScalar(1.7);e.userData.el=[-.03,.10,.03,0,0,pi/2];g.userData.el=e;return ()=>{}}
}
export function terlik(){const g=new T.Group(),a=alet(g);a.kure('#2f6fb0',0,0,0,.055,.02,.14);a.kure('#e9dfcf',0,.012,0,.048,.014,.128);const k=new T.Mesh(new T.TorusGeometry(.05,.016,8,18,pi),mat('#d94a3a'));k.position.set(0,.012,-.045);k.scale.z=2.4;k.frustumCulled=false;k.userData.noStream=1;g.add(k);return g}
function kanat(g,c1,c2,k){const L=[];for(const s of [-1,1]){const w=new T.Group(),a=alet(w);for(let i=0;i<7;i++){const q=.25+i*.2,b=(.95-i*.07)*k;a.kure(i%2?c2:c1,s*sin(q)*b*.5,-cos(q)*b*.5+.1,.01*i,.075*k,b*.5,.014,0,0,s*q)}w.position.set(s*.14,1.45,.15);g.add(w);L.push([w,s])}return (t,v,_,dal)=>{for(const [w,s] of L)w.rotation.set(0,-s*(.35+.25*sin(t*(dal?26:9))),s*(dal?1.25:.55+.3*sin(t*(dal?26:9))*min(1,v/3+.2)))}}
// ── gövde + kafa + yük. kare(dt,t,{v,ses,vur,dal,poz}) ; kafaYeri(v3) dünya konumu
export function kovalayan(ctx,K){
 const obj=new T.Group(),yuk=new T.Group();obj.add(yuk);let boga=null,actor=null,mix=null,klip={},cur='',agiz=()=>{},kemik=null,kafa=null,bitti=false,sal=0,salV=0,oV=0;const f={hp:100}
 if(K.hayvan){
  loadModel('Cow').then(m=>{if(!m||bitti)return;const ic=new T.Group();let sk=null;m.scene.traverse(o=>{if(o.isSkinnedMesh)sk=o});m.scene.updateMatrixWorld(true);sk?.skeleton.update();sk?.computeBoundingBox();const b=sk?sk.boundingBox.clone().applyMatrix4(sk.matrixWorld):new T.Box3().setFromObject(m.scene),s=1.72/(b.max.y-b.min.y);m.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;o.material=o.material.clone();o.material.color?.multiply(new T.Color('#c07a50'));o.material.metalness=0}});ic.add(m.scene);ic.scale.setScalar(s);ic.rotation.y=pi;obj.add(ic);mix=new T.AnimationMixer(m.scene);for(const c of m.animations)klip[c.name]=mix.clipAction(c)
   // ip ve bayram kurdelesi
   // kızgın gözler, burun halkası ve boyunda kopmuş ip: kafa ve boyun kemiğine bağlanır, koşarken birlikte gider
   obj.updateMatrixWorld(true);const kem=n=>{let q=null;m.scene.traverse(o=>{if(o.isBone&&o.name.replace(/[._]/g,'')===n)q=o});return q},bas=kem('Head'),son=kem('Head_end'.replace('_',''))||bas,boy=kem('Neck2');if(!bas)return;boga=bas
   const p=obj.worldToLocal(bas.getWorldPosition(new T.Vector3())),u=obj.worldToLocal(son.getWorldPosition(new T.Vector3())),tak=new T.Group(),a=alet(tak);tak.position.copy(p);obj.add(tak);const y=u.y-p.y,zz=u.z-p.z
   a.cift(s=>a.kure(parla(2.6,.25,.1),s*.135,.02+y*.15,zz*.28,.032));a.halka('#e8b83a',0,y-.06,zz-.03,.065,.065,.1);bas.attach(tak)
   if(boy){const k=new T.Group(),e=alet(k);k.position.copy(obj.worldToLocal(boy.getWorldPosition(new T.Vector3())));obj.add(k);e.halka('#c8102e',0,-.04,0,.25,.34,.45,.55);e.boru('#d9c08a',.1,-.5,-.1,.016,.55,.016,.15,0,.12);boy.attach(k)}})
 }else{
  actor=ctx.buildActor({v2:{...K.look,tall:K.tall||0}});obj.add(actor.object);actor.object.visible=true
  actor.ready.then(av=>{if(!av||bitti)return;let sk=null,b=null;actor.object.traverse(o=>{if(o.isSkinnedMesh&&!sk&&/super/i.test(o.name))sk=o.skeleton;if(o.isBone&&o.name==='Head'&&!b)b=o});if(!sk||!b)return
   kemik=new T.Group();kemik.matrixAutoUpdate=false;kemik.matrix.copy(sk.boneInverses[sk.bones.indexOf(b)]);b.add(kemik);kafa=new T.Group();kafa.position.set(0,1.50,.005);kafa.scale.setScalar(1.22);kemik.add(kafa);agiz=KAFA[K.k]?.(kafa)||agiz
   // eldeki eşya sağ avuca bağlanır, kol sallandıkça gider
   const e=yuk.userData.el;let h=null;actor.object.traverse(o=>{if(o.isBone&&o.name==='hand_r'&&!h)h=o});if(e&&h){h.updateWorldMatrix(true,false);const w=h.getWorldScale(new T.Vector3()).x||1,q=new T.Group(),p=e.userData.el;q.scale.setScalar(1/w);e.position.set(p[0],p[1],p[2]);e.rotation.set(p[3],p[4],p[5]);q.add(e);h.add(q)}})
 }
 const tasi=YUK[K.k]?.(yuk)||(()=>{})
 const oyna=(n,r)=>{const a=klip[n];if(!a)return;a.timeScale=r;if(cur===n)return;a.reset().play();if(klip[cur])klip[cur].crossFadeTo(a,.22,false);cur=n}
 return {obj,K,get hazir(){return K.hayvan?!!mix:!!kafa},
  kare(dt,t,{v=0,ses=0,vur=9,dal=false,poz=''}={}){
   if(mix){if(v>2.6)oyna('Gallop',max(.7,v/6.2));else if(v>.2)oyna('Walk',max(.6,v/1.5));else oyna(poz==='sersem'?'Idle_Headlow':'Idle_2',1);mix.update(dt)}
   else if(actor){f.emote=v<.2?(poz==='sersem'?'Crouch_Idle_Loop':poz||''):'';actor.animate(dt,t,v,0,false,0,0,0,f);if(actor.shade)actor.shade.visible=false}
   tasi(t,v,vur,dal)
   // büyük kafa hızla birlikte geriden gelir
   const iv=(v-oV)/max(dt,.001);oV=v;salV+=(-sal*120-salV*9-max(-30,min(30,iv))*.25)*dt;sal=max(-.35,min(.35,sal+salV*dt));if(kafa){kafa.rotation.set(sal+.05*sin(t*11)*min(1,v/4),0,.06*sin(t*5.5)*min(1,v/3));agiz(max(0,min(1,ses)));const k=1.22*(1+.1*ses);kafa.scale.set(k,k*(1+.08*ses),k)}
  },
  kafaYeri(o){if(kafa){kafa.updateWorldMatrix(true,false);return o.set(0,.22,0).applyMatrix4(kafa.matrixWorld)}if(boga){boga.updateWorldMatrix(true,false);return o.setFromMatrixPosition(boga.matrixWorld)}obj.updateWorldMatrix(true,false);return o.set(0,1.45,0).applyMatrix4(obj.matrixWorld)},
  sil(){bitti=true;if(actor)ctx.removeActor(actor);obj.removeFromParent()}}
}
