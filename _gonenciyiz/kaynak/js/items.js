
import {ballMesh} from './gfoot.js'
import * as T from './three.js'
import {loadModel} from './assets.js'
import {GUNS,gunIDs,gunModel,gunsReady} from './guns.js'
import {bombaVar,bombaModel} from './bombamodel.js'
// ── indirilen modeller (Poly Haven CC0, Kenney CC0, Sketchfab CC-BY; ayrıntı: assets/models/CREDITS.md)
// [dosya, ölçek ekseni, boyut (m), dönüş, y kayması]
const MODELS={apple:['Apple','y',.082],wine:['Wine','y',.30],muz:['Banana','z',.17],basketbol:['Basketball','y',.24],kaykay:['Skateboard','x',.80,[0,Math.PI/2,0]],sopa:['Bat','y',.84],tava:['Pan','z',.44,[-Math.PI/2,0,0]],yastik:['Pillow','y',.42],kopuk:['BlasterA','z',.44],tabanca:['BlasterB','z',.42],croissant:['Croissant','x',.15],cake:['Cake','x',.13],burger:['Bun','x',.115],beylik:['Pistol','z',.21,[0,Math.PI/2,0],['pistol_pistol_b','pistol_slide_b','pistol_hammer_b','pistol_trigger_b']]}
const ready={},waiting=[]
// mahzen silahları: KayKit iskelet takımından, sap tabanda
const relic=loadModel('Dungeon').then(m=>{if(!m)return;for(const [k,n,L,o] of [['paslikilic','Skeleton_Blade',.98],['iskbalta','Skeleton_Axe',.86],['kralkilic','Skeleton_Blade',1.24,1]]){const q=m.scene.getObjectByName(n+'__govde');if(!q)continue;const g=q.geometry.clone();g.computeBoundingBox();const b=g.boundingBox,s=L/(b.max.y-b.min.y);g.translate(0,-b.min.y,0);g.scale(s,s,s);g.userData.ortak=true;const mt=q.material.clone();if(o){mt.color.set('#ffe6a0');mt.metalness=.3;mt.roughness=.3;mt.emissive=new T.Color('#6a4c10');mt.emissiveIntensity=.6}const w=new T.Group();w.add(new T.Mesh(g,mt));ready[k]=w}
 // sınıf silahları: arbalet ve asa silah düzeninde (kabza 0,.06,0 · namlu −z), muhafız kılıcı kendi renginde
 const part=(n,s,ry,y,tint,o={})=>{const q=m.scene.getObjectByName(n+'__govde');if(!q)return null;const g=q.geometry.clone();g.rotateY(ry);g.scale(s,s,s);g.translate(0,y,0);g.userData.ortak=true;const mt=q.material.clone();mt.color.set(tint);Object.assign(mt,o);return new T.Mesh(g,mt)}
 {const w=new T.Group();w.add(part('Skeleton_Crossbow',.5,Math.PI,.05,'#d8c7a4'));ready.zarbalet=w}
 {const w=new T.Group();w.add(part('Skeleton_Staff',.68,Math.PI,.06,'#e9f4e4'));const og=new T.IcosahedronGeometry(.055,2);og.userData.ortak=true;const orb=new T.Mesh(og,new T.MeshBasicMaterial({color:new T.Color(.7,2.4,1.1),toneMapped:false}));orb.position.set(0,.8,-.17);w.add(orb);ready.zasa=w}
 {const w=new T.Group(),q=part('Skeleton_Blade',.72,0,.24,'#bcd4ff',{metalness:.5,roughness:.32});w.add(q);ready.zkilic=w}
 {const w=new T.Group();w.add(part('Skeleton_Shield_Large_A',.66,0,0,'#c4d2ec'));ready.zkalkan=w}})
export const shieldModel=()=>ready.zkalkan?.clone(true)||null
export const itemsReady=Promise.all([gunsReady,relic,...Object.entries(MODELS).map(([k,[f,ax,size,rot,only]])=>loadModel(f).then(m=>{if(!m)return
 if(only){const kill=[];m.scene.traverse(q=>{if(q.isMesh&&!only.some(n=>q.name.includes(n)||q.parent?.name.includes(n)))kill.push(q)});kill.forEach(q=>q.removeFromParent());m.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(m.scene),c=b.getCenter(new T.Vector3());const w=new T.Group();w.add(m.scene);m.scene.position.sub(c);m.scene=w}
 const o=m.scene;if(rot)o.rotation.set(...rot);const w=new T.Group();w.add(o);w.updateMatrixWorld(true);let b=new T.Box3().setFromObject(o);const ext=b.getSize(new T.Vector3()),inv={x:'x',y:'y',z:'z'}[rot?(k==='kaykay'||k==='beylik'?'z':'y'):ax]
 w.scale.setScalar(size/ext[inv]);w.updateMatrixWorld(true);b=new T.Box3().setFromObject(w);const c=b.getCenter(new T.Vector3());w.position.set(-c.x,-b.min.y,-c.z);if(k==='beylik')w.position.add(new T.Vector3(0,-.012,-.045));const g=new T.Group();g.add(w)
 g.traverse(n=>{if(n.isMesh){n.castShadow=false;n.receiveShadow=true;n.geometry.userData.ortak=true;const mt=n.material;if(mt){mt.roughness=Math.max(.3,mt.roughness??.7);if(k==='wine'){mt.transparent=false}}}});ready[k]=g}))]).then(()=>{for(const f of waiting.splice(0))f()})
const place=(kind,parent,s)=>{const g=ready[kind].clone(true);g.scale.multiplyScalar(s);parent.add(g);return g}
// Tüketilebilir eşyalar. uses: kaç yudum/ısırık/nefes. Etkiler her kullanımda uygulanır.
// hunger/thirst/pee/poop 0-100 ölçeğinde, drunk/high efekt ölçeğinde.
const K=(name,icon,type,uses,fx,cat)=>({name,icon,type,uses,fx,cat})
export const kinds={
 fist:{name:'Yumruk',icon:'fist',type:'tool'},
 gear:{name:'Ekipman',icon:'bat',type:'tool'},
 beer:K('Bira','beer','drink',6,{thirst:-100,pee:3,drunk:0.078},'Alkol'),
 can:K('Kutu bira','beer','drink',5,{thirst:-100,pee:3,drunk:0.082},'Alkol'),
 wine:K('Kırmızı şarap','wine','drink',6,{thirst:-3,pee:2,drunk:0.135},'Alkol'),
 raki:K('Rakı','raki','drink',5,{thirst:-2,pee:2,drunk:0.246},'Alkol'),
 vodka:K('Votka','martini','drink',4,{thirst:-1,pee:1.5,drunk:0.27},'Alkol'),
 whisky:K('Viski','martini','drink',4,{thirst:-1,pee:1.5,drunk:0.255},'Alkol'),
 water:K('Su','glass-water','drink',5,{thirst:-100,pee:3,drunk:-.01},'İçecek'),
 ayran:K('Ayran','milk','drink',4,{thirst:-100,pee:2,hunger:-2,drunk:-.02},'İçecek'),
 cola:K('Kola','cup-soda','drink',5,{thirst:-100,pee:3},'İçecek'),
 juice:K('Meyve suyu','citrus','drink',4,{thirst:-100,pee:2,hunger:-2},'İçecek'),
 milk:K('Süt','milk','drink',5,{thirst:-100,hunger:-3,poop:2},'İçecek'),
 sandwich:K('Sandviç','sandwich','food',5,{hunger:-100,poop:3,thirst:1},'Yiyecek'),
 apple:K('Elma','apple','food',4,{hunger:-100,thirst:-1,poop:1.5},'Yiyecek'),
 cheese:K('Peynir','cake-slice','food',4,{hunger:-100,thirst:2,poop:2},'Yiyecek'),
 durum:K('Dürüm','hamburger','food',6,{hunger:-100,thirst:2,poop:4},'Yiyecek'),
 baklava:K('Baklava','dessert','food',3,{hunger:-100,thirst:3,poop:2},'Yiyecek'),
 yogurt:K('Yoğurt','soup','food',4,{hunger:-100,thirst:-2,poop:2},'Yiyecek'),
 chocolate:K('Çikolata','candy','food',3,{hunger:-100,poop:1},'Yiyecek'),
 watermelon:K('Karpuz','cherry','food',4,{hunger:-100,thirst:-60,pee:3},'Yiyecek'),
 pizza:K('Pizza dilimi','pizza','food',4,{hunger:-100,poop:3,thirst:1},'Yiyecek'),
 menemen:K('Menemen','cooking-pot','food',5,{hunger:-100,poop:4},'Yiyecek'),
 joint:K('Ciguranzi','joint','smoke',7,{high:.26,thirst:2,hunger:3}),
 // v6 oyuncaklar: type throw → H/sol tık fırlatır; squirt → su püskürtür. Yeni türler hep sona eklenir (ağ kimlikleri sabit).
 terlik:K('Terlik','footprints','throw',1,null,'Oyuncak'),
 balon:K('Su balonu','droplets','throw',6,null,'Oyuncak'),
 domates:K('Domates','cherry','throw',5,null,'Oyuncak'),
 muz:K('Muz kabuğu','banana','throw',1,null,'Oyuncak'),
 fisek:K('Havai fişek','rocket','throw',3,null,'Oyuncak'),
 konfeti:K('Konfeti topu','party-popper','throw',3,null,'Oyuncak'),
 tabanca:K('Su tabancası','droplets','squirt',40,null,'Oyuncak'),
 kaykay:K('Kaykay','gamepad-2','ride',1,null,'Oyuncak'),
 // v8 yakın dövüş seti: type melee → sol tık / H savurur
 sopa:K('Beyzbol sopası','swords','melee',1,null,'Silah'),
 tava:K('Döküm tava','chef-hat','melee',1,null,'Silah'),
 yastik:K('Yastık','sofa','melee',1,null,'Silah'),
 uskumru:K('Uskumru','fish','melee',1,null,'Silah'),
 kilic:K('Plastik kılıç','swords','melee',1,null,'Silah'),
 semsiye:K('Şemsiye','umbrella','melee',1,null,'Silah'),
 kopuk:K('Köpük tabancası','crosshair','gun',30,null,'Silah'),
 sapan:K('Sapan','target','gun',20,null,'Silah'),
 basketbol:K('Basketbol topu','circle-dot','bball',1,null,'Oyuncak'),
 bowling:K('Bowling topu','circle-dot','throw',1,null,'Oyuncak'),
 lobut:K('Lobut','trophy','throw',1,null,'Oyuncak'),
 croissant:K('Kruvasan','sandwich','food',4,{hunger:-100,poop:3},'Yiyecek'),
 cake:K('Çilekli pasta','cake-slice','food',4,{hunger:-100,poop:3,thirst:2},'Yiyecek'),
 burger:K('Hamburger','hamburger','food',5,{hunger:-100,poop:4,thirst:2},'Yiyecek'),
 vileda:K('Vileda','spray-can','mop',1,null,'Temizlik'),
 beylik:K('Tabanca','crosshair','gun',1,null,'Silah'),
 tufek:K('Av tüfeği','crosshair','gun',1,null,'Silah'),
 ...Object.fromEntries(gunIDs.map(k=>[k,K(GUNS[k].name,'crosshair','gun',1,null,'Silah')])),
 // v19 mahzen ganimeti
 iksir:K('İksir','droplets','drink',1,{heal:60,thirst:-10},'İçecek'),
 paslikilic:K('Paslı kılıç','swords','melee',1,null,'Silah'),
 iskbalta:K('İskelet baltası','swords','melee',1,null,'Silah'),
 kralkilic:K('Kral kılıcı','swords','melee',1,null,'Silah'),
 // v21 mahzen sınıf silahları: yalnız sefer içinde verilir
 zkilic:K('Muhafız kılıcı','swords','melee',1,null,'Silah'),
 zarbalet:K('Avcı arbaleti','crosshair','gun',1,null,'Silah'),
 zasa:K('Işık asası','sparkles','gun',1,null,'Silah'),
 // v22 sandık: yeni toplar ve frizbi (ağ kimlikleri için hep sona eklenir)
 futboltop:K('Futbol topu','circle-dot','throw',1,null,'Oyuncak'),
 plajtop:K('Plaj topu','circle-dot','throw',1,null,'Oyuncak'),
 tenis:K('Tenis topu','circle-dot','throw',1,null,'Oyuncak'),
 frizbi:K('Frizbi','circle-dot','throw',1,null,'Oyuncak'),
 // v41 bombalar (stokları bomba.js'te dolar) ve özel silahlar
 b_el:K('El bombası','bomb','bomba',1,null,'Bomba'),
 b_kara:K('Kara bomba','bomb','bomba',1,null,'Bomba'),
 b_sakiz:K('Sakız bomba','bomb','bomba',1,null,'Bomba'),
 b_kumanda:K('Kumandalı bomba','bomb','bomba',1,null,'Bomba'),
 b_zipzip:K('Zıpzıp mayını','bomb','bomba',1,null,'Bomba'),
 b_ates:K('Molotof','flame','bomba',1,null,'Bomba'),
 b_duman:K('Duman bombası','wind','bomba',1,null,'Bomba'),
 b_flas:K('Şimşek bombası','zap','bomba',1,null,'Bomba'),
 b_osuruk:K('Osuruk bombası','wind','bomba',1,null,'Bomba'),
 b_tavuk:K('Tavuk bombası','bomb','bomba',1,null,'Bomba'),
 b_delik:K('Kara delik','bomb','bomba',1,null,'Bomba'),
 b_marti:K('Martı baskını','bomb','bomba',1,null,'Bomba'),
 s_roket:K('Roketatar','rocket','gun',1,null,'Silah'),
 s_sekme:K('Sekmeli bombaatar','crosshair','gun',1,null,'Silah'),
 s_kanca:K('Kanca','crosshair','gun',1,null,'Silah'),
 s_alev:K('Alev püskürteci','flame','gun',1,null,'Silah'),
 s_dondur:K('Buz püskürteci','snowflake','gun',1,null,'Silah'),
 s_doner:K('Döner namlu','crosshair','gun',1,null,'Silah'),
 s_yay:K('Yay','crosshair','gun',1,null,'Silah'),
 s_simsek:K('Şimşek tabancası','zap','gun',1,null,'Silah'),
 s_cekim:K('Çekim eldiveni','hand','gun',1,null,'Silah'),
 s_testere:K('Motorlu testere','crosshair','gun',1,null,'Silah')
}
export const weaponStock=['sopa','tava','yastik','uskumru','kilic','semsiye','kopuk','sapan','s_roket','s_sekme','s_kanca','s_alev','s_dondur','s_doner','s_yay','s_simsek','s_cekim','s_testere']
// tür, menzil, savuruş süresi (s), güç
export const weaponStats={sopa:{kind:'bat',reach:2.1,dur:.6,power:1.1},tava:{kind:'pan',reach:1.8,dur:.66,power:1.2},yastik:{kind:'pillow',reach:1.9,dur:.48,power:1},uskumru:{kind:'fish',reach:1.7,dur:.42,power:1},kilic:{kind:'sword',reach:2.2,dur:.45,power:.9},semsiye:{kind:'umbrella',reach:2.3,dur:.5,power:.9},paslikilic:{kind:'blade',reach:2.35,dur:.46,power:1.35},iskbalta:{kind:'axe',reach:2.2,dur:.66,power:1.95},zkilic:{kind:'blade',reach:2.45,dur:.46,power:1.15},kralkilic:{kind:'great',reach:2.7,dur:.52,power:2.5}}
export const toyStock=['basketbol','futboltop','plajtop','tenis','frizbi','terlik','balon','domates','muz','fisek','konfeti','tabanca','kaykay']
export const fridgeStock=['beer','can','wine','raki','vodka','whisky','water','ayran','cola','juice','milk','sandwich','apple','cheese','durum','baklava','yogurt','chocolate','watermelon','pizza','croissant','cake','burger','menemen']
const glass=(color,opacity=.55)=>new T.MeshStandardMaterial({color,roughness:.08,metalness:.05,transparent:true,opacity,depthWrite:false})
const shiny=color=>new T.MeshStandardMaterial({color,metalness:.85,roughness:.28})
// v22 toplar: tek geometri, tek malzeme; elde, yerde ve uçarken aynı görünür
export const BALLR={futboltop:.11,plajtop:.2,tenis:.034,frizbi:.02}
const ballCache={}
function canvasBall(kind){const c=document.createElement('canvas');c.width=512;c.height=256;const g=c.getContext('2d');if(kind==='plajtop'){['#ffffff','#e8443a','#ffffff','#2f7fd6','#ffffff','#ffcf33'].forEach((k,i)=>{g.fillStyle=k;g.fillRect(i*512/6,0,512/6+1,256)});g.fillStyle='#ffffff';g.fillRect(0,0,512,14);g.fillRect(0,242,512,14)}else{g.fillStyle='#cfe243';g.fillRect(0,0,512,256);for(let i=0;i<5200;i++){g.fillStyle=Math.random()<.5?'#e2f05a55':'#a9bd2e55';g.fillRect(Math.random()*512,Math.random()*256,2,2)}g.strokeStyle='#f7f8ec';g.lineWidth=11;g.beginPath();for(let x=-4;x<=516;x+=4){const y=128+62*Math.sin(x/512*Math.PI*4);x<0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function toyBall(kind){const q=ballCache[kind]||(ballCache[kind]=(()=>{let m;if(kind==='futboltop')m=ballMesh();else if(kind==='frizbi'){m=new T.Mesh(new T.LatheGeometry([[0,.012],[.075,.013],[.1,.011],[.122,.002],[.132,-.012],[.128,-.014],[.118,-.004],[.098,.004],[0,.006]].map(([a,b])=>new T.Vector2(a,b)),56),new T.MeshStandardMaterial({color:'#ff5a36',roughness:.42,side:T.DoubleSide}));const r=new T.Mesh(new T.RingGeometry(.045,.06,48),new T.MeshStandardMaterial({color:'#ffffff',roughness:.5}));r.rotation.x=-Math.PI/2;r.position.y=.0145;m.add(r)}else m=new T.Mesh(new T.SphereGeometry(BALLR[kind],40,28),new T.MeshStandardMaterial({map:canvasBall(kind),roughness:kind==='tenis'?.95:.32}));m.traverse(o=>{if(o.isMesh)o.geometry.userData.ortak=true});return m})());const o=q.clone();o.traverse(x=>{if(x.isMesh)x.castShadow=true});return o}
// 3B model: taban y=0, boy +y. Buzdolabında ve elde aynı model kullanılır.
const tex={}
const label=(id,w,h,draw)=>tex[id]||(tex[id]=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;if(w===512&&id!=='whisky'&&id!=='chocolate')t.offset.x=.25;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.5})})())
const txt=(g,s,x,y,size,c,f='900',fam='Outfit, Arial Black, sans-serif')=>{g.fillStyle=c;g.font=f+' '+size+'px '+fam;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
// marka adları uydurmadır
const LABELS={
 beer:g=>{g.fillStyle='#efe3c2';g.fillRect(0,0,512,256);g.fillStyle='#0f4a2f';g.fillRect(0,18,512,220);for(const x of [128,384]){g.fillStyle='#d9b24c';g.beginPath();g.ellipse(x,120,104,88,0,0,7);g.fill();g.fillStyle='#0f4a2f';g.beginPath();g.ellipse(x,120,96,80,0,0,7);g.fill();txt(g,'KARTAL',x,104,44,'#f7efd8');txt(g,'BİRA · 1934',x,146,22,'#d9b24c','700')}},
 raki:g=>{g.fillStyle='#f6f3ea';g.fillRect(0,0,512,256);g.fillStyle='#153a7a';g.fillRect(0,0,512,40);g.fillRect(0,216,512,40);for(const x of [128,384]){txt(g,'SAHİL',x,104,58,'#153a7a','800','Georgia, serif');txt(g,'RAKISI',x,154,34,'#b3202a','700','Georgia, serif')}},
 vodka:g=>{g.fillStyle='#1b3f8f';g.fillRect(0,0,512,256);for(const x of [128,384]){txt(g,'POYRAZ',x,112,50,'#fff');txt(g,'votka',x,160,34,'#cfe0ff','400')}},
 whisky:g=>{g.fillStyle='#15110d';g.fillRect(0,0,512,256);g.strokeStyle='#c9a24a';g.lineWidth=8;g.strokeRect(14,14,484,228);txt(g,'34. KAT',256,104,74,'#e9d3a0','800','Georgia, serif');txt(g,'12 YILLIK VİSKİ',256,170,34,'#c9a24a','700','Georgia, serif')},
 water:g=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#3aa0e8');q.addColorStop(1,'#0d56a8');g.fillStyle=q;g.fillRect(0,0,512,256);g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.moveTo(0,210);for(let x=0;x<=512;x+=16)g.lineTo(x,196+Math.sin(x/40)*12);g.lineTo(512,256);g.lineTo(0,256);g.fill();for(const x of [128,384])txt(g,'AYDOS',x,104,56,'#fff')},
 can:g=>{g.fillStyle='#0d5c63';g.fillRect(0,0,512,256);g.fillStyle='#e9d27a';g.fillRect(0,34,512,10);g.fillRect(0,212,512,10);for(const x of [128,384]){txt(g,'İSKELE',x,112,54,'#fff');txt(g,'LAGER',x,162,34,'#e9d27a','700')}},
 cola:g=>{g.fillStyle='#b3121d';g.fillRect(0,0,512,256);g.strokeStyle='#fff';g.lineWidth=16;g.beginPath();for(let x=0;x<=512;x+=8)g.lineTo(x,196+Math.sin(x/512*Math.PI*4)*22);g.stroke();for(const x of [128,384])txt(g,'Fıs Kola',x,112,56,'#fff','800','Marker, Outfit, cursive')},
 ayran:g=>{g.fillStyle='#fbfbf8';g.fillRect(0,0,512,256);g.fillStyle='#1f6fc0';g.fillRect(0,0,512,44);g.fillRect(0,206,512,50);for(const x of [128,384]){txt(g,'YAYLA',x,104,56,'#1f6fc0');txt(g,'ayran',x,158,40,'#17304a','700')}},
 yogurt:g=>{g.fillStyle='#fbfbf8';g.fillRect(0,0,512,256);g.fillStyle='#2b8a4b';g.fillRect(0,150,512,106);for(const x of [128,384]){txt(g,'YAYLA',x,86,56,'#2b8a4b');txt(g,'YOĞURT',x,200,46,'#fff')}},
 milk:g=>{g.fillStyle='#f7f9fb';g.fillRect(0,0,256,256);g.fillStyle='#1d5fb8';g.beginPath();g.moveTo(0,170);g.quadraticCurveTo(70,120,140,160);g.quadraticCurveTo(210,196,256,150);g.lineTo(256,256);g.lineTo(0,256);g.fill();txt(g,'SÜT',128,86,84,'#1d5fb8');txt(g,'%3 yağlı · 1 L',128,222,28,'#fff','700')},
 juice:g=>{g.fillStyle='#ff9a1f';g.fillRect(0,0,256,256);g.fillStyle='#ffc14a';g.beginPath();g.arc(128,166,76,0,7);g.fill();g.strokeStyle='#fff3d6';g.lineWidth=6;for(let i=0;i<8;i++){g.beginPath();g.moveTo(128,166);g.lineTo(128+Math.cos(i*.785)*66,166+Math.sin(i*.785)*66);g.stroke()}txt(g,'PORTAKAL',128,48,42,'#fff')},
 wine:g=>{g.fillStyle='#efe6d2';g.fillRect(0,0,512,256);for(const x of [128,384]){txt(g,'MARMARA',x,96,46,'#5a1020','800','Georgia, serif');txt(g,'Öküzgözü 2022',x,150,26,'#7a5a3a','400','Georgia, serif')}},
 fish:g=>{const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#1f4a5e');q.addColorStop(.42,'#3d7a8c');q.addColorStop(.55,'#c9d6dc');q.addColorStop(1,'#eef2f3');g.fillStyle=q;g.fillRect(0,0,512,256);g.strokeStyle='#12303d';g.lineWidth=7;for(let x=60;x<430;x+=22){g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+14,50,x-4,100);g.stroke()}},
 melon:g=>{g.fillStyle='#e0344a';g.fillRect(0,0,512,256)},
 chocolate:g=>{g.fillStyle='#7a1220';g.fillRect(0,0,512,256);g.fillStyle='#e0b54a';g.fillRect(0,26,512,8);g.fillRect(0,222,512,8);txt(g,'BOĞAZ',256,110,86,'#f5e3b5','800','Georgia, serif');txt(g,'sütlü çikolata',256,176,38,'#e0b54a','400','Georgia, serif')}
}
const lab=id=>label(id,id==='milk'||id==='juice'?256:512,256,LABELS[id])
const lathe=(pts,m,s,g,seg=36)=>{const o=new T.Mesh(new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r*s,y*s)),seg),m);o.castShadow=false;g.add(o);return o}
export function model({group,tube,bulb,box,mesh},kind,parent,s=1){
 const g=group(parent),S=v=>v*s
 const cap=(y,r,c)=>tube([0,S(y),0],[0,S(y+.014),0],S(r),c,g)
 const bottle=(c,op,h,r,neck,capC,label,band)=>{
  tube([0,0,0],[0,S(h),0],S(r),glass(c,op),g);tube([0,S(h),0],[0,S(h+.04),0],S(r),glass(c,op),g,S(.013))
  tube([0,S(h+.04),0],[0,S(h+.04+neck),0],S(.012),glass(c,op),g);cap(h+.04+neck,.0135,capC)
  if(label)tube([0,S(h*.3),0],[0,S(h*.62),0],S(r+.0006),label,g)
  if(band)tube([0,S(h*.4),0],[0,S(h*.5),0],S(r+.0009),band,g)
 }
 const can=(c,stripe)=>{tube([0,0,0],[0,S(.122),0],S(.033),shiny('#c7cdd3'),g);tube([0,S(.02),0],[0,S(.1),0],S(.0335),c,g);if(stripe)tube([0,S(.05),0],[0,S(.065),0],S(.034),stripe,g);tube([0,S(.122),0],[0,S(.128),0],S(.029),'#aab2b8',g)}
 if(ready[kind]&&kind!=='burger')return place(kind,g,s),g
 const wrapL=(id,r,y0,y1)=>{const o=new T.Mesh(new T.CylinderGeometry(S(r),S(r),S(y1-y0),40,1,true),lab(id));o.position.y=S((y0+y1)/2);g.add(o)}
 const btl=(c,op,liq,liqTop,P,capC,capR,capH,id,lr,l0,l1)=>{lathe(P,new T.MeshPhysicalMaterial({color:c,roughness:.06,transparent:true,opacity:op,depthWrite:op>.7,clearcoat:1}),s,g);if(liq){const q=[];for(const [r,y] of P)if(y<liqTop)q.push([Math.max(0,r-.0025),Math.max(.003,y)]);q.push([q[q.length-1][0],liqTop],[0,liqTop]);lathe(q,new T.MeshStandardMaterial({color:liq,roughness:.15,transparent:true,opacity:.82}),s,g).renderOrder=-1}const top=P[P.length-1][1];lathe([[0,top+capH],[capR*.9,top+capH],[capR,top+capH-.002],[capR,top-.006],[capR*.85,top-.007]],new T.MeshStandardMaterial({color:capC,roughness:.35,metalness:.55}),s,g);if(id)wrapL(id,lr,l0,l1)}
 const tin=id=>{lathe([[0,.003],[.022,.001],[.026,.004],[.0325,.012]],shiny('#c9ced4'),s,g);wrapL(id,.0331,.012,.112);lathe([[.0331,.112],[.0265,.122],[.0268,.125],[.0245,.1242],[.024,.1215],[0,.1215]],shiny('#c9ced4'),s,g);const tab=new T.Mesh(new T.TorusGeometry(S(.0062),S(.0012),6,18),shiny('#aeb4ba'));tab.rotation.x=Math.PI/2;tab.scale.x=.7;tab.position.set(0,S(.1235),S(.006));g.add(tab)}
 const pack=(id,w,h,d,gable)=>{const m=lab(id),pl=new T.MeshStandardMaterial({color:id==='milk'?'#f7f9fb':'#ff9a1f',roughness:.55}),b=new T.Mesh(new T.BoxGeometry(S(w),S(h),S(d)),[m,m,pl,pl,m,m]);b.position.y=S(h/2);g.add(b);if(gable){const p=new T.Mesh(new T.CylinderGeometry(0.0001,S(w*.707),S(.03),4,1,true),pl);p.scale.z=1;p.rotation.y=Math.PI/4;p.position.y=S(h+.0148);g.add(p);const f=new T.Mesh(new T.BoxGeometry(S(w),S(.016),S(.004)),pl);f.position.y=S(h+.034);g.add(f)}}
 if(kind.startsWith('g_')){if(gunModel(kind,g,s))return g;return g}
 if(bombaVar(kind))return bombaModel(kind,g,s)
 switch(kind){
  case 'beer':btl('#5a2f0c',.86,'#8a4a12',.150,[[0,.002],[.028,.001],[.0305,.006],[.0305,.125],[.027,.150],[.0145,.185],[.0125,.200],[.0125,.222],[.0142,.224],[.0142,.232]],'#d9b24c',.0148,.006,'beer',.0309,.040,.110);break
  case 'can':tin('can');break
  case 'cola':tin('cola');break
  case 'wine':btl('#1c0d12',.95,null,0,[[0,.004],[.034,.001],[.0375,.006],[.0375,.19],[.03,.215],[.0145,.235],[.0135,.30]],'#6e1424',.0155,.004,'wine',.0378,.06,.14);break
  case 'raki':btl('#dfeef0',.34,'#eef5f5',.20,[[0,.003],[.028,.001],[.031,.006],[.031,.195],[.026,.215],[.0135,.232],[.0135,.262]],'#c9a443',.0155,.018,'raki',.0314,.05,.155);break
  case 'vodka':btl('#e8f1fb',.32,'#f3f8ff',.18,[[0,.003],[.031,.001],[.034,.006],[.034,.18],[.031,.195],[.0145,.212],[.0145,.24]],'#1d3f8f',.0165,.020,'vodka',.0344,.045,.145);break
  case 'whisky':{const gm=new T.MeshPhysicalMaterial({color:'#e8c79a',roughness:.05,transparent:true,opacity:.34,clearcoat:1,depthWrite:false});box(0,S(.08),0,S(.084),S(.16),S(.05),gm,S(.01),g);box(0,S(.066),0,S(.076),S(.118),S(.043),new T.MeshStandardMaterial({color:'#a3560f',roughness:.12,transparent:true,opacity:.88}),S(.007),g);lathe([[.024,.160],[.0145,.172],[.0145,.196]],gm,s,g);lathe([[0,.222],[.0175,.222],[.0185,.218],[.0185,.196],[.014,.194]],new T.MeshStandardMaterial({color:'#17120e',roughness:.5}),s,g);const l=new T.Mesh(new T.PlaneGeometry(S(.066),S(.062)),lab('whisky'));l.position.set(0,S(.072),S(-.0258));l.rotation.y=Math.PI;g.add(l);const l2=l.clone();l2.position.z*=-1;l2.rotation.y=0;g.add(l2);break}
  case 'water':btl('#d5efff',.34,'#cdeaff',.165,[[0,.006],[.012,.003],[.022,.001],[.029,.006],[.031,.016],[.0295,.026],[.031,.036],[.0295,.046],[.031,.056],[.031,.135],[.0285,.158],[.0145,.185],[.0125,.196]],'#1c7fd6',.0145,.016,'water',.0315,.066,.126);break
  case 'ayran':lathe([[0,.002],[.029,0],[.030,.004],[.037,.098]],new T.MeshStandardMaterial({color:'#fbfbf8',roughness:.5}),s,g);{const o=new T.Mesh(new T.CylinderGeometry(S(.0367),S(.0312),S(.080),40,1,true),lab('ayran'));o.position.y=S(.052);g.add(o)}lathe([[0,.103],[.0385,.102],[.0395,.099],[.037,.097]],shiny('#d5dade'),s,g);break
  case 'juice':pack('juice',.062,.125,.042);tube([S(.014),S(.12),0],[S(.02),S(.165),0],S(.0026),'#f2f2f2',g);break
  case 'milk':pack('milk',.068,.165,.068,true);break
  case 'sandwich':{const crust='#c98d4a',tri=(y,h,m,o=0)=>{const sh=new T.Shape();sh.moveTo(S(-.062-o),S(-.03-o*.5));sh.lineTo(S(.062+o),S(-.03-o*.5));sh.lineTo(0,S(.04+o));sh.closePath();const e=new T.ExtrudeGeometry(sh,{depth:S(h),bevelEnabled:true,bevelSize:S(.002),bevelThickness:S(.0015),bevelSegments:2});const q=mesh(e,m,0,S(y+h),0,g);q.rotation.x=Math.PI/2;return q}
   tri(.002,.011,crust);tri(.0035,.011,'#f0d9ab',-.003);tri(.016,.003,'#6fae3d',.004);tri(.020,.004,'#cf3b2b',.001);tri(.025,.003,'#f2c53a',.003);tri(.029,.004,'#d98f86',.001);tri(.034,.003,'#86c04c',.004);tri(.039,.011,crust);tri(.0405,.011,'#f0d9ab',-.003);break}
  case 'burger':if(ready.burger){const b=place('burger',g,s);b.position.y=S(.020)}else bulb(0,S(.045),0,S(.055),S(.03),S(.055),'#d99a4e',g);lathe([[0,0],[.05,0],[.055,.006],[.054,.016],[0,.018]],new T.MeshStandardMaterial({color:'#dba863',roughness:.8}),s,g);lathe([[0,.017],[.054,.017],[.057,.022],[.055,.031],[0,.033]],new T.MeshStandardMaterial({color:'#4a2614',roughness:.95}),s,g);{const l=lathe([[.03,.032],[.062,.033],[.064,.036],[.03,.037]],new T.MeshStandardMaterial({color:'#6fb03a',roughness:.7,side:T.DoubleSide}),s,g,60),p=l.geometry.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i));p.setY(i,p.getY(i)+S(.003)*Math.sin(a*11))}l.geometry.computeVertexNormals()}box(0,S(.034),0,S(.098),S(.003),S(.098),'#f5b52a',S(.001),g).rotation.y=.4;break
  case 'apple':bulb(0,S(.04),0,S(.04),S(.038),S(.04),'#c8282e',g);break
  case 'cheese':{const sh=new T.Shape();sh.moveTo(0,0);sh.lineTo(S(.10),S(-.032));sh.absarc(0,0,S(.105),-.31,.31,false);sh.lineTo(0,0);const e=mesh(new T.ExtrudeGeometry(sh,{depth:S(.045),bevelEnabled:true,bevelSize:S(.002),bevelThickness:S(.002),bevelSegments:2}),'#f2c84b',S(-.05),S(.047),0,g);e.rotation.x=Math.PI/2;for(const [x,y,z,q] of [[-.012,.030,-.013,.008],[.018,.018,-.0225,.0095],[.034,.036,-.028,.006],[-.005,.014,.0145,.007],[.025,.032,.0245,.009],[.050,.022,.006,.007]])bulb(S(x),S(y),S(z),S(q),S(q),S(q*.55),'#c9962a',g);break}
  case 'durum':{lathe([[0,.002],[.022,0],[.0265,.004],[.029,.09],[.030,.160],[.027,.163]],new T.MeshStandardMaterial({color:'#e9cd9b',roughness:.9}),s,g);for(let i=0;i<14;i++){const a=i*2.4,q=.024*Math.sqrt(i/14);bulb(S(q*Math.cos(a)),S(.163+.004*(i%3)),S(q*Math.sin(a)),S(.007),S(.006),S(.008),['#7a4a26','#5fa336','#c8371f','#8f5a30','#efe6d8'][i%5],g)}for(let i=0;i<9;i++)bulb(S(.0285*Math.sin(i*2.1)),S(.07+i*.009),S(.0285*Math.cos(i*2.1)),S(.005),S(.006),S(.0015),'#b98243',g);lathe([[0,-.001],[.0235,-.002],[.028,.002],[.0302,.082],[.0312,.086]],new T.MeshStandardMaterial({color:'#d9dde2',metalness:.85,roughness:.42,flatShading:true,side:T.DoubleSide}),s,g,13);break}
  case 'baklava':tube([0,0,0],[0,S(.006),0],S(.06),'#e9e4da',g);for(let i=0;i<3;i++){const b=box(S(-.03+i*.03),S(.02),0,S(.03),S(.024),S(.03),'#d79a3a',S(.003),g);b.rotation.y=Math.PI/4;bulb(S(-.03+i*.03),S(.034),0,S(.008),S(.003),S(.008),'#6aa83d',g)}break
  case 'yogurt':{lathe([[0,.001],[.030,0],[.031,.003],[.037,.062]],new T.MeshStandardMaterial({color:'#fbfbf8',roughness:.5}),s,g);const o=new T.Mesh(new T.CylinderGeometry(S(.0368),S(.0318),S(.048),40,1,true),lab('yogurt'));o.position.y=S(.032);g.add(o);lathe([[0,.066],[.038,.065],[.039,.062],[.037,.060]],shiny('#d5dade'),s,g);break}
  case 'chocolate':for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(S(-.056+i*.0225),S(.006),S(-.019+j*.019),S(.0205),S(.010),S(.0172),'#4a2611',S(.003),g);{const m=lab('chocolate');const b=mesh(new T.BoxGeometry(S(.078),S(.014),S(.062)),'#7a1220',S(.030),S(.006),0,g);b.material=[m,m,m,m,m,m]}break
  case 'watermelon':{const sec=(r0,r1,m)=>{const sh=new T.Shape();sh.absarc(0,0,S(r1),Math.PI+.35,2*Math.PI-.35,false);if(r0)sh.absarc(0,0,S(r0),2*Math.PI-.35,Math.PI+.35,true);else sh.lineTo(0,S(-.0));sh.closePath();const e=mesh(new T.ExtrudeGeometry(sh,{depth:S(.022),bevelEnabled:true,bevelSize:S(.001),bevelThickness:S(.001),bevelSegments:1,curveSegments:28}),m,0,S(.092),S(-.011),g);return e};sec(0,.078,'#dc3247');sec(.0785,.084,'#e9f2cf');sec(.0845,.091,'#256b2c');for(let i=0;i<13;i++){const a=Math.PI+.55+i*.165,q=i%2?.052:.034;for(const z of [-.0125,.0125])bulb(S(Math.cos(a)*q),S(.092+Math.sin(a)*q),S(z),S(.0025),S(.004),S(.0014),'#17120f',g)}break}
  case 'pizza':{const sh=new T.Shape();sh.moveTo(0,S(-.085));sh.lineTo(S(.058),S(.07));sh.quadraticCurveTo(0,S(.095),S(-.058),S(.07));sh.closePath();const ex=(d,m,y,k)=>{const e=mesh(new T.ExtrudeGeometry(sh,{depth:S(d),bevelEnabled:true,bevelSize:S(.002),bevelThickness:S(.0015),bevelSegments:2}),m,0,S(y),0,g);e.rotation.x=Math.PI/2;e.scale.set(k,k,1);return e};ex(.006,'#d69a4c',.008,1);ex(.003,'#f1c04a',.0115,.93);const c=new T.CatmullRomCurve3([[-.062,.012,.068],[-.032,.014,.083],[0,.015,.088],[.032,.014,.083],[.062,.012,.068]].map(p=>new T.Vector3(...p.map(S))));mesh(new T.TubeGeometry(c,20,S(.0095),9),'#c4803a',0,0,0,g);for(const [x,z,q] of [[.018,.045,.0145],[-.022,.035,.014],[.004,.005,.0135],[-.004,-.038,.011],[.030,.018,.010]]){const p=mesh(new T.CylinderGeometry(S(q),S(q),S(.0025),24),'#b32a1c',S(x),S(.013),S(z),g)}for(const [x,z] of [[-.004,.052],[.018,-.012],[-.016,.008]])bulb(S(x),S(.0135),S(z),S(.006),S(.0014),S(.0035),'#3f8f35',g);break}
  case 'menemen':tube([0,0,0],[0,S(.03),0],S(.07),'#2b2b2e',g,S(.075));bulb(0,S(.03),0,S(.065),S(.012),S(.065),'#e0632a',g);for(const [x,z] of [[.02,.01],[-.025,-.015]])bulb(S(x),S(.04),S(z),S(.018),S(.006),S(.018),'#f6d24a',g);box(S(.1),S(.02),0,S(.07),S(.01),S(.015),'#2b2b2e',0,g);break
  case 'iksir':btl('#bfe8d0',.36,'#e0283c',.078,[[0,.002],[.022,0],[.036,.018],[.040,.042],[.034,.066],[.014,.086],[.0125,.112],[.016,.115],[.016,.120]],'#a9764a',.0125,.018);break
  case 'terlik':{const foot=(k,h,m,y)=>{const sh=new T.Shape();sh.moveTo(S(-.036*k),S(-.115*k));sh.quadraticCurveTo(0,S(-.145*k),S(.036*k),S(-.115*k));sh.bezierCurveTo(S(.046*k),S(-.05*k),S(.036*k),S(-.01*k),S(.05*k),S(.06*k));sh.bezierCurveTo(S(.058*k),S(.13*k),S(-.04*k),S(.16*k),S(-.05*k),S(.075*k));sh.bezierCurveTo(S(-.052*k),S(.02*k),S(-.034*k),S(-.03*k),S(-.036*k),S(-.115*k));const e=mesh(new T.ExtrudeGeometry(sh,{depth:S(h),bevelEnabled:true,bevelSize:S(.003),bevelThickness:S(.003),bevelSegments:3,curveSegments:16}),m,0,S(y),0,g);e.rotation.x=Math.PI/2;return e};foot(1,.016,'#1f56b8',.021);foot(.9,.003,'#e9edf4',.026);for(const [m,w,o] of [['#1f56b8',.062,0],['#f2f4f8',.018,.0012]]){const q=new T.CylinderGeometry(S(.055+o),S(.055+o),S(w),24,1,true,-Math.PI/2,Math.PI);const e=mesh(q,new T.MeshStandardMaterial({color:m,roughness:.6,side:T.DoubleSide}),0,S(.018),S(.055),g);e.rotation.x=-Math.PI/2;e.scale.set(1,1,.86)}break}
  case 'balon':bulb(0,S(.09),0,S(.08),S(.09),S(.08),glass('#4fb6ff',.82),g);tube([0,0,0],[0,S(.012),0],S(.012),'#2a8fd6',g);break
  case 'bowling':bulb(0,S(.11),0,S(.11),S(.11),S(.11),new T.MeshPhysicalMaterial({color:'#4a24b8',roughness:.08,clearcoat:1}),g);for(const [x,z] of [[-.014,.018],[.014,.018],[0,-.022]])bulb(S(x),S(.213),S(z),S(.0095),S(.007),S(.0095),'#05060c',g);break
  case 'lobut':lathe([[0,0],[.026,0],[.029,.006],[.048,.075],[.0505,.11],[.044,.155],[.026,.215],[.0205,.245],[.022,.27],[.028,.298],[.0285,.32],[.024,.342],[.012,.356],[0,.358]],new T.MeshPhysicalMaterial({color:'#f7f4ee',roughness:.18,clearcoat:1}),s,g);for(const y of [.222,.240])lathe([[.0252-(y-.222)*.2,y-.004],[.0246-(y-.222)*.2,y+.004]],new T.MeshStandardMaterial({color:'#cf1f16',roughness:.3}),s*1.01,g);break
  case 'domates':bulb(0,S(.043),0,S(.05),S(.042),S(.05),new T.MeshPhysicalMaterial({color:'#cf1f16',roughness:.22,clearcoat:.8}),g);for(let i=0;i<5;i++){const l=bulb(S(.013*Math.sin(i*1.257)),S(.086),S(.013*Math.cos(i*1.257)),S(.005),S(.0018),S(.015),'#3f8f2f',g);l.rotation.y=i*1.257}tube([0,S(.084),0],[S(.003),S(.098),0],S(.0025),'#4f8a35',g);break
  case 'muz':for(let i=0;i<3;i++){const b=bulb(S((i-1)*.03),S(.02),0,S(.016),S(.016),S(.07),'#f5d23a',g);b.rotation.y=(i-1)*.6}tube([0,S(.02),0],[0,S(.05),0],S(.008),'#6b4a1f',g);break
  case 'fisek':tube([0,0,0],[0,S(.16),0],S(.022),'#c41d3a',g);bulb(0,S(.17),0,S(.022),S(.04),S(.022),'#f2c14e',g);tube([S(.026),S(-.2),0],[S(.026),S(.05),0],S(.004),'#8a6a3e',g);break
  case 'konfeti':{lathe([[0,0],[.030,0],[.032,.004],[.040,.19],[.042,.195],[.038,.197],[0,.150]],new T.MeshStandardMaterial({color:'#6b3fd4',roughness:.35}),s,g);for(const y of [.03,.10,.17])lathe([[.0322+y*.042,y],[.0332+y*.042,y+.004],[.0328+y*.042,y+.012]],new T.MeshStandardMaterial({color:'#f2c14e',metalness:.7,roughness:.25}),s,g);for(let i=0;i<34;i++){const a=i*2.4,q=.034*Math.sqrt(i/34),b=box(S(q*Math.cos(a)),S(.185+(i%5)*.008),S(q*Math.sin(a)),S(.010),S(.0012),S(.008),['#ff3d5a','#ffd23f','#3fd4ff','#3ccf91','#ffffff'][i%5],0,g);b.rotation.set(i,i*2,i*3)}break}
  case 'tabanca':box(0,S(.05),0,S(.04),S(.1),S(.05),'#ff7a1a',S(.01),g);box(0,S(.11),S(-.06),S(.045),S(.05),S(.17),'#3fd4ff',S(.015),g);tube([0,S(.11),S(-.14)],[0,S(.11),S(-.2)],S(.008),'#ff7a1a',g);bulb(0,S(.16),S(-.04),S(.035),S(.035),S(.05),glass('#9fdcff',.7),g);break
  case 'sopa':tube([0,0,0],[0,S(.75),0],S(.03),'#c8955a',g,S(.016));tube([0,S(-.04),0],[0,S(.01),0],S(.022),'#1d1d22',g);break
  case 'tava':tube([0,0,0],[0,S(.26),0],S(.016),'#1d1d22',g);{const p=bulb(0,S(.38),0,S(.14),S(.025),S(.14),'#2b2b30',g);p.rotation.x=Math.PI/2}break
  case 'yastik':box(0,S(.26),0,S(.34),S(.24),S(.1),'#f2efe6',S(.05),g);break
  case 'uskumru':{const q=new T.SphereGeometry(1,28,18),p=q.attributes.position,uv=q.attributes.uv;for(let i=0;i<p.count;i++){const t=(p.getY(i)+1)/2,k=Math.pow(Math.sin(Math.PI*Math.min(1,.06+t*.94)),.72)*(t>.72?1:1-.55*Math.pow(1-t/.72,2.2));p.setXYZ(i,p.getX(i)*.034*k*s,(t*.36+.06)*s,p.getZ(i)*.020*k*s);uv.setXY(i,1-t,.5+Math.sign(p.getX(i))*Math.min(.49,Math.abs(p.getX(i))*.5)*(k>.05?1:1))}q.computeVertexNormals();const m=lab('fish').clone();m.roughness=.28;m.metalness=.35;g.add(new T.Mesh(q,m));const fin=(pts,x,y)=>{const sh=new T.Shape();pts.forEach(([a,b],i)=>i?sh.lineTo(S(a),S(b)):sh.moveTo(S(a),S(b)));const e=mesh(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:'#2f5a6c',roughness:.4,side:T.DoubleSide}),S(x),S(y),0,g);return e};fin([[0,.02],[-.062,-.045],[-.012,-.018],[0,-.026],[.012,-.018],[.062,-.045]],0,.075);fin([[0,0],[.034,.012],[.004,.06]],.024,.25);fin([[0,0],[-.026,-.004],[0,.045]],-.028,.24);for(const z of [-.0145,.0145]){bulb(S(.008),S(.392),S(z),S(.0062),S(.0062),S(.002),'#f3efe0',g);bulb(S(.008),S(.392),S(z*1.1),S(.0034),S(.0034),S(.0018),'#0a0a0c',g)}break}
  case 'kilic':tube([0,0,0],[0,S(.12),0],S(.018),'#ffd23f',g);box(0,S(.13),0,S(.16),S(.02),S(.03),'#ffd23f',S(.01),g);box(0,S(.48),0,S(.05),S(.68),S(.012),'#5fd3ff',S(.01),g);break
  case 'semsiye':{tube([0,S(.06),0],[0,S(.80),0],S(.006),'#c3c8ce',g);const N=16,h=[],R=[[.006,.70],[.020,.66],[.034,.52],[.040,.36],[.034,.24],[.022,.20]];const lg=new T.LatheGeometry(R.map(([a,b])=>new T.Vector2(a*s,b*s)),64),p=lg.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getX(i),p.getZ(i)),k=1+.20*Math.abs(Math.sin(a*4+p.getY(i)/s*7));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}lg.computeVertexNormals();g.add(new T.Mesh(lg,new T.MeshStandardMaterial({color:'#b3202a',roughness:.62,side:T.DoubleSide})));lathe([[.0385,.352],[.0475,.356],[.0475,.372],[.0385,.376]],new T.MeshStandardMaterial({color:'#7d141c',roughness:.6}),s,g);tube([0,S(.80),0],[0,S(.835),0],S(.003),'#c3c8ce',g);const c=new T.CatmullRomCurve3([[0,.10,0],[0,.02,0],[.012,-.022,0],[.040,-.030,0],[.062,-.006,0],[.064,.018,0]].map(q=>new T.Vector3(...q.map(S))));mesh(new T.TubeGeometry(c,28,S(.0105),10),'#7a4526',0,0,0,g);break}
  case 'futboltop':case 'plajtop':case 'tenis':case 'frizbi':{const o=toyBall(kind);o.scale.setScalar(s);o.position.y=S(BALLR[kind]);g.add(o);break}
  case 'basketbol':bulb(0,S(.12),0,S(.12),S(.12),S(.12),'#e0661f',g);break
  case 'tufek':{const wd='#6a3b1e',st='#25282c';for(const q of [-1,1])tube([S(.0115*q),S(.112),S(-.02)],[S(.0115*q),S(.112),S(-.74)],S(.0105),st,g);box(0,S(.098),S(-.24),S(.036),S(.026),S(.3),wd,S(.008),g);box(0,S(.1),S(.03),S(.034),S(.05),S(.15),st,S(.006),g);box(0,S(.062),S(.13),S(.03),S(.036),S(.12),wd,S(.01),g).rotation.x=.5;box(0,S(.05),S(.31),S(.034),S(.085),S(.27),wd,S(.012),g).rotation.x=.16;box(0,S(.028),S(.445),S(.036),S(.1),S(.012),'#1b1b1b',S(.003),g).rotation.x=.16;tube([0,S(.124),S(-.735)],[0,S(.13),S(-.735)],S(.003),'#e8c15a',g);tube([0,S(.07),S(.03)],[0,S(.055),S(.045)],S(.003),st,g)}break
  case 'kopuk':box(0,S(.06),0,S(.035),S(.12),S(.05),'#ff7a1a',S(.01),g);box(0,S(.14),S(-.07),S(.05),S(.06),S(.2),'#f2f2f2',S(.015),g);tube([0,S(.14),S(-.17)],[0,S(.14),S(-.2)],S(.018),'#2b6fd6',g);box(0,S(.19),S(-.04),S(.03),S(.04),S(.08),'#ffd23f',S(.01),g);break
  case 'sapan':tube([0,0,0],[0,S(.12),0],S(.014),'#8a5a2b',g);tube([0,S(.12),0],[S(-.05),S(.22),0],S(.012),'#8a5a2b',g);tube([0,S(.12),0],[S(.05),S(.22),0],S(.012),'#8a5a2b',g);tube([S(-.05),S(.22),0],[S(.05),S(.22),0],S(.004),'#d1261c',g);break
  case 'kaykay':box(0,S(.02),0,S(.2),S(.015),S(.6),'#1d1d22',S(.01),g);for(const z of [-.2,.2])for(const x of [-.07,.07])bulb(S(x),S(-.005),S(z),S(.025),S(.025),S(.025),'#7fe7c4',g);break
  // sarma: ağızlık altta (y=0), kor üstte
  case 'joint':tube([0,0,0],[0,S(.03),0],S(.0062),'#eee2c3',g,S(.0066));tube([0,S(.03),0],[0,S(.115),0],S(.0066),'#f4efe2',g,S(.0098));tube([0,S(.03),0],[0,S(.036),0],S(.0072),'#3f8f2f',g);tube([0,S(.115),0],[0,S(.121),0],S(.0098),new T.MeshBasicMaterial({color:0xff6e28}),g,S(.0088));tube([0,S(.121),0],[0,S(.126),0],S(.0086),'#8f8d86',g,S(.006));break
  case 'vileda':{const pole=new T.MeshStandardMaterial({color:'#c9ced4',metalness:.75,roughness:.32}),pl=new T.MeshStandardMaterial({color:'#d1261c',roughness:.4});tube([0,S(.13),0],[0,S(1.26),0],S(.0115),pole,g);tube([0,S(1.18),0],[0,S(1.33),0],S(.0155),pl,g);bulb(0,S(1.335),0,S(.0155),S(.012),S(.0155),pl,g);tube([0,S(.09),0],[0,S(.16),0],S(.036),pl,g,S(.018));bulb(0,S(.09),0,S(.05),S(.022),S(.05),pl,g)
   const m1=new T.MeshStandardMaterial({color:'#f3f1ea',roughness:.95}),m2=new T.MeshStandardMaterial({color:'#5aa7d6',roughness:.95}),L=[[],[]];for(let i=0;i<64;i++){const a=i*2.399,q=.012+.03*Math.sqrt(i/64),R=.07+.062*((i*37%64)/64),c=new T.CatmullRomCurve3([new T.Vector3(Math.cos(a)*q,.092,Math.sin(a)*q),new T.Vector3(Math.cos(a)*(q+R*.55),.075,Math.sin(a)*(q+R*.55)),new T.Vector3(Math.cos(a+.1)*(q+R*.95),.026,Math.sin(a+.1)*(q+R*.95)),new T.Vector3(Math.cos(a+.2)*(q+R*1.12),.008,Math.sin(a+.2)*(q+R*1.12))].map(v=>v.multiplyScalar(s)));L[i%4===0?1:0].push(new T.TubeGeometry(c,7,S(.0058),5))}
   L.forEach((l,i)=>{const N=l.reduce((a,q)=>a+q.attributes.position.count,0),pos=new Float32Array(N*3),nor=new Float32Array(N*3),ix=[];let o=0;for(const q of l){pos.set(q.attributes.position.array,o*3);nor.set(q.attributes.normal.array,o*3);for(const v of q.index.array)ix.push(v+o);o+=q.attributes.position.count}const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(pos,3));G.setAttribute('normal',new T.BufferAttribute(nor,3));G.setIndex(ix);g.add(new T.Mesh(G,i?m2:m1))});break}
  case 'tokmak':tube([0,0,0],[0,S(.62),0],S(.018),'#8a5a2b',g);{const h=tube([S(-.13),S(.64),0],[S(.13),S(.64),0],S(.07),'#b98a52',g);for(const x of [-.1,.1])tube([S(x-.012),S(.64),0],[S(x+.012),S(.64),0],S(.072),'#2d3138',g)}break
  default:console.warn('Modeli olmayan eşya:',kind);box(0,S(.05),0,S(.08),S(.08),S(.08),'#c39a62',S(.01),g)
 }
 g.traverse(o=>{if(o.isMesh)o.castShadow=false})
 return g
}

// Keep the wire IDs stable when adding new inventory items.
export const itemIDs=Object.keys(kinds)
export const unpackItem=p=>{const kind=itemIDs[p[15]]||'fist';return {kind,type:kinds[kind].type,left:p[16],lit:!!p[17]}}

