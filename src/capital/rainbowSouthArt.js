// Local coordinates match the frame kits. Keep sling loads in the side
// bays and leave the full centre bay free for the through traffic.
const dark=0x4f3126,elm=0x906041,cane=0xcca267,slate=0x375052
const sides=[-1,1]

function wine(m,n,block,l){
  // A low trestle under the left-hand window. Warm bowls, narrow-necked
  // pouring vessels with arched handles, and upturned cups on a tray.
  const x=2.33-l.w/2,z=-l.d/2+1.23,y=l.deck[0]
  for(const s of sides)for(const t of sides)m.box(x+s*.94,y+.4,z+t*.37,.13,.8,.12,dark)
  m.box(x,y+.8,z,2.31,.14,1.04,elm)
  for(const s of sides){
    const u=x+s*.71
    m.lathe(u,y+.87,z,[[.22,0],[.35,.26],[.31,.32],[.24,.22],[0,.22]],slate,'glaze',12)
    m.lathe(u,y+1.09,z,[[.16,0],[.23,.29],[.11,.44],[.09,.52],[.12,.56],[0,.56]],0xcdbf9e,'glaze',12)
    n.beam([u,y+1.34,z],[u-.34,y+1.58,z],.085,.085,cane)
    for(let i=0;i<7;i++){
      const at=j=>[u+.15+.17*Math.sin(j*Math.PI/7),y+1.38+.17*Math.cos(j*Math.PI/7),z]
      n.beam(at(i),at(i+1),.034,.035,cane)
    }
  }
  for(const s of sides)for(const t of sides)n.lathe(x+s*.16,y+.87,z+t*.17,
    [[.101,0],[.066,.13],[0,.13]],slate,'glaze',10)
  block(x,z,2.31,1.04,y+1.65,y)
}

function drying(m,n,far,l){
  const upper=l.deck[1],y=upper?l.h-.68:l.h-.82,z=l.d/2+.54
  const half=l.front.length>>1
  // Tie the pole back to both post heads of each open bay. Indigo and
  // undyed pieces fold over the same rail, with unequal front and back drops.
  for(const t of sides){
    const x=t*half*l.pitch
    for(const s of sides)m.box(x+s*l.pitch/2,y+.16,z-.26,.096,.46,.66,dark)
    for(const out of [m,far])out.box(x,y,z,l.pitch+.14,.093,.095,cane)
    for(let j=-1;j<=1;j++){
      const u=x+j*l.pitch*.29,len=1.13+.18*(j+t),w=l.pitch*.24
      const dye=[slate,0xe4d5ad,0x99543b][1+t*j]
      for(const s of sides){
        const drop=s<0?len*.52:len
        m.box(u,y-drop/2,z+s*.065,w,drop,.035,dye,'loom')
        n.box(u,y-drop+.075,z+s*.087,w,.053,.013,cane)
      }
      m.box(u,y+.027,z,w,.08,.16,dye,'loom')
      far.box(u,y-len/2,z,w,len,.05,dye)
    }
  }
}

function longHall(m,n,far,l){
  const {w,d,h,pitch}=l
  // Set the boards into the stone base. Small joints terminate at the
  // inner sill, clear of the outside steps at both ends.
  const count=Math.ceil(d/.31),span=(d-.42)/count
  for(let i=0;i<count;i++)m.box(0,.137,(i-(count-1)/2)*span,w-.36,.058,span-.009,i%3?elm:0x825739)
  for(const s of sides){
    const z=s*(d/2-.16)
    for(let j=0;j<=l.front.length;j++){
      const x=j*pitch-w/2
      for(const t of sides){
        if((!j&&t<0)||(j===l.front.length&&t>0))continue
        for(const out of [m,far])out.beam([x,h-1.37,z],[x+t*.87,h-.46,z],.14,.16,dark)
        n.box(x+.18*t,h-1.17,z,.084,.098,.19,cane)
      }
    }
  }
}

function rig(m,n,far,l){
  const z=l.d/2-.48,y=l.deck[1]??l.h
  // Slung repair stock runs along the beam over the open bays.
  for(const t of sides){
    const x=t*(l.w/2-1.37)
    for(const out of [m,far])out.box(x,y-.53,z,1.96,.19,1.15,dark)
    for(const s of sides){
      m.box(x+s*.74,y-.96,z+.42,.047,.79,.05,cane)
      n.box(x+s*.74,y-1.37,z+.42,.11,.11,.24,cane)
    }
    for(const off of [-.11,0,.11])m.box(x,y-1.34,z+.42+off,2.36,.109,.103,elm)
  }
}

export function riverTrade(m,n,far,block,l){
  if(['wine','look'].includes(l.use))wine(m,n,block,l)
  if(['dryer','loom'].includes(l.use))drying(m,n,far,l)
  if(['dryer','shed','rack','porter','bind'].includes(l.use))longHall(m,n,far,l)
  if(['oars','pole','saw','pack','hoist'].includes(l.use))rig(m,n,far,l)
}
