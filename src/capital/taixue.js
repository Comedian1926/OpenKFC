import {wellGear} from './waterGear.js'
import {panStone,sill} from './gateStone.js'
import {watchStairs} from './watchStairs.js'
import {salesRoom,medicineTags} from './dispensary.js'
import {dengResidence} from './dengResidence.js'
import {panGate} from './panGate.js'
import {bindRoom} from './roomApertures.js'
import {fireRoom} from './fireRoom.js'
import {streetStand} from './streetStand.js'
import {liuResidence} from './liuResidence.js'
import {panResidence} from './panResidence.js'
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {columnBase,corbel,rafterEnds,railPattern} from '../architecture/joinery.js'
import {signboard} from '../architecture/signboard.js'

const stone=0xa39c8b,red=0x873c2b,dark=0x432b22,oak=0x70472f,white=0xe2d6ba
const sides=[-1,1]
const relocations=new Map([
  ['-187,60',[-187.86,55.15]],['-182,61',[-177.47,54.91]],['-188,71',[-190.6,72]],
  ['-188,63',[-190,97]],['-188,81',[-151,57.7]],['-176,62',[-158,59]]
])
export function academyTree(x,z){
  return relocations.get(Math.round(x)+','+Math.round(z))??[x,z]
}
function eaves(m,w,d,h,r,style='slate',rich=false){
  rafterEnds(m,w-2,d/2-1,h,.96,.42,rich)
  tiledRoof(m,w,d,r,style,h,0,null,false,0,0,rich,117)
  m.face(0)
}
function post(m,x,z,h){
  columnBase(m,x,0,z,true)
  m.lathe(x,.19,z,[[.17,0],[.145,h-.19]],red,'wood',12)
  corbel(m,x,h-.22,z,true,false)
}
function rail(m,w,y,z,sharedStart=null){
  const left=sharedStart??-w/2,right=w/2
  const span=right-left,center=(left+right)/2,bays=sharedStart===null?6:5
  for(const h of [.17,.84])m.box(center,y+h,z,span,.105,.11,red)
  for(let j=0;j<=bays;j++){
    const x=center+span*(j/bays-.5)
    if(j>0||sharedStart===null)m.box(x,y+.48,z,.11,.96,.11,oak)
    if(j<bays)railPattern(m,x+span/(2*bays),y,z,span/bays,true)
  }
}
function pail(m,x,z){
  const base=.07,shoulder=.525,rim=.22+.07*shoulder/.55
  const staves=[0xf3c184,0xc18750,0xffd796,0xd59b5e]
  // Pale cut wood around the mouth, with a darker return into the empty pail.
  m.lathe(x,base,z,[[.248,.534],[.19,.06],[0,.06]],0x805033,'wood',12)
  m.lathe(x,base,z,[[rim,shoulder],[.29,.55],[.25,.55],[.248,.534]],0xffe6b3,'wood',12)
  // Divide each original chord into a joint and a stave. Both meet the
  // same rim and carry the grain vertically along the tapered wall.
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6
    const ax=Math.sin(a),az=Math.cos(a),bx=Math.sin(b),bz=Math.cos(b)
    const point=(t,r,h)=>[x+r*(ax+(bx-ax)*t),base+h,z+r*(az+(bz-az)*t)]
    function strip(left,right,tint){
      const u=(i+left)*.132,v=(i+right)*.132
      m.quad('wood',tint,point(left,.22,0),point(right,.22,0),
        point(right,rim,shoulder),point(left,rim,shoulder),
        [0,u,0,v,.25,v,.25,u])
    }
    strip(0,.12,0x673d25)
    strip(.12,1,staves[i%staves.length])
  }
  // Keep the original hoop heights and outer radii. The worn upper
  // bevel catches the sky while the iron face separates the boards.
  for(const h of [.16,.52]){
    const r=.23+h*.13
    m.lathe(x,h,z,[[r-.024,0],[r-.006,0],[r,.034]],0x4c4e50,'iron',12)
    m.lathe(x,h,z,[[r,.034],[r-.005,.047],[r-.02,.047]],0xd6d2c2,'iron',12)
  }
  for(const s of sides)m.box(x+.26*s,.65,z,.04,.48,.065,0xf5c787)
  m.box(x,.88,z,.57,.056,.055,0xffe4ad)
}
function wall(m,w,h){
  m.box(0,h/2,0,w,h,.35,white,'lime')
  m.box(0,.24,0,w,.48,.43,stone,'stone')
  m.box(0,h,0,w,.18,.61,0x504f49,'stone')
  m.box(0,h+.13,0,w,.12,.29,0x676764,'stone')
}
function gate(m,materials,block){
  sill(m,block,2.84,0,.266,stone)
  panGate(m)
  for(const s of sides){
    m.face(0,s*4.31,0)
    wall(m,4.78,2.66)
    m.face(0)
    for(const z of [-1.24,1.24])for(const x of [1.87,3.48])post(m,x*s,z,3.95)
    m.box(s*2.7,1.52,.19,1.46,3.04,.44,red)
    m.lathe(s*2.68,1.99,1.45,[[.13,0],[.32,.16],[.32,.65],[.13,.82]],0xb44621,'lantern',12)
    m.box(s*2.68,3.07,1.45,.055,.64,.055,dark)
    panStone(m,s*2.24)
  }
  m.box(0,3.55,0,7.22,.626,2.73,dark)
  signboard(m,materials,'潘府',0,3.43,1.42,2.4,.73)
  eaves(m,9,4.65,3.95,1.55,'slate',true)
}
function watch(m,block){
  fireRoom(m,block)
  watchStairs(m,block)
  for(const side of sides){
    m.box(2.62*side,1.81,4.45,.18,3.62,.19,red)
    columnBase(m,2.62*side,0,4.45,false)
  }
  m.box(0,3.44,4.36,5.76,.21,.28,oak)
  for(let j=-12;j<=12;j++){
    const x=j*.235
    m.beam([x,3.96,2.41],[x,3.37,4.83],.117,.131,oak,'wood',true)
    m.beam([x,4.08,2.41],[x,3.49,4.83],.239,.103,0x636562,'stone',true)
    m.beam([x+.09,4.16,2.41],[x+.09,3.57,4.83],.067,.087,0x484c50,'stone',true)
  }
  for(let i=0;i<4;i++){
    m.face(i)
    if(i===0)for(const s of sides)m.box(s*1.933,.74,2.43,1.263,.22,.33,stone,'stone')
    else m.box(0,.74,2.43,5.13,.22,.33,stone,'stone')
    for(const y of [3.64,6.89,9.74])if(i!==2)m.box(0,y,2.43,5.13,.22,.33,stone,'stone')
    if(i===1||i===3)for(const y of [5.41,8.62]){
      m.box(0,y,2.409,.66,1.24,.05,0x231f19)
      for(const x of [-.19,0,.19])m.box(x,y,2.45,.055,1.24,.06,oak)
    }
    for(const x of [-2,0,2]){
      if(i!==1&&(i!==2||x!==0))m.beam([x,8.37,2.43],[x,10.07,3.52],.23,.23,oak,'wood',true)
      if(x!==0){
        m.lathe(x,10.25,2.42,[[.16,0],[.15,3.4]],red,'wood',12)
        corbel(m,x,13.43,2.42,true,false)
      }
    }
    // Face 2 reverses X. Share the side post at (2.462,-3.48) from watchStairs.
    if(i!==1)rail(m,7,10.27,3.48,i===2?-2.462:null)
    m.box(0,13.44,2.47,5.3,.33,.34,red)
  }
  m.face(0)
  m.box(0,13.38,0,.25,.32,5,oak)
  m.lathe(0,11.5,0,[[.69,0],[.57,.12],[.46,1.14],[.19,1.4],[.08,1.84]],0x79663f,'gilt',16)

  eaves(m,8.14,8.14,13.65,3.69,'spire')
  // Firefighting implements along the street side of the guard room.
  for(const z of [1.16,1.87])m.beam([3.81,.08,z],[2.43,5.56,z],.093,.11,oak,'wood',true)
  for(let i=1;i<15;i++)m.box(3.81-.096*i,.08+.38*i,1.515,.11,.072,.8,oak)
}
function well(m){
  m.box(0,.04,0,4.32,.08,3.4,stone,'stone')
  m.lathe(0,.08,0,[[1,0],[.92,.19],[.92,.7],[1,.72],[1,.89],[.71,.89],[.71,0]],0x938b7d,'stone',10)
  // Follow both decagons of the well body. Equal setbacks along the
  // chords keep each radial joint 20 mm wide from the bore to the rim.
  const count=10,step=2*Math.PI/count,inset=.01/Math.cos(step/2)
  const bed=.08+.89,crown=.985+.064/2,groove=crown-.008
  for(let i=0;i<count;i++){
    const a=i*step,b=((i+1)%count)*step,mid=a+step/2
    const dx=Math.cos(mid),dz=-Math.sin(mid)
    const section=(angle,offset,y)=>{
      const sx=Math.sin(angle),sz=Math.cos(angle)
      const point=(r,h)=>[r*sx+offset*dx,h,r*sz+offset*dz]
      return [point(1,bed),point(1,y),point(.71,y),point(.71,bed)]
    }
    // Outer return, upper face and inner return meet the existing bed.
    const strip=(left,right,tint)=>{
      for(let k=0;k<3;k++){
        const face=[left[k],right[k],right[k+1],left[k+1]]
        const uv=face.flatMap(([x,y,z])=>k===1?
          [(1+x)*.5,(1-z)*.5]:[(1+x*dx+z*dz)*.5,y-bed])
        m.quad('stone',tint,...face,uv)
      }
    }
    const left=section(a,inset,crown),right=section(b,-inset,crown)
    // The two recessed halves share the exact corner with the next stone.
    strip(section(a,0,groove),left,0x625b50)
    strip(left,right,i%2?0x998f7f:0x867e70)
    strip(right,section(b,0,groove),0x625b50)
  }
  m.lathe(0,.23,0,[[.72,0],[0,0]],0x44655c,'glaze',10)
  for(const s of sides){
    m.box(1.32*s,1.52,0,.23,3.04,.25,oak)
    columnBase(m,1.32*s,.07,0,false)
    m.beam([1.32*s,2.24,0],[.55*s,2.94,0],.14,.14,dark,'wood',true)
  }
  m.box(0,2.95,0,3.74,.21,.25,oak)
  // Hide the joint between the square shaft and its turned end inside the bearing.
  const jointX=1.32
  m.beam([-1.6,1.74,0],[jointX,1.74,0],.24,.24,oak,'wood',true)
  wellGear(m)
  for(const s of sides){
    m.box(s*1.32,.219,0,.326,.067,.316,dark)
    m.box(s*1.32,1.74,0,.352,.362,.392,red)
    m.box(s*1.32,2.769,0,.513,.151,.355,red)
  }
  // Keep the original chamfered arm and expose the worn timber faces.
  m.box(1.73,1.54,0,.094,.52,.098,0xf3c184)
  // Both pieces turn about X within their original rectangular blanks.
  // Each profile row ends a span. A zero radius closes the outer end.
  const octagon=[[-.55,1],[.55,1],[1,.55],[1,-.55],[.55,-1],[-.55,-1],[-1,-.55],[-1,.55]]
  const shade=[.86,1,1,1,.86,.38,.24,.38]
  function turned(y,ry,rz,profile){
    let previous
    for(const [x,scale,tint,layer='wood'] of profile){
      const ring=octagon.map(([dy,dz])=>[x,y+ry*scale*dy,rz*scale*dz])
      if(previous)for(let i=0;i<octagon.length;i++){
        const j=(i+1)%octagon.length,a=previous[j],b=previous[i]
        // Run the fibres along the shaft and keep the lower facets dark.
        const u0=a[0]*.5,u1=x*.5,v0=i*ry*.8,v1=(i+1)*ry*.8
        const uv=scale?[u0,v1,u0,v0,u1,v0,u1,v1]:
          [a[1]-y,a[2],b[1]-y,b[2],0,0,0,0]
        m.quad(layer,tint,a,b,ring[i],ring[j],uv,scale?shade[i]:1)
      }
      previous=ring
    }
  }
  // The iron collar meets the inner edge of the crank arm.
  turned(1.74,.12,.12,[
    [jointX,1],[1.61,1,0xe1ad71],[1.683,.75,0xf6ce91],
    [1.74,.75,0xd6d2c2,'iron'],[1.74,0,0x8c8679,'iron']
  ])
  // A recessed neck separates the hand-worn grip from its end ferrule.
  turned(1.31,.038,.04,[
    [1.685,.5],[1.825,1,0xc9bfa9,'iron'],[1.97,1,0xffd796],
    [2.01,.84,0xb07844],[2.035,1,0xd6d2c2,'iron'],
    [2.075,1,0xc4bca9,'iron'],[2.075,0,0x877c6b,'iron']
  ])
  pail(m,-1.52,-.84)
  eaves(m,4.52,3.42,3.05,.97,'porch')
}
export function academyQuarter({root,homes,trees,plants,materials,obstacle,structures}){
  streetStand({homes,materials,obstacle,structures})
  dengResidence({homes,trees,plants,materials,obstacle,structures})
  liuResidence({homes,materials,obstacle,structures})
  add(homes,'熟药惠民南局',-184.7,91.75,2,m=>dispensary(m,
    (x,z,w,d,h,min=0)=>obstacle(-184.7-x,91.75-z,w,d,h,min)))
  mark('熟药惠民南局',-184.7,91.75,10,5.7,1)
  add(homes,'太学南横街',-195,86.74,0,m=>{
    // The alley bends around the rear wall and meets the academy forecourt.
    for(const [x,z,w,d] of [[9.85,0,19.7,3.5],[21.32,-2.5,3.24,8.5],[36.97,-5,28.06,3.5]]){
      m.box(x,.014,z,w,.032,d,0x998e78,'stone')
      for(const s of sides){
        if(w>d)m.box(x,.028,z+s*d/2,w,.064,.15,0x756c5f,'stone')
        else m.box(x+1.62*s,.028,z+1.75*s,.15,.064,5,0x756c5f,'stone')
      }
    }
  })
  const origin=-182.55
  function add(parent,name,x,z,side,build){
    const m=meshWriter(materials,821)
    build(m)
    return place(parent,m.finish(name),x,0,z,side*Math.PI/2)
  }
  function mark(sign,x,z,w,d,floors){
    structures.push({x,z,w,d,floors,kind:'hall',sign,ward:true})
  }
  add(homes,'潘府',origin,58.7,2,m=>gate(m,materials,(x,z,w,d,h)=>obstacle(origin-x,58.7-z,w,d,h)))
  mark('潘府',origin,58.7,7.2,2.8,1)
  obstacle(origin,58.7,7.2,2.8,5.5,3.1)
  for(const s of sides){
    obstacle(origin+s*1.565,59.45,.29,1.74,3.1)
    obstacle(origin+s*4.18,58.7,5.04,3.48,3.11)
    obstacle(origin+s*2.24,56.87,.48,.79,1.22)
    const x=origin+6.55*s
    add(homes,'院墙',x,71.6,1,m=>{
      if(s===-1)return wall(m,25.8,2.5)
      // Terminate the view from the south cross street with a real opening.
      // The side of the rear hall remains visible behind the grille.
      for(const [u,width] of [[2.15,21.5],[-11.75,2.3]]){
        m.face(0,u,0)
        wall(m,width,2.5)
      }
      m.face(0,-9.6,0)
      m.box(0,.44,0,2,.88,.35,white,'lime')
      m.box(0,.24,0,2,.48,.43,stone,'stone')
      m.box(0,2.31,0,2,.38,.35,white,'lime')
      m.box(0,2.5,0,2,.18,.61,0x504f49,'stone')
      m.box(0,2.63,0,2,.12,.29,0x676764,'stone')
      for(const y of [.88,2.12])m.box(0,y,0,2.24,.13,.51,oak)
      for(const u of [-1,1])m.box(u,1.5,0,.13,1.24,.44,oak)
      for(let j=-4;j<=4;j++)m.box(.21*j,1.5,0,.049,1.2,.078,dark)
      for(const y of [1.16,1.84])m.box(0,y,.04,1.98,.047,.07,dark)
    })
    obstacle(x,71.6,.42,25.8,2.68)
  }
  add(homes,'照壁',origin,63.86,2,m=>{
    wall(m,4.32,2.4)
    for(const y of [.65,2.12])m.box(0,y,.2,3.62,.1,.1,oak)
    for(const x of [-1.76,1.76])m.box(x,1.38,.2,.1,1.5,.1,oak)
    m.panel('scroll',0,1.38,.211,3.37,1.31,0xb5a489,[.015,.669,.982,.995])
    eaves(m,4.88,1.15,2.64,.44,'porch')
  })
  obstacle(origin,63.86,4.32,.43,2.65)
  panResidence({homes,trees,plants,materials,obstacle,structures})
  add(homes,'后墙',origin,84.5,0,m=>wall(m,13.42,2.54))
  obstacle(origin,84.5,13.42,.43,2.72)
  const tower=add(root,'望火楼',-204.3,44,0,m=>watch(m,(x,z,w,d,h,min=0)=>obstacle(x-204.3,z+44,w,d,h,min)))
  // Inner faces of fireRoom. Include the lintel space so only brick
  // and stone are required for occlusion, even with timber LOD changes.
  bindRoom(tower,[materials.brick,materials.stone],[-2,2,.62,3.5,-2,2],[
    ['z',1,-1.2,1.2,.62,3.5],['z',-1,-.78,.78,1.7,3],
    ['x',1,-.56,.56,1.7,3],['x',-1,-.56,.56,1.7,3]
  ])
  mark('望火楼',-204.3,44,6,6,4)
  obstacle(-200.99,45.52,1.19,.86,5.6)
  for(const s of sides)obstacle(-204.3+s*2.62,48.45,.32,.32,3.66)
  obstacle(-204.3,47.62,5.84,2.42,4.15,3.29)
  add(homes,'太学公井',-162,59.45,0,well)
  mark('太学公井',-162,59.45,4.32,3.4,1)
  obstacle(-162,59.45,4.32,3.4,.08)
  obstacle(-163.52,58.61,.592,.59,.916)
  obstacle(-160.19,59.45,.523,.217,1.871)
  obstacle(-162,59.45,3,.95,1.87)
  obstacle(-162,59.45,1.91,1.91,.98)
  obstacle(-162,59.45,4.52,3.42,4.02,2.86)
}

// A dispensing counter distinct from the commercial apothecary shopfront.
function dispensary(m,block){
  block(0,0,10,5.7,.2)
  block(0,-2.5,9.8,.26,4)
  for(const s of sides)block(4.77*s,0,.26,5,4)
  for(const x of [-4.72,-1.8,1.8,4.72])block(x,2.4,.342,.342,4)
  block(0,2.4,9.94,.33,3.92,3.185)
  block(0,0,10,5.7,5.57,3.92)
  m.box(0,3.885,0,9.61,.085,4.96,oak)
  m.box(0,.1,0,10,.2,5.7,stone,'stone')
  m.box(0,1.95,-2.5,9.8,3.9,.26,white,'lime')
  for(const s of sides)m.box(4.77*s,1.95,0,.26,3.9,5,white,'lime')
  for(const x of [-4.72,-1.8,1.8,4.72])post(m,x,2.4,4)
  m.box(0,3.55,2.4,9.94,.73,.33,dark)
  salesRoom(m,block)
  eaves(m,11.36,7.22,4,1.57,'ash',true)
}

// Dynamic labels are allocated in paint order. The baked street kits must
// replay their entire atlas before adding a new address to the shared page.
export function dispensarySign(parent,materials){
  const m=meshWriter(materials,821)
  signboard(m,materials,'熟藥',0,3.53,2.6,2.19,.71)
  medicineTags(m)
  place(parent,m.finish('南局匾额'),-184.7,0,91.75,Math.PI)
}
