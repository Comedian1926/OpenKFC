const cinnabar=0xa23a26,ox=0x692d24,pine=0x285552,jade=0x568277
const ochre=0xd2a459,ink=0x432923,sides=[-1,1]

// A solid sawn between successive sections. On the tall knees the run
// is vertical, with the near edge cut back to the pier in a double ogee.
// Cyclically permuting the axes preserves the winding of the end grain.
function cut(m,color,sections,vertical=false){
  let prev
  for(const [i,[run,l,h,a,b]] of sections.entries()){
    const at=(u,v)=>vertical?[v,run,u]:[run,u,v]
    const row=[at(l,a),at(h,a),at(h,b),at(l,b)]
    if(!prev)m.quad('wood',color,row[3],row[2],row[1],row[0],[0,0,h-l,b-a],.73)
    else for(let j=0;j<4;j++){
      const k=(j+1)%4
      m.quad('wood',color,prev[j],prev[k],row[k],row[j],
        [0,sections[i-1][0]*.48,j%2?b-a:h-l,run*.48],j===3?.72:1)
    }
    prev=row
  }
  const [,l,h,a,b]=sections.at(-1)
  m.quad('wood',color,...prev,[0,0,h-l,b-a])
}

// Opposed arms are cut as one piece, with a short flat at the bearing
// and a re-entrant notch below each upturned nose.
function fork(m,x,y,z,left,right,k){
  const cheek=[[.14,-.32,-.02],[.36,-.24,.032],[.51,-.095,.13],
    [.76,-.049,.18],[.85,.044,.19],[1,.045,.27]]
  const arm=s=>cheek.map(([u,b,t])=>[x+u*s,y+b*k,y+t*k,z-.15*k,z+.15*k])
  cut(m,jade,[...arm(-left).reverse(),...arm(right)])
}

// The body carries the whole load path at range. A second, narrower
// sawn strip follows its underside on the exposed face at walking range.
function bow(m,n,{x,r},y,z,k){
  const half=[[0,.76,1.14],[.25,.74,1.09],[.51,.62,.94],[.71,.36,.76],
    [.8,.17,.59],[.94,.08,.41],[1,.08,.38]]
  const section=(s,strip)=>half.map(([u,b,t])=>[x+s*r*u,
    y+k*(b+(strip?.055:0)),y+k*(strip?b+.117:t),z+(strip?.137:-.15)*k,z+(strip?.181:.15)*k])
  for(const strip of [false,true]){
    const rows=[...section(-1,strip).slice(1).reverse(),...section(1,strip)]
    cut(strip?n:m,strip?ochre:cinnabar,rows)
  }
  // A flared saddle takes the outer purlin on the top of the bow.
  cut(m,pine,[[-.55,1.24,1.44],[-.33,1.15,1.44],[-.19,1.076,1.44],
    [.19,1.076,1.44],[.33,1.15,1.44],[.55,1.24,1.44]]
    .map(([u,b,t])=>[x+u*k,y+b*k,y+t*k,z-.21*k,z+.21*k]))
  n.box(x,y+1.34*k,z+.225*k,.32*k,.133*k,.09*k,ochre)
}

// A projecting square tenon, with four sloped facets planed around
// the smaller end. The root is buried in the outer face of its timber.
function tenon(n,x,y,z,w,h){
  const ring=(f,d)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>[x+s*w*f,y+t*h*f,z+d])
  const foot=ring(.5,-.025),end=ring(.32,.085)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    n.quad('wood',i===0?ox:cinnabar,foot[i],foot[j],end[j],end[i],[0,0,w,.12])
  }
  n.quad('wood',ochre,...end,[0,0,w,h])
}

export function gateShoulders(m,n,{faces,frames,spans,edge,clearance:y},low){
  for(const face of faces){
    m.face(face)
    n.face(face)
    for(const {x} of frames){
      // Only the narrow tail drops below the lintel, entirely within
      // the width of its own stone pier, well above the dragon panels.
      cut(m,ox,[[-2.18,.32,.18],[-1.96,.55,.21],[-1.65,.48,.22],
        [-1.39,.5,.2],[-1.16,.71,.23],[-.92,.78,.24],[-.58,.83,.23],
        [-.39,1.06,.29],[.15,1.06,.29]]
        .map(([v,d,w])=>[y+v,edge+.16,edge+d,x-w,x+w]),true)
      m.box(x,y-.19,edge+.78,1.06,.42,.71,pine)
      const arm=s=>Math.abs(x+s)<2.6?.73:1.19
      fork(m,x,y+.18,edge+.961,arm(-1),arm(1),1.06)
      m.box(x,y+.85,edge+.645,.385,1.39,.68,cinnabar)
      m.box(x,y+1.35,edge+.74,.82,.32,.56,pine)
      m.box(x,y+1.557,edge+.497,1.37,.18,.93,ox)
      tenon(n,x,y-.19,edge+1.13,.48,.29)
      tenon(n,x,y+1.35,edge+1.015,.325,.246)
      for(const s of sides){
        const u=x+s*arm(s)*.82
        n.box(u,y+.434,edge+.866,.24,.173,.44,ochre)
        n.beam([u,y+.49,edge+.9],[x+s*.28,y+1.29,edge+.782],.154,.152,ox,'wood',true)
      }
      if(!low){
        n.box(x,y-1.91,edge+.5,.49,.103,.19,ochre)
        n.box(x,y-1.19,edge+.639,.51,.113,.237,pine)
        tenon(n,x,y-.73,edge+.805,.293,.28)
      }
    }
    for(const span of spans){
      bow(m,n,span,y+.143,edge+.627,1)
      m.box(span.x,y+1.661,edge+.45,span.r*2,.197,.914,pine)
      n.box(span.x,y+1.618,edge+.916,span.r*2-.79,.053,.056,ochre)
    }
  }
}

function gable(m,n,{edge,half,eave:y,over,rise},face){
  m.face(face)
  n.face(face)
  // Pick up the exposed purlins at .21 and .71 of the eight-row
  // pitch, outside the old plaster and either side of its open louvre.
  const z=half+.58,run=edge+over
  const height=t=>y+rise*t*(.53+.47*t)-.329
  m.box(0,y-.285,z,2*edge+.44,.269,.27,ox)
  for(const s of sides){
    const heel=s*run*.79,nose=s*run*.29
    const arch=[[.29,1.91,2.24],[.36,1.55,1.89],[.45,.91,1.32],
      [.56,.48,.86],[.67,.24,.63],[.79,-.21,.26]]
      .map(([u,b,t])=>[s*run*u,y+b,y+t,z-.1,z+.1])
    cut(m,cinnabar,s<0?arch.reverse():arch)
    for(const [u,t] of [[heel,.21],[nose,.71]]){
      const h=height(t)
      m.box(u,h-.132,z,.44,.238,.314,pine)
      tenon(n,u,h-.132,z+.146,.25,.18)
    }
    // A tie into the side lintel, with a visible shoulder under the heel.
    m.beam([heel,y-.65,half+.069],[heel,y-.31,z],.241,.245,pine,'wood',true)
    n.box(heel,y-.31,z+.14,.36,.12,.084,ochre)
  }
  // Bridge above the rectangular vent, leaving the central finial and
  // all nine bars visible. Seat the bridge on the inner pair of blocks.
  for(const s of sides)m.box(s*1.884,y+2.296,z,.43,.506,.177,pine)
  m.box(0,y+2.55,z,3.74,.203,.19,ox)
}

export function hallYokes(m,n,host,low){
  const {frames,spans,edge,eave:y,half}=host
  const z=edge+.577
  // A much lower spring than at the gate. The old post head remains
  // visible through the fork, behind a pair of splayed outriggers.
  for(const {x} of frames){
    const main=Math.abs(x)<2.1
    const foot=main?y-2.7:y-2.12
    cut(m,ox,[[foot,.226,.126],[foot+.22,.369,.152],[y-1.61,.414,.155],
      [y-1.42,.55,.187],[y-1.34,.688,.19],[y-1.13,.749,.195]]
      .map(([h,d,w])=>[h,edge+.034,edge+d,x-w,x+w]),true)
    const length=s=>Math.abs(x+s)<1.5?.59:Math.abs(x+s)>half?1.54:1.13
    m.box(x,y-1.195,z,.558,.253,.463,pine)
    fork(m,x,y-.97,z+.053,length(-1),length(1),.86)
    tenon(n,x,y-1.195,z+.229,.314,.21)
    for(const s of sides){
      const u=x+s*length(s)*.84
      m.box(u,y-.67,z,.253,.342,.328,ox)
      m.beam([u,y-.55,z+.027],[x+s*.174,y-.29,edge+.23],.164,.163,pine,'wood',true)
      n.box(u,y-.709,z+.024,.286,.081,.354,ochre)
      if(!low)tenon(n,u,y-.58,z+.153,.138,.119)
    }
    if(!low||main){
      n.box(x,foot+.235,edge+.277,.34,.092,.249,ochre)
      tenon(n,x,y-1.54,edge+.45,.22,.176)
    }
  }
  for(const span of spans){
    bow(m,n,span,y-1.506,z-.161,.719)
    m.box(span.x,y-.428,z-.072,2*span.r,.178,.238,pine)
    // Run back into the old painted lintel and up into the soffit.
    for(const s of sides)
      m.beam([span.x+s*.365,y-.537,edge+.117],[span.x+s*.365,y-.222,edge+.706],
        .141,.155,ox,'wood',true)
  }
  for(const face of [1,3])gable(m,n,host,face)
}
