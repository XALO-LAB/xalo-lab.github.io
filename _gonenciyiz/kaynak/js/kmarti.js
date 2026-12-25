
import * as T from './three.js'
import {net} from './net.js'
import {join,ball,stick,paint} from './gcan.js'
// ═══════════════ v22 gizli olay: şafak martısı (Kartal) ═══════════════
// 05.20–07.10 arasında terasın ön korkuluğuna bir martı konar. Yiyecek verirsen gider, bir şeyle döner. Koşarsan kaçar.
const {sin,cos,abs,min,max,hypot,PI:pi,atan2,random:rnd}=Math
export function marti(ctx){
 const {scene,bank,chaos,notify,bag,kinds,P,coins,scores}=ctx,g=new T.Group(),m=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,envMapIntensity:.4}),W='#f7f7f4',G='#9aa4ad'
 const govde=new T.Mesh(join([ball(.095,0,.17,0,.82,.85,1.75,W,14),ball(.058,0,.285,.15,.95,1,1.05,W,12),ball(.07,0,.2,.09,.8,1.25,.95,W,10),stick(0,.285,.19,0,.272,.262,.014,.006,'#f0b429',7),ball(.006,0,.268,.25,1,1,1,'#d3261c',5),...[1,-1].flatMap(s=>[ball(.0085,s*.042,.302,.178,1,1,1,'#17181a',6),stick(s*.03,.10,.01,s*.03,0,.015,.006,.005,'#e79a86',5),stick(s*.03,.004,.0,s*.034,.003,.055,.012,.003,'#e79a86',4)]),ball(.05,0,.165,-.17,.9,.35,1.5,W,8),ball(.025,0,.168,-.235,1.2,.3,1.4,'#22262b',6)]),m)
 const kanat=s=>{const k=new T.Group(),a=new T.Shape();a.moveTo(0,.075);a.quadraticCurveTo(.2,.12,.36,.05);a.quadraticCurveTo(.52,.0,.62,-.085);a.quadraticCurveTo(.42,-.075,.3,-.085);a.quadraticCurveTo(.12,-.10,0,-.085);const q=new T.ShapeGeometry(a,8),p=q.attributes.position;const n=paint(q,G),c=n.attributes.color,pp=n.attributes.position;for(let i=0;i<pp.count;i++)if(pp.getX(i)>.47)c.setXYZ(i,.02,.02,.025);n.rotateX(pi/2);if(s<0)n.scale(-1,1,1);n.computeVertexNormals();const o=new T.Mesh(n,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));k.add(o);k.position.set(s*.06,.215,.02);return k},L=kanat(1),R=kanat(-1)
 for(const o of [govde,...L.children,...R.children]){o.castShadow=true;o.receiveShadow=true}g.add(govde,L,R);g.scale.setScalar(1.35);g.visible=false;scene.add(g)
 const paket=new T.Mesh(new T.TorusGeometry(.05,.018,10,24),new T.MeshStandardMaterial({color:'#e8b84a',metalness:.8,roughness:.25,emissive:'#6a4408'}));paket.position.set(0,.24,.27);paket.visible=false;g.add(paket)
 const yer=new T.Vector3(1.9,1.10,-10.12),uzak=new T.Vector3(30,17,-62),a=new T.Vector3(),k=new T.Vector3(),z=new T.Vector3()
 const S={st:'yok',t:0,bk:0,kac:0},yiyecek=()=>{const e=bag.heldEntry();if(e.type==='food')return bag.held;for(let i=0;i<20;i++){const q=bag.info?.(i);if(q?.type==='food')return i}return -1}
 const uc=(b,c,d,t)=>{S.st=t;S.t=0;S.d=d;a.copy(b);z.copy(c);k.copy(b).lerp(c,.5);k.y+=t==='gel'?-2:3}
 const YOL={gel:[uzak,yer,4.2],gotur:[yer,uzak,3.2],getir:[uzak,yer,4],git:[yer,uzak,3.4]},sahip=()=>net.yurutur('k'),yay=()=>{S.son=performance.now();net.yakin('marti',{st:S.st,t:+S.t.toFixed(2),bk:S.bk,kac:S.kac,kim:S.kim||''})}
 net.on('marti',d=>{const n=performance.now();if(d.st===S.st||d.nb&&n-(S.son||0)<1500)return;S.son=n;if(YOL[d.st])uc(...YOL[d.st],d.st);else S.st=d.st;S.t=d.t;S.bk=d.bk;S.kac=d.kac;S.kim=d.kim;g.visible=d.st!=='yok';paket.visible=/getir|donus/.test(d.st)})
 const baskasinin=()=>{const q=S.st==='donus'&&S.kim&&S.kim!==net.pid&&net.room()?.players.get(S.kim);return q&&!q.pose[8]}
 let nabiz=0
 function ver(){const i=yiyecek();if(i<0)return notify('Elinde ona göre bir şey yok.',1500);const n=kinds[bag.info(i).kind].name;bag.drop(i);bank.play('bite',{vol:.4,rate:1.6});notify('Martı '+n.toLocaleLowerCase('tr')+' kaptı.',1500);S.kim=net.pid;uc(yer,uzak,3.2,'gotur');yay()}
 function al(){paket.visible=false;coins(34);S.bk=45;chaos.burst(yer.x,yer.y+.3,yer.z,30,{color:'#ffd24a',s:.04,life:.9,g:4},2,3);bank.play('jingles_NES11',{vol:.35});let x='';const q=['tenis','frizbi','fisek','konfeti'][Math.floor(rnd()*4)];if(bag.space()){bag.add(q,false);x=' ve '+kinds[q].name.toLocaleLowerCase('tr')}notify('Denizden bir yüzük getirdi. 34 jeton'+x+'.',3200);scores.stat('marti');S.kim='';uc(yer,uzak,3.4,'git');yay()}
 return {S,yer,model:g,
  candidates(){if(!/^(kon|donus)$/.test(S.st)||baskasinin())return [];const d=hypot(P.x-yer.x,P.z-yer.z);return d<2.1?[{key:'marti',label:S.st==='donus'?'Getirdiğini al':'Martıya yiyecek ver',d:d-1.6,act:()=>S.st==='donus'?al():ver(),ic:'feather',at:[yer.x-1000,yer.y+.3,yer.z-1000],ar:.5}]:[]},
  update(dt,{garden,hour,pace,page}){
   const vakit=!garden&&hour>=5.3&&hour<7.2;S.t+=dt
   if(garden){if(S.st!=='yok'){S.st='yok';g.visible=false}return}
   if(sahip()&&net.kalabalik&&(nabiz-=dt)<0){nabiz=3;net.yakin('marti',{nb:1,st:S.st,t:+S.t.toFixed(2),bk:S.bk,kac:S.kac,kim:S.kim||''})}
   if(S.st==='yok'){g.visible=false;S.kac-=dt;if(!vakit)S.bk=max(0,S.bk-dt);if(sahip()&&vakit&&S.bk<=0&&S.kac<=0&&page==='play'&&P.z<2){g.visible=true;S.kim='';uc(uzak,yer,4.2,'gel');yay();bank.play('gulls',{vol:.4})}return}
   const uy=/gel|gotur|git|getir/.test(S.st);if(uy){const u=min(1,S.t/S.d),e=u*u*(3-2*u),b=1-e;const x0=g.position.x,y0=g.position.y,z0=g.position.z;g.position.set(b*b*a.x+2*b*e*k.x+e*e*z.x,b*b*a.y+2*b*e*k.y+e*e*z.y,b*b*a.z+2*b*e*k.z+e*e*z.z);if(hypot(g.position.x-x0,g.position.z-z0)>1e-4)g.rotation.y=atan2(g.position.x-x0,g.position.z-z0);g.rotation.x=-max(-.5,min(.5,(g.position.y-y0)*3));const f=(u>.75&&S.st==='gel'||S.st==='getir'&&u>.75?16:7),q=sin(S.t*f)*.62;L.rotation.set(0,0,q);R.rotation.set(0,0,-q);L.scale.setScalar(1);R.scale.setScalar(1)
    if(u>=1){if(S.st==='gel'){S.st='kon';S.t=0}else if(S.st==='gotur'){paket.visible=true;uc(uzak,yer,4,'getir')}else if(S.st==='getir'){S.st='donus';S.t=0;if(!baskasinin())notify('Martı döndü. Ağzında bir şey var.',2000)}else{S.st='yok';S.kac=10}}return}
   // korkulukta: kanatlar kapalı, baş sağa sola
   const d=hypot(P.x-yer.x,P.z-yer.z),w=pi+(d<5?atan2(P.x-yer.x,P.z-yer.z)-pi:.3*sin(S.t*.7));g.position.set(yer.x,yer.y+.004*sin(S.t*9),yer.z);g.rotation.y+=atan2(sin(w-g.rotation.y),cos(w-g.rotation.y))*min(1,dt*4);g.rotation.x=.05*sin(S.t*1.9)+(sin(S.t*.9)>.86?.5:0);L.rotation.set(0,-1.35,-.12);R.rotation.set(0,1.35,.12);L.scale.set(.62,1,1);R.scale.set(.62,1,1)
   if(d<3.6&&pace>3.2&&S.st==='kon'){S.kac=0;notify('Ürktü.',900);uc(yer,uzak,3,'git');S.kac=12;yay()}
   if(sahip()&&(!vakit||S.t>150)){uc(yer,uzak,3.4,'git');yay()}}}
}

