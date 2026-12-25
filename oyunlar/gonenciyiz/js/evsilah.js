import * as T from './three.js'
// ═══════════════ v24 silahlar Kartal’da ═══════════════
// Gönen’deki atış poligon dünyasına bağlı (grange.js). Burada dünya dairenin kendisi: engeli hit() söyler, iz ve kovan sahneye eklenir.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd}=Math
export function evSilah({root,cam,bank,chaos,shake,kick,slow,aiming,yaw,hit,canli,onShot,fired}){
 const tel=new T.CylinderGeometry(.006,.006,1,5).translate(0,.5,0),mat=(c,o)=>new T.MeshBasicMaterial({color:new T.Color(...c),transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),izM=mat([3,2.2,1.1],.85),IZ={isik:mat([.5,3,1.2],.95),kopuk:new T.MeshBasicMaterial({color:'#ff8a2a'})}
 const kovG=new T.CylinderGeometry(.0055,.0055,.022,8),kovM=new T.MeshStandardMaterial({color:'#c9973a',metalness:.9,roughness:.3}),fisG=new T.CylinderGeometry(.0095,.0095,.062,10),fisM=new T.MeshStandardMaterial({color:'#b3261c',roughness:.5})
 const delikM=new T.MeshBasicMaterial({color:'#15110d',transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),delikG=new T.CircleGeometry(.022,12)
 const izler=[],kovan=[],delik=[];let rec=0
 const isik=new T.PointLight('#ffb45a',0,9,2);root.add(isik)
 const at=(p,n,f)=>{for(let i=0;i<n;i++)f(i,p)}
 function parla(m,d,buyuk){isik.position.copy(m).addScaledVector(d,.3);isik.intensity=buyuk?34:20;chaos.sparks.emit(m.x+d.x*.2,m.y+d.y*.2,m.z+d.z*.2,0,0,0,{color:'#fff1c0',s:buyuk?.46:.3,life:.05,g:0,d:0})}
 function iz(a,b,S){const d=b.clone().sub(a),L=d.length()||1,m=new T.Mesh(tel,IZ[S.soft]||izM);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(L));m.position.copy(a);m.scale.y=.001;root.add(m);izler.push({m,a:a.clone(),b:b.clone(),t:0,L,n:S.soft?3:S.kick>1.5?9:6.5})}
 function delikAc(p,x,z){const m=new T.Mesh(delikG,delikM);m.position.copy(p);m.lookAt(p.x+x,p.y,p.z+z);root.add(m);delik.push(m);if(delik.length>50)delik.shift().removeFromParent()}
 // bir mermi yolu
 function yol(o,d,namlu,S,top,ilk){
  const far=60,atla=o.distanceTo(namlu)*.9,bas=hit.bolge(namlu);let D=far,ne=null
  for(let q=atla;q<far;q+=q<14?.05:.2){ne=hit(o.x+d.x*q,o.y+d.y*q,o.z+d.z*q,bas);if(ne){D=q;break}}
  let A=null;for(const f of canli){const k=f(o,d,A?A.D:D);if(k&&(!A||k.D<A.D))A=k}
  const govde=chaos.rayBodies(o,d,A?A.D:D),p=o.clone().addScaledVector(d,govde?govde.D:A?A.D:D),k=S.pel>1?.4:1;top.uc.push(p)
  if(ilk||S.pel>1&&rnd()<.5)iz(namlu,p,S)
  if(govde){if(!top.govde){top.govde=1;chaos.shoot(govde,d,min(7,1.6+S.dmg*.06*(S.pel>1?3:1)),p)}return}
  if(A){const g=top.A.get(A.hit)||top.A.set(A.hit,{n:0}).get(A.hit);g.n+=S.dmg*(S.pel>1?max(.35,1-A.D/32):1);at(p,16*k,i=>chaos.bits.emit(p.x,p.y,p.z,(rnd()-.5)*2.6-d.x,rnd()*2.4,(rnd()-.5)*2.6-d.z,{color:i%3?'#d8cdb8':'#8a7a60',s:.022,life:.9,g:4,d:1.6,flutter:2}));return}
  if(!ne)return
  at(p,14*k,i=>chaos.bits.emit(p.x,p.y+.02,p.z,(rnd()-.5)*2-d.x*2,(ne==='tavan'?-1:1)*(.6+rnd()*2),(rnd()-.5)*2-d.z*2,{color:i%2?'#e6dfd0':'#b9ae9a',s:.03,life:.7,g:9,d:.5}))
  if(ne==='duvar'){chaos.spark(p,9*k);const g=p.clone().addScaledVector(d,-.06),x=!hit(p.x,g.y,g.z,bas);delikAc(g.set(x?g.x:p.x,p.y,x?p.z:g.z),x?0:-Math.sign(d.x),x?-Math.sign(d.z):0)}
  if(ilk)bank.play(ne==='yer'?'impact_wood_medium':'impact_plate_light',{vol:min(.5,5/D)})
 }
 return {
  fire(e,namlu,S){
   const o=cam.position.clone(),d0=cam.getWorldDirection(new T.Vector3()),buyuk=S.kick>1.5,top={uc:[],A:new Map(),govde:0},nis=aiming()?.55:S.cat==='k'?14:S.pel>1?1.15:2.1,sp=S.sp*(1+rec*(S.auto?2.2:3.2)*(S.pel>1?.2:1))*nis
   bank.play(S.snd,{vol:S.soft==='isik'?.3:buyuk?.95:S.kick<.7?.72:.84,rate:S.soft==='isik'?1.9:1,jitter:.03});rec=min(1,rec+(S.auto?.16:.42)+S.kick*.06);kick(.0125*S.kick*(aiming()?.8:1)+.006,(rnd()-.5)*.011*S.kick);shake(min(.5,.09+S.kick*.1))
   if(!S.soft){at(namlu,buyuk?22:10,i=>chaos.sparks.emit(namlu.x+d0.x*.15,namlu.y+d0.y*.15,namlu.z+d0.z*.15,d0.x*(4+rnd()*8)+(rnd()-.5)*2.4,d0.y*6+(rnd()-.5)*2.4,d0.z*(4+rnd()*8)+(rnd()-.5)*2.4,{color:i%3?'#ffd27a':'#fff',s:.05,life:.09+rnd()*.05,g:0,d:7}));at(namlu,S.auto?3:7,()=>chaos.bits.emit(namlu.x+d0.x*.3,namlu.y,namlu.z+d0.z*.3,d0.x+(rnd()-.5)*.5,.4+rnd()*.4,d0.z+(rnd()-.5)*.5,{color:'#c9c9c9',s:.1,life:1.1,g:-.3,d:2.2,fade:1.6}));parla(namlu,d0,buyuk)}
   if(!S.soft&&S.cat!=='r'&&e.kind!=='tufek'&&e.kind!=='g_s5'){const m=new T.Mesh(S.pel>1?fisG:kovG,S.pel>1?fisM:kovM),y=yaw();m.position.copy(namlu).addScaledVector(d0,S.geo.m[1]);root.add(m);kovan.push({m,v:new T.Vector3(cos(y)*(1.6+rnd()),1.8+rnd(),-sin(y)*(1.6+rnd())),t:0});if(kovan.length>40)kovan.shift().m.removeFromParent();if(!S.auto||rnd()<.35)setTimeout(()=>bank.play('shell',{vol:.22}),420)}
   const u=new T.Vector3(0,1,0).cross(d0).normalize(),v=d0.clone().cross(u)
   for(let i=0;i<S.pel;i++){const a=rnd()*6.283,r=S.pel>1?S.sp*Math.sqrt(rnd())*(aiming()?.8:1.1):sp*rnd();yol(o,d0.clone().addScaledVector(u,cos(a)*r).addScaledVector(v,sin(a)*r).normalize(),namlu,S,top,i===0)}
   for(const [f,g] of top.A){f(min(240,g.n),d0);slow(.03)}
   if(top.A.size||top.govde)onShot();fired(e.kind,namlu,top.uc)
  },
  // başka oyuncunun atışı
  remote(o,uc,S){const a=new T.Vector3(...o);uc.forEach((q,i)=>{const b=new T.Vector3(...q);if(!i&&!S.soft)parla(a,b.clone().sub(a).normalize(),S.kick>1.5);iz(a,b,S);chaos.spark(b,7)})},
  step(dt){
   rec=max(0,rec-dt*2.2);isik.intensity=isik.intensity<.05?0:isik.intensity*Math.exp(-dt*34)
   for(let i=izler.length-1;i>=0;i--){const q=izler[i];q.t+=dt*260;const h=min(q.L,q.t),k=max(0,q.t-q.n);if(k>=q.L){q.m.removeFromParent();izler.splice(i,1);continue}q.m.position.copy(q.a).lerp(q.b,k/max(.01,q.L));q.m.scale.y=max(.001,h-k)}
   for(let i=kovan.length-1;i>=0;i--){const q=kovan[i],p=q.m.position;q.t+=dt;q.v.y-=9.8*dt;p.addScaledVector(q.v,dt);q.m.rotation.x+=dt*(p.y>.02?18:0);if(p.y<.012){p.y=.012;q.v.multiplyScalar(.35);q.v.y=abs(q.v.y)*.5}if(q.t>6){q.m.removeFromParent();kovan.splice(i,1)}}
  }}
}
