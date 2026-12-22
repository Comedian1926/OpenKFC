// Long plots on avenues and small workshops off the alleys. Local +Z
// looks out onto the street. Keep the rear ground open to the side gap.
import {rearDoor,serviceTypes} from './yardPassage.js'
import {addressKey,shopTypes} from './trades.js'
import {rng} from '../craft.js'
import {contains,circuit,palace} from './plan.js'

const commercial=[[16,7,11,23,16],[9,17,8,17],[22,10]]
const residential=[[23,16,2,19,7],[20,1,9,17],[22,10]]
const sideStreet=[[14,18,21,5,2,19],[15,20,1,4]]
const pick=(items,r)=>items[Math.floor(r()*items.length)]
const grades=[[1,0,1,1,0,2,0],[0,0,1,0,1,0,2,1],[1,0,1,0,0,1],[0,1,0,0,1,0]]
const axes=[[1,0],[0,1],[-1,0],[0,-1]]

// Build the threshold and an L-shaped or offset second range in one frame.
// The side screen stops short of the lane. The other side remains an exit.
function backlot(o,forms,add,lots,yards,r,compact){
  const [c,s]=axes[o.side],swap=!!s
  const [w,d]=forms[o.type],sign=r()<.5?1:-1
  const point=(u,v)=>[o.x+c*u-s*v,o.z-s*u-c*v]
  const wing=r()<(compact?.43:.57)
  const type=wing?pick([18,14,21,18],r):pick(compact?[18,14,5]:[21,5,20,19,18,14],r)
  const [a,b]=forms[type],width=wing?b:a,depth=wing?a:b
  const gap=(compact?4.37:5.24)+r()*(compact?2.22:3.31)
  const u=sign*(Math.max(0,w-width)*.42+.16+r()*.95)
  const rear=d*.5+gap
  if(!add(...point(u,rear+depth*.5),type,(o.side+(wing?(sign>0?3:1):0))%4,'workyard'))return
  const barn=lots.at(-1)
  const soil=point(u*.5,d*.5+gap*.5)
  const half=Math.max(1.75,Math.min(w,width)*.5-.37)
  const clear={x:soil[0],z:soil[1],w:swap?gap*.5:half,d:swap?half:gap*.5}
  // A yard cannot be claimed across someone else's back or doorway.
  const hit=q=>Math.abs(q.x-clear.x)<q.w+clear.w-.05&&Math.abs(q.z-clear.z)<q.d+clear.d-.05
  if(lots.some(q=>q!==barn&&q!==o&&hit(q))||yards.some(hit)){lots.pop();return}
  // The workshop behind this shop inherits its trade, without a second
  // vendor or another draw from the street generator.
  if(o.trade)barn.supply=o.trade
  o.plot={...clear,wing,offset:u,depth:gap,range:type}
  const side=wing?sign:-sign
  // Low weaving, a weathered wall or a shed occupy a strip to one side.
  const style=gap>6.9&&r()<.45?26:r()<.52?24:25
  const [length,thick]=forms[style]
  const along=side*(half+thick*.5+.23)+u*.5
  if(length<gap-.52)add(...point(along,d*.5+gap*.5),style,(o.side+(side>0?3:1))%4,'screen')
  if(o.trade&&serviceTypes.includes(o.type)){
    // Test the actual approach, including the wing screen, before rotating
    // the shelf. Keep unfitted bays intact when the screen is too close.
    const [a,b]=point(rearDoor*w/10,d/2+.68)
    o.rearAccess=!lots.some(q=>q!==o&&Math.abs(a-q.x)<q.w+(swap?.96:.71)&&Math.abs(b-q.z)<q.d+(swap?.71:.96))
  }
  yards.push(clear)
}

// Assign the entire roadside strip to one side of the 144 m seam. Compute
// the threshold in the owning page even when the road lives next door.
export function avenueLots(i,j,lines,forms,add,lots,yards,frame){
  const cx=(i+.5)*144,cz=(j+.5)*144,fronts=[]
  for(const line of lines){
    const [x,z,a,b,width]=line
    const vertical=x===a
    if(!vertical&&z!==b)continue
    const mid=vertical?cz:cx,offset=(vertical?cx-x:cz-z)
    const lo=Math.max(mid-71,Math.min(vertical?z:x,vertical?b:a))
    const hi=Math.min(mid+71,Math.max(vertical?z:x,vertical?b:a))
    if(hi-lo<7.9)continue
    const lane=width*.5,adjust=line.atStation
    for(const sign of [-1,1]){
      const min=offset*sign-72,anchor=lane+10.93
      if(!adjust&&(anchor<min||anchor>=min+144))continue
      const face=vertical?(sign<0?1:3):(sign<0?0:2)
      const seed=addressKey(mid+(vertical?x:z)*.24,sign*(width+mid*2)+(vertical?15:90))
      const r=rng(seed),district=addressKey(Math.floor(cx/280),Math.floor(cz/280))
      const rhythm=grades[district%4],choice=(district&2)?residential:commercial
      let t=lo+.21+r()*1.69,n=seed%rhythm.length,last=-1,count=0,run=2+Math.floor(r()*4)
      let setback=2.97+r()*1.31
      while(t+8<hi){
        const level=rhythm[n%rhythm.length]
        let placed=false
        // If a main bay does not fit near a corner, try a narrow counter
        // or a lower end house before giving the space back to the alley.
        const first=pick(choice[level],r)
        // Even a shallow parcel can take a two-storey room. Otherwise
        // the narrow end-house fallback flattens a whole row at a seam.
        for(const type of [first===last?pick(choice[level],r):first,level===0?17:15,16,14]){
          if(type===last&&type!==14)continue
          const [w,d]=forms[type]
          if(t+w+1.1>hi)continue
          const k=t+w/2+1.1
          // Allow the table, its seller and the full parasol to stay on
          // the same page as the shop even if the road straddles a seam.
          const counter=shopTypes.has(type)
          const station=adjust?.(k,sign)
          const transverse=station?.cross??(vertical?x:z)
          const low=station?(vertical?cx-transverse:cz-transverse)*sign-72:min
          if(station&&(anchor<low-1||anchor>=low+145))continue
          const skew=station?station.skew*w*.5+Math.abs(frame.s)*(d*.5+1.1):0
          const verge=lane+(station?.extra??0)+skew
          const seat=Math.max(verge+Math.max(setback,counter?(station?3.87:3.49):2.9,2.29+(w-d)/2),
            low+(counter?3.72:1.81))+(counter?.39:1.47)*r()
          const start=Math.min(low+144-d-1.13,seat)
          if(start<Math.max(low+(counter?3.7:1.29),verge+Math.max(counter?3.38:2.75,2.2+(w-d)/2)))continue
          const lateral=sign*(start+d*.5)
          const px=vertical?transverse+lateral:k,pz=vertical?k:transverse+lateral
          const [gx,gz]=frame?.axis?frame.world(px,pz):[px,pz]
          if(!contains(circuit,gx,gz)||contains(palace,gx,gz))break
          if(!add(px,pz,type,face,counter?'street':'terrace'))continue
          fronts.push(lots.at(-1))
          n++;last=type;count++
          t+=w+2.21+r()*.61
          if(count===run){
            const gap=2.39+r()*3.82
            // Save a tree in occasional breaks between runs, before the
            // back plots claim the soil. Never plant in the actual lane.
            if(adjust&&gap>4.6){
              const at=t-1.13+gap*.5,here=adjust(at,sign)
              if(here){
                const root=here.cross+sign*(lane+here.extra+4.28)
                add(vertical?root:at,vertical?at:root,-1,0,'shade')
              }
            }
            t+=gap
            count=0;run=2+Math.floor(r()*4);setback=2.97+r()*1.31
          }
          placed=true
          break
        }
        if(!placed)t+=2.7
      }
      // Try to shade the gaps on deeper plots. Existing eaves, future
      // stalls and the widened corner take precedence over a planting.
      if(adjust){
        const roots=rng(seed^0x57265)
        for(let k=lo+5+roots()*10;k<hi-4;k+=8+roots()*12){
          const here=adjust(k,sign)
          if(!here)continue
          const root=here.cross+sign*(lane+here.extra+4.52+roots()*1.4)
          const a=vertical?root:k,b=vertical?k:root
          if(lots.some(o=>Math.abs(a-o.x)<o.w+3.44&&Math.abs(b-o.z)<o.d+3.44))continue
          const [px,pz]=frame.world(a,b)
          if(contains(circuit,px,pz)&&!contains(palace,px,pz))add(a,b,-1,0,'shade')
        }
      }
    }
  }
  for(const o of fronts){
    const r=rng(addressKey(o.x,o.z)^0x5732)
    if(r()<.79)backlot(o,forms,add,lots,yards,r,false)
  }
}

// Small, staggered runs alternate sides of the secondary lane. Do this
// before allocating the large compounds, preserving room for gates too.
export function laneLots(i,j,paths,forms,add,lots,yards){
  const r=rng(addressKey(i*7,j*17)^0x55a36),fronts=[]
  for(const l of paths){
    const half=l.w+l.d
    if(half<10||l.bank)continue
    const sign=r()>.5?1:-1
    const side=l.w?(sign<0?0:2):(sign<0?1:3)
    const end=half-2.7,first=pick([0,0,1],r),cross=l.width/2+2.16+r()*.92
    let along=-end+r()*4,count=0
    while(along+6.8<end){
      const type=pick(sideStreet[(count+first)%3===1?1:0],r)
      const [w,d]=forms[type],k=along+w/2,v=sign*(cross+d/2+r()*.59)
      if(add(l.x+(l.w?k:v),l.z+(l.w?v:k),type,side,'terrace')){
        fronts.push(lots.at(-1))
        along+=w+2.37+r()*.94
        if(++count===3){along+=6+r()*5;count=0}
      }else along+=3.27
    }
  }
  for(const o of fronts)if(r()<.58)backlot(o,forms,add,lots,yards,r,true)
}
