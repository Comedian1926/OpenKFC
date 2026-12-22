import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {hanging} from '../architecture/shops.js'
import {pagodaQuarterKit} from './pagodaQuarterKits.js'
import {banquetWardPaths} from './banquetWardPlan.js'
import {banquetRooms} from './banquetWardRooms.js'

const jade=0x375552,elm=0x9c673c,oak=0x503025,red=0x903627,gold=0xcfa757
const stone=0x908677,both=[-1,1]

// The upper hall opens onto one cantilever only. Close the opposite open
// bay with a lookout rail, then carry three bays past the front column line.
function terrace(m,n,far,block,l){
  const y=l.deck.at(-1),a=l.grid.at(-2),b=l.d/2,r=1.71
  for(const out of [m,far]){
    out.box(0,y-.103,b+r/2,2*a,.206,r,elm)
    out.box(0,y-.226,b+r,2*a+.32,.32,.23,jade)
    for(const x of l.grid.slice(1,-1)){
      out.box(x,y-.27,b+r/2,.21,.25,r+.37,red)
      out.beam([x,y-1.68,b],[x,y-.35,b+r],.17,.18,oak)
      out.box(x,y+.55,b+r,.15,1.23,.15,red)
    }
  }
  block(0,b+r/2,2*a,r,y,y-.206)
  function rail(x,z,w,d){
    for(const h of [.17,.98])for(const out of [m,far])out.box(x,y+h,z,w+.13,.105,d+.13,red)
    const count=Math.ceil((w+d)/.38)
    for(let i=0;i<=count;i++){
      const u=x+w*(i/count-.5),v=z+d*(i/count-.5)
      n.box(u,y+.58,v,.075,.76,.075,oak)
      if(i%2===0)n.box(u,y+1.07,v,.124,.077,.124,gold)
    }
    block(x,z,w+.15,d+.15,y+1.07,y)
  }
  rail(0,b+r,2*a,0)
  rail(0,-b,l.pitch,0)
  for(const t of both){
    rail(t*a,b+r/2,0,r)
    silkLamp(n,t*a,y-.43,b+r+.14,1.08)
    hanging(n,t*(a+l.pitch/2)/2,y-.43,b+r+.1,a-l.pitch/2-.45,.54,1)
  }
}

export function banquetWardKit(art,l){
  // Reuse the fitted inter-storey openings, gables and landing system.
  const kit=pagodaQuarterKit(art,{...l,rooms:[]})
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  const block=(...entry)=>kit.contacts.push(entry)
  banquetRooms(m,n,block,l)
  if(l.balcony)terrace(m,n,far,block,l)
  if(l.frame==='gate'||l.key==='pass'){
    const b=l.d/2+.3,y=l.h-.78,a=l.pitch/2
    for(const out of [m,far]){
      out.box(0,y,b,l.pitch+.68,.27,.32,jade)
      for(const t of both)out.beam([t*a,y-.69,b],[t*(a-.74),y,b],.145,.14,red)
    }
    n.box(0,y-.115,b+.17,l.pitch+.57,.04,.06,gold)
    for(const t of both)n.box(t*a,y+.22,b,.39,.19,.47,elm)
  }
  for(const [out,group] of [[m,kit.body],[n,kit.detail],[far,kit.shell]]){
    const extra=out.finish(l.name)
    if(extra.userData.lamps)group.userData.lamps=[...group.userData.lamps??[],...extra.userData.lamps]
    if(extra.children.length)group.add(...extra.children)
  }
  return kit
}

function rock(m){
  // Shift each ring independently to leave a low natural window beneath
  // the overhanging crown. Narrow the seam where the two peaks meet.
  function stack(x,z,levels){
    let prev
    for(const [y,r,dx] of levels){
      const row=Array.from({length:9},(_,i)=>{
        const theta=i*Math.PI*2/9,k=r*(.89+.11*Math.sin(17*i+y*3))
        return [x+dx+k*Math.cos(theta),y,z+k*Math.sin(theta)]
      })
      if(prev)for(let i=0;i<9;i++){
        const j=(i+1)%9
        m.quad('stone',[0x61665c,0x78776c,0x555a54][i%3],prev[j],prev[i],row[i],row[j])
      }
      prev=row
    }
  }
  stack(0,0,[[-.16,1.49,0],[.48,1.36,0],[.73,1.04,.1],[.86,0,.12]])
  stack(-.64,.06,[[.35,.66,0],[1.02,.49,-.12],[1.91,.49,.02],[2.48,.79,.41],[3.18,.4,.13],[3.34,0,.26]])
  stack(.64,-.06,[[.34,.71,0],[1.08,.53,.06],[1.64,.4,-.06],[2.15,.68,-.18],[2.6,0,-.37]])
  stack(.03,.68,[[.27,.46,0],[.97,.39,.08],[1.33,0,-.15]])
}

export function courtKit(art,{kind,w,d,h}){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  const contacts=[]
  if(kind==='gate'){
    // The stone shoes sit between the capped ends of the old-style lime
    // wall sections. The lintel is solid only above the passage.
    for(const s of both){
      const x=s*(w/2-.19)
      for(const out of [m,far]){
        out.box(x,.11,0,.36,.48,.42,stone,'stone')
        out.box(x,1.53,0,.22,2.46,.23,red)
        out.box(x,2.69,0,.37,.19,.4,elm)
      }
      for(const y of [.51,2.48])n.box(x,y,0,.265,.076,.267,gold)
      contacts.push([x,0,.36,.42,2.79])
    }
    for(const out of [m,far]){
      out.box(0,2.76,0,w,.23,.31,jade)
      out.box(0,2.91,0,w,.085,d,oak)
      out.box(0,2.99,0,w-.08,.096,.3,0x5b605c,'stone')
    }
    contacts.push([0,0,w,d,h,2.64])
  }else contacts.push([0,0,w,d,h])
  for(const out of [m,far]){
    if(kind==='stone')rock(out)
    if(kind==='well'){
      out.lathe(0,-.17,0,[[.77,0],[.77,.31],[.66,.33],[.69,.8],[.77,.82],[.77,.94],[.49,.94],[.46,.32],[0,.3]],stone,'stone',10)
      for(const s of both)out.box(s*.68,1.57,0,.15,1.9,.16,oak)
      out.box(0,2.38,0,1.58,.16,.19,elm)
      out.box(0,1.83,0,1.56,.16,.16,oak)
    }
    if(kind==='light'){
      out.lathe(0,-.18,0,[[.38,0],[.38,.31],[.24,.5],[.16,.53]],stone,'stone',8)
      out.box(0,1.64,-.19,.17,2.96,.17,red)
      out.box(0,3.03,0,.61,.14,.77,jade)
    }
  }
  if(kind==='light')silkLamp(n,0,2.94,.18,.91)
  if(kind==='well'){
    for(let i=-3;i<=3;i++)n.box(.057*i,1.83,0,.053,.24,.25,elm)
    n.box(0,1,.1,.035,1.63,.035,elm)
    n.lathe(0,.29,0,[[.45,0],[0,0]],jade,'glaze',14)
  }
  return {body:m.finish(kind),detail:n.finish(kind),shell:far.finish(kind),contacts}
}

// Bed actual staggered flagstones on the flat central datum. Clip each
// junction against already laid runs to avoid coplanar faces at turns.
export function* pavedRuns(art){
  const laid=[]
  for(const l of banquetWardPaths){
    const [x,z,a,b,width]=l,side=l.side,m=meshWriter(art),far=meshWriter(art)
    const u=(x+a)/2,v=(z+b)/2,len=Math.hypot(a-x,b-z)
    let cuts=[[-len/2,len/2,-width/2,width/2]]
    for(const [cx,cz,w,d] of laid){
      const i=side?v-cz:cx-u,j=side?cx-u:cz-v,dx=side?d:w,dz=side?w:d
      cuts=cuts.flatMap(([s,t,p,q])=>{
        const start=Math.max(s,i-dx),end=Math.min(t,i+dx),lo=Math.max(p,j-dz),hi=Math.min(q,j+dz)
        if(start>=end||lo>=hi)return [[s,t,p,q]]
        return [[s,start,p,q],[end,t,p,q],[start,end,p,lo],[start,end,hi,q]]
          .filter(([s,t,p,q])=>t-s>.042&&q-p>.042)
      })
    }
    if(!cuts.length)continue
    laid.push([u,v,side?width/2:len/2,side?len/2:width/2])
    for(const [s,t,p,q] of cuts){
      far.box((s+t)/2,-.026,(p+q)/2,t-s,.1,q-p,stone,'stone')
      const n=Math.ceil((t-s)/.87),rows=Math.ceil((q-p)/.58)
      for(let j=0;j<rows;j++)for(let i=0;i<n+j%2;i++){
        const k=n+j%2
        m.box(s+(i+.5)*(t-s)/k,-.026,p+(j+.5)*(q-p)/rows,
          (t-s)/k-.013,.1,(q-p)/rows-.014,[0x999285,0x898579,0xa29a89][(i+j)%3],'stone')
      }
    }
    yield [{id:l.id,x:u,z:v,w:len,d:width,h:.024,side,yaw:side*Math.PI/2},
      {body:m.finish('席巷·石板'),detail:meshWriter(art).finish('石板'),shell:far.finish('席巷'),contacts:[[0,0,len,width,.024]]}]
  }
}
