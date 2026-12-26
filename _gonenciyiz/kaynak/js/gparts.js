
import {football} from './gfoot.js'
import {range} from './grange.js'
import {wild} from './gwild.js'
import {air} from './gair.js'
import {places} from './gpoi.js'
import {map} from './gmap.js'
import {village} from './gkoy.js'
import {deep} from './gdeep.js'
import {fun} from './gfun.js'
import {alive} from './gcan.js'
import {etkinlik} from './getk.js'
import {zemheri} from './zemheri.js'
import {bisikletYeri} from './gbisiklet.js'
import {parkur} from './gparkur.js'
// Gönen içerikleri; sıra yükleme sırasıdır
export function gonenParts(c){
 const KEY='gonenciyiz.gonen',store=c.store={d:{},save(){try{localStorage.setItem(KEY,JSON.stringify(store.d))}catch{}}};try{store.d=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
 c.onStore?.(store);
 return [
 async w=>w.W.foot=football(c,w),
 async w=>w.W.range=await range(c,w),
 w=>parkur(c,w),
 w=>village(c,w),
 w=>wild(c,w),
 async w=>w.W.poi=await places(c,w),
 async w=>air(c,w),
 w=>alive(c,w),
 async w=>deep(c,w),
 async w=>w.W.fun=fun(c,w),
 async w=>w.W.etk=await etkinlik(c,w),
 async w=>zemheri(c,w),
 w=>bisikletYeri(c,w),
 async w=>c.dolmus?.(w),
 async w=>c.bowling?.(w),
 async w=>w.W.map=map(c,w)
]}

