// Room-specific models. Dimensions and limits of the historical evidence
// are recorded in docs/rebuild/estate-sources.md.
const ivory=0xeadbbd,ink=0x382723,elm=0x975b32,gold=0xbd904e
const sides=[-1,1]

// Cizhou pillow, octagonal section and projecting top and foot.
// Long axis along the width of the bed. Dimensions in metres.
export function bambooPillow(m,x,y,z){
  const ring=(h,offset)=>{
    const a=.099-offset,b=.1415-offset,t=.036
    return [[-a,-b+t],[-a,b-t],[-a+t,b],[a-t,b],[a,b-t],[a,-b+t],[a-t,-b],[-a+t,-b]].map(([u,v])=>[x+u,y+h,z+v])
  }
  let prev=ring(0,.004)
  for(const [h,s,tint] of [[.008,0,ivory],[.014,.009,ink],[.022,.011,ivory],[.086,.011,ivory],
    [.092,0,ink],[.101,0,ivory],[.105,.005,ivory],[.105,.013,ivory],[.105,.016,ink]]){
    const next=ring(h,s)
    for(let j=0;j<8;j++){
      const k=(j+1)%8
      m.quad('glaze',tint,prev[j],prev[k],next[k],next[j])
    }
    prev=next
  }
  const centre=[x,y+.105,z]
  for(let j=0;j<8;j++)m.quad('glaze',ivory,prev[j],prev[(j+1)%8],centre,centre)
  // Small brush strokes on the upper surface, without a maker's mark.
  const p=(u,v)=>[x+u,y+.1056,z+v]
  for(const s of sides){
    const a=.019*s
    m.quad('glaze',ink,p(a-.004,-.102),p(2*a-.002,.084),p(2*a+.002,.084),p(a+.003,-.102))
    for(let j=0;j<4;j++){
      const u=a*(1.2+j*.195),v=-.069+j*.042+.009*s
      const d=(j%2?-.036:.031)*s
      const leaf=[p(u,v),p(u+d*.4,v+.027),p(u+d,v+.047),p(u+d*.62,v+.017)]
      if(d<0)leaf.reverse()
      m.quad('glaze',ink,...leaf)
    }
  }
}

// The towel hangs behind the basin. The table and its wall-side supports
// share the existing chest footprint, leaving the central aisle clear.
export function washingSet(m){
  const base=.807
  for(const s of sides){
    m.box(.237+s*.442,1.229,-.234,.042,.844,.044,elm)
    m.box(.237+s*.442,1.621,-.234,.079,.053,.076,gold,'gilt')
  }
  m.box(.237,1.583,-.234,1.036,.038,.043,ink)
  for(let j=0;j<12;j++){
    const point=(i,t)=>{
      const f=i/12
      return [.047+.443*f,1.609-.409*t+.018*t*Math.cos(4*Math.PI*f),
        -.202+.032*t+.014*Math.sin(5*Math.PI*f)]
    }
    for(const [u,v,tint] of [[0,.8,ivory],[.8,.86,0x53685e],[.86,1,ivory]]){
      m.quad('damask',tint,point(j,v),point(j+1,v),point(j+1,u),point(j,u),
        [.02+j*.037,.06+.84*(1-v),.02+(j+1)*.037,.06+.84*(1-u)])
    }
    m.box(.047+.443*(j+.5)/12,1.605,-.228,.037,.016,.084,ivory,'loom')
    m.box(.047+.443*(j+.5)/12,1.181+.018*Math.cos(Math.PI*j/3),-.17+.014*Math.sin(5*Math.PI*j/12),.007,.052,.008,ivory)
  }
  // Raise the bowl a little forward of the draped cloth.
  m.lathe(.321,base,.024,[[.115,0],[.14,.064],[.253,.181],[.262,.21],[.238,.211],[.182,.111],[0,.068]],gold,'gilt',24)
  m.lathe(.321,base+.173,.024,[[.211,0],[.204,.003],[0,.003]],0x68857c,'glaze',24)
  m.box(-.403,base+.025,.23,.46,.05,.136,ink)
  m.box(-.403,base+.068,.199,.297,.035,.045,0xe4be7e)
  for(let i=0;i<18;i++)m.box(-.535+.0155*i,base+.064,.248,.007,.018,.057,0xe4be7e)
}

// Original invitation notes, read down the right column first.
// Both fonts and all the necessary characters ship with the offline game.
export const slips=[
  ['明日東閣','請同聽琴','Kai, Ink'],
  ['花下清茶','月下薄酒','Ink'],
  ['今日入夜','西堂小集','Ink']
]
export function paintInvitations(c){
  for(const [j,[first,second,font]] of slips.entries()){
    const x=j*256
    const paper=c.createLinearGradient(x,0,x+256,615)
    paper.addColorStop(0,'#b39061')
    paper.addColorStop(.37,'#e6cf9e')
    paper.addColorStop(1,'#d6b886')
    c.fillStyle=paper
    c.fillRect(x,0,256,640)
    c.lineWidth=2
    c.strokeStyle='#965834a0'
    c.strokeRect(x+16,26,224,586)
    c.font='74px '+font
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#32251b'
    for(const [i,column] of [first,second].entries()){
      for(const [k,char] of [...column].entries()){
        c.fillText(char,x+177-i*94+2*Math.sin(k+j),133+i*59+k*97+3*Math.cos(i+k))
      }
    }
    c.strokeStyle='#9d402a'
    c.lineWidth=4
    c.strokeRect(x+59,525,39,43)
    c.strokeRect(x+69,535,19,23)
  }
}

export function serviceRail(m){
  for(const s of sides)m.box(.038+s*.491,1.606,-1.094,.057,1.042,.082,elm)
  for(const h of [1.137,1.982])m.box(.038,h,-1.063,1.108,.062,.116,ink)
  for(let j=0;j<3;j++){
    const x=-.272+.304*j,y=1.889-.028*(j%2)
    m.box(x,y+.047,-.993,.042,.14,.042,gold,'gilt')
    m.box(x,y-.243,-.978,.228,.543,.021,j===1?0x8e4530:0x57583e)
    m.panel('invitation',x,y-.239,-.966,.195,.501,0xfff6ea,[(j+.008)/3,.008,(j+.992)/3,.992])
    m.box(x,y+.008,-.95,.061,.078,.036,elm)
  }
}

// Use only the woven half of the silk atlas. The right half has shop flags.
export function foldedCover(m){
  for(let j=0;j<3;j++){
    const left=1.376+j*.018,right=2.257-j*.021,bottom=.8955+j*.085
    const tone=[0x598075,0xe2b678,0x738982][j]
    const section=(k,side)=>{
      const a=k*Math.PI/8
      const x=side<0?left+.041-.041*Math.sin(a):right-.041+.041*Math.sin(a)
      return [x,bottom+.0425+.0425*Math.cos(a)]
    }
    const back=-1.583+.015*j,front=-.216-.015*j
    const point=([x,y],z)=>[x,y,z]
    const face=(l,r,a,b,uv)=>m.quad('damask',tone,point(l,front),point(r,front),point(a,back),point(b,back),uv)
    const u=[.016,.068,.422,.478]
    face(section(0,-1),section(0,1),section(0,1),section(0,-1),[u[1],.019,u[2],.982])
    for(const s of sides)for(let i=0;i<8;i++){
      const l=section(i+(s<0?1:0),s),r=section(i+(s<0?0:1),s)
      face(l,r,r,l,[s<0?u[0]:u[2],.02,s<0?u[1]:u[3],.98])
    }
    for(const z of [front,back])for(let i=0;i<8;i++){
      const points=[section(i+1,-1),section(i+1,1),section(i,1),section(i,-1)].map(v=>point(v,z))
      if(z===back)points.reverse()
      m.quad('damask',tone,...points,[.01,.04+.05*(7-i),.48,.04+.05*(8-i)])
    }
  }
}

export function broth(m,x,y,z){
  for(let j=0;j<7;j++){
    const a=2.4*j,r=.033*Math.sqrt(j)
    const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
    m.lathe(u,y+.099,v,[[.017,0],[.023,.009],[.017,.016],[0,.018]],j%3?0xe2c78d:0x966036,'dough',7)
    m.beam([u-.006,y+.118,v-.014],[u+.002,y+.115,v+.012],.006,.009,0x5d711f,'wood',true)
  }
}

export function buns(m,x,y){
  for(let j=0;j<3;j++){
    const a=j*2*Math.PI/3,u=x+.086*Math.cos(a),z=.086*Math.sin(a)
    m.lathe(u,y+.068,z,[[.043,0],[.066,.024],[.069,.043],[.052,.067],
      [.023,.083],[.015,.097],[0,.091]],0xf4d39c,'dough',16)
    for(let i=0;i<9;i++){
      const angle=i*2*Math.PI/9
      m.beam([u+.052*Math.cos(angle),y+.135,z+.052*Math.sin(angle)],
        [u+.014*Math.cos(angle+.52),y+.16,z+.014*Math.sin(angle+.52)],.007,.008,0xe3b880,'dough',true)
    }
  }
}
