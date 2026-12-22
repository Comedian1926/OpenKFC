// Reserve the embankment before subdividing land. Offsets are measured
// perpendicular to each historical map line, never from a tile boundary.
import {channels,walls,contains,circuit,distance,nearWater,portals} from './plan.js'
import {lineIndex} from './lineIndex.js'
import {parcelFrame} from './bearing.js'
const guides=[]
function guide(name,a,b,offset,wall=false){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
  if(len<175&&Math.max(Math.abs(a[0]),Math.abs(a[1]))<700)return
  const u=dx/len,v=dz/len
  const theta=Math.atan2(v,u),quarter=Math.round(theta/(Math.PI/2))
  const angle=theta-quarter*Math.PI/2
  guides.push({name,line:[...a,...b],x:a[0],z:a[1],u,v,len,offset,angle,wall})
}
for(const [name,w,path] of channels)
  for(let k=1;k<path.length;k++)guide(name,path[k-1],path[k],w+4.6)
for(const w of walls)if(!w.ring)guide('城根',[w.x,w.z],w.point(w.len),16.8,true)

// Consecutive reaches meet at the intersection of their offset lines.
// This also bevels the towpath around the two bends of the outer walls.
for(const g of guides){
  const next=guides.find(q=>q.name===g.name&&q.x===g.line[2]&&q.z===g.line[3])
  if(next){
    const setback=g.offset*(g.u*next.v-g.v*next.u)/(1+g.u*next.u+g.v*next.v)
    g.end=setback
    next.start=setback
  }
}
const nearbyGuides=lineIndex(guides,g=>g.line)
export function waterfront(i,j){
  const x=(i+.5)*144,z=(j+.5)*144
  let nearest,limit=117
  for(const g of nearbyGuides(x,z)){
    const r=distance(x,z,g.line)
    if(r<limit){limit=r;nearest=g}
  }
  if(!nearest||!nearest.wall&&!contains(circuit,x,z))return
  return parcelFrame(i,j,nearest.angle,nearest)
}

// Liang-Barsky clipping. The mirrored bank in the next page uses the same
// line equation. Split before gates and masonry to avoid walking into them.
export function traceBanks(f,emit,primary=true){
  const g=f.bank,{x,z,u,v,len,offset,wall,name}=g
  for(const sign of wall?[1]:[-1,1]){
    const ox=x-v*sign*offset,oz=z+u*sign*offset
    let a=g.start===undefined?14:g.start*sign,b=len-(g.end===undefined?14:g.end*sign)
    for(const [p,t,mid] of [[ox,u,f.x],[oz,v,f.z]]){
      if(!t){if(Math.abs(p-mid)>72)b=-1;continue}
      const s=(mid-p)/t,d=72/Math.abs(t)
      a=Math.max(a,s-d);b=Math.min(b,s+d)
    }
    if(b<=a+1e-6)continue
    const at=t=>[ox+t*u,oz+t*v]
    const gates=portals.filter(p=>Math.hypot(f.x-p.x,f.z-p.z)<146)
    const barriers=walls.map(w=>[w.x,w.z,...w.point(w.len)]).filter(l=>distance(f.x,f.z,l)<120)
    const clear=([x,z])=>(Math.abs(x)>374||z< -397||z>293)&&contains(circuit,x,z)&&!nearWater(x,z)&&
      barriers.every(l=>distance(x,z,l)>10)&&gates.every(p=>Math.hypot(p.x-x,p.z-z)>25)
    const [l,k]=f.local(...at(a)),[r,h]=f.local(...at(b))
    const wide=Math.abs(r-l)>Math.abs(h-k)
    const land=sign*(wide?Math.sign(r-l):Math.sign(k-h))
    function piece(start,end){
      if(end-start<1e-5)return
      const [x,z]=f.local(...at(start)),[p,q]=f.local(...at(end))
      emit(x,z,wide?p:x,wide?z:q,wall?3.4:4.2,{bank:name,land})
      if(!primary)return
      // Stagger side streets on opposite banks. End at a yard, main road
      // or the next plot's setback, never against the far bank or a gate.
      const period=wall?61:53
      for(let t=Math.floor(start/period)*period+(sign>0?9:34);t<end-6;t+=period){
        if(t<start+6)continue
        const [cx,cz]=f.local(...at(t)),depth=28+Math.sin(t*3.74)*9+13
        const dx=wide?0:land,dz=wide?land:0
        let run=0
        while(run<depth){
          const a=cx+dx*(run+1),b=cz+dz*(run+1)
          if(!f.inside(a,b,3,3)||!clear(f.world(a,b)))break
          run++
        }
        if(run>=15)emit(cx,cz,cx+dx*run,cz+dz*run,2.86,{branch:name})
      }
    }
    // Intersect the actual gate buffer, including short remnants at a
    // seam. Metre sampling alone could drop an entire end of a path.
    const ranges=[]
    for(const p of gates){
      const dx=p.x-ox,dz=p.z-oz,n=dx*v-dz*u
      if(Math.abs(n)>=25)continue
      const mid=dx*u+dz*v,h=Math.sqrt(625-n*n)
      ranges.push([mid-h,mid+h])
    }
    let cursor=a
    function trace(a,b){
      if(b-a<1e-6)return
      const n=Math.ceil(b-a),step=(b-a)/n
      let start=null
      for(let k=0;k<n;k++){
        const t=a+k*step
        if(clear(at(t+step/2)))start??=t
        else if(start!==null){piece(start,t);start=null}
      }
      if(start!==null)piece(start,b)
    }
    for(const [from,to] of ranges.sort((a,b)=>a[0]-b[0])){
      trace(cursor,Math.min(from,b))
      cursor=Math.max(cursor,to)
    }
    trace(cursor,b)
  }
}

// A single page can contain a bend, or the meeting of river and wall.
// Keep the secondary route even when the housing faces the primary one.
export function connectors(frame){
  const list=[]
  for(const g of nearbyGuides(frame.x,frame.z)){
    if(g===frame.bank||distance(frame.x,frame.z,g.line)>124)continue
    const other=parcelFrame(frame.i,frame.j,g.angle,g)
    traceBanks(other,(a,b,c,d,width,extra)=>{
      const ends=[...other.world(a,b),...other.world(c,d)].map(v=>Math.abs(v-Math.round(v))<1e-8?Math.round(v):v)
      list.push(other.orient({...extra,x:(a+c)/2,z:(b+d)/2,w:Math.abs(c-a)/2,d:Math.abs(d-b)/2,
        ends,width,connector:true}))
    },false)
  }
  return list
}

// Shops share a landing for a few bays. A cross gap or a forecourt is
// left for an entrance to a deeper courtyard, or a tree and a landing.
export function waterfrontRow(paths,forms,random,add){
  for(const l of paths){
    if(!l.bank)continue
    const {land,bank}=l,vertical=!l.w,half=l.w+l.d
    const sign=land,side=vertical?(sign<0?1:3):(sign<0?0:2)
    const business=bank==='五丈河'||bank==='汴河'
    let t=-half+random()*4
    while(t<half-5){
      const count=1+Math.floor(random()*3)
      const choices=bank==='城根'?[2,0,14,15,2]:business?[7,8,9,11,1,7,11]:[11,0,1,15,7,2]
      const rebate=l.width/2+3.4+random()*1.87
      for(let k=0;k<count&&t<half-4;k++){
        const type=choices[Math.floor(random()*choices.length)]
        const [w,d]=forms[type],mid=t+w/2
        const cross=sign*(rebate+d/2+random()*.58)
        const placed=add(l.x+(vertical?cross:mid),l.z+(vertical?mid:cross),type,side,
          [7,8,9,11].includes(type)?'street':'terrace')
        t+=placed?w+2.44+random():3.9
      }
      t+=random()<.32?26+random()*12:4+random()*5
    }
  }
}
