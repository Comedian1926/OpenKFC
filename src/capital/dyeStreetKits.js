import {meshWriter} from '../architecture/mesh.js'
import {screen} from '../architecture/joinery.js'
import {waterGateWardKit} from './waterGateWardKits.js'
import {fitDyeRooms} from './dyeStreetRooms.js'

const oak=0x593521,elm=0x996538,green=0x345853,both=[-1,1]

export function dyeStreetKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art),contacts=[]
  const rooms=fitDyeRooms(m,n,contacts,l)
  const kit=waterGateWardKit(art,{...l,rooms})
  const {w,h,d,pitch,frame}=l
  if(frame==='bent'||frame==='pole'){
    // Cross frames above the work stations. Braces tie the wet-process
    // bents back to the sill posts. Open sheds carry a second set of poles.
    const bent=frame==='bent',a=w/2-.18,b=d/2-.18
    for(const t of both){
      const y=h-(bent?.86:1.03),z=t*(b-.48)
      for(const out of [m,far]){
        out.box(0,y,z,2*a+.34,.24,.24,oak)
        out.box(t*a,(h+.98)/2,0,.22,h-1.02,.23,elm)
      }
      contacts.push([t*a,0,.22,.23,h,1.01],[0,z,2*a+.34,.24,y+.12,y-.12])
      for(const s of both){
        m.beam([s*a,h-.32,t*b],[s*a,y,z],.14,.15,elm)
        if(bent){
          m.beam([s*a,y-.95,0],[s*(a-.95),y,z],.15,.17,oak)
          contacts.push([s*(a-.48),z/2,1.13,Math.abs(z)+.17,y+.1,y-1.04])
        }else{
          const x=s*(a-1.17)
          if(t===1)m.box(x,y-.17,0,.09,.11,2*b,elm)
          n.box(x,y,z,.098,.48,.09,oak)
        }
      }
    }
  }else if(frame==='loft'){
    // Screen the sleeping bays but leave the central upper view open.
    const y=l.deck[1]+1,top=h-.5
    for(const t of both){
      const x=t*(w-pitch)/2
      for(const out of [m,far])out.box(x,(y+top)/2,d/2,pitch-.24,top-y,.12,0xdbc79e,'paper')
      screen(n,x,(y+top)/2,d/2+.064,pitch-.24,top-y,8,2)
      contacts.push([x,d/2,pitch-.24,.14,top,y])
      for(const out of [m,far])out.box(t*w/2,(y+top)/2,0,.15,top-y,d,0xcebfa5,'lime')
      contacts.push([t*w/2,0,.15,d,top,y])
    }
  }else if(frame==='gate'){
    for(const t of both){
      const z=t*d/2,y=h-.61
      m.box(0,y,z,pitch,.19,.23,green)
      m.box(0,2.95,z,pitch,.17,.2,oak)
      screen(n,0,(y+2.95)/2,z,pitch-.24,y-2.95,8,1)
      contacts.push([0,z,pitch,.23,y+.1,2.86])
      for(const s of both){
        const x=s*(pitch/2-.08)
        m.box(x,1.53,z-t*.47,.12,2.74,.92,elm)
        for(const h of [.39,2.64])n.box(x,h,z-t*.47,.14,.1,.87,oak)
        contacts.push([x,z-t*.47,.14,.92,2.9,.16])
      }
    }
  }else if(frame==='alcove'){
    // A curtained bunk closes off the left bay of the rented room.
    const x=1.32-w/2
    for(const t of both){
      m.box(x,2.33,t*1.42,1.91,.12,.15,oak)
      m.box(x+t*.88,2.33,0,.12,.13,2.91,elm)
      for(const s of both)m.box(x+s*.88,1.25,t*1.42,.1,2.18,.1,oak)
      n.box(x+.87,1.54,t*1.14,.093,1.51,.47,0xd6bf91,'loom')
      contacts.push([x,t*1.42,1.91,.16,2.4,.16])
    }
    m.box(x,2.42,0,1.91,.063,2.9,0xd6bf91,'loom')
    contacts.push([x,0,1.91,2.9,2.46,2.27])
  }else if(frame==='hearth'){
    // High smoke hood hung from the two cross-pieces above the cookstove.
    const x=1.32-w/2
    for(const t of both){
      m.box(x,h-.51,t*.75,pitch,.16,.17,elm)
      for(const s of both)m.box(x+s*.62,(h+1.74)/2,t*.75,.09,h-2.66,.1,oak)
    }
    for(let i=0;i<4;i++)m.box(x,2.26+i*.12,0,1.81-i*.24,.12,1.82-i*.24,0x574a41,'stone')
    contacts.push([x,0,1.81,1.82,h-.41,2.2])
  }else if(frame==='bin'){
    // Stock is kept on raised boards behind a second line of posts.
    const z=1.62-d/2
    for(const t of both){
      const x=t*(w/2-1.32)
      for(const s of both)m.box(x+s*.87,(h-.14)/2,z,.13,h-.46,.14,oak)
      for(const y of [1.86,2.62]){
        m.box(x,y,z-.66,1.88,.12,1.52,elm)
        for(let i=-1;i<=1;i++)
          m.box(x+i*.53,y+.26,z-.68,.46,.4,1.13,i?0xc5985d:green,'loom')
      }
      contacts.push([x,z-.66,1.9,1.52,h-.3,1.8])
    }
  }else if(frame==='portico'){
    // Short diagonal braces over the open loading bay.
    for(const t of both){
      const x=t*pitch
      m.box(x,h-.73,0,.17,.23,d+.45,oak)
      for(const s of both){
        const z=s*d/2
        m.beam([x+t*pitch/2,h-1.53,z],[x,h-.73,z],.16,.16,elm)
        contacts.push([x+t*pitch/4,z,pitch/2+.18,.2,h-.62,h-1.65])
      }
    }
  }else{
    // Bolt of cloth suspended from the shop beam behind the left counter.
    const x=-pitch,z=d/2-.42
    m.box(x,h-.54,z,pitch-.25,.12,.13,oak)
    for(let i=-1;i<=1;i++){
      const u=x+i*.51
      m.box(u,h-.93,z,.43,.8,.06,[0x345269,0x9c4832,0xb58d5b][i+1],'loom')
      n.box(u,h-1.22,z,.43,.044,.074,0xe1c994,'loom')
    }
    contacts.push([x,z,pitch-.25,.13,h-.48,h-1.33])
  }
  kit.contacts.push(...contacts)
  for(const [tier,writer] of [['body',m],['detail',n],['shell',far]]){
    const parts=writer.finish(l.name).children
    if(parts.length)kit[tier].add(...parts)
  }
  return kit
}
