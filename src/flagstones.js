import {loadingLanes} from './capital/deliveryLanes.js'
import {portals} from './capital/plan.js'
import * as T from 'three'
import {rng, place} from './craft.js'
import {meshWriter} from './architecture/mesh.js'

// Interior samples from individual courses in bian-slate. Avoid projecting
// a second set of mortar joints into the middle of each modelled stone.
const patches=[[.035,.199,0],[.269,.467,0],[.528,.777,0],[.082,.303,1],
 [.361,.598,1],[.673,.856,1],[.328,.678,2],[.743,.956,2],
 [.11,.29,3],[.347,.628,3],[.716,.96,3],[.126,.365,4],[.425,.727,4],
 [.049,.255,5],[.31,.62,5],[.678,.931,5],[.036,.273,6],[.347,.722,6]]
const slate=[0xe3e4dd,0xc3c5c2,0xd5d9da,0xb4bec3,0xdad4c7,0xa6a7a1,0xdbdcdf]

export function flagstones(material,width,length,seed,verge=null){
  // Derive growth from real joints. A separate stream keeps slab outlines
  // invariant when foliage density or the blade model changes.
  const grow=rng(seed+521)
  function tuft(x,z){
    const edge=Math.abs(x)/(width*.5)
    if(!verge||edge<.44||grow()>.58*edge**3)return
    const height=.029+.16*grow()**2
    for(let i=0;i<8;i++){
      const a=2.4*i+grow(),l=height*(.51+grow()),w=.009+grow()*.019
      const root=x+(grow()-.5)*.118,tint=[0x7d8035,0x96913a,0x596724,0x898843,0x637431][i%5]
      const pt=(t,s)=>[root+t*t*l*Math.cos(a)-s*w*Math.sin(a),.002+l*t*(1-.58*t),z+t*t*l*Math.sin(a)+s*w*Math.cos(a)]
      const tip=pt(1,0)
      verge.quad('sprout',tint,pt(0,-.46),pt(0,.46),pt(.54,.55),pt(.54,-.55),undefined,.59)
      verge.quad('sprout',tint,pt(.54,-.55),pt(.54,.55),tip,tip)
    }
  }
  const r=rng(seed)
  const m=meshWriter({slate:material})
  const wear=rng(seed+81943)
  let count=0,fractures=0
  function cut(x,z,w,d){
    count++
    tuft(x+w*.46,z-.004)
    tuft(x,z-.004)
    const [u0,u1,row]=patches[Math.floor(r()*patches.length)]
    const tint=slate[Math.floor(r()*slate.length)]
    const v=1-(row+.5)/9
    const chipped=()=>.022+.032*r()**2
    const ring=[[chipped(),0],[0,chipped()],[0,d-chipped()],[chipped(),d],
      [w-chipped(),d],[w,d-chipped()],[w,chipped()],[w-chipped(),0]]
    const dx=(r()-.5)*.005,dz=(r()-.5)*.004,y=.004+.005*r()
    const pos=([a,b],h)=>[x+a,h,z+b]
    // Draw mineral veins across both pieces in the original slab UVs.
    // A separate random stream keeps existing course widths and tuft roots.
    const bevels=ring.map(()=>.007+.019*r()**2)
    const bounce=ring.map(()=>.47+r()*.31)
    const uv=(...points)=>points.flatMap(p=>[u0+(u1-u0)*(p[0]-x)/w,v+((p[2]-z)/d-.5)*.084])
    const bed=wear()
    const split=w>.83&&bed<.162
    const corner=Math.floor(wear()*4)*2
    if(bed>.72){
      for(let i=corner;i<corner+2;i++){
        const p=ring[i],axis=p[0]===0||p[0]===w?1:0
        const max=axis?d:w
        p[axis]+=(p[axis]<max*.5?1:-1)*(.037+.089*wear())
      }
    }
    function piece(path,cx,level,shade){
      const center=pos([cx,d/2],level+.0006)
      const outer=path.map(p=>pos(p,-.004))
      const top=path.map(([a,b],i)=>{
        const bevel=bevels[i]
        const cut=i>=4&&split
        return pos([a+(a<cx?1:-1)*(cut?.006:bevel),b+(b<d/2?1:-1)*(cut?.009:bevel)],
          level+(a/w-.5)*dx+(b/d-.5)*dz)
      })
      for(let i=0;i<path.length;i++){
        const j=(i+1)%path.length
        const a=top[i],b=top[j],c=outer[i],e=outer[j]
        m.quad('slate',tint,a,b,center,center,uv(a,b,center,center),shade)
        m.quad('slate',tint,c,e,b,a,uv(c,e,b,a),shade*(split&&i>=4?.37:bounce[i]))
      }
    }
    if(!split)piece(ring,w*.5,y,.86+wear()*.22)
    else{
      fractures++
      const u=w*(.34+.32*wear()),v=w*(.31+.38*wear())
      const crack=[[v,d],[.31*u+.69*v+.039,d*.69],[.68*u+.32*v-.022,d*.32],[u,0]]
      const offset=s=>crack.map(([a,b])=>[a+s*.0035,b])
      piece([...ring.slice(0,4),...offset(-1)],(u+v)*.25,y,.98)
      piece([...ring.slice(4),...offset(1).reverse()],w*.5+(u+v)*.25,y-.002,.77+.18*wear())
    }
  }
  let z=0
  while(z<length){
    const d=length-z<1?length-z:.42+.16*r()
    for(let x=0;x<width;){
      let w=.76+r()*.86
      if(width-x-w<.56)w=width-x
      cut(x-width/2+.004,z-length/2+.004,w-.008,d-.008)
      x+=w
    }
    z+=d
  }
  const bed=m.finish('御街·青石').children[0]
  bed.userData.blocks=count
  bed.userData.fractures=fractures
  bed.castShadow=false
  bed.layers.set(1)
  return bed
}

export function pave(scene,road,paving){
  const cut=road.clone()
  cut.name='青石·错缝'
  cut.vertexColors=true
  cut.polygonOffset=true
  cut.polygonOffsetUnits=-1
  cut.polygonOffsetFactor=0
  cut.onBeforeCompile=road.onBeforeCompile
  cut.customProgramCacheKey=road.customProgramCacheKey
  const route=new T.Group()
  route.name='御街与北岸石道'
  const grass=new T.MeshLambertMaterial({name:'青石·缝草',side:T.DoubleSide,vertexColors:true})
  // Bounds follow the river edge and stop short of the bridge approaches.
  for(const [seed,[x,z,w,d]] of [[0,-33,10,24],[0,-57,10,24],[0,-81,10,24],
    [-18,-20.6,24,11.6],[-42,-20.6,24,11.6],[18,-20.6,24,11.6],[42,-20.6,24,11.6],
    [18,20.6,24,11.6],[42,20.6,24,11.6],[0,33,10,24],[0,57,10,24],[0,81,10,24]].entries()){
    const verge=x===0&&z>30?meshWriter({sprout:grass}):null
    const bed=place(route,flagstones(cut,w,d,seed+300,verge),x,0,z)
    if(verge){
      const plants=verge.finish('石隙')
      for(const mesh of plants.children){
        mesh.castShadow=false
        mesh.layers.set(1)
      }
      bed.add(plants)
    }
  }
  // Short courses change direction at the garden threshold and at the
  // corner of the east lane. Lay these across the path, like the steps.
  for(const [i,[x,z,X,Z,w]] of [[-10.2,79.5,-21.14,79.5,1.77],
      [-21.18,79.54,-26.6,80.51,1.63],[-25.97,81.42,-27.43,85.07,1.12],
      [13.72,79.38,23.64,83.43,1.54]].entries()){
    const bed=flagstones(cut,w,Math.hypot(X-x,Z-z),1032+i)
    place(route,bed,(x+X)/2,0,(z+Z)/2,Math.atan2(X-x,Z-z))
  }
  for(const [i,[x,z,a,b,w,trim]] of loadingLanes.entries()){
    const length=Math.hypot(a-x,b-z)
    const end=z===b?(trim??loadingLanes[0][4]*.5):0
    const bed=flagstones(cut,w,length-end,21211+i)
    place(route,bed,(x+a-Math.sign(a-x)*end)/2,0,(z+b)/2,Math.atan2(a-x,b-z))
  }
  // The outer streets have a lower substrate than the original centre.
  // Restrict individual stones to land thresholds, never over the canals.
  for(const [i,p] of portals.entries()){
    if(p.ring!==0||p.water)continue
    const apron=flagstones(cut,p.w-.28,16.8,2119+i)
    apron.name=p.name+'·门道旧石'
    place(route,apron,p.x,-.028,p.z,p.yaw)
  }
  scene.add(route)
  if(paving)for(const bed of route.children)paving.push(new T.Box3().setFromObject(bed))
  return position=>{
    for(const bed of route.children)bed.visible=bed.position.distanceToSquared(position)<76*76
  }
}

// Fan-shaped ginkgo blades with a centre notch, pleats and a narrow stalk.
// Reuse three seeded drifts instead of expanding each blade per street.
export function leafDrift(material,seed){
  const m=meshWriter({leaf:material}),r=rng(seed)
  const tones=[0xde8426,0xeab041,0xfdd46a,0xa45116,0x977236,0xffbc3b,0xb6882e]
  for(let i=0;i<109;i++){
    const a=r()*6.283,x=(r()-r())*3.22,z=(r()-r())*.89+.18*Math.sin(x*2)
    const l=.048+.062*r(),c=tones[Math.floor(r()*tones.length)]
    const pt=(u,v,h)=>[x+l*(Math.cos(a)*u-Math.sin(a)*v),h,z+l*(Math.sin(a)*u+Math.cos(a)*v)]
    const y=.011+r()*.005
    const base=pt(0,0,y)
    const rim=[]
    for(let j=0;j<=8;j++){
      const angle=(j-4)*.31,rad=j===4?.68:.81+.15*r()
      rim.push(pt(rad*Math.cos(angle),rad*Math.sin(angle),y+l*(.01+.12*(j%2)+.09*r())))
      if(j)m.quad('leaf',c,base,rim[j],rim[j-1],rim[j-1],undefined,j%2?.64:.82)
    }
    m.quad('leaf',0xbd7929,pt(-.61,0,y),pt(0,.029,y),pt(0,-.03,y),pt(0,-.03,y))
  }
  return m.finish('银杏积叶')
}

export function drifts(detail){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  mat.userData.noShadow=true
  const rand=rng(732)
  const patches=[31,99,71].map(seed=>leafDrift(mat,seed))
  function put(x,z,yaw,k){
    const pile=patches[Math.floor(rand()*3)].clone()
    place(detail,pile,x,0,z,yaw).scale.set(k,1,k)
  }
  for(const s of [-1,1]){
    for(const z of [-28,-34,-37,-39,-44,-48,-54,-56,-64,-71,32,37,40,46,52,58]){
      put(s*(3.94+.61*rand()),z,1.38+.48*rand(),.65+.57*rand())
    }
    for(const x of [-7,-11,-14,-17,-24,-26,-29,-32,-35,-43,-52,12,17,21,34,41,48]){
      put(x,s*(15.23+rand()*.76),-.22+.48*rand(),.75+.57*rand())
      put(x,s*(23.54+.63*rand()),-.34+.57*rand(),.73+.51*rand())
    }
  }
  for(const [x,z,yaw] of [[-29.04,80.66,.3],[-28.14,79.11,.27],[-30.61,82.21,1.6],
    [-19.24,81.77,1.37],[-18.04,77.48,1.6],[-17.25,76.51,.1],[17.32,77.61,-.45],
    [20.99,79.85,-.45],[23.38,81.39,-.29],[15.59,82.28,-.14]])put(x,z,yaw,.58+.51*rand())
  for(const [x,z] of [[-1.7,-42],[1.4,-36.8],[-23.1,-21.44],[-17,-22.5],[-36.5,-18.8]])put(x,z,.48,.91)
  for(const [x,z] of [[-29.7,35.28],[-25.1,39.18],[-23.7,38.91],[-21.6,35.47]])put(x,z,.16,.64)
}
