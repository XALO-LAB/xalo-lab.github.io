import * as T from './three.js'
// ═══════════════ v43 masanın ortak hareket dili ═══════════════
// uçuş (el değiştirdi), konma (yerleşti), mühür (sonuç kesin), halka (burası önemli), titreme (sert vuruş).
// Hepsi 3B sahnede, en çok 60 parça. "Hareketi azalt" açıksa uçuş yerine yerinde solma, titreme yok.
const {sin,min,max,PI:pi,exp,random:rnd}=Math,az=()=>!!window.gsettings?.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches
const hizli=k=>1-(1-k)**3
export function masaFx(root,ses){
 const L=[],halkaG=new T.RingGeometry(.86,1,48).rotateX(-pi/2),bez=(c)=>new T.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,toneMapped:false})
 const tozT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.5,'#fff8');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 let sars_=0
 const koy=(o,t,adim,{dl=0,son,ses:s}={})=>{if(L.length>60)bitir(L[0]);o.visible=false;root.add(o);L.push({o,t,dl,adim,son,s,y:0});return o}
 const bitir=e=>{const i=L.indexOf(e);if(i>=0)L.splice(i,1);e.o.removeFromParent();for(const m of [e.o.material].flat())if(m){if(m.userData.sil)m.map?.dispose();m.dispose()}e.son?.()}
 const F={
  // a → b yay çizerek uçan resim. s: boy (m)
  ses(n,o){ses(n,o)},
  uc(tex,a,b,{t=.5,dl=0,yay=.09,s=.05,son,rate=1,sesi='kartkay',oran=1}={}){const m=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.renderOrder=30;const yavas=az();koy(m,yavas?.25:t,k=>{const e=k<.5?2*k*k:1-(2-2*k)**2/2;yavas?m.position.set(b.x,b.y,b.z):m.position.set(a.x+(b.x-a.x)*e,a.y+(b.y-a.y)*e+sin(pi*k)*yay,a.z+(b.z-a.z)*e);const q=s*(k<.15?.4+k*4:k>.85?1-(k-.85)*2.6:1);m.scale.set(q*oran,q,1);m.material.opacity=yavas?sin(pi*k):1},{dl,son,ses:sesi&&(()=>ses(sesi,{vol:.35,rate}))});return m},
  halka(x,y,z,renk='#fff27a',{r0=.02,r1=.09,t=.45,dl=0,o=.9}={}){const m=new T.Mesh(halkaG,bez(renk));m.renderOrder=6;return koy(m,t,k=>{m.position.set(x,y,z);m.scale.setScalar(r0+(r1-r0)*hizli(k));m.material.opacity=o*(1-k)},{dl})},
  // konma tozu
  toz(x,y,z,renk='#efe4c8',{n=6,dl=0,s=.018}={}){F.halka(x,y+.002,z,renk,{r0:.012,r1:.045,t:.32,o:.55,dl});if(az())return;for(let i=0;i<n;i++){const a=i/n*pi*2+rnd(),m=new T.Sprite(new T.SpriteMaterial({map:tozT,color:renk,transparent:true,depthWrite:false,opacity:.5}));koy(m,.42+rnd()*.15,k=>{const e=hizli(k);m.position.set(x+sin(a)*.034*e,y+.004+.012*e,z+Math.cos(a)*.034*e);m.scale.setScalar(s*(.5+k));m.material.opacity=.5*(1-k)},{dl})}},
  duman(x,y,z,renk='#dcd6cc',{n=5,dl=0}={}){if(az())return;for(let i=0;i<n;i++){const m=new T.Sprite(new T.SpriteMaterial({map:tozT,color:renk,transparent:true,depthWrite:false}));const a=rnd()*6;koy(m,.8,k=>{m.position.set(x+sin(a)*.008*k,y+.055*k,z+Math.cos(a)*.008*k);m.scale.setScalar(.012+.03*k);m.material.opacity=.65*sin(pi*min(1,k*1.4))*(k<.72?1:max(0,(1-k)/.28))},{dl:dl+i*.09})}},
  // mühür: büyükten oturan yazı. zemin verilirse levhalı
  muhur(yazi,x,y,z,{renk='#ffffff',zemin='#0b0b0d',t=1.1,dl=0,boy=.05,sesi='',vur=0,yuksel=0,git=null}={}){const c=document.createElement('canvas'),g=c.getContext('2d'),f='900 88px Outfit, Arial';g.font=f;const w=Math.ceil(g.measureText(yazi).width)+(zemin?72:24);c.width=w;c.height=128;g.font=f;g.textAlign='center';g.textBaseline='middle';if(zemin){g.fillStyle=zemin;g.beginPath();g.roundRect(3,3,w-6,122,30);g.fill()}else{g.lineWidth=16;g.lineJoin='round';g.strokeStyle='#0b0b0d';g.strokeText(yazi,w/2,68)}g.fillStyle=renk;g.fillText(yazi,w/2,68)
   const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const m=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.material.userData.sil=1;m.renderOrder=40;const T0=.22/t;return koy(m,t,k=>{const e=k<T0?1.6-.6*hizli(k/T0):1;const u=git?max(0,(k-.5)/.5)**2:0;m.position.set(git?x+(git.x-x)*u:x,(git?y+(git.y-y)*u:y)+yuksel*k,git?z+(git.z-z)*u:z);m.scale.set(boy*e*w/128,boy*e,1);m.material.opacity=k<T0?k/T0:k>.8?(1-k)/.2:1},{dl,ses:()=>{if(sesi)ses(sesi,{vol:.45});if(vur)F.titre(vur)}})},
  // a → b giden parça (kart, fiş). a ve b {x,y,z,r,s}; don tur sayısı, sol sonunda kaybolur
  git(o,a,b,{t=.45,dl=0,yay=.08,don=0,son,sesi='',rate=1}={}){const G=new T.Group();G.add(o);const y=az()?0:yay;return koy(G,t,k=>{const e=1-(1-k)**2.4,s=(a.s||1)+((b.s||1)-(a.s||1))*e;G.position.set(a.x+(b.x-a.x)*e,(a.y||.01)+((b.y||.01)-(a.y||.01))*e+sin(pi*e)*y,a.z+(b.z-a.z)*e);G.rotation.y=(a.r||0)+Math.atan2(sin((b.r||0)-(a.r||0)),Math.cos((b.r||0)-(a.r||0)))*e+don*pi*2*(az()?0:e);G.scale.setScalar(s)},{dl,son,ses:sesi&&(()=>ses(sesi,{vol:.35,rate}))})},
  // iki nokta arasında ince ışık
  cizgi(a,b,renk,{y=.02,t=.9,dl=0,w=.007}={}){const d=Math.hypot(b.x-a.x,b.z-a.z),m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-pi/2),bez(renk));m.renderOrder=7;m.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);return koy(m,t,k=>{const e=min(1,k*3.2);m.position.set(a.x+(b.x-a.x)*e/2,y,a.z+(b.z-a.z)*e/2);m.scale.set(w,1,d*e);m.material.opacity=k<.7?.95:(1-k)/.3},{dl})},
  // su sütunu
  su(x,y,z,s=.06,{dl=0}={}){F.halka(x,y,z,'#eaf6fb',{r0:s*.2,r1:s*.9,t:.7,dl});F.halka(x,y,z,'#eaf6fb',{r0:s*.1,r1:s*.6,t:.8,dl:dl+.2});if(az())return;for(let i=0;i<9;i++){const m=new T.Sprite(new T.SpriteMaterial({map:tozT,color:'#eef9ff',transparent:true,depthWrite:false})),a=i*2.4,r=s*(.05+.18*rnd()),h=s*(1.9-i*.13);koy(m,.75,k=>{const u=4*k*(1-k);m.position.set(x+sin(a)*r*(1+k),y+h*u,z+Math.cos(a)*r*(1+k));m.scale.setScalar(s*(.24+.3*k));m.material.opacity=.85*(1-k*k)},{dl:dl+i*.012})}},
  // patlama: parlama, kıvılcım, duman
  patla(x,y,z,s=.06,{dl=0,vur=.004}={}){const p=new T.Sprite(new T.SpriteMaterial({map:tozT,color:'#fff3c4',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));koy(p,.22,k=>{p.position.set(x,y+s*.3,z);p.scale.setScalar(s*(1.2+2.2*hizli(k)));p.material.opacity=1-k},{dl,ses:()=>{if(vur)F.titre(vur)}});F.halka(x,y+.002,z,'#ff8a3a',{r0:s*.2,r1:s*1.1,t:.45,dl});if(az())return;for(let i=0;i<12;i++){const m=new T.Sprite(new T.SpriteMaterial({map:tozT,color:i%3?'#ffb13a':'#ff5a2a',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})),a=i*2.4,r=s*(.5+rnd()*.7),h=s*(.8+rnd());koy(m,.45+rnd()*.25,k=>{const e=hizli(k);m.position.set(x+sin(a)*r*e,y+h*4*k*(1-k)*.8+s*.1,z+Math.cos(a)*r*e);m.scale.setScalar(s*.17*(1-k*.6));m.material.opacity=1-k*k},{dl})}F.duman(x,y+s*.2,z,'#4a4642',{n:3,dl:dl+.12})},
  // süzülen model: fn(k) çağıranın işi
  adim(o,t,fn,s){return koy(o,t,fn,s)},
  titre(k=.003){if(!az())sars_=max(sars_,k)},
  get sars(){return sars_},
  update(dt){sars_*=exp(-dt*9);if(sars_<1e-4)sars_=0;for(const e of [...L]){if(e.dl>0){e.dl-=dt;continue}if(!e.o.visible){e.o.visible=true;e.s&&e.s()}e.y+=dt;const k=min(1,e.y/e.t);e.adim(k);if(k>=1)bitir(e)}},
  temizle(){for(const e of [...L]){e.son=null;bitir(e)}sars_=0},get n(){return L.length},az}
 return F}
