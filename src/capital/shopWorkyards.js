import {yardShop,rearDoor} from './yardPassage.js'
import {homeEntry} from './familyRooms.js'
import {facing} from './bearing.js'
import {addressKey} from './trades.js'
import {occupiedLane} from './alleys.js'

// Fixtures occupy the side of a previously reserved court. All sizes in
// metres. Local +Z faces the aisle, local X runs along the deeper lot.
export const courtTrades=[
  ['帛架',['綾羅','花絹'],2.96],
  ['纸屏',['紙畫','書畫','筆墨'],2.38],
  ['斛仓',['米行','糧斛','竹器','邸店','客店'],2.67],
  ['酿棚',['酒肆','腳店','瓷器'],2.84],
  ['荫箔',['香藥','藥鋪','熟藥','生藥','花果','果子行'],2.06],
  ['灶棚',['蒸餅','湯餅','素茶','茶坊'],2.91]
]
const byTrade=new Map(courtTrades.flatMap(([,names],k)=>names.map(name=>[name,k])))
export const width=1.46,depth=.78

// Approach the old door of the rear range from the courtyard. For a wing
// the route goes round its inner corner, not through the gable wall.
export function courtAisle(o,forms,side){
  const {offset:u,depth:gap,wing,range}=o.plot
  const [w]=forms[o.type],[a,b]=forms[range],door=homeEntry(range,a)
  const start=rearDoor*w/10
  const walkway=u*.5-side*.76
  const path=[[start,0],[start,.91],[walkway,.91],[walkway,gap-1.16]]
  if(wing){
    const s=Math.sign(u),edge=u-s*b/2,v=gap+a/2-s*door
    path.push([edge-s*1.12,gap-1.16],[edge-s*1.12,v],[edge+s*1.04,v])
  }else path.push([u+door,gap-1.16],[u+door,gap+1.04])
  return path
}

export function fitShopWorkyards(lots,forms,paths,site,world){
  for(const o of lots){
    if(!o.trade||!o.plot||!o.rearAccess)continue
    const [wx,wz]=world(o.x,o.z)
    if(!yardShop({...o,x:wx,z:wz}))continue
    const {depth:gap,offset,range}=o.plot
    const k=byTrade.get(o.trade)
    if(k===undefined||gap<5.82||range===undefined)continue
    const seed=addressKey(wx,wz),[c,s]=facing(o)
    const half=s?o.plot.d:o.plot.w
    const w=s?width:depth,d=s?depth:width
    const h=courtTrades[k][2]
    // The adjacent door and the central cross aisle take precedence over
    // the preferred sunny side. The same seed is used by worker pages.
    const first=seed&8?1:-1
    for(const sign of [first,-first]){
      const a=offset*.5+sign*(half-depth-.18),b=gap*.5
      const path=courtAisle(o,forms,sign)
      if(path.some(([u,v],i)=>{
        if(!i)return false
        const [p,q]=path[i-1]
        return Math.abs(a-(p+u)*.5)<Math.abs(p-u)*.5+depth+.57&&
          Math.abs(b-(q+v)*.5)<Math.abs(q-v)*.5+width+.57
      }))continue
      const x=o.plot.x+c*(a-offset*.5),z=o.plot.z-s*(a-offset*.5)
      if(!site(x,z,w,d,.17)||occupiedLane(paths,x,z,w+.45,d+.45))continue
      const overlaps=(q,pad)=>Math.abs(q.x-x)<w+q.w+pad&&Math.abs(q.z-z)<d+q.d+pad
      if(lots.some(q=>overlaps(q,q.type<0?1.94:q.roof?1.27:.4)||q.stand?.parts.some(p=>overlaps(p,.42))||
        q.yard?.some(p=>overlaps(p,.43))||q.stoops?.some(p=>overlaps(p,.41))||q.service&&overlaps(q.service,.59)))continue
      o.service={x,z,w,d,h,k,sign,side:(o.side+4-sign)%4}
      break
    }
  }
}

// Opposing workshops on the same cross street. Stay on the turning
// apron at the far gable, then enter the side wing from its own sill.
export const serviceWalk=[
  [80.818,-822.3498,80.8,-818,.062],[80.818,-820.15,75.3,-817.2,.07],
  [78.5734,-820.15,75.34,-817.2,.126],[78.5734,-817.18,75.34,-817.2,.061,0,.92],
  [78.5734,-814.0254,75.76,-813,.12],[75.7608,-814.0254,75.76,-809,.1],
  [75.7608,-810.7254,77.94,-810,.032],[77.942,-810.7254,78,-799,.102],
  [77.942,-805.1154,83,-790,.18],[77.942,-800.24,86,-790,.25,0,.38],
  [81.686,-800.24,81.686,-789,.16],[81.686,-794.9717,82,-789,.12],
  [81.686,-789.3617,84,-789,-.048,0,.63],[83.8672,-789.3617,84,-782,.016],
  [83.8672,-786.0617,79.45,-783.27,.12],[81.4822,-786.0617,79.45,-783.27,.11],
  [81.4822,-783.21,79.45,-783.27,-.21,0,.84],[81.4822,-780.7303,84,-780,.09],
  [83.4784,-780.7303,83.5,-775,.1],[83.4784,-774.9203,80,-775,.084],
  [81.3184,-774.9203,78.3,-776,-.09,0,.89]
]
