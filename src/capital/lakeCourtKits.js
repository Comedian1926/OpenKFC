import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {apron,screen,rafterEnds,corbel} from '../architecture/joinery.js'
import {table,teaService,porcelain,hanging} from '../architecture/shops.js'
import {silkLamp} from '../architecture/silkLamp.js'

const ox=0x773325,red=0x993c29,pine=0x375951,oak=0x4e3024,elm=0x976241
const gilt=0xcb9b58,stone=0xa39a89,lime=0xd6c5a7,ink=0x37322d
const signs=[-1,1],base=.16,upper=3.56

// Longitudinal rails have a closed timber toe, an open middle and a
// separately culled row of turned supports. The centre bay stays open.
function rail(m,n,x,y,z,w,along=false){
  for(const [h,t,col] of [[.19,.18,ox],[.87,.095,pine],[.96,.09,red]])
    m.box(x,y+h,z,along?.14:w,t,along?w:.14,col)
  const count=Math.ceil(w/.54)
  for(let i=0;i<=count;i++){
    const u=w*(i/count-.5)
    n.box(x+(along?0:u),y+.55,z+(along?u:0),.082,.72,.082,elm)
    n.box(x+(along?0:u),y+.79,z+(along?u:0),.112,.069,.112,gilt)
  }
}

function balcony(m,n,block,l){
  const a=l.w/2,b=l.d/2,s=l.use==='loft'?1:-1
  // Continuous landings beyond both ends of the opening. The stand's
  // stair rises to the left so the arrival overlooks the finish line.
  const cut=2.56,depth=2.04
  function floor(x,z,w,d){
    m.box(x,upper-.12,z,w,.24,d,elm)
    block(x,z,w,d,upper,upper-.24)
  }
  floor(0,depth/2,l.w,l.d-depth)
  for(const t of signs)floor(t*(a+cut)/2,-b+depth/2,a-cut,depth)
  const face=depth-b,hand=face-.16
  for(let j=0;j<17;j++){
    const x=s*(-cut+(j+.5)*2*cut/17),h=base+(j+1)*.2
    m.box(x,(base+h-.004)/2,-b+depth/2,2*cut/17,h-base-.004,depth,elm)
    n.box(x,h-.034,-b+depth/2,.317,.068,depth+.012,oak)
    block(x,-b+depth/2,2*cut/17,depth,h,base)
    if(j%2===0)n.box(x,h+.45,hand,.087,.91,.092,ox)
  }
  m.beam([-cut*s,base+1,hand],[cut*s,upper+1,hand],.13,.12,red,'wood',true)
  m.box(0,1.83,face,2*cut,upper-base,.14,lime,'lime')
  block(0,face,2*cut,.15,upper+1,base)
  rail(m,n,0,upper,face,2*cut)
  for(const t of signs){
    rail(m,n,0,upper,t*b,l.w)
    rail(m,n,t*a,upper,0,l.d,true)
    block(0,t*b,l.w,.15,upper+1,upper)
    block(t*a,0,.15,l.d,upper+1,upper)
    m.box(0,upper-.19,t*b,l.w+.36,.34,.3,pine)
    m.box(t*a,upper-.19,0,.3,.34,l.d,ox)
  }
  if(l.use==='loft'){
    // A second, open skirt meets the outside of the gallery. No sloping
    // contact over the stair or over the upper viewing deck.
    const skirt={eave:3.15,rise:.44,hw:a+1,hd:b+1,wing:.23,collar:[a,b],tint:0x707975}
    tiledRoof(m,l.w+2,l.d+2,skirt.rise,'porch',skirt.eave,0,[l.w,l.d],false,0,0,false,0,skirt)
    block(0,0,l.w+2,l.d+2,3.59,2.92,skirt)
  }
}

function fit(m,n,block,l){
  const a=l.w/2,b=l.d/2
  function bench(x,y,z,w){
    for(const s of signs)m.box(x+s*(w/2-.16),y+.2,z,.126,.4,.39,oak)
    m.box(x,y+.425,z,w,.11,.46,elm)
    block(x,z,w,.46,y+.48,y)
  }
  function tea(x,y,z,w){
    const top=table(m,x,y,z,w,.81,true)
    teaService(n,x,top,z)
    block(x,z,w,.81,top+.29,y)
  }
  function chess(x,z){
    const top=table(m,x,base,z,1.08,1)
    m.box(x,top+.04,z,.84,.08,.84,0xd7a563)
    for(let j=-9;j<=9;j++){
      n.box(x+j*.043,top+.082,z,.004,.004,.78,ink)
      n.box(x,top+.083,z+j*.043,.78,.004,.004,ink)
    }
    for(const [j,k] of [[-6,-6],[5,-6],[-6,4],[4,5],[3,5],[5,4],[-5,6],[-6,6],[6,3],[4,4]])
      n.lathe(x+j*.043,top+.085,z+k*.043,[[.018,0],[.02,.009],[.014,.015],[0,.017]],(j+k)%2?lime:ink,'stone',8)
    block(x,z,1.08,1,top+.1,base)
  }
  if(l.levels===2){
    const s=l.use==='loft'?1:-1
    tea(s*(a-1.65),base,.96,2.24)
    bench(s*(a-1.65),base,1.92,2.1)
    if(l.use==='loft'){
      tea(1.66-a,upper,.34,2.1)
      bench(1.66-a,upper,1.28,1.96)
      // The tea room turns around a short silk screen. Leave both
      // the stair landing and the view from the central bay unobstructed.
      const x=1.7-a,z=-1.04
      for(const t of signs){
        m.box(x+1.25*t,upper+1.09,z,.135,2.18,.25,oak)
        m.box(x,upper+1.12+t*.93,z,2.51,.15,.19,elm)
      }
      m.box(x,upper+1.12,z,2.44,1.83,.07,0xd8bb8e,'paper')
      screen(n,x,upper+1.12,z+.042,2.37,1.74,7,2)
      block(x,z,2.64,.25,upper+2.18,upper)
    }else{
      // Stepped spectator benches and a writing ledge for the scorer.
      const x=a-1.49
      for(const t of signs)bench(x,upper,t*.77,2.19)
      const top=table(m,x,upper,b-.59,2.31,.64)
      n.box(x,top+.009,b-.59,1.32,.018,.46,lime,'paper')
      for(let j=0;j<6;j++)n.box(x-.51+j*.2,top+.021,b-.59,.021,.008,.37,ink)
      porcelain(n,x+.85,top,b-.59,.096,.25,pine)
      block(x,b-.59,2.31,.64,top+.25,upper)
    }
    bench(s*(a-1.39),upper,b-.55,2.32)
    for(const t of signs){
      const x=t*(a-.69)
      hanging(n,x,l.h-.72,b+.22,1.05,1.38,t>0?2:0)
      silkLamp(n,t*l.w/l.bays*.43,3.06,b+.38,.84)
    }
  }else if(l.use==='horse'){
    // A clear mounted lane through the middle. Stone trough, tether
    // bar with leather loops and a raised saddle rack occupy the side bays.
    for(const s of signs){
      const x=s*3.36
      for(const t of signs){
        m.box(x+t*1.04,.92,1.93,.185,1.55,.19,oak)
        n.box(x+t*1.04,1.61,1.93,.202,.095,.212,gilt)
        n.lathe(x+t*.78,1.22,1.93,[[.11,0],[.11,.12]],gilt,'wood',9)
      }
      m.box(x,1.28,1.93,2.5,.162,.159,elm)
      block(x,1.93,2.5,.24,1.7,base)
      if(s===1){
        m.box(x,.41,-.89,2.56,.5,1.05,stone,'stone')
        for(const t of signs){
          m.box(x,.764,-.89+t*.46,2.56,.218,.13,stone,'stone')
          m.box(x+t*1.21,.764,-.89,.14,.218,.79,stone,'stone')
        }
        m.box(x,.68,-.89,2.26,.06,.78,0x536e67,'glaze')
        block(x,-.89,2.56,1.05,.88,base)
      }else{
        for(const t of signs){
          m.beam([x+t*.75,base,-1.68],[x+t*.75,1.34,-1.17],.11,.13,oak)
          m.beam([x+t*.75,base,-.66],[x+t*.75,1.34,-1.17],.11,.13,oak)
          for(const k of signs)n.beam([x+t*.49,1.41,-1.17],[x+t*.49,.87,-1.17+k*.41],.76,.084,t<0?pine:ox,'loom',true)
        }
        m.box(x,1.34,-1.17,2.24,.16,.19,elm)
        block(x,-1.17,2.24,1.13,1.44,base)
      }
    }
  }else if(l.use==='rest'){
    for(const t of signs){
      const x=t*(a-1.58)
      m.box(x,.425,-.3,2.27,.53,2*b-1.14,elm)
      m.box(x,.738,-.3,2.18,.096,2*b-1.23,0xb99a64,'loom')
      n.box(x,.875,-b+1.23,1.66,.19,.49,0xaab7a4,'loom')
      block(x,-.3,2.27,2*b-1.14,.97,base)
      hanging(n,x,l.h-.63,b-.38,2.18,.92,1)
    }
    tea(0,base,-b+.69,1.82)
  }else if(l.use==='study'){
    const x=1.05-a,z=-1.38
    const top=table(m,x,base,z,1.46,.9)
    n.box(x,top+.01,z,.82,.02,.64,lime,'paper')
    for(let j=0;j<3;j++)n.box(x+.46,top+.03+.06*j,z,.35,.06,.46,j%2?pine:ox,'paper')
    porcelain(n,x-.56,top,z-.14,.098,.245,0x7ba29a)
    block(x,z,1.46,.9,top+.27,base)
    bench(a-.89,base,-1.47,1.18)
    m.panel('scroll',0,1.72,-b+.15,Math.min(2.63,l.w-.75),1.49,0xffedce,[.01,.67,.99,.99])
    for(const y of [.96,2.48])n.box(0,y,-b+.15,2.83,.07,.085,oak)
  }else if(l.use==='brew'){
    m.lathe(-1.72,base,-.29,[[.51,0],[.45,.76],[.51,.84],[.28,.86],[0,.82]],stone,'stone',12)
    porcelain(n,-1.72,base+.84,-.29,.312,.47,0x635140)
    block(-1.72,-.29,1.02,1.02,1.55,base)
    tea(1.68,base,0,1.7)
  }else if(l.use==='game'){
    chess(1.68,-.18)
    for(const t of signs)bench(1.68,base,-.18+t*.95,.86)
    bench(-a+.99,base,0,1.44)
  }else if(l.use==='tea'){
    for(const s of signs){
      tea(s*a*.655,base,-.15,Math.min(2.6,a*.53))
      for(const t of signs)bench(s*a*.655,base,-.15+t*.96,Math.min(2.44,a*.5))
    }
  }else{
    for(const s of signs)bench(s*(a-.69),base,0,Math.min(1.1,a*.45))
  }
}

export function lakeCourtKit(art,l){
  const {w,d,h,bays,over,rise,hip,wing,name,use}=l,a=w/2,b=d/2,pitch=w/bays
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art),contacts=[]
  const block=(...args)=>contacts.push(args)
  const high=l.levels===2,enclosed=use==='rest'||use==='study'
  const tint=high?0x617573:enclosed?0x78746c:0x777f80
  const roof={hw:a+over,hd:b+over,eave:h,rise,hip,wing,tint,cap:.233,sweep:high?.18:.072}
  const timber=high||use==='pass'?red:0x805031
  m.box(0,-.062,0,w+.68,.344,d+.68,0x80766b,'stone')
  m.box(0,.104,0,w+.76,.112,d+.76,stone,'stone')
  block(0,0,w+.76,d+.76,base,-.21)
  for(const s of signs){
    const v=s*b
    m.box(0,h-.35,v,w+.53,.39,.33,pine)
    m.box(0,h-.58,v,w+.31,.105,.241,ox)
    block(0,v,w,.31,h,h-.64)
    m.box(s*a,h-.34,0,.36,.39,d+.46,oak)
    n.face(s>0?0:2)
    n.panel('beamPaint',0,h-.36,b+.171,w,.28,0xe7c795,[0,0,bays,1])
    rafterEnds(n,w,b,h,over,wing,high)
    for(let i=0;i<=bays;i++){
      const x=i*pitch-a
      m.lathe(x,base,v,[[.228,0],[.24,.08],[.212,.165],[.18,.209],[0,.209]],stone,'stone',8)
      m.lathe(x,base+.18,v,[[.146,0],[.164,.26],[.13,h-base-.57]],timber,'wood',10)
      block(x,v,.37,.37,h,base)
      m.box(x,h-.58,v,.43,.265,.41,ox)
      m.box(x,h-.34,v,.62,.18,.62,elm)
      corbel(n,x,h-.205,b-.13,high,i===0)
      if(s===1)m.box(x,h-.312,0,.186,.257,d+.7,oak)
      if(i===0||i===bays||high){
        f.box(x,h/2,v,.31,h,.31,timber)
      }
    }
    // The other two corner fans are carried by the short elevations.
    n.face(s>0?1:3)
    corbel(n,-b,h-.205,a-.13,high,true)
    n.face(0)
    if(enclosed){
      // Daybeds are behind the two latticed end bays. Small studios have
      // a single opening, with a painted scroll on the rear wall.
      m.box(s*a,h/2,0,.17,h-.31,d,lime,'lime')
      f.box(s*a,h/2,0,.17,h,d,lime)
      block(s*a,0,.18,d,h,base)
      if(use==='rest'){
        const x=s*pitch
        m.box(x,.615,b,pitch-.22,.91,.16,elm)
        m.box(x,h/2+.22,b,pitch-.23,h-1.68,.1,0xd8c393,'paper')
        m.box(x,1.08,b,pitch-.12,.14,.218,oak)
        screen(n,x,h/2+.22,b+.064,pitch-.25,h-1.7,7,2)
        apron(n,x,.62,b+.086,pitch-.33,true)
        block(x,b,pitch-.17,.2,h,base)
        f.box(x,h/2,b,pitch,h,.18,lime)
      }
    }else if(use!=='horse'){
      rail(m,n,s*a,base,0,d,true)
      block(s*a,0,.15,d,base+1,base)
    }
    if(!high&&use!=='horse'){
      const x=s*(bays===1?a-.43:pitch*.5)
      silkLamp(n,x,h-.565,b+.32,.81)
    }
    f.box(0,h-.35,v,w+.28,.54,.33,pine)
  }
  if(enclosed){
    m.box(0,h/2,-b,w,h-.31,.2,lime,'lime')
    f.box(0,h/2,-b,w,h,.2,lime)
    block(0,-b,w,.2,h,base)
  }else if(!l.through){
    rail(m,n,0,base,-b,w)
    block(0,-b,w,.15,base+1,base)
  }
  if(high){
    balcony(m,n,block,l)
    f.box(0,upper-.16,0,w+.46,.33,d+.46,ox)
    for(const s of signs)f.box(0,upper+.82,s*b,w,.19,.21,red)
  }
  fit(m,n,block,l)
  tiledRoof(m,w+2*over,d+2*over,rise,'slate',h,0,null,false,0,0,false,0,roof)
  block(0,0,w+2*over,d+2*over,h+rise,h-.44,roof)
  tiledRoof(f,w+2*over,d+2*over,rise,'house',h,0,null,false,0,0,false,0,roof)
  const body=m.finish(name),detail=n.finish(name+'·细部')
  for(const mesh of body.children.slice())if(mesh.userData.nearDetail)detail.add(mesh)
  return {body,detail,shell:f.finish(name+'·远景'),contacts}
}
