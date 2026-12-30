import * as T from './three.js'
import {ball,stick,join,paint} from './gcan.js'
// ═══════════════ v72 etkinlikte elde duran eşya: taş, nal, posta kutusu, ateş böceği kavanozu ═══════════════
// Duruşu avatar2 kurar (elPose). fight.el={k,w,n,h}: k tür, w kurulma 0–1 (kutuda kaç paket, kavanozda doluluk), n atış sayacı, h elde mi
const {PI:pi,sin,cos}=Math,mat=(o)=>new T.MeshStandardMaterial(o),kutuG=()=>{const g=(w,h,d,x,y,z,c)=>paint(new T.BoxGeometry(w,h,d).translate(x,y,z),c);return join([g(.4,.27,.31,0,0,0,'#c4965a'),g(.404,.274,.055,0,0,0,'#e6d2a4'),g(.12,.004,.085,.11,.137,.075,'#f6f3ea'),g(.07,.0045,.01,.11,.1375,.06,'#3a3a3a'),g(.07,.0045,.01,.11,.1375,.085,'#3a3a3a')])}
let KG=null;export const kutuMesh=()=>{const m=new T.Mesh(KG||=kutuG(),kutuMesh.m||=mat({vertexColors:true,roughness:.88}));m.castShadow=m.receiveShadow=true;m.userData.noStream=1;return m}
export function eldeEsya(k){
 const g=new T.Group(),ekle=(geo,m)=>{const q=new T.Mesh(geo,m);q.castShadow=true;q.userData.noStream=1;/* gizliyken eski yerinde uzak sayılıp ayıklanmasın */g.add(q);return q};g.userData.set=()=>{}
 if(k==='masa'||k==='bow')return g
 // ev işleri: sarma kâğıdı ve tütün, tava ile yumurta, spatula, sabun
 if(k==='kagit'){const m=ekle(new T.CylinderGeometry(.013,.013,.078,12,1,true,pi*.55,pi*.9+.35).rotateZ(pi/2),mat({color:'#f7f4ea',roughness:.9,side:T.DoubleSide}));m.position.y=.006;ekle(new T.CapsuleGeometry(.0062,.058,3,8).rotateZ(pi/2),mat({color:'#7a4f24',roughness:1}));return g}
 if(k==='tava'){ekle(new T.LatheGeometry([[0,0],[.092,0],[.112,.034],[.116,.034],[.096,-.006],[0,-.006]].map(p=>new T.Vector2(...p)),28),mat({color:'#24262a',roughness:.5,metalness:.55,side:T.DoubleSide}));const s=ekle(new T.CylinderGeometry(.0095,.012,.17,8).rotateZ(pi/2),mat({color:'#1a1a1c',roughness:.7}));s.position.set(-.195,.034,0);s.rotation.z=-.10
  for(const [x,z,r] of [[-.034,.012,.036],[.036,-.014,.033]]){const a=ekle(new T.SphereGeometry(r,16,8),mat({color:'#fbf8ef',roughness:.45}));a.scale.y=.10;a.position.set(x,.003,z);const b=ekle(new T.SphereGeometry(.0125,12,8),mat({color:'#f2a31b',roughness:.3}));b.scale.y=.62;b.position.set(x,.008,z)}return g}
 if(k==='spatula'){ekle(join([stick(0,.03,0,0,-.13,0,.006,.0045,'#2a2a2c',6),paint(new T.BoxGeometry(.05,.066,.0035).translate(0,-.16,0),'#b9bec4')]),mat({vertexColors:true,roughness:.4,metalness:.4}));return g}
 if(k==='avucsu'){const m=ekle(new T.SphereGeometry(.036,16,8),mat({color:'#a9dcf2',roughness:.05,transparent:true,opacity:.72}));m.scale.set(1.15,.38,1);return g}
 if(k==='sabun'){const m=ekle(new T.CapsuleGeometry(.02,.035,4,12).rotateZ(pi/2),mat({color:'#f3b7c6',roughness:.35}));m.scale.y=.75;return g}
 if(k==='tas'){const m=ekle(new T.SphereGeometry(.055,14,10),mat({color:'#6d7278',roughness:.6}));m.scale.y=.4}
 else if(k==='nal'){const s=new T.Shape();s.absarc(0,0,.085,-1,pi+1,false);s.absarc(0,0,.058,pi+1,-1,true);ekle(new T.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1,curveSegments:18}).translate(0,-.07,-.007),mat({color:'#6f757c',metalness:.85,roughness:.38}))}
 else if(k==='kutu'){const a=kutuMesh(),b=kutuMesh();b.scale.setScalar(.78);b.position.set(.02,.24,0);b.rotation.y=.22;g.add(a,b);g.userData.set=w=>{b.visible=w>1}}
 else if(k==='balta'){ // odun baltası: alt el sapın dibinde, baş +y ucunda, ağız +z'ye bakar
  const s=new T.Shape();s.moveTo(-.045,-.035);s.lineTo(-.045,.035);s.lineTo(.045,.04);s.quadraticCurveTo(.10,.05,.135,.085);s.quadraticCurveTo(.165,0,.135,-.085);s.quadraticCurveTo(.10,-.05,.045,-.04);const bas=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelSize:.004,bevelThickness:.006,bevelSegments:1,curveSegments:8}).translate(0,0,-.015),p=bas.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)*Math.max(.12,1-Math.max(0,p.getX(i)-.02)*7.2));bas.rotateY(-pi/2).translate(0,.70,0);bas.computeVertexNormals()
  ekle(bas,mat({color:'#8d949b',metalness:.8,roughness:.35}));ekle(join([stick(0,-.06,0,0,.36,.012,.019,.016,'#a8743f',8),stick(0,.36,.012,0,.735,0,.016,.019,'#a8743f',8),stick(0,-.075,-.004,0,-.05,0,.024,.021,'#8a5a2c',8)]),mat({vertexColors:true,roughness:.7}))}
 else if(k==='ok'){const f=(a,c)=>paint(new T.BoxGeometry(.034,.0012,.036).translate(0,0,-.062).rotateZ(a),c);ekle(join([stick(0,0,.035,0,0,.085,.0028,.0008,'#d9dde0',6),stick(0,0,-.02,0,0,.035,.0056,.0062,'#b9a05a',8),stick(0,0,-.075,0,0,-.02,.0024,.0028,'#2a2a2e',6),f(0,'#d3261c'),f(pi/2,'#d3261c')]),mat({vertexColors:true,roughness:.45,metalness:.2}))}
 else if(k==='ahize'){ // ankesör ahizesi: +y kulak ucu, +z yüze bakar
  const u=y=>paint(new T.CylinderGeometry(.027,.030,.034,18).rotateX(pi/2).translate(0,y,.020),'#1a1a1c');ekle(join([paint(new T.CapsuleGeometry(.014,.15,5,12).translate(0,0,-.008),'#1a1a1c'),u(.088),u(-.088),paint(new T.CylinderGeometry(.019,.019,.004,16).rotateX(pi/2).translate(0,.088,.038),'#5a5a60'),paint(new T.CylinderGeometry(.019,.019,.004,16).rotateX(pi/2).translate(0,-.088,.038),'#5a5a60')]),mat({vertexColors:true,roughness:.35}))}
 else if(k==='uku'){ // ukulele: sap +y yönünde, teller +z'ye bakar, başlangıç noktası gövdenin ortası
  const top=(r,y,c,d=.052,z=0)=>paint(new T.CylinderGeometry(r,r,d,28).rotateX(pi/2).translate(0,y,z),c),kt=(w,h,d,x,y,z,c)=>paint(new T.BoxGeometry(w,h,d).translate(x,y,z),c),L=[top(.092,-.03,'#8a4f24'),top(.070,.075,'#8a4f24'),top(.086,-.03,'#c98a4a',.054),top(.064,.075,'#c98a4a',.054),top(.026,.045,'#2a1710',.0555),kt(.034,.25,.018,0,.255,.020,'#5b3218'),kt(.05,.075,.014,0,.415,.016,'#5b3218'),kt(.06,.012,.010,0,-.065,.031,'#3a2114')]
  for(let i=0;i<4;i++)L.push(kt(.0014,.44,.0014,-.0105+i*.007,.155,.0325,'#f4efe2'));for(let i=0;i<9;i++)L.push(kt(.034,.0018,.002,0,.155+i*.024,.0295,'#d8c9a0'));for(const x of [-.03,.03])for(const y of [.395,.43])L.push(kt(.016,.010,.010,x,y,.016,'#e8e2d2'))
  ekle(join(L),mat({vertexColors:true,roughness:.42}))}
 else if(k==='kavanoz'){ // kavanoz: cam gövde, kapak, içinde toplandıkça çoğalan ışıklar
  ekle(new T.CylinderGeometry(.058,.055,.135,20,1,true),new T.MeshStandardMaterial({color:'#cfe9ee',transparent:true,opacity:.26,roughness:.08,side:T.DoubleSide,depthWrite:false})).castShadow=false
  ekle(join([paint(new T.CylinderGeometry(.056,.056,.008,20).translate(0,-.066,0),'#a9c4c8'),paint(new T.CylinderGeometry(.061,.061,.026,20).translate(0,.078,0),'#b5793a'),paint(new T.TorusGeometry(.059,.004,6,20).rotateX(pi/2).translate(0,.062,0),'#dcebee')]),mat({vertexColors:true,roughness:.4,metalness:.2}))
  const I=[],m=new T.MeshBasicMaterial({color:new T.Color(1.9,2.6,.5)}),G=new T.SphereGeometry(.0085,8,6);for(let i=0;i<14;i++){const q=new T.Mesh(G,m);q.visible=false;q.userData.noStream=1;g.add(q);I.push(q)}
  g.userData.set=(w,t)=>{const n=Math.ceil(w*14);I.forEach((q,i)=>{q.visible=i<n&&sin(t*2.3+i*1.9)>-.55;const a=t*(.7+i%3*.35)+i*2.4;q.position.set(cos(a)*.032,-.045+.1*((i*.618+.06*sin(t*1.3+i))%1),sin(a*1.1)*.032)})}
 }
 return g
}
