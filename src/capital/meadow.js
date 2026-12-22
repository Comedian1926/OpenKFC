import {edgeClearing} from './edgeHomes.js'
import {northYardClearing} from './northYard.js'
import {courtClearing} from './districtCourts.js'
import {rainbowWardClearing} from './rainbowWardPlan.js'
import {ruralIndex} from './ruralIndex.js'
import {lakeGround} from './jinmingPlan.js'
import {byIrrigation} from './irrigationPlan.js'
import {nearLane} from './scarp.js'
import {inMoat} from './moatPlan.js'
import {postClearing} from './postRoadPlan.js'
import {lakeCourt} from './lakeCourt.js'
import {flushInstances} from './instanceRoom.js'
import {gardenPages} from './gardenPlan.js'
import {nearbyRoads} from './course.js'
import {poolDepth} from './hollows.js'
import {fieldUV,parcel} from './tilth.js'
import {datum} from './relief.js'
import {facing,within,extents} from './bearing.js'
import {courtClearAt} from './courtPlan.js'
import {ferryRoads,ferryYard} from './bridgeMarket.js'
import {alleys,occupiedLane} from './alleys.js'
import * as T from 'three'
import {rng} from '../craft.js'
import {contains,circuit,palace,holes,distance,walls} from './plan.js'
import {courtOffset} from './scale.js'
import {addressKey} from './trades.js'

// Match the soil shader. Measured from the court axis, with clear space for
// the main garden walk and for the gallery at the southern edge.
export const orchardNorth=courtOffset-687
export const gardenGround=`
  float garden=smoothstep(-278.,-268.,landXZ.x)*(1.-smoothstep(79.,94.,landXZ.x))
    *smoothstep(-2085.,-2077.,landXZ.y)*(1.-smoothstep(${orchardNorth-10}.,${orchardNorth}.,landXZ.y));
  float meadowWave=.5+.22*sin(.36*landXZ.x+sin(.39*landXZ.y))+.24*cos(.24*landXZ.y+.18*landXZ.x);
`
const ferryTracks=ruralIndex(ferryRoads)
const edges=walls.map(w=>[w.x,w.z,...w.point(w.len),4.8])
const waters=holes.map(polygon=>{
  const xs=polygon.map(p=>p[0]),zs=polygon.map(p=>p[1])
  return {polygon,left:Math.min(...xs)-6,right:Math.max(...xs)+6,north:Math.min(...zs)-6,south:Math.max(...zs)+6}
})
const step=12
export function grassCell(i,j,pages,copse){
  const cx=(i+.5)*step,cz=(j+.5)*step
  const garden=cx> -288&&cx<100&&cz> -2095&&cz<orchardNorth+9
  const town=copse&&!garden&&!(Math.abs(cx)<385&&cz> -400&&cz<286)&&!contains(palace,cx,cz)
  if(!town&&!garden&&contains(circuit,cx,cz)&&edges.every(l=>distance(cx,cz,l)>9))return []
  const wet=waters.filter(w=>cx>=w.left&&cx<=w.right&&cz>=w.north&&cz<=w.south)
  const lanes=nearbyRoads(cx,cz).filter(l=>distance(cx,cz,l)<10+l[4]/2)
  for(const l of ferryTracks(cx,cz,10))if(distance(cx,cz,l)<10+l[4]/2)lanes.push(l)
  const barriers=edges.filter(l=>distance(cx,cz,l)<15)
  const lots=pages.at(cx,cz).filter(lot=>{
    const o=lot.edgeOrigin??lot.northOrigin??lot
    if(o.type<0)return false
    const [w,d]=extents(o.w,o.d,o.axis)
    return Math.abs(cx-o.x)<w+9&&Math.abs(cz-o.z)<d+9
  })
  const clear=[...gardenPages(Math.floor(cx/144),Math.floor(cz/144)).filter(g=>g.kind!==2)]
  const paths=town?alleys(Math.floor(cx/144),Math.floor(cz/144)):[]
  if(town){
    for(let a=Math.floor((cx-8)/144);a<=Math.floor((cx+8)/144);a++)
      for(let b=Math.floor((cz-8)/144);b<=Math.floor((cz+8)/144);b++)
        for(const o of pages.get(a,b)){
          // The owner is the left gate wall. The back corner can be
          // 23.21 m behind it, plus a half grass cell and a 98 cm margin.
          const reach=o.yard?31:21
          if(o.type<0||Math.abs(cx-o.x)>o.w+reach||Math.abs(cz-o.z)>o.d+reach)continue
          if(o.passage||o.apron)clear.push(o.passage||o.apron)
          if(o.plot)clear.push(o.plot)
          clear.push(o,...(o.stoops||[]),...(o.yard||[]),...(o.stand?.parts||[]))
          if(o.roof){
            const offset=(o.side%2?o.w:o.d)+2,[c,s]=facing(o)
            clear.push({x:o.x+s*offset,z:o.z+c*offset,axis:o.axis,
              w:o.side%2?3:1.5,d:o.side%2?1.5:3})
          }
        }
  }
  const result=[],random=rng(addressKey(cx,cz))
  // Keep the urban grass mask intact. On the plain, looser swathes break
  // up the cultivated strips. Taller, cooler grasses collect in hollows.
  const field=!garden&&!contains(circuit,cx,cz)
  const wetness=field?T.MathUtils.smoothstep(-datum(cx,cz),.54,1.83):0
  for(let k=0;k<(field?124:90);k++){
    const x=cx+random()*12-6,z=cz+random()*12-6
    const wave=.5+.22*Math.sin(.36*x+Math.sin(.39*z))+.24*Math.cos(.24*z+.18*x)
    if(random()>wave*(field?1.05+.17*wetness:.95)||wet.some(w=>contains(w.polygon,x,z)))continue
    const urban=!garden&&contains(circuit,x,z)
    if(garden){
      if(x< -274||x>90||!courtClearAt(x,z-courtOffset)||z< -2082||z>orchardNorth-4)continue
    }else if(urban){
      if(!town||occupiedLane(paths,x,z,.84,.84)||contains(palace,x,z)||copse.sample(x,z)<.26+.32*(1-wave))continue
      if(clear.some(o=>within(o,x,z,o.w+.98,o.d+.98)))continue
    }
    if(lakeCourt(x,z,.38,.38)||lakeGround(x,z))continue
    if(ferryYard(x,z)||lanes.some(l=>distance(x,z,l)<l[4]/2+.76)||barriers.some(l=>distance(x,z,l)<l[4]))continue
    if(lots.some(o=>within(o.edgeOrigin??o.northOrigin??o,x,z,o.w+1.86,o.d+1.86)))continue
    let bank=0
    if(field&&!urban){
      if(poolDepth(x,z)>-.018)continue
      const {crop,edge}=parcel(...fieldUV(x,z))
      bank=1-T.MathUtils.smoothstep(edge,.19,1.01)
      if(crop>=4&&random()>.14+.91*bank)continue
    }
    const scale=(.61+random()*.76)*(urban?.81:1+.23*bank)
    const angle=random()*6.28
    if(postClearing(x,z)||inMoat(x,z,.7))continue
    if(nearLane(x,z)||byIrrigation(x,z,.59)||rainbowWardClearing(x,z)){random();random();random();continue}
    // A surviving root uses one height and three tint draws. Consume all
    // four even when a new yard hides the tuft, preserving nearby roots.
    if(northYardClearing(x,z)||edgeClearing(x,z)||courtClearing(x,z)){random();random();random();random();continue}
    result.push({x,z,c:scale*Math.cos(angle),s:scale*Math.sin(angle),scale,height:(.42+wave*random()*1.33)*(urban?.46:garden?.73:1.03+.39*wetness+.19*bank),
      tone:new T.Color().setRGB((.69+.64*random())*(1-.36*wetness),.8+.32*random(),.76+.3*random()+.17*wetness)})
  }
  return result
}

function tussock(fine){
  const random=rng(778),pos=[],rgb=[],wind=[],index=[]
  for(let i=0;i<(fine?20:8);i++){
    const a=random()*Math.PI*2,r=.39*Math.sqrt(random()),x=r*Math.cos(a),z=r*Math.sin(a)
    const h=.19+random()**2*.47,w=(.008+random()*.014)*(fine?1:2.1)
    const c=Math.cos(a),s=Math.sin(a),bend=h*(.29+random()*.57)
    const tint=new T.Color(random()<.22?0xd2a853:random()<.61?0x949746:0x747c3f)
    const segments=fine?3:2
    for(let n=0;n<=segments;n++){
      const t=n/segments,y=h*t-.34*bend*t*t,span=w*(1-.97*t*t)
      const light=.21+.95*t
      const first=pos.length/3
      for(const sign of [-1,1]){
        pos.push(x+c*bend*t*t-s*span*sign,y-.058,z+s*bend*t*t+c*span*sign)
        rgb.push(tint.r*light,tint.g*light,tint.b*light)
        wind.push(y<=.058?0:t*t,h*.57,0,0)
      }
      if(n)index.push(first-2,first,first-1)
      if(n&&n<segments)index.push(first-1,first,first+1)
    }
  }
  // Slender seed heads use the same continuous bend weight as the stem.
  // Keep them on just a few stems. From a distance only the blades remain.
  if(fine)for(let i=0;i<4;i++){
    const a=random()*6.28,c=Math.cos(a),s=Math.sin(a)
    const h=.4+random()*.37,r=.09+.27*random()
    const lean=.08+.21*random(),gold=.76+.24*random()
    let old=-1
    for(const [t,w] of [[0,.004],[.53,.003],[.79,.003],[.86,.016],[.95,.011],[1,.001]]){
      const k=pos.length/3,u=r+lean*t*t
      const light=gold*(.25+.75*t)
      for(const sign of [-1,1]){
        pos.push(c*u-s*w*sign,h*t-.071,s*u+c*w*sign)
        if(t<.82)rgb.push(light*.44,light*.37,light*.116)
        else rgb.push(light*.97,light*.72,light*.31)
        wind.push(t*t,h*.53,0,0)
      }
      if(old>=0)index.push(old,k,old+1,old+1,k,k+1)
      old=k
    }
  }
  const blade=new T.BufferGeometry()
  blade.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  blade.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  blade.setAttribute('windBind',new T.Float32BufferAttribute(wind,4))
  blade.setIndex(index)
  blade.computeVertexNormals()
  return blade
}

export function meadow(scene,low,pages,copse){
  const m=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,name:'城郊秋草'})
  const cells=new Map(),group=new T.Group()
  group.name='平野草甸'
  const tiers=[true,false].map(fine=>{
    const mesh=new T.InstancedMesh(tussock(fine),m,fine?1536:7168)
    mesh.boundingSphere=new T.Sphere()
    mesh.receiveShadow=true
    mesh.layers.set(1)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name=fine?'草甸·近':'草甸·远'
    group.add(mesh)
    return mesh
  })
  scene.add(group)
  const tint=new T.Color()
  return (p,view,verges=[])=>{
    const range=low?39:62
    for(const mesh of tiers)mesh.count=0
    for(let j=Math.floor((p.z-range)/step);j<=Math.floor((p.z+range)/step);j++)
      for(let i=Math.floor((p.x-range)/step);i<=Math.floor((p.x+range)/step);i++){
        const cx=(i+.5)*step,cz=(j+.5)*step,d=Math.hypot(cx-p.x,cz-p.z,p.y)
        if(d>range+9||!view.inView(cx,cz,d,10,true))continue
        const key=i+':'+j
        if(!cells.has(key)){
          if(cells.size>=320)cells.delete(cells.keys().next().value)
          const tufts=grassCell(i,j,pages,copse)
          cells.set(key,{tufts,roots:new Float32Array(tufts.length).fill(NaN)})
        }
        const {tufts,roots}=cells.get(key)
        for(let n=0;n<tufts.length;n++){
          const {x,z,scale,c,s,height,tone}=tufts[n]
          const r=Math.sqrt((x-p.x)**2+(z-p.z)**2+p.y*p.y)
          if(r>=range)continue
          const mesh=tiers[r<(low?12:21)*scale?0:1]
          if(mesh.count>=mesh.instanceMatrix.count)continue
          // All remaining entries stay at their identity defaults.
          const a=mesh.instanceMatrix.array,k=mesh.count*16
          a[k]=a[k+10]=c
          a[k+2]=-s
          a[k+8]=s
          a[k+5]=height*Math.max(.02,1-T.MathUtils.smoothstep(r,range*.63,range))
          a[k+12]=x
          // Cache at the precision of the destination matrix. The terrain
          // is static and the root buffer is evicted with the private cell.
          if(Number.isNaN(roots[n]))roots[n]=datum(x,z)-.023
          a[k+13]=roots[n]
          a[k+14]=z
          mesh.setColorAt(mesh.count++,tone)
        }
      }
    for(const {x,z,scale,height,tone} of verges){
      const r=Math.hypot(x-p.x,z-p.z,p.y)
      if(r>=range||!view.inView(x,z,r,1,true))continue
      const mesh=tiers[r<(low?10:16)?0:1]
      if(mesh.count>=mesh.instanceMatrix.count)continue
      const a=mesh.instanceMatrix.array,k=mesh.count*16
      a[k]=a[k+10]=scale*Math.cos(tone*6.28)
      a[k+2]=-(a[k+8]=scale*Math.sin(tone*6.28))
      a[k+5]=height*Math.max(.02,1-T.MathUtils.smoothstep(r,range*.63,range))
      a[k+12]=x
      a[k+13]=datum(x,z)-.026
      a[k+14]=z
      mesh.setColorAt(mesh.count++,tint.setRGB(.53+.34*tone,.8+.34*tone,.67))
    }
    for(const mesh of tiers){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      flushInstances(mesh)
      mesh.boundingSphere.center.set(p.x,datum(p.x,p.z),p.z)
      mesh.boundingSphere.radius=range+2
    }
  }
}
