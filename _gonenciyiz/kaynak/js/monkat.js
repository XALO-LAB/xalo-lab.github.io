import {registerTableGame} from './masa.js'
import {kur,hamle,bekleyen,sure,tik,bot,oto,gorus,kontrol} from './onkat.js'
registerTableGame({id:'onkat',name:'Onuncu Kat',min:3,max:6,options:[{k:'T',v:[[10,'10 kat'],[7,'7 kat, kısa']],d:0}],setup:({n,names,bots,opt})=>{const S={n,names:[...names],bots:[...bots],T:opt.T,turnKey:0,oy:0};kur(S);return S},rename(S,p,a,b){S.names[p]=a;S.bots[p]=b},turn:bekleyen,sure,tik,act:hamle,over:S=>!!S.bitti,auto:(S,p)=>oto(gorus(S,p),p),bot,view:gorus,tags:()=>[],hud:()=>({}),table:()=>[],kontrol:S=>{kontrol(S);globalThis.TUR=S.turNo}})
