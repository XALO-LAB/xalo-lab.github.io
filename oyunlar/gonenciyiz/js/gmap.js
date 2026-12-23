
// ═══════════════ v16 harita: dönen küçük harita, keşif sisi, büyük harita (B) ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi,atan2,floor}=Math
export function map(ctx,{W,F,H,O}){
 const {icon,notify,bank,store,scores}=ctx,S=F.SIZE,HS=S/2,K=2,N=130,CS=S/N,LIME='#d4ff1e',CREAM='#f3ecd8'
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
 // ── arazi resmi: gölgeli yükselti, eş yükselti çizgileri, patikalar, yapılar
 const base=mk(S*K,S*K);{const g=base.getContext('2d'),n=S*K/2,small=mk(n,n),q=small.getContext('2d'),im=q.createImageData(n,n),{o,S:MS}=F.mask.userData
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=-HS+(i+.5)*S/n,z=-HS+(j+.5)*S/n,h=F.ground(x,z),sl=(F.ground(x+1.4,z)-F.ground(x-1.4,z))*.55+(F.ground(x,z+1.4)-F.ground(x,z-1.4))*.55,m=(min(MS-1,floor(j*MS/n))*MS+min(MS-1,floor(i*MS/n)))*4,can=o[m+3]/255,gr=o[m+1]/255,pa=o[m]/255,gv=o[m+2]/255,ct=abs(((h+200)%2)-1)>.93?1:0,l=1-max(-.4,min(.4,sl))
   let r=30+18*(1-can),G=58+34*(1-can),b=38+14*(1-can);const mix=(a,k)=>{r+=(a[0]-r)*k;G+=(a[1]-G)*k;b+=(a[2]-b)*k};mix([92,136,62],gr*.85);mix([214,190,140],min(1,pa*.95));mix([168,162,150],gv);if(F.lakeQ(x,z)<1.0)mix([46,122,150],1);r*=l;G*=l;b*=l;if(ct&&F.lakeQ(x,z)>1){r+=16;G+=20;b+=14}
   const k=(j*n+i)*4;im.data[k]=r;im.data[k+1]=G;im.data[k+2]=b;im.data[k+3]=255}
  q.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(small,0,0,S*K,S*K)
  const X=v=>(v+HS)*K,R=(a,b,c,d,f)=>{g.fillStyle=f;g.fillRect(X(a),X(c),(b-a)*K,(d-c)*K)};const h=H.HOUSE;g.fillStyle='#e9dfc8';g.strokeStyle='#e9dfc8';g.lineWidth=1.6;g.strokeRect(X(F.PLOT.x0),X(F.PLOT.z0),(F.PLOT.x1-F.PLOT.x0)*K,(F.PLOT.z1-F.PLOT.z0)*K);R(h.x0,h.x1,h.z0,h.z1,'#b5563a');R(-9.9,h.x1,h.z0,-9.35,'#8f3f2a');R(H.POOL_L.x0,H.POOL_L.x1,H.POOL_L.z0,H.POOL_L.z1,'#43c3e0');g.strokeStyle='#ffffffb0';g.lineWidth=1;g.strokeRect(X(-17),X(-.8),34*K,16.4*K);g.beginPath();g.moveTo(X(0),X(-.8));g.lineTo(X(0),X(15.6));g.stroke();R(-37,-33.6,-10,10,'#7a4b2c')}
 // ── keşif sisi
 const fog=mk(S,S),fg=fog.getContext('2d');fg.fillStyle='#0c130f';fg.fillRect(0,0,S,S);const seen=new Uint8Array(N*N)
 const open=(x,z,r=25)=>{const a=(x+HS),b=(z+HS),q=fg.createRadialGradient(a,b,r*.55,a,b,r);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');fg.globalCompositeOperation='destination-out';fg.fillStyle=q;fg.beginPath();fg.arc(a,b,r,0,7);fg.fill()}
 try{const s=atob(store.d.fog||'');for(let i=0;i<s.length;i++)for(let k=0;k<8;k++)if(s.charCodeAt(i)>>k&1){const j=i*8+k;if(j<N*N){seen[j]=1;open((j%N+.5)*CS-HS,(floor(j/N)+.5)*CS-HS)}}}catch{}
 open(0,0,46);open(39,0,30);let dirtyFog=0
 const saveFog=()=>{let s='';for(let i=0;i<N*N;i+=8){let b=0;for(let k=0;k<8;k++)if(seen[i+k])b|=1<<k;s+=String.fromCharCode(b)}store.d.fog=btoa(s);store.save()}
 const found=new Set(store.d.poi||['ev','park']);if(!found.size){found.add('ev');found.add('park')}
 // simgeler
 const img={},pic=(n,col=CREAM)=>{const k=n+col;if(!img[k]){const i=new Image();i.src='data:image/svg+xml;utf8,'+encodeURIComponent(icon(n).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="none" stroke="'+col+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'));img[k]=i}return img[k]}
 const el=document.createElement('div');el.id='gmap';el.innerHTML='<canvas></canvas><div class="gmI"><b></b><span></span></div>';document.body.append(el);const cv=el.firstChild,cx=cv.getContext('2d'),nm=el.querySelector('b'),sb=el.querySelector('span')
 const big=document.createElement('div');big.id='gbig';big.innerHTML='<div class="gbT"><b>Gönen</b><span></span></div><canvas></canvas><div class="gbF"><kbd>B</kbd> Kapat</div>';document.body.append(big);const bv=big.querySelector('canvas'),bx=bv.getContext('2d'),bs=big.querySelector('span')
 let D=0,R=0,openB=false,acc=0,toastT=0,lastC=0
 const size=()=>{const d=min(2,devicePixelRatio||1),w=cv.clientWidth||180;if(cv.width!==Math.round(w*d)){cv.width=cv.height=Math.round(w*d)}D=d;R=cv.width/2}
 const badge=(g,x,y,r,ic,col,bg='#0b0b0de0')=>{g.fillStyle=bg;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=r*.13;g.strokeStyle=col;g.stroke();const i=pic(ic,col);if(i.complete&&i.naturalWidth)g.drawImage(i,x-r*.62,y-r*.62,r*1.24,r*1.24)}
 const arrow=(g,x,y,a,s)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-s);g.lineTo(s*.7,s*.8);g.lineTo(0,s*.42);g.lineTo(-s*.7,s*.8);g.closePath();g.fillStyle=LIME;g.fill();g.lineWidth=s*.2;g.strokeStyle='#0b0b0d';g.stroke();g.restore()}
 const visible=k=>found.has(k)||store.d.all
 function mini(c){size();const z=(c.pace>7?1.05:1.5)*D*(cv.clientWidth/180),yaw=c.yaw,ca=cos(yaw),sa=sin(yaw),g=cx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,R*2,R*2);g.save();g.beginPath();g.arc(R,R,R-3*D,0,7);g.clip();g.fillStyle='#0c130f';g.fillRect(0,0,R*2,R*2)
  g.translate(R,R*1.12);g.rotate(yaw);g.scale(z,z);g.translate(-c.x,-c.z);g.drawImage(base,-HS,-HS,S,S);if(!store.d.all)g.drawImage(fog,-HS,-HS,S,S);g.restore()
  const pr=(x,y)=>{const dx=(x-c.x)*z,dy=(y-c.z)*z;return [R+dx*ca-dy*sa,R*1.12+dx*sa+dy*ca]},rim=R-14*D
  const put=(x,y,ic,col,edge,rr=9)=>{let [a,b]=pr(x,y);const d=hypot(a-R,b-R);if(d>rim){if(!edge)return;a=R+(a-R)/d*rim;b=R+(b-R)/d*rim}badge(g,a,b,rr*D,ic,col)}
  for(const [k,p] of Object.entries(F.POI)){if(k==='ev')continue;if(visible(k))put(p.x,p.z,p.ic,CREAM,false);else if(hypot(p.x-c.x,p.z-c.z)<95)put(p.x,p.z,'circle-help','#ffcf4a',false)}
  if(W.poi)for(const q of W.poi.cones)if(!q.got&&hypot(q.x-c.x,q.z-c.z)<26)put(q.x,q.z,'sparkles','#ffc93a',false,7)
  for(const a of W.wild?.all||[]){const d=hypot(a.x-c.x,a.z-c.z);if(d>62||a===W.riding||a.st==='dead')continue;const w=a.k==='Wolf';if(w&&W.wild.pack.st!=='hunt'&&d>24)continue;const [u,v]=pr(a.x,a.z);if(hypot(u-R,v-R)>rim)continue;g.fillStyle=w?'#ff3b5c':a.S.tame?'#ffe2a8':'#ffffffc0';g.beginPath();g.arc(u,v,(w?3.4:2.2)*D,0,7);g.fill()}
  for(const v of W.others?.()||[])put(v[0]-O.x,v[2]-O.z,'user',LIME,true,8)
  if(hypot(c.x,c.z)>34)put(0,-10,'house',LIME,true,10)
  arrow(g,R,R*1.12,W.riding?W.wild.R.hd*-1+pi+yaw:yaw-(ctx.hero.rotation.y),8*D)
  g.lineWidth=3*D;g.strokeStyle='#0b0b0dd0';g.beginPath();g.arc(R,R,R-2*D,0,7);g.stroke();g.lineWidth=1.4*D;g.strokeStyle='#f3ecd855';g.beginPath();g.arc(R,R,R-4*D,0,7);g.stroke()
  g.font='900 '+12*D+'px Outfit,sans-serif';g.textAlign='center';g.textBaseline='middle';for(const [t,a] of [['K',0],['D',pi/2],['G',pi],['B',-pi/2]]){const q=a+yaw,x=R+sin(q)*(R-11*D),y=R-cos(q)*(R-11*D);g.lineWidth=3.5*D;g.strokeStyle='#0b0b0dcc';g.strokeText(t,x,y);g.fillStyle=t==='K'?LIME:CREAM;g.fillText(t,x,y)}
 }
 function full(c){const d=min(2,devicePixelRatio||1),w=bv.clientWidth;if(!w)return;if(bv.width!==Math.round(w*d))bv.width=bv.height=Math.round(w*d);const g=bx,k=bv.width/S;g.setTransform(1,0,0,1,0,0);g.fillStyle='#0c130f';g.fillRect(0,0,bv.width,bv.width);g.drawImage(base,0,0,bv.width,bv.width);if(!store.d.all)g.drawImage(fog,0,0,bv.width,bv.width)
  const X=v=>(v+HS)*k;g.textAlign='center';g.textBaseline='top';for(const [n,p] of Object.entries(F.POI)){if(n==='park')continue;if(!visible(n))continue;badge(g,X(p.x),X(p.z),13*d,p.ic,n==='ev'?LIME:CREAM);g.font='800 '+13*d+'px Outfit,sans-serif';g.lineWidth=4*d;g.strokeStyle='#0b0b0dd0';g.strokeText(p.n,X(p.x),X(p.z)+17*d);g.fillStyle=n==='ev'?LIME:CREAM;g.fillText(p.n,X(p.x),X(p.z)+17*d)}
  for(const a of W.wild?.all||[])if(a.k==='Horse'&&a!==W.riding&&visible('mera')){g.fillStyle='#ffe2a8';g.beginPath();g.arc(X(a.x),X(a.z),4*d,0,7);g.fill()}
  arrow(g,X(c.x),X(c.z),-(ctx.hero.rotation.y),13*d);let n=0;for(let i=0;i<N*N;i++)n+=seen[i];bs.textContent='Keşif %'+(store.d.all?100:min(100,Math.round(n/(N*N)*100/.92)))+' · Kozalak '+(store.d.cones||[]).length+'/'+(W.poi?.cones.length||12)}
 const toggle=v=>{openB=v??!openB;big.classList.toggle('on',openB);bank.play(openB?'ui_open_001':'ui_close_001',{vol:.3})}
 return {name:'harita',toggle,get open(){return openB},found,
  world(on){if(!on){el.classList.remove('on');toggle0()}},
  update(dt,c){const on=c.page==='play'&&!ctx.photo?.()&&ctx.GS.map!==false;el.classList.toggle('on',on);if(c.page!=='play'&&openB)toggle0()
   const i=floor((c.x+HS)/CS),j=floor((c.z+HS)/CS),k=j*N+i;if(i>=0&&j>=0&&i<N&&j<N&&k!==lastC){lastC=k;let nw=false;for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++){const a=i+u,b=j+v;if(a<0||b<0||a>=N||b>=N||u*u+v*v>17)continue;const q=b*N+a;if(!seen[q]){seen[q]=1;nw=true}}if(nw){open(c.x,c.z,26);dirtyFog=dirtyFog||6}}
   if(dirtyFog>0){dirtyFog-=dt;if(dirtyFog<=0){dirtyFog=0;saveFog()}}
   for(const [n,p] of Object.entries(F.POI))if(!found.has(n)&&hypot(p.x-c.x,p.z-c.z)<(n==='gol'?34:n==='mera'?33:15)&&c.page==='play'){found.add(n);store.d.poi=[...found];store.save();nm.textContent=p.n;sb.textContent='Keşfedildi · '+(found.size-2)+' / '+(Object.keys(F.POI).length-2);toastT=4.2;el.classList.add('found');bank.play('jingles_NES11',{vol:.28});try{ctx.account().coins(15)?.catch?.(()=>{})}catch{}}
   if(toastT>0){toastT-=dt;if(toastT<=0)el.classList.remove('found')}else{const d=hypot(c.x,c.z+10),t=d>34?'Ev '+Math.round(d)+' m':'',n=(store.d.cones||[]).length,u=n?'Kozalak '+n+'/'+W.poi.cones.length:'';if(nm.textContent!==t)nm.textContent=t;if(sb.textContent!==u)sb.textContent=u}
   acc+=dt;if(acc>.032){acc=0;if(on)mini(c);if(openB)full(c)}
  }}
 function toggle0(){openB=false;big.classList.remove('on')}
}

