
import * as T from './three.js'
import {bodyOf,shell,loft,mergeG,geom,Cloth,ss,mix,g2,rnd} from './tailor.js'
import {kurk,boynuzG} from './kurk.js'
// ═══════════════ v15 gardırop: modern kıyafet, ayakkabı ve aksesuar kataloğu ═══════════════
const V=T.Vector3,{abs,min,max,sin,cos,PI:pi,hypot,atan2}=Math
// [kimlik, ad, varsayılan renk, ikinci renk]
export const TOPS=[['','Yok'],['tisort','Tişört','#f2f0ea','#1c1c20'],['baskili','Kartal 34 tişört','#17171a','#d4ff1e'],['simsek','Şimşek tişört','#e8e4da','#e5383b'],['cizgili','Çizgili tişört','#f1ece0','#1f3a5f'],['oversize','Oversize tişört','#5b6f63','#f2f0ea'],['polo','Polo','#1f3d36','#f2f0ea'],['uzunkol','Uzun kollu','#8f3b34','#f2f0ea'],['bogazli','Boğazlı kazak','#26262b','#44444c'],['kapsonlu','Kapüşonlu','#6f7278','#f2f0ea'],['kolej','Kolej sweatshirt','#24406b','#f3e9d2'],['gomlek','Gömlek','#dfe8f2','#ffffff'],['oduncu','Oduncu gömleği','#a3322b','#1a1a1d'],['forma','Basket forması','#d4451f','#fff4dd'],['futbol','Çubuklu forma','#7a1430','#173a7a'],['atlet','Atlet','#f4f4f2','#d8d8d4'],['crop','Crop top','#1b1b1f','#ff5c8a']]
export const OUTERS=[['','Yok'],['bomber','Bomber ceket','#2f3a2c','#c9762b'],['deri','Deri ceket','#151315','#8d9096'],['kot_ceket','Kot ceket','#4c6f94','#c98a3c'],['sisme','Şişme mont','#1d1d21','#d4ff1e'],['blazer','Blazer','#2b2f3a','#14161c'],['yelek','Şişme yelek','#7c4a2b','#2b2b30'],['post','Karakoncolos postu','#1d1713','#5a4a3d']]
// kazanılan kıyafet: Karakoncolos'u taşa bağlamadan dolapta görünmez
export const acik=x=>x[0]!=='post'||(()=>{try{return JSON.parse(localStorage.getItem('gonenciyiz.gonen'))?.zemheri>0}catch{return false}})()
export const BOTTOMS=[['','Mayo'],['kot','Düz kot','#3a5878','#c98a3c'],['dar_kot','Dar siyah kot','#1c1c20','#4a4a52'],['bol_kot','Bol kot','#7d9ab5','#d9a25c'],['yirtik','Yırtık kot','#557596','#d9a25c'],['kargo','Kargo pantolon','#5d5a43','#3c3a2b'],['esofman','Eşofman','#202226','#f2f0ea'],['jogger','Jogger','#7b7e84','#3a3b40'],['kumas','Kumaş pantolon','#2c2f37','#14161c'],['kot_sort','Kot şort','#6d8dab','#d9a25c'],['basket_sort','Basket şortu','#d4451f','#fff4dd'],['tayt','Tayt','#17171b','#d4ff1e'],['etek','Mini etek','#2a2a30','#8d9096']]
export const SHOES=[['','Yalın ayak'],['spor','Spor ayakkabı','#f3f2ee','#1c1c20'],['bilekli','Bilekli kanvas','#b3202a','#f6f3ea'],['kosu','Koşu ayakkabısı','#22252b','#d4ff1e'],['bot','Bot','#7a5230','#2a1c12'],['terlik','Terlik ve çorap','#1c1c20','#f3f2ee'],['corap','Çorap','#f3f2ee','#d1261c']]
export const HATS=[['','Yok'],['kep','Kep','#17171a','#d4ff1e'],['ters_kep','Ters kep','#a3322b','#f2f0ea'],['bere','Bere','#c98a2b','#8a5c14'],['kova','Kova şapka','#b9ab8f','#6d6350']]
export const EYES=[['','Yok'],['gunes','Güneş gözlüğü','#101013'],['yuvarlak','Yuvarlak gözlük','#b08a3e'],['kemik','Kemik gözlük','#1c1c20']]
export const EXTRAS=[['zincir','Zincir'],['saat','Saat'],['kulaklik','Kulaklık'],['canta','Sırt çantası'],['kupe','Küpe']]
const ALL={top:TOPS,outer:OUTERS,bottom:BOTTOMS,shoes:SHOES,hat:HATS,eyes:EYES}
export const itemOf=(slot,id)=>ALL[slot].find(x=>x[0]===id)||ALL[slot][0]
export const CLOTHES=ALL
// hazır kombinler
export const LOOKS=[
 ['sokak','Sokak',{top:'baskili',bottom:'bol_kot',shoes:'spor',hat:'ters_kep',extras:{zincir:1}}],
 ['rahat','Rahat',{top:'kapsonlu',bottom:'jogger',shoes:'kosu'}],
 ['kolej','Kolej',{top:'tisort',outer:'bomber',bottom:'kot',shoes:'bilekli'}],
 ['rock','Rock',{top:'tisort',outer:'deri',bottom:'dar_kot',shoes:'bot',eyes:'gunes',colors:{top:'#1c1c20'}}],
 ['ofis','Ofis',{top:'gomlek',outer:'blazer',bottom:'kumas',shoes:'bot',extras:{saat:1},colors:{shoes:'#1d1512'}}],
 ['basket','Basket',{top:'forma',bottom:'basket_sort',shoes:'kosu'}],
 ['kis','Kış',{top:'bogazli',outer:'sisme',bottom:'kargo',shoes:'bot',hat:'bere'}],
 ['yaz','Yaz',{top:'cizgili',bottom:'kot_sort',shoes:'spor',hat:'kova',eyes:'yuvarlak'}],
 ['evhali','Ev hali',{top:'oversize',bottom:'esofman',shoes:'terlik'}],
 ['mayo','Mayo',{}]
]
export const defaultLook=body=>body==='Female'?{body,top:'crop',bottom:'yirtik',shoes:'spor',hair:'dalgali',outer:''}:{body,top:'kapsonlu',bottom:'kot',shoes:'spor',hair:'dagin',outer:''}
// ── ölçü yardımcıları
const neckR=(q,r)=>hypot(q.x*1.02,(q.z+.030)*1.08)-r
const shade=(c,k)=>{const a=new T.Color(c);k<0?a.lerp(new T.Color('#000'),-k):a.lerp(new T.Color('#fff'),k);return '#'+a.getHexString()}
const cache=new Map(),memo=(k,fn)=>{if(!cache.has(k))cache.set(k,fn());return cache.get(k)}
const std=(o)=>new T.MeshStandardMaterial({roughness:.85,side:T.DoubleSide,...o})
// üstlerin alan fonksiyonu: etek boyu, kol boyu, yaka
const topField=({hem=.90,sleeve=.42,neck=.083,neckY=1.50,v=0,open=0,strap=0,tall=0,up=0})=>q=>{
 const ax=abs(q.x);let f=min(q.y-hem-(q.y<1.1?0:0),sleeve-ax)
 if(q.y<1.2&&ax>.62)return -1
 const back=(q.z<-.03?.028:0)+up*ss(.0,-.045,q.z);f=min(f,tall?1.578-q.y-(q.z>.03?.02:0):1.553+(ax>.095?.07:0)+up*ss(.0,-.045,q.z)-q.y,max(neckR(q,neck),neckY+back-q.y))
 if(v&&q.z>0)f=min(f,(ax-(q.y-v)*.36)*.94)
 if(open&&q.z>(q.y>1.42?.028:-.02))f=min(f,ax-open-(q.y>1.36?(q.y-1.36)*.42:0))
 if(strap){const w=strap;f=min(f,max(w-ax,1.33-q.y-(ax>.12?0:0)));f=min(f,max(ax-.062,(q.z>0?1.36:1.42)-q.y))}
 return f}
const TOPDEF={ // [alan, pay, dökümler, yumuşatma]
 tisort:{f:{sleeve:.40,hem:.885},o:.011,d:{torso:[.975,.003],sleeve:[.985,.008]},s:12},
 oversize:{f:{sleeve:.47,hem:.83,neck:.088},o:.015,d:{torso:[.992,.014],sleeve:[.995,.020]},s:20},
 polo:{f:{sleeve:.39,hem:.885,v:1.40},o:.011,d:{torso:[.985,.004],sleeve:[.985,.006]},s:12},
 uzunkol:{f:{sleeve:.668,hem:.885},o:.009,d:{torso:[.97,.002],sleeve:[.95,.002]},s:10,cuff:.004},
 bogazli:{f:{sleeve:.672,hem:.87,neck:.03,neckY:1.60,tall:1},o:.013,d:{torso:[.978,.005],sleeve:[.955,.005]},s:18,cuff:.006,rib:.010},
 kapsonlu:{f:{sleeve:.672,hem:.865,neck:.084},o:.018,d:{torso:[.988,.010],sleeve:[.972,.010]},s:24,cuff:.007,rib:.014},
 kolej:{f:{sleeve:.672,hem:.865,neck:.084},o:.016,d:{torso:[.985,.008],sleeve:[.968,.009]},s:22,cuff:.007,rib:.012},
 gomlek:{f:{sleeve:.672,hem:.86,v:1.43},o:.010,d:{torso:[.975,.004],sleeve:[.955,.004]},s:14,cuff:.009},
 oduncu:{f:{sleeve:.672,hem:.85,v:1.43},o:.014,d:{torso:[.985,.008],sleeve:[.968,.008]},s:18,cuff:.009},
 forma:{f:{sleeve:.9,hem:.85,strap:.165},o:.011,d:{torso:[.99,.010]},s:14},
 futbol:{f:{sleeve:.42,hem:.865,v:1.44},o:.011,d:{torso:[.982,.006],sleeve:[.99,.010]},s:14},
 atlet:{f:{sleeve:.9,hem:.90,strap:.135},o:.007,d:{torso:[.97,.001]},s:8},
 crop:{f:{sleeve:.36,hem:1.135},o:.008,d:{torso:[.99,.002],sleeve:[1,.004]},s:8}
}
const OUTDEF={
 bomber:{f:{sleeve:.672,hem:.90,open:.045,neck:.09,up:.020},o:.029,d:{torso:[.988,.012],sleeve:[.972,.012]},s:24,cuff:.016,rib:.022},
 deri:{f:{sleeve:.672,hem:.92,open:.055,neck:.092,up:.020},o:.027,d:{torso:[.978,.006],sleeve:[.962,.006]},s:20,cuff:.017},
 kot_ceket:{f:{sleeve:.672,hem:.905,open:.05,neck:.09,up:.020},o:.028,d:{torso:[.982,.007],sleeve:[.965,.008]},s:20,cuff:.017},
 sisme:{f:{sleeve:.672,hem:.86,open:.02,neck:.092,up:.020},o:.040,d:{torso:[.99,.014],sleeve:[.975,.014]},s:26,puff:1,cuff:.020,rib:.030},
 blazer:{f:{sleeve:.672,hem:.80,open:.05,neck:.09,up:.020},o:.028,d:{torso:[.978,.006],sleeve:[.962,.006]},s:24,cuff:.020},
 post:{f:{sleeve:.60,hem:.76,open:.035,neck:.095,up:.020},o:.034,d:{torso:[.992,.014],sleeve:[.985,.014]},s:24},
 yelek:{f:{sleeve:.245,hem:.88,open:.03,neck:.09,up:.020},o:.036,d:{torso:[.985,.012]},s:22,puff:1,rib:.028}
}
const BOTDEF={
 kot:{hem:.040,o:.008,d:[.962,.004],s:10},dar_kot:{hem:.070,o:.005,d:[.90,0],s:6},bol_kot:{hem:.018,o:.012,d:[.990,.014],s:18},yirtik:{hem:.050,o:.007,d:[.945,.002],s:8},
 kargo:{hem:.040,o:.012,d:[.978,.009],s:18},esofman:{hem:.040,o:.011,d:[.968,.008],s:20},jogger:{hem:.075,o:.011,d:[.955,.006],s:18,cuff:.006},kumas:{hem:.030,o:.009,d:[.968,.004],s:18},
 kot_sort:{hem:.52,o:.010,d:[.99,.010],s:14},basket_sort:{hem:.50,o:.014,d:[.998,.020],s:20},tayt:{hem:.11,o:.003,d:null,s:3}
}
// toplanma: manşet, etek lastiği, paça lastiği
const gatherTop=D=>(p,q,B)=>{const ax=abs(q.x);if(D.cuff&&ax>D.f.sleeve-.11){const w=ss(D.f.sleeve-.085,D.f.sleeve-.045,ax),r=.031+D.cuff,dy=p.y-B.L.armY,dz=p.z-B.L.armZ,R=hypot(dy,dz);if(R>r){const k=mix(1,r/R,w);p.y=B.L.armY+dy*k;p.z=B.L.armZ+dz*k}}
 if(D.rib){const w=1-ss(.945,.985,q.y);if(w>0&&q.y<1.1){const k=1-.075*w;p.x*=k;p.z=-.02+(p.z+.02)*k}}}
const gatherLeg=D=>D.cuff?(p,q,B)=>{const w=1-ss(.155,.20,q.y);if(w<=0)return;const s=p.x<0?-1:1,dx=p.x-s*B.L.legX,dz=p.z+.075,R=hypot(dx,dz),r=.045+D.cuff;if(R>r){const k=mix(1,r/R,w);p.x=s*B.L.legX+dx*k;p.z=-.075+dz*k}}:null
const legField=(hem,top=1.066)=>q=>abs(q.x)>.26&&q.y>1.1?-1:min(top-q.y,q.y-hem)
// ── çizimler
const hemStitch=(C,f,x0,x1,y,t='rgba(255,255,255,.35)')=>{C.line(f,[[x0,y],[x1,y]],t,.0014,{dash:[.004,.003]});C.line(f,[[x0,y-.004],[x1,y-.004]],'#5a5a5a',.003,{ctx:C.k})}
function drawTop(id,c1,c2,D){
 const C=new Cloth('top',c1),{hem,sleeve,neck}=D.f,dark=shade(c1,-.28),lite=shade(c1,.18)
 C.grain(26000,.05,id==='bogazli'?3:1)
 const cuff=(w,col)=>C.both(f=>C.mirror(s=>C.rect(f,s*(sleeve-w),1.2,s*(sleeve+.02),1.7,col)))
 const band=(h,col)=>C.both(f=>C.rect(f,-.34,hem-.02,.34,hem+h,col))
 const ribs=(h,w)=>C.both(f=>{for(let x=-.3;x<.3;x+=.007)C.line(f,[[x,hem-.01],[x,hem+h]],'#5c5c5c',.0025,{ctx:C.k});C.mirror(s=>{for(let y=1.3;y<1.6;y+=.007)C.line(f,[[s*(sleeve-w),y],[s*(sleeve+.01),y]],'#5c5c5c',.0025,{ctx:C.k})})})
 const collar=(col,w=.017)=>C.both(f=>{const pts=[];for(let a=-1.7;a<=1.7;a+=.1){const r=neck+w*.4;pts.push([sin(a)*r,(f?1.502:1.530)-(f?cos(a)*.016:cos(a)*.004)+(abs(a)>1.3?.012:0)])}C.line(f,pts,col,w)})
 const armSeam=()=>C.both(f=>C.mirror(s=>C.seam(f,[[s*.205,1.27],[s*.196,1.36],[s*.20,1.45],[s*.185,1.52]])))
 const placket=(y0,y1,btn,w=.017)=>{C.rect(true,-w,y0,w,y1,lite);C.line(true,[[w,y0],[w,y1]],'rgba(0,0,0,.35)',.002);C.line(true,[[w,y0],[w,y1]],'#4a4a4a',.004,{ctx:C.k});for(let y=y1-.035;y>y0+.03;y-=.078)C.draw(true,0,y,g=>{g.fillStyle=btn;g.beginPath();g.arc(0,0,.0052,0,7);g.fill();g.fillStyle='rgba(0,0,0,.45)';for(const [a,b] of [[-.0015,0],[.0015,0]]){g.beginPath();g.arc(a,b,.0008,0,7);g.fill()}})}
 if(id==='cizgili'){C.both(f=>{for(let y=.86;y<1.48;y+=.034)C.rect(f,-.76,y,.76,y+.014,c2)});C.both(f=>C.rect(f,-.2,1.42,.2,1.6,c1))}
 if(id==='futbol')C.both(f=>{for(let x=-.735;x<.76;x+=.098)C.rect(f,x,.8,x+.049,1.6,c2)})
 if(id==='oduncu'){const b=C.g;for(const [w,g_,a] of [[.062,.124,.55],[.010,.062,.35]])C.both(f=>{for(let x=-.76;x<.76;x+=g_){b.globalAlpha=a;C.rect(f,x,.8,x+w,1.6,c2)}for(let y=.8;y<1.6;y+=g_){b.globalAlpha=a;C.rect(f,-.76,y,.76,y+w,c2)}});b.globalAlpha=.5;C.both(f=>{for(let x=-.73;x<.76;x+=.124)C.line(f,[[x,.8],[x,1.6]],'#e9c46a',.003)});b.globalAlpha=1}
 if(['kapsonlu','kolej','bogazli'].includes(id)){if(id==='kolej'){band(.05,c2);cuff(.055,c2);C.both(f=>{C.rect(f,-.34,hem+.018,.34,hem+.03,c1);C.mirror(s=>C.rect(f,s*(sleeve-.02),1.2,s*(sleeve-.032),1.7,c1))})}else{band(.05,dark);cuff(.055,dark)}ribs(.05,.055)}
 if(!['forma','atlet'].includes(id))armSeam()
 if(['tisort','baskili','simsek','cizgili','oversize','uzunkol','kolej','crop','futbol'].includes(id))collar(id==='kolej'?c2:id==='simsek'||id==='futbol'?c2:dark)
 if(!['kapsonlu','kolej','bogazli'].includes(id))C.both(f=>{hemStitch(C,f,-.3,.3,hem+.017);if(sleeve<.5)C.mirror(s=>C.line(f,[[s*(sleeve-.017),1.3],[s*(sleeve-.017),1.6]],'rgba(255,255,255,.3)',.0014,{dash:[.004,.003]}))})
 // baskılar: tamamı bu oyun için çizildi
 if(id==='baskili'){ // kanat açmış kartal + 34
  C.draw(true,0,1.30,g=>{g.fillStyle=c2;g.beginPath();g.moveTo(0,-.052);g.lineTo(.018,-.012);g.lineTo(.05,.004);g.lineTo(.118,.052);g.lineTo(.092,.012);g.lineTo(.104,.008);g.lineTo(.076,-.018);g.lineTo(.084,-.026);g.lineTo(.048,-.042);g.lineTo(.02,-.05);g.lineTo(.03,-.085);g.lineTo(0,-.072);g.lineTo(-.03,-.085);g.lineTo(-.02,-.05);g.lineTo(-.048,-.042);g.lineTo(-.084,-.026);g.lineTo(-.076,-.018);g.lineTo(-.104,.008);g.lineTo(-.092,.012);g.lineTo(-.118,.052);g.lineTo(-.05,.004);g.lineTo(-.018,-.012);g.closePath();g.fill();g.beginPath();g.moveTo(-.014,-.004);g.lineTo(-.01,.022);g.lineTo(.006,.028);g.lineTo(.024,.014);g.lineTo(.012,.012);g.lineTo(.014,-.004);g.fill()})
  C.text(true,'KARTAL',0,1.185,.044,c2);C.text(false,'34',0,1.24,.20,c2);C.text(false,'KARTAL SAHİL',0,1.385,.028,c2)}
 if(id==='simsek')C.draw(true,0,1.27,g=>{g.fillStyle=c2;g.beginPath();[[.03,.10],[-.055,-.012],[-.008,-.008],[-.03,-.105],[.06,.018],[.012,.014]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()})
 if(id==='kolej'){C.text(true,'İSTMARİNA',0,1.29,.052,c2);C.text(true,'34. KAT',0,1.235,.026,c2)}
 if(id==='forma'){C.both(f=>{C.mirror(s=>C.rect(f,s*.135,.8,s*.2,1.32,c2));C.mirror(s=>C.line(f,[[s*.165,1.34],[s*.168,1.42],[s*.16,1.52]],c2,.016));C.line(f,Array.from({length:13},(_,i)=>{const a=(i-6)/6*1.5;return [sin(a)*.066,(f?1.44:1.50)-cos(a)*(f?.075:.075)]}),c2,.013)});C.text(true,'KARTAL',0,1.285,.045,c2);C.text(true,'34',0,1.18,.125,c2);C.text(false,'34',0,1.2,.20,c2);C.text(false,'SAHİL',0,1.35,.04,c2)}
 if(id==='futbol'){C.text(false,'34',0,1.22,.19,'#f6d36b');C.text(false,'KARTAL',0,1.37,.04,'#f6d36b');C.draw(true,.075,1.335,g=>{g.fillStyle='#f6d36b';g.beginPath();g.moveTo(-.017,.018);g.lineTo(.017,.018);g.lineTo(.017,-.006);g.lineTo(0,-.024);g.lineTo(-.017,-.006);g.fill()})}
 if(id==='gomlek'||id==='oduncu'){placket(.8,1.5,id==='gomlek'?'#f7f7f4':'#d8c7a0');for(const s of id==='oduncu'?[1,-1]:[1]){C.line(true,[[s*.045,1.335],[s*.125,1.335],[s*.125,1.245],[s*.085,1.225],[s*.045,1.245],[s*.045,1.335]],'rgba(0,0,0,.4)',.0022);C.line(true,[[s*.045,1.335],[s*.125,1.335],[s*.125,1.245],[s*.085,1.225],[s*.045,1.245],[s*.045,1.335]],'#4c4c4c',.004,{ctx:C.k})}C.both(f=>C.mirror(s=>{C.rect(f,s*.645,1.2,s*.72,1.7,lite);C.line(f,[[s*.645,1.3],[s*.645,1.6]],'#444',.004,{ctx:C.k});C.line(f,[[s*.645,1.3],[s*.645,1.6]],'rgba(0,0,0,.3)',.002)}))}
 if(id==='polo'){placket(1.36,1.5,c2,.014);C.both(f=>C.mirror(s=>C.rect(f,s*(sleeve-.018),1.2,s*(sleeve+.02),1.7,c2)))}
 if(id==='kapsonlu'){ // kanguru cep + ipler + göğüs yazısı
  const p=[[-.115,.935],[-.115,.985],[-.075,1.075],[.075,1.075],[.115,.985],[.115,.935]];C.poly(true,p,shade(c1,-.05));C.line(true,[...p,p[0]],'rgba(0,0,0,.4)',.0025);C.line(true,[...p,p[0]],'#3c3c3c',.006,{ctx:C.k});C.line(true,p.slice(1,3),'#2a2a2a',.012,{ctx:C.k,blur:.004});C.line(true,p.slice(3,5),'#2a2a2a',.012,{ctx:C.k,blur:.004});C.text(true,'34',.0,1.27,.085,c2);C.text(false,'KARTAL',0,1.33,.05,c2);C.text(false,'GÖNENCİYİZ',0,1.285,.026,c2)}
 if(id==='bogazli')C.both(f=>{for(let x=-.76;x<.76;x+=.011)C.line(f,[[x,.8],[x,1.61]],'#6a6a6a',.0035,{ctx:C.k,alpha:.7})})
 C.wrinkles();C.shade();return C.textures()
}
function drawOuter(id,c1,c2,D){
 const C=new Cloth('top',c1),{hem,sleeve,open}=D.f,dark=shade(c1,-.35),lite=shade(c1,.15);C.grain(20000,.045)
 const edge=(col,w)=>C.mirror(s=>C.line(true,[[s*(open+.004),.78],[s*(open+.004),1.36],[s*(open+.075),1.54]],col,w))
 if(id==='bomber'||id==='deri'||id==='kot_ceket'){C.both(f=>{C.rect(f,-.34,hem-.02,.34,hem+.045,id==='bomber'?dark:lite);C.mirror(s=>C.rect(f,s*(sleeve-.05),1.2,s*(sleeve+.02),1.7,id==='bomber'?dark:lite));if(id==='bomber')for(let x=-.3;x<.3;x+=.008)C.line(f,[[x,hem-.01],[x,hem+.045]],'#4c4c4c',.003,{ctx:C.k})})}
 if(id==='bomber'){edge('#c9ccd0',.006);C.both(f=>C.mirror(s=>C.seam(f,[[s*.205,1.27],[s*.19,1.40],[s*.12,1.53]])));C.mirror(s=>C.line(true,[[s*.095,1.0],[s*.15,1.08]],'#101010',.006));C.rect(true,.30,1.44,.36,1.475,c2);C.draw(false,0,1.27,g=>{g.fillStyle=c2;g.beginPath();g.arc(0,0,.085,0,7);g.fill();g.fillStyle=c1;g.beginPath();g.arc(0,0,.074,0,7);g.fill()});C.text(false,'34',0,1.27,.085,c2)}
 if(id==='deri'){edge('#b9bdc4',.008);C.both(f=>{C.mirror(s=>{C.seam(f,[[s*.205,1.27],[s*.195,1.38],[s*.19,1.53]]);C.seam(f,[[s*.12,.9],[s*.115,1.25],[s*.195,1.33]])});C.line(f,[[-.2,1.365],[.2,1.365]],'#444',.005,{ctx:C.k})});C.mirror(s=>{C.line(true,[[s*.075,1.02],[s*.15,1.07]],'#b9bdc4',.005);C.line(true,[[s*.09,1.30],[s*.15,1.315]],'#b9bdc4',.005)})}
 if(id==='kot_ceket'){denim(C,c1);C.both(f=>{C.line(f,[[-.22,1.34],[.22,1.34]],c2,.0018,{dash:[.004,.003]});C.line(f,[[-.22,1.345],[.22,1.345]],'#444',.006,{ctx:C.k});C.mirror(s=>{C.seam(f,[[s*.205,1.27],[s*.195,1.38],[s*.19,1.53]],c2);C.seam(f,[[s*.085,.95],[s*.12,1.34]],c2)})});C.mirror(s=>{const p=[[s*.065,1.335],[s*.145,1.335],[s*.145,1.31],[s*.105,1.293],[s*.065,1.31]];C.poly(true,p,lite);C.line(true,[...p,p[0]],c2,.0016,{dash:[.004,.003]});C.line(true,[...p,p[0]],'#3f3f3f',.005,{ctx:C.k})});for(let y=hem+.02;y<1.44;y+=.085)C.draw(true,open+.016,y,g=>{g.fillStyle='#c9964a';g.beginPath();g.arc(0,0,.007,0,7);g.fill()});C.line(true,[[open+.032,hem],[open+.032,1.36]],c2,.0016,{dash:[.004,.003]})}
 if(D.puff){edge(id==='sisme'?c2:'#8a8d92',.007);C.both(f=>{for(let y=hem+.055;y<1.5;y+=.075){C.line(f,[[-.24,y],[.24,y]],'#101010',.012,{ctx:C.k,blur:.005});C.line(f,[[-.24,y],[.24,y]],'rgba(0,0,0,.45)',.003)}if(id==='sisme')C.mirror(s=>{for(let x=.27;x<.7;x+=.075){C.line(f,[[s*x,1.3],[s*x,1.62]],'#101010',.012,{ctx:C.k,blur:.005});C.line(f,[[s*x,1.3],[s*x,1.62]],'rgba(0,0,0,.45)',.003)}})});C.rect(true,.085,1.305,.125,1.33,c2)}
 if(id==='blazer'){C.both(f=>C.mirror(s=>C.seam(f,[[s*.205,1.27],[s*.2,1.4],[s*.19,1.53]])));C.mirror(s=>{const p=[[s*open,1.06],[s*(open+.045),1.33],[s*(open+.075),1.40],[s*(open+.03),1.405],[s*(open+.06),1.54],[s*open,1.54]];C.poly(true,p,shade(c1,.07));C.line(true,p.slice(0,5),'rgba(0,0,0,.55)',.003);C.line(true,p.slice(0,5),'#333',.007,{ctx:C.k});C.line(true,[[s*.095,.99],[s*.165,.985]],'#0b0b0d',.007)});C.line(true,[[.095,1.30],[.145,1.31]],'#0b0b0d',.006);C.rect(true,.1,1.306,.14,1.33,'#f2f0ea');for(const y of [1.03,.95])C.draw(true,open+.014,y,g=>{g.fillStyle='#0d0d10';g.beginPath();g.arc(0,0,.008,0,7);g.fill()});C.line(false,[[0,.8],[0,.93]],'#2c2c2c',.006,{ctx:C.k})}
 C.wrinkles();C.shade();return C.textures()
}
function denim(C,c){const g=C.g;for(let i=0;i<42000;i++){const x=rnd()*C.W,y=rnd()*C.H,l=2+rnd()*9;g.fillStyle=rnd()<.5?'rgba(255,255,255,.07)':'rgba(8,18,40,.10)';g.fillRect(x,y,1,l)}for(let i=0;i<26000;i++){g.fillStyle='rgba(235,240,250,.05)';g.fillRect(rnd()*C.W,rnd()*C.H,3,1)}}
function drawBottom(id,c1,c2,D){
 const C=new Cloth('bottom',c1),jean=/kot|yirtik/.test(id),hem=D.hem,dark=shade(c1,-.3),lite=shade(c1,.2);C.grain(14000,.05)
 if(jean){denim(C,c1);if(id!=='dar_kot')C.both(f=>C.mirror(s=>{C.g.save();C.line(f,[[s*.105,.86],[s*.115,.45]],'rgba(255,255,255,.34)',.07,{blur:.028});C.line(f,[[s*.115,.40],[s*.115,.12]],'rgba(255,255,255,.14)',.05,{blur:.028});C.g.restore()}))}
 const waist=(h,col)=>C.both(f=>C.rect(f,-.28,1.066-h,.28,1.111,col))
 C.both(f=>C.mirror(s=>C.line(f,[[s*.012,.83],[s*.045,hem]],'#4a4a4a',.004,{ctx:C.k})))
 if(jean||id==='kargo'||id==='kumas'){waist(.038,jean?shade(c1,-.06):dark);const th=jean?c2:id==='kargo'?'rgba(230,225,190,.5)':'rgba(255,255,255,.12)',S=(f,p)=>{C.line(f,p,th,.0017,{dash:[.0045,.003]});C.line(f,p.map(q=>[q[0]+.004,q[1]]),'#484848',.005,{ctx:C.k})}
  C.both(f=>{C.line(f,[[-.28,1.028],[.28,1.028]],'#3c3c3c',.006,{ctx:C.k});C.line(f,[[-.28,1.028],[.28,1.028]],'rgba(0,0,0,.35)',.0025);for(const x of [-.12,-.045,.045,.12])C.rect(f,x-.006,1.023,x+.006,1.071,dark)})
  C.mirror(s=>S(true,[[s*.065,1.026],[s*.075,.955],[s*.115,.925],[s*.165,.915]]));S(true,[[.022,1.026],[.022,.91],[.004,.875]]);C.draw(true,0,1.047,g=>{g.fillStyle=jean?'#c9964a':'#18181b';g.beginPath();g.arc(0,0,.0085,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(-.002,.002,.003,0,7);g.fill()})
  if(id!=='kumas')C.mirror(s=>{const p=[[s*.04,.945],[s*.128,.945],[s*.124,.865],[s*.083,.845],[s*.044,.865],[s*.04,.945]];C.poly(false,p,shade(c1,.04));S(false,p);if(jean)C.line(false,[[s*.045,.905],[s*.083,.887],[s*.124,.905]],th,.0017,{dash:[.0045,.003]})})
  else{C.mirror(s=>{C.line(true,[[s*.108,.95],[s*.114,hem]],'#f0f0f0',.006,{ctx:C.k,blur:.0015});C.line(true,[[s*.108,.95],[s*.114,hem]],'rgba(255,255,255,.10)',.003);C.line(false,[[s*.05,.94],[s*.12,.935]],'#111',.005)})}
  C.both(f=>S(f,[[-.29,hem+.022],[.29,hem+.022]]))}
 if(id==='kargo')C.both(f=>C.mirror(s=>{const p=[[s*.135,.66],[s*.2,.66],[s*.2,.51],[s*.135,.51],[s*.135,.66]];C.poly(f,p,shade(c1,.05));C.line(f,p,'rgba(0,0,0,.45)',.003);C.line(f,p,'#383838',.009,{ctx:C.k});C.rect(f,s*.13,.625,s*.205,.668,shade(c1,-.12));C.line(f,[[s*.13,.625],[s*.205,.625]],'#303030',.008,{ctx:C.k})}))
 if(id==='yirtik')for(const [s,y,w] of [[1,.56,.05],[-1,.60,.042],[-1,.40,.03],[1,.73,.028]]){const x=s*.115;C.draw(true,x,y,g=>{g.fillStyle='#c39574';g.beginPath();g.ellipse(0,0,w,w*.42,0,0,7);g.fill();g.strokeStyle='#eef2f6';g.lineWidth=.0014;for(let i=0;i<16;i++){const yy=(i/15-.5)*w*.8,xx=w*Math.sqrt(max(0,1-(yy/(w*.42))**2));g.beginPath();g.moveTo(-xx,yy);g.quadraticCurveTo(0,yy-.004-rnd()*.004,xx,yy+(rnd()-.5)*.004);g.stroke()}g.strokeStyle='rgba(240,244,250,.8)';g.lineWidth=.004;g.setLineDash([.003,.002]);g.beginPath();g.ellipse(0,0,w,w*.42,0,0,7);g.stroke()})}
 if(['esofman','jogger','basket_sort','tayt'].includes(id)){waist(.042,id==='tayt'?dark:id==='basket_sort'?c2:dark);if(id!=='tayt'){C.both(f=>{for(let x=-.27;x<.27;x+=.009)C.line(f,[[x,1.026],[x,1.081]],'#484848',.0035,{ctx:C.k})});C.mirror(s=>{C.line(true,[[s*.006,1.036],[s*.016,.95],[s*.013,.905]],id==='basket_sort'?c1:c2,.005);C.line(true,[[s*.155,.99],[s*.17,.90]],'#111',.006,{ctx:C.k})})}
  if(id==='esofman')C.both(f=>C.mirror(s=>C.rect(f,s*.158,hem,s*.186,1.031,c2)))
  if(id==='tayt')C.both(f=>C.mirror(s=>C.line(f,[[s*.16,1.031],[s*.17,.75],[s*.15,.5],[s*.15,.12]],c2,.006)))
  if(id==='basket_sort')C.both(f=>{C.mirror(s=>C.rect(f,s*.15,.45,s*.26,1.031,c2));C.rect(f,-.3,hem-.01,.3,hem+.022,c2);if(f)C.text(true,'34',-.105,.585,.05,c2)})
  if(id==='jogger')C.both(f=>{C.rect(f,-.3,hem-.02,.3,hem+.05,dark);for(let x=-.27;x<.27;x+=.009)C.line(f,[[x,hem-.01],[x,hem+.05]],'#484848',.0035,{ctx:C.k})})}
 C.wrinkles();C.shade();return C.textures()
}
// ── parça üreticileri → [{geo,mat,cull}]
const surf_={deri:{roughness:.38,metalness:.05},post:{roughness:.95},sisme:{roughness:.42},yelek:{roughness:.45},bomber:{roughness:.5},forma:{roughness:.6},futbol:{roughness:.6},basket_sort:{roughness:.6},tayt:{roughness:.5}}
const clothMat=(tx,id)=>std({...tx,bumpScale:id==='deri'?3.2:id==='sisme'||id==='yelek'?6:2.6,...(surf_[id]||{})})
// ceket yüzeyinin yaka çevresindeki yüksekliği: yaka kumaşın üstünde yatar, içine düşmez
const surfOf=(G,cz=-.030)=>{const A=40,R0=.06,dr=.010,N=16,M=new Float32Array(A*N),K=8,ix=G.index.array,gp=G.attributes.position,a=new V(),b=new V(),c=new V();for(let t=0;t<ix.length;t+=3){a.fromBufferAttribute(gp,ix[t]);b.fromBufferAttribute(gp,ix[t+1]);c.fromBufferAttribute(gp,ix[t+2]);if(max(a.y,b.y,c.y)<1.28||min(abs(a.x),abs(b.x),abs(c.x))>.24)continue;for(let u=0;u<=K;u++)for(let v=0;v<=K-u;v++){const e=u/K,f=v/K,g=1-e-f,x=a.x*g+b.x*e+c.x*f,y=a.y*g+b.y*e+c.y*f,z=a.z*g+b.z*e+c.z*f,h=Math.floor((hypot(x,z-cz)-R0)/dr+.5);if(h<0||h>=N)continue;const k=h*A+Math.floor(((atan2(x,z-cz)/(2*pi)*A)%A+A+.5)%A);M[k]=max(M[k],y)}}
 const E=new Float32Array(A);for(let k=0;k<A;k++){let h=0;while(h<N-1&&!M[h*A+k])h++;E[k]=R0+h*dr}
 for(let k=0;k<A;k++)for(let h=N-2;h>=0;h--)if(!M[h*A+k])M[h*A+k]=M[(h+1)*A+k]
 const fn=(a,r)=>{const u=((a/(2*pi)*A)%A+A)%A,h=max(0,min(N-1.001,(r-R0)/dr)),i=Math.floor(u),f=u-i,j=Math.floor(h),g=h-j,q=(x,y)=>M[y*A+x%A];return mix(mix(q(i,j),q(i+1,j),f),mix(q(i,j+1),q(i+1,j+1),f),g)}
 fn.edge=a=>{const u=((a/(2*pi)*A)%A+A)%A,i=Math.floor(u);return mix(E[i],E[(i+1)%A],u-i)};return fn}
function collarRing(B,y,r0,pts,{a0=-pi,a1=pi,n=40,sk,surf,from=1}={}){ // pts(a)→[[dr,dy]...]
 const closed=a1-a0>6.2,cz=-.030,R=B.ring(q=>q.y>y-.02&&q.y<y+.025&&abs(q.x)<.13,0,cz),rows=[],C=closed?n:n+1,A=Array.from({length:C},(_,i)=>a0+(a1-a0)*i/n),m=pts(0).length
 const blur=(L,k,lo)=>{for(let s=0;s<k;s++){const c=L.slice();for(let i=0;i<C;i++){const p=closed?(i+C-1)%C:max(0,i-1),q=closed?(i+1)%C:min(C-1,i+1);L[i]=(c[p]+c[i]*2+c[q])/4;if(lo)L[i]=max(L[i],lo[i])}}return L}
 const rad=A.map(a=>min(R(a),.105)+r0),base=A.map(a=>B.denorm(0,y,0).y+(cos(a)>0?-.016*cos(a):.012*-cos(a))),lift=blur(A.map((a,i)=>surf?max(0,surf(a,rad[i])+.004-base[i]):0),6)
 for(let k=0;k<m;k++){const P=A.map(a=>pts(a)[k]),r=P.map((q,i)=>surf&&!k?max(rad[i]+q[0],min(.15,surf.edge(A[i])+(from>8?.026:.014))):rad[i]+q[0]);if(surf&&!k)blur(r,3);let Y=P.map((q,i)=>base[i]+lift[i]+q[1]);if(surf&&!k)Y=Y.map((v,i)=>min(v,surf(A[i],r[i])-(from>8?.016:.007)));if(surf&&k>=from){const lo=A.map((a,i)=>surf(a,r[i])+.005);Y=blur(Y.map((v,i)=>max(v,lo[i])),5,lo)}rows.push(A.map((a,i)=>new V(sin(a)*r[i],Y[i],cz+cos(a)*r[i]*.98)))}
 return loft(B,rows,sk||((p,t)=>[['spine_03',1-t*.35],['neck_01',.12+t*.35]]),{closeV:closed})
}
// yaka ceketle birlikte bükülsün: her yaka noktası ceketteki en yakın noktanın kemik ağırlığını alır
function skinFrom(G,S){const p=G.attributes.position,q=S.attributes.position,SI=S.attributes.skinIndex,SW=S.attributes.skinWeight,GI=G.attributes.skinIndex,GW=G.attributes.skinWeight,id=[];for(let j=0;j<q.count;j++)if(q.getY(j)>1.40&&abs(q.getX(j))<.2)id.push(j)
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=new Map();let m=9;const D=id.map(j=>{const d=(q.getX(j)-x)**2+(q.getY(j)-y)**2*.25+(q.getZ(j)-z)**2;m=min(m,d);return d}),s=max(.0006,m*.35)
  D.forEach((d,n)=>{if(d>m+s*5)return;const k=Math.exp(-(d-m)/s),j=id[n];for(let c=0;c<4;c++){const v=SW.getComponent(j,c)*k;if(v)w.set(SI.getComponent(j,c),(w.get(SI.getComponent(j,c))||0)+v)}})
  const L=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4),t=L.reduce((a,b)=>a+b[1],0);if(!t)continue;for(let c=0;c<4;c++){GI.setComponent(i,c,L[c]?L[c][0]:0);GW.setComponent(i,c,L[c]?L[c][1]/t:0)}}return G}
function makeTop(B,id,c1,c2,outer,inner,covered){
 const D=outer?OUTDEF[id]:TOPDEF[id==='baskili'||id==='simsek'||id==='cizgili'?'tisort':id],cv=covered&&!outer&&!/bogazli|kapsonlu/.test(id),f0=topField(D.f),f=cv?q=>min(f0(q),q.z<-.03&&abs(q.x)<.13?1.500+.075*ss(-.055,-.03,q.z)-q.y:9):f0,out=[]
 const key=(outer?'o':cv?'c':'t')+B.key+id+(inner?'/'+inner.id:'')
 const g=memo(key,()=>shell(B,{f,off:q=>{let o=D.o;if(D.puff){const u=((q.x*q.x>.06?abs(q.x)-.27:q.y-D.f.hem-.055)/.075);o+=.016*abs(sin(u*pi))**.6}if(/kapsonlu|kolej|bogazli|bomber|jogger/.test(id)){o-=.010*(1-ss(D.f.hem,D.f.hem+.06,q.y));o-=.008*ss(D.f.sleeve-.05,D.f.sleeve-.01,abs(q.x))}return o},smooth:D.s,drape:D.d,uv:Cloth.uv('top'),rim:outer?.010:.004,gather:gatherTop(D),drop:D.f.hem<.95?[.935,1.12,D.f.hem]:null,over:inner?.geo.userData.S}))
 const tx=memo('x'+(outer?'o':'t')+id+c1+c2,()=>(outer?drawOuter:drawTop)(id,c1,c2,D));out.push({geo:g,mat:clothMat(tx,id),f,skin:outer?.05:.03,id})
 const surf=outer?memo(key+'sf',()=>surfOf(g)):null
 const plain=(c,o)=>std({color:c,...(surf_[id]||{}),...o})
 if(id==='kapsonlu'){ // arkaya düşmüş kapüşon + ipler
  const hv=covered&&covered!==''?.020:0;out.push({geo:memo(key+'h'+hv,()=>{const rows=[],n=44,m=14,cz=-.035;for(let j=0;j<=m;j++){const row=[],b=j/m*2*pi;for(let i=0;i<=n;i++){const a=-pi+.0+(i/n)*2*pi,bk=(1-cos(a))/2,w=.017+.040*bk**1.2,h=.022+.050*bk**1.1,r=.090+.012*bk+w*.5+hv*bk,y=B.denorm(0,1.515,0).y-.022*(1-bk)*1.2-.014*bk+.012+hv*.8*bk;const dr=cos(b)*w*(1+.12*sin(a*7)*bk),dy=sin(b)*h-(bk*.02);row.push(new V(sin(a)*(r+dr)*(1+.10*bk),y+dy,cz+cos(a)*(r+dr)))}rows.push(row)}return loft(B,rows,p=>[['spine_03',.8],['neck_01',.2]],{closeV:false})}),mat:std({color:c1,roughness:.95})})
  out.push({geo:memo(key+'i',()=>mergeG([1,-1].map(s=>[tubeG(B,[[s*.030,1.488,.064],[s*.034,1.45,.103],[s*.036,1.38,.128],[s*.033,1.31,.137]],.0036,'spine_03'),0]))),mat:plain(c2)})}
 if(id==='bogazli')out.push({geo:memo(key+'k',()=>collarRing(B,1.555,.008,()=>[[0,-.03],[.007,-.01],[.009,.018],[.007,.036],[.001,.040],[-.003,.03]],{n:40,sk:(p,t)=>[['neck_01',.75],['spine_03',.25]]})),mat:std({color:c1,roughness:.95})})
  // devrik klapa: ceketin kendi yüzeyinden ikinci kat
 if(id==='deri'||id==='blazer')out.push({geo:memo(key+'l',()=>{const lo=id==='blazer'?1.12:1.255,hi=1.468,wm=id==='blazer'?.060:.066;return shell(B,{f:q=>{if(q.z<.0||q.y<lo-.02||q.y>hi+.03||abs(q.x)>.2)return -1;const ax=abs(q.x),ed=D.f.open+(q.y>1.36?(q.y-1.36)*.42:0),t=ss(lo,hi-.035,q.y),w=wm*t*(1-.42*ss(hi-.022,hi+.004,q.y));return min(ax-ed-.0005,w-(ax-ed),q.y-lo,hi+.012-q.y)},off:()=>D.o,smooth:4,drape:{},rim:.003,uv:Cloth.uv('top'),over:g.userData.S,gap:.0045})}),mat:std({color:id==='deri'?shade(c1,.05):shade(c1,.07),...(surf_[id]||{}),polygonOffset:true,polygonOffsetFactor:-1})})
 if(outer&&/kot_ceket|deri|blazer/.test(id)){const h=id==='blazer'?.026:.038,fall=id==='kot_ceket'?.044:.036
  if(!/kapsonlu/.test(inner?.id||''))out.push({geo:memo(key+'k',()=>skinFrom(collarRing(B,1.505,.020,a=>{const fr=max(0,cos(a))**2;return [[-.004,-.020],[-.002,h*.5],[.001,h],[.006,h+.004],[.012,h*.62],[.020+.006*fr,h-fall*(1+.25*fr)],[.014+.006*fr,h-fall*(1+.25*fr)-.001]]},{a0:.62,a1:2*pi-.62,n:56,surf,from:3}),g)),mat:plain(shade(c1,-.05))})
 }else if(id==='gomlek'||id==='oduncu'||id==='polo'){const w=outer?.052:.040,R0=outer?.017:.006,h=outer?.036:.030
  out.push({geo:memo(key+'k',()=>collarRing(B,1.505,R0,a=>{const fr=max(0,cos(a)),tip=1+.55*fr**3;const c=cv?ss(.75,.35,cos(a)):0,o=1-.72*c,d=w*tip*(1-.72*c);return [[0,-.012],[.001,h*.6],[.003,h],[.009*o,h+.003],[.018*o,h-(h*.45)*(1-.72*c)],[(.026+.006*fr)*o,h-d],[(.021+.006*fr)*o,h-d+.002]]},{a0:.16,a1:2*pi-.16,n:52})),mat:plain(id==='oduncu'?shade(c1,-.1):id==='polo'?c2:outer?shade(c1,-.05):c1)})}
 if((id==='bomber'||id==='sisme'||id==='yelek')&&!/kapsonlu/.test(inner?.id||''))out.push({geo:memo(key+'k',()=>skinFrom(collarRing(B,1.505,.020,()=>{const h=id==='bomber'?.034:.058,t=id==='bomber'?.006:.014;return [[0,-.02],[t,h*.3],[t,h*.7],[t*.4,h],[-t*.5,h*.9],[-t*.6,h*.3]]},{a0:.40,a1:2*pi-.40,n:48,surf,from:9}),g)),mat:plain(id==='bomber'?shade(c1,-.35):c1)})
 if(id==='post'){ // kıl kartları, boynuzlu kukuleta
  const kil=std({vertexColors:true,roughness:.92}),K=(geo,o)=>{const k=kurk(geo,{ton:[c1,c2],en:.0066,...o});return bindG(null,k)}
  out.push({geo:memo(key+'k'+c1+c2,()=>K(g,{n:6500,boy:q=>q.y>1.3?.10:.075,atla:q=>q.z>0&&abs(q.x)<.03})),mat:kil})
  const H_=memo(key+'h',()=>{const rows=[],n=40,m=16,c=B.denorm(0,1.655,-.012);for(let j=0;j<=m;j++){const t=j/m,row=[];for(let i=0;i<=n;i++){const a=-pi+i/n*2*pi,on=max(0,cos(a)),el=mix(pi/2,-1.15-.1*(1-on),t),yuz=on**1.5,rr=cos(el);let x=sin(a)*rr*.128,y=sin(el)*.158,z=cos(a)*rr*.146;if(t>.36){const k=ss(.36,.52,t)*ss(.45,.8,cos(a));const s=x<0?-1:1;x=mix(x,s*.094,k);z=mix(z,.062,k)}if(t>.75){const k=ss(.75,1,t);x*=1+.35*k;z*=1+.12*k}row.push(new V(c.x+x,c.y+y,c.z+z))}rows.push(row)}return loft(B,rows,p=>{const k=ss(1.50,1.60,p.y);return [['Head',k],['spine_03',1-k]]},{closeV:false})})
  out.push({geo:H_,mat:std({color:c1,roughness:.95})},{geo:memo(key+'hk'+c1+c2,()=>K(H_,{n:2600,yon:-1,boy:()=>.075})),mat:kil})
  out.push({geo:memo(key+'b',()=>mergeG([1,-1].map(s=>{const p=boynuzG(s,1.05);p.translate(0,B.denorm(0,1.775,0).y,-.005);return [bindG(B,p,'Head'),0]}))),mat:std({color:'#5b4f42',roughness:.65})})}
 return out
}
function makeBottom(B,id,c1,c2){
 if(id==='etek')return [{geo:memo('b'+B.key+id,()=>{const R=B.ring(q=>q.y>.95&&q.y<1.0&&abs(q.x)<.25,0,-.03,40),R2=B.ring(q=>q.y>.84&&q.y<.93&&abs(q.x)<.25,0,-.03,40),rows=[],n=72;for(let j=0;j<=14;j++){const t=j/14,row=[];for(let i=0;i<n;i++){const a=i/n*2*pi,r=max(mix(R(a),R2(a),min(1,t*2.2)),R(a))+.010+t*.105+.012*t*sin(a*18),y=B.denorm(0,1.03-t*.34,0).y;row.push(new V(sin(a)*r,y,-.03+cos(a)*r*.98))}rows.push(row)}return loft(B,rows,(p,t)=>{const w=ss(.15,1,t)*.72,l=ss(-.09,.09,p.x);return [['pelvis',1-w],['thigh_l',w*l],['thigh_r',w*(1-l)]]},{uvScale:[1,1]})}),mat:std({color:c1,roughness:.8}),f:q=>q.y>1.0||abs(q.x)>.25?-1:min(1.0-q.y,q.y-.72),skin:.03}]
 const D=BOTDEF[id],f=legField(D.hem),key='b'+B.key+id
 const g=memo(key,()=>shell(B,{f,off:q=>D.o-(id==='jogger'?.006*(1-ss(D.hem,D.hem+.07,q.y)):0)-ss(.99,1.06,q.y)*(D.o-.006)*.7,smooth:D.s,drape:D.d?{leg:D.d}:{},uv:Cloth.uv('bottom'),rim:.004,gather:gatherLeg(D),drop:D.hem<.13&&id!=='tayt'?[.118,.36,D.hem]:null}))
 const tx=memo('x'+key+c1+c2,()=>drawBottom(id,c1,c2,D));return [{geo:g,mat:clothMat(tx,id),f,skin:.03,bottom:true}]
}
// boru: norm noktalar → eğri
function tubeG(B,pts,r,bone,{seg=20,rad=7,raw=false}={}){const c=new T.CatmullRomCurve3(pts.map(p=>raw?new V(...p):B.denorm(...p))),g=new T.TubeGeometry(c,seg,r,rad,false);return bindG(B,g,bone)}
function bindG(B,g,bone){const n=g.attributes.position.count;if(!B){g.setIndex([...Array(n).keys()]);g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2));return g}const i=max(0,B.idx(bone));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(Array.from({length:n*4},(_,k)=>k%4?0:i),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(Array.from({length:n*4},(_,k)=>k%4?0:1),4));if(!g.index)g.setIndex([...Array(n).keys()]);if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2));return g}
const at=(g,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>g.applyMatrix4(new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new V(sx,sy,sz)))
// ── ayakkabı: ayak ölçüsünden kesit kesit taban + saya
function footOf(B){return memo('foot'+B.key,()=>{const P=[];for(let i=0;i<B.P.length;i++)if(B.Q[i].y<.075&&B.P[i].x>0)P.push(B.P[i]);const z0=min(...P.map(p=>p.z)),z1=max(...P.map(p=>p.z)),y0=min(...P.map(p=>p.y)),n=12,s=[];for(let k=0;k<=n;k++){const z=mix(z0,z1,k/n),q=P.filter(p=>abs(p.z-z)<(z1-z0)/n*.8);const xs=q.map(p=>p.x);s.push([min(...xs),max(...xs)])}return {z0,z1,y0,at:t=>{const u=max(0,min(1,t))*n,i=min(n-1,Math.floor(u)),f=u-i;return [mix(s[i][0],s[i+1][0],f),mix(s[i][1],s[i+1][1],f)]}}})}
function shoeSide(B,sd,o){
 const F=footOf(B),S=sd,sx=S==='l'?1:-1,z0=F.z0-.013,z1=F.z1+.017,len=z1-z0,N=26,M=22,sole=o.sole,parts=[]
 const box=t=>{const u=(t*len+z0-F.z0)/(F.z1-F.z0),[a,b]=F.at(max(.09,min(.86,u))),cx=(a+b)/2,hw=(b-a)/2+.007,end=t<.12?Math.sqrt(max(0,1-((.12-t)/.12)**2.2)):t>.80?Math.sqrt(max(0,1-((t-.80)/.20)**2.3)):1;return [cx,hw*max(.02,end)]}
 const wt=(p,t)=>{const k=ss(B.L?.0:0,1,(p.z-(F.z1-.105))/.05);return [['foot_'+S,1-k],['ball_'+S,k]]}
 const yb=F.y0-.004,lift=t=>.010*ss(.78,1,t)
 // taban
 {const rows=[];for(const [e,h] of [[-.004,0],[.003,.004],[.005,sole*.55],[.002,sole],[-.004,sole+.002]]){const row=[];const m=60;for(let i=0;i<m;i++){const a=i/m*2*pi,t=.5-.5*cos(a),side=a<pi?1:-1,[cx,hw]=box(t),heel=1+.35*ss(.5,0,t);row.push(new V(sx*(cx+side*(hw+e)),yb+lift(t)+h*heel,z0+t*len+(t<.5?-1:1)*e*(1-abs(sin(a)))))}rows.push(row)}
  const bot=rows[0].map(p=>new V(mix(p.x,sx*box(.5)[0],.98),p.y,p.z));parts.push([loft(B,[bot,...rows],p=>wt(p)),1])}
 // saya
 const top=t=>{const y=t<.30?.086:mix(.092,.040,ss(.30,.84,t));return y*(o.bulk||1)}
 {const rows=[];for(let j=0;j<=N;j++){const t=.003+j/N*.994,[cx,hw]=box(t),row=[],h=max(.012,top(t)*(t>.80?Math.sqrt(max(0,1-((t-.80)/.205)**2.6)):t<.05?.80+4*t:1)),base=yb+lift(t)+sole*.8*(1+.35*ss(.5,0,t));for(let i=0;i<=M;i++){const a=-pi*.06+i/M*pi*1.12,c=cos(a),s=max(-.1,sin(a)),pw=.78,nx=Math.sign(c)*abs(c)**pw,narrow=1-.30*ss(0,1,s)*ss(.05,.5,t)*(1-ss(.7,1,t));row.push(new V(sx*(cx+nx*(hw-.002)*narrow),base+s*h,z0+t*len))}rows.push(row)}
  parts.push([loft(B,rows,p=>wt(p),{closeV:false}),0])}
 // bilek yakası
 const cx=.5*(F.at(.22)[0]+F.at(.22)[1]),ank=B.L.foot,ch=o.collar,R=B.ring(q=>q.y>.095&&q.y<.13&&q.x>0&&q.x<.24,B.L.legX,-.075,24)
 {const rows=[],m=30;for(const [dy,dr] of [[-.045,.012],[-.012,.013],[ch*.5,.011],[ch,.009],[ch+.005,.004],[ch,-.002],[ch-.02,-.003]]){const row=[];for(let i=0;i<m;i++){const a=i/m*2*pi,r=min(.062,R(a))+dr,tongue=max(0,cos(a))**6*(o.tongue||.009)*(dy>0?1:0);row.push(new V(sx*(B.L.legX+sin(a)*r*.93),ank-.004+dy+tongue,-.078+cos(a)*(r*1.10)+tongue*.35))}rows.push(row)}
  parts.push([loft(B,rows,(p,t)=>{const k=ss(ank+.02,ank+.12,p.y);return [['foot_'+S,1-k],['calf_'+S,k]]}),o.collarMat??0])}
 // bağcık
 if(o.laces)for(let i=0;i<5;i++){const t=.40+i*.062,[c_,hw]=box(t),y=yb+sole+top(t)*.985+.001,w=hw*.42,z=z0+t*len;parts.push([tubeG(B,[[sx*(c_-w),y-.008,z],[sx*c_,y+.003,z+.004],[sx*(c_+w),y-.008,z]],.0028,'foot_'+S,{raw:true,seg:8,rad:5}),2])}
 if(o.stripe)for(const s of [1,-1]){const pts=[];for(let i=0;i<=8;i++){const t=.22+i*.05,[c_,hw]=box(t);pts.push([sx*(c_+s*(hw+.0005)*(1-.05*i/8)),yb+sole+.012+.034*(i/8)**1.4*(1-.1*i/8),z0+t*len])}parts.push([tubeG(B,pts,.0042,'foot_'+S,{raw:true,seg:16,rad:6}),2])}
 return parts
}
function makeShoes(B,id,c1,c2){
 const key='s'+B.key+id
 const sock=(h,col,stripe)=>({geo:memo('sock'+B.key+h,()=>shell(B,{f:q=>q.y>.4?-1:h-q.y,off:()=>.0035,smooth:16,uv:Cloth.uv('bottom')})),mat:std({color:col,roughness:.95}),f:q=>q.y>.4?-1:h-q.y,skin:.02})
 if(id==='corap'||id==='terlik'){const out=[sock(.24,id==='corap'?c1:c2)]
  for(const y of id==='corap'?[.205,.185]:[])out.push({geo:memo('band'+B.key+y,()=>mergeG(['l','r'].map(S=>{const sx=S==='l'?1:-1,R=B.ring(q=>abs(q.y-y)<.02&&q.x>0,B.L.legX,-.055,24),rows=[-.006,.006].map(d=>Array.from({length:28},(_,i)=>{const a=i/28*2*pi,r=R(a)+.0075;return new V(sx*(B.L.legX+sin(a)*r),B.denorm(0,y,0).y+d,-.055+cos(a)*r)}));return [loft(B,rows,()=>[['calf_'+S,1]]),0]}))),mat:std({color:c2})})
  if(id==='terlik')out.push({geo:memo(key,()=>mergeG(['l','r'].flatMap(S=>{const P=shoeSide(B,S,{sole:.030,collar:.01}).slice(0,1),F=footOf(B),sx=S==='l'?1:-1,rows=[];for(let j=0;j<=6;j++){const t=.46+j*.045,[a,b]=F.at(t),z=mix(F.z0,F.z1,t),row=[],cx=(a+b)/2,hw=(b-a)/2+.014;for(let i=0;i<=16;i++){const q=i/16*pi;row.push(new V(sx*(cx+cos(q)*hw),F.y0+.010+sin(q)**.62*(.094-.026*j/6),z))}rows.push(row)}return [...P,[loft(B,rows,p=>[['foot_'+S,.6],['ball_'+S,.4]],{closeV:false}),0]]}))),mat:[std({color:c1,roughness:.6}),std({color:shade(c1,.12),roughness:.8})],y:.02});return out}
 const O={spor:{sole:.024,collar:.022,laces:1,stripe:1},bilekli:{sole:.020,collar:.075,laces:1},kosu:{sole:.030,collar:.026,laces:1,stripe:1},bot:{sole:.026,collar:.105,laces:1,bulk:1.05,tongue:.007}}[id]
 const mats={spor:[std({color:c1,roughness:.55}),std({color:'#f4f3ee',roughness:.7}),std({color:c2,roughness:.6})],bilekli:[std({color:c1,roughness:.95}),std({color:c2,roughness:.7}),std({color:c2})],kosu:[std({color:c1,roughness:.8}),std({color:c2,roughness:.6}),std({color:c2,roughness:.6})],bot:[std({color:c1,roughness:.62}),std({color:c2,roughness:.8}),std({color:c2})]}[id]
 return [{geo:memo(key,()=>mergeG([...shoeSide(B,'l',O),...shoeSide(B,'r',O)])),mat:mats,f:q=>q.y>.5?-1:.112-q.y,skin:.012}]
}
// ── baş: ölçüler
export function headOf(B){return memo('head'+B.key,()=>{const y0=B.L.Head,P=[];for(let i=0;i<B.P.length;i++)if(B.Q[i].y>1.60)P.push(B.P[i]);const top=max(...P.map(p=>p.y)),cap=P.filter(p=>p.y>top-.13),zf=max(...cap.map(p=>p.z)),zb=min(...cap.map(p=>p.z)),hw=max(...P.filter(p=>p.y>top-.11&&p.y<top-.07).map(p=>abs(p.x)));return {top,zf,zb,hw,cz:(zf+zb)/2,hd:(zf-zb)/2,y0,eye:top-.107}})}
function makeHat(B,id,c1,c2){
 const H=headOf(B),k='hat'+B.key+id
 if(id==='kova')return [{model:'BucketHat',bone:'Head',pos:[0,H.top-.062,H.cz],w:H.hw*2*1.92,tint:c1}]
 const yb=H.top-.062,rx=H.hw+.012,rz=H.hd+.012
 const dome=(h,o=0,slouch=0)=>{const rows=[];for(let j=0;j<=12;j++){const t=j/12*pi/2,row=[];for(let i=0;i<40;i++){const a=i/40*2*pi;row.push(new V(sin(a)*(rx+o)*cos(t)**.72,yb+h*sin(t)**(.95),H.cz+cos(a)*(rz+o)*cos(t)**.72-slouch*sin(t)))}rows.push(row)}return loft(B,rows,()=>[['Head',1]])}
 if(id==='bere')return [{geo:memo(k,()=>mergeG([[(()=>{yb;return dome(.098,.006,.022)})(),0],[(()=>{const rows=[];for(const [dy,dr] of [[-.012,.002],[-.010,.011],[.010,.013],[.026,.011],[.028,.003]]){const row=[];for(let i=0;i<96;i++){const a=i/96*2*pi,r=dr+(i%2?.0014:0);row.push(new V(sin(a)*(rx+r),yb+dy-.004*cos(a),H.cz+cos(a)*(rz+r)))}rows.push(row)}return loft(B,rows,()=>[['Head',1]])})(),1]])),mat:[std({color:c1,roughness:1}),std({color:shade(c1,-.18),roughness:1})],hat:1}]
 const back=id==='ters_kep'?-1:1
 return [{geo:memo(k,()=>{const brim=[];for(const [yy,o] of [[0,0],[-.0035,.0005]])for(let j=0;j<=7;j++){}
  const rows=[],n=22;for(const s of [0,1]){for(let jj=0;jj<=7;jj++){const j=s?7-jj:jj,u=j/7,row=[];for(let i=0;i<=n;i++){const a=(i/n-.5)*2.15,ex=.078*u*cos(a*.62)**.8,x=sin(a)*(rx+ex*.55),z=cos(a)*(rz+ex);row.push(new V(x*back,yb+.004-.010*u-(x*x)*2.1*u-(s?.0035:0),H.cz+z*back))}rows.push(row)}}
  const g=loft(B,rows,()=>[['Head',1]],{closeV:false}),btn=bindG(B,at(new T.SphereGeometry(.007,10,8),0,yb+.082,H.cz),'Head')
  return mergeG([[dome(.082,.002),0],[g,1],[btn,1]])}),mat:[std({color:c1,roughness:.9}),std({color:id==='kep'?c1:shade(c1,-.1),roughness:.85})],hat:1},
  {geo:memo(k+'L',()=>{const g=new T.PlaneGeometry(.062,.040,8,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),a=x/rx;p.setXYZ(i,sin(a)*(rx+.0045)*back,yb+.034+p.getY(i),H.cz+cos(a)*(rz+.0035-(p.getY(i)+.02)*.22)*back)}g.computeVertexNormals();return bindG(B,g,'Head')}),mat:memo('lbl'+c1+c2,()=>{const c=document.createElement('canvas');c.width=192;c.height=124;const g=c.getContext('2d');g.fillStyle=c2;g.font='900 104px Outfit, Arial Black';g.textAlign='center';g.textBaseline='middle';g.fillText('34',96,66);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return std({map:t,transparent:true,alphaTest:.3})})}]
}
function makeEyes(B,id,c){
 const H=headOf(B),fz=memo('fz'+B.key,()=>{let z=0;for(let i=0;i<B.P.length;i++){const p=B.P[i];if(abs(p.x)<.05&&abs(p.x)>.018&&abs(p.y-H.eye)<.012)z=max(z,p.z)}return z})+.014,y=H.eye+.002
 const rnd_=id==='yuvarlak',w=id==='gunes'?.029:.0245,h=rnd_?.0245:id==='gunes'?.020:.018,shape=(s)=>Array.from({length:28},(_,i)=>{const a=i/28*2*pi,p=rnd_?1:.55,cx=Math.sign(cos(a))*abs(cos(a))**p*w,sy=Math.sign(sin(a))*abs(sin(a))**p*h;return [s*.033+cx,y+sy,fz-(s*.033+cx)**2*4.2]})
 const fr=mergeG([...[1,-1].map(s=>{const c_=new T.CatmullRomCurve3(shape(s).map(p=>new V(...p)),true);return [bindG(B,new T.TubeGeometry(c_,40,rnd_?.0013:.0024,6,true),'Head'),0]}),[tubeG(B,[[-.033+w,y+.004,fz-.003],[0,y+.009,fz+.002],[.033-w,y+.004,fz-.003]],rnd_?.0013:.0022,'Head',{raw:true}),0],...[1,-1].map(s=>[tubeG(B,[[s*(.033+w),y+.006,fz-.018],[s*(H.hw+.004),y+.006,H.cz+.045],[s*(H.hw+.004),y+.002,H.cz-.008],[s*(H.hw+.001),y-.016,H.cz-.022]],rnd_?.0012:.0022,'Head',{raw:true}),0])])
 const lens=mergeG([1,-1].map(s=>{const p=shape(s),pos=[s*.033,y,fz-.0045+.002],ix=[];p.forEach(q=>pos.push(...q));for(let i=0;i<28;i++)ix.push(0,1+i,1+(i+1)%28);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return [bindG(B,g,'Head'),0]}))
 return [{geo:fr,mat:std({color:c,roughness:.3,metalness:rnd_?.9:.1})},{geo:lens,mat:std(id==='gunes'?{color:'#0a0a0d',roughness:.05,metalness:.4}:{color:'#dfe9ee',roughness:.04,transparent:true,opacity:.16,depthWrite:false})}]
}
function makeExtra(B,id,look){
 const H=headOf(B),over=look.outer?.034:look.top?(TOPDEF[look.top]?.o||.011)+.004:.002
 if(id==='zincir'){const pts=[];const R=B.ring(q=>q.y>1.47&&q.y<1.52&&abs(q.x)<.13,0,-.03);for(let i=0;i<=40;i++){const a=i/40*2*pi,f=max(0,cos(a)),r=min(R(a),.1)+.008;pts.push([sin(a)*r*(1-.15*f),B.denorm(0,1.515,0).y-.095*f**1.6,-.03+cos(a)*(r+.055*f**1.3)+over*f])}
  const g=[],c=new T.CatmullRomCurve3(pts.map(p=>new V(...p)));for(let i=0;i<64;i++){const p=c.getPointAt(i/64),t=c.getTangentAt(i/64),l=new T.TorusGeometry(.0052,.0017,5,9);l.scale(1.35,1,1);l.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(1,0,0),t).multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),i%2*pi/2)));l.translate(p.x,p.y,p.z);g.push([bindG(B,l,'spine_03'),0])}
  return [{geo:mergeG(g),mat:std({color:'#e0b54a',metalness:1,roughness:.22})}]}
 if(id==='saat'){const x=B.L.hand-.018,g=[],Rw=.031;const band=new T.CylinderGeometry(Rw,Rw,.019,28,1,true);at(band,x,B.L.armY-.002,B.L.armZ+.003,0,0,pi/2,1,1,1);g.push([bindG(B,band,'lowerarm_l'),0]);const face=new T.CylinderGeometry(.0185,.0195,.009,28);at(face,x,B.L.armY+Rw+.001,B.L.armZ+.003);g.push([bindG(B,face,'lowerarm_l'),1]);const gl=new T.CylinderGeometry(.0155,.0155,.0012,28);at(gl,x,B.L.armY+Rw+.0065,B.L.armZ+.003);g.push([bindG(B,gl,'lowerarm_l'),2]);return [{geo:mergeG(g),mat:[std({color:'#1a1a1d',roughness:.6}),std({color:'#c9ccd2',metalness:1,roughness:.2}),std({color:'#0c1a16',emissive:'#1f7a5a',emissiveIntensity:.25,roughness:.1})]}]}
 if(id==='kupe'){const g=[1,-1].map(s=>{const l=new T.TorusGeometry(.0065,.0013,6,16);at(l,s*(H.hw+.010),H.top-.150,H.cz-.012,0,pi/2,0);return [bindG(B,l,'Head'),0]});return [{geo:mergeG(g),mat:std({color:'#d9dde2',metalness:1,roughness:.15})}]}
 if(id==='kulaklik'){const y=H.top-.112,x=H.hw+.018,g=[];const arc=[];for(let i=0;i<=16;i++){const a=i/16*pi;arc.push([cos(a)*(x+.002),y+.02+sin(a)*(H.top-y+.010),H.cz-.004])}g.push([tubeG(B,arc,.0065,'Head',{raw:true,seg:36,rad:8}),0]);for(const s of [1,-1]){const cup=new T.CylinderGeometry(.034,.037,.026,28);at(cup,s*(x+.006),y,H.cz-.004,0,0,pi/2);const pad=new T.TorusGeometry(.026,.011,10,24);at(pad,s*(x-.008),y,H.cz-.004,0,pi/2,0);const ring=new T.TorusGeometry(.022,.002,6,28);at(ring,s*(x+.0195),y,H.cz-.004,0,pi/2,0);g.push([bindG(B,cup,'Head'),0],[bindG(B,pad,'Head'),1],[bindG(B,ring,'Head'),2])}
  return [{geo:mergeG(g),mat:[std({color:'#1b1b1f',roughness:.4}),std({color:'#2c2c31',roughness:.95}),std({color:'#d4ff1e',emissive:'#d4ff1e',emissiveIntensity:.5})]}]}
 if(id==='canta'){const zb=-.128-over,y=B.denorm(0,1.27,0).y,g=[],rb=(w,h,d,r)=>{const s=new T.Shape(),x=-w/2,y_=-h/2;s.moveTo(x+r,y_);s.lineTo(x+w-r,y_);s.quadraticCurveTo(x+w,y_,x+w,y_+r);s.lineTo(x+w,y_+h-r*2.2);s.quadraticCurveTo(x+w,y_+h,x+w-r*2.2,y_+h);s.lineTo(x+r*2.2,y_+h);s.quadraticCurveTo(x,y_+h,x,y_+h-r*2.2);s.lineTo(x,y_+r);s.quadraticCurveTo(x,y_,x+r,y_);return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:8})}
  g.push([bindG(B,at(rb(.25,.40,.10,.04),0,y-.01,zb-.112),'spine_03'),0],[bindG(B,at(rb(.19,.17,.03,.025),0,y-.10,zb-.150),'spine_03'),1]);g.push([tubeG(B,[[-.09,y+.10,zb-.126],[0,y+.125,zb-.128],[.09,y+.10,zb-.126]],.003,'spine_03',{raw:true}),2])
  for(const s of [1,-1]){const o=over+.006,rows=[];const path=[[s*.085,1.44,-.118-o],[s*.093,1.505,-.09-o*.4],[s*.098,1.525+o*.6,-.035],[s*.102,1.49+o*.5,.055+o*.3],[s*.108,1.40,.112+o],[s*.125,1.28,.112+o],[s*.165,1.16,.045+o],[s*.155,1.10,-.06-o],[s*.115,1.10,-.112-o]].map(p=>B.denorm(...p)),c=new T.CatmullRomCurve3(path);for(let i=0;i<=40;i++){const p=c.getPointAt(i/40),r=[];for(const [dx,dn] of [[-.017,0],[-.015,.006],[.015,.006],[.017,0],[.015,-.003],[-.015,-.003]]){const t=c.getTangentAt(i/40),side=new V(1,0,0).addScaledVector(t,-t.x).normalize(),nn=new V().crossVectors(t,side).normalize();if(nn.dot(new V(p.x*.3,p.y-1.35,p.z+.02))<0)nn.negate();r.push(p.clone().addScaledVector(side,dx).addScaledVector(nn,dn))}rows.push(r)}g.push([loft(B,rows,p=>{const cl=ss(1.42,1.52,p.y)*.35;return [['spine_03',1-cl],['clavicle_'+(s>0?'l':'r'),cl]]}),1])}
  return [{geo:mergeG(g),mat:[std({color:'#3b4a3f',roughness:.8}),std({color:'#26302a',roughness:.85}),std({color:'#c9ccd0',metalness:.9,roughness:.3})]}]}
 return []
}
// ── giydir: seçili parçaların ağlarını ve gövdenin gizlenecek üçgenlerini döndürür
export function dress(B,look){
 const parts=[],C=look.colors||{},get=(slot)=>{const id=look[slot]||'';if(!id)return null;const it=itemOf(slot,id);return it[0]?[id,C[slot]||it[2],C[slot+'2']||it[3]]:null}
 const top=get('top'),outer=get('outer'),bot=get('bottom'),shoe=get('shoes'),hat=get('hat'),eyes=get('eyes')
 const tp=top?makeTop(B,...top,false,null,outer?.[0]):[],ou=outer?makeTop(B,...outer,true,tp[0]?{id:tp[0].id,geo:tp[0].geo}:null):[],bo=bot?makeBottom(B,bot[0],bot[1],bot[2]):[],sh=shoe?makeShoes(B,...shoe):[]
 // alttaki katman, üstündekinin derininde kesilir: kumaşlar birbirinin içinden geçmez
 const under=(list,cov,d)=>{const F=cov.filter(p=>p.f);if(F.length)for(const p of list)if(p.f)p.geo=memo2(p.geo,B,F,d)}
 under(tp.slice(0,1),ou.slice(0,1),.028);under(bo,[...tp.slice(0,1),...ou.slice(0,1)],.018);if(shoe&&!['corap'].includes(shoe[0]))under(sh.filter(p=>p.skin===.02),bo.filter(p=>p.bottom&&BOTDEF[bot[0]].hem<.2),.03)
 parts.push(...tp,...ou,...bo,...sh);if(hat)parts.push(...makeHat(B,...hat));if(eyes)parts.push(...makeEyes(B,eyes[0],eyes[1]))
 for(const [k] of EXTRAS)if(look.extras?.[k])parts.push(...memoX(B,k,look))
 const cov=parts.filter(p=>p.f)
 return {parts,cover:q=>cov.some(p=>p.f(q)>p.skin),coverKey:cov.map(p=>p.geo.uuid).join()}
}
const memoX=(B,k,look)=>memo('x_'+k+B.key+(look.top||'')+(look.outer||''),()=>makeExtra(B,k,look))
const under_=new WeakMap()
function memo2(geo,B,F,d){let m=under_.get(geo);if(!m)under_.set(geo,m=new Map());const k=F.map(p=>p.geo.uuid).join()+d;if(m.has(k))return m.get(k)
 const p=geo.attributes.position,hide=new Uint8Array(p.count),v=new V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=B.norm(v);hide[i]=F.some(x=>x.f(q)>d)?1:0}
 const ix=geo.index.array,o=[];for(let t=0;t<ix.length;t+=3)if(!(hide[ix[t]]&&hide[ix[t+1]]&&hide[ix[t+2]]))o.push(ix[t],ix[t+1],ix[t+2]);const g=geo.clone();g.setIndex(o);m.set(k,g);return g}

