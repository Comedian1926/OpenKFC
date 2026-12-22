import {edgeClearing} from './edgeHomes.js'
import {northYardClearing} from './northYard.js'
import {courtClearing} from './districtCourts.js'
import {rainbowWardClearing} from './rainbowWardPlan.js'
import {ruralIndex} from './ruralIndex.js'
import {lakeGround} from './jinmingPlan.js'
import {byIrrigation} from './irrigationPlan.js'
import {onEmbankment} from './scarp.js'
import {postClearing} from './postRoadPlan.js'
import {lakeCourt} from './lakeCourt.js'
import {ferryRoads,ferryYard} from './bridgeMarket.js'
import {nearbyRoads} from './course.js'
import {poolDepth} from './hollows.js'
import * as T from 'three'
import {rng} from '../craft.js'
import {circuit,contains,distance,holes,walls,nearWater} from './plan.js'
import {within} from './bearing.js'
import {datum} from './relief.js'
import {addressKey} from './trades.js'
import {fieldUV,groundXZ,parcel} from './tilth.js'
import {flushInstances,reserveInstances} from './instanceRoom.js'

const banks=holes.flatMap(loop=>loop.map((p,i)=>[...p,...loop[(i+1)%loop.length],3.6]))
const obstacles=ruralIndex([...banks,
  ...ferryRoads.map(([x,z,u,v,w])=>[x,z,u,v,w*.56+1.72]),
  ...walls.map(w=>[w.x,w.z,...w.point(w.len),7.3])])
const outer=circuit.map((p,i)=>[...p,...circuit[(i+1)%4]])

// The terrain under a root is fixed for the cell's lifetime. An internal
// streaming cell can straddle the camera cone for many updates without
// ever publishing the plants along its outer edge.
function slope(plant){
  const {x,z,c,s}=plant
  plant.dx=datum(x+.5*c,z+.5*s)-datum(x-.5*c,z-.5*s)
  plant.dz=datum(x-.5*s,z+.5*c)-datum(x+.5*s,z-.5*c)
}

const step=12
// 12 m in furrow coordinates. The derivative of the double shear bounds
// the half-diagonal by 13.3 m, even at the outside of a bend.
export function cropCell(i,j,pages){
  return seedCell(i,j,pages,false)
}
function seedCell(i,j,pages,lazy){
  const [cx,cz]=groundXZ((i+.5)*step,(j+.5)*step)
  if(contains(circuit,cx,cz)&&outer.every(l=>distance(cx,cz,l)>14))return []
  const avoid=obstacles(cx,cz,14).filter(l=>distance(cx,cz,l)<l[4]+14)
  for(const line of nearbyRoads(cx,cz)){
    const [x,z,u,v,w]=line,pad=w*.56+1.72
    if(distance(cx,cz,line)<pad+14)avoid.push([x,z,u,v,pad])
  }
  const lots=[]
  for(let a=Math.floor((cx-17)/144);a<=Math.floor((cx+17)/144);a++)
    for(let b=Math.floor((cz-17)/144);b<=Math.floor((cz+17)/144);b++)
      for(const lot of pages.get(a,b)){
        const o=lot.edgeOrigin??lot.northOrigin??lot
        if(Math.abs(cx-o.x)>=o.w+18||Math.abs(cz-o.z)>=o.d+18)continue
        lots.push(o)
        // A stall can project past the facade into a cultivated strip.
        if(o.stand)lots.push(...o.stand.parts)
      }
  const result=[],random=rng(addressKey(cx,cz))
  for(let m=0;m<16;m++)for(let n=0;n<16;n++){
    const u=i*step+(m+.5)*.75,v=j*step+(n+.5)*.75
    const {crop,across,edge}=parcel(u,v)
    if(crop<4||edge<1.05)continue
    const [x,z]=groundXZ(u+(random()-.5)*(across?.26:.064),v+(random()-.5)*(across?.064:.26))
    if(lakeGround(x,z))continue
    if(lakeCourt(x,z,1,1)||ferryYard(x,z)||contains(circuit,x,z)||avoid.some(l=>distance(x,z,l)<l[4])||
      lots.some(o=>within(o,x,z,o.w+1.96,o.d+1.96)))continue
    const y=datum(x,z)
    if(poolDepth(x,z,y)>-.034)continue
    const wet=T.MathUtils.smoothstep(-y,.65,1.94)
    const gold=crop>=9&&crop<18
    const wave=.5+.22*Math.sin(.57*x+Math.cos(.52*z))+.25*Math.sin(.47*z+.28*x)
    if(random()<.011+.18*(1-wave)**3)continue
    const height=(gold?.89:.62)*(1-.19*wet)*(.64+.54*wave+.32*random())
    const fade=.61+.44*wave+.31*random(),scale=.86+.24*random()
    // +X along the row. The cluster and its wider distant tier use the
    // same sub-cell roots, slope, season, tint and parent orientation.
    const [a,b]=groundXZ(u+(across?.45:0),v+(across?0:.45))
    const [ox,oz]=groundXZ(u,v)
    const yaw=Math.atan2(b-oz,a-ox)+.57*(random()-.5)+(random()>.5?0:Math.PI)
    const c=Math.cos(yaw)*scale,s=Math.sin(yaw)*scale
    const tint=gold?(wet>.61?0xb2984c:0xd1a756):(wet>.61?0x6a8435:0x889245)
    // Edge setback alone leaves the middle of wide channels cultivable.
    // Consume the whole seeded plant first, keeping neighbours unchanged.
    if(northYardClearing(x,z)||edgeClearing(x,z)||nearWater(x,z)||postClearing(x,z)||onEmbankment(x,z)||byIrrigation(x,z,1.14)||rainbowWardClearing(x,z)||courtClearing(x,z))continue
    const plant={x,z,y,c,s,dx:NaN,dz:NaN,height,gold,tone:new T.Color(tint).multiplyScalar(fade),alternate:!!((across?m:n)%2)}
    if(!lazy)slope(plant)
    result.push(plant)
  }
  return result
}

export function panicles(fine){
  const pos=[],rgb=[],bind=[],index=[],random=rng(91237)
  // Arched culms, tapering ears, and leaves rooted at the second node.
  // Both vertices at a leaf attachment carry their parent's wind weight.
  for(let i=0;i<(fine?7:4);i++){
    const x=(i%4-1.5)*.182+.061*(random()-.5),z=(random()-.5)*.23
    const a=i*2.39996,c=Math.cos(a),s=Math.sin(a)
    const h=.74+.35*random(),lean=.099+.108*random()
    const root=t=>{
      const neck=Math.max(0,t-.72)/.28
      const forward=lean*t*t+.09*neck*neck
      return [x+c*forward,h*t-.045-.078*neck*neck,z+s*forward]
    }
    function strip(points){
      let prior=-1
      for(const [[u,v,w],half,t,light,side] of points){
        const k=pos.length/3
        for(const sign of [-1,1]){
          pos.push(u+sign*Math.cos(side)*half,v,w+sign*Math.sin(side)*half)
          rgb.push(light,light*.94,light*.76)
          bind.push(v<0?0:t*t,h*.65,0,0)
        }
        if(prior>=0){
          index.push(prior,k,prior+1)
          if(half>0)index.push(prior+1,k,k+1)
        }
        prior=k
      }
    }
    const nodes=fine?[[0,.008,.21],[.32,.006,.62],[.76,.004,.8],[.81,.013,.8],[.886,.015,1.06],[.96,.01,1.17],[1,0,.94]]:
      [[0,.044,.18],[.69,.026,.65],[.84,.044,1.04],[1,0,.94]]
    strip(nodes.map(([t,w,light])=>[root(t),w,t,light,a+1.33]))
    if(fine)for(let j=0;j<5;j++){
      const t=.778+j*.036,[u,v,w]=root(t),side=a+j*2.4
      const [l,m,n]=root(t+.062)
      const k=pos.length/3,dx=.013*Math.cos(side),dz=.013*Math.sin(side)
      pos.push(u,v,w,u+dx,v+.012,w+dz,l+dx*2,m+.023,n+dz*2)
      rgb.push(.65,.58,.41,.83,.74,.48,1.12,1.03,.77)
      for(const f of [t,t,t+.062])bind.push(f*f,h*.65,0,0)
      index.push(k,k+1,k+2)
    }
    if(fine)for(const side of [-1,1]){
      const [u,v,w]=root(.32),l=.28+.16*random(),angle=a+side*1.52
      strip([0,.33,.68,1].map(t=>[[u+l*Math.cos(angle)*t,v+h*(.69*t-.57*t*t),w+l*Math.sin(angle)*t],
        t===1?0:.005+.019*Math.sin(3.14*t),.32+.43*t,.34+t*.47,angle+1.41]))
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('windBind',new T.Float32BufferAttribute(bind,4))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

// Only the planted rows change. Keep the unplanted edges, irrigation
// inlets, shear and root transforms identical across harvests.
export function cropGrowth(weights,gold){
  const {x,y,z}=weights
  return 1-(gold?.61:.39)*x-(gold?.12:-.07)*y-(gold?.87:.57)*z
}
export function cornfields(scene,low,pages,weights=new T.Vector3()){
  const cells=new Map(),radius=low?43:71
  const material=new T.MeshLambertMaterial({name:'平畴·穗叶',side:T.DoubleSide,vertexColors:true})
  const matrix=new T.Matrix4(),tint=new T.Color()
  const grain=[new T.Color(.31,1.08,.83),new T.Color(.39,.88,.54),new T.Color(.63,.56,.7)]
  const greens=[new T.Color(.86,1.13,1.04),new T.Color(.63,.93,.78),new T.Color(.94,.7,1.1)]
  const tiers=[true,false].map(fine=>{
    const m=new T.InstancedMesh(panicles(fine),material,fine?1024:4096)
    m.name=fine?'田禾·近穗':'田禾·远垄'
    m.receiveShadow=true
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    m.boundingSphere=new T.Sphere()
    m.count=0
    m.layers.set(1)
    scene.add(m)
    return m
  })
  return (p,view)=>{
    const growth=[cropGrowth(weights,false),cropGrowth(weights,true)]
    const seasonal=[greens,grain].map(([a,b,c])=>{
      const base=1-weights.x-weights.y-weights.z
      const channel=k=>base+a[k]*weights.x+b[k]*weights.y+c[k]*weights.z
      return new T.Color(channel('r'),channel('g'),channel('b'))
    })
    for(const m of tiers)m.count=0
    const [u,v]=fieldUV(p.x,p.z),reach=radius*1.55+14
    if(p.y<radius&&(!contains(circuit,p.x,p.z)||outer.some(l=>distance(p.x,p.z,l)<radius+16)))
      for(let i=Math.floor((u-reach)/step);i<=Math.floor((u+reach)/step);i++)
        for(let j=Math.floor((v-reach)/step);j<=Math.floor((v+reach)/step);j++){
          const [cx,cz]=groundXZ((i+.5)*step,(j+.5)*step)
          const r=Math.hypot(cx-p.x,cz-p.z,p.y)
          if(r>radius+14||!view.inView(cx,cz,r,15,true))continue
          const key=i+'/'+j
          if(!cells.has(key)){
            if(cells.size>=236)cells.delete(cells.keys().next().value)
            cells.set(key,seedCell(i,j,pages,true))
          }
          for(const plant of cells.get(key)){
            const {x,z,alternate}=plant
            const d=Math.sqrt((x-p.x)**2+(z-p.z)**2+p.y**2)
            if(d>=radius||alternate&&d>radius*.51||!view.inView(x,z,d,1,true))continue
            if(Number.isNaN(plant.dx))slope(plant)
            const {y,c,s,dx,dz,height,gold,tone}=plant
            const fine=d<(low?8:13)*(.84+.22*height)
            const mesh=tiers[+!fine]
            const weight=alternate?1-T.MathUtils.smoothstep(d,radius*.39,radius*.51):
              1-T.MathUtils.smoothstep(d,radius*.66,radius)
            const scale=alternate?1:1+.51*T.MathUtils.smoothstep(d,radius*.39,radius*.51)
            matrix.set(c*scale,0,-s,x,dx*scale,height*growth[+gold]*Math.max(.001,weight),dz,y-.036,s*scale,0,c,z,0,0,0,1)
            reserveInstances(mesh)
            mesh.setMatrixAt(mesh.count,matrix)
            mesh.setColorAt(mesh.count++,tint.copy(tone).multiply(seasonal[+gold]))
          }
        }
    for(const m of tiers){
      m.visible=m.count>0
      if(!m.visible)continue
      m.boundingSphere.center.set(p.x,datum(p.x,p.z),p.z)
      m.boundingSphere.radius=radius+4
      flushInstances(m)
    }
  }
}
