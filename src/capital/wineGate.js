import {meshWriter} from '../architecture/mesh.js'
import {gateMeshes,gateLamps} from '../architecture/wineGateData.js'
import {wineStreetLots} from './wineStreetPlan.js'

// The GLBs are independent handoff assets. Expand their shared sections once
// into the city's native batches, without a second loader or texture set.
function tier(art,[palette,packed],name){
  const m=meshWriter(art)
  const colors=palette.map(code=>{
    const [slot,hex]=code.split('.')
    return [slot,parseInt(hex,16)]
  })
  const bytes=Uint8Array.from(atob(packed),c=>c.charCodeAt(0)),data=new DataView(bytes.buffer)
  let cursor=0
  function metre(){
    const mm=data.getInt16(cursor,true)
    cursor+=2
    return mm/1000
  }
  const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
  while(cursor<bytes.length){
    const [layer,color]=colors[bytes[cursor++]]
    const n=bytes[cursor++],rows=bytes[cursor++],pair=bytes[cursor++]
    const p=Array.from({length:n*rows},()=>[metre(),metre(),metre()])
    for(let side=0;side<=pair;side++){
      if(side)for(const v of p)v[0]*=-1
      function face(a,b,c,d,uv){
        if(layer==='tiles'&&d&&Math.abs(a[2]-b[2])>.05&&Math.abs(a[0]-d[0])>.2){
          const q=side?[d,c,b,a]:[a,b,c,d]
          m.quad(layer,color,...q,q.flatMap(([x,,z])=>[x*.71,Math.abs(z-.025)]))
          return
        }
        const [l,t,r,h]=uv??[0,0,length(a,b),length(a,d??c)]
        if(!side)m.quad(layer,color,a,b,c,d??c,[l,t,r,h])
        else if(d)m.quad(layer,color,d,c,b,a,[l,h,r,t])
        else m.quad(layer,color,c,b,a,a,[r,h,r,t,l,t,l,t])
      }
      for(let k=0;k<rows-1;k++)for(let j=0;j<n;j++){
        const a=k*n+j,b=k*n+(j+1)%n
        const uv=layer==='lantern'?[j/n,k/(rows-1),(j+1)/n,(k+1)/(rows-1)]:null
        face(p[a],p[b],p[b+n],p[a+n],uv)
      }
      const end=(rows-1)*n
      for(let i=1;i<n-1;i++){
        face(p[0],p[i+1],p[i])
        face(p[end],p[end+i],p[end+i+1])
      }
    }
  }
  return m.finish(name)
}

// The balcony beam ends at -178.201, and the tree at -174.120 needs
// three metres. Keep the full hood below the old gallery lamps.
export function wineGate(scene,art,low,solid){
  const lot=wineStreetLots.find(l=>l.id==='wine-street/wine')
  const x=lot.x+lot.d/2+lot.projection+.55,z=lot.z
  const main=tier(art,gateMeshes[0],'分酒楼·新酒欢门')
  const far=tier(art,gateMeshes[1],main.name+'·远景')
  for(const g of [main,far]){
    g.position.set(x,0,z)
    g.rotation.y=Math.PI/2
    scene.add(g)
  }
  main.userData={id:lot.id+'/gate',lamps:gateLamps}
  for(const m of far.children)m.castShadow=false
  far.visible=false

  // Half extents, with separate headroom under the centre and side bays.
  const block=(u,w,d,min,h)=>solid.push({x,z:z-u,w:d,d:w,min,h})
  block(0,2.43,.38,2.98,5.27)
  for(const s of [-1,1]){
    block(1.96*s,.29,.29,0,4.46)
    block(3.91*s,.29,.29,0,3.45)
    block(3.24*s,1.27,.38,3.01,4.34)
    block(2.94*s,.247,.247,2.23,3.31)
  }
  return (p,zoom=1)=>{
    const k=Math.max(.85,Math.min(zoom,2))
    const r=Math.hypot(p.x-x,p.z-z,(p.y??0)-3)
    main.visible=r<(low?43:74)*k+(main.visible?6:0)
    far.visible=!main.visible&&r<(low?245:380)*k
  }
}
