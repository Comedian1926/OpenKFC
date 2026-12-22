import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {eaveCaps} from '../architecture/tilework.js'
import {screen} from '../architecture/joinery.js'
import {table} from '../architecture/shops.js'
import {bambooPillow} from './household.js'
import {householdRangePlan} from './householdRangePlan.js'

const oak=0x4f3023,elm=0x955e3d,ash=0x978775,lime=0xd2be9d,reed=0xc49a5c
const floor=.16,sides=[-1,1]

// Rotate the whole tiled assembly at the paper wing, including the crest.
// The narrow bedding covers the same final 2.4% of pitch as travel.top.
function cover(m,n,block,r,bents){
  const {x,z,hw,hd,eave:h,rise,hip,cross}=r
  const writer={...m,face:i=>m.face(cross?(i+1)%4:i,x,z),
    box:(u,y,v,w,height,d,color,layer)=>m.box(u,y,v,2*(hw-.976*hd*hip),height,.048*hd,color,layer)}
  tiledRoof(writer,2*hw,2*hd,rise,'house',h,0,null,false,0,0,false,0,{...r,local:true})
  block(x,z,2*(cross?hd:hw),2*(cross?hw:hd),h+rise,h-.48,{...r,cap:.179})
  m.box(0,h+rise-.27,0,2*(hw-hd*hip),.17,.16,oak)
  // Use the actual three segments of the outer fascia on the yard side.
  if(z>=0){
    n.face(0,x,z)
    const a=cross?hd:hw,d=cross?hw:hd
    const curl=.55**4.5
    eaveCaps(n,(u,v,y)=>[u*a,h+y+r.wing*(curl+Math.max(0,Math.abs(u)-.55)*(1-curl)/.45),d],a,0)
  }
  n.face(cross?1:0,x,z)
  for(const u of bents){
    m.box(u,h+rise/2-.24,0,.17,rise,.17,elm)
    for(const s of sides){
      const point=t=>[u,h+rise*t*(.53+.47*t)-.26,s*hd*(1-t)]
      n.beam(point(.04),point(.5),.11,.15,elm)
      n.beam(point(.5),point(1),.11,.15,elm)
      n.beam([u,h-.24,0],point(.5),.09,.12,oak)
    }
  }
  m.face(0)
  n.face(0)
}

export function householdRangeKit(art,lot){
  const plan=householdRangePlan(lot)
  const {name,axes,b,front,open,roofs}=plan,[hall,annex]=roofs
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const l=axes[0],r=axes.at(-1),h=hall.eave
  m.box(0,.066,0,lot.w+.54,.188,lot.d+.54,ash,'stone')
  block(0,0,lot.w+.54,lot.d+.54,floor)
  function post(x,z,top){
    m.box(x,top/2,z,.26,top-.24,.26,oak)
    m.box(x,.255,z,.39,.19,.39,ash,'stone')
    m.box(x,top-.44,z,.44,.19,.42,elm)
    block(x,z,.26,.26,top-.12)
    block(x,z,.39,.39,.35)
  }
  function wall(x,z,w,d,top){
    m.box(x,(floor+top)/2,z,w,top-floor,d,lime,'lime')
    m.box(x,.39,z,w+.025,.46,d+.025,ash,'stone')
    block(x,z,w,d,top,floor)
  }
  // The transverse ties meet both lintels. Shared posts under a change
  // of roof height are built only once, up to the higher of the two ties.
  function frame(grid,back,out,top,omitBack=false){
    const a=grid[0],c=grid.at(-1)
    for(const u of grid){
      if(!omitBack)post(u,back,top)
      post(u,out,top)
      m.box(u,top-.3,(back+out)/2,.22,.29,out-back+.45,elm)
    }
    for(const z of [back,out]){
      m.box((a+c)/2,top-.29,z,c-a+.54,.31,.28,oak)
      for(const s of sides){
        const x=s===1?a:c
        n.beam([x,Math.max(2.87,top-.95),z],[x+s*.72,top-.39,z],.12,.14,elm)
      }
    }
  }
  function window(a,c){
    const x=(a+c)/2,w=c-a
    m.box(x,.69,front,w,1.06,.18,elm)
    m.box(x,(1.22+h-.33)/2,front,w,h-1.55,.096,0xe4c899,'paper')
    for(const y of [1.19,1.48,h-.59])m.box(x,y,front,w,.09,.16,oak)
    screen(n,x,(1.22+h-.36)/2,front+.052,w-.19,h-1.58,Math.ceil(w/.4),0)
    block(x,front,w,.2,h-.33,floor)
  }
  function bed(x,z){
    m.box(x,.43,z,2.62,.54,1.47,elm)
    m.box(x,.78,z,2.59,.16,1.44,0x54716b,'loom')
    bambooPillow(n,x-.93,.86,z)
    for(let i=0;i<3;i++)n.box(x+.81,.905+i*.09,z,.77,.09,1.36,0xb9966f,'loom')
    block(x,z,2.62,1.47,1.13,floor)
  }

  const grid=annex?.cross?axes.slice(0,-1):axes
  const end=grid.at(-1),edge=annex&&!annex.cross?front:b
  frame(grid,-b,edge,h)
  wall((l+end)/2,-b,end-l,.19,h-.33)
  wall(l,(front-b)/2,.19,b+front,h-.33)
  if(!annex?.cross)wall(r,(front-b)/2,.19,b+front,h-.33)
  if(front!==edge)m.box((l+end)/2,h-.31,front,end-l,.31,.22,oak)
  for(const [i,u] of grid.entries()){
    if(front!==edge){
      m.box(u,(h-.16)/2,front,.21,h-.38,.21,oak)
      block(u,front,.21,.21,h-.27)
    }
    if(i&&!open.includes(i-1))window(grid[i-1],u)
  }

  if(!annex){
    cover(m,n,block,hall,[axes[2],axes[3]])
    for(const s of sides){
      wall(s*axes[3],-1.64,.17,3.62,h-.32)
      m.box(s*axes[3],1.69,.16,.22,3.06,.22,oak)
      bed(s*4.32,-2.19)
    }
    // Two independent sleeping rooms flank a recessed family table.
    const top=table(m,0,floor,-2.53,2.59,1.03)
    block(0,-2.53,2.59,1.03,top+.13,floor)
    for(const s of sides)n.lathe(s*.74,top,-2.53,[[.06,0],[.16,.11],[.14,.12],[0,.04]],0x759183,'glaze',10)
  }else if(!annex.cross){
    frame(axes,front,b,annex.eave,true)
    cover(m,n,block,hall,axes.slice(1,-1))
    cover(m,n,block,annex,axes.slice(1,-1))
    // Shuttered clerestory above the porch valley. The low ties carry
    // a pair of drying racks between the outer columns and the yard.
    m.box(0,(h+annex.eave)/2-.23,front,r-l,h-annex.eave,.15,elm)
    m.box(0,annex.eave-.17,front,14.24,.15,.36,oak)
    for(let j=0;j<4;j++)n.box(0,annex.eave-.06+j*.19,front+.104,r-l,.074,.091,oak)
    wall(axes[1],-2.54,.17,1.82,h-.33)
    bed(-4.38,-2.39)
    dryingRacks(m,n,block)
  }else{
    cover(m,n,block,hall,grid.slice(1,-1).map(x=>x-hall.x))
    const top=annex.eave
    for(const v of [-b,-1.81,1.81,b]){
      post(r,v,top)
      if(Math.abs(v)!==b)post(end,v,top)
      else m.box(end,(top+h)/2-.12,v,.26,top-h,.26,oak)
      m.box((end+r)/2,top-.31,v,r-end+.43,.29,.22,elm)
    }
    for(const u of [end,r])m.box(u,top-.3,0,.28,.31,2*b+.51,oak)
    wall((end+r)/2,-b,r-end,.19,top-.33)
    wall(r,0,.19,2*b,top-.33)
    m.box(end,(top+h)/2-.23,0,.17,top-h,2*b,elm)
    m.box(end,h-.19,0,.36,.16,8.68,oak)
    cover(m,n,block,annex,[-1.81,1.81])
    wall(axes[2],-1.93,.17,3.04,h-.33)
    bed(-4.69,-2.27)
    paperBench(m,n,block)
  }
  return {body:m.finish(name),detail:n.finish(name+'·细部'),contacts}
}

function dryingRacks(m,n,block){
  for(const [x,z] of [[-4.37,2.06],[5.26,-1.37]]){
    for(const s of sides)for(const t of sides)m.box(x+s*.91,1.22,z+t*.46,.1,2.12,.1,oak)
    for(let i=0;i<3;i++){
      const y=.63+i*.67
      m.box(x,y,z,2.02,.085,1.09,reed)
      for(const s of sides)m.box(x,y+.09,z+s*.51,2.07,.13,.074,elm)
      for(let j=-3;j<=3;j++)n.beam([x+j*.24-.06,y+.08,z-.37],[x+j*.24+.07,y+.08,z+.37],
        .15,.061,[0x767144,0xbb803f,0x8a5232][i],'loom',true)
    }
    block(x,z,2.08,1.09,2.28,floor)
  }
}

function paperBench(m,n,block){
  // Pulp vat with an open rim and a sloping bamboo mould. Beside it
  // wet sheets hang on individual rails supported by the wall posts.
  const x=3.74,z=-2.39
  m.box(x,.56,z,2.59,.8,1.41,oak)
  m.box(x,.963,z,2.43,.018,1.27,0x9dada4,'glaze')
  for(const s of sides){
    m.box(x,.99,z+s*.68,2.65,.23,.105,elm)
    m.box(x+s*1.265,.99,z,.106,.23,1.32,elm)
    m.beam([x+s*.83,1.11,z+.68],[x+s*.83,1.49,z-.61],.096,.1,reed,'wood',true)
    m.box(5.66,2.56,s*1.81,1.72,.13,.17,oak)
  }
  for(let j=-6;j<=6;j++)n.beam([x+j*.12,1.11,z+.68],[x+j*.12,1.49,z-.61],.08,.045,reed,'wood',true)
  for(let i=0;i<3;i++){
    const u=4.97+i*.51
    m.box(u,2.66,0,.09,.098,3.72,elm)
    for(const s of sides)m.box(u,1.98,s*.82,.036,1.45,1.28,0xe6cf9d,'paper')
  }
  block(x,z,2.66,1.48,1.55,floor)
  block(5.57,0,1.54,3.72,2.73,1.25)
}
