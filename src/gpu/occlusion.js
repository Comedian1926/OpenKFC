import {wallOctants} from './wallOctants.js'
import {rigidHull} from '../boatFittings.js'
import {roomAnchor,roomView} from '../capital/roomApertures.js'
import {streamedRigid} from '../capital/instanceRoom.js'
import {Box3,DoubleSide,FrontSide,LessEqualDepth,Matrix4,Object3D,Quaternion,StaticDrawUsage,Vector3} from 'three/webgpu'
import {fixedGroups} from '../capital/fixedLayout.js'
import {cachedRuns,viewSelections,residentView} from '../capital/passBounds.js'
import {sharedSurfaces} from './sharedDraw.js'

// Bound first-frame/teleport work independently of district size. Partial
// scans only contribute complete faces. Unexamined walls never hide a draw.
// Match Object3D's quaternion composition exactly. makeRotationY has a
// different floating-point cosine at 90 degrees and would miss both sides.
const rotations=new Map([-1,1].map(s=>[s,new Matrix4().makeRotationFromQuaternion(
  new Quaternion().setFromAxisAngle(new Vector3(0,1,0),s*Math.PI/2))]))
const scanLimit=192000,maxWalls=26,reach=32
const identity=new Matrix4()
const plain=Object3D.prototype
const timber=name=>name==='木作·榆木'||name==='街铺·髹木'
const masonry=name=>name==='木作·石灰'||name==='街铺·灰泥'
const wallMaterial=name=>masonry(name)||timber(name)||name==='木作·窗纸'
const districts=new Set(['汴京','里坊','外城街坊','细部','市集','三重城垣','仓廪与市集'])

// Only actual pairs of triangles emitted by meshWriter.quad. A footprint
// would close shop entrances, arcades and gaps between the window panels.
function scan({pos,index,faces,short,piers,cheeks,next},stop){
  const p=pos.array,ids=index.array
  scanFaces:for(let i=next;i<stop&&i+5<ids.length;i+=3){
    const a=ids[i]*3,b=ids[i+1]*3,c=ids[i+2]*3,d=ids[i+5]*3
    if(p[c+1]-p[a+1]<.9||p[a+1]!==p[b+1]||p[c+1]!==p[d+1]||
       ids[i+3]!==ids[i]||ids[i+4]!==ids[i+2])continue
    const side=p[a]===p[b],u=side?2:0,t=2-u
    // A deep reveal or masonry end pier may close a slender reflection
    // wedge between two broad walls. Keep its actual face, never its hull.
    const narrow=Math.abs(p[b+u]-p[a+u])<1.8
    if(narrow&&(p[c+1]-p[a+1]<2||Math.abs(p[b+u]-p[a+u])<.18)||p[a+t]!==p[b+t]||p[a+t]!==p[c+t]||
       p[a+t]!==p[d+t]||p[a+u]!==p[d+u]||p[b+u]!==p[c+u])continue
    const dir=(side?-1:1)*Math.sign(p[b+u]-p[a+u])
    const dest=narrow?piers:p[c+1]-p[a+1]<1.4?short:faces
    const lo=Math.min(p[a+u],p[b+u]),hi=Math.max(p[a+u],p[b+u])
    // Continuous short panels from one baked draw can share an end.
    // Compare the original Float32 coordinates exactly, before insetting.
    if(dest===short)for(let j=short.length-1;j>=Math.max(0,short.length-12);j--){
      const last=short[j]
      if(last.side===side&&last.normal===dir&&last.plane===p[a+t]&&
         last.bottom===p[a+1]+.04&&last.top===p[c+1]-.04&&
         (last.right===lo||last.left===hi)){
        last.left=Math.min(last.left,lo);last.right=Math.max(last.right,hi)
        last.lo=last.left+.04;last.hi=last.right-.04
        continue scanFaces
      }
    }
    // Deep gate jambs and timber returns, excluding narrow lattice bars.
    // Keep a separate subset so ordinary timber beams stay out of ranking.
    const face={side,normal:dir,plane:p[a+t],left:lo,right:hi,lo:lo+.04,
      hi:hi-.04,bottom:p[a+1]+.04,top:p[c+1]-.04}
    dest.push(face)
    if(dest===piers&&hi-lo>=.6)cheeks.push(face)
  }
}

function isWall({object:o,geometry:g,material:m,group,clippingContext},shell=false){
  if(o.isInstancedMesh){
    if(o.parent?.name!=='东京里坊分区'||m.name!=='街铺·灰泥'||!streamedRigid.has(o)||
       !o.count||o.count>o.instanceMatrix.count||o.morphTexture)return false
  }else if(o.matrixAutoUpdate||o.count!==1||!districts.has(o.parent?.name)||!g.boundingBox)return false
  if((!shell&&!wallMaterial(m.name))||group||!m.visible||!o.visible||m.alphaMap||m.alphaTest||
     m.alphaHash||m.alphaTestNode||m.opacityNode||m.maskNode||m.fragmentNode||m.vertexNode||
     m.side!==FrontSide&&m.side!==DoubleSide||m.clippingPlanes?.length||
     clippingContext?.intersectionPlanes?.length||clippingContext?.unionPlanes?.length||
     !o.isMesh||o.isBatchedMesh||o.isSkinnedMesh||
     o.morphTargetInfluences||!o.frustumCulled||!sharedSurfaces.has(m)||
     m!==o.material||m.transparent||m.wireframe||m.positionNode||m.displacementMap||
     !m.depthTest||!m.depthWrite||!m.colorWrite||m.polygonOffset||m.stencilWrite||m.depthNode||
     m.depthFunc!==LessEqualDepth||g.indirect||
     g.isInstancedBufferGeometry||!g.index||g.drawRange.start||g.drawRange.count!==Infinity||
     !fixedGroups.get(o.parent)?.ready||
     !viewSelections.has(o)&&(o.onBeforeRender!==plain.onBeforeRender||o.onAfterRender!==plain.onAfterRender)&&
       (o.geometry!==g||!residentView(o)))return false
  const p=g.attributes.position
  return p?.itemSize===3&&!p.normalized&&!p.isInterleavedBufferAttribute&&p.array instanceof Float32Array&&
    p.usage===StaticDrawUsage&&g.index.usage===StaticDrawUsage&&(shell||o.matrixWorld.equals(identity))
}

// Unmerged wings may retain a translation and cardinal yaw. Restrict
// roundoff to far below the panel inset. Never flatten tilted walls.
function cardinal(e){
  const c=Math.round(e[0]),s=Math.round(e[8])
  return c*c+s*s===1&&Math.abs(e[0]-c)<1e-12&&Math.abs(e[8]-s)<1e-12&&
    e[2]===-e[8]&&e[10]===e[0]&&e[5]===1&&e[1]===0&&e[3]===0&&
    e[4]===0&&e[6]===0&&e[7]===0&&e[9]===0&&e[11]===0&&e[15]===1&&
    Math.max(Math.abs(e[12]),Math.abs(e[13]),Math.abs(e[14]))<4096
}

// Project a whole world-space box onto the wall from the current eye.
// The extrema of each slope constraint occur at the near or far box face.
// Keep uncertain boxes, including every box that straddles the wall.
function covered({min,max},planes,x,y,z){
  for(const f of planes){
    // Bound the world box in the rotated parcel frame. This deliberately
    // overestimates its silhouette, including at oblique street corners.
    if(f.rotated){
      const dx=(min.x+max.x)*.5-x,dz=(min.z+max.z)*.5-z
      const w=(max.x-min.x)*.5,d=(max.z-min.z)*.5
      const depth=f.ax*dx+f.az*dz,r=Math.abs(f.ax)*w+Math.abs(f.az)*d
      const near=depth-r,far=depth+r
      if(near<=f.depth+.05)continue
      const u=f.ux*dx+f.uz*dz,t=Math.abs(f.ux)*w+Math.abs(f.uz)*d
      if(u-t>f.left*(f.left>0?far:near)&&u+t<f.right*(f.right>0?near:far)&&
         min.y-y>f.low*(f.low>0?far:near)&&max.y-y<f.high*(f.high>0?near:far))return true
      continue
    }
    const axis=f.side?x:z,u=f.side?z:x
    const a=f.side?min.x:min.z,b=f.side?max.x:max.z
    const near=f.dir>0?axis-b:a-axis
    if(near<=f.depth+.05)continue
    const far=f.dir>0?axis-a:b-axis
    if((f.side?min.z:min.x)-u>f.left*(f.left>0?far:near)&&
       (f.side?max.z:max.x)-u<f.right*(f.right>0?near:far)&&
       min.y-y>f.low*(f.low>0?far:near)&&max.y-y<f.high*(f.high>0?near:far))return true
  }
  return false
}

export function streetOcclusion(camera){
  const cache=new WeakMap(),planes=[],eye=new Vector3()
  const sectors=wallOctants()
  function behindWall(box){
    const faces=planes.length<5?planes:sectors.candidates(box.min,eye)
    return covered(box,faces,eye.x,eye.y,eye.z)
  }
  const stats={enabled:true,planes:0,tested:0,hidden:0,scanned:0}
  const local=new Vector3(),pool=Array.from({length:maxWalls},()=>({}))
  function rank(faces,m,guard,x,y,z,vx,vy,vz,rotated,c,s){
    // Rank by approximate solid angle. Only the exact containment test
    // below can reject a draw, so dropping smaller faces is always safe.
    for(const f of faces){
      const delta=(f.side?x:z)-f.plane,depth=Math.abs(delta)
      if(depth<guard||depth>reach||m.side===FrontSide&&delta*f.normal<=0)continue
      const u=f.side?z:x,du=Math.max(0,f.lo-u,u-f.hi),dy=Math.max(0,f.bottom-y,y-f.top)
      const r2=depth*depth+du*du+dy*dy
      const score=(f.hi-f.lo)*(f.top-f.bottom)*depth/(r2*Math.sqrt(r2))
      if(score<.025||planes.length===maxWalls&&score<=planes[maxWalls-1].score)continue
      const farU=(f.side?vz:vx)>0?f.lo:f.hi
      if(delta*(f.side?vx:vz)+(u-farU)*(f.side?vz:vx)+
         (y-(vy>0?f.bottom:f.top))*vy<=guard)continue
      // Several instances share the same cached face. Keep independent
      // frame-local coefficients in the bounded selection pool.
      const q=planes.length===maxWalls?planes[maxWalls-1]:pool[planes.length]
      q.score=score;q.depth=depth;q.side=f.side;q.dir=delta>0?1:-1
      q.rotated=rotated
      if(rotated){
        q.ax=-q.dir*(f.side?c:-s);q.az=-q.dir*(f.side?s:c)
        q.ux=f.side?-s:c;q.uz=f.side?c:s
      }
      q.left=(f.lo-u)/depth;q.right=(f.hi-u)/depth
      q.low=(f.bottom-y)/depth;q.high=(f.top-y)/depth
      if(rotated&&(Math.abs(c)===1&&s===0||Math.abs(s)===1&&c===0)){
        q.rotated=false;q.side=q.ax!==0;q.dir=-(q.ax||q.az)
        if((q.ux||q.uz)<0){
          const left=q.left
          q.left=-q.right;q.right=-left
        }
      }
      let i=Math.min(planes.length,maxWalls-1)
      while(i&&planes[i-1].score<score){planes[i]=planes[i-1];i--}
      planes[i]=q
    }
  }
  // A box can span two overlapping silhouettes, although neither wall
  // alone covers it. Use only their common vertical interval and test
  // beyond BOTH faces. Never close a gap, however small, between panels.
  const linked=Array.from({length:6},()=>({rotated:false}))
  function linkWalls(){
    const count=planes.length
    let n=0
    for(let i=0;i<count;i++){
      const a=planes[i]
      if(a.rotated)continue
      for(let j=i+1;j<count;j++){
        const b=planes[j]
        if(b.rotated||a.side!==b.side||a.dir!==b.dir)continue
        const l=a.left<b.left?a:b,r=l===a?b:a
        if(l.right<=r.left||l.right>=r.right||l.left===r.left)continue
        const low=Math.max(a.low,b.low),high=Math.min(a.high,b.high)
        if(low>=high)continue
        const f=linked[n++]
        f.side=a.side;f.dir=a.dir;f.depth=Math.max(a.depth,b.depth)
        f.left=l.left;f.right=r.right;f.low=low;f.high=high
        planes.push(f)
        if(n===linked.length)return
      }
    }
  }
  function facesFor(g){
    const pos=g.attributes.position,index=g.index
    let data=cache.get(g)
    if(!data||data.pos!==pos||data.index!==index||data.v!==pos.version||data.t!==index.version){
      data={pos,index,v:pos.version,t:index.version,faces:[],short:[],piers:[],cheeks:[],next:0}
      cache.set(g,data)
    }
    if(data.next<index.count&&stats.scanned<scanLimit){
      const stop=Math.min(index.count,data.next+scanLimit-stats.scanned)
      scan(data,stop)
      stats.scanned+=stop-data.next
      data.next=stop
    }
    return data
  }
  // The river can be several blocks behind the closest shop. Collect
  // only walls in this eye pass and only when a distant opening survives.
  let current,guardRadius,ready
  const screens=[],gaps=[],turned=[]
  let used=0
  stats.riverTests=stats.riverHidden=0
  const waterBox={min:new Vector3(),max:new Vector3()}
  const closeScreen=[null]
  function behindCloseScreen(poly,level){
    // A single near wall can subtend a whole bend even inside the
    // distant-bank guard. Its shadow volume is convex. Require every
    // vertex (with padding) behind the SAME plane, never a union of
    // per-vertex hits. This test cannot trim a partially visible reach.
    const {min,max}=waterBox
    for(const f of planes){
      if(f.depth>3)continue
      closeScreen[0]=f
      let i=0
      for(;i<poly.count;i++){
        const {x,y:z}=poly.at(i)
        min.set(x-.1,level-.1,z-.1)
        max.set(x+.1,level+.1,z+.1)
        if(!covered(waterBox,closeScreen,eye.x,eye.y,eye.z))break
      }
      if(i===poly.count)return true
    }
    return false
  }
  function hidesWater(c,poly,level){
    if(!current||c!==camera||!poly.count||eye.y<=level)return false
    // A clipped water patch is contained in this world-space box.
    // Only discard the reflected view when no ray can leave the shell.
    if(active){
      room.clipWater(poly,level)
      if(!poly.count){stats.riverTests++;stats.riverHidden++;return true}
      const {min,max}=waterBox
      min.set(Infinity,level-.05,Infinity)
      max.set(-Infinity,level+.05,-Infinity)
      for(let i=0;i<poly.count;i++){
        const {x,y}=poly.at(i)
        min.x=Math.min(min.x,x);min.z=Math.min(min.z,y)
        max.x=Math.max(max.x,x);max.z=Math.max(max.z,y)
      }
      if(room.hidden(waterBox)){stats.riverTests++;stats.riverHidden++;return true}
    }
    const v=poly.at(0)
    let alongX=Math.abs(v.x-eye.x)>Math.abs(v.y-eye.z)
    // The first vertex can point down a long reach rather than across
    // it. For elevated views prefer a tight, single-sign depth range.
    // Ignore near-parallel axes to keep the angular bounds well conditioned.
    if(eye.y>3){
      let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
      for(let i=0;i<poly.count;i++){
        const p=poly.at(i),x=p.x-eye.x,z=p.y-eye.z
        l=Math.min(l,x);r=Math.max(r,x)
        b=Math.min(b,z);t=Math.max(t,z)
      }
      const dx=Math.max(l,-r),dz=Math.max(b,-t)
      const fx=Math.max(r,-l),fz=Math.max(t,-b)
      if(dx>=32&&dz>=32)alongX=dx*fz>dz*fx
    }
    const sign=Math.sign(alongX?v.x-eye.x:v.y-eye.z)
    let left=Infinity,right=-Infinity,near=Infinity,far=0,lateralMin=Infinity,lateralMax=-Infinity
    for(let i=0;i<poly.count;i++){
      const p=poly.at(i),x=p.x-eye.x,z=p.y-eye.z
      const d=sign*(alongX?x:z)
      if(!(d>0))return false
      near=Math.min(near,d);far=Math.max(far,d)
      const lateral=alongX?z:x,u=lateral/d
      lateralMin=Math.min(lateralMin,lateral)
      lateralMax=Math.max(lateralMax,lateral)
      left=Math.min(left,u);right=Math.max(right,u)
    }
    // The clipped patch can lie diagonally beyond 64 m while its axial
    // depth is shorter. Use the closest point of its entire planar box,
    // retaining axial depth for the wall and sill inequalities below.
    const side=Math.max(0,lateralMin,-lateralMax)
    if(near*near+side*side<64*64){
      // The eye is outside the polygon (every signed depth is positive).
      // A skew reach can miss the guard disc even if its AABB overlaps.
      // Include the closing edge and the interior of each segment.
      let a=v
      for(let i=1;i<=poly.count;i++){
        const b=i===poly.count?v:poly.at(i)
        const x=a.x-eye.x,z=a.y-eye.z,dx=b.x-a.x,dz=b.y-a.y
        const len=dx*dx+dz*dz
        const t=len?Math.max(0,Math.min(1,-(x*dx+z*dz)/len)):0
        const u=x+t*dx,w=z+t*dz
        if(!(u*u+w*w>=64*64)){
          if(!behindCloseScreen(poly,level))return false
          stats.riverTests++;stats.riverHidden++
          return true
        }
        a=b
      }
    }
    stats.riverTests++
    if(!ready){
      ready=true
      used=0
      for(const item of current){
        const {object:o,material:m}=item
        if(o.isInstancedMesh||!wallMaterial(m.name)||!isWall(item,true))continue
        const e=o.matrixWorld.equals(identity)?null:o.matrixWorld.elements
        if(e&&!cardinal(e))continue
        const data=facesFor(item.geometry)
        collectScreens(data.faces,m,e)
        if(timber(m.name))collectScreens(data.cheeks,m,e)
        if(eye.y>3)collectScreens(data.short,m,e)
        else if(masonry(m.name))collectScreens(data.piers,m,e)
      }
    }
    // The eye may be above the top rail. At axial depth d, all rays
    // to this patch cross between Y-drop*d/near and Y-drop*d/far.
    const drop=eye.y-level
    let edge=left
    gaps.length=0
    for(const f of screens){
      const offset=(f.side?eye.x:eye.z)-f.plane
      const origin=f.side?eye.z:eye.x
      const a=f.lo-origin,b=f.hi-origin
      const start=Math.max(guardRadius,(eye.y-f.top)*far/drop)
      const end=Math.min(near-.05,(eye.y-f.bottom)*near/drop)
      let u,w
      if(alongX===f.side){
        const d=-sign*offset
        if(d<=guardRadius||d>=near-.05)continue
        let l=a,r=b
        // For a long, oblique reach the axial estimate can put the
        // nearest ray below the sill. The same interpolation fraction
        // also equals wall lateral / target lateral. Bound it using
        // the whole lateral span when that span excludes zero.
        if(d>=end||d<=start){
          const high=(eye.y-f.bottom)/drop,low=(eye.y-f.top)/drop
          if(lateralMin>0){
            if(d>=end)r=Math.min(r,lateralMin*high)
            if(d<=start)l=Math.max(l,lateralMax*low)
          }else if(lateralMax<0){
            if(d>=end)l=Math.max(l,lateralMax*high)
            if(d<=start)r=Math.min(r,lateralMin*low)
          }else continue
          if(l>=r)continue
        }
        u=l/d;w=r/d
      }else{
        // For a perpendicular face the lateral distance is constant.
        // Its ratio to the target lateral coordinate can independently
        // prove the upper or lower height bound, even on a long bank.
        const side=offset<0?1:-1
        const min=side>0?lateralMin:-lateralMax,max=side>0?lateralMax:-lateralMin
        const depth=Math.abs(offset)
        const below=min>0&&depth*drop>(eye.y-f.top)*max
        const above=min>0&&depth*drop<(eye.y-f.bottom)*min
        const d0=Math.max(below?guardRadius:start,sign>0?a:-b)
        const d1=Math.min(above?near-.05:end,sign>0?b:-a)
        if(d0>=d1)continue
        u=-offset/d0;w=-offset/d1
      }
      const lo=Math.min(u,w),hi=Math.max(u,w)
      if(hi<=edge||lo>=right)continue
      if(lo>=edge){gaps.push(lo,hi);continue}
      edge=hi
      if(edge>right)break
    }
    // Retain the full span between the first and last uncovered rays,
    // including small gaps. Only trim the two exterior wedges.
    let last=right
    for(let i=0;i<gaps.length&&edge<=last;i+=2){
      const lo=gaps[i],hi=gaps[i+1]
      if(lo<edge&&hi>edge){edge=hi;i=-2}
      else if(hi>last&&lo<last){last=lo;i=-2}
    }
    if(edge<=last){
      if(poly.cut){
        const axis=sign*(alongX?eye.x:eye.z),side=alongX?eye.z:eye.x
        if(edge>left)poly.cut(alongX?-edge*sign:1,alongX?1:-edge*sign,edge*axis-side+.01)
        if(last<right)poly.cut(alongX?last*sign:-1,alongX?-1:last*sign,side-last*axis+.01)
      }
      return false
    }
    stats.riverHidden++
    return true
  }
  function collectScreens(faces,material,e){
    for(let f of faces){
      if(e){
        const c=Math.round(e[0]),s=Math.round(e[8])
        const axis=c||(f.side?-s:s),lateral=c||(f.side?s:-s)
        const side=c?f.side:!f.side
        const origin=side?e[14]:e[12]
        const q=turned[used++]??={}
        q.side=side
        q.normal=axis*f.normal
        q.plane=(side?e[12]:e[14])+axis*f.plane
        q.lo=origin+(lateral>0?f.lo:-f.hi)
        q.hi=origin+(lateral>0?f.hi:-f.lo)
        q.bottom=e[13]+f.bottom
        q.top=e[13]+f.top
        f=q
      }
      const delta=(f.side?eye.x:eye.z)-f.plane
      if(Math.abs(delta)<=guardRadius||material.side===FrontSide&&delta*f.normal<=0||
         f.bottom>=eye.y||f.top<=eye.y&&eye.y<=3)continue
      screens.push(f)
    }
  }
  const room=roomView(),origin=new Vector3(),transform=new Matrix4()
  let active=false
  const wings=[],deferred=[]
  function begin(list){
    wings.length=deferred.length=0
    active=false
    stats.roomHidden=stats.runTests=stats.runHidden=0
    let inside=null,mask=0
    current=null;ready=false;screens.length=0
    planes.length=0
    stats.linked=stats.planes=stats.tested=stats.hidden=stats.scanned=0
    const e=camera.matrixWorld.elements,{x,y,z}=eye.setFromMatrixPosition(camera.matrixWorld)
    const p=camera.projectionMatrix.elements
    if(!stats.enabled||!camera.isPerspectiveCamera||camera.isArrayCamera||p[3]||p[7]||p[11]!==-1||
       p[12]||p[13]||p[15]||p[2]||p[6]||p[1]||p[4]||camera.near<=0||!Number.isFinite(camera.near))return
    // Bound the entire near rectangle, including zoom and off-centre views.
    const guard=camera.near*Math.hypot(1,(1+Math.abs(p[8]))/p[0],(1+Math.abs(p[9]))/p[5])+.1
    guardRadius=guard;current=list
    for(const item of list){
      const {object:o,geometry:g,material:m}=item
      const anchor=roomAnchor(g)
      if(anchor&&!active&&!o.isInstancedMesh&&isWall(item,true)){
        if(!inside){
          origin.setFromMatrixPosition(o.matrixWorld)
          if(anchor.room.side)transform.copy(rotations.get(anchor.room.side)).setPosition(origin)
          else if(anchor.room.halfTurn)transform.makeRotationY(Math.PI).setPosition(origin)
          else transform.makeTranslation(origin.x,origin.y,origin.z)
          if(room.prepare(anchor.room,origin,eye,guard))inside=anchor.room
          else if(anchor.joint&&room.prepare(anchor.joint.room,origin,eye,guard))inside=anchor.joint.room
        }
        const part=inside===anchor.room?anchor:anchor.joint
        if(inside&&inside===part?.room&&o.matrixWorld.equals(transform)){
          mask|=part.bit
          active=mask===(1<<inside.count)-1
        }
      }
      // Preserve the first scan of original baked walls and wings.
      // Loaded house sections and carved wood share the remaining budget.
      if(m.name==='街铺·髹木'||wallMaterial(m.name)&&residentView(o)){
        if(!o.isInstancedMesh&&cardinal(o.matrixWorld.elements)&&isWall(item,true))deferred.push(item)
        continue
      }
      if(!o.isInstancedMesh&&!o.matrixWorld.equals(identity)){
        const a=o.matrixWorld.elements
        if(!wallMaterial(m.name)||!cardinal(a)||!isWall(item,true))continue
        wings.push(item)
        continue
      }
      if(!isWall(item)||!o.isInstancedMesh&&g.boundingBox.distanceToPoint(eye)>reach)continue
      const data=facesFor(g)
      if(!o.isInstancedMesh){
        if(timber(m.name))rank(data.cheeks,m,guard,x,y,z,e[8],e[9],e[10],false,1,0)
        else if(masonry(m.name))
          rank(data.piers,m,guard,x,y,z,e[8],e[9],e[10],false,1,0)
        rank(data.faces,m,guard,x,y,z,e[8],e[9],e[10],false,1,0)
        continue
      }
      if(!data.faces.length)continue
      if(!g.boundingBox)g.computeBoundingBox()
      const a=o.instanceMatrix.array
      for(let k=0;k<o.count*16;k+=16){
        const dx=x-a[k+12],dz=z-a[k+14],dy=y-a[k+13]
        const c=a[k],s=a[k+2]
        // Only unit yaw + translation. Reject skew, mirrored and tilted kits.
        if(!(Math.abs(c*c+s*s-1)<1e-6&&a[k+8]===-s&&a[k+10]===c&&a[k+5]===1&&
             a[k+1]===0&&a[k+4]===0&&a[k+6]===0&&a[k+9]===0&&
             a[k+3]===0&&a[k+7]===0&&a[k+11]===0&&a[k+15]===1))continue
        local.set(c*dx+s*dz,dy,c*dz-s*dx)
        if(g.boundingBox.distanceToPoint(local)>reach)continue
        rank(data.faces,m,guard,local.x,dy,local.z,c*e[8]+s*e[10],e[9],c*e[10]-s*e[8],true,c,s)
      }
    }
    // Reserve discovery priority for baked walls. A large local wing
    // must not exhaust the first frame's scan before the courtyard walls.
    for(const item of deferred)wings.push(item)
    deferred.length=0
    for(const {object:o,geometry:g,material:m} of wings){
      const a=o.matrixWorld.elements
      // Rotate the camera into the wing's local axes. Keep the rejection
      // box in world space, as for instanced street fronts below.
      const c=a[0],s=a[2],dx=x-a[12],dz=z-a[14]
      local.set(c*dx+s*dz,y-a[13],c*dz-s*dx)
      if(g.boundingBox.distanceToPoint(local)>reach)continue
      const data=facesFor(g)
      if(masonry(m.name)||timber(m.name))
        rank(timber(m.name)?data.cheeks:data.piers,m,guard,local.x,local.y,local.z,
          c*e[8]+s*e[10],e[9],c*e[10]-s*e[8],true,c,s)
      rank(data.faces,m,guard,local.x,local.y,local.z,
        c*e[8]+s*e[10],e[9],c*e[10]-s*e[8],true,c,s)
    }
    wings.length=0
    stats.planes=planes.length
    linkWalls()
    if(planes.length>=5)sectors.rebuild(planes)
    stats.linked=planes.length-stats.planes
  }
  // Called from visiblePrefix only after its frustum/transform checks.
  // Streaming may change the last visible instance every frame. Keep IDs
  // and order intact by shortening only the already tested suffix.
  // A large block can straddle two projected walls, or extend beyond the
  // frustum on one side. Reject only if every sub-box is independently
  // hidden. Split the longest axis and stop at the first exposed piece.
  function partition(box,frustum,levels){
    if(!frustum.intersectsBox(box)||behindWall(box))return true
    if(!levels)return false
    const {min,max}=box
    const x=max.x-min.x,y=max.y-min.y,z=max.z-min.z
    const axis=x>=z&&x>=y?'x':y>=z?'y':'z'
    const a=min[axis],b=max[axis]
    if(b-a<2)return false
    max[axis]=(a+b)*.5
    const low=partition(box,frustum,levels-1)
    max[axis]=b
    if(!low)return false
    min[axis]=(a+b)*.5
    const high=partition(box,frustum,levels-1)
    min[axis]=a
    return high
  }
  // A merged draw may wrap around a courtyard. Its large bounding box
  // includes the empty entrance even when the two wings are behind walls.
  // Only identity batches have run bounds in the same space as the planes.
  const part=new Box3()
  function hiddenRuns(o,m,frustum){
    if(o.isInstancedMesh||m.positionNode||m.vertexNode||m.displacementMap||o.matrixAutoUpdate||
       !viewSelections.has(o)||!o.matrixWorld.equals(identity)||o.geometry.isInstancedBufferGeometry)return false
    const boxes=cachedRuns(o.geometry)
    if(!boxes||boxes.length<2||stats.runTests+boxes.length>4096)return false
    for(let i=0;i<boxes.length;i++){
      stats.runTests++
      if(!boxes.intersects(i,frustum,.05))continue
      boxes.read(i,part).expandByScalar(.05)
      if(!behindWall(part))return false
    }
    stats.runHidden++
    return true
  }
  function rejects(c,o,m,box,frustum){
    if((!planes.length&&!active)||c!==camera||!sharedSurfaces.has(m)||m.polygonOffset||
       !m.depthTest||m.depthFunc!==LessEqualDepth||m.depthNode||m.transparent||!(fixedGroups.get(o.parent)?.ready||
         !m.positionNode&&!m.vertexNode&&!m.displacementMap&&rigidHull(o)))return false
    stats.tested++
    if(active&&room.hidden(box))stats.roomHidden++
    else if(frustum&&planes.length&&o.geometry?.index?.count>=2304){
      // visiblePrefix supplies a fresh world box per live instance.
      // Bound the extra tests on long instance lists. Never reorder the
      // prefix, even if individual instances in the middle are occluded.
      if(!partition(box,frustum,o.isInstancedMesh?3:4)&&!hiddenRuns(o,m,frustum))return false
    }else if(!behindWall(box))return false
    stats.hidden++
    return true
  }
  function end(){active=false;planes.length=0;current=null;screens.length=0}
  return {begin,rejects,hidesWater,end,stats}
}
