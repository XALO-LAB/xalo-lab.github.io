// Kartal salon TV'sinin konsolu. Kaset = başka bir adreste duran web oyunu; dosyası bizde değil, sahibinin sitesinden açılır.
// Yeni kaset: KASETLER'e bir satır. Oyunun sitesi başka sitede gösterilmeye izin vermeli (X-Frame-Options / frame-ancestors olmamalı).
// Oyun ayrı kaynakta ve sandbox içinde çalışır: hesabımıza, kayıtlarımıza erişemez; biz de onun tuşlarını ve skorunu göremeyiz.
//   otur    → kamera TV'ye yanaşır, oyun ekranın tam üstüne oturur, tuşlar ona gider. Bizim çizim durur, ekran kartı oyuna kalır.
//   kalk    → oyun ekran dışına alınır: tarayıcı ekran dışındaki yabancı çerçeveye kare vermez, yani olduğu yerde donar.
//   çıkar   → çerçeve silinir, bellek boşalır.
// Odada: net 'konsol_<pid>' = kaset kimliği, oynadığı sürece. Ötekiler TV'de kimin oynadığını görür, oyunun görüntüsünü değil.
import * as T from './three.js'
import {net} from './net.js'
import {yaziGelince} from './assets.js'
const {min,max,tan,PI}=Math
export const KASETLER=[{id:'breakpoint',ad:'Break Point',kimden:'Taşolab',adres:'https://breakpoint.tasolab.co/',renk:'#dff24a',zemin:'#0a1626'}]
const TV={x:-8.56,y:1.86,z:4,w:3.94,h:3.94*9/16},ACI=45,YER=[-8.2,.616,5.02]

export function makeKonsol(ctx){
 const {A,box,group,mesh,batch,cam,notify,ses,sakin}=ctx,kaset=KASETLER[0]
 let cerceve=null,acik=false,t=0,yerlesti=false,kare_=0,sonKutu='',yukT=0
 const bas=new T.Vector3(),basQ=new T.Quaternion(),hedef=new T.Vector3(),hedefQ=new T.Quaternion().setFromEuler(new T.Euler(0,PI/2,0));let basFov=50

 // ── konsol, kolları ve takılı kaset (TV ünitesinin üstünde)
 const g=group(A,...YER),dolu=group(g),b=(x,y,z,w,h,d,c,r=0)=>box(x,y,z,w,h,d,c,r,dolu)
 b(0,.032,0,.27,.05,.36,'#24272e',.012);b(0,.062,0,.25,.012,.34,'#30343d',.005)
 b(.128,.034,0,.018,.012,.3,'#121419');b(-.03,.082,0,.032,.05,.17,kaset.renk,.004);b(-.013,.086,0,.004,.03,.13,kaset.zemin)
 for(const s of [-1,1]){const z=s*.055+.33;b(.05,.018,z,.075,.03,.07,'#30343d',.012);for(const k of [-1,1])b(.074,.016,z+k*.036,.09,.028,.028,'#24272e',.012);for(const k of [-1,1])b(.045,.037,z+k*.017,.014,.014,.014,'#121419',.004)}
 batch(dolu)
 const lamba=new T.MeshBasicMaterial({color:'#5a5f69',toneMapped:false}),l=mesh(new T.BoxGeometry(.004,.006,.03),lamba,.138,.034,-.12,g);l.castShadow=false

 // ── TV'deki duran görüntü: biri oynarken ya da oyun yarım kalmışken
 const tuval=document.createElement('canvas');tuval.width=1280;tuval.height=720
 const c=tuval.getContext('2d'),doku=new T.CanvasTexture(tuval);doku.colorSpace=T.SRGBColorSpace
 const afis=mesh(new T.PlaneGeometry(TV.w,TV.h),new T.MeshBasicMaterial({map:doku,toneMapped:false}),TV.x+.008,TV.y,TV.z,A)
 afis.rotation.y=PI/2;afis.castShadow=afis.receiveShadow=false;afis.visible=false
 let yazi=null
 function ciz(alt){
  c.fillStyle=kaset.zemin;c.fillRect(0,0,1280,720)
  // kort çizgileri: karşıdan, ufka doğru daralan
  c.strokeStyle='#ffffff26';c.lineWidth=5;c.beginPath()
  for(const [x1,y1,x2,y2] of [[120,720,430,430],[1160,720,850,430],[430,430,850,430],[250,600,1030,600],[640,600,640,430]]){c.moveTo(x1,y1);c.lineTo(x2,y2)}c.stroke()
  c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#fff';c.font='800 132px Outfit, sans-serif';c.fillText(kaset.ad,640,300)
  c.fillStyle=kaset.renk;c.font='600 50px Outfit, sans-serif';c.fillText(alt,640,384,1120);doku.needsUpdate=true
 }
 const oynayanlar=()=>{if(!net.odada)return [];const L=[],K=net.room()?.players;for(const [k,v] of net.kv)if(k.startsWith('konsol_')&&v===kaset.id){const p=k.slice(7);if(p!==net.pid&&K?.has(p))L.push(K.get(p)?.name||'Biri')}return L}
 function tazele(){
  const L=oynayanlar(),y=acik?'Açılıyor':L.length?L.join(', ')+' oynuyor':cerceve?'Yarım kaldı':''
  if(y===yazi)return;yazi=y;afis.visible=!!y;lamba.color.set(y?kaset.renk:'#5a5f69');if(y)ciz(y)
 }
 yaziGelince(()=>{if(yazi)ciz(yazi)})
 net.on('kv',a=>{if(a?.startsWith?.('konsol_'))tazele()});net.on('_closed',tazele);setInterval(tazele,1000) // odaya sonradan giren ilk hali olaysız alır
 net.on('_left',p=>{if(net.host&&net.kv.has('konsol_'+p))net.koy('konsol_'+p,null);tazele()})
 const bildir=v=>{if(net.odada)net.koy('konsol_'+net.pid,v)}

 // ── çerçeve ve alt şerit
 const kat=document.createElement('div');kat.id='konsol';kat.hidden=true
 kat.innerHTML='<div class="kSerit"><span></span><button type="button" data-k="kalk">Kalk</button><button type="button" data-k="cikar">Oyunu kapat</button></div>'
 const yuva=document.createElement('div');yuva.id='konsolEkran';document.body.append(yuva,kat)
 kat.querySelector('span').textContent=kaset.ad+' · '+kaset.kimden
 // Çerçeve yüklenirken verilen odak, sayfası gelince boşa düşer; o an önce bırakmak gerekir. Başka zaman bırakma: arada basılan tuş kaybolur
 const odak=yeni=>{if(!acik||!yerlesti||!cerceve)return;if(yeni===true)cerceve.blur();else if(document.activeElement===cerceve)return;cerceve.focus({preventScroll:true})}
 kat.addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.k;if(k==='kalk')ctx.don();else if(k==='cikar'){ctx.don();kapat()}else odak()})
 addEventListener('focus',()=>setTimeout(odak,0)) // boşluğa tık ya da sekmeye dönüş
 function yukle(){
  if(cerceve)return
  const f=cerceve=document.createElement('iframe');f.title=kaset.ad
  f.sandbox='allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock';f.allow='autoplay; gamepad; fullscreen';f.referrerPolicy='strict-origin-when-cross-origin'
  clearTimeout(yukT);yukT=setTimeout(()=>{if(cerceve===f)notify(kaset.ad+' yanıt vermiyor.',4000)},20000)
  f.onload=()=>{clearTimeout(yukT);odak(true)};f.src=kaset.adres;yuva.append(f)
 }
 function kapat(){clearTimeout(yukT);cerceve?.remove();cerceve=null;tazele()}
 function kutu(){ // panelin ekrandaki yeri: kamera panele dik baktığı için düz dikdörtgen
  const a=new T.Vector3(TV.x,TV.y+TV.h/2,TV.z+TV.w/2).project(cam),e=new T.Vector3(TV.x,TV.y-TV.h/2,TV.z-TV.w/2).project(cam)
  const x=(a.x+1)/2*innerWidth,y=(1-a.y)/2*innerHeight,w=(e.x-a.x)/2*innerWidth,h=(a.y-e.y)/2*innerHeight,s=[x,y,w,h].map(Math.round).join()
  if(s===sonKutu)return;sonKutu=s;const [X,Y,W,H]=s.split(',');Object.assign(yuva.style,{left:X+'px',top:Y+'px',width:W+'px',height:H+'px'})
 }
 return {
  get acik(){return acik},
  /** görüntü duruyor mu: ekran yerleştikten sonra bizim sahneyi çizmeye gerek yok */
  dur:()=>acik&&yerlesti&&kare_>4,
  otur(){
   if(acik)return;acik=true;t=0;yerlesti=false;kare_=0;sonKutu=''
   bas.copy(cam.position);basQ.copy(cam.quaternion);basFov=cam.fov
   kat.hidden=false;ses(.12);bildir(kaset.id);tazele()
  },
  /** sayfa konsoldan ayrıldı (kalkma, ölüm, ışınlanma: hepsi buradan geçer) */
  birak(){
   if(!acik)return;acik=yerlesti=false;kat.hidden=true;yuva.classList.remove('acik')
   if(document.activeElement===cerceve)cerceve.blur();ses(1);bildir(null);tazele()
  },
  boyut(){kare_=0},
  kamera(cam,dt){
   if(!acik)return false
   const k=tan(ACI*PI/360),d=max(TV.h/2/k/.86,TV.w/2/(k*cam.aspect)/.95)
   hedef.set(TV.x+d,TV.y-d*k*.05,TV.z) // biraz aşağıdan: TV yukarı kayar, altta şeride yer kalır
   t=min(1,t+dt/(sakin()?.01:.65));const e=t*t*(3-2*t)
   cam.position.lerpVectors(bas,hedef,e);cam.quaternion.slerpQuaternions(basQ,hedefQ,e);cam.fov=basFov+(ACI-basFov)*e;cam.updateProjectionMatrix();cam.updateMatrixWorld()
   if(t>=1){kutu();kare_++;if(!yerlesti){yerlesti=true;yukle();yuva.classList.add('acik');odak()}}
   return true
  },
  yakin:P=>P.z>0&&P.z<8&&P.x<TV.x+3.75&&P.x>TV.x&&Math.abs(P.z-TV.z)<3.05,
  yer:{x:YER[0],y:YER[1]+.05,z:YER[2],r:.3}
 }
}
