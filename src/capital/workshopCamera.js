import {facing} from './bearing.js'
import {datum} from './relief.js'
import {workshopLots} from '../workshops/addresses.js'
import {workshopCollisions} from '../workshops/contacts.js'

// Upper window screens are above the walkable collision boxes. Keep these
// guards private to the boom and its lateral slide. Never close the doorway,
// add a walkable surface or change the jump ceiling.
export function workshopCamera(active){
  const cells=new Map(),rooms=new Map()
  const key=(x,z)=>Math.floor(x/24)*65536+Math.floor(z/24)
  for(const lot of workshopLots){
    const {id,x,z,w,d}=lot
    if(!active.has(id))continue
    const [c,s]=facing(lot),y=datum(x,z)
    function panel(u,v,width,depth,low,high,grid=cells){
      const a=x+c*u+s*v,b=z-s*u+c*v
      const screen={x:a,z:b,w:(s?depth:width)/2,d:(s?width:depth)/2,min:y+low,max:y+high}
      // A camera probe can grow to ~1.2 m on foot. Include nearby cells.
      for(let i=Math.floor((a-screen.w-2)/24);i<=Math.floor((a+screen.w+2)/24);i++)
        for(let j=Math.floor((b-screen.d-2)/24);j<=Math.floor((b+screen.d+2)/24);j++){
          const k=i*65536+j
          if(!grid.has(k))grid.set(k,[])
          grid.get(k).push(screen)
        }
    }
    // Zone for close framing. Its volume never blocks the boom or the player.
    const upstairs=workshopCollisions[id].stairRamp
    panel(0,-d/2,w,d,-.85,upstairs?6.5:3.2,rooms)
    if(upstairs){
      // LOD0 longitudinal beams below the upper floor at the trade stops.
      if(id==='B15'||id==='B64')
        panel(id==='B15'?-1.5:2.97,-d/2,.174,d-.19,2.8145,2.9735)
      panel(w/2-.14,-d/2,.14,d-.28,.78,6.48)
      panel(0,.11-d,w-.28,.14,.78,6.48)
      // B31 has an open front at the turn below the stairs.
      if(id!=='B31')panel(w/2-1.57,-.13,2.86,.2,.78,2.7)
    }
    if(['B03','B07','B10','B16','B37','B42'].includes(id))
      panel(.14-w/2,-d/4-.07,.12,d/2-.14,.78,2.7)
    // Measured LOD0 crossbar, drying terrace post and well crane.
    if(id==='B03')panel(.83,-4.91,.06,.06,.78,2.73)
    if(id==='B08')panel(-2.44,-4.98,3.35,.09,2.23,2.33)
    if(id==='B25')panel(0,-5.65,9,.14,2.635,2.78)
    if(id==='B38')panel(1.5,-3.11,.22,.22,3.27,6.49)
    if(id==='B40')panel(-1.07,-1.22,.11,.11,0,2.33)
    if(id==='B44'){
      // Narrow upright, hanging tools and the lintel above them.
      panel(-.42,-1.32,.11,.11,0,2.38)
      panel(.99,-1.32,2.96,.11,1.66,2.38)
    }
    if(id==='B49')panel(-2.24,-7.50,.13,.26,1.76,1.92)
    if(id==='B50')panel(1.84,-6.21,1.75,.12,3.27,5.24)
    // Allow the sightline from the lens down to the shoulders to clear
    // the loading bin, even as a turn takes the lens over its rim.
    if(id==='B51')panel(3.28,-7.27,.07,.98,.65,1.89)
    if(id==='B61')panel(-2.88,-5.83,.08,.08,4.05,6)
    if(id==='B55')panel(-2.84,-2.76,.11,.11,0,2.15)
    if(id==='B53')panel(-.34,-3.39,.22,.32,1.58,1.9)
    if(id==='B36')panel(0,.11-d,3,.12,1.03,2.7)
    // Freestanding rack and drying lines. Keep the service aisle open.
    if(id==='B33')panel(-1.95,-5,1.85,.15,1.35,2.35)
    if(id==='B35')panel(.4,-6.525,.5,6.85,1.65,2.3)
    if(id==='B23'||id==='B53')panel(-2.55,.71,.65,.08,1.6,2.5)
    if(id==='B24'){
      panel(1.04,.71,.55,.08,1.6,2.5)
      panel(-1.14,-.52,.09,.12,0,2.28)
      panel(1.03,-.52,.08,.12,1.5,2.3)
    }
  }
  function overlaps(grid,x,z,y,r){
    const row=grid.get(key(x,z))
    if(row)for(const o of row){
      if(y+.3>=o.min&&y<o.max&&Math.abs(x-o.x)<=r+o.w&&Math.abs(z-o.z)<=r+o.d)return true
    }
    return false
  }
  return {
    screenAt:(x,z,y,r)=>overlaps(cells,x,z,y,r),
    inside:(x,z,y)=>overlaps(rooms,x,z,y,0)
  }
}
