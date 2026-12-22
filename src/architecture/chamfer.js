// A closed rectangular beam with a plane cut across each arris. All points
// are evaluated from the same inner box to keep the eight mitres watertight.
export function chamfer(quad,center,dimensions,radius,color,layer){
  const inner=dimensions.map(size=>size*.5-radius)
  const point=(signs,axis)=>center.map((v,k)=>v+signs[k]*(inner[k]+(k===axis?radius:0)))
  for(let axis=0;axis<3;axis++){
    const b=(axis+1)%3,c=(axis+2)%3
    for(const s of [-1,1])for(const t of [-1,1]){
      const signs=[]
      signs[b]=s;signs[c]=t
      signs[axis]=-s*t
      const u=point(signs,b),v=point(signs,c)
      signs[axis]=s*t
      const a=point(signs,b),d=point(signs,c)
      quad(layer,color,u,v,d,a,[0,0,0,radius*1.414,inner[axis],radius*1.414,inner[axis],0])
    }
  }
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    const p=[x,y,z],a=point(p,0),b=point(p,1),c=point(p,2)
    const [u,v]=x*y*z>0?[b,c]:[c,b]
    quad(layer,color,a,u,v,v,[0,0,radius,radius])
  }
}
