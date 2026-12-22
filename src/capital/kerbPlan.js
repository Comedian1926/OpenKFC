import {occupiedLane} from './alleys.js'
import {addressKey} from './trades.js'
import {distance,nearWater} from './plan.js'

// Narrow tables stand off-centre under the eaves. Preserve the opening
// between the posts and the pedestrian loop 3.95 m from the shopfront.
const goods={
  綾羅:'cloth',花絹:'cloth',生藥:'herbs',香藥:'herbs',熟藥:'herbs',藥鋪:'herbs',
  花果:'fruit',果子行:'fruit',茶坊:'tea',素茶:'tea',腳店:'tea',酒肆:'tea',
  蒸餅:'cakes',湯餅:'cakes',米行:'freight',糧斛:'freight',邸店:'freight',
  客店:'freight',竹器:'freight',瓷器:'pots',筆墨:'paper',紙畫:'paper',書畫:'paper'
}
export function kerbPlan(lots,cx,cz,lanes,fit,paths){
  const used=[]
  for(const p of lots){
    if(!p.trade)continue
    const id=addressKey(p.x,p.z)
    const kind=goods[p.trade],side=p.side,c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    // Perishable stock comes out every market day. Concentrate the
    // additional pitches at existing storefronts, leaving quiet yards bare.
    const daily=kind==='fruit'||kind==='cakes'||kind==='herbs'||kind==='tea'
    const extra=(id>>>7)%10>=8
    if(extra&&!daily)continue
    const depth=s?p.w:p.d,half=s?p.d:p.w
    const direction=(id>>>13)&1?1:-1
    for(const sign of [direction,-direction]){
      const u=sign*half*.55
      const point=(v,t=u)=>({x:p.x+c*t+s*(depth+v),z:p.z-s*t+c*(depth+v)})
      const {x,z}=point(1.91)
      // Test both the canopy and the attendant. No fixture crosses a
      // streaming seam, approaches a court gate or occupies a roadway.
      if(fit?!fit(x,z,1.41,1.41,.25)||occupiedLane(paths,x,z,1.41,1.41):Math.abs(x-cx)>70.22||Math.abs(z-cz)>70.22||nearWater(x,z))continue
      if(!fit&&lanes.some(l=>distance(x,z,l)<l[4]/2+1.45))continue
      const intersects=q=>Math.abs(q.x-x)<q.w+1.65&&Math.abs(q.z-z)<q.d+1.65
      if(lots.some(q=>q!==p&&(intersects(q)||q.plot&&intersects(q.plot)||q.yard?.some(intersects)))||used.some(intersects))continue
      const style=kind==='freight'?'stack':kind==='cloth'||kind==='paper'?'awning':
        kind==='fruit'||(id>>>19)%3===0?'parasol':extra||(id>>>20)%2?'awning':'plain'
      const cover=style==='parasol'||style==='awning'
      const volume=(w,d,h,min)=>({x,z,w:s?d:w,d:s?w:d,h,min})
      const parts=[volume(1.195,.545,style==='stack'?1.17:1.38,0)]
      if(cover)parts.push(volume(1.405,style==='parasol'?1.37:.96,style==='parasol'?2.93:2.86,2.18))
      const seller={...point(.81),yaw:side*Math.PI/2-Math.PI/2}
      const visitor={...point(1.45,-u),yaw:side*Math.PI/2+Math.PI/2}
      p.stand={x,z,side,style,kind,parts,seller,visitor,sign}
      used.push(...parts)
      break
    }
  }
}
