
import * as T from './three.js'
import {SEA,SUN} from './marmara.js'
const {min,max,floor,ceil,abs,atan2,hypot,sqrt}=Math
function rgb(a,b,c){return (255<<24)|(min(255,max(0,c))<<16)|(min(255,max(0,b))<<8)|min(255,max(0,a))}
function mix(a,b,t){
 return 0xff000000|((((a&0xff00ff)*(256-t)+(b&0xff00ff)*t)>>>8)&0xff00ff)|((((a&0xff00)*(256-t)+(b&0xff00)*t)>>>8)&0xff00)
}
export function software(canvas){
const c=canvas.getContext('2d',{alpha:true}),mat=new T.Matrix4(),vp=new T.Matrix4(),frustum=new T.Frustum(),cache=new WeakMap(),vm=new T.Matrix4(),im=new T.Matrix4(),world=new T.Matrix4(),color=new T.Color(),nm=new T.Matrix3()
let haze=0,w,h,depth,img,px,cap=1180,tone,twoSided=false,alpha=0,skyIndex,skyX,skyLen,light=1
function setSize(a,b){
 let scale=min(1.5,cap/a,cap*.84/b)
 w=canvas.width=Math.round(a*scale);h=canvas.height=Math.round(b*scale)
 canvas.style.width=a+'px';canvas.style.height=b+'px'
 depth=new Float32Array(w*h);img=c.createImageData(w,h);px=new Uint32Array(img.data.buffer)
 skyIndex=new Uint16Array(w);skyX=new Float32Array(w);skyLen=new Float32Array(w)
}
let wave=Float32Array.from({length:65536},()=>Math.random())
function background(scene,cam){
 let {data,W,H,mode,p}=scene.userData.sky,M=cam.matrixWorld.elements,f=cam.projectionMatrix.elements[5]*h*.5,t=floor(performance.now()/102)
 let ang=atan2(-M[8],M[10]),ct=h*.5,F=M[5],hor=ct-f*M[9]/max(.001,F),sun=f*Math.tan(SUN-ang)+w*.5,vis=Math.cos(ang-SUN)>.05
 let deep=p[7],mid=p[6],top=p[0],inv=1/(f*(cam.position.y-SEA))
 for(let x=0;x<w;x++){skyLen[x]=((x-w*.5)/f)**2}
 for(let y=0;y<h;y++){
  let a=(ct-y)/f,off=y*w,d=a*F-M[9],r=F+a*M[9]
  depth.fill(max(0,(y-hor)*F*inv),off,off+w)
  if(d>0){
   for(let x=0;x<w;x++){
    if(!(y%3))skyIndex[x]=floor((ang+atan2(x-w*.5,f*r)+Math.PI*3)*W/(2*Math.PI))%W
    let sy=max(0,floor(H*(1-d/sqrt(1+a*a+skyLen[x]))))
    px[off+x]=data[sy*W+skyIndex[x]]
   }
  }else{
   let k=Math.exp(d*3.8),a=Math.exp(d*10),R=(deep[0]+(mid[0]-deep[0])*k)*(1-a)+top[0]*a,G=(deep[1]+(mid[1]-deep[1])*k)*(1-a)+top[1]*a,B=(deep[2]+(mid[2]-deep[2])*k)*(1-a)+top[2]*a
   let row=wave[(y*4811+t)&65535],seed=y*3931+floor(t*.5),sx=sun+f*(row-.5)*.109
   for(let x=0;x<w;x++){
    let n=wave[(seed+(x>>3))&65535]*.39+row*.46+wave[(x+seed)&65535]*.15,dx=(x-sx)/f
    let spec=vis?(.34+max(0,n-.52)*4)/(1+dx*dx*300):0,df=(n-.49)*49
    px[off+x]=rgb(R+df+spec*(mode===2?88:315),G+df+spec*(mode===2?93:185),B+df+spec*(mode===2?127:91))
   }
  }
 }
}
function triangle(x,y,z,u,v,s,a,b,d,col,tex,tri){
 let lo=max(0,ceil(min(x,u,a))),hi=min(w-1,floor(max(x,u,a))),bot=min(h-1,floor(max(y,v,b))),top=max(0,ceil(min(y,v,b)))
 if(lo>hi||bot<top)return
 let den=(v-b)*(x-a)+(a-u)*(y-b);if(abs(den)<.015)return
 let dx=(v-b)/den,dy=(a-u)/den,ex=(b-y)/den,ey=(x-a)/den
 if(den>0&&!twoSided)return
 // Intersect the three half spaces once per scanline, not once per pixel.
 // Especially important for thin floorboards that cross the near plane.
 let dz=(z-d)*dx+(s-d)*ex,fx=dx+ex
 let f0=dx*(lo-a)+dy*(top-b),g0=ex*(lo-a)+ey*(top-b)
 for(let j=top;j<=bot;j++,f0+=dy,g0+=ey){
  let left=0,right=hi-lo,offset=1-f0-g0
  if(dx>0)left=max(left,-f0/dx);else if(dx<0)right=min(right,-f0/dx);else if(f0<0)continue
  if(ex>0)left=max(left,-g0/ex);else if(ex<0)right=min(right,-g0/ex);else if(g0<0)continue
  if(fx<0)left=max(left,offset/fx);else if(fx>0)right=min(right,offset/fx);else if(offset<0)continue
  let start=ceil(left-.00001),end=floor(right+.00001)
  if(start>end)continue
  let f=f0+dx*start,g=g0+ex*start,idx=j*w+lo+start,limit=idx+end-start,q=d+(z-d)*f+(s-d)*g
  if(!tex&&!alpha){
   for(;idx<=limit;idx++,q+=dz)if(q>depth[idx]){depth[idx]=q;px[idx]=col}
  }else if(alpha){
   for(;idx<=limit;idx++,q+=dz)if(q>depth[idx])px[idx]=mix(px[idx],col,alpha)
  }else if(tex.atlas){
   const uv=tex.uv,off=tri*2,u0=uv[off],u1=uv[off+2],u2=uv[off+4],v0=uv[off+1],v1=uv[off+3],v2=uv[off+5]
   for(;idx<=limit;idx++,f+=dx,g+=ex,q+=dz){
    if(q<=depth[idx])continue
    depth[idx]=q
    const i=f*z/q,k=g*s/q,l=1-i-k
    const X=((u0*i+u1*k+u2*l)*1024)|0,Y=min(1023,max(0,((1-v0*i-v1*k-v2*l)*1024)|0))
    const a=tex.data[Y*1024+X]
    px[idx]=rgb((col&255)*((a&255)+1)/256,((col>>8)&255)*(((a>>8)&255)+1)/256,((col>>16)&255)*(((a>>16)&255)+1)/256)
   }
  }else{
   for(;idx<=limit;idx++,f+=dx,g+=ex,q+=dz){
    if(q<=depth[idx])continue
    depth[idx]=q
    let U=tri?(1-f*z/q):(1-f*z/q-g*s/q),V=tri?(f*z+g*s)/q:g*s/q
    px[idx]=tex.data[max(0,min(tex.h-1,floor(tex.h*V)))*tex.w+max(0,min(tex.w-1,floor(tex.w*U)))]
   }
  }
 }
}
function buffer(o){
 const g=o.geometry,m=o.material
 let p=o.isSkinnedMesh?new Float32Array(g.attributes.position.count*3):g.attributes.position.array,n=g.attributes.normal?.array,ix=g.index?.array,vc=g.attributes.color?.array
 let obj={p,n,ix,pts:new Float32Array(p.length)}
 if(m.map){
  let canvas=m.map.image
  obj.tex={w:canvas.width,h:canvas.height,atlas:o.userData.atlas,uv:g.attributes.uv?.array,data:o.userData.pixels||new Uint32Array(canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.buffer)}
 }
 let cl=o.instanceColor?.array||vc
 if(cl){
  obj.colors=new Uint8ClampedArray(cl.length)
  for(let i=0;i<cl.length;i+=3)color.fromArray(cl,i).convertLinearToSRGB().multiplyScalar(255).toArray(obj.colors,i)
 }
 cache.set(o,obj);return obj
}
const skinVertex=new T.Vector3()
function draw(o){
 let data=cache.get(o)||buffer(o),m=o.material
 let {p,ix,n,pts,tex,colors}=data
 if(o.isSkinnedMesh){
  const g=o.geometry
  if(!data.skinned){
   data.skinned=new Float32Array(p.length);data.normal=new Float32Array(p.length)
   for(let i=0;i<p.length;i+=3)skinVertex.fromBufferAttribute(g.attributes.normal,i/3).toArray(data.normal,i)
  }
  p=data.skinned;n=data.normal
  for(let i=0;i<p.length;i+=3)o.getVertexPosition(i/3,skinVertex).toArray(p,i)
 }
 if(tex&&o.userData.pixels)tex.data=o.userData.pixels
 let inst=o.isInstancedMesh,water=m.isShaderMaterial,basic=m.isMeshBasicMaterial||water
 twoSided=m.side===T.DoubleSide
 alpha=m.transparent?floor(m.opacity*200):0
 let base=m.color?color.copy(m.color).convertLinearToSRGB().multiplyScalar(255):color.setRGB(41,186,198),R=base.r,G=base.g,B=base.b
 let count=inst?o.count:1,half=w*.5,hh=h*.5
 vm.multiplyMatrices(vp,o.matrixWorld)
 for(let l=0;l<count;l++){
  let e=vm.elements,mx=o.matrixWorld
  if(inst){
   o.getMatrixAt(l,im);e=mat.multiplyMatrices(vm,im).elements
   let size=im.elements,rad=abs(size[0])+abs(size[5])+abs(size[10])+abs(size[2])+abs(size[8])
   if(e[15]<-rad||abs(e[12])>e[15]+rad*2||abs(e[13])>e[15]+rad*2)continue
   mx=world.multiplyMatrices(o.matrixWorld,im)
   R=colors[l*3];G=colors[l*3+1];B=colors[l*3+2]
  }
  let N=nm.getNormalMatrix(mx).elements
  let nx=.19*N[0]+.31*N[1]-.19*N[2],ny=.19*N[3]+.31*N[4]-.19*N[5],nz=.19*N[6]+.31*N[7]-.19*N[8]
  for(let i=0;i<p.length;i+=3){
   let x=p[i],y=p[i+1],z=p[i+2],q=e[3]*x+e[7]*y+e[11]*z+e[15]
   pts[i+2]=q;pts[i]=(e[0]*x+e[4]*y+e[8]*z+e[12])*half;pts[i+1]=-(e[1]*x+e[5]*y+e[9]*z+e[13])*hh
  }
  let len=ix?ix.length:p.length/3
  for(let i=0;i<len;i+=3){
   let a=ix?ix[i]*3:i*3,b=ix?ix[i+1]*3:a+3,d=ix?ix[i+2]*3:a+6
   let z=pts[a+2],s=pts[b+2],k=pts[d+2]
   if(max(z,s,k)<.055||min(z,s,k)>1530)continue
   let x=pts[a]/z,y=pts[a+1]/z,u=pts[b]/s,v=pts[b+1]/s,L=pts[d]/k,J=pts[d+1]/k
   if(min(z,s,k)>.055&&(min(x,u,L)>half||max(x,u,L)<-half||min(y,v,J)>hh||max(y,v,J)<-hh||((u-x)*(J-y)-(v-y)*(L-x)>0&&m.side!==T.DoubleSide)))continue
   if(!inst&&colors){R=colors[a];G=colors[a+1];B=colors[a+2]}
   let br=1
   if(!basic&&n){
    let ax=n[a],ay=n[a+1],az=n[a+2],dir=nx*ax+ny*ay+nz*az
    if(inst||mx.elements[0]!==1)dir/=sqrt((N[0]*ax+N[3]*ay+N[6]*az)**2+(N[1]*ax+N[4]*ay+N[7]*az)**2+(N[2]*ax+N[5]*ay+N[8]*az)**2)||1
    br=light*(.775+dir*.72+max(0,dir)*.32)
   }
   let fog=min(haze?.94:.68,max(0,(z-30)*[.00056,.0023,.0085,.0045,.0037][haze])),lit=br*(1-fog)
   let col=o.userData.cutout?0:rgb(R*lit*(basic?1:tone[0])+tone[3]*fog,G*lit+tone[4]*fog,B*lit*(basic?1:tone[1])+(basic?0:tone[2])+tone[5]*fog)
   if(min(z,s,k)>.055)triangle(x+half,y+hh,1/z,u+half,v+hh,1/s,L+half,J+hh,1/k,col,tex?.atlas&&tex.uv[2*a]>.8?null:tex,tex?.atlas?a/3:i===3)
   else{
    let poly=[]
    for(let [f,g] of [[a,b],[b,d],[d,a]]){
     let m=pts[f+2],q=pts[g+2]
     if(m>.055)poly.push([pts[f]/m+half,pts[f+1]/m+hh,1/m])
     if((m>.055)!=(q>.055)){let r=(.055-m)/(q-m);poly.push([(pts[f]+r*(pts[g]-pts[f]))/.055+half,(pts[f+1]+r*(pts[g+1]-pts[f+1]))/.055+hh,1/.055])}
    }
    for(let j=2;j<poly.length;j++)triangle(...poly[0],...poly[j-1],...poly[j],col)
   }
  }
 }
}
function render(scene,cam){
 scene.updateMatrixWorld();cam.updateMatrixWorld();vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(vp)
 if(scene.userData.preview){depth.fill(0);px.fill(0)}else background(scene,cam)
 haze=scene.userData.weather||0;let mode=scene.userData.sky.mode
 tone=[[1.087,.94,7,238,150,133],[1.04,1,2,180,216,235],[.91,1.36,13,93,76,140]][mode]
 light+=((mode===2?(scene.userData.indoor?.81:.49):1)-light)*.09
 let trans=[]
 scene.traverseVisible(o=>{
  if(!o.isMesh||o.material.isShaderMaterial&&o.geometry.parameters.width!==5.7)return
  if(o.frustumCulled&&!frustum.intersectsObject(o))return
  if(o.material.transparent)trans.push(o);else draw(o)
 })
 trans.sort((a,b)=>a.renderOrder-b.renderOrder).forEach(draw);c.putImageData(img,0,0)
}
return {domElement:canvas,setSize,setPixelRatio(){},quality(n){if(cap!==n){cap=n;setSize(innerWidth,innerHeight)}},shadowMap:{},render}}

