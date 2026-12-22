// The two banks at X = -4744 are at -93.3833 and -65.2181. Keep the
// shore ramps fixed and carry passengers in the local frame of the punt.
export const crossing={x:-4744,z:-79.3,stop:7.16,half:3.64,beam:2.1,deck:-.28,seconds:7.4}
const {x,z,stop,half,beam,deck,seconds}=crossing
const nose=stop+half
export const ferryBasin=(a,b)=>Math.abs(a-x)<5.18&&Math.abs(b-z)<19
export function rampLevel(a,b){
  if(Math.abs(a-x)>1.84)return
  const d=Math.abs(b-z)
  if(d>=nose-.02&&d<=16.88)return deck*Math.max(0,Math.min(1,(15.34-d)/3.84))
}

// Call from either landing. Walking onto the middle boards starts the
// trip. The passenger can turn at will, then walk off either end. The
// lock lasts only until they step ashore, so holding forward works too.
export function ferryService(clear=()=>true){
  let home=-1,position=-stop,phase=0,moving=false,aboard=false,landed=false
  let anchor=0,pull=0
  const boat={
    get offset(){return position},
    get busy(){return moving},
    get stroke(){return pull},
    get speed(){return moving?-home*12*stop*phase*(1-phase)/seconds:0},
    get occupied(){return aboard},
    release(){
      aboard=false
      landed=false
    },
    support(a,b,radius){
      const q=Math.abs(b-z-position),w=Math.abs(a-x)
      if(q<=half+.02&&w<=beam+.01){
        if(w+radius>=beam-.36&&q<half-.21)return deck+.94
        return deck
      }
      // The raised landing boom keeps a walking passenger on the bank
      // until the other end is clear. It lowers at the inner pile.
      const d=Math.abs(b-z)
      if(w<1.84+radius&&Math.abs(d-nose-.32)<.084+radius&&(moving||(b-z)*home<0))return .92
    },
    step(dt,state,velocity,walkZ){
      const p=state.p,side=p.z<z?-1:1,off=p.z-z-position
      const near=Math.abs(p.x-x)<1.57&&Math.abs(p.z-z)<21
      const walking=near&&!state.flight&&!state.air&&!state.swimming&&!state.ragdoll
      const riding=walking&&Math.abs(off)<half+.01&&Math.abs(p.y-deck)<.04
      if(!riding)landed=false
      if(aboard&&(!riding||Math.abs(off-anchor)>.12))aboard=false
      const board=riding&&!landed&&Math.abs(off)<.83&&!(walkZ*home>.12)
      const call=walking&&side!==home&&Math.abs(p.z-z)>nose-.02
      state.ferry=''
      if(!moving&&(board||call)){
        if(clear()){
          moving=true
          phase=0
          aboard=board
          anchor=off
        }else state.ferry='候渡 · 等下行船驶过'
      }
      if(moving){
        phase=Math.min(1,phase+dt/seconds)
        const old=position
        position=home*stop*(1-2*phase*phase*(3-2*phase))
        pull+=Math.abs(position-old)*2.03
        if(aboard){
          p.z=z+position+anchor
          p.y=deck
          if(state.ride)state.ride.speed=0
          velocity.setScalar(0)
          state.ferry=home<0?'渡向南岸':'渡向北岸'
        }else if(near)state.ferry='候渡 · 渡船正在靠岸'
        if(phase>=1){
          home=-home
          moving=false
          landed=aboard
          aboard=false
          if(near)state.ferry=landed?'已靠岸 · 可下船':'渡船已靠岸'
        }
        return aboard||landed
      }
      if(board&&state.ferry){
        if(state.ride)state.ride.speed=0
        velocity.setScalar(0)
        return true
      }
      if(walking&&!state.ferry)state.ferry=landed?'已靠岸 · 可下船':'西郊渡口 · 走到船中即可过河'
      return false
    }
  }
  return boat
}

export const crossingWalk=[
  [-4777,-105,x,-106,.14],[x,-105,x,-90,.11],[x,-96.2,x,-84,-.09],
  [x,-92,x,-74,-.11],[x,-88.46,-4779,-75,.06],
  [x,-66.6,x,-42,.1],[x,-58,-4754,-48,.18,0,.64],
  [x,-38,-4764,-36,.16],[x,-17,-4731,-12,.12],
  [x,1.8,-4780,2,.1],[x,19,-4800,19,.13,0,.83]
]
