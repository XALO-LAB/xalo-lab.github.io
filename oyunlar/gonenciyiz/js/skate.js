
import * as T from './three.js'
import {dokunmatik} from './dokun.js'
// ═══════════════ v15 kaykay ═══════════════
// WASD sürer, numpad hareket yapar, Boşluk ollie. Korkuluk ayrı bir denge oyunudur: tahta kendi kayar, oyuncu yalnız A/D ya da fareyle dengeler.
// Denge gidince o ana kadarki korkuluk puanı yazılır; Boşluk ile kendin inersen %25 fazlası gelir.
// Kombo: her hareket çarpanı artırır, aynı hareket tekrarlandıkça değeri düşer. Düşersen kombo yanar.
const {sin,cos,atan2,hypot,abs,min,max,PI:pi,random:rnd,round}=Math,TAU=pi*2,G=18.9
const wrap=a=>atan2(sin(a),cos(a))
// ad, puan, süre, takla (uzun eksen), dönüş (dik eksen)
const FLIP={Numpad4:['Kickflip',100,.46,1,0],Numpad6:['Heelflip',110,.46,-1,0],Numpad5:['Pop shuvit',90,.42,0,.5],Numpad7:['360 flip',320,.6,1,1],Numpad9:['Hardflip',260,.55,1,-.5]}
const GRIND={'':['50-50',0,0,0],Numpad5:['Boardslide',pi/2,0,0],Numpad9:['Nosegrind',0,.2,0],Numpad7:['Smith',.32,-.14,.22],Numpad1:['5-0',0,-.2,0],Numpad3:['Nosegrind',0,.2,0]}
export const PAD=[['7','360 flip'],['8','Ollie'],['9','Hardflip'],['4','Kickflip'],['5','Shuvit'],['6','Heelflip'],['1','Manual'],['2','Nollie'],['3','Nose manual'],['0','Havada tut: Indy grab']]
// v24: her haritada. gnd zemini verir; duz yalnız Kartal’da doğru (korkuluk orada, zemin 0)
export function makeSkate({P,hero,free,gnd=()=>0,duz=()=>true,rail,chaos,bank,scores,model,bail,mods={},settings}){
 const M=k=>mods[k]?.()??1
 // korkuluk: tek parça çizgi, birikimli uzunluk
 const pts=rail.pts,cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const LEN=cum[cum.length-1],TOP=rail.y
 const at=u=>{u=max(0,min(LEN,u));let i=1;while(i<pts.length-1&&cum[i]<u)i++;const k=(u-cum[i-1])/(cum[i]-cum[i-1]||1),a=pts[i-1],b=pts[i];return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,tx:(b[0]-a[0])/(cum[i]-cum[i-1]),tz:(b[1]-a[1])/(cum[i]-cum[i-1])}}
 function near(x,z){let best=null;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;let t=((x-a[0])*dx+(z-a[1])*dz)/l;t=max(0,min(1,t));const d=hypot(x-a[0]-dx*t,z-a[1]-dz*t);if(!best||d<best.d)best={d,u:cum[i-1]+Math.sqrt(l)*t,tx:dx/Math.sqrt(l),tz:dz/Math.sqrt(l)}}return best}
 const S={on:false,h:0,s:0,vy:0,air:false,lean:0,crouch:0,tuck:0,trick:null,grab:0,grind:null,manual:null,wantManual:'',spin:0,airT:0,list:[],base:0,used:{},idle:0,cool:0,push:0,by:0,exit:null,hop:null,best:0,pitch:0,yawO:0,rollO:0}
 // ── tahta
 const board=new T.Group(),piv=new T.Group();board.add(piv);piv.position.y=.075;{const g=new T.Group();g.position.y=-.075;piv.add(g);S.mesh=g}board.visible=false;hero.add(board)
 let made=false;const make=()=>{if(made)return;made=true;S.mesh.clear();model('kaykay',S.mesh);S.mesh.traverse(o=>{if(o.isMesh)o.castShadow=true})}
 // ── ekran
 const hud=document.createElement('div');hud.id='skateHud';hud.innerHTML='<div class="skT"></div><div class="skP"></div><div class="skB"><i></i></div>';document.body.append(hud);const [hT,hP,hB]=hud.children
 const pad=document.createElement('div');pad.id='skateKeys';pad.innerHTML=PAD.map(([k,n])=>`<div data-k="${k}" class="${k==='0'?'w2':''}"><b>${k}</b>${n}</div>`).join('');document.body.append(pad)
 // korkuluk göstergesi: yay, ibre, rüzgâr okları
 const RA=62,arc=(a,b,r=104)=>{const q=t=>[130+r*sin(t*pi/180),128-r*cos(t*pi/180)].map(v=>v.toFixed(1)).join(' ');return `M${q(a)}A${r} ${r} 0 0 1 ${q(b)}`}
 const railEl=document.createElement('div');railEl.id='railHud';railEl.innerHTML=`<svg viewBox="0 0 260 150"><path class="t" d="${arc(-RA,RA)}"/><path class="r" d="${arc(-RA,-RA*.72)}"/><path class="r" d="${arc(RA*.72,RA)}"/><path class="g" d="${arc(-RA*.24,RA*.24)}"/><g class="n"><line x1="130" y1="42" x2="130" y2="14"/><circle cx="130" cy="24" r="7"/></g><path class="w l" d="M28 118l-16 10 16 10M42 118l-16 10 16 10"/><path class="w rr" d="M232 118l16 10-16 10M218 118l16 10-16 10"/></svg><div class="rs"></div><div class="rm"></div><div class="rh">${dokunmatik?'Çubukla sağa sola: dengede kal<span><kbd>Zıpla</kbd> in</span>':'<kbd>A</kbd><kbd>D</kbd> ya da fare: dengede kal<span><kbd>Boşluk</kbd> in</span>'}</div>`;document.body.append(railEl)
 const rN=railEl.querySelector('.n'),rS=railEl.querySelector('.rs'),rM=railEl.querySelector('.rm')
 const lit=c=>{const d=pad.querySelector(`[data-k="${c.slice(-1)}"]`);if(d){d.classList.add('hit');setTimeout(()=>d.classList.remove('hit'),160)}}
 let hudT=0
 const mult=()=>max(1,S.list.length)
 function paint(cls=''){hT.textContent=S.list.slice(-7).map(x=>x.n).join(' + ');hP.innerHTML=S.list.length?`${round(S.base).toLocaleString('tr-TR')}<em>×${mult()}</em>`:'';hud.className='on '+cls+(S.manual?' bal':'')}
 function add(name,pts,cont){
  S.idle=0
  if(cont&&S.list.length&&S.list[S.list.length-1].n===name){S.base+=pts;return paint()}
  const rep=S.used[name]||0;S.used[name]=rep+1;S.base+=pts*(.62**rep)*M('skateScore');S.list.push({n:name});if(!cont)scores.stat('trick');paint()
 }
 function bankIt(){
  if(!S.list.length)return;const v=round(S.base*mult());S.list.length>1&&bank.play('ui_confirmation_002',{vol:.4})
  hP.textContent=v.toLocaleString('tr-TR');hud.className='on bank';hudT=1.6;S.best=max(S.best,v)
  if(v>=100){scores.submit('kaykay',v,v);chaos.event('skateCombo',min(400,round(v/20)),P)}
  S.list=[];S.base=0;S.used={}
 }
 function fail(why){
  if(S.list.length){hud.className='on bail';hudT=1.4}S.list=[];S.base=0;S.used={};S.trick=S.grind=S.manual=S.hop=null;S.wantManual='';S.grab=0;S.air=false;S.vy=0;P.y=gnd(P.x,P.z);const s=S.s;S.s=0;board.visible=false;bank.play('skateland1',{vol:.7,rate:.8});bail(S.h,s,why);stop(true)
 }
 const pop=(v,name,pts)=>{S.vy=v*Math.sqrt(M('skateJump'));S.air=true;S.airT=0;S.spin=0;S.manual=null;if(S.grind)leave();bank.play(rnd()<.5?'ollie1':'ollie2',{vol:.75});S.crouch=0;if(name)add(name,pts)}
 function flip(code){const f=FLIP[code];if(S.trick){if(S.trick.code===code&&S.trick.n<3&&S.trick.t<S.trick.dur*.8){S.trick.n++;S.trick.dur+=f[2]*.62}return}S.trick={code,f,t:0,dur:f[2],n:1};bank.play('swing2',{vol:.3,rate:1.4})}
 function key(code){
  if(!S.on)return false;const np=/^Numpad\d$/.test(code);if(!np&&code!=='Space')return false;if(np){lit(code);S.held=code}if(S.exit)return true
  if(S.hop)return true
  if(S.grind){const g=S.grind
   if(code==='Space'||code==='Numpad8'||code==='Numpad2'){if(g.t>.25){railScore(1.25);pop(5.6)}}
   else if(code==='Numpad4'||code==='Numpad6'){if(!g.jump&&!S.trick){g.jump={t:0,d:.5,h:.34};flip(code);g.v+=(rnd()<.5?-1:1)*.45;bank.play('ollie1',{vol:.5})}}
   else if(GRIND[code]&&GRIND[code][0]!==g.k[0]){g.k=GRIND[code];g.v+=(rnd()<.5?-1:1)*.35;add(GRIND[code][0],60)}
   return true}
  if(code==='Numpad1'||code==='Numpad3'){if(S.air)S.wantManual=code;else if(S.manual)endManual();else if(S.s>1.2)startManual(code);return true}
  if(code==='Numpad0'){if(S.air&&!S.trick){S.grab=.001;S.grabOn=true}return true}
  if(!S.air)pop(7.2,code==='Numpad2'?'Nollie':code==='Numpad8'||code==='Space'?'Ollie':'',code==='Numpad2'?40:25)
  if(FLIP[code])flip(code)
  return true
 }
 function keyup(code){if(S.held===code)S.held='';if(code==='Numpad0'&&S.grabOn)S.grabOn=false}
 // v72: numpadsiz oynanış. sol tık hareket (yön tuşu türünü seçer), sağ tık havada tutma, yerde manual, demirde duruş değiştirme
 let gi=0;function tik(d,on,ix=0,iz=0){if(!S.on)return false;if(!d){if(on)key(S.grind?'Numpad4':iz>.5?'Numpad7':iz<-.5?'Numpad5':ix>.5?'Numpad6':'Numpad4');return true}
  if(!on){keyup('Numpad0');return true}if(S.grind)return key(['Numpad5','Numpad9','Numpad7','Numpad1'][gi++%4]);if(S.air&&!S.trick)return key('Numpad0');return key(iz>.5?'Numpad3':'Numpad1')}
 function startManual(code){S.manual={nose:code==='Numpad3',b:0,v:(rnd()-.5)*.5,t:0};S.wantManual='';add(code==='Numpad3'?'Nose manual':'Manual',50)}
 function endManual(){S.manual=null;bank.play('skateland2',{vol:.35})}
 // korkuluğun teras tarafında, duvara takılmayan en yakın nokta
 function side(u){for(const du of [0,.8,-.8,1.6,-1.6,2.6,-2.6,4,-4])for(const r of [.6,.8,1.05]){const q=at(u+du);for(const k of [1,-1]){const x=q.x-q.tz*r*k,z=q.z+q.tx*r*k;if(free(x,z))return {x,z}}}return null}
 function leave(){ // korkuluktan terasa in
  const q=at(S.grind.u);let nx=-q.tz,nz=q.tx;for(const k of [1,-1])if(free(P.x+nx*.75*k,P.z+nz*.75*k)){nx*=k;nz*=k;S.exit={x:nx,z:nz,t:.24};break}
  S.cool=1;if(!S.exit){const c=chaos.spot(P.x,P.z,.3),d=hypot(c[0]-P.x,c[1]-P.z)||1;S.exit={x:(c[0]-P.x)/d,z:(c[1]-P.z)/d,t:.24}}S.grind=null
 }
 // ── korkuluk oyunu
 function ride(u,d,s,k=GRIND['']){S.air=false;S.vy=0;S.spin=0;S.hop=null;S.grind={u,d,s:max(3.6,s),k,b:0,v:(rnd()<.5?-1:1)*.1,t:0,acc:0,m:0,score:0,lap:0,mx:0,gust:0,gustT:3.4+rnd(),gustD:0,warn:0,jump:null,flash:0};bank.play('parry1',{vol:.4,rate:.8});add(k[0],70);chaos.event('grind',40,P)}
 // "Demire çık": yakındaki korkuluğa zıplar, uzun kalan yöne doğru kayar
 function reach(){if(!duz()||S.grind||S.hop||S.exit||S.air||S.trick)return null;const q=near(P.x,P.z);return q&&q.d<1.9?q:null}
 function mount(yaw){
  const q=reach();if(!q)return false;if(!S.on)start();endManualQuiet()
  const h=S.s>1?S.h:yaw,c=-(sin(h)*q.tx+cos(h)*q.tz);let d=abs(c)>.3?(c>0?1:-1):(LEN-q.u>q.u?1:-1);if((d>0?LEN-q.u:q.u)<5)d=-d
  S.hop={t:0,d:.46,x:P.x,z:P.z,y:P.y,u:q.u,dir:d,h:S.h};S.air=true;S.airT=0;bank.play(rnd()<.5?'ollie1':'ollie2',{vol:.8});return true
 }
 const endManualQuiet=()=>{S.manual=null;S.wantManual=''}
 function hopStep(dt){const o=S.hop;o.t+=dt;S.airT+=dt;const p=min(1,o.t/o.d),e=p*p*(3-2*p),q=at(o.u+o.dir*1.3*p);P.x=o.x+(q.x-o.x)*e;P.z=o.z+(q.z-o.z)*e;P.y=o.y+(TOP-o.y)*p+sin(p*pi)*.5;S.h=o.h+wrap(atan2(-q.tx*o.dir,-q.tz*o.dir)-o.h)*e;S.s=3;if(p>=1)ride(o.u+o.dir*1.3,o.dir,4.2)}
 function railScore(k=1){const g=S.grind;if(!g||g.done)return;g.done=true;const m=round(g.m);scores.stat('rail',m);if(m>1)add(m+' m korkuluk',round(g.score*k))}
 // eğilme: yer çekimi giderek büyür, düzensiz salınım ve önceden haber verilen rüzgâr iter
 function tiltStep(g,dt,ix){
  g.gustT-=dt;if(g.gustT<.55&&!g.warn){g.warn=rnd()<.5?-1:1;bank.play('swing2',{vol:.25,rate:.6})}
  if(g.gustT<=0){g.gust=.42;g.gustD=g.warn*(1.2+min(2.6,g.t*.055));g.warn=0;g.gustT=max(1.5,3.4-g.t*.03)+rnd()*1.6}
  let a=(.9+min(3,g.t*.058))*g.b+(sin(g.t*1.7+g.lap)*.45+sin(g.t*.73+1)*.4)*min(1,g.t*.4);if(g.gust>0){g.gust-=dt;a+=g.gustD}
  g.mx*=Math.exp(-dt*7);a+=max(-1,min(1,ix+g.mx))*3.8
  g.v=(g.v+a*dt*M('skateBal'))*Math.exp(-dt*1.15);g.b+=g.v*dt;return abs(g.b)<1
 }
 function railPaint(g){
  const c=abs(g.b)<.24;rN.setAttribute('transform',`rotate(${(max(-1,min(1,g.b))*RA).toFixed(1)} 130 128)`);const n=round(g.score).toLocaleString('tr-TR');if(rS.textContent!==n)rS.textContent=n;const m=Math.floor(g.m)+' m';if(rM.textContent!==m)rM.textContent=m
  railEl.className='on'+(c?' ok':abs(g.b)>.68?' bad':'')+(g.warn<0||g.gust>0&&g.gustD<0?' wl':g.warn>0||g.gust>0&&g.gustD>0?' wr':'')+(g.t<5?' tip0':'')
 }
 const balance=(o,dt,ix)=>{o.t+=dt;o.v+=(o.b*2.1+sin(o.t*2.7+o.t*o.t*.3)*1.1*(1+o.t*.16)+ix*5.2)*dt*M('skateBal');o.v*=Math.exp(-dt*.9);o.b+=o.v*dt;hB.firstChild.style.left=50+o.b*50+'%';return abs(o.b)<1}
 function land(){
  const ok=!S.trick||S.trick.t>S.trick.dur*.86;S.air=false;S.vy=0;P.y=gnd(P.x,P.z)
  if(!ok)return fail('Hareketi bitiremedin')
  if(S.trick)done();if(S.grab>0)endGrab();const turns=round(abs(S.spin)/pi);if(turns>0){add(turns*180+'',turns*120);if(turns%2)S.fakie=!S.fakie}S.spin=0
  bank.play('skateland'+(rnd()<.5?1:2),{vol:.55});S.crouch=1;S.idle=0;if(S.wantManual&&S.s>1.2)startManual(S.wantManual);S.wantManual=''
 }
 const done=()=>{const {f,n}=S.trick;add((n>1?['','','Double ','Triple '][n]:'')+f[0],f[1]*(n>1?n*1.35:1));S.trick=null;chaos.event(f[0]==='Kickflip'?'kickflip':'trick',30,P);bank.play('ollie2',{vol:.3,rate:1.5})}
 const endGrab=()=>{if(S.grab>.12)add('Indy',40+S.grab*160);S.grab=0;S.grabOn=false}
 function step(dt,ix,iz,run,yaw){
  const inp=ix||iz,a=inp?atan2(-(ix*cos(yaw)-iz*sin(yaw)),-(-iz*cos(yaw)-ix*sin(yaw))):S.h,da=wrap(a-S.h)
  S.push=max(0,S.push-dt);S.cool=max(0,S.cool-dt)
  if(S.hop)return hopStep(dt)
  if(S.grind){
   const g=S.grind;g.t+=dt;g.s+=(min(8.2,4.4+g.t*.1)*min(1.25,M('skate'))-g.s)*min(1,dt*1.6);g.u+=g.d*g.s*dt;g.m+=g.s*dt
   if(g.u<=.05&&g.d<0||g.u>=LEN-.05&&g.d>0){g.u=max(.05,min(LEN-.05,g.u));g.d=-g.d;g.lap++;g.s*=.55;g.jump={t:0,d:.55,h:.42};g.score+=100;bank.play('ollie2',{vol:.6});chaos.floatText('Dönüş +100',P.x,P.y+1.9,P.z)}
   let up=0;if(g.jump){g.jump.t+=dt;up=sin(min(1,g.jump.t/g.jump.d)*pi)*g.jump.h;if(g.jump.t>=g.jump.d){g.jump=null;bank.play('parry1',{vol:.25,rate:.8})}}
   if(S.trick){S.trick.t+=dt;if(S.trick.t>=S.trick.dur)done()}
   const q=at(g.u);P.x=q.x;P.z=q.z;P.y=TOP+up;S.h+=wrap(atan2(-q.tx*g.d,-q.tz*g.d)-S.h)*min(1,dt*12);S.s=g.s
   g.score+=dt*(abs(g.b)<.24?70:26)*(1+g.m/60)*M('skateScore');S.idle=0
   if(!up&&rnd()<.9)chaos.sparks.emit(P.x,P.y+.02,P.z,-q.tx*g.d*2+(rnd()-.5)*2,rnd()*2,-q.tz*g.d*2+(rnd()-.5)*2,{color:rnd()<.5?'#ffd27a':'#fff',s:.03,life:.3,g:9,d:1})
   if(!tiltStep(g,dt,ix)){railScore();const m=round(g.m);bankIt();hT.textContent=m+' m · denge gitti';hudT=2.4;const q=side(g.u);if(q){P.x=q.x;P.z=q.z}S.grind=null;S.cool=1;return fail('Denge gitti')}
   return
  }
  if(!S.air){
   const vmax=(run?9.2:6.6)*M('skate')
   if(inp){
    if(abs(da)>2.25&&S.s>1.4){S.s=max(0,S.s-dt*13);if(rnd()<dt*8)bank.play('skateland2',{vol:.15,rate:.7})}
    else{S.h+=max(-1,min(1,da/.35))*dt*(S.manual?1.3:max(1.9,4.4-S.s*.26));if(cos(da)>.2&&S.s<vmax){S.s+=dt*(S.s<2?9:4.6)*M('skateAccel');if(S.push<=0&&S.s<vmax*.92){S.push=.62;bank.play('footstep_concrete',{vol:.22})}}}
   }else S.s*=Math.exp(-dt*.28)
   if(S.s>vmax)S.s-=dt*2
   S.lean+=((inp?max(-1,min(1,da*1.4)):0)*min(1,S.s/4)-S.lean)*min(1,dt*7)
   if(S.manual){if(!balance(S.manual,dt,ix))return fail('Denge gitti');S.manual.acc=(S.manual.acc||0)+dt;if(S.manual.acc>.15){add(S.manual.nose?'Nose manual':'Manual',11,true);S.manual.acc=0}if(S.s<.8)endManual()}
  }else{
   S.airT+=dt;if(ix&&!S.exit)S.spin-=ix*dt*3.8
   S.vy-=G*dt;P.y+=S.vy*dt
   if(S.trick){S.trick.t+=dt;if(S.trick.t>=S.trick.dur)done()}
   if(S.grab>0){if(S.grabOn&&P.y-gnd(P.x,P.z)>.25)S.grab+=dt;else endGrab()}
  }
  // yatay
  const y0=duz()?0:gnd(P.x,P.z)
  const vx=-sin(S.h)*S.s,vz=-cos(S.h)*S.s
  if(S.exit){S.exit.t-=dt;P.x+=S.exit.x*3.4*dt+vx*dt*.5;P.z+=S.exit.z*3.4*dt+vz*dt*.5;if(S.exit.t<=0&&free(P.x,P.z))S.exit=null;else if(S.exit.t<-.4){const c=chaos.spot(P.x,P.z,.3);P.x=c[0];P.z=c[1];S.exit=null}}
  else{
   const nx=P.x+vx*dt,nz=P.z+vz*dt
   if(free(nx,nz)){P.x=nx;P.z=nz}
   else{
    // havada, korkuluk hizasında: kay
    if(duz()&&S.air&&!(S.cool>0)&&S.s>1.1&&P.y>TOP-.42&&P.y<TOP+.75&&S.vy<3.2){const q=near(P.x,P.z);if(q&&q.d<.62){const c=-(sin(S.h)*q.tx+cos(S.h)*q.tz),d=c>=0?1:-1;if(S.trick&&S.trick.t<S.trick.dur*.7)return fail('Korkuluğa takıldın');if(S.trick)done();if(S.grab>0)endGrab();ride(q.u,d,S.s*max(.6,abs(c)),GRIND[S.held&&GRIND[S.held]?S.held:'']);return}}
    const gx=free(nx,P.z),gz=free(P.x,nz);if(gx)P.x=nx;if(gz)P.z=nz
    if(!gx&&!gz){if(S.s>6.4&&!S.air)return fail('Çarptın');S.s*=.2;S.h+=pi*.0}else{S.s*=Math.exp(-dt*3.2);const t=gx?atan2(-Math.sign(vx),0):atan2(0,-Math.sign(vz));if(!S.air)S.h+=wrap(t-S.h)*min(1,dt*5)}
   }
  }
  // engebeli zemin: iniş hızlandırır, çıkış yavaşlatır; tümsekten hızla çıkan havalanır
  const y1=duz()?0:gnd(P.x,P.z)
  if(!duz()&&!S.air){const yol=max(.001,S.s*dt),eg=max(-.6,min(.6,(y1-y0)/yol));if(S.s>.3){S.eg=(S.eg||0)+(eg-(S.eg||0))*min(1,dt*9);S.s=max(0,S.s-S.eg*9*dt)}
   if(P.y-y1>.16&&S.s>2.4){S.air=true;S.airT=0;S.spin=0;S.manual=null;S.vy=max(0,min(5,(S.eg||0)*S.s))}else P.y=y1>P.y?y1:P.y+(y1-P.y)*min(1,dt*22)}
  if(S.air&&P.y<=y1&&S.vy<=0&&!S.exit)land()
  else if(S.air&&P.y<y1)P.y=y1
  if(S.air&&S.exit&&P.y<y1+.02)P.y=y1+.02
  if(!S.air&&!S.manual&&S.list.length){S.idle+=dt;if(S.idle>1.15)bankIt()}
 }
 function start(){make();S.on=true;S.eg=0;S.h=hero.rotation.y;S.s=0;S.air=false;S.vy=0;S.trick=S.grind=S.manual=S.exit=S.hop=null;S.list=[];S.base=0;S.used={};S.fakie=false;board.visible=true;pad.classList.toggle('on',settings.skateHelp!==false&&!dokunmatik);bank.play('skateland2',{vol:.5})}
 function stop(q){if(!S.on)return;railEl.className='';if(S.grind){railScore();const p=side(S.grind.u);if(p){P.x=p.x;P.z=p.z}}if(!q)bankIt();S.on=false;board.visible=false;pad.classList.remove('on');bank.level('skateroll',0,{tc:.08});bank.level('grind',0,{tc:.05});if(S.grind||S.exit||S.air||S.hop){const c=chaos.spot(P.x,P.z,.3);if(duz()&&!free(P.x,P.z)){P.x=c[0];P.z=c[1]}P.y=gnd(P.x,P.z)}S.grind=S.exit=S.manual=S.trick=S.hop=null;S.air=false}
 // görsel: tahta dönüşleri ve gövde pozu
 function frame(dt,hidden){
  if(hudT>0){hudT-=dt;if(hudT<=0)hud.className=''}else if(!S.list.length)hud.className=''
  if(hidden&&S.on===false)hud.className=''
  const roll=S.on&&!S.air&&!S.grind?min(.55,S.s*.07):0;if(S.on||S.wasOn){bank.level('skateroll',roll,{tc:.09});bank.level('grind',S.grind&&!S.grind.jump?.5:0,{tc:.05})}S.wasOn=S.on
  if(S.grind&&!hidden)railPaint(S.grind);else if(railEl.className)railEl.className=''
  if(!S.on)return
  const k=1-Math.exp(-dt*16),t=S.trick,p=t?min(1,t.t/t.dur):0,e=p<1?p:1
  S.crouch+=((S.air?0:S.s>.5?.42:.12)-S.crouch)*(1-Math.exp(-dt*(S.crouch>.5?6:9)));S.tuck+=((S.air?(t?1:S.grab>0?.95:.55):0)-S.tuck)*k
  const g=S.grind?.k,py=g?g[2]:S.manual?(S.manual.nose?.24:-.24)+S.manual.b*.08:S.air&&S.airT<.16&&!t?-.42:0
  S.pitch+=(py-S.pitch)*k;S.yawO+=((g?g[1]:0)-S.yawO)*(1-Math.exp(-dt*11));S.rollO+=((g?g[3]+S.grind.b*.16:-S.lean*.16)-S.rollO)*k
  const egim=S.air?0:max(-.5,min(.5,S.eg||0));board.rotation.set(Math.atan(egim),S.yawO+(t?t.f[4]*TAU*e*t.n:0),0);piv.rotation.set(S.pitch,0,S.rollO+(t?t.f[3]*TAU*e*t.n:0),'YXZ')
  const lift=S.air?(t?.06+sin(p*pi)*.1:S.grab>0?.26:.12):0;S.by+=(lift-S.by)*k;board.position.y=S.by
  hero.rotation.y=S.h+(S.air?S.spin:0)
  hud.classList.toggle('bal',!!S.manual)
 }
 return {S,key,keyup,tik,step,start,stop,frame,reach,mount,tiltStep,tilt(dx){if(S.grind)S.grind.mx=max(-1,min(1,S.grind.mx+dx*.012))},board,near,at,LEN,TOP,get on(){return S.on},get busy(){return S.air||!!S.grind||!!S.exit||!!S.hop},bail:fail,
  pose(){return {crouch:S.crouch,tuck:S.tuck,lean:S.lean,grab:S.grab>0?1:0,by:S.by,push:!S.air&&!S.grind&&!S.manual&&S.push>0?1-S.push/.62:0,bal:S.grind?S.grind.b:S.manual?S.manual.b:0,arms:S.grind||S.manual||S.air?1:.35,yaw:S.yawO,pitch:S.pitch}}}
}

