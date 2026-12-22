import {tiledRoof} from '../architecture/roof.js'

const sides=[-1,1],oak=0x513023,cedar=0x895136,elm=0xa47042
const stone=0x83786b,plaster=0xcab28b,hemp=0xc09a63

function cover(m,far,block,lot,roof){
  const {x,z,hw,hd,eave,rise,side,hip}=roof
  block(x,z,2*(side?hd:hw),2*(side?hw:hd),eave+rise,eave-.41,{...roof,cap:.179})
  for(const out of [m,far]){
    const profile=out===far&&roof.gable?{...roof,gable:null,hip:.04}:roof
    // tiledRoof resets the face on every pitch and on the ridge. Its stock
    // bedding is wider than the crest on these short pitches. Follow the
    // t > .976 crest in travel.top, including the short extension onto each hip.
    const writer={...out,
      face:(i,u,v)=>out.face(side?(i+1)%4:i,u,v),
      box(u,y,v,w,h,d,color,layer){
        if(layer==='stone'&&u===0&&v===0&&y>eave+rise){
          d=.048*hd
          w=2*(hw-.976*hd*hip)
        }
        out.box(u,y,v,w,h,d,color,layer)
      }
    }
    tiledRoof(writer,2*hw,2*hd,rise,'house',eave,lot.x+x,null,false,lot.z+z,0,false,0,profile,.98)
  }
}

// Seat the ridge purlin on short posts above the ties. Break the rafters
// at half pitch to follow the curvature of the tiles without piercing them.
function ridgeFrame(m,n,{x,z,side,hw,hd,hip,eave,rise},bents){
  const ridge=2*(hw-hd*hip)-.28
  m.box(x,eave+rise-.266,z,side?.17:ridge,.19,side?ridge:.17,oak)
  for(const along of bents){
    const u=side?x:along,v=side?along:z
    m.box(u,eave+rise/2-.212,v,.16,rise-.04,.16,cedar)
    for(const s of sides){
      const point=t=>{
        const r=s*hd*(1-t),y=eave+rise*t*(.53+.47*t)-.29
        return [u+(side?r:0),y,v+(side?0:r)]
      }
      n.beam(point(.5),point(1),.105,.136,cedar)
      n.beam(point(.07),point(.5),.105,.136,cedar)
      n.beam([u,eave-.09,v],point(.5),.1,.119,oak)
    }
  }
}

export function northQuayHall(m,n,far,block,lot,plan){
  for(const roof of plan.roofs)cover(m,far,block,lot,roof)
  for(const out of [m,n,far])out.face(0,lot.x,lot.z)
  function mass(...args){
    m.box(...args)
    far.box(...args)
  }
  function post(x,z,h){
    mass(x,h/2,z,.26,h,.26,oak)
    block(x,z,.28,.28,h)
    m.box(x,.15,z,.41,.28,.41,stone,'stone')
    n.lathe(x,.29,z,[[.215,0],[.215,.075],[.175,.13],[.175,.17]],0xaaa08d,'stone')
    m.box(x,h-.39,z,.42,.23,.46,cedar)
    n.box(x,h-.55,z,.31,.092,.32,elm)
  }
  mass(0,-.075,0,lot.w+.48,.19,lot.d+.48,stone,'stone')
  block(0,0,lot.w+.48,lot.d+.48,.02)
  const frame={m,n,far,block,mass,post}
  if(plan.spine)skidShed(frame,plan)
  else hopperStore(frame,plan)
  for(const out of [m,n,far])out.face(0)
}

// Long poles lie parallel to the cart. The trimmed end grain and two rope
// bands stay visible from the river and the yard, even on the lower course.
function pole(m,n,x,y,z,length){
  const r=.213
  for(let j=0;j<10;j++){
    const point=(k,v,radius=r)=>[x+radius*Math.cos(k*Math.PI/5),y+radius*Math.sin(k*Math.PI/5),z+v]
    const a=length/2
    m.quad('wood',elm,point(j,-a),point(j+1,-a),point(j+1,a),point(j,a),[0,0,.09,length*.48])
    for(const s of sides){
      const end=[x,y,z+s*a],v=s*(a-.53)
      m.quad('wood',0xd5af77,point(j,s*a),point(j+s,s*a),end,end)
      n.quad('wood',hemp,point(j,v-.06,r+.008),point(j+1,v-.06,r+.008),
        point(j+1,v+.06,r+.008),point(j,v+.06,r+.008))
    }
  }
}

function skidShed({m,n,block,mass,post},{a,b,lane,spine,wings}){
  const h=spine.eave
  ridgeFrame(m,n,spine,[-1.32,1.32])
  for(const s of sides){
    const x=s*lane
    mass(x,h-.24,0,.28,.33,2*b+.82,oak)
    for(const v of [-b,-1.32,1.32,b]){
      post(x,v,h)
      n.beam([x,h-1.16,v],[x-s*.87,h-.34,v],.14,.19,cedar)
      if(s>0)mass(0,h-.25,v,2*lane+.86,.34,.25,cedar)
    }
  }
  // One side loads from the river, the other from the yard. Each low
  // roof lands on the tall row and its own pair of outboard columns.
  for(const wing of wings){
    const {x,z,eave}=wing
    const s=Math.sign(x),inner=s*lane,outer=s*a,mid=(inner+outer)/2
    m.box(x,eave-.2,z,.16,.24,5.09,oak)
    ridgeFrame(m,n,wing,[x])
    for(const u of [inner,outer])mass(u,eave-.21,z,.22,.32,5.43,oak)
    for(const t of sides){
      const v=z+t*2.42
      post(outer,v,eave)
      mass(mid,eave-.28,v,a-lane+.62,.24,.23,cedar)
      n.beam([outer,eave-1.04,v],[outer-s*.78,eave-.31,v],.13,.15,cedar)
      n.beam([inner,eave-1.04,v],[inner+s*.78,eave-.31,v],.13,.15,cedar)
    }
    // Paired inclined skids lead across the bay from the outer edge.
    // The receiving bed directly abuts them on the cart side.
    const bed=inner+s*.98
    mass(bed,.48,z,1.47,.18,3.94,cedar)
    for(const t of sides){
      const v=z+t*1.35
      m.box(bed,.21,v,1.39,.39,.22,oak)
      m.beam([outer,.11,v],[bed+s*.71,.48,v],.24,.16,elm,'wood',true)
      for(let i=0;i<3;i++)block(s*(a-.3-i*.59),v,.6,.24,.31+i*.125)
      for(const k of sides){
        const u=bed+k*.68
        m.box(u,.68,v,.119,.74,.21,oak)
        n.box(u,.92,v,.132,.064,.222,hemp)
      }
    }
    const rows=s<0?3:1
    for(let j=0;j<rows;j++)for(let k=0;k<3-j;k++)
      pole(m,n,bed+(k-1+j*.5)*.432,.783+j*.372,z,3.86-.14*j)
    block(bed,z,1.49,3.96,rows===1?1.05:1.75)
  }
}

// A gated gravity feed, flanked by raised stacks. Split the shutter around
// the outlet so the chute actually passes through the granary wall.
function grainBay({m,n,block,mass},{wall,bin,door},x){
  const half=.78,sill=1.72,head=2.94,span=4*door
  const shutter=(u,w,y,h)=>{
    mass(u,y,wall,w,h,.16,cedar)
    block(u,wall,w,.16,y+h/2,y-h/2)
    const count=Math.ceil(w/.32)
    for(let i=1;i<count;i++)n.box(u+w*(i/count-.5),y,wall+.09,.038,h,.047,oak)
  }
  const top=bin.eave-1.41
  shutter(x,span,sill/2,sill)
  shutter(x,span,(top+head)/2,top-head)
  for(const s of sides){
    const width=span/2-half
    shutter(x+s*(half+width/2),width,(head+sill)/2,head-sill)
    m.box(x+s*half,2.43,wall+.11,.14,2.12,.17,oak)
    // The vertical guides continue above the opening for the raised gate.
    n.box(x+s*half,3.74,wall+.186,.093,1.64,.084,elm)
  }
  for(const y of [.41,sill-.07,head+.08,top])m.box(x,y,wall+.07,span,.14,.18,oak)
  m.box(x,3.46,wall+.148,1.41,1.08,.09,elm)
  for(const y of [3.08,3.91])n.box(x,y,wall+.217,1.44,.082,.079,oak)
  for(let j=-8;j<=8;j++)m.box(x+j*span/18,(top+bin.eave)/2,wall,.089,bin.eave-top,.113,oak)
  n.box(x,top+.46,wall+.069,span,.078,.069,cedar)

  const end=wall+1.23
  m.beam([x,1.83,wall-.24],[x,1.18,end],1.24,.116,elm,'wood',true)
  for(const s of sides){
    const u=x+s*.58
    m.beam([u,1.96,wall-.24],[u,1.31,end],.107,.24,cedar,'wood',true)
    n.beam([u,.49,wall+.12],[u,1.245,end-.33],.113,.106,oak)
  }
  block(x,wall+.58,1.35,1.35,2.06)
  // Open measure with a thick lip, inner lining and two binding hoops.
  mass(x,.116,end,1.32,.19,1.32,oak)
  m.lathe(x,.21,end,[[.41,0],[.571,.79],[.503,.79],[.358,.065],[0,.065]],elm,'wood',12)
  for(const [r,y] of [[.44,.1],[.543,.63]])n.lathe(x,.21+y,end,[[r,0],[r+.015,.073]],oak,'wood',12)
  block(x,end,1.32,1.32,1)

  const z=bin.z,length=2*(wall-z)-.88
  m.box(x,.235,z,4.62,.43,length,oak)
  // A tapered bin narrows into the throat. Both side stacks sit on the
  // same raised floor, with tied sacks staggered at each course.
  m.box(x,1.14,z,1.46,1.4,length,cedar)
  m.box(x,1.78,wall-.25,1.34,.13,.47,elm)
  for(const v of [z-length/2,z+length/2]){
    for(let j=v>z?2:0;j<5;j++)m.box(x,1.92+j*.25,v,1.48+j*.157,.24,.11,cedar)
    n.box(x,2.87,v,2.19,.12,.157,oak)
  }
  for(const s of sides){
    m.box(x+s*.64,2.05,wall-.24,.126,.56,.5,cedar)
    m.beam([x+s*.68,1.76,z],[x+s*1.08,3.04,z],length,.12,elm,'wood',true)
    for(let j=0;j<3;j++)for(let k=0;k<4-j%2;k++){
      const u=x+s*1.71,v=z+(k-1.5+(j%2)*.5)*1.04,y=.746+j*.59
      m.box(u,y,v,1.14,.58,1.01,j===1?0x976e45:0xbd945d)
      for(const t of sides)n.box(u+t*.32,y,v,.057,.603,1.026,oak)
    }
  }
  block(x,z,2.22,length+.11,3.07)
  for(const s of sides)block(x+s*1.71,z,1.2,length,2.23)
}

function hopperStore(frame,{a,b,bin,porch,wall,door}){
  const {m,n,far,block,mass,post}=frame,h=bin.eave,low=porch.eave
  // Continuous high vents between the plaster and the top plate. The
  // screens are fixed, so their collision runs the full height of the wall.
  function ventWall(x,z,length,side){
    const sill=h-2.2,head=h-1
    const board=(out,y,height,depth,color,material)=>
      out.box(x,y,z,side?depth:length,height,side?length:depth,color,material)
    board(far,h/2,h,.19,plaster,'lime')
    board(m,sill/2,sill,.19,plaster,'lime')
    board(m,(h+head)/2,h-head,.19,plaster,'lime')
    board(m,.41,.78,.26,stone,'stone')
    for(const y of [sill,head])board(m,y,.15,.28,oak)
    for(let j=1;j<=5;j++)board(m,sill+j*.2,.094,.147,cedar)
    const count=Math.ceil(length/.43)
    for(let i=1;i<count;i++){
      const t=length*(i/count-.5)
      n.box(x+(side?0:t),(head+sill)/2,z+(side?t:0),side?.22:.054,head-sill,side?.054:.22,oak)
    }
    block(x,z,side?.19:length,side?length:.19,h)
  }
  ventWall(0,-b,2*a,false)
  for(const roof of [bin,porch])ridgeFrame(m,n,roof,[-door,door])
  for(const v of [-b,wall])mass(0,h-.22,v,2*a+.68,.34,.24,oak)
  mass(0,low-.24,b,2*a+.62,.34,.28,oak)
  mass(0,low-.24,wall,2*a+.21,.31,.29,oak)
  // The front gate and its board stay on the old door line. The transverse
  // working aisle behind them connects both ends of the lower porch.
  for(const s of sides){
    const x=s*a
    ventWall(x,bin.z,b+wall,true)
    m.box(x,h-.33,bin.z,.27,.35,b+wall,oak)
    for(const u of [s*door,x]){
      post(u,b,low)
      for(const v of [-b,wall])post(u,v,h)
      mass(u,low-.19,(b+wall)/2,.23,.26,b-wall+1.19,cedar)
      m.box(u,h-.19,bin.z,.23,.26,b+wall+1.14,cedar)
      n.beam([u,low-1.21,b],[u,low-.32,b-1.04],.158,.18,cedar)
      n.beam([u,h-1.29,-b],[u,h-.32,-b+1.04],.158,.18,cedar)
      n.beam([u,low-1.14,b],[u+(u===x?-s:s)*.91,low-.34,b],.156,.17,cedar)
    }
    m.box(x,h/2,bin.z,.28,h-.07,.26,oak)
    m.box(s*3*door,h/2,-b,.26,h-.09,.28,oak)
    grainBay(frame,{wall,bin,door},s*3*door)
  }
}
