import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {place} from '../craft.js'
import {datum} from './relief.js'
import {gateReturns} from './gateReturnsPlan.js'

const brick=0x999489,ash=0x706a62,cap=0xb5a78e,red=0x893622,oak=0x512f23,green=0x375651
const sides=[-1,1]

function flight({m,n,lot,hit,base},{head,foot}){
  const {top,steps,point}=lot
  // Keep the cap horizontal even where the bank rises across the road.
  const low=datum(...point(foot,0))-base,run=(head-foot)/steps,rise=(top-low)/steps
  for(let i=0;i<steps;i++){
    const x=foot+run*(i+.5),h=low+rise*(i+1)
    m.box(x,(h-.56)/2,0,Math.abs(run),h+.34,2.78,ash,'masonry')
    m.box(x,h-.055,0,Math.abs(run),.11,2.86,cap,'stone')
    hit(x,0,Math.abs(run),2.86,h)
  }
  for(const s of sides){
    const z=s*1.31
    for(const h of [.26,1.03])m.beam([foot,low+h,z],[head,top+h,z],.14,.13,oak)
    for(let j=0;j<=Math.ceil(steps/2);j++){
      const i=Math.min(steps,j*2),x=foot+run*i,y=low+rise*i
      n.box(x,y+.54,z,.114,1.13,.114,red)
      n.box(x,y+1.13,z,.15,.09,.15,green)
    }
    hit((foot+head)/2,z,Math.abs(head-foot),.16,(top+low)/2+1.18,Math.min(low,0)-.3,null,rise/run)
  }
}

function gallery({m,n,lot,hit}){
  const {tower:x,half:r,bays,top,bank}=lot
  const eave=top+3.78,form={hw:r+1.39,hd:3.36,hip:.71,wing:.63,eave,
    rise:bank?1.94:bays===5?2.46:2.14,tint:0x657170}
  for(const s of sides){
    const z=s*1.73
    m.box(x,eave-.48,z,2*r+.66,.36,.32,green)
    m.box(x,eave-.21,s*2.52,2*r+1.26,.21,.23,oak)
    m.box(x,eave-.09,s*2.96,2*r+.83,.23,.19,red)
    n.face(s===1?0:2,x,0)
    for(let i=0;i<=bays;i++){
      const a=r*(2*i/bays-1)
      m.lathe(x+a,top,z,[[.24,0],[.24,.14],[.175,.25],[0,.25]],cap,'stone',10)
      m.box(x+a,top+1.86,z,.266,3.3,.266,red)
      m.box(x+a,eave-.68,z,.47,.24,.45,oak)
      hit(x+a,z,.32,.32,eave,top)
      corbel(n,a,eave-.32,1.73,true,i===0)
      if(s===1)m.box(x+a,eave-.31,0,.22,.28,6.16,red)
      if(i<bays){
        const mid=a+r/bays
        n.panel('beamPaint',mid,eave-.48,1.897,2*r/bays-.51,.254,0xefdaac,[0,0,1,1])
        for(const t of sides)n.beam([mid+t*r/bays,eave-1.15,1.73],
          [mid+t*(r/bays-.77),eave-.54,1.73],.14,.17,oak)
      }
    }
    n.face(0)
  }
  tiledRoof(m,2*form.hw,2*form.hd,form.rise,'slate',eave,x,null,false,0,0,false,0,form)
  m.face(0)
  hit(x,0,2*form.hw,2*form.hd,eave+form.rise,eave-.78,form)
}

// Closed strips above and below an actual 19 cm opening. Only the player's
// collision spans the slit. End merlons leave a notch between adjacent bays.
function defences({m,lot,hit}){
  const {top,left,right,wing,bank,front,half,bays,stairs}=lot
  function wall(x,z,a,b,count=0){
    const span=Math.hypot(a-x,b-z),along=x!==a
    function strip(t,y,w,h,d,color,layer='masonry'){
      m.box(x+(a-x)*t,top+y,z+(b-z)*t,along?w:d,h,along?d:w,color,layer)
    }
    strip(.5,.405,span,.81,.44,brick)
    hit((x+a)/2,(z+b)/2,along?span:.44,along?.44:span,top+(count?1.97:.94),top)
    if(!count){
      strip(.5,.875,span,.13,.5,cap,'stone')
      return
    }
    const pitch=span/count,width=pitch*.79,cheek=(width-.19)/2
    for(let i=0;i<count;i++){
      const t=(i+.5)/count
      for(const s of sides)strip(t+s*(cheek+.19)/2/span,1.265,cheek,.91,.44,brick)
      strip(t,1.79,width,.14,.44,ash)
      strip(t,1.915,width+.09,.11,.5,cap,'stone')
    }
  }
  wall(left,2.38,right,2.38)
  for(const s of sides){
    const x=s<0?left+.22:right-.22
    if(stairs.some(stair=>stair.side===s)){
      wall(x,1.38,x,2.16)
      wall(x,-2.16,x,-1.38)
    }else wall(x,front+.44,x,2.16,bank?4:0)
  }
  if(!bank){
    wall(-half,-2.38,half,-2.38,bays)
    for(const {side:s} of stairs)wall(s*half,-2.38,s*right,-2.38,2)
  }
  if(wing){
    const [a,b]=wing
    wall(a,front+.22,b,front+.22,bank?3:2)
    if(bank)wall(b-.22,front+.44,b-.22,-2.16)
    else{
      const x=a>0?a+.22:b-.22
      wall(x,front+.44,x,-2.6,2)
    }
  }
}

function foundation({m,n,lot,hit}){
  const {top,piers,wing,left,right,front,bank,jamb}=lot
  function pier(a,c,b,d,h){
    const x=(a+c)/2,z=(b+d)/2,w=c-a,l=d-b
    m.box(x,(h+.7)/2,z,w,h-.7,l,brick,'masonry')
    m.box(x,.125,z,w+.16,1.15,l,ash,'masonry')
    hit(x,z,w+.16,l,h)
  }
  for(const [a,c] of piers)pier(a,c,-2.6,2.6,top-.32)
  if(wing){
    const [a,b]=wing
    pier(a,b,front,-2.6,top-.32)
    m.box((a+b)/2,top-.16,(front-2.6)/2,b-a,.32,-2.6-front,cap,'stone')
    hit((a+b)/2,(front-2.6)/2,b-a,-2.6-front,top,top-.32)
  }
  m.box((left+right)/2,top-.16,0,right-left,.32,5.2,cap,'stone')
  hit((left+right)/2,0,right-left,5.2,top,top-.32)
  // Deep jambs, iron straps and projecting beams beneath the open gallery.
  for(const [a] of piers){
    const s=Math.sign(a),x=s*(jamb+.33)
    const face=bank?front:-2.6
    for(const z of [face,2.6]){
      const sign=Math.sign(z)
      m.box(x,(top-.64)/2,z+sign*.21,.62,top-.42,.5,ash,'masonry')
      hit(x,z+sign*.21,.62,.5,top-.53)
      for(let i=0;i<9;i++)n.box(x,.53+i*(top-1.16)/9,z+sign*.46,.64,.053,.065,cap,'stone')
      m.box(x,top-.77,z+sign*.57,.14,.13,.39,oak)
      n.face(sign===1?0:2,0,z)
      silkLamp(n,sign*x,top-.77,.83,1.19)
      n.face(0)
    }
    if(bank)continue
    for(const z of [-2.43,2.43]){
      m.box(s*(jamb-.18),(top-1)/2,z,.36,top-.66,.39,red)
      hit(s*(jamb-.18),z,.36,.39,top-.83)
      m.beam([s*(jamb-.18),top-2.34,z],[s*(jamb-1.59),top-.82,z],.24,.25,oak)
    }
    for(let i=0;i<5;i++){
      const y=.54+i*(top-1.93)/4
      m.box(s*(jamb-.13),y,0,.31,.173,4.58,oak)
      for(let j=-3;j<=3;j++)n.box(s*(jamb-.303),y,j*.63,.062,.084,.087,0xba8952,'gilt')
    }
    m.box(s*(jamb-.12),(top-.85)/2,0,.236,top-.85,4.5,red)
    hit(s*(jamb-.16),0,.34,4.5,top-.85)
  }
  if(bank)return
  m.box(0,top-.68,0,2*jamb,.72,5.2,brick,'masonry')
  for(const s of sides){
    m.box(0,top-.88,s*2.57,2*jamb+1.62,.48,.43,oak)
    m.box(0,top-.57,s*2.57,2*jamb+2.03,.14,.47,red)
  }
  hit(0,0,2*jamb,5.6,top-.32,top-1.12)
}

export function buildGateReturns(root,props,palette,solid){
  for(const lot of gateReturns){
    const {name,x,z,yaw,point,axis}=lot,base=datum(x,z)
    const m=meshWriter(palette),n=meshWriter(palette)
    function hit(a,b,w,d,h,min=-.45,roof=null,slope=0){
      const [x,z]=point(a,b)
      solid.push({owner:lot.id,x,z,w:w/2,d:d/2,axis,h,min,shift:base-datum(x,z),roof,slope})
    }
    const job={m,n,lot,hit,base}
    foundation(job)
    for(const stair of lot.stairs)flight(job,stair)
    defences(job)
    gallery(job)
    place(root,m.finish(name+'·守关楼'),x,base,z,yaw)
    place(props,n.finish(name+'·守关楼近景'),x,base,z,yaw)
  }
}
