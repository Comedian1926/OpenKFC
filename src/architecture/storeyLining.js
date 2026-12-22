import {meshWriter} from './mesh.js'
import {bindRoom} from '../capital/roomApertures.js'

const sides=[-1,1],black=0x43251f
// The shaft runs across a ceiling and the floor immediately above it.
function shaft(f){
  const {x,z,run,steps,dx,dz,half}=f,len=steps*run
  const a=x+dx*len/2,b=z+dz*len/2
  const u=dx?len/2:half,v=dz?len/2:half
  return [a-u,a+u,b-v,b+v]
}
export function split(w,d,f,emit){
  const [left,right,back,front]=shaft(f)
  for(const [l,r,n,s] of [[-w/2,left,-d/2,d/2],[right,w/2,-d/2,d/2],
    [left,right,-d/2,back],[left,right,front,d/2]])emit((l+r)/2,(n+s)/2,r-l,s-n)
}

// Close the vertical reveal between the lower wall plate and the upper
// decking on receding halls. Stay within the wall contact, clear of stairs.
export function endBeams(m,w,d,y){
  for(const side of sides){
    const x=side*(w/2-.164)
    m.box(x,y+3.55,0,.158,.856,d-.19,0x492821)
    m.box(x-side*.094,y+3.396,0,.048,.126,d-.26,0x753b2c)
    m.box(x-side*.099,y+3.494,0,.043,.029,d-.26,0xa07c48)
  }
}

// Recess single-sided timber liners behind the paper and inside the slabs.
// Each storey is its own occlusion witness. A missing draw or changed
// transform disables it without relying on any neighbouring floor.
export function lineStoreys(group,materials,levels,name,jamb,lintel,halfTurn=false,side=0){
  for(const [i,{floor,eave,w,d,flight,viewHalf}] of levels.entries()){
    const m=meshWriter(materials),openings=[]
    const hw=w/2+.027,hd=d/2+.027,bottom=floor-.054,top=eave-.163
    for(const s of sides){
      m.face(s<0?1:3,s*hw,0)
      m.panel('wood',0,(top+bottom)/2,0,hd*2,top-bottom,black)
      m.face(s<0?0:2,0,s*hd)
      if(s>0&&viewHalf){
        const lo=floor+.81,hi=floor+2.392
        for(const dir of sides)m.panel('wood',dir*(viewHalf+hw)/2,(top+bottom)/2,0,hw-viewHalf,top-bottom,black)
        m.panel('wood',0,(lo+bottom)/2,0,2*viewHalf,lo-bottom,black)
        m.panel('wood',0,(hi+top)/2,0,2*viewHalf,top-hi,black)
        openings.push(['z',1,-viewHalf,viewHalf,lo,hi])
      }else if(i||flight||s<0)m.panel('wood',0,(top+bottom)/2,0,hw*2,top-bottom,black)
      else{
        for(const dir of sides)m.panel('wood',dir*(jamb+hw)/2,(top+bottom)/2,0,hw-jamb,top-bottom,black)
        m.panel('wood',0,(top+lintel)/2,0,2*jamb,top-lintel,black)
        const door=['z',1,-jamb,jamb,bottom,lintel]
        const depth=levels[i].reveal
        // Keep both returns and the soffit in the same verified solid
        // mesh as the outer opening. Existing door leaves cover the sides.
        if(depth>0&&!halfTurn&&!side){
          const z=depth/2
          for(const s of sides)m.box(s*(jamb-.05),(bottom+lintel)/2,z,.10,lintel-bottom,depth,black)
          m.box(0,lintel+.028,z,2*jamb,.056,depth,black)
          door.push(depth)
        }
        openings.push(door)
      }
    }
    m.face(0)
    function deck(y,sign,f){
      function board(x,z,width,depth){
        const l=x-width/2,r=x+width/2,n=z-sign*depth/2,s=z+sign*depth/2
        m.quad('wood',black,[l,y,n],[r,y,n],[r,y,s],[l,y,s])
      }
      if(!f)return board(0,0,hw*2,hd*2)
      split(hw*2,hd*2,f,board)
      openings.push(['y',sign,...shaft(f)])
    }
    deck(bottom,-1,flight)
    deck(top,1,levels[i+1]?.flight)
    const sill=levels[i].shaftBottom
    if(sill!==undefined){
      const [l,r,n,s]=shaft(flight),y=(bottom+sill)/2,h=bottom-sill
      for(const sign of sides){
        m.face(sign<0?1:3,sign<0?l:r,0)
        m.panel('wood',sign*(n+s)/2,y,0,s-n,h,black)
        m.face(sign<0?0:2,0,sign<0?n:s)
        m.panel('wood',-sign*(l+r)/2,y,0,r-l,h,black)
      }
    }
    const lining=m.finish(name+'·内衬')
    const bounds=side?[-hd,hd,bottom,top,-hw,hw]:[-hw,hw,bottom,top,-hd,hd]
    const windows=openings.map(([axis,sign,a,b,c,d])=>{
      if(side){
        // Quarter turns map (x,z) to (side*z,-side*x). For a vertical
        // doorway the second interval remains height above the ground.
        if(axis==='z')return ['x',side*sign,...(side>0?[-b,-a]:[a,b]),c,d]
        return side>0?['y',sign,c,d,-b,-a]:['y',sign,-d,-c,a,b]
      }
      if(!halfTurn)return [axis,sign,a,b,c,d]
      return axis==='z'?[axis,-sign,-b,-a,c,d]:[axis,sign,-b,-a,-d,-c]
    })
    const anchors=bindRoom(lining,[materials.wood],bounds,windows,halfTurn,side)
    const [panel]=lining.children
    panel.castShadow=false
    group.add(panel)
    if(levels.length===1)return anchors
  }
}
