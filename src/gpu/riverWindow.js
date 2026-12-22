import {Box2,Box3,Frustum,Matrix4,Sphere,Vector2,Vector4} from 'three'
import {waterRange} from '../capital/waterSight.js'
import {lakeRows} from '../capital/jinmingPlan.js'
import {waters} from '../capital/survey.js'

// One quad per mitred canal reach. Their union is the same opening as the
// double-sided channel lining. Use the same cross sections for both lake arms.
function opening(a,b,c,d){
  const vertices=[a,b,d,c]
  const edges=vertices.map(([x,z],i)=>{
    const [u,v]=vertices[(i+1)%4],length=Math.hypot(u-x,v-z)
    const nx=(z-v)/length,nz=(u-x)/length
    const [mx,mz]=vertices[(i+2)%4]
    const sign=Math.sign(nx*(mx-x)+nz*(mz-z))
    return [nx*sign,nz*sign,-(x*nx+z*nz)*sign]
  })
  // Do not reject near a malformed or non-convex cut.
  const convex=edges.every(([x,z,k])=>vertices.every(([u,v])=>x*u+z*v+k>=-.001))
  return {vertices,edges:convex?edges:[]}
}
const channels=waters.map(({sections:s})=>s.slice(1).map(([c,d],i)=>opening(...s[i],c,d)))
channels.push(lakeRows.slice(1).map(([u,c,d],i)=>{
  const [x,a,b]=lakeRows[i]
  return opening([x,a],[x,b],[u,c],[u,d])
}))

// Clip in the horizontal water plane. All buffers are reused across frames.
// Tangent planes circumscribe the shader's fade radius. A water sample
// inside the circle therefore survives every cut, including diagonal rays.
const tangents=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)])
function polygon(){
  // Four source points plus six lens, four bank, sixteen range,
  // five doorway and two wall cuts, plus room for boundary vertices.
  const block=()=>Array.from({length:40},()=>new Vector2())
  let input=block(),output=block(),n=0
  return {
    reset(points){
      n=points.length
      for(let i=0;i<n;i++)input[i].set(points[i][0],points[i][1])
    },
    copy(poly){
      n=poly.count
      for(let i=0;i<n;i++)input[i].copy(poly.at(i))
    },
    cut(x,z,k){
      if(!n)return
      let a=input[n-1],da=x*a.x+z*a.y+k,count=0
      for(let i=0;i<n;i++){
        const b=input[i],db=x*b.x+z*b.y+k
        if((da<0)!==(db<0))output[count++].lerpVectors(a,b,da/(da-db))
        if(db>=0)output[count++].copy(b)
        a=b;da=db
      }
      const swap=input
      input=output
      output=swap
      n=count
    },
    at:i=>input[i],
    get count(){return n}
  }
}

// The two end planes of a reach separate most pairs of distant segments.
// Test their support points before copying and clipping a polygon. Keep
// near-boundary and degenerate cases on the original exact path.
function outside(edge,box,eye,t){
  const x=edge[0],z=edge[1]
  const u=x>0?box.max.x:box.min.x,v=z>0?box.max.y:box.min.y
  return t*(x*u+z*v)+(1-t)*(x*eye.x+z*eye.z)+edge[2]+.025 < -1e-7
}
function separated(edges,box,eye,t){
  return edges.length&&(outside(edges[0],box,eye,t)||outside(edges[2],box,eye,t))
}
function boundsOf(poly,box){
  box.makeEmpty()
  for(let i=0;i<poly.count;i++)box.expandByPoint(poly.at(i))
  return box
}

// A ray can enter through one reach and finish in another at a bend.
// Reject only if *every* ray in this footprint crosses land at one depth.
function crosses(poly,reaches,eye,t,bounds){
  next: for(const bank of reaches){
    if(bounds&&separated(bank.edges,bounds,eye,t))continue
    for(const [nx,nz,k] of bank.edges){
      const offset=(1-t)*(nx*eye.x+nz*eye.z)+k+.025
      let i=0
      for(;i<poly.count;i++){
        const v=poly.at(i)
        if(t*(nx*v.x+nz*v.y)+offset>=0)break
      }
      if(i===poly.count)continue next
    }
    return true
  }
  return false
}

// Registered on the reflector's virtual camera alone. Only the CPU tests
// see a tighter frustum. Leave the oblique projection and all texels intact.
export const riverWindows=new WeakMap()

// At grazing incidence an 8 m strip along the sightline projects to
// roughly focalPixels * height * 8 / distance² vertical pixels.
// Keep the same LOD at reduced rendering scales. Allow zoom and elevated
// cameras to retain the original 400 m horizon.
export function reflectionRange(camera,bufferHeight){
  const height=camera.position.y+1.09
  if(!camera.isPerspectiveCamera||height<1.39||camera.view?.enabled)return waterRange
  const focal=.5*Math.max(1080,bufferHeight)*camera.projectionMatrix.elements[5]
  return Math.min(waterRange,Math.max(150,Math.sqrt(8*height*focal)))
}

export function riverWindow(options,limit=Infinity){
  const source=polygon(),cut=polygon(),vp=new Matrix4(),view=new Frustum()
  const sourceBox=new Box2(),cutBox=new Box2()
  const q=new Vector4(),point=new Vector2(),windows=channels.map(()=>({required:new Box2(),cached:new Box2(),frustum:new Frustum()}))
  const envelope=new Box2(),crop=new Matrix4()
  const clip=new Matrix4(),box=new Box3(),sphere=new Sphere(),active=[]
  let prepared=false,full=true,nearest=0
  const stats={tested:0,culled:0,empty:0,misses:0}

  function measure(camera,y,slope,old,eye){
    for(const w of windows)w.required.makeEmpty()
    const maximum=options?.mirrorRange?.value??limit
    const p=camera.position
    if(!camera.isPerspectiveCamera||p.y<.3||camera.view?.enabled||Math.abs(y+1.09)>.001||
       !Number.isFinite(slope)||Math.abs(p.x)>6100||Math.abs(p.z)>6100)return false
    nearest=Infinity
    vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    view.setFromProjectionMatrix(vp,camera.coordinateSystem,camera.reversedDepth)
    // A visible ray must enter this same channel just below the top of
    // the lining. Otherwise it would cross an opaque wall before the water.
    const t=(p.y+.04)/(p.y-y)
    const prefilter=options?.reflectionReuse!==false
    for(const [id,reaches] of channels.entries())for(const reach of reaches){
      const {required}=windows[id]
      source.reset(reach.vertices)
      for(const {normal:n,constant:k} of view.planes)
        source.cut(n.x,n.z,k+n.y*y+.005)
      if(!source.count)continue
      if(prefilter)boundsOf(source,sourceBox)
      for(const bank of reaches){
        if(prefilter&&separated(bank.edges,sourceBox,p,t))continue
        cut.copy(source)
        for(const [nx,nz,k] of bank.edges){
          cut.cut(t*nx,t*nz,(1-t)*(nx*p.x+nz*p.z)+k+.025)
          if(!cut.count)break
        }
        if(reach!==bank&&cut.count){
          const bounds=prefilter&&boundsOf(cut,cutBox)
          if(!crosses(cut,reaches,p,(1+t)*.5,bounds)||!crosses(cut,reaches,p,(3+t)*.25,bounds)||
             !crosses(cut,reaches,p,(1+3*t)*.25,bounds))continue
        }
        // A surviving polygon is already clipped to the lens and bank
        // opening. Its planar AABB is a conservative lower distance bound
        // even if the camera is above an edge or inside its footprint.
        if(!cut.count)continue
        const distance=boundsOf(cut,cutBox).distanceToPoint(point.set(p.x,p.z))
        if(distance>maximum+.05)continue
        if(Number.isFinite(maximum)){
          const dx=Math.max(Math.abs(cutBox.min.x-p.x),Math.abs(cutBox.max.x-p.x))
          const dz=Math.max(Math.abs(cutBox.min.y-p.z),Math.abs(cutBox.max.y-p.z))
          if(dx*dx+dz*dz>maximum*maximum){
            for(const [nx,nz] of tangents){
              cut.cut(nx,nz,maximum+.05-nx*p.x-nz*p.z)
              if(!cut.count)break
            }
            if(!cut.count)continue
          }
        }
        if(options?.hidesWater?.(camera,cut,y)||!cut.count)continue
        nearest=Math.min(nearest,distance)
        for(let i=0;i<cut.count;i++){
          const v=cut.at(i)
          q.set(v.x,y,v.y,1).applyMatrix4(old||vp)
          if(q.w<.01)return false
          // Reflection flips X. With a cached view, the shader samples
          // both surface depth and a hit on the segment q - t * eye.
          required.expandByPoint(point.set((old?q.x:-q.x)/q.w,q.y/q.w))
          if(old){
            q.sub(eye)
            if(q.w<.01)return false
            required.expandByPoint(point.set(q.x/q.w,q.y/q.w))
          }
        }
      }
    }
    // Convert the TSL wave UV offsets to NDC, including bilinear support.
    for(const {required} of windows){
      if(required.isEmpty())continue
      required.expandByVector(point.set(.24*slope+.018,.68*slope+.018))
      required.min.clampScalar(-1,1)
      required.max.clampScalar(-1,1)
    }
    return true
  }
  function contains(camera,y,slope,old,eye){
    const ok=full||measure(camera,y,slope,old,eye)&&windows.every(w=>w.cached.containsBox(w.required))
    if(!ok)stats.misses++
    return ok
  }
  function refresh(camera,y,slope){
    prepared=false
    active.length=0
    envelope.makeEmpty()
    full=!measure(camera,y,slope)
    if(full)return
    for(const w of windows){
      const {cached,required}=w
      cached.copy(required)
      if(cached.isEmpty())continue
      // Reserve a margin for subsequent small pans and depth reprojection.
      // At a distance a stride subtends a smaller angle. Reprojection
      // still checks the complete footprint and wave padding on every use.
      // On a far bank a level stride changes elevation much less than
      // azimuth. Preserve full lateral room and all displacement samples.
      // A later camera still has to fit before it may reuse the texture.
      const margin=nearest>110?.024:.075
      cached.expandByVector(point.set(margin,nearest>20?.012:margin))
      cached.min.max(point.set(-1,-1))
      cached.max.min(point.set(1,1))
      if(cached.min.x===-1&&cached.min.y===-1&&cached.max.x===1&&cached.max.y===1)full=true
      active.push(w)
      envelope.union(cached)
    }
    if(!active.length)stats.empty++
    else setCrop(crop,envelope)
  }
  // A single union conservatively covers every sampled reach, including
  // the margin reserved for later reprojections. Keep depth planes intact.
  function setCrop(target,{min:a,max:b}){
    const sx=2/(b.x-a.x),sy=2/(b.y-a.y)
    target.set(sx,0,0,-(a.x+b.x)*sx/2,0,sy,0,-(a.y+b.y)*sy/2,0,0,1,0,0,0,0,1)
  }
  // A batch can straddle several canals. Test each rigid instance's
  // world box against the same padded windows as the aggregate sphere.
  function missesBox(bounds){
    if(full||!prepared)return false
    for(const w of active)if(w.frustum.intersectsBox(bounds))return false
    return true
  }
  function rejects(camera,o){
    if(full||!o.isMesh)return false
    stats.tested++
    if(!active.length){stats.culled++;return true}
    if(!prepared){
      for(const {cached,frustum} of active){
        setCrop(clip,cached)
        clip.multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse)
        frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
      }
      prepared=true
    }
    if(!o.frustumCulled||o.isSkinnedMesh||o.morphTargetInfluences||o.material?.displacementMap)return false
    const g=o.geometry
    if(o.boundingSphere!==undefined){
      if(!o.boundingSphere)return false
      sphere.copy(o.boundingSphere).applyMatrix4(o.matrixWorld)
    }else if(!o.material?.positionNode&&g.boundingBox){
      box.copy(g.boundingBox).applyMatrix4(o.matrixWorld).expandByScalar(.05)
      if(!missesBox(box))return false
      stats.culled++
      return true
    }else if(g.boundingSphere){
      sphere.copy(g.boundingSphere).applyMatrix4(o.matrixWorld)
    }else return false
    sphere.radius+=1
    for(const w of active)if(w.frustum.intersectsSphere(sphere))return false
    stats.culled++
    return true
  }
  return {refresh,contains,rejects,missesBox,stats,active,get crop(){return full||!active.length?null:crop},get nearest(){return full?0:nearest},get full(){return full}}
}
