import * as T from './three.js'
import {loadModel,yaziGelince} from './assets.js'
// ═══════════════ v49 bowling pisti ═══════════════
// Terasın sağ kanadında, oyuncu +x yönüne atar. Lobutlar ve top chaos.js'in cisimleri; burası pisti, süpürgeyi, diziciyi,
// tabelayı, falsoyu ve topu izleyen kamerayı yürütür.
// Atışı yapan sayar ve sonucu yollar: net.yakin('bw',[devrilen, a, b, toplam, kalanlar]); a ve b bu elin iki kutusu (-1 boş),
// kalanlar ayakta kalan lobutların bitleri. Herkes aynı süpürgeyi oynatır. kalanlar -1: yalnız yeniden diz.
const {sin,cos,abs,min,max,hypot,exp,PI:pi}=Math,yum=k=>k*k*(3-2*k)
export const PIST={x:9,z:-2.15,faul:4.98,kasa:8.78,perde:10.29,ust:.012,yari:.53,duvar:.71,donus:[5.6,-1.05]}
export const HIZ=8.2
// oyuncunun giremediği yerler: lobut evi, top arabası
export const PIST_KATI=[[8.78,10.42,-2.96,-1.34],[5.08,6.12,-1.25,-.85]]
export function makeBowling({chaos,net,bank,P,yaw,ad,titre,puan,basili,elde,nisan,notify}){
 const kok=new T.Group();kok.name='bowling';kok.position.set(PIST.x,0,PIST.z);kok.rotation.y=pi/2;chaos.kok.add(kok)
 const S={at:null,mesgul:0,dizi:null,falso:0,bos:0,env:false,top:new Map(),kam:0,kamT:0}
 const bekleyen=[...'0123456789'].map(()=>0)
 // ── modeller
 const harfM=new T.MeshStandardMaterial({color:'#fff3dc',emissive:'#ffcf7a',emissiveIntensity:.55,roughness:.5})
 Promise.all([loadModel('mini/bowling_pist'),loadModel('mini/bowling_parca'),loadModel('mini/bowling_yazi')]).then(([a,b,y])=>{if(!a||!b)return
  const M={pist:[.28,.7],kasa:[.45,.8],donus:[.4,.8]},al=(g,n)=>g.scene.getObjectByName(n)
  for(const [g,n] of [[a,'pist'],[b,'kasa'],[b,'donus']]){const o=al(g,n);if(!o)continue;o.material=o.material.clone();o.material.roughness=M[n][0];o.material.envMapIntensity=M[n][1];o.material.metalness=0;if(o.material.map)o.material.map.anisotropy=8;o.receiveShadow=true;o.castShadow=n!=='pist';if(n==='donus'){const G=new T.Group();G.add(o);G.position.set(-(PIST.donus[1]-PIST.z),0,PIST.donus[0]-PIST.x);kok.add(G)}else kok.add(o)}
  // harfler ayrı durur, strike olunca parlar
  if(y){y.scene.traverse(o=>{if(o.isMesh)o.material=harfM});kok.add(y.scene)}
  const l=al(b,'lobut'),t=al(b,'top');l.material=l.material.clone();Object.assign(l.material,{roughness:.2,metalness:0,emissiveMap:l.material.map,emissiveIntensity:.22});l.material.emissive.set('#ffffff');t.material=t.material.clone();Object.assign(t.material,{roughness:.12,metalness:0})
  t.geometry.computeBoundingBox();const ty=(t.geometry.boundingBox.min.y+t.geometry.boundingBox.max.y)/2
  chaos.bowlingModel={lobut:()=>{const g=new T.Group(),m=l.clone();m.position.set(0,-.19,0);m.castShadow=true;g.add(m);return g},top:()=>{const g=new T.Group(),m=t.clone();m.position.set(0,-ty,0);m.castShadow=true;g.add(m);return g}}
  if(!S.mesgul&&!S.dizi&&!chaos.env)chaos.diz(1023)})
 // ── süpürge levhası, tabela, strike ampulleri
 const levha=new T.Mesh(new T.BoxGeometry(1.36,.52,.03),new T.MeshStandardMaterial({color:'#15161a',roughness:.55}));levha.position.set(0,.79,-.17);levha.visible=false;levha.castShadow=true;kok.add(levha)
 const serit=new T.Mesh(new T.BoxGeometry(1.36,.05,.034),new T.MeshStandardMaterial({color:'#ffd23f',roughness:.5}));serit.position.y=-.23;levha.add(serit)
 const tuval=document.createElement('canvas');tuval.width=1024;tuval.height=348;const doku=new T.CanvasTexture(tuval);doku.colorSpace=T.SRGBColorSpace;doku.anisotropy=8
 const yazi=new T.Mesh(new T.PlaneGeometry(1.06,.36),new T.MeshBasicMaterial({map:doku,toneMapped:false}));yazi.position.set(0,.89,-.222);yazi.rotation.y=pi;kok.add(yazi)
 let son={ad:'',a:-1,b:-1,top:0}
 function ciz(){const g=tuval.getContext('2d'),kutu=(x,t)=>{g.strokeStyle='#ffd23f';g.lineWidth=8;g.strokeRect(x,96,150,170);g.fillStyle='#fff7ea';g.font='900 120px Outfit, Arial Black';g.fillText(t,x+75,186)}
  g.fillStyle='#08080a';g.fillRect(0,0,1024,348);g.textAlign='center';g.textBaseline='middle'
  if(!son.ad){g.fillStyle='#ffd23f';g.font='900 104px Outfit, Arial Black';g.fillText('Topu al, at',512,180);doku.needsUpdate=true;return}
  const st=son.a===10,yz=n=>n<0?'':n===0?'–':String(n);g.fillStyle='#fff7ea';g.textAlign='left';let a=son.ad.slice(0,16),px=78;do g.font='800 '+px+'px Outfit, Arial';while(g.measureText(a).width>390&&(px-=4)>34);g.fillText(a,36,186);g.textAlign='center'
  kutu(446,st?'X':yz(son.a));kutu(612,!st&&son.b>=0&&son.a+son.b===10?'/':yz(son.b));g.fillStyle='#d4ff1e';g.font='900 118px Outfit, Arial Black';g.fillText(String(son.top),898,186);g.fillStyle='#ffd23f';g.font='700 40px Outfit, Arial';g.fillText('Bu el',604,52);g.fillText('Toplam',898,52);doku.needsUpdate=true}
 ciz();yaziGelince(ciz)
 const N=40,amp=new T.InstancedMesh(new T.SphereGeometry(.017,10,8),new T.MeshBasicMaterial({toneMapped:false}),N),m4=new T.Matrix4(),renk=new T.Color();for(let i=0;i<N;i++){const u=i/N*2.96;let x,y;if(u<1.1){x=-.55+u;y=.19}else if(u<1.48){x=.55;y=.19-(u-1.1)}else if(u<2.58){x=.55-(u-1.48);y=-.19}else{x=-.55;y=-.19+(u-2.58)}amp.setMatrixAt(i,m4.makeTranslation(x,.89+y,-.225));amp.setColorAt(i,renk.set('#ffd23f'))}amp.visible=false;amp.frustumCulled=false;kok.add(amp);let ampT=0
 // ── lobutlar
 const y_=new T.Vector3(),dik=b=>!b.dead&&b.pos.y<.32&&y_.set(0,1,0).applyQuaternion(b.mesh.quaternion).y>.8,maske=()=>chaos.lobutlar.reduce((m,b)=>m|(dik(b)?1<<b.sira:0),0),say=m=>{let n=0;for(;m;m&=m-1)n++;return n}
 // ── atış
 const alanda=()=>!chaos.env&&P.x>2.6&&P.x<5.3&&abs(P.z-PIST.z)<1.05&&P.y<.3&&sin(yaw())<-.55
 chaos.hooks.bowlAt=(b,uzak)=>{if(chaos.env||S.mesgul)return;const hd=b.pos.x<6&&abs(b.pos.z-PIST.z)<1.3&&b.vel.x>3;if(!hd)return;S.mesgul=.001
  if(uzak)return;b.falso=S.falso;const m=maske();S.at={b,t:0,vur:0,ilk:say(m)};S.kam=1;S.kamT=0}
 // falso, oluk, lobut evi: cisim adımından sonra çağrılır
 chaos.hooks.pist=(b,dt)=>{const p=b.pos,v=b.vel;if(p.x<4||p.x>10.8||p.y>1.5)return;const dz=p.z-PIST.z,o=abs(dz)
  if(b.kind==='bowling'&&p.x<PIST.kasa+1.6&&o<PIST.duvar&&v.x>.5){
   if(b.falso&&!b.oluk&&p.x>6.7&&p.y<.2)v.z+=b.falso*8.5*dt
   if(!b.oluk&&p.x>PIST.faul&&p.x<8.7&&p.y<.22&&o>PIST.yari){b.oluk=1;bank.play('impact_wood_heavy',{vol:.5,rate:.7});if(S.at?.b===b)chaos.floatText('Oluk',p.x+.6,.7,p.z)}
   if(b.oluk){v.z=0;p.z+=(PIST.z+Math.sign(dz)*.6-p.z)*min(1,dt*18)}}
  // kasa: içeride yan duvar ve perde, dışarıdan kutu
  if(p.x>PIST.kasa-b.r&&p.x<10.42+b.r&&o<.81+b.r&&p.y<1.4){const ic=b.x0<=PIST.kasa?o<PIST.duvar&&p.y<.62:abs(b.z0-PIST.z)<PIST.duvar&&b.x0<PIST.perde+.02
   if(ic){if(p.x<=PIST.kasa)return;const R=min(b.r,.1);if(o>PIST.duvar-R){const s=Math.sign(dz);p.z=PIST.z+s*(PIST.duvar-R);if(v.z*s>0)v.z*=-.3}if(p.x>PIST.perde-R){p.x=PIST.perde-R;if(v.x>0){if(v.x>1.5)bank.play('impact_soft_medium',{vol:min(.6,v.x*.08),rate:.7});v.x*=-.1;v.z*=.5}}}
   else{const a=[p.x-(PIST.kasa-b.r),10.42+b.r-p.x,.81+b.r-o],i=a.indexOf(min(...a));if(i===2){p.z+=Math.sign(dz)*a[2];if(v.z*dz<0)v.z*=-b.bounce}else{p.x+=i?a[1]:-a[0];if(i?v.x<0:v.x>0)v.x*=-b.bounce}}}}
 // ── sonuç: tabela, süpürge, dizici. Herkeste aynı
 function sonuc([n,a,b,top,ay],isim){S.mesgul=max(S.mesgul,.001);S.bos=0
  if(ay>=0){son={ad:isim,a,b,top};ciz();const st=a===10&&b<0,yd=!st&&b>=0&&a+b===10;if(st||yd){ampT=1.6;amp.visible=true;bank.play('jingles_HIT05',{vol:.5,jitter:0})}chaos.floatText(st?'Strike!':yd?'Yedek!':n?n+' lobut':'Boş',PIST.x-.4,1.75,PIST.z,st||yd)}
  S.dizi={t:0,kal:ay,yeni:ay<=0||b>=0||a===10,ok:0,in:0};levha.visible=true}
 const herkese=(d)=>{if(net.mode)net.yakin('bw',d);sonuc(d,ad())}
 net.on('bw',(d,from)=>{if(!Array.isArray(d)||d.length!==5||!d.every(Number.isFinite))return;if(chaos.env){S.top.delete(from);return}S.at=null;sonuc(d,ad(from))})
 function diziAdim(dt){const D=S.dizi;D.t+=dt;const t=D.t,in_=t<.35?yum(t/.35):t<.75?1:max(0,1-yum(min(1,(t-.75)/.35)));levha.position.y=.79-.5*in_
  if(!D.ok&&t>.5){D.ok=1;bank.play('impact_wood_heavy',{vol:.35,rate:.8});for(const b of [...chaos.bodies])if(b.kind==='bowling'&&b.pos.x>PIST.kasa-.5&&abs(b.pos.z-PIST.z)<.85)chaos.kill(b);chaos.diz(D.yeni?0:D.kal)}
  if(D.yeni&&!D.in&&t>1.1){D.in=1;chaos.diz(1023)}
  if(D.in){const k=min(1,(t-1.1)/.5),y=k<.8?.62*(1-k/.8*.93):.62*.07*(1-(k-.8)/.2);for(const b of chaos.lobutlar)if(b.sleep)b.pos.y=b.home.y+y;if(k>=1){if(D.in===1)bank.play('impact_wood_medium',{vol:.3,rate:1.4});D.in=2}}
  if(t>1.12&&(!D.yeni||D.in===2)){for(const b of chaos.lobutlar)if(b.sleep)b.pos.y=b.home.y;levha.visible=false;S.dizi=null;S.mesgul=0}}
 function kare(dt){const e=!!chaos.env;if(e!==S.env){S.env=e;S.at=S.dizi=null;S.mesgul=0;S.kam=0;levha.visible=false;if(!e&&chaos.lobutlar.length)chaos.diz(1023)}if(e)return
  if(ampT>0){ampT-=dt;harfM.emissiveIntensity=.55+1.05*max(0,ampT-.4)/1.2;for(let i=0;i<N;i++){const k=(i/N-(1.6-ampT)*1.7)%1;amp.setColorAt(i,renk.set((k+2)%1>.7?'#fff3c0':'#7a4a10'))}amp.instanceColor.needsUpdate=true;if(ampT<=0)amp.visible=false}
  if(S.dizi)return diziAdim(dt)
  if(S.at){const q=S.at,b=q.b;q.t+=dt;if(!q.vur&&(b.dead||b.pos.x>8.75||q.t>1.2&&b.vel.lengthSq()<.15))q.vur=q.t;const say_=q.vur&&(q.t-q.vur>2.4||q.t-q.vur>.9&&(b.oluk||q.ilk===10&&!maske()));if(say_||q.t>9){
    const ay=maske(),kal=say(ay),n=max(0,q.ilk-kal),ilk=q.ilk===10,a=ilk?n:10-q.ilk,k=ilk?-1:n,st=ilk&&n===10;S.at=null;const top=(S.top.get('ben')||0)+(st?20:n);S.top.set('ben',top);puan(n,st);if(st){titre(.5);chaos.strike()}S.kamSon=.9;herkese([n,a,k,top,ay])}
   return}
  if(S.mesgul){S.mesgul+=dt;if(S.mesgul>10){S.mesgul=0;chaos.diz(1023)}return}
  // kimse atmazken devrilmiş ya da yarım kalmış dizi toplanır
  const L=chaos.lobutlar;if(!L.length)return;const boz=L.some(b=>!dik(b)||hypot(b.pos.x-b.home.x,b.pos.z-b.home.z)>.12),yarim=L.filter(b=>!b.dead).length<10;if(boz||yarim){S.bos+=L.every(b=>b.dead||b.sleep)?dt:0;if(S.bos>(boz?6:40)&&(net.host||!net.mode))herkese([0,-1,-1,0,-1])}else S.bos=0}
 // ── topu izleyen kamera: son bir buçuk metrede durur. Yürümek kapatır
 const hedef=new T.Vector3(),bak=new T.Vector3()
 function kamera(cam,dt){if(!S.kam)return false;const q=S.at,b=q?.b;S.kamT+=dt;if(!q){S.kamSon-=dt;if(S.kamSon<0){S.kam=0;return false}}if(S.kamT>.35&&basili()||S.kamT>11){S.kam=0;return false}
  if(b&&!b.dead){hedef.set(min(7.1,max(P.x-.3,b.pos.x-1.35)),.86,PIST.z+(b.pos.z-PIST.z)*.35);bak.set(max(b.pos.x+1.2,7.6),.12,PIST.z+(b.pos.z-PIST.z)*.5);if(b.pos.x>7.4)bak.set(9.2,.26,PIST.z)}
  if(!S.kamK){S.kamK=1;S.bakS=new T.Vector3(cam.position.x+3,.6,PIST.z)}const k=1-exp(-dt*7);cam.position.lerp(hedef,k);S.bakS.lerp(bak,k);cam.lookAt(S.bakS);cam.fov+=(50-cam.fov)*k;cam.updateProjectionMatrix();return true}
 // ── falso: nişan alırken A ve D topa yan dönüş verir
 let soyledi=0
 const nisanda=()=>{const v=nisan()&&elde()==='bowling'&&alanda();if(v&&!soyledi){soyledi=1;notify('A ve D topa falso verir.',2600)}return v}
 return {kare,kamera(cam,dt){const r=kamera(cam,dt);if(!r)S.kamK=0;return r},alanda,nisanda,S,sonuc,
  falsoVer(x,dt){S.falso=max(-1,min(1,S.falso+x*dt*1.7));if(!x&&abs(S.falso)<.06)S.falso=0},
  // nişan çizgisi: oklara kadar, ucu falsoya göre kıvrılır
  yol(from,v,a){let x=from.x,z=from.z,n=0,vz=v.z;const dt=.02;for(;n<60&&x<8;n++){a.setXYZ(n,x,PIST.ust+.02,z);x+=v.x*dt;if(x>6.7)vz+=S.falso*8.5*dt;z+=vz*dt}return [n,x,z]}}
}
