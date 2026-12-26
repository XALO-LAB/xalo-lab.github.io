import * as T from './three.js'
// ═══════════════ v40 top işareti: futbol ve basket maçında ortak ═══════════════
// Topun üstünde duran ok (top görüş dışındaysa ekranın kenarından yönünü gösterir), topu taşıyanın ayağının altında dönen halka ve adı,
// havadaki topun düşeceği yer. Topa sahip olan değişince kısa bir yazı çıkar. Kapma tutacaksa halka beyaz yanıp söner.
const {sin,cos,abs,min,max,hypot,PI:pi,atan2}=Math
const ucgen=k=>{const s=new T.Shape();s.moveTo(-.55*k,.5*k+.02);s.lineTo(.55*k,.5*k+.02);s.lineTo(0,-.5*k-.02);return new T.ShapeGeometry(s)}
const duz=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthTest:false,depthWrite:false,toneMapped:false,fog:false})
const yer=(g,o=1)=>{const m=new T.Mesh(g.rotateX(-pi/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:o,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4}));m.renderOrder=3;m.visible=false;return m}
let pop=null
// Türkçe ayrılma eki: Selin'den, Ayaz'dan, Mert'ten
const RAKAM=['dan','den','den','ten','ten','ten','dan','den','den','dan']
export const den=s=>{const r=/\d$/.exec(String(s));if(r)return s+"'"+RAKAM[r[0]];const u=String(s).toLocaleLowerCase('tr').match(/[aıoueiöü](?=[^aıoueiöü]*$)/)?.[0]||'e',k='aıou'.includes(u)?'a':'e',son=String(s).trim().slice(-1).toLocaleLowerCase('tr');return s+"'"+('fstkçşhp'.includes(son)?'t':'d')+k+'n'}
export function topYazi(s,renk){if(!pop){pop=document.createElement('div');pop.id='topYazi';pop.setAttribute('role','status');document.body.append(pop)}pop.textContent=s;pop.style.setProperty('--c',renk);pop.getAnimations().forEach(a=>a.cancel());pop.animate([{opacity:0,transform:'translateX(-50%) scale(1.5)'},{opacity:1,transform:'translateX(-50%) scale(1)',offset:.12,easing:'linear'},{opacity:1,transform:'translateX(-50%) scale(1)',offset:.72},{opacity:0,transform:'translateX(-50%) translateY(-14px) scale(1)'}],{duration:1100,easing:'cubic-bezier(.2,.9,.3,1)'})}
export function makeTopIsaret(kok){
 const g=new T.Group();kok.add(g)
 const ok=new T.Group(),okA=new T.Mesh(ucgen(1.42),duz('#0b0b0d',.85)),okB=new T.Mesh(ucgen(1),duz('#ffffff'));okA.renderOrder=60;okB.renderOrder=61;okA.frustumCulled=okB.frustumCulled=false;ok.add(okA,okB)
 const dilim=[];for(let i=0;i<3;i++){const r=new T.RingGeometry(.56,.68,16,1,i*pi*2/3,pi*.44);dilim.push(r)}
 const halka=new T.Group(),hm=dilim.map(r=>{const m=yer(r,.95);m.visible=true;halka.add(m);return m});for(const m of hm)m.material=hm[0].material
 const dalga=yer(new T.RingGeometry(.86,1,48),.9),hedef=new T.Group(),h1=yer(new T.RingGeometry(.4,.47,40),.9),h2=yer(new T.RingGeometry(.9,1,40),.7),h3=yer(new T.CircleGeometry(.09,20),.9);for(const m of [h1,h2,h3]){m.visible=true;hedef.add(m)}
 // şut gücü: ayağın dibinde dolan yay · pas gidecek arkadaşın altında ince halka
 const guc=yer(new T.RingGeometry(.8,.93,48),.95),gucA=yer(new T.RingGeometry(.78,.95,48),.45),pas=yer(new T.RingGeometry(.5,.56,40),.85);gucA.material.color.set('#0b0b0d');gucA.renderOrder=2;const gi=guc.geometry.index.count/48
 // ad etiketi: yalnız taşıyan değişince çizilir
 const c=document.createElement('canvas');c.width=512;c.height=96;const q=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const ad=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));ad.renderOrder=59;ad.center.set(.5,0)
 g.add(ok,halka,dalga,hedef,ad,guc,gucA,pas);g.visible=false;let yazili='',son=null,sonBen=false,sonO=null,sonT=0,dt_=0,once=performance.now(),dg=0
 const etiket=(s,renk)=>{const k=s+renk;if(k===yazili)return;yazili=k;q.clearRect(0,0,512,96);q.font='800 52px Outfit, Arial';const w=min(500,q.measureText(s).width+44),x=(512-w)/2;q.fillStyle='#0b0b0de6';q.fillRect(x,8,w,72);q.fillStyle=renk;q.fillRect(x,80,w,10);q.fillStyle='#fff';q.textAlign='center';q.textBaseline='middle';q.fillText(s,256,46,w-24);tx.needsUpdate=true}
 const iv=new T.Vector3(),iq=new T.Quaternion(),iz=new T.Vector3(0,0,1)
 // d: {top:{x,y,z}, tasiyan:null|{id,ben,dost,ad,renk,x,y,z}, acik, dusen:null|{x,y,z,t}} · hepsi dünya konumu
 function kare(cam,d){
  g.visible=!!d;if(!d){son=null;sonBen=false;return}const n=performance.now()/1000;dt_=min(.1,n-once);once=n;const o=d.tasiyan,yerel=(x,y,z)=>kok.worldToLocal(iv.set(x,y,z))
  halka.visible=!!o;ad.visible=!!o&&!o.ben;dalga.visible=dg>0
  if(o){halka.position.copy(yerel(o.x,o.y,o.z));halka.rotation.y+=dt_*(d.acik?7:2.2);const s=d.acik?1.1+.13*sin(n*17):1+.03*sin(n*6);halka.scale.set(s,1,s);hm[0].material.color.set(d.acik?(sin(n*17)>0?'#ffffff':o.renk):o.renk)
   if(!o.ben){etiket(o.ad,o.renk);const u=cam.position.distanceTo(iv.set(o.x,o.y+2.1,o.z)),k=Math.tan(cam.fov*pi/360)/cam.zoom*max(2.5,u)*.07;ad.position.copy(yerel(o.x,o.y+2.12,o.z));ad.scale.set(k*5.33,k,1)}
   if(son!==o.id){dg=.45;dalga.position.copy(yerel(o.x,o.y+.004,o.z));dalga.material.color.set(o.renk);if(o.ben)topYazi('Top sende',o.renk);else if(sonBen&&!o.dost)topYazi('Topu '+o.ad+' aldı',o.renk);
    // top bir takımdan ötekine geçti: kim kimden kaptı, herkes görür
    if(sonO&&sonO.renk!==o.renk&&n-sonT<1.6&&d.kapti){if(o.ben)topYazi('Topu '+den(sonO.ad)+' kaptın',o.renk);d.kapti(o,sonO)}son=o.id;sonBen=!!o.ben}sonO=o;sonT=n}
  {const u=d.guc,v=u!=null&&!!o;guc.visible=gucA.visible=v;if(v){guc.position.copy(yerel(o.x,o.y+.006,o.z));gucA.position.copy(guc.position);guc.rotation.y=gucA.rotation.y=d.yon||0;guc.geometry.setDrawRange(0,Math.max(1,Math.round(48*min(1,u)))*gi);guc.material.color.set(u>.98?'#ff3b48':u>.72?'#ffb02e':'#d4ff1e');const s=u>.98?1+.05*sin(n*40):1;guc.scale.set(s,1,s)}}
  pas.visible=!!d.pas;if(d.pas){pas.position.copy(yerel(d.pas.x,d.pas.y,d.pas.z));pas.material.color.set(o?.renk||'#fff');const s=1+.12*sin(n*7);pas.scale.set(s,1,s)}
  if(dg>0){dg=max(0,dg-dt_);const u=1-dg/.45,s=.5+u*1.9;dalga.scale.set(s,1,s);dalga.material.opacity=.9*(1-u)}
  const f=d.dusen;hedef.visible=!!f&&!o;if(hedef.visible){hedef.position.copy(yerel(f.x,f.y,f.z));const s=.5+min(1.6,f.t*1.4);h2.scale.set(s,1,s);h2.material.opacity=.75*max(.2,1-f.t*.4)}
  okB.material.color.set(o?o.renk:'#ffffff')
  cam.updateMatrixWorld();const p=d.top,ty=Math.tan(cam.fov*pi/360)/cam.zoom,tx_=ty*cam.aspect
  iv.set(p.x,p.y+.5+.05*sin(n*6),p.z).applyMatrix4(cam.matrixWorldInverse);const u=-iv.z,nx=iv.x/(max(u,.01)*tx_),ny=iv.y/(max(u,.01)*ty);let a=0
  if(u>.3&&abs(nx)<.94&&ny<.74&&ny>-.68)ok.scale.setScalar(max(.13,u*ty*.062))
  else{ // kenar: arkadaki top aşağı yarıdan gösterilir
   let ux=u>.3?nx*tx_:iv.x,uy=u>.3?ny*ty:-abs(u)*.6-.01;const l=hypot(ux,uy)||1;ux/=l;uy/=l;a=atan2(ux,-uy);const k=min(.88*tx_/(abs(ux)||1e-6),(uy>0?.6:.42)*ty/(abs(uy)||1e-6));iv.set(ux*k,uy*k,-1);ok.scale.setScalar(ty*.13)}
  ok.visible=!o?.ben||a!==0;ok.position.copy(cam.localToWorld(iv));kok.worldToLocal(ok.position);ok.quaternion.copy(cam.quaternion).multiply(iq.setFromAxisAngle(iz,a))
 }
 return {kare,g}
}
// serbest topun yere (ya da h yüksekliğine) ineceği yer ve kalan süre
export function dusecek(p,v,G,h,zemin=0){const y=p.y-h-zemin,D=v.y*v.y+2*G*y;if(D<0)return null;const t=(v.y+Math.sqrt(D))/G;return t>.22&&t<4?{x:p.x+v.x*t,y:zemin+.02,z:p.z+v.z*t,t}:null}
