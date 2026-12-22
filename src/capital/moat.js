import * as T from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {place} from '../craft.js'
import {datum} from './relief.js'
import {moatRuns,gateBridges} from './moatPlan.js'
import {poolMaterial} from './hollows.js'

const stone=0x9f9381,slate=0x655e53,oak=0x664231,red=0x8a3824,weathered=0x664333
const sides=[-1,1]

// Keep the narrow scarp water separate from the large planar reflection
// at Zhou Bridge. Sample the same survey as the cut at both banks.
export function moatWater(scene,root,palette){
  const material=poolMaterial()
  material.userData.moat=true
  material.customProgramCacheKey=()=>'moat'
  const water=new T.Group()
  water.name='外城濠'
  let banks=meshWriter(palette)
  let pos=[],depth=[],ids=[]
  function flush(){
    if(!ids.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('depthOfBed',new T.Float32BufferAttribute(depth,1))
    g.setIndex(ids)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,material)
    mesh.name='外城濠·分段'
    mesh.receiveShadow=true
    water.add(mesh)
    const wall=banks.finish('外城濠·堤岸')
    for(const part of wall.children)part.userData.ownBatch=true
    root.add(wall)
    banks=meshWriter(palette)
    pos=[];depth=[];ids=[]
  }
  const station=([x,z],[a,b],f)=>{
    const u=x+f*(a-x),v=z+f*(b-z)
    return [u,datum(u,v),v]
  }
  function face(p,q){
    // Only the inner face, exposed course and cap are visible.
    const x=q[0]-p[0],z=q[2]-p[2],l=Math.hypot(x,z)
    const at=([a,h,b],r,y)=>[a+r*z/l,h+y,b-r*x/l]
    banks.quad('masonry',slate,at(p,0,-.118),at(q,0,-.118),at(q,0,-2.07),at(p,0,-2.07),[0,0,l/3,.65])
    banks.quad('masonry',stone,at(p,.09,.017),at(q,.09,.017),at(q,0,-.124),at(p,0,-.124),[0,0,l/3,.08])
    banks.quad('masonry',stone,at(p,-.43,.017),at(q,-.43,.017),at(q,.09,.017),at(p,.09,.017),[0,0,l/3,.21])
  }
  for(const {length,loop:[a,b,c,d],start,stop} of moatRuns){
    const count=Math.ceil(length/6)
    let prev
    for(let i=0;i<=count;i++){
      const t=i/count,l=station(a,b,t),r=station(d,c,t)
      if(i===0&&start)face(r,l)
      if(i===count&&stop)face(l,r)
      if(i){
        face(prev[0],l)
        face(r,prev[1])
      }
      const base=depth.length
      if(prev)for(let j=0;j<4;j++){
        const k=base+j
        ids.push(k-5,k,k-4,k-4,k,k+1)
      }
      for(const f of [0,.075,.5,.925,1]){
        const x=l[0]+f*(r[0]-l[0]),z=l[2]+f*(r[2]-l[2])
        pos.push(x,datum(x,z)-.347,z)
        depth.push(f===0||f===1?.021:f===.5?1.55:.176)
      }
      if(depth.length>=405){
        // Reuse the very last row as the start of the next culling span.
        const seam=pos.slice(-15),values=depth.slice(-5)
        flush()
        if(i<count){pos=seam;depth=values}
      }
      prev=[l,r]
    }
  }
  flush()
  scene.add(water)
}

// Bridges stay on the centreline of the radial road, independent of the
// varying angle between the river and its deck. Use a broad stone causeway
// at the imperial entrance and paired timber trestles at the lesser gates.
export function moatCrossings(root,props,palette,solid){
  for(const {x,z,sx,sz,w,run,point,name,edge} of gateBridges){
    const m=meshWriter(palette),n=meshWriter(palette)
    const origin=datum(x,z),angle=Math.atan2(sx,sz),a=w/2
    const ceremonial=name==='南薰门',masonry=ceremonial||name==='新封丘门'||name==='顺天门'
    const post=masonry?stone:weathered,rail=masonry?0xaba18f:red,slot=masonry?'stone':'wood'
    const y=(u,v)=>datum(...point(u,v))-origin
    const pos=(u,v,h)=>[u,y(u,v)+h,v]
    const boards=masonry?16:42,step=2*run/boards
    for(let i=0;i<boards;i++){
      const v=-run+i*step
      const p=pos(-a,v,.009),q=pos(-a,v+step,.009),r=pos(a,v+step,.009),s=pos(a,v,.009)
      m.quad(slot,masonry?0xa39988:i%3?0x90654a:0x825438,p,q,r,s,[0,0,0,step*.49,w*.42,step*.49,w*.42,0])
      for(const side of sides)m.beam(pos(a*side,v,-.146),pos(a*side,v+step,-.146),.21,.31,post,slot)
      n.beam(pos(-a,v,.012),pos(a,v,.012),.018,.009,masonry?slate:oak,slot)
    }
    for(const v of [-6.94,-2.58,2.58,6.94]){
      const end=Math.abs(v)>5
      if(masonry||end)m.box(0,y(0,v)-1.18,v,w+.3,2.18,end?1.54:.94,slate,'masonry')
      else for(let k=-2;k<=2;k++){
        const u=k*(a-.37)/2
        m.box(u,y(u,v)-1.13,v,.41,2.22,.41,oak)
        m.beam(pos(u,v,-1.13),pos(u,v-Math.sign(v)*.76,-.39),.21,.22,oak)
      }
      m.beam(pos(-a-.23,v,-.34),pos(a+.23,v,-.34),.53,.44,post,slot,true)
    }
    for(const side of sides){
      const u=side*(a-.18)
      for(let j=0;j<=8;j++){
        const v=-run+run*j/4,top=j%4===0?1.51:1.17
        m.box(u,y(u,v)+top/2,v,.26,top,.26,post,slot)
        m.box(u,y(u,v)+.16,v,.42,.32,.42,stone,'stone')
        m.box(u,y(u,v)+top,v,.38,.11,.38,rail,slot)
        n.lathe(u,y(u,v)+top+.04,v,[[.15,0],[.15,.14],[.08,.19],[0,.26]],post,slot,8)
        if(j===8)continue
        const next=v+run/4
        for(const h of [.19,.48,1.04])m.beam(pos(u,v,h),pos(u,next,h),.13,.14,rail,slot)
        for(let k=1;k<=4;k++){
          const b=v+(next-v)*k/5
          n.box(u,y(u,b)+.61,b,.061,.83,.079,post,slot)
        }
      }
      const [cx,cz]=point(u,0)
      solid.push({x:cx,z:cz,w:edge%2?run:.19,d:edge%2?.19:run,h:1.33,min:0})
      for(const t of sides){
        const v=t*(run-.42)
        m.box(u,y(u,v)+1.64,v,.23,3.28,.22,red)
        m.box(u-.37*side,y(u,v)+3.14,v,1.31,.17,.21,oak)
        silkLamp(n,u-.88*side,y(u,v)+3.1,v,ceremonial?1.32:.98)
      }
      for(const f of [.32,.91])m.beam(pos(u*f,-run,-.27),pos(u*f,run,-.27),.31,.48,post,slot)
    }
    place(root,m.finish(name+'·濠桥'),x,origin,z,angle)
    place(props,n.finish(name+'·濠桥栏灯'),x,origin,z,angle)
  }
}
