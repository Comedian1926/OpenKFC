import {laneOverlap} from './pageLatency.js'
import {rng} from '../craft.js'
import {addressKey} from './trades.js'

// A pair of households shares a short working lane. Both doors, the
// central passage and both exits must fit, or the whole pair is discarded.
export function courtside(i,j,lots,yards,forms,add){
  const r=rng(addressKey(i+49,j-31)),before=lots.length
  for(const o of lots){
    yards.push(...(o.yard||[]),...(o.stoops||[]),...(o.stand?.parts||[]))
    if(!o.roof)continue
    const c=[1,0,-1,0][o.side],s=[0,1,0,-1][o.side]
    const [w,d]=forms[o.type],v=d/2+(o.trade?2.4:1.17)
    yards.push({x:o.x+s*v,z:o.z+c*v,w:s?v-d/2:w/2,d:s?w/2:v-d/2})
  }
  const overlaps=laneOverlap(lots,yards)
  const district=addressKey(Math.floor(i/2),Math.floor(j/2))%4
  const cap=[8,14,18,22][district]
  // Try paired homes first. On shallower plots allow a single cottage
  // with a forecourt, oriented towards the existing open ground.
  for(let k=0;k<340&&lots.length-before<cap;k++){
    const x=i*144+11+r()*122,z=j*144+11+r()*122
    const side=r()<.5?0:1,c=1-side,s=side
    if(k>=200){
      const sign=r()<.5?-1:1
      const lane={x:x+s*sign*4.74,z:z+c*sign*4.74,w:s?2.04:4.42,d:s?4.42:2.04}
      if(Math.abs(lane.x-i*144-72)+lane.w>71||Math.abs(lane.z-j*144-72)+lane.d>71)continue
      if(overlaps(lane))continue
      if(add(x,z,14,side+(sign<0?2:0),'mews')){
        lots.at(-1).apron=lane
        yards.push(lane)
      }
      continue
    }
    const gap=2.96+r()*.61
    for(let row=0;row<3&&lots.length-before<cap;row++){
      const a=x+row*11.4*c,b=z-row*11.4*s
      const lane={x:a,z:b,w:s?gap:5.7,d:s?5.7:gap}
      if(overlaps(lane,.12,row>0))break
      const start=lots.length
      for(const sign of [-1,1]){
        const type=r()<.47?14:r()<.48?5:r()<.56?15:2
        const offset=sign*(forms[type][1]/2+gap),shift=(r()-.5)*.86
        if(!add(a+c*shift+s*offset,b-s*shift+c*offset,type,side+(sign>0?2:0),'mews'))break
      }
      if(lots.length!==start+2){lots.length=start;break}
      lots[start].passage=lane
      yards.push(lane)
    }
  }
}

// Fit rear kitchens and storehouses along the axis of an existing house.
// Run last so no existing frontage, tree, gate or street address is rerolled.
export function serviceWings(i,j,lots,yards,forms,add){
  const homes=lots.filter(o=>o.roof)
  if(homes.length<5)return
  const cap=Math.min(6,Math.ceil(homes.length*.065)),start=lots.length
  const random=rng(addressKey(i-173,j+79))
  for(const o of lots){
    yards.push(...(o.yard||[]),...(o.stoops||[]),...(o.stand?.parts||[]))
    if(o.apron)yards.push(o.apron)
    if(o.passage)yards.push(o.passage)
    if(!o.roof)continue
    const sign=o.side<2?1:-1
    const reach=o.trade?2.65:1.65
    yards.push(o.side%2?{x:o.x+sign*(o.w+reach/2),z:o.z,w:reach/2,d:o.d}
      :{x:o.x,z:o.z+sign*(o.d+reach/2),w:o.w,d:reach/2})
  }
  const overlaps=laneOverlap(lots,yards)
  const first=Math.floor(random()*homes.length)
  for(let k=0;k<homes.length&&lots.length-start<cap;k++){
    const home=homes[(first+k)%homes.length]
    const type=home.trade&&random()<.45?19:random()<.6?18:14
    const [w,d]=forms[type]
    const turn=random()<.5?1:3
    for(const side of [home.side,(home.side+turn)%4,(home.side+4-turn)%4]){
      const s=[0,1,0,-1][side],c=[1,0,-1,0][side]
      const run=(s?home.w:home.d)+d/2+4.8+random()*1.2
      const x=home.x-s*run,z=home.z-c*run
      const apron={x:x+s*(d/2+1.1),z:z+c*(d/2+1.1),w:s?1.1:w/2,d:s?w/2:1.1}
      if(overlaps(apron)||!add(x,z,type,side,'service'))continue
      lots.at(-1).apron=apron
      yards.push(apron)
      break
    }
  }
}
