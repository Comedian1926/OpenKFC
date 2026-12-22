import {savedWalk} from './alleys.js'
import {facing} from './bearing.js'
import {forms,roofs,span} from './compounds.js'
import {familyHome,homeStations} from './familyRooms.js'
import {homeRange} from './homeRanges.js'
import {openings} from './joinery.js'
import {contains,inner,circuit,palace} from './plan.js'
import {addressKey} from './trades.js'

// Only the seeded, single-storey street row. Back shops, service wings,
// walled courts, manually dressed ranges and the protected walks keep
// their own joinery. An existing courtBay keeps its entire outer frame.
export const laneTypes=[0,2,5,14,18,21]
export const porchNames=['斜托披板','出椽腰枋','人字窗厦','连檐挂落']
const cm=v=>Math.round(v*100)
export function laneCandidate(o){
  if(o.group!=='terrace'||!laneTypes.includes(o.type)||!familyHome(o)||o.supply||o.guard||
    o.yard||o.service||o.stand||o.edgeOrigin||o.northOrigin||o.passage||o.rearAccess||homeRange(o))return false
  const {x,z}=o
  return !savedWalk(Math.floor(x/span),Math.floor(z/span))&&contains(circuit,x,z)&&!contains(palace,x,z)
}

// The aperture recipe includes the short high windows. Leave the entire
// old doorway (including the widest projecting hood) on the other side
// of the jamb. The outer end of the crossbeam may pass the wall corner
// but stays inside the original roof plate in both axes.
export function porchGrid(type){
  const [w,d]=forms[type],roof=roofs[type],windows=[]
  let door
  openings(type,forms,(part,face,x,y,z,width,height)=>{
    if(face)return
    if(part==='door')door=x
    else windows.push({x,y,width,height,sill:y-.672*height-.065})
  })
  const pitch=w/(windows.length+1),end=door<0?1:-1
  const posts=windows.map(p=>p.x-pitch/2)
  posts.push(windows.at(-1).x+pitch/2)
  posts[0]+=end>0?.256:.163
  posts[posts.length-1]-=end>0?.163:.256
  return {type,door,end,posts,windows,b:d/2,a:w/2,depth:roof.hd-d/2-.032}
}

// Use the actual ground-floor station as a household cue. The inner
// wards favour more elaborate joinery, the outer lanes exposed framing.
// This is an art direction weight, not a measure of historical income.
export function porchChoice(o){
  const key=addressKey(cm(o.x)/100,cm(o.z)/100)
  const [[work]]=homeStations(o,forms[o.type])
  const city=contains(inner,o.x,o.z)
  const threshold=(city?48:22)+({study:27,bed:9,loom:0,oven:-12}[work]??0)
  const elaborate=(key>>>16)%100<threshold
  const odd=(key^(work==='loom'||work==='study'?1:0))&1
  return {work,city,style:(elaborate?2:0)+odd}
}

// Compare actual parallel front planes. No neighbour fetches, mutation
// of the worker's lots, or dependence on the set visible to the camera.
export function porchSpacing(a,b){
  if(a.side!==b.side)return 0
  const [c,s]=facing(a),dx=b.x-a.x,dz=b.z-a.z
  const along=Math.abs(dx*c-dz*s)
  if(along>34||along<(forms[a.type][0]+forms[b.type][0])/2)return 0
  const cross=dx*s+dz*c+(forms[b.type][1]-forms[a.type][1])/2
  return Math.abs(cross)<=3?along:0
}

export function lanePorchPage(lots){
  const row=lots.filter(laneCandidate)
  // Reserve different pairs at the two ends of a row crossing a page.
  // Sort these first so an interior neighbour can yield to an end house.
  const seam=o=>{
    const u=o.side%2?o.z:o.x,k=Math.floor(u/span)
    return Math.abs(u-(k+.5)*span)>span/2-16?k&1:-1
  }
  row.sort((a,b)=>seam(b)-seam(a)||cm(a.x)-cm(b.x)||cm(a.z)-cm(b.z))
  const result=new Map()
  for(const a of row){
    const {style}=porchChoice(a),edge=seam(a)
    const nearest=[Infinity,Infinity,Infinity,Infinity]
    for(const [b,id] of result){
      const gap=porchSpacing(a,b)
      if(gap)nearest[id]=Math.min(nearest[id],gap)
    }
    // Keep simple/elaborate preference on a tie. At a seam retain one
    // simple and one elaborate option; never trade an immediate repeat
    // for one two or three doors further away.
    const first=edge<0?style:(style&2)|edge
    let choice=first
    for(const other of edge<0?[first^1,first^2,first^3]:[first^2])
      if(nearest[other]>nearest[choice])choice=other
    result.set(a,choice)
  }
  return result
}

// Dimensions are relative to the front wall. Below the mounted clearance
// the new work is applied to that wall, never a new column on the apron.
// Above it the outer cross ties of courtBay 1 and 3 start at 3.069 m.
// Keep the high points of the gables between those ties.
export function porchFrame(grid,style){
  const {posts,windows,end,a}=grid
  // A short gable fits below the old court canopy and its lowest rafters.
  const depth=style===2?.274:grid.depth
  const parts=[]
  const box=(kind,x,y,z,w,h,d)=>parts.push({kind,box:[x,y,z,w,h,d]})
  const beam=(kind,p,q,w,h)=>parts.push({kind,beam:[p,q,w,h]})
  const left=posts[0],right=posts.at(-1)
  const over=[.07,.155,.1,.208][style]
  const l=end<0?-a-over:left-.064,r=end>0?a+over:right+.064
  const x=(l+r)/2,w=r-l
  for(const u of posts){
    box('贴柱',u,1.51,.061,.124,2.85,.144)
    if(style===0||style===2){
      beam('斜撑',[u,2.848,.065],[u,2.914,depth-.055],.093,.067)
    }else{
      box('承托',u,2.789,.086,.158,.152,.141)
      box('挑头',u,2.888,depth/2,.148,.103,depth)
    }
  }
  for(const [i,p] of windows.entries()){
    const u=posts[i],v=posts[i+1],mid=(u+v)/2,len=v-u
    const hi=p.sill,lo=.181
    box('槛枋',mid,hi,.087,len,.103,.127)
    if(style===0){
      for(const s of [-1,1])
        beam('托木',[mid+s*(len/2-.04),lo,.069],[mid+s*len*.246,hi,.069],.09,.103)
    }else{
      box('地栿',mid,lo,.081,len,.135,.107)
      if(style===1){
        box('护壁',mid,(hi+lo)/2,.038,len-.052,hi-lo,.063)
        for(const s of [-1,1])box('束带',mid+s*len*.217,(hi+lo)/2,.09,.083,hi-lo,.077)
      }else if(style===2){
        // Mirrored struts meet at the joint under the king post.
        const h=(hi+lo)/2
        for(const s of [-1,1])for(const t of [-1,1])
          beam('菱撑',[p.x,h+t*(hi-lo)/2,.072],[mid+s*(len/2-.04),h,.072],.087,.081)
      }else{
        const count=Math.ceil(len/.45)
        for(let k=1;k<count;k++)box('短棂',u+k*len/count,(hi+lo)/2,.068,.057,hi-lo,.082)
      }
    }
    if(style===2){
      // Solid two-slope boards with a recessed tie and an exposed ridge end.
      const y=2.929,peak=3.119,z=depth/2
      const start=i?u:l,stop=i===windows.length-1?r:v
      for(const side of [start,stop])
        beam('山板',[side,y,z],[p.x,peak,z],depth,.066)
      box('脊头',p.x,peak-.013,z,.111,.095,depth+.039)
      box('蜀柱',p.x,3.002,depth-.097,.098,.203,.112)
      box('横梁',(start+stop)/2,2.9,depth-.095,stop-start,.1,.119)
    }
  }
  if(style===0){
    box('横梁',x,2.899,depth-.087,w,.094,.119)
    beam('披板',[x,3.001,.01],[x,2.946,depth],w,.068)
  }else if(style===1){
    box('横梁',x,2.914,depth*.55,w,.105,.131)
    const count=Math.ceil((w-.18)/.473)
    for(let k=0;k<=count;k++)
      box('椽头',l+.09+(w-.18)*k/count,2.998,depth/2,.103,.092,depth)
  }else if(style===3){
    box('横梁',x,2.977,depth-.069,w,.097,.114)
    box('檐板',x,3.023,depth/2,w,.052,depth)
    // Open alternating pendants below a continuous eaves board.
    const count=Math.ceil((right-left)/.38)
    for(let k=0;k<count;k++){
      const h=k%2?.082:.129
      box('挂落',left+(right-left)*(k+.5)/count,2.952-h/2,depth-.047,.163,h,.072)
    }
  }
  return parts
}
