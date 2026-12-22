import {meshWriter} from '../architecture/mesh.js'
import {starModules} from '../architecture/starGalleryData.js'
import {taoCourtLots,taoPoint} from './taoCourtPlan.js'
import {datum} from './relief.js'

// Expand the Blender sections once per type. The GLBs remain independent
// handoff assets. Repeated bays share this template and a draw per finish
// within each stretch of the arcade.
function sections([palette,encoded]){
  const colors=palette.map(key=>{
    const [slot,tint]=key.split('.')
    return [slot,parseInt(tint,16)]
  })
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
  const data=new DataView(bytes.buffer),faces=[]
  let cursor=0
  function metre(){
    const v=data.getInt16(cursor,true)
    cursor+=2
    return v/1000
  }
  const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
  while(cursor<bytes.length){
    const [slot,color]=colors[bytes[cursor++]]
    const n=bytes[cursor++],rows=bytes[cursor++],pair=bytes[cursor++]
    const points=Array.from({length:n*rows},()=>[metre(),metre(),metre()])
    for(let side=0;side<=pair;side++){
      const p=side?points.map(([x,y,z])=>[-x,y,z]):points
      function face(a,b,c,d,row=0){
        const w=slot==='beamPaint'?1:length(a,b)
        const h=slot==='beamPaint'?1/(rows-1):length(a,d??c)
        const v=slot==='beamPaint'?row*h:0
        if(!side)faces.push([slot,color,a,b,c,d??c,[0,v,w,v+h]])
        else if(d)faces.push([slot,color,d,c,b,a,[0,v+h,w,v]])
        else faces.push([slot,color,c,b,a,a,[w,h,w,0,0,0,0,0]])
      }
      for(let k=0;k<rows-1;k++)for(let j=0;j<n;j++){
        const a=k*n+j,b=k*n+(j+1)%n
        face(p[a],p[b],p[b+n],p[a+n],k)
      }
      const end=(rows-1)*n
      for(let j=1;j<n-1;j++){
        face(p[0],p[j+1],p[j])
        face(p[end],p[end+j],p[end+j+1])
      }
    }
  }
  return faces
}

// The original posts, beam and ridge own all contacts. Nothing is added
// to the floor, stairs, door field, existing lamps or rear chart wall.
export function starGallery(scene,art,low,solid){
  const gallery=taoCourtLots.find(l=>l.key==='stars')
  const tower=taoCourtLots.find(l=>l.key==='sky')
  const runs=[]
  function mount(l,start,end){
    const ridge=l===tower
    const u=ridge?0:(start+end-l.bays)*l.pitch/2
    const [x,z]=taoPoint(l,u,ridge?0:l.d/2)
    // Match the upper lantern and its second pitch in taoCourtKits.
    const y=datum(l.x,l.z)+l.roof.eave+(ridge?l.roof.rise+1.91+3.88:-.52)
    const r=ridge?4.3:(end-start)*l.pitch/2
    runs.push({l,start,end,u,x,y,z,r,ridge,groups:[]})
  }
  // Split at posts, never across a door or a pair of scrolls.
  mount(gallery,0,6)
  mount(gallery,6,11)
  mount(gallery,11,gallery.bays)
  mount(tower,0,1)
  for(const [lod,modules] of starModules.entries()){
    const kit=Object.fromEntries(Object.entries(modules).map(([k,v])=>[k,sections(v)]))
    for(const {l,start,end,u,x,y,z,ridge,groups} of runs){
      const m=meshWriter(art)
      for(let i=start;i<end;i++){
        const centre=i-(l.bays-1)/2
        const kind=ridge?'plumes':(l.front[i]==='R'||l.front[i]==='P')?'rail':centre===0?'crossing':'door'
        m.face(0,ridge?0:centre*l.pitch-u)
        for(const face of kit[kind])m.quad(...face)
      }
      const group=m.finish((ridge?'候极阁·双翎':'宿廊·承星'+start)+(lod?'·远景':''))
      group.position.set(x,y,z)
      group.rotation.y=l.yaw
      group.userData={owner:l.id,start,end,lod}
      group.visible=false
      for(const mesh of group.children){
        mesh.userData.owner=l.id
        mesh.castShadow=false
      }
      groups.push(group)
      scene.add(group)
    }
  }
  return (p,zoom=1)=>{
    const k=Math.min(1.7,Math.max(.85,zoom))
    for(const {groups:[near,far],r,ridge,x,y,z} of runs){
      const distance=Math.hypot(p.x-x,(p.y??0)-y,p.z-z)-r
      const detail=ridge?(low?27:48):(low?6:15)
      const range=ridge?(low?180:285):(low?54:92)
      near.visible=distance<detail*k+(near.visible?3:0)
      far.visible=!near.visible&&distance<range*k
    }
  }
}
