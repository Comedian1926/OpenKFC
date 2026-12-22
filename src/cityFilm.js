import {datum} from './capital/relief.js'
import {roads,portals} from './capital/plan.js'
import {rainbow} from './capital/bridgeMarket.js'
import {axis,courtOffset as c,bounds} from './capital/scale.js'

export const seconds=8
// Camera x,z,height above local datum, then target x,z,height.
// Translate both ends separately so a facade can stay in view during a dolly.
export const shots=[
  ['御街银杏',-1,52,2.3, 7.4,39,3, 1,40,4.5, 9,35,6],
  ['秋市西铺',-2,53,2.2, -10,57,2.5, -2,66,2.8, -10,69,3.4],
  ['槐下石路',2,77,3.4, 6,67,1, 1,65,1.65, 8,60,2.6],
  ['穿巷入庭',11,79.12,2, 1,79,2.2, -6,79.4,2.4, -15,80,3],
  ['南岸柳色',-58,8,3, -48,21,5, -39,8,5, -38,18,4],
  ['汴河起货',13,19.4,2.1, 26,15,2, 27,19.4,3, 35,14,3],
  ['州桥飞檐',-30,-3,3, 0,0,2, -10,-3,11, 3,-10,3],
  ['樊楼与银杏',-12,-18,3, -22,-30,6, -25,-18,6, -28,-30,9],
  ['北街树冠',0,-25,3, -7,-38,4, 1,-46,7, -9,-54,6],
  ['宣德门',0,c-76,3, 0,c-107,9, 3,c-96,5, 0,c-108,10],
  ['大庆殿',-8,c-274,8, 0,c-321,12, 5,c-299,5, 0,c-321,11],
  ['文德殿',-94,c-268,4, -94,c-318,10, -94,c-296,7, -94,c-318,12],
  ['后苑林荫',-125,c-686,3, -142,c-662,5, -149,c-686,5, -159,c-661,4],
  ['西南坊巷',-1507,926,2.4, -1501,914,3, -1507,906,3, -1500,897,4],
  ['金明池畔',-3984,19,4, -4000,-15,3, -4000,6,6, -4010,-22,4],
  ['南薰入京',0,axis.南薰门+49,7, 0,axis.南薰门,11, 0,axis.南薰门+17,4, 0,axis.南薰门,9],
  ['虹桥过市',rainbow.x,rainbow.z+26,4, 4490,531,6, 4490,534,9, 4490,517,4]
]
for(const {name,x,z} of portals.filter(p=>!p.ring)){
  const d=Math.hypot(x,z),u=x/d,v=z/d
  shots.push([name,x+50*u-12*v,z+50*v+12*u,28,x,z,8,x+30*u+12*v,z+30*v-12*u,19,x,z,7])
}
export function shotPose([,x,z,h,a,b,k,X,Z,H,A,B,K],time){
  const t=Math.min(1,Math.max(0,time/seconds))
  const u=t-.075*Math.sin(2*Math.PI*t)
  const mix=(s,e)=>s+(e-s)*u
  const px=mix(x,X),pz=mix(z,Z),dx=mix(a,A)-px,dz=mix(b,B)-pz
  const y=datum(px,pz)+mix(h,H)
  return {x:px,z:pz,y,yaw:Math.atan2(dx,-dz),pitch:Math.atan2(mix(k,K)-mix(h,H),Math.hypot(dx,dz)),zoom:1,roll:0}
}
// Subdivide long roads with overlap. The two passes face opposite frontages.
export function* streetShots(){
  for(const [i,[x,z,a,b,w]] of roads.entries()){
    const d=Math.hypot(a-x,b-z),n=Math.ceil(d/24)
    for(let j=0;j<n;j++)for(const side of [1,-1]){
      function end(t){
        const u=(a-x)/d,v=(b-z)/d,X=x+t*u,Z=z+t*v
        return [X,Z,3.2,X+6*u-side*v*(w/2+4),Z+6*v+side*u*(w/2+4),3.8]
      }
      yield ['街'+(i+1)+'-'+(j+1)+(side===1?'右':'左'),...end(Math.max(0,j*d/n-2)),...end(Math.min(d,(j+1)*d/n+2))]
    }
  }
}
// At 54° vertical FOV and 16:9 a 100 m nadir frame spans 181 × 102 m.
export function* aerialShots(){
  for(let x=bounds.west+70;x<bounds.east+70;x+=140)
    for(let z=bounds.north+40;z<bounds.south;z+=130)
      yield ['俯拍'+x+'_'+z,x,z,100,x,z-1,0,x,z+80,100,x,z+79,0]
}
