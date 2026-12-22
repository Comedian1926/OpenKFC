import {addressKey} from './trades.js'
import {occupiedLane} from './alleys.js'

// Work bays start beyond the metre-deep stone landing. Widths and depths
// include the overhanging cap, trellis and the folds of the drying cloth.
export const bays=[
  ['染布',.55,2.62],['酱坊',.55,1.13],['花棚',.55,2.48],
  ['竹作',.55,1.58],['瓦墙',.23,1.42],['柴篱',.18,.94],['浣洗台',.54,2.25]
]
export function stoopPlan(lots,cx,cz,forms,lines,group='terrace',fit,projected=false){
  if(!projected&&!lines.length&&group==='terrace')return
  const busy=group!=='terrace'?lots.flatMap(o=>o.stoops||[]):[]
  for(const o of lots){
    if(o.group!==group)continue
    if(group==='infill'&&(o.type<0||o.type>6||o.trade||o.plot||o.yard||o.stand))continue
    // Keep shop displays, gates and courtyard paths clear on arterial roads.
    if(group==='street'&&(o.trade||o.type!==10||o.yard||o.stand))continue
    const {x,z,type,side}=o,[width,depth]=forms[type],seed=addressKey(x,z)
    const n=width>8?3:2,pitch=width/n,door=type%3%n
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    const first=(door+1+((seed>>>8)%(n-1)))%n
    const district=addressKey(Math.floor(x/72),Math.floor(z/72))%4
    const recent=busy.filter(item=>item.side===side&&Math.hypot(item.x-x,item.z-z)<(group==='street'?32:25))
    let primary=seed%5===0?district:(seed>>>14)%4
    for(let n=0;n<3&&recent.some(o=>o.id===primary);n++)primary=(primary+1)%4
    for(let k=0;k<n-1;k++){
      const index=k?(3-door-first):first
      const u=(index-(n-1)/2)*pitch,a=Math.min(1.85,pitch*.5-.12)
      const screen=o.stoops?.[0]?.id>=4?9-o.stoops[0].id:4+((seed>>>(k?18:19))&1)
      const wash=group==='street'&&primary!==1&&seed%3&&!recent.some(o=>o.id===6)
      const choices=k?(wash?[6,screen]:[screen]):[primary,screen]
      for(const id of choices){
        const [,b,h]=bays[id],v=depth/2+1.09+b
        const item={id,finish:seed>>>24,x:x+c*u+s*v,z:z-s*u+c*v,w:s?b:a,d:s?a:b,h,min:0,side,scale:a/1.5}
        if(fit?!fit(item.x,item.z,item.w,item.d,.12):Math.abs(item.x-cx)+item.w>71.9||Math.abs(item.z-cz)+item.d>71.9)continue
        if(occupiedLane(lines,item.x,item.z,item.w,item.d))continue
        const hits=q=>Math.abs(q.x-item.x)<item.w+q.w+.16&&Math.abs(q.z-item.z)<item.d+q.d+.16
        const near=q=>Math.abs(q.x-item.x)<item.w+q.w+1.22&&Math.abs(q.z-item.z)<item.d+q.d+1.22
        if(lots.some(q=>q!==o&&(near(q)||q.plot&&hits(q.plot)||q.yard?.some(hits)||q.stand?.parts.some(hits)))||busy.some(hits))continue
        o.stoops??=[]
        o.stoops.push(item)
        busy.push(item)
        break
      }
    }
  }
}
