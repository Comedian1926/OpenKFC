import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {bounds,distance,waters} from './survey.js'
import {lineIndex} from './lineIndex.js'
import {datum,half} from './relief.js'
import {fieldGrid,groundXZ,parcel} from './tilth.js'
import {pageLots,span} from './compounds.js'
import {alleys} from './alleys.js'
import {within} from './bearing.js'

// The travelling square and the first ridge share a centre. The latter
// uses a 12-norm, with its innermost foot at 5530 - 43 metres. Keep the
// corners rounded too, including space for the outermost windblown tips.
const centre=(bounds.north+bounds.south)/2
const radius=(bounds.east-bounds.west)/2
export const apron=96,limit=Math.min(5460,half+centre-20)
const banks=lineIndex(waters.flatMap(({w,path})=>path.slice(1).map((p,i)=>[...path[i],...p,w])))
const north=[-900,-660,-400,400,1100],south=[-1100,0,850]
const east=[-114,-19],west=[-171,-105,19]
function open(x,z){
  if(Math.max(Math.abs(x),Math.abs(z-centre))<radius+apron||
    (x/limit)**12+((z-centre)/limit)**12>1)return false
  // Extend the gate sight lines beyond the ends of the metalled roads.
  // A clear wedge on either bank also keeps the eastern Bian exit open.
  if(z<bounds.north&&north.some(a=>Math.abs(x-a)<26)||
     z>bounds.south&&south.some(a=>Math.abs(x-a)<32)||
     x>bounds.east&&east.some(a=>Math.abs(z-a)<26)||
     x<bounds.west&&west.some(a=>Math.abs(z-a)<26))return false
  return !banks(x,z).some(l=>distance(x,z,l)<l[4]+22)
}

// Invert the monotone last shear of parcel(). These are the actual
// raised field margins, not evenly spaced lines in world coordinates.
function margin(j){
  const target=j*fieldGrid.depth
  let v=target
  for(let k=0;k<4;k++){
    const a=.086*v+.62
    v-=(v+4.7*Math.sin(a)-target)/(1+.086*4.7*Math.cos(a))
  }
  return v
}
function habit(x,z,y,roll){
  // Tall poplars follow the dry north and east shoulders. Coppiced
  // mulberries dominate the west. Keep the southern lowland more open.
  const high=y+.00023*(x+z)>.35
  if(z>bounds.south&&roll<.38)return null
  if(roll<(high?.48:z<bounds.north?.39:.16))return 'poplar'
  return x<bounds.west||z>bounds.south?'row':roll<.78?'persimmon':'row'
}

// Beyond the baked copse, the live ward stream still seeds trees and
// farmsteads. Survey the adjoining page only when a planting approaches
// its seam. A fixed setback would cut a grid through the curving rows.
export function apronSurvey(){
  const pages=new Map()
  function page(i,j){
    const key=i*1024+j
    if(!pages.has(key)){
      const lots=pageLots(i,j).flatMap(o=>[o,...(o.yard??[]),...(o.stoops??[]),...(o.stand?.parts??[])])
      const obstacles=lots.map(({x,z,w,d,axis})=>({x,z,w,d,axis}))
      if(pages.size>=96)pages.delete(pages.keys().next().value)
      pages.set(key,{obstacles,lanes:alleys(i,j)})
    }
    return pages.get(key)
  }
  return (x,z,pad)=>{
    const reach=pad+3
    for(let j=Math.floor((z-reach)/span);j<=Math.floor((z+reach)/span);j++)
      for(let i=Math.floor((x-reach)/span);i<=Math.floor((x+reach)/span);i++){
        const {obstacles,lanes}=page(i,j)
        if(obstacles.some(o=>within(o,x,z,o.w+pad,o.d+pad))||
           lanes.some(l=>distance(x,z,l.ends)<pad+l.width/2))return false
      }
    return true
  }
}

export function horizonCell(i,j,clear=apronSurvey()){
  const cx=(i+.5)*span,cz=(j+.5)*span
  const {a,b,depth}=fieldGrid,t=a*cx+b*cz,q=a*cz-b*cx
  const sites=[]
  function plant(u,v,kind,id,seed){
    const [x,z]=groundXZ(u,v),tree=kind!=='verge'
    if(Math.floor(x/span)!==i||Math.floor(z/span)!==j||!open(x,z)||!clear(x,z,tree?5:2.5))return
    const y=datum(x,z),r=rng(seed),tone=.75+.39*r()
    if(tree){
      const scale=.74+.39*r()
      sites.push({id,kind,x,y,z,tone,yaw:r()*Math.PI*2,width:scale*(.84+.29*r()),height:scale,drop:r()})
    }else{
      const [l,m]=groundXZ(u-2,v),[h,k]=groundXZ(u+2,v)
      const crop=parcel(u,v+.25).crop
      sites.push({id,kind,x,y,z,tone,yaw:Math.atan2(k-m,h-l),width:Math.hypot(h-l,k-m)/4,
        slope:(datum(h,k)-datum(l,m))/4,height:.63+.56*r(),gold:crop>=9&&crop<18})
    }
  }
  // The inverse rotation of a page fits in +/-90 m. Allow another 15 m
  // for each shear. Ownership is by world page, randomness by field run,
  // so a row can cross a page in either direction without restarting.
  const length=128
  for(let row=Math.floor((q-106)/depth);row<=Math.ceil((q+106)/depth);row++){
    const edge=margin(row)
    for(let col=Math.floor((t-106)/length);col<=Math.floor((t+106)/length);col++){
      const seed=addressKey(col,row),r=rng(seed)
      if(r()<.39)continue
      const start=length*col+6+r()*32,end=Math.min(length*(col+1)-5,start+31+r()*66)
      const [x,z]=groundXZ((start+end)/2,edge)
      const kind=r()<.48?habit(x,z,datum(x,z),r()):null
      const spacing=kind==='poplar'?6.3:kind==='row'?5.7:8.4
      const run=row+'/'+col+'/'
      if(kind)for(let u=start,n=0;u<end;u+=spacing,n++){
        const key=addressKey(seed,n),random=rng(key)
        if(random()<.16)continue
        const s=u+random()*.81
        // A second, staggered stool only on the inside of a fallow plot.
        plant(s,edge,kind,run+'t'+n,key)
        if(kind==='row'&&random()<.67&&parcel(s+2,edge+7).crop<4)
          plant(s+2,edge+7,kind,run+'s'+n,key^4131)
      }
      for(let u=start,n=0;u<end;u+=4.6,n++){
        const key=addressKey(seed,-1-n)
        if(key%100<21)continue
        plant(u,edge,'verge',run+'v'+n,key)
      }
    }
  }
  return sites
}
