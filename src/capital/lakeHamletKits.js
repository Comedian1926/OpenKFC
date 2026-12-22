import {courtFrame,frameEnd} from '../gpu/courtPatina.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {roomKit} from './households.js'
import {wardDoorsteps} from './wardCourt.js'

const sides=[-1,1],oak=0x4c3023,elm=0x90603a,reed=0xc09a5e,ash=0x8d8170

// The foot treadle, cross pin and pestle are one lever. Leave working
// room on the aisle side and a low row of winnowing baskets outside it.
function rice(m,n,block,s){
  const x=3.84*s
  m.lathe(x,.12,1.49,[[.55,0],[.68,.52],[.67,.68],[.47,.68],[.34,.39],[0,.39]],ash,'stone',12)
  n.lathe(x,.55,1.49,[[.37,0],[0,.07]],0xdab574,'reed',10)
  for(const u of [-.37,.37]){
    m.box(x+u,.65,-.83,.22,1.17,.41,oak)
    n.beam([x+u,.13,-1.62],[x+u,.99,-.83],.12,.14,elm)
  }
  m.box(x,1.02,-.83,1.26,.16,.17,oak)
  m.beam([x,.46,-2.87],[x,1.86,1.83],.28,.29,elm,'wood',true)
  m.box(x,1.19,1.49,.21,1.27,.22,oak)
  n.box(x,.48,-2.67,.69,.13,.4,oak)
  block(x,0,1.39,4.35,1.99,.12)
  block(x,-2.55,.74,.97,.83,.12)
  for(const z of [-2.2,0,2.2]){
    const u=5.96*s
    m.lathe(u,.12,z,[[.62,0],[.81,1.03],[.72,1.48],[.63,1.48],[.61,1.21]],reed,'reed',10)
    for(const y of [.29,1.11])n.lathe(u,y,z,[[y<1?.67:.82,0],[y<1?.69:.82,.07]],oak,'wood',10)
    n.lathe(u,1.41,z,[[.67,0],[.33,.24],[0,.31]],0xe2b967,'reed',10)
    block(u,z,1.62,1.62,1.72,.12)
  }
}

// Two suspended nets. Knots on each diagonal share the same sag curve.
// The weighted hem hangs above a pair of open wicker creels.
function drying(m,n,block,s){
  const x=5.28*s,z=s*.68
  for(const u of [x-2.67,x+2.67])m.box(u,1.52,z,.13,2.86,.14,elm)
  m.box(x,2.83,z,5.56,.13,.14,oak)
  const knot=(i,j)=>[x+(i-8)*.33,2.78-.28*j-.32*(1-((i-8)/8)**2),z+.13*Math.sin(.72*i)*j/6]
  for(let j=0;j<=6;j++){
    for(let i=j%2;i<=16;i+=2){
      const p=knot(i,j)
      if(!j||j===6){
        if(i<16)m.beam(p,knot(i+2,j),.046,.046,oak)
        if(i%4===0)n.box(...p,.15,.1,.12,j?ash:reed,j?'stone':'wood')
      }
      if(j<6)for(const d of sides)if(i+d>=0&&i+d<=16)
        n.beam(p,knot(i+d,j+1),.026,.028,0x907556,'reed')
    }
  }
  block(x,z,5.48,.34,2.97,.12)
  for(const u of [x-1.25,x+1.25]){
    const v=z-s*1.52
    m.lathe(u,.12,v,[[.33,0],[.56,.34],[.52,.64],[.24,.91],[.27,1.05],[.2,1.05],[.2,.74]],reed,'reed',9)
    for(const h of [.34,.63])n.lathe(u,.12+h,v,[[.57,0],[.55,.05]],oak,'wood',9)
    block(u,v,1.12,1.12,1.17,.12)
  }
}

function nursery(m,n,block,s){
  const x=3.62*s
  for(const z of [-1.96,1.96]){
    m.box(x,.52,z,2.39,.8,2.86,0x72503a)
    m.box(x,.933,z,2.27,.036,2.74,0x456e67,'glaze')
    for(const t of sides){
      m.box(x+t*1.16,1,z,.14,.31,2.93,elm)
      m.box(x,1,z+t*1.39,2.34,.31,.15,elm)
      for(const y of [.33,.76])n.box(x+t*1.21,y,z,.085,.096,2.87,oak)
    }
    for(let j=0;j<5;j++){
      const u=x+.47*Math.sin(j*2.2+z),v=z-.79+j*.4,t=j%2?1:-1
      const tint=j%3?0x98aa88:0xd88a54
      n.quad('glaze',tint,[u-.19,.959,v],[u,.96,v+.065],[u+.19,.959,v],[u,.96,v-.07])
      const tail=[u+.13*t,.957,v]
      n.quad('glaze',tint,[u+.28*t,.958,v+.09*t],[u+.28*t,.958,v-.09*t],tail,tail)
    }
    block(x,z,2.52,2.94,1.16,.12)
  }
  // Rack for the long-handled dip net, between the two vats.
  m.box(x,1.47,0,2.92,.13,.13,oak)
  for(const t of sides)m.box(x+t*1.32,.81,0,.13,1.4,.13,elm)
  n.beam([x-1.54,.12,-.25],[x+.66,2.36,.17],.07,.07,reed)
  n.lathe(x+.66,1.91,.17,[[.12,0],[.42,.36],[.45,.47],[.38,.47]],0xaf945e,'reed',9)
  block(x,0,3.01,.85,2.39,.12)
}

function shed(art,lot){
  const {w,d,h,half,use,hip,wing,rise,tint,name}=lot,a=w/2,b=d/2
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const block=(...p)=>contacts.push(p)
  m.box(0,-.08,0,w+.54,.4,d+.54,ash,'stone')
  block(0,0,w+.54,d+.54,.12,-.28)
  for(const s of sides){
    const z=s*b
    m.box(0,h-.29,z,w+.54,.36,.29,oak)
    for(const x of [-a,-half,half,a]){
      m.box(x,h/2,z,.26,h,.26,oak)
      m.box(x,.27,z,.39,.32,.39,ash,'stone')
      n.beam([x,h-.94,z],[x-.72*Math.sign(x),h-.31,z],.13,.14,elm)
      block(x,z,.36,.36,h)
    }
    for(const x of [s*a,s*half]){
      m.box(x,h-.28,0,.23,.32,d+.8,elm)
      // Only the inner bents rise to the ridge. End posts sit under
      // the descending hips of the short nursery roof.
      if(Math.abs(x)===half)for(const t of sides)
        n.beam([x,h-.32,t*b],[x,h+rise-.46,0],.14,.18,elm)
    }
    if(use==='pound'){
      m.box(s*a,1.44,0,.24,2.66,d,0xc6ac88,'lime')
      block(s*a,0,.24,d,2.77)
      rice(m,n,block,s)
    }else if(use==='net')drying(m,n,block,s)
    else nursery(m,n,block,s)
  }
  m.box(0,h+rise-.36,0,2*half+.46,.24,.22,oak)
  const roof={hw:a+1,hd:b+.94,eave:h,hip,wing,rise,tint}
  tiledRoof(m,roof.hw*2,roof.hd*2,rise,'house',h,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*roof.hd,h+rise,h-.48,roof)
  return {body:m.finish(name),detail:n.finish(name+'·细部'),contacts}
}

export function lakeHamletKit(art,lot){
  const {through,w,d,h,half,use,name}=lot
  const kit=through?shed(art,lot):roomKit(art,lot)
  if(!through){
    const foot=meshWriter(art),step=wardDoorsteps(art,lot)
    // Extend the reused shallow town plinth down into the sloping field.
    foot.box(0,-.13,0,w+.52,.22,d+.52,ash,'stone')
    kit.body.add(foot.finish('埋脚'),step.body)
    kit.contacts.push(...step.contacts)
  }
  // Over distance, tile colour carries the ridge and drip tiles too.
  // Share one draw for the roof without adding a material to the kit.
  const far=meshWriter({...art,stone:art.tiles,drip:art.tiles})
  const roof=kit.contacts.find(p=>p[6])[6]
  if(through||use==='range'){
    for(const s of sides){
      for(const t of sides){
        far.box(s*w/2,h/2,t*d/2,.32,h,.32,oak)
        if(half)far.box(s*half,h/2,t*d/2,.29,h,.29,oak)
      }
      if(half)far.box(s*(w/2+half)/2,.71,0,w/2-half,1.42,d-.7,elm)
    }
    if(!through)far.box(0,h/2,-d/2,w,h,.22,elm)
  }else far.box(0,h/2,0,w,h,d,0xc7af90,'lime')
  for(const s of sides)far.box(0,h-.24,s*d/2,w+.24,.42,.33,oak)
  const shell=frameEnd(far)
  tiledRoof(far,2*roof.hw,2*roof.hd,roof.rise,'house',h,0,null,false,0,0,false,0,
    {...roof,hip:roof.hip||.1,gable:null,local:false})
  return {...kit,shell:courtFrame(far.finish(name+'·远景'),h,shell)}
}
