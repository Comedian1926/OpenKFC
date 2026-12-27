import {facing} from './bearing.js'
import {datum} from './relief.js'

// Light craft streets only where two drying frames can share a cord.
// Locations run from the first post (0) to the second post (1). The drop
// includes the lashing above the lamp and is measured from the rope.
export const shades=[[.177,.747,.09],[.451,.878,.065],[.771,.632,.126]]
export const strandLength=5.85
export function lineY(t){
  // Between each small point load the taut hemp dips a little.
  return 4.497-.108*t-.159*t*(1-t)-
    shades.reduce((y,[u,size])=>y+.953*size*Math.min(t*(1-u),(1-t)*u),0)
}

function pin(item,sign,end){
  const [c,s]=facing(item),u=sign*1.29*item.scale
  return {x:item.x+c*u-.12*s,z:item.z-s*u-.12*c,w:.062,d:.062,axis:item.axis,h:lineY(end)+.127}
}

export function tieDyers(lots,homes){
  for(const a of homes){
    const first=a.stoops[0]
    if(first.id!==0)continue
    const [c,s]=facing(first)
    for(const b of lots){
      const second=b.stoops?.[0]
      if(!second||second.id!==0||b.group!=='terrace'||b.annexes||b.side!==(a.side+2)%4)continue
      const dx=second.x-first.x,dz=second.z-first.z
      const span=s*dx+c*dz,offset=c*dx-s*dz
      if(span<4.56||span>6.71||Math.abs(offset)>4.47)continue
      // Prefer the facing ends of an offset pair of racks. Neighbours
      // directly opposite each other use the same edge of both racks.
      const sign=Math.sign(offset)||1
      const from=pin(first,sign,0),to=pin(second,Math.abs(offset)>1.52?sign:-sign,1)
      const u=to.x-from.x,v=to.z-from.z,len=Math.hypot(u,v)
      const low=datum(from.x,from.z),rise=datum(to.x,to.z)-low
      if(len<4.92||len>6.91||Math.abs(rise)>.15)continue
      const lamps=shades.map(([t,size,drop])=>({
        x:from.x+u*t,z:from.z+v*t,h:lineY(t)+t*rise-drop,size
      }))
      if(lamps.some(p=>p.h-p.size*1.05+low-datum(p.x,p.z)<2.925))continue
      first.pin=from
      second.pin=to
      a.strand={from,to,rise,len,yaw:Math.atan2(-v,u),lamps}
      return
    }
  }
}
