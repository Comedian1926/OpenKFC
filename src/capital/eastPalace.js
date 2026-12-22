import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {split} from '../architecture/storeyLining.js'
import {place} from '../craft.js'
import {colonnade,platform} from './forecourt.js'
import {courtOffset} from './scale.js'
import {eastPalaceLots,eastPalaceLinks,eastPalaceTurn,eastPalaceStair} from './eastPalacePlan.js'

const sides=[-1,1],red=0x973922,ox=0x672d21,elm=0x935d3c,pine=0x315650
const stone=0xb5a798,bronze=0x67735c,gold=0xc49d59,ink=0x432921

function roof({m,block},hw,hd,eave,rise,hip,wing,rich=false){
  const shape={hw,hd,eave,rise,hip,wing,sweep:rich?.46:.16,bell:rich,tint:rich?0x57776e:0x707f79}
  tiledRoof(m,2*hw,2*hd,rise,rich?'jade':'slate',eave,0,null,false,0,0,false,0,shape)
  block(0,0,2*hw,2*hd,eave+rise,eave-.61,shape)
}

function deck({m,block},x,z,w,d,y){
  m.box(x,y-.18,z,w,.36,d,elm)
  block(x,z,w,d,y,y-.36)
}

function post({m,n,block},x,z,y,top){
  m.lathe(x,0,z,[[.36,0],[.36,.21],[.29,.31],[.3,.39],[0,.39]],stone,'stone',8)
  m.lathe(x,.34,z,[[.22,0],[.226,.27],[.17,top-.58]],red,'wood',10)
  block(x,z,.55,.55,top)
  for(const h of y===top?[y]:[y,top]){
    m.box(x,h-.62,z,.72,.27,.49,ox)
    m.box(x,h-.4,z,.42,.21,1.02,pine)
    n.box(x,h-.485,z,.79,.062,.53,gold,'gilt')
  }
}

// Rail collision follows the pitch in short intervals so the paths
// beneath the stair stringers remain open.
function rail({m,n,block,low},x,z,u,v,y,end=y){
  const length=Math.hypot(u-x,v-z),count=Math.ceil(length/(low?.68:.44))
  const point=(t,h)=>[x+(u-x)*t,y+(end-y)*t+h,z+(v-z)*t]
  for(const h of [.19,.98])m.beam(point(0,h),point(1,h),.118,.114,red,'wood',true)
  for(let i=0;i<=count;i++){
    const main=i%5===0||i===count,b=main?.136:.071
    const writer=main?m:n
    writer.box(...point(i/count,.55),b,main?1.1:.83,b,main?ox:pine)
    if(main)n.box(...point(i/count,1.1),.166,.065,.166,gold,'gilt')
  }
  const parts=y===end?1:Math.ceil(Math.abs(end-y)/.36)
  for(let i=0;i<parts;i++){
    const [a,h,b]=point((i+.5)/parts,0),r=Math.abs(end-y)/parts/2
    block(a,b,Math.abs(u-x)/parts||.13,Math.abs(v-z)/parts||.13,h+r+1.06,h-r)
  }
}

function flight(ctx,x,z,dx,dz,width,run,steps,from,to,closed=false){
  const {m,n,block}=ctx,step=(to-from)/steps,length=steps*run
  for(let i=0;i<steps;i++){
    const a=x+dx*run*(i+.5),b=z+dz*run*(i+.5),h=from+step*(step>0?i+1:i)
    const bottom=closed?Math.min(from,to):h-.36
    const w=dx?run:width,d=dx?width:run
    m.box(a,(h+bottom)/2,b,w,h-bottom,d,elm)
    n.box(a-dx*Math.sign(step)*run*.46,h-.04,b-dz*Math.sign(step)*run*.46,
      dx?.058:width,.079,dx?width:.058,ox)
    block(a,b,w,d,h,bottom)
  }
  for(const s of sides){
    const a=x+s*dz*width/2,b=z+s*dx*width/2
    rail(ctx,a,b,a+dx*length,b+dz*length,from,to)
    m.beam([a,from-.24,b],[a+dx*length,to-.24,b+dz*length],.17,.33,ox,'wood',true)
  }
}

// An ash bed with a continuous folded trail, or a mixing table laden
// with lidded jars and a stone mortar. Keep the aisle between benches open.
function bench({m,n,block},x,z,y,seal){
  for(const s of sides){
    m.box(x+s*1.16,y+.43,z,.18,.86,1,ox)
    n.box(x+s*1.16,y+.1,z,.36,.18,1.28,ink)
    n.beam([x+s*1.16,y+.43,z],[x+s*.74,y+.91,z],.13,.13,elm)
  }
  m.box(x,y+.91,z,2.88,.16,1.38,elm)
  m.box(x,y+.73,z,2.44,.18,.17,red)
  if(seal){
    m.box(x,y+1.04,z,1.9,.1,1.17,bronze,'gilt')
    n.box(x,y+1.1,z,1.78,.027,1.06,0xe2d2b9,'lime')
    for(let j=0;j<9;j++){
      const a=x-.72+j*.18
      n.box(a,y+1.125,z,.055,.027,.8,0x986437)
      if(j<8)n.box(a+.09,y+1.125,z+(j%2?.4:-.4),.18,.027,.055,0x986437)
    }
    n.beam([x+1.09,y+1.03,z-.46],[x+1.23,y+1.03,z+.39],.056,.056,gold,'gilt',true)
  }else{
    m.lathe(x,y+.99,z,[[.29,0],[.43,.31],[.43,.44],[.34,.44],[.21,.19],[0,.18]],stone,'stone',14)
    m.beam([x,y+1.17,z],[x+.32,y+1.87,z-.11],.125,.125,elm,'wood',true)
    for(const s of sides)for(const t of sides){
      const a=x+s*.97,b=z+t*.32
      n.lathe(a,y+.99,b,[[.16,0],[.24,.14],[.235,.37],[.15,.45],[.15,.52],[0,.52]],
        s===t?0x789894:0x996044,'glaze',12)
      n.lathe(a,y+1.48,b,[[.18,0],[.18,.063],[.065,.084],[.05,.14],[0,.14]],gold,'gilt')
    }
  }
  block(x,z,2.88,1.38,y+(seal?1.15:1.64),y)
}

function censer({m,n,block},y){
  // Three splayed feet, a cast bowl, lifting ears and an open ribbed lid.
  m.lathe(0,y,1,[[1.41,0],[1.41,.17],[1.28,.26],[0,.26]],ink,'wood',16)
  for(let i=0;i<3;i++){
    const a=i*2*Math.PI/3,pt=(r,h)=>[r*Math.sin(a),y+h,1+r*Math.cos(a)]
    m.beam(pt(.95,.26),pt(.58,1.12),.21,.24,bronze,'gilt',true)
  }
  m.lathe(0,y,1,[[0,.93],[.69,.93],[1.08,1.18],[1.14,1.47],[.96,1.79],
    [1.08,1.86],[1.08,1.95],[0,1.95]],bronze,'gilt',24)
  for(const s of sides){
    const a=1.43*s
    m.box(a,y+1.89,1,.126,.95,.16,gold,'gilt')
    for(const h of [1.5,2.3])m.box(s*1.21,y+h,1,.55,.132,.16,gold,'gilt')
    m.box(s,y+2.06,1,.13,.47,.16,gold,'gilt')
  }
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8,p=(r,h)=>[r*Math.sin(a),y+h,1+r*Math.cos(a)]
    n.beam(p(.98,1.95),p(.72,2.31),.113,.096,bronze,'gilt')
    n.beam(p(.72,2.31),p(.18,2.56),.113,.096,gold,'gilt')
  }
  m.lathe(0,y,1,[[.23,2.51],[.24,2.62],[.1,2.69],[.18,2.88],[0,3.15]],gold,'gilt',12)
  block(0,1,3.06,2.82,y+3.15,y)
}

function tower(ctx,{w,d,h,upper:y,bays}){
  const {m,n,block}=ctx
  platform(m,n,block,w-1,d-1,h,3.6,true)
  const f={x:-4.8,z:-2.35,half:1.2,run:.32,steps:30,dx:1,dz:0}
  split(w,d,f,(x,z,a,b)=>deck(ctx,x,z,a,b,y))
  flight(ctx,f.x,f.z,1,0,2*f.half,f.run,f.steps,h,y,true)
  rail(ctx,-4.8,-3.55,-4.8,-1.15,y)
  for(const s of sides){
    const v=s*6.5
    m.box(0,y-.57,v,21.8,.58,.44,pine)
    n.face(s>0?0:2)
    n.panel('beamPaint',0,y-.57,6.727,21.6,.42,0xe9c99f,[0,0,5,1])
    n.face(0)
    for(const a of [2.1,6.3,10.5]){
      const x=s*a
      for(const t of sides){
        m.lathe(x,h,t*6.5,[[.36,0],[.36,.24],[.23,.34],[.19,y-h-.48]],red,'wood',10)
        block(x,t*6.5,.51,.51,y,h)
        m.box(x,y-.79,t*6.5,.86,.33,.71,ox)
        m.box(x,y-.56,t*6.5,1.34,.2,.66,elm)
      }
      if(a>5)m.box(x,y-.51,0,.37,.36,13,ox)
      else for(const [z,len] of [[-5.15,2.7],[2.8,7.4]])m.box(x,y-.51,z,.37,.36,len,ox)
    }
    // Recessed gauze screens flank the open north and south doors.
    for(const t of sides)for(const a of [4.2,8.4]){
      const x=t*a
      m.box(x,h+2.23,v,4.12,4.46,.156,ox)
      m.box(x,h+2.48,v,3.82,2.88,.195,0xd7b681,'paper')
      for(let k=-4;k<=4;k++)n.box(x+k*.39,h+2.48,v,.068,2.97,.254,ox)
      for(const r of [1.04,1.56,3.46,3.92])m.box(x,h+r,v,4.03,.107,.265,red)
      block(x,v,4.16,.27,y,h)
    }
    n.face(s>0?0:2)
    for(const t of sides){
      silkLamp(n,t*2.1,y-.83,6.87,1.38)
      silkLamp(n,t*5.4,10.82,5.34,1.24)
    }
    n.face(0)
    for(const z of [-2.2,2.2]){
      m.box(s*10.5,(h+y)/2,z,.4,y-h,.4,red)
      block(s*10.5,z,.4,.4,y,h)
    }
    m.box(s*10.5,y-.54,0,.43,.46,13.41,pine)
    rail(ctx,s*10.94,-6.94,s*10.94,6.94,y)
    rail(ctx,-4.8,f.z+s*f.half,4.8,f.z+s*f.half,y)
    bench(ctx,s*8.55,1,h,false)
  }
  rail(ctx,-10.94,-6.94,10.94,-6.94,y)
  rail(ctx,-10.94,6.94,4.2,6.94,y)
  rail(ctx,7.8,6.94,10.94,6.94,y)
  colonnade(m,n,block,18,10,y,11.54,bays)
  censer(ctx,y)
  roof(ctx,11.9,7.87,11.54,4.89,.83,1.16,true)
}

// The wind pavilion has open corners around a central sightline. A rack of
// tuned bronze bells hangs against the east bay, clear of the north flight.
function bells({m,n,block},y){
  for(const s of sides){
    m.box(2.31,y+1.63,s*1.47,.16,3.26,.17,ox)
    m.box(2.31,y+.12,s*1.47,1.1,.24,.35,ink)
    n.beam([2.31,y+2.44,s*1.47],[2.31,y+3.17,s*.81],.113,.115,elm)
  }
  m.box(2.31,y+3.18,0,.26,.23,3.57,red)
  for(let j=-2;j<=2;j++){
    const v=j*.535,r=.186-.02*j
    m.box(2.31,y+2.83,v,.045,.58,.045,ink)
    m.lathe(2.31,y+2.56-2*r,v,[[r,0],[r,.065],[r*.71,r*1.75],[r*.45,r*2],[0,r*2]],bronze,'gilt',10)
    n.box(2.31,y+2.02-2*r,v,.038,1.24,.036,ink)
    n.box(2.31,y+1.55-2*r,v,.036,.48,.17,j%2?red:pine)
  }
  block(2.31,0,1.1,3.31,y+3.31,y)
}

function landing(ctx,{use,w,d,upper:y,bays}){
  const {m,n,block}=ctx,wind=use==='wind',a=w/2-.7,b=d/2-.7,eave=y+(wind?4.25:4.72)
  deck(ctx,0,0,w,d,y)
  for(const s of sides){
    rail(ctx,s*(w/2-.065),-d/2,s*(w/2-.065),d/2,y)
    for(const t of sides){
      const end=t>0&&!wind?1.28:1.8
      rail(ctx,s*end,t*(d/2-.064),s*(w/2-.065),t*(d/2-.064),y)
      post(ctx,s*a,t*b,y,y)
      m.beam([s*a,y-1.83,t*b],[s*(a-1.72),y-.61,t*b],.24,.24,elm)
      m.box(s*a/2,y-.56,t*b,a,.44,.33,pine)
    }
    m.box(s*a,y-.53,0,.4,.41,2*b,ox)
    silkLamp(n,s*a,y-.63,b+.33,1.16)
    silkLamp(n,s*a/3,eave-.59,b+.36,1.14)
    if(!wind){
      post(ctx,s*a/3,s*b,y,y)
      bench(ctx,s*3.34,0,y,true)
    }
  }
  colonnade(m,n,block,2*a,2*b,y,eave,bays)
  if(wind){
    // The lower bay is a sheltered rest stop with a sandalwood bench
    // and an open back lattice. Leave the east-west path unobstructed.
    m.box(0,.51,-2.61,4.42,.14,.86,elm)
    for(const s of sides){
      m.box(s*1.85,.24,-2.61,.25,.48,.72,ox)
      m.box(s*2.09,1,-2.96,.14,1.09,.14,red)
    }
    m.box(0,1.51,-2.96,4.42,.13,.16,ox)
    for(let j=-6;j<=6;j++)n.box(j*.31,1,-2.96,.069,.88,.081,pine)
    block(0,-2.61,4.42,.86,1.57)
    bells(ctx,y)
    roof(ctx,4.94,4.94,eave,3.24,1,.87)
  }else{
    bench(ctx,0,-2.43,0,false)
    roof(ctx,6.25,6.13,eave,3.47,.82,.84)
  }
}

// Work in the long axis of each canopy. Positive U runs toward the
// north on the three rotated links. Every stair is open underneath.
function link(ctx,lot){
  const {m,n,block}=ctx,{z,from,to,h,upper,step}=lot
  const start=z-step,end=start-3.4,left=z-to,right=z-from
  for(const [a,b,y] of [[left,end,upper],[start,right,h]]){
    deck(ctx,(a+b)/2,0,b-a,3.6,y)
    for(const s of sides){
      rail(ctx,a,s*1.74,b,s*1.74,y)
      m.box((a+b)/2,y-.44,s*1.52,b-a,.27,.26,pine)
    }
  }
  flight(ctx,start,0,-1,0,3.48,.34,10,h,upper)
  const eave=9.84,r=lot.d/2-2.54
  for(const s of sides){
    for(const a of [-r,0,r]){
      const y=a>=start?h:a<=end?upper:h+(upper-h)*(start-a)/3.4
      post(ctx,a,s*1.54,y,eave)
      if(s>0)m.box(a,eave-.24,0,.26,.29,4.39,ox)
    }
    m.box(0,eave-.36,s*1.54,2*r+.84,.43,.29,pine)
    m.box(0,eave-.61,s*1.54,2*r+.87,.073,.31,gold,'gilt')
    n.face(s>0?0:2)
    n.panel('beamPaint',0,eave-.36,1.69,2*r,.31,0xe6cd9f,[0,0,3,1])
    silkLamp(n,0,eave-.54,1.96,.89)
    n.face(0)
  }
  roof(ctx,r+1.04,2.43,eave,1.54,.71,.41)
}

function turn(ctx,{w,h}){
  const {m,n,block}=ctx,eave=8.38
  deck(ctx,0,0,w,3.6,h)
  for(const s of sides){
    rail(ctx,s*10.73,-1.74,s*10.73,1.74,h)
    rail(ctx,-9+s*1.8,s*1.74,9+s*1.8,s*1.74,h)
    m.box(0,h-.48,s*1.52,w,.32,.29,pine)
    m.box(0,eave-.35,s*1.52,w,.42,.31,ox)
    n.face(s>0?0:2)
    n.panel('beamPaint',0,eave-.33,1.681,w,.34,0xebd6ab,[0,0,4,1])
    n.face(0)
  }
  // The old oblique approaches run under the first and last bays.
  for(const x of [-10.5,-7.5,-2,3,7.5,10.5]){
    m.box(x,eave-.23,0,.24,.29,4.32,pine)
    for(const s of sides){
      if(x===10.5&&s>0)continue
      post(ctx,x,s*1.52,h,eave)
      n.beam([x,h-1.09,s*1.52],[x-Math.sign(x)*1.09,h-.47,s*1.52],.147,.17,ox)
    }
    if(x===10.5){
      // Cantilever the outer corner above the horseway, with both knees
      // carried by the inside pier instead of a foot in the old route.
      m.beam([7.5,h-1.16,1.52],[10.5,h-.44,1.52],.23,.24,ox)
      m.beam([7.5,eave-1.79,1.52],[10.5,eave-.33,1.52],.17,.19,red)
    }
    if(Math.abs(x)<5)silkLamp(n,x,eave-.5,1.91,1.06)
  }
  roof(ctx,11.35,2.48,eave,1.78,.74,.49)
}

// Install beside buildForecourt while fixture collection is active.
// All parts use the existing court material library and live outside palace.bin.
export function buildEastPalace(root,props,materials,obstacle,low=false){
  function build(lot,emit,rotated=false){
    const {name,x,z}=lot,v=z+courtOffset,m=meshWriter(materials),n=meshWriter(materials)
    function block(a,b,w,d,y,min=0,shape){
      if(rotated)obstacle(x+b,v-a,d,w,y,min,shape&&{...shape,side:true})
      else obstacle(x+a,v+b,w,d,y,min,shape)
    }
    emit({m,n,block,low},lot)
    const angle=rotated?Math.PI/2:0
    place(root,m.finish(name),x,0,v,angle)
    place(props,n.finish(name+'·内作'),x,0,v,angle)
  }
  for(const lot of eastPalaceLots)build(lot,lot.use==='blend'?tower:landing)
  for(const lot of eastPalaceLinks)build(lot,link,true)
  build(eastPalaceTurn,turn)
  build(eastPalaceStair,(ctx,{w,d})=>flight(ctx,0,d/2,0,-1,w,d/24,24,0,4.32,true))
}
