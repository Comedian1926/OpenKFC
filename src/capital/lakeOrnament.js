import {meshWriter} from '../architecture/mesh.js'
import {lakeModules} from './lakeOrnamentData.js'
import {lakeLots} from './jinmingPlan.js'
import {courtPoint,lakeCourtLots} from './lakeCourtPlan.js'
import {yawOf} from './bearing.js'
import {datum} from './relief.js'

// The GLBs remain standalone parts libraries. Expand the matching sections
// directly into the existing material batches, reversing the left winding.
function carve(m,[palette,encoded],post){
  const colors=palette.map(key=>{
    const [slot,tint]=key.split('.')
    return [slot,parseInt(tint,16)]
  })
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
  const data=new DataView(bytes.buffer)
  let cursor=0
  function metre(){
    const v=data.getInt16(cursor,true)
    cursor+=2
    return v/1000
  }
  const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
  while(cursor<bytes.length){
    const [slot,tint]=colors[bytes[cursor++]]
    const n=bytes[cursor++],rows=bytes[cursor++]
    const points=Array.from({length:n*rows},()=>[post+metre(),metre(),metre()])
    for(const sign of [1,-1]){
      if(sign<0)for(const p of points)p[0]*=-1
      let v=0
      for(let k=0;k<(rows-1)*n;k+=n){
        let h=0
        for(let j=k;j<k+n;j++)h+=length(points[j],points[j+n])/n
        for(let j=0;j<n;j++){
          const a=k+j,b=k+(j+1)%n,w=length(points[a],points[b])
          if(sign>0)m.quad(slot,tint,points[a],points[b],points[b+n],points[a+n],[0,v,w,v+h])
          else m.quad(slot,tint,points[a+n],points[b+n],points[b],points[a],[0,v+h,w,v])
        }
        v+=h
      }
      function cap(i,j,k){
        if(sign<0)[i,k]=[k,i]
        const uv=[i,j,k,k].flatMap(index=>{
          const a=index%n*2*Math.PI/n
          return [.14*Math.cos(a),.14*Math.sin(a)]
        })
        m.quad(slot,tint,points[i],points[j],points[k],points[k],uv)
      }
      const end=n*(rows-1)
      for(let j=1;j<n-1;j++){
        cap(0,j+1,j)
        cap(end,end+j,end+j+1)
      }
    }
  }
}

// The original water hall and gardens retain all collision and lamp anchors.
export function lakeOrnament(scene,art,low,solid){
  const hall=lakeLots.find(l=>l.name==='临池水殿')
  const runs=[]
  function mount(l,kind,title,y,detail,range){
    const court=kind==='oars'
    const [x,z]=court?courtPoint(l,0,l.d/2):[l.x,l.z]
    const groups=lakeModules.map((kit,lod)=>{
      const m=meshWriter(art)
      if(kind==='boats'){
        // Both faces share a draw per finish, outside the old diagonal braces.
        for(const s of [1,-1]){
          m.face(s===1?0:2,0,s*l.d/2)
          carve(m,kit.boats,0)
        }
      }else carve(m,kit[kind],court?l.w/(2*l.bays):0)
      const group=m.finish(l.name+'·'+title+(lod?'·远景':''))
      group.position.set(x,y,z)
      if(court)group.rotation.y=yawOf(l)
      group.userData={owner:l.id,kind,lod}
      group.visible=false
      for(const mesh of group.children)mesh.castShadow=false
      scene.add(group)
      return group
    })
    runs.push({groups,x,y,z,detail,range,kind})
  }
  // Match viewingStand/colonnade and the lower arris of lakeCourtKit.
  mount(hall,'carp','双鲤跃浪',8.84+4.05,low?30:53,low?175:286)
  mount(hall,'boats','龙舟雀替',8.84-.72-.115/2,low?15:26,low?56:95)
  for(const l of lakeCourtLots)if(l.id==='lake-court/reeds/race'||l.id==='lake-court/finish/watch')
    mount(l,'oars','拨浪桨',datum(l.x,l.z)+l.h-.58-.105/2,low?10:20,low?46:78)

  return (p,zoom=1)=>{
    const k=Math.min(1.75,Math.max(.85,zoom))
    for(const {groups:[near,far],x,y,z,detail,range,kind} of runs){
      const dx=Math.abs(p.x-x),dz=Math.abs(p.z-z)
      const d=Math.hypot(kind==='carp'?dx-15.56:dx,(p.y??0)-y,kind==='boats'?dz-hall.d/2:dz)
      near.visible=d<detail*k+(near.visible?3:0)
      far.visible=!near.visible&&d<range*k
    }
  }
}
