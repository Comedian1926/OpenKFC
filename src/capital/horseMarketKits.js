import {meshWriter} from '../architecture/mesh.js'

const oak=0x593927,elm=0x93623c,iron=0x433c36,hemp=0xbf9456,reed=0xd1ab65
const ash=0x967f68,stone=0xada18b,wet=0x716d61,water=0x497574,blue=0x345666,rust=0xa04f36
const signs=[-1,1]

function pail(m,n,x,y,z){
  m.lathe(x,y,z,[[0,0],[.18,0],[.236,.41],[.204,.41],[.153,.041],[0,.041]],elm,'wood',12)
  for(const h of [.065,.31])n.lathe(x,y+h,z,[[.188+h*.14,0],[.195+h*.14,.045]],iron,'wood',12)
  for(const s of signs)m.beam([x+s*.214,y+.34,z],[x+s*.126,y+.58,z],.032,.027,iron)
  m.box(x,y+.58,z,.31,.04,.042,oak)
}

// Windlass, elevated receiving lip and a gravity-fed timber channel.
// Everything, including the water, sits on the dry side of the street.
function drawWell(m,n,f,block){
  const x=-2.85
  m.lathe(x,0,0,[[.91,-.18],[.91,.14],[.77,.21],[.77,.83],[.85,.86],
    [.85,.98],[.54,.98],[.54,.09],[0,.09]],stone,'stone',12)
  m.lathe(x,.31,0,[[.54,0],[0,0]],water,'glaze',12)
  for(const y of [.27,.58])n.lathe(x,y,0,[[.776,0],[.776,.026]],wet,'stone',12)
  for(const s of signs){
    const u=x+s*.89
    m.box(u,1.54,0,.17,3.36,.19,oak)
    m.box(u,2.98,0,.24,.16,1.61,elm)
    for(const k of signs)m.beam([u,2.46,0],[u,2.99,k*.64],.09,.11,elm)
    m.beam([x,3.51,0],[x,3.02,s*.97],2.64,.115,0x656666,'tiles',true)
    n.box(x,2.96,s*.95,2.73,.126,.09,oak)
    for(let i=-6;i<=6;i++)n.beam([x+i*.2,3.6,0],[x+i*.2,3.09,s*.98],.055,.063,wet,'tiles')
    f.beam([x,3.51,0],[x,3.02,s*.97],2.64,.12,wet,'wood',true)
    f.box(u,1.55,0,.18,3.1,.18,oak)
  }
  m.box(x,3.6,0,2.83,.17,.21,wet,'tiles')
  m.box(x-.09,2.24,0,2.32,.16,.16,elm)
  m.box(x,2.24,0,1.27,.26,.26,oak)
  for(let i=-6;i<=6;i++)n.box(x+i*.048,2.24,0,.036,.29,.29,hemp)
  m.beam([x-1.18,2.24,0],[x-1.18,1.87,.22],.085,.09,oak,'wood',true)
  m.box(x-1.305,1.87,.22,.32,.068,.074,elm)
  m.box(x,1.95,.14,.032,.32,.032,hemp)
  pail(m,n,x,1.21,.14)
  block(x,0,2,1.98,2.24,-.18)
  block(x-1.24,.1,.54,.36,2.35,1.8)
  block(x,0,2.75,2,3.7,2.92)

  // The receiving box is just outside the right post. The spout ends
  // inside the first bowl. A low weir leaves the two water surfaces joined.
  m.box(-1.59,.53,0,.54,1.22,.62,ash,'stone')
  for(const s of signs)m.box(-1.59,1.2,s*.26,.54,.18,.1,elm)
  m.box(-1.81,1.2,0,.1,.18,.45,elm)
  for(const [z,h,w] of [[0,0,.36],[-.155,.076,.05],[.155,.076,.05]])
    m.beam([-1.34,1.12+h,z],[.07,.92+h,z],w,.078,elm,'wood',true)
  block(-1.59,0,.54,.62,1.29,-.08)
  block(-.64,0,1.42,.36,1.2,.88)
  const centre=1.39,len=4.58
  for(const u of [-.56,1.39,3.34])m.box(u,.13,0,.39,.52,1.18,wet,'stone')
  m.box(centre,.48,0,len,.21,1.04,ash,'stone')
  for(const s of signs){
    m.box(centre,.697,s*.47,len,.32,.108,stone,'stone')
    m.box(centre+s*2.23,.697,0,.12,.32,.84,stone,'stone')
    n.box(centre+s*1.11,.65,.533,.12,.15,.034,iron)
  }
  for(const s of signs)m.box(centre,.697,s*.26,.13,.32,.32,stone,'stone')
  m.box(centre,.63,0,.13,.16,.2,wet,'stone')
  m.box(centre,.734,0,len-.24,.035,.83,water,'glaze')
  block(centre,0,len,1.15,.857,-.13)
  m.box(4,-.03,0,.59,.22,.66,ash,'stone')
  pail(m,n,4,.08,0)
  block(4,0,.59,.66,.68,-.14)
  f.box(x,.46,0,1.72,.92,1.72,ash)
  f.box(1,.44,0,5.4,.88,1.05,stone)
}

// A mounting stair at one end and a looped lead hanging clear of the
// steps. The lower rail leaves a hoof gap above the hardstanding.
function tether(m,n,block){
  for(const x of [-2.08,-.4,1.28]){
    m.box(x,.67,0,.17,1.64,.18,oak)
    m.box(x,.12,0,.31,.48,.34,ash,'stone')
    n.box(x,1.42,0,.19,.068,.2,iron)
  }
  for(const y of [.68,1.18])m.box(-.4,y,0,3.75,.126,.135,elm)
  block(-.4,0,3.75,.34,1.49,-.12)
  for(let j=0;j<2;j++){
    const h=.29*(j+1),x=2.06-j*.44
    m.box(x,(h-.12)/2,0,.44,h+.12,1.04,stone,'stone')
    block(x,0,.44,1.04,h,-.12)
  }
  for(const x of [-1.21,.46]){
    const loop=i=>[x+.145*Math.sin(i*Math.PI/6),.927+.356*Math.cos(i*Math.PI/6),.105]
    for(let i=0;i<12;i++)n.beam(loop(i),loop(i+1),.033,.034,hemp)
    for(const s of signs)n.box(x+s*.039,1.18,0,.048,.168,.205,hemp)
  }
}

function stall(m,n,f,block,hay){
  const dye=hay?rust:blue
  for(const s of signs){
    const x=2.07*s
    for(const k of signs){
      const z=.92*k,h=2.96-k*.21
      m.box(x,(h-.16)/2,z,.11,h+.16,.11,oak)
      block(x,z,.14,.14,h,-.16)
      m.box(x,.088,z,.23,.37,.22,stone,'stone')
    }
    m.beam([x,3.2,-1.18],[x,2.65,1.18],.09,.12,elm,'wood',true)
    m.box(0,2.94-.21*s,s*.92,4.4,.12,.128,elm)
  }
  // Sag each cloth breadth between the two poles. The narrow selvedges
  // and a hanging hem follow the same edge curve as the awning.
  const edge=(i,z)=>[i*.39,3.04-.23*z-.18*(1-(i/6)**2),z]
  for(let i=-6;i<6;i++){
    const color=i===-6||i===5?reed:dye,a=edge(i,1.19),b=edge(i+1,1.19)
    m.quad('loom',color,a,b,edge(i+1,-1.19),edge(i,-1.19),[i*.39,0,(i+1)*.39,2.38])
    const hem=([x,y,z])=>[x,y-.27,z+.038]
    m.quad('loom',color,hem(a),hem(b),b,a,[i*.39,0,(i+1)*.39,.27])
    n.beam(hem(a),hem(b),.033,.042,reed)
  }
  block(0,0,4.68,2.44,3.35,2.31)
  for(const x of [-1.5,0,1.5])m.box(x,.29,0,.19,.8,1.34,oak)
  m.box(0,.69,0,3.7,.12,1.49,elm)
  block(0,0,3.7,1.49,hay?1.83:1.47)
  if(hay){
    for(const x of [-1.24,-.14,.96])for(let j=0;j<(x<0?3:1);j++){
      const y=.924+j*.354
      m.box(x,y,-.23,1.05,.348,.96,reed,'loom')
      for(const s of signs)n.box(x+s*.29,y,-.23,.058,.357,.98,oak)
    }
    for(const x of [-1.43,-.72,0,.72,1.43]){
      m.lathe(x,.75,.48,[[.18,0],[.26,.31],[.25,.35],[.21,.35],[.18,.06]],elm,'wood',9)
      n.lathe(x,1.038,.48,[[.219,0],[.15,.059],[0,.084]],x<0?hemp:0x9e7337,'reed',9)
    }
  }else{
    for(const x of [-1.3,-.44,.44,1.3])for(const z of [-.39,.39]){
      m.lathe(x,.75,z,[[.25,0],[.373,.67],[.34,.68],[.22,.04],[0,.04]],hemp,'reed',10)
      for(const y of [.13,.52,.64])n.lathe(x,.75+y,z,[[.256+y*.18,0],[.262+y*.18,.036]],oak,'wood',10)
      for(const s of signs)n.beam([x+s*.244,.78,z],[x+s*.367,1.42,z],.043,.034,elm)
    }
  }
  f.beam([0,3.23,-1.19],[0,2.68,1.19],4.68,.12,dye,'wood',true)
  for(const s of signs)f.box(s*2.07,1.47,0,.13,2.94,.13,oak)
  f.box(0,.82,0,3.7,1.29,1.49,elm)
}

export function horseMarketKit(art,{name,use}){
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  if(use==='well')drawWell(m,n,f,block)
  else if(use==='rail')tether(m,n,block)
  else stall(m,n,f,block,use==='hay')
  return {body:m.finish(name),detail:n.finish(name+'·细部'),contacts,
    shell:use==='rail'?null:f.finish(name+'·远景')}
}
