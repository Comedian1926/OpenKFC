import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {pagodaQuarterKit} from './pagodaQuarterKits.js'
import {workPlace} from './printWardVisits.js'
import {printRoom} from './printWardRooms.js'

const elm=0x9c623c,oak=0x522e23,red=0x8e3728,green=0x335654,gold=0xc6984c

// The top storey has open centre bays at both ends. Carry the floor
// through both and tie the return rails into the outside columns.
function galleries({m,n,far,block},l){
  const y=l.deck.at(-1),b=l.d/2,a=l.w/2,reach=1.69
  for(const t of [-1,1]){
    const z=t*(b+reach/2),edge=t*(b+reach)
    for(const out of [m,far]){
      out.box(0,y-.11,z,l.w,.22,reach,elm)
      out.box(0,y-.29,edge,l.w+.26,.32,.23,green)
      out.box(0,y+1,edge,l.w+.18,.12,.15,red)
      out.box(0,y+.22,edge,l.w,.17,.11,oak)
      for(const x of l.grid){
        out.box(x,y-.25,z,.21,.24,reach+.38,red)
        out.box(x,y+.55,edge,.16,1.31,.16,red)
        out.beam([x,y-1.39,t*b],[x,y-.34,edge],.16,.21,elm)
      }
    }
    block(0,z,l.w,reach,y,y-.22)
    block(0,edge,l.w+.18,.17,y+1.12,y)
    for(const x of l.grid){
      n.box(x,y+1.21,edge,.23,.12,.23,gold)
      n.box(x,y-.46,edge,.35,.11,.34,oak)
      if(t>0)silkLamp(n,x,y-.49,edge+.16,.86)
    }
    for(let i=0;i<l.bays;i++){
      const x=l.grid[i],w=l.grid[i+1]-x
      for(let j=1;j<8;j++)n.box(x+w*j/8,y+.62,edge,.073,.73,.072,elm)
      for(const k of [-1,1])n.beam([x+w/2,y+.29,edge],[x+w*(.5+k*.39),y+.96,edge],.057,.06,gold)
    }
    for(const x of [-a,a]){
      for(const h of [.22,1])m.box(x,y+h,z,.14,.12,reach,red)
      for(let j=1;j<5;j++)n.box(x,y+.62,t*(b+j*reach/5),.08,.74,.07,elm)
      block(x,z,.16,reach,y+1.07,y)
    }
  }
}

export function printWardKit(art,l){
  // Keep the shared stairwell, frame and ordinary furnishings. A print
  // workshop occupies a complete floor, including its opposite supply bench.
  const rooms=l.rooms.map((row,i)=>workPlace(l,i).work?[]:row)
  const kit=pagodaQuarterKit(art,{...l,rooms})
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  const studio={m,n,far,block:(...p)=>kit.contacts.push(p)}
  for(const [i,row] of rooms.entries())if(!row.length)printRoom(studio,l,i)
  if(l.balcony)galleries(studio,l)
  for(const [out,group] of [[m,kit.body],[n,kit.detail],[far,kit.shell]]){
    const extra=out.finish(l.name)
    if(extra.userData.lamps)group.userData.lamps=[...group.userData.lamps??[],...extra.userData.lamps]
    if(extra.children.length)group.add(...extra.children)
  }
  return kit
}
