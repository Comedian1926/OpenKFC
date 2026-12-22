import * as T from 'three'
import {inscriptions} from './inscriptions.js'

const stamps=new Map()

// Keep the calligrapher's strokes intact at the face. Widen the shoulder by
// two font units for a narrow bevel. Counterforms have the opposite winding.
function stamp(letter) {
  if(stamps.has(letter))return stamps.get(letter)
  const bounds=new T.Box2()
  const parts=inscriptions[letter].map(shape=>{
    const loops=shape.map(coords=>{
      const loop=[]
      for(let i=0;i<coords.length;i+=2) {
        const p=new T.Vector2(coords[i],coords[i+1])
        bounds.expandByPoint(p)
        loop.push(p)
      }
      return loop
    })
    const faces=T.ShapeUtils.triangulateShape(loops[0],loops.slice(1))
    const points=loops.flat(), edges=[]
    const offsets=[]
    for(const loop of loops) {
      const start=offsets.length, n=loop.length
      loop.forEach((p,i)=>{
        const prev=loop[(i+n-1)%n], next=loop[(i+1)%n]
        const a=p.clone().sub(prev).normalize(), b=next.clone().sub(p).normalize()
        offsets.push(new T.Vector2(a.y+b.y,-a.x-b.x).normalize().multiplyScalar(2.4))
        edges.push([start+i,start+(i+1)%n])
      })
    }
    return {points,offsets,edges,faces}
  })
  const result={parts,center:bounds.getCenter(new T.Vector2()),size:bounds.getSize(new T.Vector2())}
  stamps.set(letter,result)
  return result
}

export function relief(m,letter,x,y,z,advance,h) {
  const {parts,center,size}=stamp(letter)
  const scale=Math.min(.84*advance/size.x,.757*h/size.y,.00095*h)
  const depth=.038*h
  for(const {points,offsets,edges,faces} of parts) {
    const front=points.map(p=>[x+(p.x-center.x)*scale,y+(p.y-center.y)*scale,z+depth])
    const rim=front.map(([u,v],i)=>[u+offsets[i].x*scale,v+offsets[i].y*scale,z+depth-.005*h])
    const base=rim.map(([u,v])=>[u,v,z-.002])
    for(const [i,j] of edges) {
      m.quad('gilt',0x9e642d,base[i],base[j],rim[j],rim[i])
      m.quad('gilt',0xefbd68,rim[i],rim[j],front[j],front[i])
    }
    m.giltFace(front,faces,edges.length)
  }
}
