import * as T from './three.js'
import {RAF} from './dolmus.js'
// ═══════════════ v64 Dolmuş gece seferi ═══════════════
// Zemheri gecesinde hızlı giden dolmuşun tavanına gecede bir kez Karakoncolos konar. Tavan yüküyle aynı kurala uyar:
// zikzak ya da sert fren onu düşürür. 12 saniyede düşmezse ormanda kapıyı açar ve sorusunu sorar, köy yolunda tavandaki yükü kapıp kaçar.
//   olaylar (dmol): dam konuş · damd [x,z] düşüş · damk kaçış (yük no) · dams soru. Yeri, şoförün tavan yükü paketinde 99 numara.
const {sin,cos,abs,min,max,hypot,random:rnd,PI:pi}=Math,yum=u=>u*u*(3-2*u),NO=99
export function makeGece(o){
 const {ctx,olay,iste}=o,{P,bank,chaos,notify}=ctx,v1=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),v2=new T.Vector3(),q3=new T.Quaternion(),Z1=new T.Vector3(0,0,1),Y1=new T.Vector3(0,1,0),K={u:0,p:v2,q:q3}
 let w=null,d=null,S=null,a=null,t=0,hizT=0,son=0,fren=0,sav=0,cT=0
 const Zm=()=>w?.W.zemDam,on=()=>!!a
 function kur(W,D){w=W;d=D;S=D.S;bitir()}
 function bitir(){if(a){const i=d.yuk.indexOf(a);if(i>=0)d.yuk.splice(i,1);a.m.removeFromParent();a=null;Zm()?.gizle()}t=0}
 function kon(){bitir();a={m:new T.Group(),ad:NO,n:'kar',b:.24,x:.06,z:RAF[2]-.2,y:0,vx:0,vz:0,vy:0,r:0,q:0,gel:1};d.kasa.add(a.m);d.yuk.push(a);t=0;fren=sav=0}
 // yalnız şoför
 function sofor(dt,mot){const z=Zm();if(!z||!mot)return
  if(!a){const id=z.id();if(!id||id===son||!z.uygun())return hizT=0;hizT=abs(S.v)>(z.orman(S.x,S.z)?4.5:7)&&S.x<300&&(S.x<-26||S.x>66||abs(S.z)>22)?hizT+dt:max(0,hizT-dt);if(hizT>2.4){hizT=0;son=id;z.cekil(30);olay('dam')}return}
  if(t<1.2)return;fren=S.az<-6.5?fren+dt:0;if(fren>.42){a.vz=0;return dus(a,-1)}
  sav=max(0,sav+(abs(S.ax)>3.8?dt:-dt*.25));if(sav>1.3){a.x=S.ax>0?-.4:.4;return dus(a)}
  if(t>12){const z_=z.orman(S.x,S.z);if(z_){olay('dams')}else{const i=d.yuk.find(q=>q!==a&&!q.dus)?.ad??-1;if(i>=0)iste('dus',[i,S.x-sin(S.yaw)*-6,S.z-cos(S.yaw)*-6,1]);olay('damk',i)}}}
 // yük kuralı onu düşürdü ya da sert fren öne savurdu
 function dus(q,on_){const s=sin(S.yaw),c=cos(S.yaw),yan=on_?0:(q.x>0?1:-1)*3.4,ileri=on_?-5.2:.5;olay('damd',+(S.x+yan*c+ileri*s).toFixed(1),+(S.z-yan*s+ileri*c).toFixed(1))}
 const yakin=(R=45)=>max(0,1-hypot(P.x-S.x-w.O.x,P.z-S.z-w.O.z)/R),duman=(x,y,z,n=50)=>{for(let i=0;i<n;i++){const b=rnd()*6.28,r=rnd()*.5;chaos.bits.emit(x+w.O.x+cos(b)*r,y+rnd()*1.8,z+w.O.z+sin(b)*r,cos(b)*(.5+rnd()),.2+rnd()*.7,sin(b)*(.5+rnd()),{color:i%3?'#060505':'#1b1614',s:.16+rnd()*.2,life:1.4+rnd(),g:-.25,d:1.3,fade:1.4,flutter:.5})}}
 function goster(q){const [n,x,z]=q,ic=o.ben()>=0,v=yakin(),c=(s,g,r)=>v&&bank.play(s,{vol:g*v,...r})
  if(n==='dam'){kon();S.altV-=2.3;S.yunV+=.5;c('impact_soft_heavy',1,{rate:.5});c('impact_metal_light',.7,{rate:.4});if(ic){ctx.salla(.6);notify('Tavana bir şey kondu.',2600)}return}
  if(!a)return;const dam=d.kasa.localToWorld(v1.set(a.x,RAF[1]-.4,a.z)),X_=dam.x-w.O.x,Z_=dam.z-w.O.z,Y=dam.y;bitir()
  if(n==='damd'){duman(X_,Y,Z_,16);duman(x,w.F.ground(x,z)+.1,z);S.altV+=1.4;c('growl',1,{rate:.45});c('impact_soft_heavy',.9,{rate:.6});if(ic){ctx.para(40);notify('Düştü. +40 jeton',2600)}Zm()?.cekil(45)}
  else if(n==='damk'){duman(X_,Y,Z_);c('growl',.8,{rate:.5});if(ic)notify(x>=0?'Yükü kapıp kaçtı.':'Kayboldu.',2600);Zm()?.cekil(45)}
  else if(n==='dams'){duman(X_,Y,Z_,30);S.kapiH=1;c('growl',1,{rate:.4});if(o.ben()===0){const s=sin(S.yaw),k=cos(S.yaw);S.v*=.2;o.birak();const x=P.x-w.O.x,z=P.z-w.O.z;Zm()?.sor(x-s*2.6,z-k*2.6)}else if(ic)notify('Kapıyı açtı.',2200)}}
 // herkes: gövdesini tavana koyar. 5. saniyede öne uzanır, ön camdan baş aşağı içeri bakar
 function ciz(dt){if(!a)return;const z=Zm();t+=dt;if(t>16)return bitir();if(!z||z.mesgul())return
  const u=t<4.6?0:t<5.6?yum(t-4.6):t<9?1:t<9.8?1-yum((t-9)/.8):0,Yr=z.Yr,g=Yr.root,in_=t<.25?(1-t/.25)*3:0
  // ayak noktası: çömelirken yükün yeri, uzanınca arkaya kayar
  d.kasa.localToWorld(v1.set(a.x*(1-u*.4),RAF[1]-.55+a.y+.03+in_,a.z+u*(-1.05-a.z)));g.position.set(v1.x-w.O.x,v1.y,v1.z-w.O.z)
  d.kasa.getWorldQuaternion(q1);q1.multiply(q2.setFromAxisAngle(Y1,pi+(1-u)*sin(t*.8)*.5));g.quaternion.copy(q1);g.visible=true
  Yr.parlak+=((u>.3?1:.45)-Yr.parlak)*min(1,dt*6);if(u>.02){v2.set(-.26+sin(t*1.7)*.10,1.02,-2.74);d.kasa.localToWorld(v2);d.kasa.getWorldQuaternion(q3).multiply(q2.setFromAxisAngle(Z1,pi+sin(t*1.1)*.18));K.u=u}Yr.kare(dt,{st:'iz',v:0,kos:false,uz:min(6,ctx.cam.position.distanceTo(v1)),eg:u>.02?.26+u*.75:undefined,kafa:u>.02?K:null})
  const v=yakin(18);if((cT-=dt)<0){cT=.5+rnd()*.9;if(v)for(let i=0;i<3;i++)ctx.ton({f:1500+rnd()*900,to:700,d:.09,v:.022*v,type:'sawtooth',delay:i*.07});if(rnd()<.35&&v)bank.play('exhale',{vol:.5*v,rate:.42})}
  if(o.ben()>=0&&t>3.4&&!a.ipu){a.ipu=1;notify('Silkele.',2200)}}
 return {kur,sofor,dus,goster,ciz,bitir,NO,get on(){return on()},get far(){return a&&t>4.4&&t<9.6?(sin(t*31)>.2?.22:.05):1},get t(){return t},set t(v){t=v},get son(){return son},set son(v){son=v},get a(){return a}}}
