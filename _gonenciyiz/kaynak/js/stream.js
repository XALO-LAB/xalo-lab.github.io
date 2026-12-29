
import * as T from './three.js'
import {dk} from './dokun.js'
// ═══════════════ v6 büyük dünya altyapısı ═══════════════
// 1) Kayıt: ağlar bir listede durur, her kare yalnız bir bölümü yeniden değerlendirilir (zaman dilimli). Ekranda 1 pikselden küçük kalan nesneler katman 0'dan çıkarılır (detay ayıklama),
//    uzaktaki nesnelerin gölge düşürmesi kapanır (gölge mesafesi). Sonradan yüklenen parçalar (Gönen) 12 saniyede bir taranıp eklenir.
// 2) Yükleme ekranı: ilerleme, ipuçları, shader ön derleme (compileAsync) ile ilk karede takılma olmaz.
// 3) F3 geliştirici paneli: fps, kare süresi, çizim çağrısı, üçgen, ayıklanan nesne, bellek.
// Yeri, dönüşü, ölçeği ve bağlı olduğu nesne değişmeyenin dünya matrisi yeniden kurulmaz (sahnede 8 bin nesne var, çoğu durur)
// Not, matrisi gerçekten kuran updateMatrix'te tutulur: lookAt ve getWorldPosition matrisi ara değerlerle kurar. Not başka yerde tutulunca
// yerinde duran kamera (oyun masası) bir kare eski, bir kare yeni yöne bakıyordu
{const O3=T.Object3D.prototype,asil=O3.updateMatrixWorld,kur=O3.updateMatrix
 O3.updateMatrix=function(){
  kur.call(this)
  const p=this.position,q=this.quaternion,s=this.scale,k=this._trs||(this._trs=new Float64Array(10));k[0]=p.x;k[1]=p.y;k[2]=p.z;k[3]=q.x;k[4]=q.y;k[5]=q.z;k[6]=q.w;k[7]=s.x;k[8]=s.y;k[9]=s.z
 }
 O3.updateMatrixWorld=function(f){
  if(this.matrixAutoUpdate){
   const p=this.position,q=this.quaternion,s=this.scale,c=this._trs
   if(c&&this._ust===this.parent&&c[0]===p.x&&c[1]===p.y&&c[2]===p.z&&c[3]===q.x&&c[4]===q.y&&c[5]===q.z&&c[6]===q.w&&c[7]===s.x&&c[8]===s.y&&c[9]===s.z){
    this.matrixAutoUpdate=false;try{asil.call(this,f)}finally{this.matrixAutoUpdate=true}
    return
   }
   this._ust=this.parent
  }
  asil.call(this,f)
 }}
export function makeStreamer(renderer,scene,cam){
 const all=[],kayitli=new WeakSet(),son=new T.Vector3(),gpu=(()=>{try{const g=renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch{return ''}})()
 let yuk=0,tara=0 // yuk: 0 rahat, 1 zorda. Zorda kaldıkça ekranda küçük görünen nesne daha erken elenir
 const sphere=new T.Sphere(),v=new T.Vector3()
 let culled=0,shadowOff=0,cursor=0,registered=false
 function register(root,{shadowRange=70,minPx=1.1,ic=null}={}){
  root.updateMatrixWorld(true)
  root.traverse(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.userData.noStream||!o.frustumCulled||kayitli.has(o))return
   const g=o.geometry;if(!g)return
   if(!g.boundingSphere)g.computeBoundingSphere()
   sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)
   if(!isFinite(sphere.radius)||!(g.boundingSphere.radius>0)||sphere.radius>400)return
   kayitli.add(o)
   const e={o,ic:!!ic?.(sphere.center.x,sphere.center.z,sphere.center.y)&&sphere.radius<2.5,cast:o.castShadow,shadowRange,minPx,off:false,noShadow:false}
   all.push(e)
  })
  return all.length
 }
 function refresh(e,focal){
  e.o.updateWorldMatrix(false,false)
  v.copy(e.o.geometry.boundingSphere.center).applyMatrix4(e.o.matrixWorld)
  const d=Math.max(.1,v.distanceTo(cam.position)),px=e.o.geometry.boundingSphere.radius*e.o.matrixWorld.getMaxScaleOnAxis()/d*focal
  const esik=e.minPx*(1+yuk*2.4)*(e.ic&&!iceride?3:1),off=px<(e.off?esik*1.15:esik)
  if(off!==e.off){e.off=off;if(off){e.o.layers.disable(0);culled++}else{e.o.layers.enable(0);culled--}}
  const ns=d-px*d/focal>e.shadowRange
  if(e.cast&&ns!==e.noShadow){e.noShadow=ns;e.o.castShadow=!ns;shadowOff+=ns?1:-1}
 }
 let iceride=false,icMi=null
 const kayit=()=>register(scene,{ic:icMi})
 function update(dt=.016){
  if(!registered||!all.length)return
  if((tara-=dt)<0){tara=12;kayit()}
  // eşik ekran yüksekliğine göredir: çözünürlük ölçeği düşünce uzaktaki nesne erken kaybolmaz
  const focal=720/(2*Math.tan(cam.fov*Math.PI/360)),sicrama=son.distanceToSquared(cam.position)>225;son.copy(cam.position)
  iceride=!!icMi?.(cam.position.x,cam.position.z,cam.position.y)
  let n=sicrama?all.length:Math.min(all.length,400)
  while(n-->0&&all.length){cursor=(cursor+1)%all.length;const e=all[cursor]
   if(!e.o.parent){if(e.off){e.o.layers.enable(0);culled--}if(e.noShadow){e.o.castShadow=true;shadowOff--}kayitli.delete(e.o);all[cursor]=all[all.length-1];all.pop();continue}
   refresh(e,focal)}
 }
 function init(){if(registered)return;registered=true;register(scene)}
 // ── geliştirici paneli
 const dev=document.createElement('pre');dev.id='devHud';dev.hidden=true;document.body.append(dev)
 let frames=0,acc=0,fps=0,worst=0,li={calls:0,tri:0,pts:0}
 renderer.info.autoReset=false
 function stats(dt){
  frames++;acc+=dt;worst=Math.max(worst,dt)
  {const r=renderer.info.render;li={calls:r.calls,tri:r.triangles,pts:r.points};renderer.info.reset()}
  if(acc>=.5){fps=frames/acc;frames=0;acc=0
   if(!dev.hidden){const i=renderer.info,m=performance.memory
    dev.textContent=`GÖNENCİYİZ · geliştirici\n${gpu.replace(/^ANGLE \(|Direct3D.*$/g,'').slice(0,60)}\nfps ${fps.toFixed(0)}  en kötü ${(worst*1000).toFixed(1)} ms\nçizim ${li.calls}  üçgen ${(li.tri/1000).toFixed(0)}k  nokta ${li.pts}\ngeometri ${i.memory.geometries}  doku ${i.memory.textures}  program ${i.programs?.length||0}\nakış: ${all.length} nesne · ayıklanan ${culled} · gölgesiz ${shadowOff}\n${m?'js yığın '+(m.usedJSHeapSize/1048576).toFixed(0)+' MB':''}\nWebGL2 ${renderer.capabilities.isWebGL2?'evet':'hayır'} · maks doku ${renderer.capabilities.maxTextureSize} · aniz. ${renderer.capabilities.getMaxAnisotropy()}`}
   worst=0}
 }
 return {register,update,init,stats,gpu,ekle(ic){icMi=ic;tara=0},get yuk(){return yuk},set yuk(v){yuk=Math.max(0,Math.min(1,v))},toggleDev(){dev.hidden=!dev.hidden;return !dev.hidden},get culled(){return culled}}
}
const TIPS=['Potanın altında savunan doğru anda zıplarsa smaç bloklanır.','Smaca giderken bir daha tıkla: turnikeye çevirirsin.','Kameriyedeki masada poker ve batak oynanır.','Bahçe kapısının dışındaki tahtada sekiz etkinlik yazar.','Gün doğarken terasın korkuluğuna bakan bir martı görürse yiyeceğini hazır etsin.','Gece ikiden sonra taş çembere yavaş yürü. Feneri kapat.','Gökten inen sandığı ilk varan açar.','Suya yatık atılan taş daha çok seker.','Oyuncak sandığında dört yeni top var.','Terasın korkuluğundan atla: 34 kat aşağıda üç havuz var.','Havada toparlanınca dönüş hızlanır, düzleşince yavaşlar.','Mahzene kadroyla inilir: tank tutar, ADC vurur, şifacı ayakta tutar.','Şifacı düşeni uzaktan kaldırabilir.','Köydeki evlerin kapısı açık. Kahvede çay var.','Ormanda sincap görürsen koşma, ağaca kaçar.','Q çarkında PvP: botlarla ya da odadakilerle maç kur.','Silah yarışında her öldürme sıradaki silahı verir. Son silah tava.','Maçta kırmızı halka can, sarı halka silah verir.','Ormanda üç kapı aşağı iner: mahzen, kristal mağara, eski maden.','Mahzende anahtarı bul, kilitli odadan in. Beşinci katta kral bekler.','Çatlak duvara üç kez vur.','İskelet şövalyenin kalkanı önden gelen darbeyi keser. Arkasına geç.','Seyir kulesinin tepesinden göle tel iner.','Ormandaki ankesör çalarsa aç.','Canavar Alice sersemken vur: hasar yarım kat artar.','Alice sıçrayınca halkanın üstünden atla.','Terlik fırlatıp yerden geri alabilirsin.','Muz kabuğunu koşarken ezme. Ya da ez.','Nokta tuşuyla kendini yere bırak. Keçiler bunu sever.','Gece havai fişek patlat: Boğaz’a yansır.','Sarhoşken dart atmak cesaret ister.','F2 ile rozetlerine bak.','Ctrl ile eğil. Kısa basarsan eğik kalırsın.','I ile yeteneklerine bak; yaptıkça gelişirsin.','Alice Gönen’e taşındı. Onu aç bırakma.','Üçüncü zıplama geri takladır.','Sağ tık basılı: nişan al.','Sapan basketbol topunu da vurur.','Gönen’de seyir kulesi haritanın bir kısmını açar.','Poligonun arka duvarında 23 silah asılı.','Balkondaki hoparlörlere YouTube bağlantısı verebilirsin.','Arka koridordaki merdiven havuz dairesine iner.','Kutu piramidini tek seferde yık: STRIKE!','Yağmurda teras göl olur, birikintilerde gök yansır.','Fırtınada şimşeği say: ışıktan sonra gürültü gelir.','Su tabancası kutuları iter.','Duşta suyu yeşilde tut, ılık ılık.','Tuvaleti tıkarsan pompala!']
export function makeLoader(el){
 el.innerHTML=`<div class="ldIn"><div class="ldLogo"><span>Gönenciyiz</span><b>Kartal · İstMarina</b><em>v22</em></div><div class="ldBar"><i></i></div><div class="ldStep">Dünya kuruluyor…</div><div class="ldTip"></div></div>`
 const bar=el.querySelector('.ldBar i'),step=el.querySelector('.ldStep'),tip=el.querySelector('.ldTip')
 let p=0,target=.15,shown=TIPS[Math.floor(Math.random()*TIPS.length)],done=false,tipT=0
 tip.textContent='İpucu · '+dk(shown)
 const tick=()=>{if(done)return;p+=(target-p)*.08;bar.style.transform=`scaleX(${p})`;tipT++;if(tipT%240===0){shown=TIPS[Math.floor(Math.random()*TIPS.length)];tip.textContent='İpucu · '+dk(shown)}requestAnimationFrame(tick)}
 tick()
 return {
  set(t,text){target=Math.max(target,t);if(text)step.textContent=text},
  async finish(renderer,scene,cam){
   if(done)return
   this.set(.6,'Gölgelendiriciler derleniyor…')
   await new Promise(r=>setTimeout(r,30));try{renderer.compile(scene,cam)}catch{}
   this.set(.92,'Fizik dünyası ısınıyor…')
   await new Promise(r=>setTimeout(r,250))
   this.set(1,'Hazır');await new Promise(r=>setTimeout(r,300))
   done=true;el.classList.add('ldOut');setTimeout(()=>el.hidden=true,900)
  }
 }
}

