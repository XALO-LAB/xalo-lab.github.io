import * as T from './three.js'
import {net} from './net.js'
// ═══════════════ v65 uzun osuruk ═══════════════
// Tuş basılı kaldıkça ses sürer. SON saniyede altına yapar ve bok bombası gibi patlar; son GERI saniyede başının üstünde sayaç yanındakilere de görünür.
//   duruş paketi x.os=[oda saatiyle başlangıç] : ötekiler sesi ve sayacı kendileri yürütür
//   olay osp [x,y,z] : patladı, aynı haritadakiler görür, dibindekiler devrilir ve kirlenir
export const SON=20,GERI=10
const {min,max,sin,floor,ceil,hypot,random:rnd}=Math
export function makeOsur(ctx){
 const {P,bank,scene}=ctx,saat=()=>net.odada?net.saat():Date.now(),sesler=new Map(),yazilar=new Map()
 let on=false,t0=0,basla0=0,puf=0,son=0,ilk=null
 const el=document.createElement('div');el.id='osSay';el.innerHTML='<b></b><i><u></u></i><span>Bırakmazsan altına sıçacaksın</span>';document.body.append(el);const eb=el.firstChild,eu=el.querySelector('u')
 // kayıttan kısa parçalar üst üste biner: hiç bitmeyen, her an biraz değişen ses
 function dongu(k,t,vol){let L=sesler.get(k);const ac=ctx.ac();if(!ac||ac.state!=='running'||vol<=.004){if(L)L.vol=0;return}
  if(!L){L={sonra:ac.currentTime,buf:null,vol};sesler.set(k,L);bank.load('sfx/fart1.ogg').then(b=>L.buf=b)}
  L.vol=vol;if(!L.buf)return
  if(L.sonra<ac.currentTime)L.sonra=ac.currentTime+.01
  while(L.sonra<ac.currentTime+.25){const zor=min(1,t/SON),r=(.72+.5*zor)*(1+.16*sin(t*2.3)+.1*sin(t*7.1))*(.93+rnd()*.14),d=.22+rnd()*.16,s=ac.createBufferSource(),g=ac.createGain(),a=L.sonra
   s.buffer=L.buf;s.playbackRate.value=r;const v=vol*(.75+.25*rnd())*(1+.35*zor)*(window.gsettings?.sfx??1);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.045);g.gain.setValueAtTime(v,a+d-.05);g.gain.linearRampToValueAtTime(0,a+d);s.connect(g).connect(ac.destination);s.start(a,.12+rnd()*.7,d*r+.1);s.stop(a+d+.01);L.sonra=a+d-.05}
 }
 function yaziYap(){const c=document.createElement('canvas');c.width=c.height=192;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false,toneMapped:false}));s.renderOrder=41;scene.add(s);return {c,t,s,n:-1}}
 function sayac(k,p,t){let y=yazilar.get(k);if(t<SON-GERI||t>SON+1){if(y)y.s.visible=false;return}if(!y){y=yaziYap();yazilar.set(k,y)}const n=max(0,ceil(SON-t))
  if(n!==y.n){y.n=n;const g=y.c.getContext('2d');g.clearRect(0,0,192,192);g.textAlign='center';g.textBaseline='middle';g.font='900 130px Outfit,sans-serif';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#1b0f05';g.strokeText(n,96,102);g.fillStyle=n>3?'#ffd23a':'#ff4a2e';g.fillText(n,96,102);y.t.needsUpdate=true;bank.play('ui_click_004',{vol:.35*ctx.duyma(p),rate:.8+(GERI-n)*.09})}
  const kes=(SON-t)%1,b=(.55+.35*(1-n/GERI))*(1+.35*max(0,kes-.75)*4);y.s.visible=true;y.s.scale.set(b,b,1);y.s.position.set(p.x,p.y+2.55,p.z)}
 function birak(){if(!on)return;on=false;el.classList.remove('on');const t=(performance.now()-basla0)/1000;if(t>.45){ctx.kisa(true)}const y=yazilar.get('ben');if(y)y.s.visible=false;sesler.delete('ben')}
 function patla(){on=false;el.classList.remove('on');sesler.delete('ben');const y=yazilar.get('ben');if(y)y.s.visible=false;const p=[P.x,P.y,P.z].map(v=>Math.round(v*100)/100);if(net.mode)net.yakin('osp',p);ctx.gorsel(P.clone());ctx.patla()}
 net.on('osp',(p,from)=>{if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)||!ctx.gorunur())return;const q=ctx.peers().get(from);if(!q||!!q.pose[8]!==ctx.garden())return;const v=new T.Vector3(...p),d=hypot(p[0]-P.x,p[2]-P.z);if(hypot(p[0]-q.pose[0],p[2]-q.pose[2])>8)return;ctx.gorsel(v,d);if(d<4.2&&Math.abs(p[1]-P.y)<2.5)ctx.vuruldu(v,d)})
 return {get on(){return on},get t(){return on?(performance.now()-basla0)/1000:0},birak,
  basla(){if(on||!ctx.hazir())return;on=true;basla0=performance.now();t0=Math.round(saat());puf=.45;ctx.kisa()},
  paket(x){if(on&&performance.now()-basla0>450)x.os=[t0];return x},
  _ileri(s){basla0-=s*1000;t0-=s*1000},
  update(dt){
   if(on){const t=(performance.now()-basla0)/1000;if(!ctx.hazir())birak()
    else if(t>=SON)patla()
    else if(t>.45){dongu('ben',t,.6);puf-=dt;if(puf<0){puf=.32-.012*t;ctx.bulut(P.x,P.y,P.z,ctx.yon());ctx.koku(.5)}
     const g=t>=SON-GERI;el.classList.toggle('on',g);if(g){const n=ceil(SON-t);if(son!==n){son=n;eb.textContent=n;el.classList.toggle('az',n<=3);eu.style.transform='scaleX('+(n/GERI)+')'}ctx.titret(.05+.16*(t-(SON-GERI))/GERI)}}}
   const var_=new Set(['ben']);if(ctx.gorunur())for(const [k,q] of ctx.peers()){const o=q.x?.os;if(!Array.isArray(o)||!Number.isFinite(o[0])||!!q.pose[8]!==ctx.garden())continue;const t=(saat()-o[0])/1000;if(t<0||t>SON+2)continue;var_.add(k);const p=q.actor.object.position,m=hypot(p.x-P.x,p.y-P.y,p.z-P.z);dongu(k,t,m<24?.6*ctx.duyma(p):0);if(m<16)sayac(k,p,t);else sayac(k,p,-1);q.osP=(q.osP||0)-dt;if(q.osP<0&&m<30){q.osP=.35;ctx.bulut(p.x,p.y,p.z,q.actor.object.rotation.y)}}
   for(const k of sesler.keys())if(!var_.has(k))sesler.delete(k)
   for(const [k,y] of yazilar)if(!var_.has(k)){y.s.removeFromParent();y.s.material.dispose();y.t.dispose();yazilar.delete(k)}
  }}
}
