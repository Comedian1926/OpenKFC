// Metres relative to the centre of Fanlou, facing +Z. Blender reads the
// same sections for its pitched roof collars, stair treads and slab cuts.
import levels from './fanlouPlan.json' with {type:'json'}
import {teaService,table,porcelain,branch,hanging} from './shops.js'
import {silkLamp} from './silkLamp.js'
import {split,lineStoreys} from './storeyLining.js'
import {screen} from './joinery.js'

const sides=[-1,1],red=0x823528,oak=0x754530,black=0x43251f,gold=0xc49856,jade=0x45685e
export function innCeiling(m,w,d,y,h,color){
  split(w,d,levels[1].flight,(x,z,width,depth)=>m.box(x,y,z,width,h,depth,color))
}

// Each upper level has its own activity. Gallery banquet parties use the
// service buffet, the third floor hosts a seated tasting, the top a tea room.
const seats=[
  [1,-8.16,-2.55],[1,-8.16,2.55],[1,7.65,-2.55],[1,7.65,2.55],[1,1.7,2.82],
  [2,-4.39,-.19],[2,.57,-.19],
  [3,-2.91,-1.58],[3,2.91,-1.58]
]
const dividers=[[1,-8.14,0,3.83],[1,7.7,0,4.01],[1,1.7,1.06,3.67],
  [3,0,-3.31,3.93]]
const posts=[[1,-6.66,0],[1,5.86,0],[1,5.86,4.67],[1,-6.66,4.67],
  [2,-2.81,-.22],[2,2.82,-.22],[3,-1.67,-.41],[3,1.67,-.41]]
const service=[[1,-.5,-5.44,5.6],[2,-.1,3.94,4.8],[3,0,-2.86,2.7]]

export function fitFanlou(m){
  m.face(0)
  for(const [i,{floor,eave,w,d,flight}] of levels.entries()){
    if(!i)continue
    // Thin deck boards terminate at the open well. The apron below them
    // closes the inter-storey gap facing the lower flight.
    split(w,d,flight,(x,z,width,depth)=>{
      const n=Math.ceil(depth/.352)
      for(let j=0;j<n;j++)m.box(x,floor+.009,z+depth*((j+.5)/n-.5),
        width,.018,depth/n-.005,j%3===0?0x81513a:0x87583e)
    })
    const lower=levels[i-1],f=flight
    const mid=(lower.eave+floor-.27)/2
    for(const s of sides){
      m.box(s*(w/2-.09),mid,0,.18,floor-lower.eave,d,black)
      m.box(0,mid,s*(d/2-.09),w,floor-lower.eave,.18,black)
    }
    for(const a of sides){
      const len=f.steps*f.run
      m.box(f.x+f.dx*len/2-a*f.dz*f.half,mid,f.z+f.dz*len/2+a*f.dx*f.half,
        f.dx?len:.115,floor-lower.eave+.34,f.dx?.115:len,red)
    }
    m.box(f.x,mid,f.z,f.dx?.12:2*f.half,floor-lower.eave+.34,f.dx?2*f.half:.12,oak)
    // Framed aprons below each stair match the solid riser volumes.
    for(let k=1;k<f.steps;k++){
      const h=k*(floor-lower.floor)/f.steps-.048
      m.box(f.x+f.dx*(k+.5)*f.run,lower.floor+h/2,f.z+f.dz*(k+.5)*f.run,
        f.dx?f.run-.004:2*f.half-.13,h,f.dx?2*f.half-.13:f.run-.004,k%3?oak:0x80503b)
    }
    // Short ceiling battens stop at the well. They project below the
    // Blender slab, with wider transverse painted beams supporting them.
    const panels=(x,z,width,depth)=>{
      const n=Math.ceil(width/1.22)
      for(let j=0;j<n;j++)m.box(x+width*((j+.5)/n-.5),eave-.318,z,.102,.109,depth,oak)
    }
    if(i<3)split(w,d,levels[i+1].flight,panels)
    else panels(0,0,w,d)
    // Set the beams outside the shaft to the next storey.
    for(const z of i===1?[.06,4.67]:i===2?[-.22,-3.92]:[-2.87,-.41,2.95]){
      m.box(0,eave-.43,z,w,.306,.226,red)
      m.panel('beamPaint',0,eave-.43,z+.115,w-.08,.228,0xffe8b9,[0,0,Math.ceil(w/1.6),1])
      m.box(0,eave-.593,z,w,.031,.232,gold)
      for(const s of sides)silkLamp(m,s*w*.29,eave-.57,z+.27,.78)
    }
  }
  for(const [i,x,z] of posts){
    const {floor:y,eave}=levels[i]
    m.lathe(x,y,z,[[.215,0],[.215,.105],[.161,.22]],0xb6a187,'stone')
    m.lathe(x,y+.2,z,[[.147,0],[.12,eave-y-.6]],red)
    for(const s of sides)m.beam([x,eave-1.16,z],[x+s*.68,eave-.5,z],.138,.139,oak)
    m.box(x,eave-.73,z,.52,.21,.42,jade)
  }
  for(const [i,x,z,w] of dividers){
    const y=levels[i].floor
    for(const s of sides){
      m.box(x+s*w/2,y+1.19,z,.114,2.35,.114,red)
      m.box(x+s*w/2,y+.075,z,.17,.15,.47,black)
    }
    m.box(x,y+.51,z,w,.7,.117,oak)
    m.box(x,y+1.56,z,w,1.43,.039,0xeaca98,'lime')
    screen(m,x,y+1.56,z+.02,w,1.43,8,2)
    // The service aisle faces the painted reverse, not the lattice.
    m.face(2,x,z)
    for(let j=0;j<6;j++){
      const u=w*((j+.5)/6-.5)
      m.box(u,y+1.56,.05,w/6-.007,1.399,.053,oak)
      m.panel('inn',u,y+1.56,.08,w/6-.031,1.331,0xfff7ea,[.002+j*.166,.669,.002+(j+1)*.166,.997])
    }
    m.face(0)
    for(const h of [.17,.86,2.28])m.box(x,y+h,z,w+.22,.113,.148,black)
  }
  for(const [i,x,z,w] of service){
    const y=levels[i].floor+.018
    const top=table(m,x,y,z,w,.75,true)
    if(i===3){
      porcelain(m,x,top,z,.181,.39,0x557872)
      branch(m,x,top+.33,z,.85,782)
    }else{
      for(const s of sides)for(let k=0;k<4;k++){
        const a=x+s*(.59+k*.484)
        porcelain(m,a,top,z,.17,.33+.066*(k%2),k%2?0x7a4931:0xb7b99b)
      }
      teaService(m,x,top+.008,z)
    }
  }
  for(const [i,x,z] of seats){
    const y=levels[i].floor+.018
    const top=table(m,x,y,z,2.05,1.02,true)
    teaService(m,x-.22,top+.009,z)
    porcelain(m,x+.68,top,z-.14,.086,i===3?.17:.34,i===2?0x986241:0x8ca29b)
    for(const s of sides){
      m.box(x,y+.448,z+s*.955,1.52,.095,.365,red)
      m.box(x,y+.35,z+s*.955,1.33,.101,.234,oak)
      for(const t of sides)m.box(x+t*.585,y+.214,z+s*.955,.118,.421,.282,black)
      m.lathe(x+.43,top,z+s*.281,[[.04,0],[.085,.08],[.071,.083],[0,.053]],0xc1bd9e,'detail:stone',10)
    }
  }
  for(const s of sides)hanging(m,s*1.3,16.55,-.41,.49,.89,3)
}

export function fanlouContacts(x,z,obstacle,raisedPorch=false){
  const add=(a,b,...args)=>obstacle(x+a,z+b,...args)
  // Primary roof and the flanking turrets remain independent landing sites.
  add(0,0,10.79,8,20.58,16.82,{eave:17.12,rise:3.46,side:false,hw:7.925,hd:6.47,hip:3.745/6.47})
  for(const [i,{floor:y,eave,w,d,flight:f}] of levels.entries()){
    if(i){
      const low=levels[i-1].floor,len=f.steps*f.run,rise=(y-low)/f.steps
      const [hw,hd,wing]=[[14.09,9.64,.968],[12.93,8.435,.968],[8.285,6.82,1.01]][i-1]
      const plate=levels[i-1].eave
      add(0,0,hw*2,hd*2,y+.2,plate-.21,
        {eave:plate,rise:y-.06-plate,hw,hd,hip:1,wing,collar:[w/2,d/2]})
      split(w+1.78,d+1.78,f,(a,b,width,depth)=>add(a,b,width,depth,y,levels[i-1].eave-.3))
      for(let k=0;k<f.steps;k++){
        const t=(k+.5)*f.run
        add(f.x+f.dx*t,f.z+f.dz*t,f.dx?f.run:2*f.half, f.dx?2*f.half:f.run,low+(k+1)*rise,low)
      }
      for(const s of sides)add(f.x+f.dx*len/2-f.dz*s*f.half,f.z+f.dz*len/2+f.dx*s*f.half,
        f.dx?len:.11,f.dx?.11:len,y+1,low)
      add(f.x,f.z,f.dx?.12:2*f.half,f.dx?2*f.half:.12,y+1,y)
    }
    add(0,-d/2,w,.33,eave,y)
    if(i)add(0,d/2,w,.33,eave,y)
    for(const s of sides)add(s*(w/2-.1),0,.34,d,eave,y)
  }
  add(0,7.127,7.36,4,10.53,4.76,{eave:8.551,rise:1.979,side:false,hw:5.025,hd:3.34,hip:2.475/3.34})
  if(!raisedPorch)add(0,8.63,8.52,3.76,5.382,2.72,{eave:4.078,rise:1.304,side:false,hw:5.345,hd:2.475,hip:2.055/2.475})
  for(const s of sides){
    add(s*3.553,9.637,.44,.44,3.42)
    add(s*9.463,3.18,5,5,14.57,8.78,{eave:11.9,rise:2.67,side:false,hw:3.935,hd:3.935,hip:1})
    add(s*7.11,7.5,9.78,.42,3.6)
    const span=15*.319
    for(const b of [-span,0,span]){
      add(s*6.816,b,.51,.51,3.42)
      add(s*8.232,b,3.078,.155,2.31)
    }
    for(const b of [-span/2,span/2]){
      add(s*8.232,b,1.83,.95,1.33)
      for(const t of sides)for(const u of sides)add(s*8.232+t*.485,b+u*.921,.48,.43,.73)
    }
  }
  add(0,-6.3,12.48,1.1,1.43)
  for(const [i,a,b] of seats){
    const y=levels[i].floor
    add(a,b,2.05,1.02,y+1.16,y)
    for(const s of sides)add(a,b+s*.955,1.52,.365,y+.515,y)
  }
  for(const [i,a,b,w] of dividers)add(a,b,w+.14,.18,levels[i].floor+2.4,levels[i].floor)
  for(const [i,a,b,w] of service)add(a,b,w,.75,levels[i].floor+1.2,levels[i].floor)
  for(const [i,a,b] of posts)add(a,b,.35,.35,levels[i].eave,levels[i].floor)
}

export function lineFanlou(group,materials){
  lineStoreys(group,materials,levels,'樊楼',2.34,2.93)
}
