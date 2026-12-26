
// ═══════════════ v16 harita: dönen küçük harita, keşif sisi, büyük harita (B) ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi,atan2,floor}=Math
export function map(ctx,{W,F,H,O}){
 const {icon,notify,bank,store,scores}=ctx,SX=F.SX,SZ=F.SZ,X0=F.X0,Z0=F.Z0,K=2,CS=4,N=SX/CS,NZ=SZ/CS,LIME='#d4ff1e',CREAM='#f3ecd8'
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 // ── arazi resmi: gölgeli yükselti, eş yükselti çizgileri, patikalar, yapılar
 const base=mk(SX*K,SZ*K);{const g=base.getContext('2d'),n=SX,nz=SZ,small=mk(n,nz),q=small.getContext('2d'),im=q.createImageData(n,nz),{o,S:MS,S2:MZ}=F.mask.userData
  for(let j=0;j<nz;j++)for(let i=0;i<n;i++){const x=X0+i+.5,z=Z0+j+.5,h=F.ground(x,z),sl=(F.ground(x+1.4,z)-F.ground(x-1.4,z))*.55+(F.ground(x,z+1.4)-F.ground(x,z-1.4))*.55,m=(min(MZ-1,floor(j*MZ/nz))*MS+min(MS-1,floor(i*MS/n)))*4,can=o[m+3]/255,gr=o[m+1]/255,pa=o[m]/255,gv=o[m+2]/255,ct=abs(((h+200)%2)-1)>.93?1:0,l=1-max(-.4,min(.4,sl))
   let r=30+18*(1-can),G=58+34*(1-can),b=38+14*(1-can);const mix=(a,k)=>{r+=(a[0]-r)*k;G+=(a[1]-G)*k;b+=(a[2]-b)*k};if(x>57){const f=F.fieldAt(x,z),t=f.t;mix(f.b<1.4?[96,104,54]:t<.3?[206,172,86]:t<.5?[134,98,66]:t<.72?[104,146,62]:t<.86?[186,164,104]:[128,152,82],.92)}mix([92,136,62],gr*.85);mix([214,190,140],min(1,pa*.95));mix([168,162,150],gv);if(F.lakeQ(x,z)<1.0)mix([46,122,150],1);r*=l;G*=l;b*=l;if(ct&&F.lakeQ(x,z)>1){r+=16;G+=20;b+=14}
   const k=(j*n+i)*4;im.data[k]=r;im.data[k+1]=G;im.data[k+2]=b;im.data[k+3]=255}
  q.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(small,0,0,SX*K,SZ*K)
  const X=v=>(v-X0)*K,Z=v=>(v-Z0)*K,R=(r,f)=>{g.fillStyle=f;g.fillRect(X(r.x0),Z(r.z0),(r.x1-r.x0)*K,(r.z1-r.z0)*K)},h=H.HOUSE;g.strokeStyle='#f3ecd8';g.lineWidth=1.6;g.strokeRect(X(F.OUT.x0),Z(F.OUT.z0),(F.OUT.x1-F.OUT.x0)*K,(F.OUT.z1-F.OUT.z0)*K);g.strokeStyle='#f0a09c';g.beginPath();g.moveTo(X(F.PLOT.x1),Z(F.PLOT.z0));g.lineTo(X(F.PLOT.x1),Z(F.PLOT.z1));g.stroke();R(H.DECK,'#eceeea');R(h,'#fdfdfb');R({x0:h.w,x1:h.x1,z0:h.z0,z1:h.f},'#f3d3cc');R({x0:h.s,x1:h.x1,z0:h.f,z1:h.z1},'#f3d3cc');R(H.POOL_L,'#43c3e0');R(F.COURT,'#5f8f86');g.strokeStyle='#ffffffb0';g.lineWidth=1;{const p=W.foot?.pitch;if(p){g.strokeRect(X(p.x-p.hl),Z(p.z-p.hw),p.hl*2*K,p.hw*2*K);g.beginPath();g.moveTo(X(p.x),Z(p.z-p.hw));g.lineTo(X(p.x),Z(p.z+p.hw));g.stroke()}}R({x0:F.RANGE.x1-6,x1:F.RANGE.x1-2,z0:F.RANGE.z0+2,z1:F.RANGE.z1-2},'#7a4b2c');for(const [x,z] of F.VILLAGE)R({x0:x-4,x1:x+4,z0:z-3,z1:z+3},'#b5563a')}
 // ── keşif sisi
 const fog=mk(SX,SZ),fg=fog.getContext('2d');fg.fillStyle='#0c130f';fg.fillRect(0,0,SX,SZ);const seen=new Uint8Array(N*NZ)
 const open=(x,z,r=25)=>{const a=(x-X0),b=(z-Z0),q=fg.createRadialGradient(a,b,r*.55,a,b,r);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');fg.globalCompositeOperation='destination-out';fg.fillStyle=q;fg.beginPath();fg.arc(a,b,r,0,7);fg.fill()}
 try{const s=atob(store.d.fog18||'');for(let i=0;i<s.length;i++)for(let k=0;k<8;k++)if(s.charCodeAt(i)>>k&1){const j=i*8+k;if(j<N*NZ){seen[j]=1;open((j%N+.5)*CS+X0,(floor(j/N)+.5)*CS+Z0)}}}catch{}
 open(0,0,38);open(34,2,34);let dirtyFog=0
 const saveFog=()=>{let s='';for(let i=0;i<N*NZ;i+=8){let b=0;for(let k=0;k<8;k++)if(seen[i+k])b|=1<<k;s+=String.fromCharCode(b)}store.d.fog18=btoa(s);store.save()}
 const found=new Set(store.d.poi||['ev','park']);if(!found.size){found.add('ev');found.add('park')}
 const reveal=(x,z,r)=>{open(x,z,r);const k=r*.86;for(let j=0;j<NZ;j++)for(let i=0;i<N;i++){const a=(i+.5)*CS+X0,b=(j+.5)*CS+Z0;if(hypot(a-x,b-z)<k)seen[j*N+i]=1}saveFog()}
 ctx.revealMap=reveal;ctx.bigMap=v=>toggle(v)
 // simgeler
 const img={},pic=(n,col=CREAM)=>{const k=n+col;if(!img[k]){const i=new Image();i.src='data:image/svg+xml;utf8,'+encodeURIComponent(icon(n).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'));img[k]=i}return img[k]}
 const el=document.createElement('div');el.id='gmap';el.innerHTML='<canvas></canvas><div class="gmI"><b></b><span></span></div>';document.body.append(el);const cv=el.firstChild,cx=cv.getContext('2d'),nm=el.querySelector('b'),sb=el.querySelector('span')
 const big=document.createElement('div');big.id='gbig';big.innerHTML='<div class="gbT"><b>Gönen</b><span></span></div><canvas></canvas><div class="gbF"><kbd>M</kbd> Kapat</div>';document.body.append(big);const bv=big.querySelector('canvas'),bx=bv.getContext('2d'),bs=big.querySelector('span')
 let D=0,R=0,openB=false,acc=0,toastT=0,lastC=0
 let en=0,enN=0;const size=()=>{if(!en||--enN<0){en=cv.clientWidth||180;enN=45}const d=min(2,devicePixelRatio||1),w=en;if(cv.width!==Math.round(w*d)){cv.width=cv.height=Math.round(w*d)}D=d;R=cv.width/2}
 const badge=(g,x,y,r,ic,col,bg='#0b0b0de0')=>{g.fillStyle=bg;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=r*.13;g.strokeStyle=col;g.stroke();const i=pic(ic,col);if(i.complete&&i.naturalWidth)g.drawImage(i,x-r*.62,y-r*.62,r*1.24,r*1.24)}
 const arrow=(g,x,y,a,s)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-s);g.lineTo(s*.7,s*.8);g.lineTo(0,s*.42);g.lineTo(-s*.7,s*.8);g.closePath();g.fillStyle=LIME;g.fill();g.lineWidth=s*.2;g.strokeStyle='#0b0b0d';g.stroke();g.restore()}
 const visible=k=>found.has(k)||store.d.tam
 function mini(c){size();const z=(c.pace>7?1.05:1.5)*D*(en/180),yaw=c.yaw,ca=cos(yaw),sa=sin(yaw),g=cx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,R*2,R*2);g.save();g.beginPath();g.arc(R,R,R-3*D,0,7);g.clip();g.fillStyle='#0c130f';g.fillRect(0,0,R*2,R*2)
  g.translate(R,R*1.12);g.rotate(yaw);g.scale(z,z);g.translate(-c.x,-c.z);g.drawImage(base,X0,Z0,SX,SZ);if(!store.d.tam)g.drawImage(fog,X0,Z0,SX,SZ);g.restore()
  const pr=(x,y)=>{const dx=(x-c.x)*z,dy=(y-c.z)*z;return [R+dx*ca-dy*sa,R*1.12+dx*sa+dy*ca]},rim=R-14*D
  const put=(x,y,ic,col,edge,rr=9)=>{let [a,b]=pr(x,y);const d=hypot(a-R,b-R);if(d>rim){if(!edge)return;a=R+(a-R)/d*rim;b=R+(b-R)/d*rim}badge(g,a,b,rr*D,ic,col)}
  for(const [k,p] of Object.entries(F.POI)){if(k==='ev')continue;if(visible(k))put(p.x,p.z,p.ic,CREAM,false);else if(hypot(p.x-c.x,p.z-c.z)<95)put(p.x,p.z,'circle-help','#ffcf4a',false)}
  if(W.poi)for(const q of W.poi.cones)if(!q.got&&hypot(q.x-c.x,q.z-c.z)<26)put(q.x,q.z,'sparkles','#ffc93a',false,7)
  for(const d of W.etk?.L||[])if(hypot(d.x-c.x,d.z-c.z)<75)put(d.x,d.z,d.ic,LIME,false,8)
  if(W.olay)put(W.olay.x,W.olay.z,W.olay.ic,'#ff9a3a',true,10)
  for(const a of W.wild?.all||[]){const d=hypot(a.x-c.x,a.z-c.z);if(d>62||a===W.riding||a.st==='dead')continue;const w=a.k==='Wolf';if(w&&W.wild.pack.st!=='hunt'&&d>24)continue;const [u,v]=pr(a.x,a.z);if(hypot(u-R,v-R)>rim)continue;g.fillStyle=w?'#ff3b5c':a.S.tame?'#ffe2a8':'#ffffffc0';g.beginPath();g.arc(u,v,(w?3.4:2.2)*D,0,7);g.fill()}
  for(const v of (W.mapOthers||W.others)?.()||[])put(v[0]-O.x,v[2]-O.z,'user',LIME,true,8);if(W.sahte)put(W.sahte[0],W.sahte[1],'user',LIME,true,8)
  if(hypot(c.x-12,c.z)>40)put(-3,-6,'house',LIME,true,10);if(W.dolmusYer&&hypot(c.x-W.dolmusYer[0],c.z-W.dolmusYer[1])>5)put(...W.dolmusYer,'gamepad-2',CREAM,true,9)
  arrow(g,R,R*1.12,W.riding?W.wild.R.hd*-1+pi+yaw:yaw-(ctx.hero.rotation.y),8*D)
  g.lineWidth=3*D;g.strokeStyle='#0b0b0dd0';g.beginPath();g.arc(R,R,R-2*D,0,7);g.stroke();g.lineWidth=1.4*D;g.strokeStyle='#f3ecd855';g.beginPath();g.arc(R,R,R-4*D,0,7);g.stroke()
  g.font='900 '+12*D+'px Outfit,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const [t,a] of [['K',0],['D',pi/2],['G',pi],['B',-pi/2]]){const q=a+yaw,x=R+sin(q)*(R-11*D),y=R-cos(q)*(R-11*D);g.lineWidth=3.5*D;g.strokeStyle='#0b0b0dcc';g.strokeText(t,x,y);g.fillStyle=t==='K'?LIME:CREAM;g.fillText(t,x,y)}
 }
 function full(c){const d=min(2,devicePixelRatio||1),w=bv.clientWidth;if(!w)return;if(bv.width!==Math.round(w*d)){bv.width=Math.round(w*d);bv.height=Math.round(w*d*SZ/SX)}const g=bx,k=bv.width/SX;g.setTransform(1,0,0,1,0,0);g.fillStyle='#0c130f';g.fillRect(0,0,bv.width,bv.height);g.drawImage(base,0,0,bv.width,bv.height);if(!store.d.tam)g.drawImage(fog,0,0,bv.width,bv.height)
  const X=v=>(v-X0)*k,Z=v=>(v-Z0)*k;g.textAlign='center';g.textBaseline='top';for(const [n,p] of Object.entries(F.POI)){if(n==='park')continue;if(!visible(n))continue;badge(g,X(p.x),Z(p.z),13*d,p.ic,n==='ev'?LIME:CREAM);g.font='800 '+13*d+'px Outfit,sans-serif';g.lineWidth=4*d;g.strokeStyle='#0b0b0dd0';g.strokeText(p.n,X(p.x),Z(p.z)+17*d);g.fillStyle=n==='ev'?LIME:CREAM;g.fillText(p.n,X(p.x),Z(p.z)+17*d)}
  for(const a of W.wild?.all||[])if(a.k==='Cow'&&visible('mera')){g.fillStyle='#ffe2a8';g.beginPath();g.arc(X(a.x),Z(a.z),3*d,0,7);g.fill()}
  arrow(g,X(c.x),Z(c.z),-(ctx.hero.rotation.y),13*d);let n=0;for(let i=0;i<N*NZ;i++)n+=seen[i];bs.textContent='Keşif %'+(store.d.tam?100:min(100,Math.round(n/(N*NZ)*100/.82)))+' · Kozalak '+(store.d.cones||[]).length+'/'+(W.poi?.cones.length||12)}
 big.addEventListener('pointerdown',()=>toggle(false));el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){e.stopPropagation();toggle(true)}})
 const toggle=v=>{openB=v??!openB;big.classList.toggle('on',openB)}
 return {name:'harita',toggle,get open(){return openB},found,
  world(on){if(!on){el.classList.remove('on');toggle0()}},
  update(dt,c){if(document.body.classList.contains('sakli')){el.classList.remove('on','found');if(openB)toggle0();return}const on=c.page==='play'&&!ctx.photo?.()&&ctx.GS.map!==false;el.classList.toggle('on',on);if(c.page!=='play'&&openB)toggle0()
   const i=floor((c.x-X0)/CS),j=floor((c.z-Z0)/CS),k=j*N+i;if(i>=0&&j>=0&&i<N&&j<NZ&&k!==lastC){lastC=k;let nw=false;for(let v=-6;v<=6;v++)for(let u=-6;u<=6;u++){const a=i+u,b=j+v;if(a<0||b<0||a>=N||b>=NZ||u*u+v*v>40)continue;const q=b*N+a;if(!seen[q]){seen[q]=1;nw=true}}if(nw){open(c.x,c.z,26);dirtyFog=dirtyFog||6}}
   if(dirtyFog>0){dirtyFog-=dt;if(dirtyFog<=0){dirtyFog=0;saveFog()}}
   for(const [n,p] of Object.entries(F.POI))if(!found.has(n)&&hypot(p.x-c.x,p.z-c.z)<(n==='gol'?34:n==='mera'?33:n==='koy'?46:n==='poligon'?13:15)&&c.page==='play'){found.add(n);store.d.poi=[...found];store.save();nm.textContent=p.n;sb.textContent='Keşfedildi · '+(found.size-2)+' / '+(Object.keys(F.POI).length-2);toastT=4.2;el.classList.add('found');bank.play('jingles_NES11',{vol:.28});try{ctx.account().coins(15)?.catch?.(()=>{})}catch{}}
   if(toastT>0){toastT-=dt;if(toastT<=0)el.classList.remove('found')}else{const d=hypot(c.x+3,c.z+6),t=d>48?'Ev '+Math.round(d)+' m':'',n=(store.d.cones||[]).length,u=n?'Kozalak '+n+'/'+W.poi.cones.length:'';if(nm.textContent!==t)nm.textContent=t;if(sb.textContent!==u)sb.textContent=u}
   acc+=dt;if(acc>.06){acc=0;if(on)mini(c);if(openB)full(c)}
   if(on&&!store.d.mapTip){store.d.mapTip=1;store.save();setTimeout(()=>notify('M · Harita. Gezdikçe açılır.',3200),2500)}
  }}
 function toggle0(){openB=false;big.classList.remove('on')}
}

