import {workshopBed,workshopHorizon} from './workshopBeds.js'
import {workshopCellarBed} from './workshopCellarBed.js'
import {irrigationTile,digField} from './irrigationPlan.js'
import {excavate} from './moatBed.js'
import {fixedLayout} from './fixedLayout.js'
import {viewSelections} from './passBounds.js'
import {pondAt,dig,makeBed,distantBed} from './poolBeds.js'
import {selectViewIndex,restoreViewIndex} from './viewIndex.js'
import * as T from 'three'
import {holes,nearWater} from './plan.js'
import {pitch,half,cells,stride,elevationGrid,plainDatum} from './relief.js'

// The terrain grid is coarser than the narrowest canal. Keep the original
// shoreline vertices and cut only the cells crossed by a bank. In particular,
// never use a mask sampled at cell centres to decide where a canal ends.
function shoreline(){
  const outline=loop=>loop.map(([x,z])=>new T.Vector2(x,-z))
  const edge=outline([[-half,-half],[-half,half],[half,half],[half,-half]])
  const paths=holes.map(outline)
  const faces=T.ShapeUtils.triangulateShape(edge,paths),points=[...edge,...paths.flat()]
  const triangles=faces.map(face=>{
    const p=face.map(i=>[points[i].x,-points[i].y])
    const [a,b,c]=p
    return {p,left:Math.min(a[0],b[0],c[0]),right:Math.max(a[0],b[0],c[0]),
      top:Math.min(a[1],b[1],c[1]),bottom:Math.max(a[1],b[1],c[1])}
  })
  const cut=new Uint8Array(cells*cells)
  for(const path of holes)for(let k=0;k<path.length;k++){
    const [x,z]=path[k],[u,v]=path[(k+1)%path.length]
    const a=u-x,b=v-z,steps=Math.ceil(Math.hypot(a,b)*2/pitch)||1
    for(let t=0;t<=steps;t++){
      const i=Math.floor((x+a*t/steps+half)/pitch),j=Math.floor((z+b*t/steps+half)/pitch)
      for(let l=-1;l<=1;l++)for(let m=-1;m<=1;m++){
        const cx=(i+l+.5)*pitch-half-x,cz=(j+m+.5)*pitch-half-z
        const f=Math.min(1,Math.max(0,(a*cx+b*cz)/(a*a+b*b||1)))
        if((cx-a*f)**2+(cz-b*f)**2<=pitch*pitch*.5+1e-5)cut[(j+m)*cells+i+l]=1
      }
    }
  }
  return {triangles,cut}
}
function clip(loop,d,side,sign){
  const out=[]
  if(!loop.length)return out
  let a=loop[loop.length-1]
  for(const b of loop){
    const within=(b[d]-side)*sign>=0
    if(((a[d]-side)*sign>=0)!==within){
      const y=a[1-d]+(b[1-d]-a[1-d])*(side-a[d])/(b[d]-a[d])
      out.push(d?[y,side]:[side,y])
    }
    if(within)out.push(b)
    a=b
  }
  return out
}
function patch(x,z,triangles,pos,norm,ids){
  for(const {p,left,right,top,bottom} of triangles){
    if(right<=x||left>=x+pitch||bottom<=z||top>=z+pitch)continue
    const loop=clip(clip(clip(clip(p,0,x,1),0,x+pitch,-1),1,z,1),1,z+pitch,-1)
    if(loop.length<3)continue
    const first=pos.length/3
    for(const [u,v] of loop){
      pos.push(u,0,v)
      norm.push(0,1,0)
    }
    for(let k=2;k<loop.length;k++){
      const [a,b]=loop[0],[c,d]=loop[k-1],[e,f]=loop[k]
      if((d-b)*(e-a)-(c-a)*(f-b)>1e-10)ids.push(first,first+k-1,first+k)
    }
  }
}

// Coarsen dry ground only. A 4 x 4 patch keeps every vertex on the
// boundary of a detailed neighbour (including every cut bank and tile
// seam). Share positions and normals, only the index ranges change.
function horizon(n,starts,ids,beds,origin){
  const size=n/4,row=n+1,full=new Uint8Array(size*size)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i
    if(starts[k+1]-starts[k]!==6||ids[starts[k]]!==j*row+i)
      full[(j>>2)*size+(i>>2)]=1
  }
  if(origin)workshopHorizon(origin[0],origin[2],full,size)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const k=j*size+i,a=j*4*row+i*4,c=a+4*row,b=a+4,d=c+4
    if(full[k]){
      for(let t=0;t<4;t++){
        const cell=(4*j+t)*n+4*i
        for(let r=cell;r<cell+4;r++){
          const bed=beds.get(r)
          if(bed)distantBed(bed.tile,bed.first,ids)
          else for(let l=starts[r];l<starts[r+1];l++)ids.push(ids[l])
        }
      }
      continue
    }
    const left=!i||full[k-1],right=i===size-1||full[k+1]
    const up=!j||full[k-size],down=j===size-1||full[k+size]
    if(!left&&!right&&!up&&!down){ids.push(a,c,b,b,c,d);continue}
    // One detailed edge needs only a fan from the opposite corner.
    // Keep the same diagonal as the fully coarse case.
    if(left+right+up+down===1){
      if(left||up){
        if(left)for(let t=a;t<c;t+=row)ids.push(b,t,t+row)
        else for(let t=b;t>a;t--)ids.push(c,t,t-1)
        ids.push(b,c,d)
      }else{
        ids.push(a,c,b)
        if(right)for(let t=d;t>b;t-=row)ids.push(c,t,t-row)
        else for(let t=c;t<d;t++)ids.push(b,t,t+1)
      }
      continue
    }
    const centre=a+2*row+2
    const fan=(x,v,fine)=>{
      const step=fine?1:4
      for(let m=0;m<4;m+=step)ids.push(centre,x+m*v,x+(m+step)*v)
    }
    fan(a,row,left);fan(c,1,down);fan(d,-row,right);fan(b,-1,up)
  }
}

// 13 x 13 independent frustum bounds. Normals use neighbouring tiles too.
// The survey texture uses world x/z, so it needs no separate UV atlas.
export function groundMesh(surface){
  return groundTiles(surface)
}
export function groundTiles(surface,include,workshops=true){
  const land=new T.Group(),n=48,grid=elevationGrid(),{triangles,cut}=shoreline()
  const clip=new T.Matrix4(),frustum=new T.Frustum()
  land.name='东京四水·河岸与原野'
  land.position.y=-.032
  for(let z0=0;z0<cells;z0+=n)for(let x0=0;x0<cells;x0+=n){
    if(include&&!include(x0*pitch-half,z0*pitch-half,n*pitch))continue
    const pos=[],norm=[],ids=[],starts=[],beds=new Map()
    for(let j=z0;j<=z0+n;j++)for(let i=x0;i<=x0+n;i++){
      const k=j*stride+i,x=i*pitch-half,z=j*pitch-half
      pos.push(x,grid[k],z)
      const a=(grid[k-(i>0?1:0)]-grid[k+(i<cells?1:0)])/(2*pitch)
      const b=(grid[k-(j>0?stride:0)]-grid[k+(j<cells?stride:0)])/(2*pitch)
      const scale=1/Math.sqrt(1+a*a+b*b)
      norm.push(a*scale,scale,b*scale)
    }
    for(let j=z0;j<z0+n;j++)for(let i=x0;i<x0+n;i++){
      const k=j*stride+i,x=i*pitch-half,z=j*pitch-half
      starts.push(ids.length)
      if(workshopCellarBed(x,z,pitch,pos,norm,ids))continue
      if(cut[j*cells+i]){
        patch(x,z,triangles,pos,norm,ids)
        excavate(x,z,pitch,pos,norm,ids,starts.at(-1))
        continue
      }
      if(grid[k]===0&&nearWater(x+pitch/2,z+pitch/2))continue
      const field=irrigationTile(x,z),pond=field??pondAt(x,z)
      if(pond){
        const tile=field?digField(field,plainDatum):dig(pond,plainDatum)
        beds.set(starts.length-1,{tile,first:pos.length/3})
        makeBed(tile,pos,norm,ids)
        continue
      }
      const a=(j-z0)*(n+1)+i-x0,b=a+n+1
      ids.push(a,b,a+1,a+1,b,b+1)
      if(workshops)workshopBed(x,z,pos,norm,ids,starts.at(-1))
      excavate(x,z,pitch,pos,norm,ids,starts.at(-1))
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geometry.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
    const detail=ids.length
    starts.push(detail)
    horizon(n,starts,ids,beds,workshops&&pos)
    geometry.setIndex(ids)
    geometry.setDrawRange(0,detail)
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    const mesh=new T.Mesh(geometry,surface)
    mesh.name=land.name
    mesh.receiveShadow=true
    viewSelections.add(mesh)
    mesh.onBeforeRender=(renderer,_scene,camera,g,material)=>{
      if(geometry.boundingBox.distanceToPoint(camera.position)>780)
        geometry.setDrawRange(detail,geometry.index.count-detail)
      if(!renderer||!camera.isPerspectiveCamera||camera.isArrayCamera)return
      clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mesh.matrixWorld)
      frustum.setFromProjectionMatrix(clip,camera.coordinateSystem,camera.reversedDepth)
      selectViewIndex(mesh,renderer,camera,g,material,frustum,true)
    }
    mesh.onAfterRender=()=>{
      restoreViewIndex(geometry)
      geometry.setDrawRange(0,detail)
    }
    land.add(mesh)
  }
  fixedLayout(land,true)
  return land
}
