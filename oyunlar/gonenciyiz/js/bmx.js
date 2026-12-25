import {bisiklet} from './bisiklet.js'
// ═══════════════ v26 BMX ═══════════════
// W pedal, S fren, A/D gidon, Shift ayakta pedal. Boşluk basılı tut, bırak: zıpla; havada bir kez daha bas: ikinci zıplama.
// Havada A/D döner, S/W takla atar, sol tık tailwhip (basılı: superman), sağ tık barspin (basılı: no hander). Yerde sağ tık basılı: manual.
// Tuşa basılmazsa bisiklet havada kendini zemine göre düzeltir. Puan düzeni kaykaydakiyle aynı.
const {sin,cos,atan,atan2,hypot,abs,min,max,sign,round,floor,PI:pi,random:rnd,exp}=Math,TAU=pi*2,G=13,DER=pi/180
const wrap=a=>atan2(sin(a),cos(a)),yak=(a,b,k)=>a+(b-a)*k
export function makeBmx({P,hero,free,gnd,yer,sinir,chaos,bank,scores,bail,renk,mods={},zincirAt,sus}){
 const M=k=>mods[k]?.()??1
 const S={on:false,h:0,s:0,vy:0,air:false,airT:0,eg:0,egV:0,yt:0,gd:0,pd:0,tk:0,kd:0,bs:0,hv:0,mn:0,ay:0,sp:0,eh:0,spin:0,geri:0,cok:0,sarj:-1,whip:null,bar:null,list:[],base:0,used:{},bos:0,egim:0,manual:null,zincir:0,tak:-1,tik:0,kuru:[0,0,0]}
 const fare=[null,null];let bis=null
 const hud=document.createElement('div');hud.id='bmxHud';hud.className='skHud';hud.innerHTML='<div class="skT"></div><div class="skP"></div><div class="skB"><i></i></div>';document.body.append(hud);const [hT,hP,hB]=hud.children;let hudT=0
 // ── puan: kaykaydaki kural (tekrar 0,62 katı, her ek hareket çarpan)
 const carp=()=>max(1,S.list.length)
 const ciz=()=>{hT.textContent=S.list.slice(-6).map(x=>x.n).join(' + ');hP.innerHTML=S.list.length?`${round(S.base).toLocaleString('tr-TR')}<em>×${carp()}</em>`:'';hud.className='skHud on'+(S.manual?' bal':'')}
 function ekle(n,p,devam){S.bos=0;if(devam&&S.list.at(-1)?.n===n){S.base+=p;return ciz()}const r=S.used[n]||0;S.used[n]=r+1;S.base+=p*.62**r;S.list.push({n});if(!devam&&p>=100){scores.stat('bmxTrick');chaos.event('bmxTrick',30,P)}ciz()}
 function yaz(){if(!S.list.length)return;const v=round(S.base*carp());hP.textContent=v.toLocaleString('tr-TR');hud.className='skHud on bank';hudT=1.6;if(S.list.length>1)bank.play('ui_confirmation_002',{vol:.4});if(v>=5000)chaos.event('bmx5',0,P);if(v>=100){scores.submit('bmx',v,v);chaos.event('bmxKombo',min(400,round(v/20)),P)}S.list=[];S.base=0;S.used={}}
 const sil=()=>{S.list=[];S.base=0;S.used={}}
 function dus(neden){const h=S.h,s=max(S.s,3);if(S.list.length){hud.className='skHud on bail';hudT=1.4}sil();S.kaza=1;P.y=max(P.y,gnd(P.x,P.z));stop(true);S.kaza=0;bank.play('impact_metal_light',{vol:.7,rate:.9});bail(h,s,neden)}
 const gor=()=>{if(!bis){bis=bisiklet(renk());bis.g.name='Bmx';hero.add(bis.g)}bis.renkle(renk());bis.g.visible=true}
 function zipla(v){if(S.air)return;S.vy=max(0,S.egim*S.s*.8)+v*Math.sqrt(M('zip'));S.air=true;S.cift=0;S.yuk=1;S.kz=1;S.kx=0;S.airT=0;S.spin=S.egV=0;S.eg=atan(S.egim);manualBit();S.sarj=-1;S.cok=0;bank.play('swing2',{vol:.35,rate:.8});ekle('Zıplama',25)}
 // havada ikinci zıplama: uçuş başına bir kez, dönüş ve takla sürer
 function cift(){if(S.cift||S.airT<.08)return;S.cift=1;S.yuk=1;S.vy=max(0,S.vy)*.35+5.2*Math.sqrt(M('zip'));bank.play('swing2',{vol:.4,rate:1.15});for(let i=0;i<8;i++)chaos.bits.emit(P.x+(rnd()-.5)*.8,P.y+.05,P.z+(rnd()-.5)*.8,(rnd()-.5)*2,-.6-rnd(),(rnd()-.5)*2,{color:'#ffffff',s:.04,life:.4,g:1,d:2});ekle('Çift zıplama',60)}
 function bosluk(on){if(!S.on)return;if(on){if(S.air)cift();else if(S.sarj<0)S.sarj=0}else if(S.sarj>=0)zipla(3.9+2.35*min(1,S.sarj/.45))}
 // düğme 0 sol, 1 sağ
 function tik(d,on){if(!S.on)return;const t=performance.now();if(on){fare[d]=t;if(!S.air&&!d){bank.play('bell',{vol:.35,rate:1.5});fare[0]=null}return}
  const t0=fare[d];fare[d]=null;if(!t0||!S.air||t-t0>210)return;if(d){if(!S.bar){S.bar={t:0,d:.42};bank.play('swing',{vol:.25,rate:1.7})}}else if(!S.whip){S.whip={t:0,d:.56};bank.play('swing2',{vol:.35,rate:1.1})}}
 const basili=d=>fare[d]&&performance.now()-fare[d]>210
 function manualBit(){if(!S.manual)return;S.manual=null;bank.play('skateland2',{vol:.3})}
 function indi(y1){
  const sl=atan(S.egim2),fark=abs(wrap(S.eg-sl)),don=round(S.spin/pi),yan=abs(S.spin-don*pi),pay=(25+(mods.inis?.()||0))*DER
  S.air=false;P.y=y1;S.egim=S.egim2
  if(S.whip&&S.whip.t<S.whip.d*.82)return dus('Kadroyu yakalayamadın')
  if(S.bar&&S.bar.t<S.bar.d*.82)return dus('Gidonu yakalayamadın')
  if(S.sp>.35||S.eh>.35)return dus(S.sp>.35?'Superman açık kaldı':'Ellerin havadaydı')
  if(fark>55*DER||yan>58*DER)return dus('Ters indin')
  if(S.whip)bitir('whip');if(S.bar)bitir('bar')
  say(round((S.eg-sl)/TAU),don)
  S.geri=S.spin-don*pi+(don%2?pi*sign(don):0);S.spin=0 // yarım dönüşte gidiş yönü değişmez, bisiklet yerde öne döner
  const sert=S.vy<-9,temiz=fark<pay&&yan<30*DER;if(S.list.length>1&&temiz){S.base*=mods.usta?.()?1.5:1.25;hT.textContent+=' · temiz'}if(!temiz){S.s*=.72}
  S.eg=wrap(S.eg);S.cok=min(1,.45-S.vy*.06);S.vy=0;S.bos=0;bank.play(rnd()<.5?'skateland1':'skateland2',{vol:.5,rate:.8});bank.play('impact_soft_heavy',{vol:sert?.6:.3});for(let i=0;i<(sert?14:6);i++)chaos.bits.emit(P.x,P.y+.05,P.z,(rnd()-.5)*2.4,.6+rnd()*1.3,(rnd()-.5)*2.4,{color:i%2?'#6b5236':'#8a7a55',s:.04,life:.6,g:7,d:1})
 }
 const say=(tk,don)=>{if(tk)ekle((abs(tk)>1?abs(tk)+'× ':'')+(tk>0?'Geri takla':'İleri takla'),(tk>0?450:550)*(1+.8*(abs(tk)-1)));if(tk>0)chaos.event('takla',0,P);if(don)ekle(abs(don)*180+'',[0,120,300,600,900][min(4,abs(don))])}
 // havadan suya: tamamlanan hareketler sayılır
 function suya(){if(S.air){if(S.sp>.6)chaos.event('golsuper',0,P);say((S.eg>0?floor:Math.ceil)((S.eg+sign(S.eg)*1.2)/TAU),round(S.spin/pi))}stop()}
 function bitir(k){if(k==='whip'){ekle('Tailwhip',220);S.whip=null;S.kd=0}else{ekle('Barspin',160);S.bar=null;S.bs=0}bank.play('impact_metal_light',{vol:.3,rate:1.5})}
 function step(dt,ix,iz,run){
  if(S.zincir&&S.tak>=0){S.tak+=dt;S.s=0;if(floor(S.tak*3)!==floor((S.tak-dt)*3))bank.play('lighter',{vol:.4,rate:.6+rnd()*.3});if(S.tak>3){S.zincir=0;S.tak=-1;bank.play('impact_metal_light',{vol:.6,rate:1.3})}return}
  const y0=gnd(P.x,P.z),z=yer(P.x,P.z),cap=sinir(P.x,P.z)
  if(!S.zincir&&S.s>2&&zincirAt?.()){S.zincir=1;S.tak=-1;manualBit();bank.play('grind',{vol:.4,rate:1.3});bank.play('impact_metal_light',{vol:.8,rate:.8})}
  if(!S.air){
   if(S.sarj>=0)S.sarj+=dt
   const vm=min(cap,(run?13:9.5)*z*M('hiz')),pedal=iz>0&&!S.zincir&&!S.manual
   if(pedal&&S.s<vm){S.s+=dt*(S.s<3?6.5:run?4.4:3.2)*z;S.pd+=dt*min(15,3+S.s*1.25);S.pedal=1}else{S.pedal=0;S.s-=dt*(.28+.012*S.s*S.s*.25+(1-z)*1.6+(S.zincir?1.8:0))*sign(S.s)*min(1,abs(S.s)*3)}
   if(S.s>cap)S.s-=dt*9
   S.fren=iz<0&&S.s>.25&&!S.manual
   if(S.fren){S.s=max(0,S.s-dt*(S.s>6?10:14));if(S.s>5&&!sus?.()){if((S.kay=(S.kay||0)-dt)<0){S.kay=.16;bank.play('slide',{vol:.22,rate:.9+rnd()*.2});for(let i=0;i<3;i++)chaos.bits.emit(P.x+sin(S.h)*.41,P.y+.04,P.z+cos(S.h)*.41,(rnd()-.5)*1.4,.5+rnd(),(rnd()-.5)*1.4,{color:'#7b6a4a',s:.05,life:.7,g:4,d:1.5})}}}
   else if(iz<0&&S.s<=.25&&!S.manual)S.s=max(-1.3,S.s-dt*2.5);else if(S.s<0&&iz>=0)S.s=min(0,S.s+dt*5)
   // gidon: hız arttıkça dönüş genişler
   const w=ix*(S.manual?.7:1)*2.9/(1+max(0,abs(S.s)-1.5)*.12)*min(1,abs(S.s)*.7)*(S.s<0?-1:1)
   S.w=yak(S.w||0,w,1-exp(-dt*9));S.h-=S.w*dt;S.gd=yak(S.gd,-ix*max(.1,.62-abs(S.s)*.06),1-exp(-dt*11))
   // önündeki ağaca burnundan dalmasın: atın kuralının yarı gücü
   if(S.s>4&&!S.manual){const L=1.2+S.s*.28,f=h=>free(P.x-sin(h)*L,P.z-cos(h)*L)&&free(P.x-sin(h)*L*.5,P.z-cos(h)*L*.5);if(!f(S.h))for(const d of [.2,-.2,.4,-.4,.7,-.7])if(!(d*ix>0)&&f(S.h+d)){S.h+=sign(d)*dt*(ix?.25:.45+S.s*.05);break}}
   S.yt=yak(S.yt,max(-.61,min(.61,-S.w*S.s/9.8*.9)),1-exp(-dt*8))
   if(basili(1)&&!S.manual&&S.s>2&&S.sarj<0){S.manual={b:0,v:.1,t:0,a:0};fare[1]=performance.now()-1000;ekle('Manual',40)}
   if(S.manual){const m=S.manual;m.t+=dt;m.v+=(m.b*2.3+sin(m.t*2.3+m.t*m.t*.25)*.9*(1+m.t*.14)-iz*4.6)*dt;m.v*=exp(-dt*.9);m.b+=m.v*dt;hB.firstChild.style.left=50+m.b*50+'%';m.a+=dt;if(m.a>.2){ekle('Manual',12,true);m.a=0}S.s-=dt*.35;if(m.b>1)return dus('Arkaya devrildin');if(m.b<-1||S.s<1.2||!fare[1])manualBit()}
   else if(fare[1]&&S.s<1)fare[1]=null
  }else{
   // kalkışta basılı kalan pedal ve gidon hareket sayılmaz; bırakıp yeniden basınca başlar
   if(S.kz&&iz!==S.kz)S.kz=0;if(S.kx&&ix!==S.kx)S.kx=0;if(P.y-y0>.55)S.yuk=1;if(S.kz||!S.yuk)iz=0;if(S.kx||!S.yuk)ix=0 // küçük sekmede hareket yok
   S.airT+=dt;S.vy-=G*dt;P.y+=S.vy*dt;S.sarj=-1
   // dönüş ve takla: tuş bırakılınca en yakın düz duruşa yönelir
   const kapali=S.airT<.09
   if(ix&&!kapali)S.dv=yak(S.dv||0,-ix*6.6,1-exp(-dt*14));else{const h=round(S.spin/pi+(S.dv||0)*.05)*pi;S.dv=(h-S.spin)*7}
   S.spin+=S.dv*dt
   const hed=atan(S.egim2||0);if(iz&&!kapali)S.egV=yak(S.egV,-iz*7.9,1-exp(-dt*12));else{const n=round((S.eg-hed)/TAU+S.egV*.03)*TAU+hed;S.egV=yak(S.egV,max(-8.5,min(8.5,(n-S.eg)*6.5)),1-exp(-dt*12))}
   S.eg+=S.egV*dt;S.yt*=exp(-dt*4);S.gd*=exp(-dt*6)
   if(S.whip){S.whip.t+=dt;const u=min(1,S.whip.t/S.whip.d);S.kd=TAU*(u*u*(3-2*u));if(u>=1)bitir('whip')}
   if(S.bar){S.bar.t+=dt;const u=min(1,S.bar.t/S.bar.d);S.bs=TAU*u;if(u>=1)bitir('bar')}
   const sp=basili(0)&&!S.whip,eh=basili(1)&&!S.bar&&!sp;S.sp=yak(S.sp,sp?1:0,1-exp(-dt*(sp?9:13)));S.eh=yak(S.eh,eh?1:0,1-exp(-dt*(eh?10:15)));if(sp&&S.sp>.6)ekle('Superman',300*dt,true);if(eh&&S.eh>.6)ekle('No hander',220*dt,true)
  }
  if(!S.air){S.dv=0;S.sp*=exp(-dt*12);S.eh*=exp(-dt*12);if(S.geri)S.geri*=abs(S.geri)<.03?0:exp(-dt*7)}
  // yatay
  const vx=-sin(S.h)*S.s,vz=-cos(S.h)*S.s,nx=P.x+vx*dt,nz=P.z+vz*dt
  if(free(nx,nz)){P.x=nx;P.z=nz}else{const gx=free(nx,P.z),gz=free(P.x,nz);if(gx)P.x=nx;else if(gz)P.z=nz
   if(!gx&&!gz){if(S.s>9)return dus('Çarptın');if(S.s>3){bank.play('impact_metal_light',{vol:.4})}S.s*=-.15}else{const t=gx?atan2(-sign(vx),0):atan2(0,-sign(vz)),k=abs(sin(wrap(t-S.h)));if(S.s>9&&k>.86&&!S.air)return dus('Çarptın');S.s*=exp(-dt*(2+k*7));if(!S.air)S.h+=wrap(t-S.h)*min(1,dt*3)}}
  S.tk+=S.s*dt/.25
  // zemin: önünden ve arkasından eğim
  const y1=gnd(P.x,P.z),fx=-sin(S.h)*.45,fz=-cos(S.h)*.45,ya=gnd(P.x+fx,P.z+fz),yb=gnd(P.x-fx,P.z-fz);let e2=(ya-yb)/.9;if(abs(e2)>1.3)e2=(y1-y0)/max(.02,abs(S.s)*dt);S.egim2=max(-1.1,min(1.1,e2))
  // zemin, serbest düşüşten hızlı alçalıyorsa teker kalkar
  const bos=y0+S.egim*S.s*dt-G*.5*dt*dt-y1;if(!S.air&&S.s>3.2&&bos>dt*S.s*.1&&(S.egim-S.egim2>.16||bos>.35)){S.air=true;S.cift=0;S.kz=iz;S.kx=ix;S.airT=0;S.spin=S.egV=0;S.eg=atan(S.egim);S.vy=max(-9,min(8.5,S.egim*S.s))+(S.sarj>=0?1.6+2*min(1,S.sarj/.45):0);S.sarj=-1;manualBit();P.y=max(y1,y0+S.vy*dt);S.yuk=0}
  else if(!S.air){const e=max(-.9,min(.9,(y1-y0)/max(.004,abs(S.s)*dt)*sign(S.s||1)));if(abs(S.s)>.3){S.egim=yak(S.egim,e,1-exp(-dt*30));S.s=max(-2,min(17,S.s-S.egim*8.6*dt))}else S.egim*=exp(-dt*6)
   {P.y=y1>P.y?yak(P.y,y1,1-exp(-dt*30)):yak(P.y,y1,1-exp(-dt*24));if(y1-P.y>.2)P.y=y1-.2;S.eg=yak(S.eg,atan(S.egim2)*(S.manual?0:1)+(S.manual?.5+S.manual.b*.22:0),1-exp(-dt*13))}}
  else if(P.y<=y1&&S.vy<=0){indi(y1);if(!S.on)return}
  else if(P.y<y1)P.y=y1
  S.hv=yak(S.hv,S.air?1:0,1-exp(-dt*(S.air?16:9)));S.mn=yak(S.mn,S.manual?1:0,1-exp(-dt*8));S.cok=yak(S.cok,S.sarj>=0?min(1,S.sarj/.45):0,1-exp(-dt*(S.sarj>=0?14:5)));S.ay=yak(S.ay,S.air||run&&S.pedal||S.s>10||S.manual?1:0,1-exp(-dt*6))
  if(!S.air&&!S.manual&&S.list.length){S.bos+=dt;if(S.bos>1.5)yaz()}
  if((S.yol=(S.yol||0)+abs(S.s)*dt)>25){scores.stat('bmx',round(S.yol));S.yol=0}
  // avara dişli
  if(!S.air&&!S.pedal&&S.s>1.2){S.tik+=S.s*dt;if(S.tik>.42){S.tik=0;bank.play('ui_click_002',{vol:min(.1,.03+S.s*.006),rate:1.9,jitter:.05})}}
 }
 function start(){if(S.on)return;gor();Object.assign(S,{on:true,h:hero.rotation.y,s:0,vy:0,air:false,eg:0,egV:0,yt:0,gd:0,kd:0,bs:0,hv:0,mn:0,ay:0,sp:0,eh:0,spin:0,geri:0,cok:0,sarj:-1,whip:null,bar:null,manual:null,egim:0,egim2:0,w:0,dv:0,zincir:0,tak:-1,bos:0});sil();fare[0]=fare[1]=null;bank.play('impact_metal_light',{vol:.35,rate:1.2})}
 function stop(q){if(!S.on)return;if(!q||!S.kaza)yaz();S.on=false;if(bis)bis.g.visible=false;S.whip=S.bar=S.manual=null;S.sarj=-1;if(S.air){S.air=false;P.y=max(gnd(P.x,P.z),P.y)}bank.level('skateroll',0,{tc:.08});hero.rotation.y=S.h}
 const poz=()=>({eg:S.eg,yt:S.yt,gd:S.gd+S.bs,kd:S.kd,pd:S.pd,tk:S.tk,hv:S.hv,mn:S.mn,ay:S.ay,ck:S.cok,sp:S.sp,eh:S.eh,wh:S.whip?1:0,br:S.bar?1:0})
 function frame(dt){
  if(hudT>0){hudT-=dt;if(hudT<=0)hud.className='skHud'}else if(!S.list.length&&hud.className!=='skHud')hud.className='skHud'
  if(S.on||S.wasOn)bank.level('skateroll',S.on&&!S.air?min(.3,abs(S.s)*.026):0,{rate:.62,tc:.1});S.wasOn=S.on
  if(!S.on)return;hero.rotation.y=S.h+S.spin+S.geri;bis.guncel(poz())
 }
 return {S,step,start,stop,suya,frame,bosluk,tik,poz,gor,get bis(){return bis},get on(){return S.on},get busy(){return S.air},bail:dus}
}
