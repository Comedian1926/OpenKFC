// Reuse the hall's material slots so these fittings merge with the frame.
const ink=0x412921,ox=0x692c21,red=0x883726,green=0x35534d,bronze=0xaa7942

// Four leaves per bay. The sides are real stiles, the recessed panels and
// lattice are thin inlays on the existing solid wall.
export function audienceBay(m,x,b,h,eave,bay,state=false){
  const step=(bay-.34)/4,z=b+.016
  m.panel('mulberry',x,h+eave*.54,b-.052,bay-.32,eave*.49,0x836f59,[0,0,2,1])
  for(let j=-2;j<=2;j++){
    const u=x+step*j
    if(state)moulding(m,u,h+.02*eave,u,h+.88*eave,.111,z+.088,b-.08,ox)
    else m.box(u,h+eave*.45,z,.111,eave*.86,.176,ox)
    if(j===2)continue
    const a=u+step/2
    m.panel('wood',a,h+eave*.158,z,step-.1,eave*.232,ink)
    m.panel('wood',a,h+eave*.158,z+.01,step-.24,eave*.195,red)
    if(state)stateLeaf(m,a,z,h,eave,step)
    else{
      for(const s of [-1,0,1])m.panel('wood',a+s*step*.218,h+eave*.54,z+.024,.082,eave*.48,ink)
      for(const t of [.36,.435,.645,.72])m.panel('wood',a,h+eave*t,z+.027,step-.1,.078,ink)
    }
    m.panel('beamPaint',a,h+eave*.835,z+.03,step-.11,eave*.063,0xbdab82)
  }
  for(const t of [.036,.288,.322,.758,.79,.88])
    if(state)moulding(m,x-bay/2+.1,h+eave*t,x+bay/2-.1,h+eave*t,.119,b+.148,b-.076,t===.88?green:ox)
    else m.box(x,h+eave*t,b+.068,bay-.2,.119,.16,t===.88?green:ox)
  m.box(x,h+.135,b+.065,bay-.22,.27,.28,0x958775,'stone')
}

// A strip planted on a solid door. Its back is buried in the wall and
// both ends terminate inside another rail. Keep both visible returns.
function moulding(m,x,y,u,v,width,front,back,color){
  const length=Math.hypot(u-x,v-y),a=(y-v)*width/(2*length),b=(u-x)*width/(2*length)
  const l=[x-a,y-b,front],r=[u-a,v-b,front],t=[u+a,v+b,front],s=[x+a,y+b,front]
  m.quad('wood',color,l,r,t,s,[0,0,length*.46,width])
  if(back===null)return
  const uv=[0,0,0,front-back,length*.46,front-back,length*.46,0]
  m.quad('wood',color,l,[x-a,y-b,back],[u-a,v-b,back],r,uv)
  m.quad('wood',color,t,[u+a,v+b,back],[x+a,y+b,back],s,uv)
}

// The six outer bays of the Great Hall use mortised lozenges, with thin
// bronze pins and an octagonal inlay let into each lower panel.
function stateLeaf(m,x,z,h,eave,step){
  const span=step-.106,r=span*.248,y=t=>h+eave*t
  for(const sign of [-1,1]){
    const u=x+sign*r
    moulding(m,u,y(.316),u,y(.764),.058,z+.093,z-.07,ink)
    for(const side of [-1,1])
      moulding(m,x,y(.54+side*.039),u,y(.54),.052,z+.114,z-.07,0x743123)
    m.panel('wood',x,y(.54+sign*.039),z+.117,.086,.09,bronze)
  }
  for(const t of [.36,.435,.645,.72])
    moulding(m,x-span/2,y(t),x+span/2,y(t),.063,z+.1,z-.07,ox)
  for(const [bottom,top] of [[.322,.501],[.579,.758]])
    moulding(m,x,y(bottom),x,y(top),.054,z+.081,z-.07,ink)
  const outline=[[-.175,.75],[.175,.75],[.31,.615],[.31,-.615],
    [.175,-.75],[-.175,-.75],[-.31,-.615],[-.31,.615]]
  for(const [i,[a,b]] of outline.entries()){
    const [u,v]=outline[(i+1)%outline.length]
    moulding(m,x+a,y(.158)+b,x+u,y(.158)+v,.035,z+.014,null,ink)
  }
}

// Timber screen against the rear wall, projecting canopy over the seat.
// Its supporting posts and bronze lamps stay outside the central approach.
export function throneSetting(m,block,hall,v){
  const {h,d,eave,type}=hall
  const great=type==='state',z=-d/2+.34
  const top=h+Math.min(eave-.94,great?6.25:4.9),span=great?3.92:3.25
  const inner=span-.23,front=v+.72
  m.box(0,(top+h)/2,z,span*3.6,top-h,.21,ink)
  block(0,z,span*3.6,.21,top)
  for(let i=-4;i<=4;i++){
    const u=i*span*.38
    m.panel('wood',u,(top+h)/2,z+.12,span*.36,top-h-.32,i%2?ox:0x542a21)
    m.panel('beamPaint',u,top-.53,z+.15,span*.35,.38,0xc89b73)
    if(Math.abs(i)>1)m.panel('courtSilk',u,(h+top)/2,z+.135,span*.23,top-h-2,0xb59770,[0,0,1,4])
  }
  for(const s of [-1,1]){
    const x=s*span
    m.lathe(x,h,front,[[.32,0],[.32,.16],[.22,.28],[.18,top-h]],red,'wood',12)
    block(x,front,.48,.48,top)
    for(const y of [h+.31,top-.6,top-.22])
      m.lathe(x,y,front,[[.216,0],[.216,.09]],bronze,'gilt',12)
    m.beam([x,top-.99,front],[x*.76,top-.22,front],.18,.19,green)
    // The folded hangings flank the screen without covering the aisle.
    for(let i=0;i<10;i++){
      const a=s*(inner-.116*i),b=s*(inner-.116*(i+1))
      const p=(u,k,y)=>[u,y,v-.61+.07*(k%2)]
      const bottom=h+.39+i*.041
      const fold=[p(a,i,bottom),p(b,i+1,bottom+.041),p(b,i+1,top),p(a,i,top)]
      m.quad('loom',i%2?0x963728:0x72271e,...(s>0?fold.reverse():fold),[i/10,0,(i+1)/10,1])
    }
    block(s*(inner-.58),v-.575,1.16,.095,top,h+.39)
    const a=x*.726,y=top-1.93
    m.box(a,top-.72,front,.034,1.44,.034,ink)
    m.lathe(a,y,front,[[.16,0],[.265,.14],[.265,.55],[.16,.69]],0xe7a961,'lantern',8)
    for(const t of [0,.68])m.box(a,y+t,front,.4,.075,.4,bronze)
    const u=s*2.45
    const b=v+.81
    m.lathe(u,h,b,[[.31,0],[.31,.09],[.18,.15],[.12,.24],[.085,.64],[.14,.74],
      [.28,.8],[.35,.91],[.36,1.04],[.31,1.09],[.33,1.14],[.24,1.23],[.08,1.28],
      [.065,1.33],[.092,1.4],[0,1.47]],0x7b7855,'gilt',16)
    for(const [r,y] of [[.29,.1],[.139,.24],[.143,.7],[.371,1.05],[.28,1.2]])
      m.lathe(u,h+y,b,[[r,0],[r+.01,.02],[r,.046]],0xd5aa62,'gilt',16)
    for(const t of [-1,1]){
      m.beam([u+t*.31,h+.91,b],[u+t*.49,h+1.07,b],.061,.065,bronze,'gilt')
      m.beam([u+t*.49,h+1.07,b],[u+t*.42,h+1.24,b],.061,.065,bronze,'gilt',true)
    }
    block(u,b,1,.75,h+1.47)
  }
  const depth=front-v+1.22
  m.box(0,top,front-depth/2,span*2+.76,.22,depth+.48,green)
  m.panel('beamPaint',0,top-.05,front+.251,span*2+.65,.31,0xd4ae76,[0,0,6,1])
  for(const t of [-.23,.14])m.box(0,top+t,front+.21,span*2+.89,.08,.16,bronze)
  block(0,front-depth/2,span*2+.89,depth+.58,top+.2,top-.28)
}

// A separate inner lining gives the outer wall a timber frame on both sides.
// The high screens and beams stay in the baked hall when furniture streams out.
export function audienceWalls(m,block,{w,d,h,eave,type}){
  const state=type==='state',top=h+eave
  for(const s of [-1,1]){
    m.face(s>0?3:1)
    if(type!=='ritual')writingPlace(m,block,h,w,s)
    const b=-w/2+.32,span=d-.7,n=state?5:3,bay=span/n
    m.box(0,h+.49,b,span,.98,.15,ink)
    for(const level of [.21,1, eave*.65,eave-.78]){
      m.box(0,h+level,b+.095,span,.16,.21,ox)
      m.box(0,h+level+.09,b+.119,span,.032,.17,bronze)
    }
    for(let i=0;i<=n;i++){
      const u=(i-n/2)*bay
      m.box(u,h+eave/2,b+.06,.235,eave,.28,ox)
      m.box(u,top-.78,b+.18,.67,.36,.39,green)
      if(i===n)continue
      const a=u+bay/2
      m.panel('beamPaint',a,top-1.1,b+.07,bay-.22,.4,0xb09a74,[0,0,2,1])
      const y=top-(eave*.35+1.4)/2,height=eave*.35-1.62
      m.panel('mulberry',a,y,b,bay-.21,height,0x796345)
      for(let j=1;j<10;j++)m.box(u+j*bay/10,y,b+.05,.06,height+.04,.079,ink)
      if(i!==Math.floor(n/2)){
        m.panel('wood',a,h+eave*.362,b,bay-.39,eave*.65-1.4,0x522a21)
        for(const t of [-1,1])m.box(a+t*bay*.37,h+eave*.365,b+.074,.069,eave*.65-1.5,.072,red)
      }
    }
    const y=h+eave*.41,l=Math.min(2.88,eave*.35),width=l*1.13
    m.panel('courtSilk',0,y,b+.1,width+.34,l+.61,0x977b57,[0,0,5,5])
    m.panel('landscape',0,y,b+.13,width,l,0xf3e3c6)
    for(const t of [-1,1])m.box(0,y+t*(l/2+.29),b+.14,width+.53,.084,.103,bronze)
    block(s*(w/2-.32),0,.45,d-.5,top)
    // A pair of inner posts carries a longitudinal beam over each side bay.
    const line=-w*.365,run=d*.29
    m.box(0,top-.59,line,d-.3,.53,.42,ox)
    m.panel('beamPaint',0,top-.58,line+.22,d-.38,.36,0xc8a478,[0,0,6,1])
    for(const t of [-1,1]){
      const x=t*run
      m.lathe(x,h,line,[[.35,0],[.35,.17],[.24,.31],[.205,eave-.65]],red,'wood',12)
      for(let i=0;i<3;i++)m.box(x,top-1.17+.19*i,line,.57+.41*i,.19,.56+.28*i,i===1?green:ox)
      block(-s*line,s*x,.61,.61,top)
      const lamp=h+eave*.46
      m.box(x,lamp+(top-lamp)/2,line+.65,.036,top-lamp,.036,ink)
      m.lathe(x,lamp,line+.65,[[.135,0],[.28,.13],[.28,.69],[.135,.81]],0xffc17a,'lantern',8)
      for(const y of [lamp,lamp+.81])m.box(x,y,line+.65,.43,.075,.43,bronze)
    }
    m.face(0)
    const rear=-d/2+.43,x=s*w*.37,size=Math.min(2.65,w*.105)
    for(const t of [-1,1])m.box(x+t*(size/2+.28),h+eave/2,rear,.16,eave,.14,ink)
    m.panel('courtSilk',x,h+eave*.46,rear,size,size,0xb5956e)
    m.box(x,h+eave*.46+size/2+.07,rear,size+.28,.095,.12,bronze)
  }
}

// The writing surface faces the processional aisle. Use the same local
// coordinates for its legs, inlaid mat and the attendant's seat behind it.
function writingPlace(m,block,h,w,s){
  const z=-w*.26,x=s*1.36,y=h+.83
  const mat=(a,b,width,depth,level,color,layer='loom')=>
    m.box(a,h+level,b,width,.008,depth,color,layer)
  mat(x,z-.43,4.12,3.31,.012,ink)
  mat(x,z-.43,3.98,3.17,.021,0x9a713f)
  mat(x,z-.43,3.84,3.03,.03,s>0?0x782d23:0x35514d)
  for(const t of [-1,1]){
    for(const r of [-1,1]){
      m.box(x+t*1.05,h+.405,z+r*.29,.105,.76,.105,ink)
      m.box(x+t*1.05,h+.13,z+r*.29,.143,.19,.143,ox)
    }
    m.box(x+t*1.05,h+.29,z,.091,.083,.61,red)
    m.box(x,h+.67,z+t*.31,2.19,.21,.082,ox)
    m.box(x,h+.72,z+t*.36,2.13,.024,.017,bronze)
  }
  m.box(x,y-.05,z,2.59,.1,.93,ink)
  m.box(x,y+.009,z,2.52,.018,.87,0x804732)
  block(-s*z,s*x,.93,2.59,y+.02)
  const chair=z-1
  for(const t of [-1,1])for(const r of [-1,1])
    m.box(x+t*.22,h+.26,chair+r*.17,.059,.45,.059,ink)
  m.box(x,h+.49,chair,.57,.078,.48,red)
  m.box(x,h+.54,chair,.51,.06,.43,0xb89254,'loom')
  block(-s*chair,s*x,.48,.57,h+.57)
  // Rolled ends, inkstone, bound volumes and a brush pot.
  m.box(x,y+.031,z,.87,.018,.56,0xe8d3a6,'stone')
  for(const t of [-1,1])m.beam([x+t*.435,y+.064,z-.33],[x+t*.435,y+.064,z+.33],.068,.074,0xd3b582,'stone',true)
  for(let i=0;i<3;i++){
    const u=x-s*(.868+.023*i)
    m.box(u,y+.061+i*.087,z,.49,.081,.337,i===1?0x79502e:green)
    m.box(u,y+.058+i*.087,z+.17,.46,.056,.01,0xd3c3a2,'stone')
  }
  m.box(x+s*.79,y+.059,z+.2,.325,.073,.19,0x383936,'stone')
  const u=x+s*.94
  m.lathe(u,y+.02,z-.16,[[.095,0],[.11,.24],[.086,.24],[.084,.19]],0xb07a46,'wood',10)
  for(let i=-2;i<=2;i++)m.beam([u,y+.21,z-.16],[u+.064*i,y+.57-.04*Math.abs(i),z-.16+i*.025],.023,.026,ink)
}
