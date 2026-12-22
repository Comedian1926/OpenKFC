import {fixedRegions} from './fixedRegions.js'
import {Vector3} from 'three'
import {datum} from '../capital/relief.js'
import {flat,extents} from '../capital/bearing.js'
import {top} from '../travel.js'

// Record light positions while the kit hierarchy is intact. A mesh can
// be merged, instanced, or hidden by a distance switch without losing its
// lamps. Keep one owner per mark, including on a scrolling atlas seam.
export function fixedLight(){
  const buckets=new Map(),point=new Vector3()
  const page=x=>Math.floor(x/64)
  let margin=0
  function insert(item){
    const key=page(item.x)*1024+page(item.z)
    if(!buckets.has(key))buckets.set(key,[])
    buckets.get(key).push(item)
    margin=Math.max(margin,item.rx,item.rz)
  }
  function lamp(x,z,height,size){
    if(height>0&&height<12)insert({x,z,rx:5,rz:5,height,size})
  }
  const regions=fixedRegions()
  function collect(solid,...groups){
    const first=solid.length,starts=groups.map(g=>g.children.length)
    return ()=>{
      for(let k=first;k<solid.length;k++){
        const o=solid[k]
        if(!o.roof)continue
        const [rx,rz]=extents(o.w,o.d,o.axis)
        insert({x:o.x,z:o.z,rx,rz,roof:o})
      }
      for(let i=0;i<groups.length;i++)for(const group of groups[i].children.slice(starts[i])){
        group.traverse(o=>{
          if(!o.userData.lamps)return
          o.updateWorldMatrix(true,false)
          for(const [u,h,v,size] of o.userData.lamps){
            const {x,y,z}=point.set(u,h,v).applyMatrix4(o.matrixWorld)
            const height=y-datum(x,z)
            lamp(x,z,height,size)
          }
        })
      }
    }
  }
  function paint(data,n,cx,cz,clip){
    const {left,top:row,right,bottom}=clip
    const x0=cx-n/4,z0=cz-n/4
    regions.paint(data,n,x0,z0,clip)
    const i1=page(x0+right/2+margin),j1=page(z0+bottom/2+margin)
    for(let i=page(x0+left/2-margin);i<=i1;i++)for(let j=page(z0+row/2-margin);j<=j1;j++){
      const batch=buckets.get(i*1024+j)
      if(!batch)continue
      for(const {x,z,rx,rz,roof:o,height,size} of batch){
        const u=x-x0,v=z-z0
        const l=Math.max(left,Math.floor(2*(u-rx))),r=Math.min(right,Math.ceil(2*(u+rx)))
        const a=Math.max(row,Math.floor(2*(v-rz))),b=Math.min(bottom,Math.ceil(2*(v+rz)))
        if(l>=r||a>=b)continue
        const [c,s]=o?.axis??flat,level=Math.floor(height/4)
        for(let m=a;m<b;m++)for(let t=l;t<r;t++){
          const dx=t*.5+.25-u,dz=m*.5+.25-v,k=4*(m*n+t)
          if(o){
            const du=Math.abs(dx*c+dz*s),dv=Math.abs(dz*c-dx*s)
            if(du>o.w||dv>o.d)continue
            const collar=o.roof.collar
            if(collar&&du<collar[0]&&dv<collar[1])continue
            const y=top(o,x+dx,z+dz)+(o.shift??0)
            data[k+2]=Math.min(255,Math.max(data[k+2],Math.round(y*10)))
          }else{
            // Reuse the three existing directional window bands. Never
            // project upstairs lights onto the road or through a loft floor.
            const d=dx*dx+dz*dz
            if(d>=24)continue
            const flux=Math.min(255,Math.round(206*size*(1-d/24)**2/(1+.22*d)))
            const p=k+4*n*n*(1+level)
            if(flux<=data[p+3])continue
            data[p]=Math.round(128-25*dx)
            data[p+1]=Math.round(128-25*dz)
            data[p+2]=Math.min(255,Math.round((height-level*4)*64))
            data[p+3]=flux
          }
        }
      }
    }
  }
  return {collect,paint,lamp,opening:regions.opening}
}
