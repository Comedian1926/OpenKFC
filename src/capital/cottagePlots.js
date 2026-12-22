import {occupiedLane} from './alleys.js'
import {addressKey} from './trades.js'

// Household production uses the spare side of an existing small courtyard.
// Keep both the front-to-back path and the central passage to the wings.
// Sizes are half-widths in the gate frame. Bed centres double as posts.
export const cottagePlots=[
  {key:'G',name:'瓜荫架',w:1.68,d:2.36,bed:1.82,radius:.31,top:3.24},
  {key:'S',name:'桑畦',w:1.59,d:2.52,bed:1.77,radius:.57,top:.48},
  {key:'D',name:'晒谷架',w:1.54,d:2.03,bed:1.51,radius:.46,top:1.14}
]
export function fitCottagePlots(lots,paths,site){
  for(const owner of lots){
    if(!owner.yard||owner.type!==12||![0,3].includes(owner.yardMain)||
      !owner.yard.some(p=>p.kind==='path'))continue
    const [gate]=owner.yard,{side}=gate,seed=addressKey(gate.x,gate.z)
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    // Fewer work frames in the centre. The eastern textile wards favour
    // mulberries, while the southern fringe favours grain and drying racks.
    const local=Math.abs(gate.x)<1500&&gate.z<600&&gate.z> -2175
    if((seed>>>24)%10<(local?4:2))continue
    const bias=gate.z>600?2:gate.x>0?1:0
    const k=(seed>>>4)%5<2?bias:(seed>>>14)%3,shape=cottagePlots[k]
    const w=s?shape.d:shape.w,d=s?shape.w:shape.d
    const first=(seed&1)?1:-1
    for(const sign of [first,-first]){
      const u=sign*(3.97+((seed>>>9)%4)*.078)
      const x=gate.x+c*u-s*9,z=gate.z-s*u-c*9
      if(!site(x,z,w,d,.39)||occupiedLane(paths,x,z,w+.37,d+.37))continue
      const hit=(q,r=.38)=>Math.abs(q.x-x)<w+q.w+r&&Math.abs(q.z-z)<d+q.d+r
      if(lots.some(o=>hit(o,o.type<0?1.95:o.roof?1.63:.36)||o.plot&&hit(o.plot)||
         o.yard?.some(p=>hit(p))||o.stoops?.some(p=>hit(p))||
         o.stand?.parts.some(p=>hit(p))||o.apron&&hit(o.apron)||o.passage&&hit(o.passage)))continue
      // The beds, not the foliage envelope, block the body. The drying
      // mats and the mulberry stools leave open sky above the aisle.
      const {bed,radius,top}=shape,a=shape.w-.14
      for(const t of [-1,1]){
        owner.yard.push({kind:'seedbed',side,x:x+t*s*bed,z:z+t*c*bed,
          w:s?radius:a,d:s?a:radius,min:0,h:k===0?.46:top})
        if(k!==2)for(const b of [-1,1]){
          const row=k===0?1.29:.83,thick=k===0?.103:.154
          owner.yard.push({kind:'stem',side,x:x+t*s*bed+c*b*row,z:z+t*c*bed-s*b*row,
            w:thick,d:thick,min:0,h:k===0?top:2.17})
        }
      }
      owner.yard.push({kind:'croft',k,side,x,z,w,d,min:k===0?2.86:0,h:k===0?top:0})
      break
    }
  }
}

// Opposite household gates off the southern avenue. Both wing aisles
// run west from the path, with a clear view of the yard on the return.
export const cottageWalk=[
  [-39.84,1680,-40,1698,.15],[-39.84,1686.9,-40,1706,.13],
  [-39.84,1691,-44,1695,.14],[-39.84,1694.97,-46,1695,.2],
  [-43.89,1694.97,-46,1695,.51,0,.81],[-46.05,1694.97,-51,1696,.1],
  [-43.72,1694.97,-42,1693,.42],[-39.84,1694.97,-40,1707,.19],
  [-39.84,1701.45,-34,1704,.04,0,.48],[-39.84,1691,-40,1674,.1],
  [-39.84,1680.51,-40,1674,.18],[-39.69,1672.4,-40,1656,.13],
  [-39.69,1665.52,-44,1665,-.11],[-43.89,1665.52,-45,1664,-.27,0,.63],
  [-46.18,1665.52,-44,1667,-.33,0,.66],[-39.69,1665.52,-34,1669,.09],
  [-39.69,1676.7,-40,1687,.17],[-39.69,1680,-26,1680,.14,0,.68]
]
