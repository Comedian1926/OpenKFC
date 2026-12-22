import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {mergeRigid} from './mergeRigid.js'
import {storeTimber} from './watchStoresTimber.js'
import {supplyRooms} from './supplyWardRooms.js'
import {waterGateGoods} from './waterGateWardGoods.js'
import {supplyWardKit} from './supplyWardKits.js'

const oak=0x553727,elm=0x9d653c,red=0x973c29,ink=0x3c3932,hemp=0xd2ae69,
  yellow=0xb3843c,blue=0x36535a,iron=0x686b65,both=[-1,1]

// All stores are confined to the outer bays. The porter can cross the
// centre without stepping into the rack, even with a shoulder pole.
function store(m,n,block,x,y,kind){
  const stop=(w,d,h)=>block(x,0,w,d,y+h,y)
  if(kind==='vats'){
    for(const t of both){
      const v=t*.67
      m.lathe(x,y,v,[[.39,0],[.56,.46],[.51,.97],[.56,1],[.55,1.05],[.47,1.05],[.46,.9]],blue,'stone',12)
      m.lathe(x,y+.92,v,[[.47,0],[0,0]],0x63817b,'stone',12)
      n.beam([x-.47,y+1.07,v-.23],[x+.49,y+1.07,v+.23],.06,.06,elm)
      n.lathe(x-.23,y+1.02,v-.12,[[.092,0],[.15,.14],[.12,.14],[0,.03]],hemp)
    }
    stop(1.12,2.46,1.16)
  }else if(kind==='hay'){
    for(const t of both)m.box(x+t*.56,y+.15,0,.18,.3,2.94,oak)
    for(let k=0;k<3;k++)for(const t of both){
      const v=t*.72,h=y+.54+k*.5
      m.box(x,h,v,1.58,.49,1.39,k%2?yellow:hemp,'loom')
      for(const a of both)n.box(x+a*.45,h,v,.067,.51,1.42,oak)
    }
    stop(1.58,2.94,1.8)
  }else if(kind==='saddle'){
    for(const t of both){
      const v=t*.67
      for(const s of both){
        m.beam([x+s*.58,y,v],[x+s*.19,y+.97,v],.14,.14,oak)
        m.box(x+s*.53,y+.08,v,.21,.16,.92,elm)
        m.beam([x,y+1.04,v],[x+s*.55,y+.79,v],.55,.13,red,'loom')
        n.beam([x+s*.41,y+.91,v],[x+s*.52,y+.42,v],.072,.052,ink)
        n.box(x+s*.52,y+.41,v,.18,.065,.29,yellow)
        m.box(x,y+1.22,v+s*.38,.57,.43,.12,oak)
        n.box(x,y+1.45,v+s*.38,.59,.06,.14,yellow)
      }
      m.box(x,y+1.08,v,.6,.21,.87,elm)
    }
    stop(1.37,2.28,1.48)
  }else if(kind==='arrows'){
    m.box(x,y+.12,0,1.12,.24,2.29,elm)
    for(let j=-1;j<=1;j++){
      const v=j*.71
      m.lathe(x,y+.24,v,[[.21,0],[.28,.66],[.24,.66],[.22,.55],[0,.55]],red)
      for(let i=-2;i<=2;i++){
        const a=x+i*.08,h=y+1.38+.06*(i%2)
        m.beam([x+i*.047,y+.77,v],[a,h,v],.035,.035,hemp)
        n.box(a,h-.095,v,.034,.17,.09,i%2?ink:0xe3cfaa,'loom')
      }
    }
    stop(1.12,2.29,1.44)
  }else if(['poles','bows','shields'].includes(kind)){
    const poles=kind==='poles',h=poles?2.12:1.49
    for(const t of both){
      m.box(x,y+.09,t*1.13,1.24,.18,.21,oak)
      m.box(x,y+h/2,t*1.13,.13,h,.14,elm)
    }
    for(const a of [.25,h-.1])m.box(x,y+a,0,.24,.15,2.38,oak)
    if(poles){
      for(let j=-3;j<=3;j++){
        const v=j*.31,u=x+.14,a=y+2.54+(j%2)*.08
        m.box(u,(a+y)/2,v,.06,a-y,.06,elm)
        m.lathe(u,a,v,[[.044,0],[.091,.13],[0,.49]],iron,'stone',5)
        n.box(u,a-.1,v,.087,.21,.083,red,'loom')
      }
    }else if(kind==='bows'){
      for(let j=-2;j<=2;j++){
        const v=j*.43
        const at=i=>[x+.13+.34*Math.sin(i*Math.PI/8),y+.27+i*.21,v]
        for(let i=0;i<8;i++)m.beam(at(i),at(i+1),.055,.07,i===3||i===4?red:elm)
        n.beam(at(0),at(8),.018,.018,hemp)
      }
    }else{
      for(const t of both){
        const v=t*.51
        for(let j=-2;j<=2;j++)m.box(x+.27-j*j*.025,y+.98,v+j*.18,.106,1.52-.057*j*j,.186,j%2?red:blue)
        for(const s of both)n.box(x+.34,y+.98+s*.52,v,.06,.06,.78,yellow)
        m.box(x+.37,y+.98,v,.14,.24,.24,iron)
      }
    }
    stop(1.24,2.47,poles?3.11:kind==='bows'?1.98:1.75)
  }else return false
  return true
}

// Replace only the specialised side bays. Reuse the city's tiled frame,
// return stair, winch, bunks and suspended handover equipment.
export function watchStoresKit(art,l){
  const m=meshWriter(art),n=meshWriter(art),extra=[]
  const block=(...args)=>extra.push(args)
  const rooms=l.rooms.map((row,i)=>row.map((kind,j)=>
    store(m,n,block,(j?1:-1)*(l.w/2-1.32),l.deck[i],kind)?'-':kind))
  if(l.joinery){
    const far=meshWriter(art)
    storeTimber(m,n,far,block,l)
    waterGateGoods(m,n,block,{...l,rooms:supplyRooms(m,n,block,{...l,rooms})})
    const shell=far.finish(l.name+'·远檐')
    const part=shell.children.find(o=>o.material===art.stone)
    part.geometry=mergeRigid(shell.children)
    shell.clear().add(part)
    return {body:m.finish(l.name),detail:n.finish(l.name+'·细作'),shell,contacts:extra}
  }
  const kit=supplyWardKit(art,{...l,rooms})
  const b=l.d/2
  if(l.use==='lift'||l.use==='drums'){
    const y=l.deck[1]
    for(const s of both){
      m.beam([0,y+.23,s*b],[0,y+.02,s*(b+.67)],l.w+.48,.14,0x566163,'tiles',true)
      m.box(0,y-.04,s*(b+.6),l.w+.48,.11,.16,oak)
      for(const x of l.posts)m.beam([x,y-.48,s*b],[x,y-.09,s*(b+.56)],.12,.12,red)
      block(0,s*(b+.32),l.w+.48,.7,y+.3,y-.14)
    }
  }
  // Paired pennants on the through halls, clear of the door reveals.
  if(l.through){
    for(const s of both){
      const x=s*(l.w/2-.66),h=(l.deck[1]??l.h)-.38
      m.box(x,h,b+.32,.075,.083,.62,oak)
      m.box(x,h-.57,b+.51,.48,1.12,.045,l.use==='sign'?red:blue,'loom')
      for(let j=0;j<(l.use==='relay'?2:1);j++)n.box(x,h-.92+j*.16,b+.51,.49,.06,.062,hemp,'loom')
      block(x,b+.51,.49,.062,h,h-1.13)
    }
  }
  if(l.use==='light'||l.use==='rest'||l.use==='check'){
    const x=l.posts[1],h=(l.deck[1]??l.h)-.31
    n.box(x,h,b+.25,.09,.09,.5,oak)
    silkLamp(n,x,h,b+.42,.59)
  }
  function append(group,parts){
    for(const part of parts.children.slice()){
      const same=group.children.find(o=>o.material===part.material&&!o.geometry.attributes.drop)
      const merged=same&&!part.geometry.attributes.drop&&mergeRigid([same,part])
      if(merged)same.geometry=merged
      else group.add(part)
    }
  }
  const detail=n.finish(l.name+'·绳扣')
  append(kit.body,m.finish(l.name+'·器架'))
  append(kit.detail,detail)
  kit.detail.userData.lamps=detail.userData.lamps
  kit.contacts.push(...extra)
  return kit
}
