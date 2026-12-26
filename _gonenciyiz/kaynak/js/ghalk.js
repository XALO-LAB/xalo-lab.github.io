
import * as T from './three.js'
// ═══════════════ v21 köy halkı: hepsi yetişkin kadın. Dükkânda, evde, yolda; yaklaşınca selam verir, E ile konuşur ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi,atan2,random:rnd}=Math
const wrap=a=>atan2(sin(a),cos(a))
const L=(top,bottom,shoes,hair,hc,skin,o={})=>({body:'Female',top,bottom,shoes,hair,hairColor:hc,skin,outer:'',...o})
// yer: ev no + yerel nokta (u,v,yön) ya da yol üstünde yürüyüş
const KIM=[
 {n:'Defne',is:'Bakkal',ev:1,spot:'tezgah',em:'Idle_FoldArms_Loop',look:L('gomlek','dar_kot','bilekli','dalgali','#3a1d12','light',{colors:{top:'#c2453d'},extras:{kupe:1,zincir:1},eye:'yesil'}),
  s:['Hoş geldin. Dolap soğuk, domates bugün geldi.','Veresiye defteri kapandı. Sen hariç.','Eskiden Kartal’da borsacıydım. Burada tek dalgalanan şey perde.','Mahzene inecek misin? Aç karnına inme.'],hediye:'water'},
 {n:'Melis',is:'Kahveci',ev:0,spot:'tezgah',look:L('crop','etek','bilekli','atkuyrugu','#c79a5a','bugday',{colors:{top:'#f4f1ea',bottom:'#7a2f3b'},extras:{kupe:1},eye:'mavi'}),
  s:['Çay taze, dedikodu daha taze.','Okey dördüncüsü arıyorlar. Kaybeden bulaşığa.','O taklayı 34. kattan atmışsın diyorlar. Doğruysa çay benden.','Geceleri mahzenden ses geliyor. Kemik sesi.'],hediye:'sandwich'},
 {n:'Lara',is:'Mimar',ev:0,spot:'masa',seat:1,look:L('atlet','kot_sort','spor','Long','#1c1210','tan',{colors:{top:'#1c1c20'},eyes:'gunes',extras:{saat:1}}),
  s:['Bu köyün planını ben çizdim. Yolu eğri çizen ben değilim.','Senin evin cam korkulukları iyi olmuş. Havuzla tek dil konuşuyor.','Taşı çift koyacaksın, dörde böleceksin. Şaka değil, meslek.','Otur, acelen ne?']},
 {n:'Asya',is:'Dansçı',ev:3,out:[1.6,2.6,0],em:'Dance_Loop',look:L('crop','tayt','kosu','dalgali','#7a2a1c','bronz',{colors:{top:'#e2762b',bottom:'#2a2130'},extras:{kupe:1,zincir:1},eye:'ela'}),
  s:['Ritmi duyuyor musun? Duymuyorsan yaklaş.','Akşam meydanda dans var. Ayakkabıya güveniyorsan gel.','Omuz gevşek, diz yumuşak. Gerisi kendiliğinden.','Bacakların futbolcu, kalçan odun.']},
 {n:'Naz',is:'Antrenör',yol:[104,150],hiz:3.6,look:L('atlet','tayt','kosu','atkuyrugu','#2a1a12','light',{colors:{top:'#d4ff1e',bottom:'#17171b'},eye:'gri'}),
  s:['Nabzım yüz kırk, seninki?','Orman koşusunda on altı halka var. Rekor bende, bilgin olsun.','Koşarken konuşabiliyorsan yavaşsın demektir.']},
 {n:'Ece',is:'Veteriner',yol:[150,196],hiz:1.35,look:L('gomlek','etek','bot','kut','#1a1412','porselen',{colors:{top:'#f4f4f2',bottom:'#3f6b45'},eyes:'yuvarlak',eye:'yesil'}),
  s:['İnekler iyi. Kurtlar aç. Gece ateşin yanında kal.','Tilki sana yaklaştıysa kıpırdama, seni ölçüyordur.','Alice’in dişlerine baktım. Benden sakladığın bir şey var.']},
 {n:'Selin',is:'Yazar',ev:5,spot:'sedir',seat:1,sit:.64,look:L('oversize','kot_sort','','Long','#5a2f1a','bugday',{colors:{top:'#e9dcc4'},eyes:'kemik',eye:'kahve'}),
  s:['Kapı açıktı, sen de girdin. İyi bir ilk cümle.','Romanda bir komşu var, hep yüksekten atlıyor. Esin kaynağı sorma.','Sessizliği dinliyorum. Sen gelene kadar vardı.','Zemheride sana soru soran olursa düz cevap verme. Karasını bul.']},
 {n:'Derin',is:'Aşçı',ev:9,spot:'mutfak',look:L('uzunkol','dar_kot','spor','Buns','#8a5a2c','olive',{colors:{top:'#7a2f3b'},extras:{kupe:1},eye:'ela'}),
  s:['Tencerenin kapağını açma, dibi tutar.','Un, su, tuz ve sabır. Sabır sende yok, belli.','Bunu al, yolda ye.'],hediye:'baklava'},
 {n:'Yaren',is:'Bahçıvan',ev:2,out:[-2.2,3.2,.5],em:'',look:L('atlet','kot_sort','bot','dalgali','#d8b878','light',{colors:{top:'#f2c33c'},hat:'kova',eye:'mavi'}),
  s:['Güller su istiyor, ben kahve.','Şu ağaç geçen yıl dizime geliyordu.','Toprağa bas, telefona değil.']}
]
export function makeHalk(ctx,{W,F,H,B,O,huts}){
 const {bank,notify,bag,chaos,store}=ctx,all=[],R=F.PATHS.find(p=>p.k==='road').p,cum=[0];for(let i=1;i<R.length;i++)cum.push(cum[i-1]+hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]))
 const road=s=>{let i=1;while(i<R.length-1&&cum[i]<s)i++;const [ax,az]=R[i-1],[bx,bz]=R[i],k=(s-cum[i-1])/(cum[i]-cum[i-1]);return [ax+(bx-ax)*k,az+(bz-az)*k,atan2(bx-ax,bz-az)]},sAt=x=>{for(let s=0;s<cum[cum.length-1];s+=.5)if(road(s)[0]>=x)return s;return 0}
 const el=document.createElement('div');el.id='halkSoz';el.hidden=true;document.body.append(el);let say=null,sayT=0,loading=false,lt=0
 for(const k of KIM){const p={...k,i:0,v:0,near:false,wave:0,talk:0,actor:null,fight:{hp:100},ph:rnd()*9}
  if(k.yol){p.s0=sAt(k.yol[0]);p.s1=sAt(k.yol[1]);p.q=p.s0+rnd()*(p.s1-p.s0);p.dir=1;const r=road(p.q);p.x=r[0]+1.1;p.z=r[1];p.yaw=r[2]}
  else{const h=huts[k.ev],t=k.out?[k.out[0],h.d/2+k.out[1],k.out[2]]:h.spots[k.spot];[p.x,p.z]=h.W3(t[0],t[1]);p.yaw0=h.a+t[2];p.yaw=p.yaw0;if(!k.seat)p.solid=F.addSolid(p.x,p.z,.24,1.7),p.solid.y=H.floorY(p.x,p.z)}
  p.y=H.floorY(p.x,p.z);all.push(p)}
 async function load(p){loading=true;const a=ctx.buildActor({v2:p.look});await a.ready;B.add(a.object);p.actor=a;a.object.position.set(p.x,p.y,p.z);loading=false}
 function speak(p){const t=p.s[p.i%p.s.length];p.i++;say=p;sayT=4.6;p.talk=2.2;el.innerHTML='<b>'+p.n+'</b><small>'+p.is+'</small><p>'+t+'</p>';el.hidden=false;bank.play('ui_open_001',{vol:.3,rate:1.3})
  if(p.hediye&&p.i>=(p.s.length)&&store){const k='halk_'+p.n;if(!store.d[k]){if(bag.add(p.hediye,false)>=0){store.d[k]=1;store.save();notify(p.n+' sana bir şey verdi.',2000)}}}}
 const v3=new T.Vector3()
 return {all,near:(x,z)=>all.some(p=>p.yol&&hypot(p.x-x,p.z-z)<2),
  candidates(x,z,P){if(x<90)return [];const o=[];for(const p of all){if(!p.actor)continue;const d=hypot(p.x-x,p.z-z);if(d<2.3&&abs(P.y-p.y)<1.4)o.push({key:'halk'+p.n,label:p.n+' ile konuş',d:d-1.7,act:()=>speak(p),ic:'hand',at:[p.x,p.y+1.35,p.z],ar:.6})}return o},
  update(dt,c){
   const far=c.x<62;lt-=dt;if(!far&&!loading&&lt<0){lt=.25;let b=null,bd=95;for(const p of all)if(!p.actor){const d=hypot(p.x-c.x,p.z-c.z);if(d<bd){bd=d;b=p}}if(b)load(b)}
   for(const p of all){
    const d=hypot(p.x-c.x,p.z-c.z),near=d<3.1&&abs(c.P.y-p.y)<2;if(p.actor){p.actor.object.visible=d<58;const cs=d<20&&!!(p.yol||p.out);if(cs!==p.cs){p.cs=cs;p.actor.object.traverse(o=>{if(o.isMesh)o.castShadow=cs})}if(p.actor.shade)p.actor.shade.visible=d<34}
    if(near&&!p.near)p.wave=1.5;p.near=near?true:d<5?p.near:false;p.wave=max(0,p.wave-dt);p.talk=max(0,p.talk-dt)
    let sp=0,want=p.yaw0
    if(p.yol){const stop=GONENCIYIZ_ORTAK.koylu(p,d<2.5&&abs(c.P.y-p.y)<2);sp=stop?0:p.hiz;p.v+=(sp-p.v)*min(1,dt*6);p.q+=p.v*dt*p.dir;if(p.q>p.s1){p.dir=-1}else if(p.q<p.s0)p.dir=1;const r=road(p.q),dy=W.dolmusYer;p.kc=(p.kc||0)+((dy&&hypot(dy[0]-p.x,dy[1]-p.z)<13?2.5:0)-(p.kc||0))*min(1,dt*3);const n=(1.05+p.kc)*p.dir;const tx=r[0]-cos(r[2])*n,tz=r[1]+sin(r[2])*n;p.x+=(tx-p.x)*min(1,dt*3);p.z+=(tz-p.z)*min(1,dt*3);want=p.dir>0?r[2]:r[2]+pi;if(stop)want=atan2(c.x-p.x,c.z-p.z);want+=pi;p.y+=(H.floorY(p.x,p.z)-p.y)*min(1,dt*12)}
    else{want=p.yaw0+pi;if(p.near&&!p.seat)want=atan2(c.x-p.x,c.z-p.z)+pi}
    p.yaw+=wrap(want-p.yaw)*min(1,dt*(p.yol?6:4))
    if(!p.actor||d>58)continue
    const o=p.actor.object;o.position.set(p.x,p.y,p.z);o.rotation.y=p.yaw;if(p.actor.shade)p.actor.shade.position.set(O.x+p.x,p.y+.014,O.z+p.z)
    const f=p.fight;f.seat=p.seat?1:0;f.sitH=p.sit||.47;f.sitZ=-.16;f.gesture=p.wave>0&&!p.yol||p.wave>0&&p.v<.3?1:0;f.emote=p.wave>0||p.talk>0?(p.talk>0&&!p.seat?'Idle_Talking_Loop':''):p.near&&p.em!=='Dance_Loop'?'':p.em||''
    if(d<45||(p.fr=(p.fr||0)+1)%3===0)p.actor.animate(d<45?dt:dt*3,performance.now()/1000+p.ph,p.v,0,false,0,0,p.wave>0?1:0,f)
   }
   if(say){sayT-=dt;v3.set(say.x+O.x,say.y+(say.seat?1.55:1.98),say.z+O.z);const d=hypot(say.x-c.x,say.z-c.z);v3.project(ctx.cam);if(sayT<0||d>6||c.page!=='play'){say=null;el.hidden=true}else{el.hidden=v3.z>1;const w=el.offsetWidth/2+8;el.style.transform=`translate(${max(w,min(innerWidth-w,(v3.x+1)*innerWidth/2))}px,${max(110,(1-v3.y)*innerHeight/2)}px) translate(-50%,-100%)`}}
  }}
}

