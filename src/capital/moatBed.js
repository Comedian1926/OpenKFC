import {moatCell} from './moatPlan.js'

// Split existing ground triangles, preserving both their diagonal and their
// height interpolation. The outer pieces keep the plain, the inner piece
// becomes the bed. No change to the river survey or the address seed.
function divide(poly,[x,z,u,v]){
  const inside=[],outside=[]
  let a=poly.at(-1),da=(a[0]-x)*u+(a[2]-z)*v
  for(const b of poly){
    const db=(b[0]-x)*u+(b[2]-z)*v
    if((da<0)!==(db<0)){
      const t=da/(da-db)
      const p=a.map((value,j)=>value+(b[j]-value)*t)
      outside.push(p)
      inside.push(p)
    }
    ;(db<0?outside:inside).push(b)
    a=b
    da=db
  }
  return [inside,outside]
}

export function excavate(x,z,pitch,pos,norm,ids,start){
  const cx=x+pitch/2,cz=z+pitch/2,runs=moatCell(cx,cz)
  if(!runs)return
  let dry
  const point=i=>[pos[3*i],pos[3*i+1],pos[3*i+2],norm[3*i],norm[3*i+1],norm[3*i+2]]
  function write(poly,drop){
    const first=pos.length/3
    for(const [a,h,b,u,v,w] of poly){
      pos.push(Math.fround(a),h-drop,Math.fround(b))
      norm.push(u,v,w)
    }
    for(let i=2;i<poly.length;i++){
      const j=first*3,k=j+3*i
      const area=(pos[k-1]-pos[j+2])*(pos[k]-pos[j])-(pos[k-3]-pos[j])*(pos[k+2]-pos[j+2])
      if(area>0)ids.push(first,first+i-1,first+i)
    }
  }
  for(const {sides} of runs){
    if(sides.some(([a,b,u,v])=>(cx-a)*u+(cz-b)*v < -pitch/2*(Math.abs(u)+Math.abs(v))))continue
    if(!dry){
      dry=[]
      for(let i=start;i<ids.length;i+=3)dry.push([point(ids[i]),point(ids[i+1]),point(ids[i+2])])
      ids.length=start
    }
    const next=[]
    for(let poly of dry){
      for(const side of sides){
        const [wet,outside]=divide(poly,side)
        if(outside.length>=3)next.push(outside)
        poly=wet
        if(poly.length<3)break
      }
      if(poly.length>=3)write(poly,1.9)
    }
    dry=next
  }
  if(dry)for(const poly of dry)write(poly,0)
}
