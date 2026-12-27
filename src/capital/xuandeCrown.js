import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {ridgeLift} from '../architecture/rooflines.js'
import {place} from '../craft.js'
import {axis} from './scale.js'
import {crownWings,wingPosts,wingDepth,wingFloor,wingSkirt,wingRoof} from './xuandeCrownPlan.js'

const cinnabar=0x9a3727,ox=0x762e22,pine=0x2e5855,jade=0x45746b
const brass=0xd1a05a,stone=0xb6a995,ash=0x887d71,sides=[-1,1]

// A continuous head timber with a stepped, rising underside. Split the
// section at the knees so both end-grain faces and the soffit are solid.
function arm(m,x,y,z,r,d,color){
  const cuts=[-1,-.79,-.39,.39,.79,1],drop=[.084,.139,.214,.214,.139,.084]
  const p=(i,s,top)=>[x+r*cuts[i],top?y:y-drop[i],z+s*d/2]
  for(let i=0;i<5;i++){
    const j=i+1
    for(const s of sides){
      const a=s===1?i:j,b=s===1?j:i
      m.quad('wood',color,p(a,s),p(b,s),p(b,s,true),p(a,s,true),[cuts[a]*r,0,cuts[b]*r,.21])
    }
    m.quad('wood',color,p(i,-1),p(j,-1),p(j,1),p(i,1),[0,0,(cuts[j]-cuts[i])*r,d],.7)
  }
  m.quad('wood',color,p(0,1,true),p(5,1,true),p(5,-1,true),p(0,-1,true),[0,0,2*r,d])
  for(const s of sides){
    const i=s===1?5:0
    m.quad('wood',brass,p(i,s),p(i,-s),p(i,-s,true),p(i,s,true),[0,0,d,.084])
  }
}

// Outward cantilever, transverse arms and two bearing blocks. The long
// member and its seat stay in the distance mesh; the tenons are near-only.
function bracket(m,n,x,y,z,reach,seat=true){
  if(seat)m.box(x,y-.68,z,.411,.26,.411,ox)
  m.beam([x,y-.62,z],[x,y-.31,z+reach],.218,.21,cinnabar,'wood',true)
  m.box(x,y-.17,z+reach-.14,.36,.28,.35,pine)
  arm(m,x,y-.015,z+reach-.14,.72,.242,jade)
  arm(n,x,y-.396,z+.27,.49,.26,pine)
  for(const s of sides){
    n.box(x+s*.34,y-.338,z+.27,.174,.133,.21,brass)
    n.beam([x+s*.34,y-.292,z+.2],[x+s*.44,y-.124,z+reach-.12],.108,.13,ox,'wood',true)
  }
  n.box(x,y-.312,z+reach+.02,.151,.094,.052,brass)
}

function gateEaves(m,n,low,customCrown){
  // imperialFront has thirteen existing stub brackets under the stone
  // deck. Extend the outer ten and keep the three above the tablet clear.
  for(const face of [0,2]){
    m.face(face);n.face(face)
    for(const s of sides)for(let i=2;i<=6;i++){
      const x=s*i*27.3/12
      m.beam([x,9.73,2.51],[x,10.194,3.69],.246,.257,ox,'wood',true)
      arm(m,x,10.35,3.47,.622,.318,pine)
      for(const t of sides)n.box(x+t*.42,10.194,3.47,.145,.117,.27,brass)
      n.box(x,10.19,3.716,.157,.113,.07,brass)
    }
  }
  // The wall frame faces north. Its south elevation has nine uniform
  // bays below, eight above. Place infill sets between the old capitals.
  m.face(0);n.face(0)
  for(const [count,width,depth,offset,height,over,wing] of [
    [9,29,3.1,0,14.163,1.46,.477*1.49],
    [8,29*.885,3.1*.885,.48,18.45,1.915,6.2*.885*.146]
  ]){
    const post=depth+offset,lip=depth+over,half=width/2+over,span=width/count
    const lift=x=>wing*(Math.abs(x)/half)**4.5
    const purlin=x=>[x,height-.254+lift(x),lip-.42]
    m.box(0,height-.606,post+.08,width,.411,.408,pine)
    for(let j=0;j<count;j++){
      const x=(j+.5-count/2)*span
      const y=height-.273+lift(x)
      m.beam(purlin(x-span/2),purlin(x+span/2),.194,.193,ox,'wood',true)
      bracket(m,n,x,y,post+.13,lip-post-.41)
      n.panel('beamPaint',x,height-.618,post+.288,span-.12,.207,0xe6c78b,[0,0,2,1])
      if(customCrown&&count===8)continue
      const steps=low?4:8
      for(let k=0;k<steps;k++){
        const u=x+span*((k+.5)/steps-.5),h=height+lift(u)
        n.beam([u,h-.164,post+.51],[u,h-.295,lip-.065],.104,.131,
          k%2?ox:cinnabar,'wood',true)
      }
    }
  }
}

function wing(m,n,block,low){
  const [a,b]=wingSkirt.collar,y=wingFloor,e=wingRoof.eave
  // Saddle the old 5 m wide tile cap, including its ridge, without
  // removing the wall or placing any foundations in the crossing.
  m.box(0,8.26,0,7.86,2.1,5.19,ash,'stone')
  m.box(0,7.48,0,8.13,.29,5.38,stone,'stone')
  m.box(0,9.19,0,8.24,.26,5.46,stone,'stone')
  m.box(0,(9.32+y)/2,0,2*a,y-9.32,2*b,ox)
  block(0,0,7.86,5.19,9.32,7.21)
  block(0,0,2*a,2*b,y,9.32)
  for(const roof of [wingSkirt,wingRoof]){
    const {hw,hd,eave,rise,collar}=roof
    tiledRoof(m,2*hw,2*hd,rise,'jade',eave,0,collar?.map(r=>2*r),false,0,0,false,0,roof)
    block(0,0,2*hw,2*hd,eave+rise,eave-.41,roof)
  }
  const end=wingPosts.at(-1),ridge=wingRoof.hw-wingRoof.hd*wingRoof.hip
  // Bridge the open room between opposed posts. Each short king post
  // meets the swept ridge from below, inside the 235 mm roof section.
  for(const x of wingPosts){
    const peak=e+wingRoof.rise+ridgeLift(wingRoof,x,ridge,1)-.135
    m.box(x,e-.491,0,.238,.283,2*wingDepth+.24,ox)
    m.box(x,(peak+e-.37)/2,0,.185,peak-e+.37,.197,cinnabar)
    for(const s of sides)m.beam([x,e-.42,s*1.49],[x,e+.93,0],.14,.187,jade)
  }
  for(const s of sides){
    for(const x of wingPosts){
      const z=s*wingDepth
      m.lathe(x,y,z,[[.268,0],[.268,.119],[.203,.235],[0,.235]],stone,'stone',8)
      m.lathe(x,y+.21,z,[[.187,0],[.161,e-y-.75]],cinnabar,'wood',low?8:12)
      block(x,z,.43,.43,e-.4,y)
      // The corner purlin turns up along the hip, above the square set.
      if(Math.abs(x)===end){
        const t=Math.sign(x)
        m.box(x+t*.18,e-.014,z+s*.18,.236,.924,.236,cinnabar)
        m.beam([x,e-.53,z],[t*(wingRoof.hw-.1),e+.631,s*(wingRoof.hd-.1)],.233,.26,ox,'wood',true)
      }
    }
    block(0,s*(wingDepth+.19),end*2,.14,y+1.06,y)
    block(s*(end+.19),0,.14,wingDepth*2+.38,y+1.06,y)
  }
  for(let face=0;face<4;face++){
    m.face(face);n.face(face)
    const posts=face%2?[-wingDepth,0,wingDepth]:wingPosts
    const r=posts.at(-1),z=face%2?end:wingDepth
    const lip=face%2?wingRoof.hw:wingRoof.hd
    m.box(0,e-.768,z,2*r+(face%2?-.29:.31),.442,.29,ox)
    m.box(0,e+.342,z+.24,2*r+(face%2?.24:.72),.202,.24,ox)
    m.box(0,e-.369,lip-.496,r*2+1.25,.19,.249,pine)
    for(const [h,w,c] of [[.19,.131,ox],[.77,.083,pine],[.99,.144,cinnabar]]){
      m.box(0,y+h,z+.19,2*r+(face%2?.23:.52),w,face%2?.135:.15,c)
    }
    for(const [i,x] of posts.entries()){
      bracket(m,n,x,e-.414,z,lip-z-.36,face%2===0||x===0)
      n.box(x,y+.55,z+.19,.128,1.1,.145,ox)
      n.box(x,y+1.114,z+.19,.165,.091,.17,brass)
      if(!i)continue
      const l=posts[i-1],span=x-l,u=x-span/2
      // Common rafters sit on the outer purlin and run back into the
      // pitch. The diagonal corner members take over at the last post.
      const steps=low?3:5
      for(let k=0;k<steps;k++){
        const v=l+span*(k+.5)/steps
        const curl=wingRoof.wing*(Math.abs(v)/(face%2?wingRoof.hd:wingRoof.hw))**4.5
        const writer=k===Math.floor(steps/2)?m:n
        const bearing=[v,e-.224,lip-.496]
        writer.beam([v,e+.397,z+.24],bearing,.126,.157,ox)
        writer.beam(bearing,[v,e-.273+curl,lip-.072],.126,.157,ox,'wood',true)
      }
      n.panel('beamPaint',u,e-.743,z+.149,span-.38,.311,0xfbd58e,[0,0,2,1])
      for(const s of sides){
        m.beam([u,y+.231,z+.19],[u+s*.296,y+.501,z+.19],.087,.08,cinnabar)
        m.beam([u+s*.296,y+.501,z+.19],[u,y+.767,z+.19],.087,.08,cinnabar)
        n.box(u+s*.473,y+.48,z+.19,.079,.523,.097,pine)
        if(!low)n.box(u+s*.684,y+.48,z+.19,.052,.523,.08,ox)
      }
    }
  }
}

// Install once in capitalRecipe beside buildForecourt, independent of
// palace.bin. Build one prototype, reusing its four roof and timber slots.
export function buildXuandeCrown(root,props,materials,obstacle,low=false,customCrown=false){
  const main=meshWriter(materials),trim=meshWriter(materials)
  gateEaves(main,trim,low,customCrown)
  place(root,main.finish('宣德门·飞栱'),0,0,axis.宣德门)
  place(props,trim.finish('宣德门·彩枋与椽头'),0,0,axis.宣德门)
  const m=meshWriter(materials),n=meshWriter(materials),contacts=[]
  wing(m,n,(...args)=>contacts.push(args),low)
  const frame=m.finish('朵楼'),detail=n.finish('朵楼·栏心')
  for(const {name,x,z} of crownWings){
    place(root,frame.clone(),x,0,z).name=name
    place(props,detail.clone(),x,0,z).name=name+'·栏心'
    for(const [u,v,...args] of contacts)obstacle(x+u,z+v,...args)
  }
}
