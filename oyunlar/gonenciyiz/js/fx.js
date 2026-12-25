
import * as T from './three.js'
// Sinematik son işlem hattı (yalnız masaüstü WebGL2):
//  HDR sahne (MSAA, HalfFloat) → çok kademeli bloom → güneş ışınları (ekran uzayı radyal örnekleme)
//  → lens: yağmur damlaları / kırağı / kromatik sapma → renk derecelendirme, yumuşak omuzlu ton eşleme,
//  vinyet, film greni, sinema bantları. Sarhoşluk / kafa / darbe efektleri aynı geçişte.
export function postFX(renderer,gpu){
 if(!gpu)return {ornek(){},render:(scene,cam)=>renderer.render(scene,cam)}
 const size=new T.Vector2()
 const opts={type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}
 const target=new T.WebGLRenderTarget(4,4,{samples:4,type:T.HalfFloatType,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)})
 const vol=[0,1].map(()=>new T.WebGLRenderTarget(4,4,opts))
 const LEVELS=6,down=[],up=[]
 for(let i=0;i<LEVELS;i++){down.push(new T.WebGLRenderTarget(4,4,opts));up.push(new T.WebGLRenderTarget(4,4,opts))}
 const rays=new T.WebGLRenderTarget(4,4,opts)
 const vert='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),screen=new T.Scene(),flat=new T.Camera()
 quad.frustumCulled=false;screen.add(quad)
 const mat=(fragmentShader,uniforms)=>new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader,depthTest:false,depthWrite:false,blending:T.NoBlending})
 // 1) parlak geçiş + aşağı örnekleme (13 dokunuşlu Jimenez filtresi)
 const downMat=mat(`uniform sampler2D tex;uniform vec2 texel;uniform float threshold,first;varying vec2 vUv;
  vec3 s(vec2 o){vec3 c=texture2D(tex,vUv+o*texel).rgb;return (c.r>=0.&&c.r<6e4&&c.g>=0.&&c.g<6e4&&c.b>=0.&&c.b<6e4)?min(c,vec3(64.)):vec3(0.);}
  void main(){
   vec3 a=s(vec2(-2,2)),b=s(vec2(0,2)),c=s(vec2(2,2)),d=s(vec2(-2,0)),e=s(vec2(0)),f=s(vec2(2,0)),g=s(vec2(-2,-2)),h=s(vec2(0,-2)),i=s(vec2(2,-2)),j=s(vec2(-1,1)),k=s(vec2(1,1)),l=s(vec2(-1,-1)),m=s(vec2(1,-1));
   vec3 col=e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125;
   if(any(isnan(col))||any(isinf(col)))col=vec3(0.);
   if(first>.5){float br=max(col.r,max(col.g,col.b));float soft=clamp(br-threshold+.35,0.,.7);soft=soft*soft/2.8;col*=max(soft,br-threshold)/max(br,1e-4);col=min(col,vec3(24.));}
   gl_FragColor=vec4(col,1.);}`,{tex:{value:null},texel:{value:new T.Vector2()},threshold:{value:1.0},first:{value:0}})
 // 2) yukarı örnekleme (çadır filtresi) + bir alt kademeyle toplama
 const upMat=mat(`uniform sampler2D tex,base;uniform vec2 texel;uniform float radius;varying vec2 vUv;
  vec3 s(vec2 o){return texture2D(tex,vUv+o*texel*radius).rgb;}
  void main(){
   vec3 col=s(vec2(0))*4.+(s(vec2(-1,0))+s(vec2(1,0))+s(vec2(0,-1))+s(vec2(0,1)))*2.+s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1));
   gl_FragColor=vec4(col/16.+texture2D(base,vUv).rgb,1.);}`,{tex:{value:null},base:{value:null},texel:{value:new T.Vector2()},radius:{value:1}})
 // 3) güneş ışınları: parlak yarım çözünürlük görüntüyü güneşe doğru sürükle
 const rayMat=mat(`uniform sampler2D tex;uniform vec2 sun;uniform float aspect,power;varying vec2 vUv;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){
   vec2 dir=(sun-vUv);vec2 st=dir/48.;vec2 uv=vUv+st*h(vUv*913.);float decay=1.,acc=0.;vec3 col=vec3(0.);
   for(int i=0;i<48;i++){vec3 c=texture2D(tex,uv).rgb;col+=c*decay;decay*=.962;uv+=st;}
   float fall=exp(-length((vUv-sun)*vec2(aspect,1.))*1.6);
   gl_FragColor=vec4(col/48.*power*fall,1.);}`,{tex:{value:null},sun:{value:new T.Vector2(.5,.5)},aspect:{value:1},power:{value:0}})
 // 4) havadaki ışık: görüş ışını boyunca güneşin gölge haritası örneklenir. Yaprak gölgesi neredeyse huzme orada kesilir;
 //    doğrultu, kalınlık ve kıpırtı sahnenin kendisinden gelir. Güneşe bakınca belirginleşir (ileri saçılma).
 const volMat=mat(`#include <packing>
  uniform sampler2D dep,shm;uniform mat4 inv,smat;uniform vec3 eye,sun,col;uniform vec2 nf;uniform float k,time,far;varying vec2 vUv;
  float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+1.),f.x),f.y),f.z);}
  void main(){
   float z=texture2D(dep,vUv).r;vec4 w=inv*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 p=w.xyz/w.w,d=p-eye;float L=length(d);d/=L;
   float M=min(L,far),st=M/18.,j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));float a=0.;
   for(int i=0;i<18;i++){
    float t=(float(i)+j)*st;vec3 q=eye+d*t;vec4 s=smat*vec4(q,1.);vec3 c=s.xyz/s.w;
    vec2 e=smoothstep(vec2(0.),vec2(.08),c.xy)*(1.-smoothstep(vec2(.92),vec2(1.),c.xy));float in_=e.x*e.y;
    float lit=in_>0.?step(c.z-.0012,unpackRGBAToDepth(texture2D(shm,c.xy))):0.;
    float hz=exp(-max(0.,q.y-eye.y+1.)*.085),mist=.55+.9*n3(q*vec3(.16,.3,.16)+vec3(time*.05,-time*.02,time*.03));
    a+=lit*in_*hz*mist*exp(-t*.032)*smoothstep(.4,2.5,t);
   }
   a*=st;float c=dot(d,sun),g=.62,ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.16+.035;
   gl_FragColor=vec4(col*a*ph*k,L);}`,{dep:{value:null},shm:{value:null},inv:{value:new T.Matrix4()},smat:{value:new T.Matrix4()},eye:{value:new T.Vector3()},sun:{value:new T.Vector3()},col:{value:new T.Color()},nf:{value:new T.Vector2()},k:{value:0},time:{value:0},far:{value:30}})
 // derinliği gözeten bulanıklık: ağaç kenarından taşmaz, titrek örnekleri eritir
 const volBlur=mat(`uniform sampler2D tex;uniform vec2 dir;varying vec2 vUv;void main(){vec4 c=texture2D(tex,vUv);vec3 s=c.rgb*.2;float w=.2;for(int i=1;i<5;i++){float f=float(i),g=exp(-f*f*.1)*.2;for(int q=-1;q<2;q+=2){vec4 n=texture2D(tex,vUv+dir*f*float(q));float e=g*exp(-abs(n.a-c.a)/(.25+c.a*.06));s+=n.rgb*e;w+=e;}}gl_FragColor=vec4(s/w,c.a);}`,{tex:{value:null},dir:{value:new T.Vector2()}})
 const uniforms={delik:{value:0},vol:{value:null},volK:{value:0},tex:{value:target.texture},bloom:{value:null},rays:{value:null},time:{value:0},drunk:{value:0},high:{value:0},hit:{value:0},aspect:{value:1},
  res:{value:new T.Vector2(1,1)},bloomK:{value:.32},grainK:{value:1},vigK:{value:1},caK:{value:1},wet:{value:0},frost:{value:0},bars:{value:0},exposure:{value:1},night:{value:0},fade:{value:0},korku:{value:0}}
 const final=mat(`
  uniform sampler2D tex,bloom,rays,vol;uniform float delik,volK,time,drunk,high,hit,aspect,bloomK,wet,frost,bars,exposure,night,fade,korku,grainK,vigK,caK;uniform vec2 res;varying vec2 vUv;
  // sürücüler isnan'ı atlayabilir: karşılaştırma ile de sınanır
  bool bad(vec3 c){return !(c.r>=-1e4&&c.r<6e4&&c.g>=-1e4&&c.g<6e4&&c.b>=-1e4&&c.b<6e4)||any(isnan(c))||any(isinf(c));}
  vec4 S(vec2 u){u=clamp(u,vec2(.001),vec2(.999));vec4 c=texture2D(tex,u);if(!bad(c.rgb))return vec4(c.rgb,delik>.5?clamp(c.a,0.,1.):1.); // delik: YouTube ekranı tuvalin altından bu açıklıktan görünür
   vec2 px=1./res;for(int r=1;r<9;r++){vec3 acc=vec3(0.);float n=0.;float R=float(r*r)*.5+1.;for(int k=0;k<8;k++){float a=float(k)*.7854+float(r)*.4;vec3 q=texture2D(tex,clamp(u+vec2(cos(a),sin(a))*R*px,vec2(.001),vec2(.999))).rgb;if(!bad(q)){acc+=q;n+=1.;}}if(n>2.)return vec4(acc/n,1.);}
   return vec4(.5,.5,.5,1.);}
  float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  vec2 H2(vec2 p){return vec2(H(p),H(p+17.31));}
  float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
  // camdaki damlalar: duran iri damlalar + süzülen izler; kırılma ofseti ve maske döndürür
  vec3 drops(vec2 uv,float t){
   vec2 off=vec2(0.);float m=0.;
   for(int l=0;l<3;l++){
    float fl=float(l),sc=7.+fl*6.;
    vec2 g=uv*vec2(sc*aspect,sc);vec2 id=floor(g),f=fract(g)-.5;
    vec2 r=H2(id+fl*31.7);float life=fract(t*(.12+.06*r.x)+r.y);
    vec2 p=(r-.5)*.6;float rad=(.09+.13*r.y)*(1.-fl*.22)*(1.-smoothstep(.75,1.,life))*step(.38,r.x);
    vec2 d=f-p;d.y*=1.+.35*smoothstep(0.,.4,d.y);
    float k=rad>.004?1.-smoothstep(rad*.45,rad,length(d)):0.;off+=d*k*1.6/sc;m=max(m,k);
   }
   // süzülen damlalar
   vec2 g=uv*vec2(14.*aspect,2.);vec2 id=floor(g);vec2 r=H2(id+3.3);
   float y=fract(-t*(.18+.25*r.x)+r.y);vec2 f=vec2(fract(g.x)-.5-(r.y-.5)*.5+.04*sin(uv.y*40.+r.x*9.),fract(g.y)-y);
   f.x*=2.4;float k=(1.-smoothstep(.04,.09,length(f*vec2(1.,3.))))*step(.55,r.x);
   float trail=(1.-smoothstep(0.,.05,abs(f.x)*.6))*smoothstep(0.,.25,f.y)*step(.55,r.x)*.35*step(0.,f.y);
   off+=f*k*.02;m=max(m,max(k,trail));
   return vec3(off,m);
  }
  vec3 tonemap(vec3 x){x*=exposure;vec3 a=x*(2.51*x+.03),b=x*(2.43*x+.59)+.14;vec3 aces=clamp(a/b,0.,1.);return mix(x/(1.+x*.18),aces,.42);}
  void main(){
   vec2 uv=vUv,c=uv-.5;
   float d=drunk,h=high;
   uv+=d*.011*vec2(sin(uv.y*8.+time*1.7),cos(uv.x*6.+time*1.25));
   uv+=h*.006*vec2(sin(uv.y*13.+time*.8),sin(uv.x*11.-time*.9));
   uv=.5+(uv-.5)*(1.-.012*h*(.5+.5*sin(time*1.1)));
   float dm=0.;
   if(wet>.01){vec3 dr=drops(uv,time);uv+=dr.xy*wet;dm=dr.z*wet;}
   float fr=0.;
   if(frost>.01){float e=length(c*vec2(aspect,1.));float n=N(uv*38.)*.6+N(uv*90.)*.4;fr=smoothstep(.52,.95,e+n*.28)*frost;uv+=(vec2(N(uv*60.),N(uv*60.+7.))-.5)*.012*fr;}
   vec4 base=S(uv);
   float ca=(.0009+.003*h+.0035*d+.012*hit+.004*dm)*(.35+length(c)*2.2)*caK;
   vec2 dir=normalize(c+1e-5);
   vec3 col=vec3(S(uv+dir*ca).r,base.g,S(uv-dir*ca).b);
   float ghost=smoothstep(.12,.9,d)*.55;
   vec2 off=vec2(.007+.024*d,.003+.006*d)*vec2(sin(time*.9),cos(time*.7));
   col=mix(col,(S(uv+off).rgb+S(uv-off*.6).rgb)*.5,ghost);
   if(h>.01){vec3 glow=vec3(0.);float r=.004+.014*h;
    for(int i=0;i<12;i++){float a=float(i)*.5236+time*.05;vec2 o=vec2(cos(a)/aspect,sin(a))*r*(1.+mod(float(i),3.));glow+=max(S(uv+o).rgb-vec3(.5),0.);}
    col+=glow*.2*h;}
   vec3 bl=texture2D(bloom,uv).rgb;
   col+=bl*(bloomK+.25*h+.15*d+.25*dm);
   col+=texture2D(rays,vUv).rgb;if(volK>.5)col+=texture2D(vol,uv).rgb;
   // damla içi hafif bulanık/aydınlık
   col=mix(col,col*1.06+bl*.4,dm*.6);
   // kırağı: kenarlarda süt beyazı, kristal deseni
   col=mix(col,vec3(.86,.92,1.)*(.75+.35*N(uv*140.)),fr*.72);
   col=max(col,vec3(0.));if(any(isnan(col))||any(isinf(col)))col=vec3(0.);col=min(col,vec3(48.));
   col=tonemap(col);
   // derecelendirme: gölgeler hafif camgöbeği, ışıklar sıcak
   float l=dot(col,vec3(.2126,.7152,.0722));
   col+=mix(vec3(-.006,.004,.014),vec3(.012,.004,-.01),smoothstep(.15,.75,l))*(1.-night*.5);
   col=mix(vec3(l),col,(1.06+.65*h-.25*d)*(1.-.42*korku));
   col=(col-.5)*1.035+.5;
   col*=1.+.1*h*sin(time*1.7+uv.x*3.+uv.y*2.);
   col+=h*.05*vec3(.6+.4*sin(time*.6),.5+.5*sin(time*.6+2.1),.5+.5*sin(time*.6+4.2))*smoothstep(.2,.9,length(c));
   float vig=1.-smoothstep(.22,.95,length(c*vec2(aspect*.75,1.))*(1.+d*.8));
   col*=mix(1.,vig,(.32+.35*d+.2*h+.15*night)*vigK);
   col+=(H(vUv*res+fract(time*7.3)*91.)-.5)*(.022+.02*night)*grainK*(.28+.72*smoothstep(0.,.3,dot(col,vec3(.3,.59,.11))));
   float bar=step(abs(c.y),.5-bars*.11);
   col*=bar*(1.-fade);
   gl_FragColor=vec4(clamp(col,0.,1.),max(max(base.a,1.-bar),fade));
   #include <colorspace_fragment>
  }`,uniforms)
 const pass=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);renderer.render(screen,flat)}
 const v=new T.Vector3(),fwd=new T.Vector3()
 return {
  // kenar yumuşatma: ekran kartını en çok yoran ayarlardan biri, düşük önayarda kapanır
  ornek(n){if(target.samples!==n){target.samples=n;target.dispose()}},
  render(scene,cam,{drunk=0,high=0,hit=0,time=0,wet=0,frost=0,bars=0,sun=null,sunPower=0,night=0,fade=0,korku=0,delik=0,exposure=1,bloom=.26,grain=1,vignette=1,ca=1,volume=null}){
   renderer.getDrawingBufferSize(size)
   if(target.width!==size.x||target.height!==size.y){
    target.setSize(size.x,size.y)
    let w=size.x,h=size.y
    for(let i=0;i<LEVELS;i++){w=Math.max(1,w>>1);h=Math.max(1,h>>1);down[i].setSize(w,h);up[i].setSize(w,h)}
    rays.setSize(Math.max(1,size.x>>1),Math.max(1,size.y>>1));for(const v of vol)v.setSize(Math.max(1,size.x>>1),Math.max(1,size.y>>1))
   }
   const auto=renderer.autoClear
   renderer.setRenderTarget(target);renderer.render(scene,cam)
   // bloom zinciri
   let src=target.texture,sw=size.x,sh=size.y
   for(let i=0;i<LEVELS;i++){
    downMat.uniforms.tex.value=src;downMat.uniforms.texel.value.set(1/sw,1/sh);downMat.uniforms.first.value=i===0?1:0
    pass(downMat,down[i]);src=down[i].texture;sw=down[i].width;sh=down[i].height
   }
   let acc=down[LEVELS-1].texture
   for(let i=LEVELS-2;i>=0;i--){
    upMat.uniforms.tex.value=acc;upMat.uniforms.base.value=down[i].texture;upMat.uniforms.texel.value.set(1/down[i+1].width,1/down[i+1].height)
    pass(upMat,up[i]);acc=up[i].texture
   }
   // güneş ışınları
   let power=0
   if(sun&&sunPower>0){
    v.copy(sun);cam.getWorldDirection(fwd)
    const facing=fwd.dot(v.clone().sub(cam.position).normalize())
    v.project(cam)
    if(facing>0){
     const sx=v.x*.5+.5,sy=v.y*.5+.5
     power=sunPower*Math.max(0,facing)**2*Math.max(0,1-Math.max(Math.abs(v.x),Math.abs(v.y))*.55)
     rayMat.uniforms.sun.value.set(sx,sy)
    }
   }
   rayMat.uniforms.power.value=power;rayMat.uniforms.aspect.value=size.x/size.y;rayMat.uniforms.tex.value=down[0].texture
   if(power>.01)pass(rayMat,rays);else{renderer.setRenderTarget(rays);renderer.clear()}
   const sm=volume&&volume.k>.004&&volume.light.shadow.map?.texture;uniforms.volK.value=sm?1:0
   if(sm){const u=volMat.uniforms,l=volume.light;u.dep.value=target.depthTexture;u.shm.value=sm;u.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);u.smat.value.copy(l.shadow.matrix);u.eye.value.setFromMatrixPosition(cam.matrixWorld);u.sun.value.copy(l.position).sub(l.target.position).normalize();u.col.value.copy(l.color);u.k.value=volume.k;u.time.value=time;u.far.value=volume.far||30
    pass(volMat,vol[0]);volBlur.uniforms.tex.value=vol[0].texture;volBlur.uniforms.dir.value.set(1/vol[0].width,0);pass(volBlur,vol[1]);volBlur.uniforms.tex.value=vol[1].texture;volBlur.uniforms.dir.value.set(0,1/vol[0].height);pass(volBlur,vol[0]);uniforms.vol.value=vol[0].texture}
   uniforms.bloom.value=up[0].texture;uniforms.rays.value=rays.texture
   uniforms.drunk.value=Math.min(1.3,drunk);uniforms.high.value=Math.min(1.6,high);uniforms.hit.value=hit
   uniforms.time.value=time;uniforms.aspect.value=size.x/size.y;uniforms.res.value.set(size.x,size.y)
   uniforms.wet.value=wet;uniforms.frost.value=frost;uniforms.bars.value=bars;uniforms.night.value=night;uniforms.korku.value=korku;uniforms.delik.value=delik;uniforms.fade.value=fade;uniforms.exposure.value=exposure;uniforms.bloomK.value=bloom;uniforms.grainK.value=grain;uniforms.vigK.value=vignette;uniforms.caK.value=ca
   pass(final,null)
   renderer.autoClear=auto
  }
 }
}

