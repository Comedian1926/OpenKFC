import {buildCornerWatches} from './cornerWatch.js'
import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {datum} from './relief.js'
import {patrols,riseRun,halfWalk as r,lane} from './patrolPlan.js'

const oak=0x825338,beam=0x543324,pine=0xa67a54,red=0x803523,green=0x34544a
const crest=10.72

// Match the rampart's *interpolated* coping. The terrain grid alone is
// insufficient near the two water gates where the bank drops sharply.
export function coping({sections,portals,point},k){
  const [a,b]=sections.find(([a,b])=>a<=k&&k<=b)
  const lip=t=>datum(...point(portals.find(p=>Math.abs(Math.abs(p.k-t)-p.w/2)<1e-5)?.k??t,0))
  return 9+lip(a)+(lip(b)-lip(a))*(k-a)/(b-a)
}
export function buildWallPatrol(root,props,palette,solid){
  buildCornerWatches(root,props,palette,solid,coping)
  // A single-post walk is always level relative to its watch-house.
  // Ground-dependent ramp ends stay unique. Keep separate culling boxes.
  let prototype
  const skip={face(){},box(){},beam(){}}
  for(const side of patrols.flat())for(const deck of side.decks){
    const {point,u,v,yaw,len}=side,{left,right,first,last,outer:b,piers,id}=deck
    const origin=first?0:last?len:(left+right)/2
    const [x,z]=point(origin,0),base=datum(x,z),axis=[u,v]
    const repeat=piers.length===1&&piers[0].kind==='post'
    const template=repeat&&prototype
    const m=template?skip:meshWriter(palette),n=template?skip:meshWriter(palette)
    const slopeMesh=repeat?meshWriter(palette):m,cleats=repeat?meshWriter(palette):n
    for(const g of [m,n,slopeMesh,cleats])g.face(0,-origin,0)
    function floor(a,e,w,d,h,thickness,slope=0){
      const [x,z]=point(a,e)
      solid.push({x,z,axis,w:w/2,d:d/2,h,min:h-thickness,slope,shift:base-datum(x,z)})
    }
    function rail(a,e,c,f,high=false){
      const l=Math.hypot(c-a,f-e),steps=Math.ceil(l/2.12)
      if(l<.1)return
      const top=high?1.26:1.03
      for(const h of [.24,top])m.beam([a,crest+h,e],[c,crest+h,f],.14,.125,h===top?oak:beam)
      floor((a+c)/2,(e+f)/2,Math.abs(c-a)||.15,Math.abs(e-f)||.15,crest+top+.06,top+.12)
      for(let i=0;i<=steps;i++){
        const x=a+(c-a)*i/steps,z=e+(f-e)*i/steps
        m.box(x,crest+top/2,z,.16,top+.29,.16,high?red:beam)
        n.box(x,crest+top+.14,z,.203,.102,.203,green)
        if(i<steps){
          const s=(c-a)/steps,t=(f-e)/steps
          n.beam([x,crest+.26,z],[x+s,crest+top,t+z],.084,.096,oak)
          if(high)n.beam([x,crest+top,z],[x+s,crest+.26,t+z],.081,.086,oak)
        }
      }
    }
    function slab(a,c,e,f){
      m.box((a+c)/2,crest-.119,(e+f)/2,c-a,.238,f-e,oak)
      floor((a+c)/2,(e+f)/2,c-a,f-e,crest,.46)
      const count=Math.ceil((c-a)/.38)
      for(let i=0;i<count;i++){
        const width=(c-a)/count
        n.box(a+(i+.5)*width,crest,(e+f)/2,width-.012,.025,f-e,i%4?pine:0x936445)
      }
    }

    // One square elbow belongs to the outgoing wall. The incoming
    // walk stops against its edge, including the inner handrail.
    const start=left-r,end=last?right-r:right+r
    slab(start,end,b-r,b+r)
    for(const f of [b-r+.15,b+r-.15])m.box((start+end)/2,crest-.346,f,end-start,.27,.31,beam)
    rail(start,b-r+.08,last?end+2*r:end,b-r+.08,piers.some(p=>p.kind==='water'))
    rail(left+r,b+r-.08,right-r,b+r-.08)
    const bays=Math.ceil((end-start)/3.24)
    for(let i=0;i<bays;i++){
      const a=start+(i+.5)*(end-start)/bays
      if(a<0||a>len)continue
      const gate=piers.find(p=>(p.kind==='gate'||p.kind==='water')&&Math.abs(a-p.k)<p.r-3)
      const bottom=gate?8.21:6.94
      m.box(a,crest-.57,(b-r-3.92)/2,.29,.302,Math.abs(b-r+3.92)+.53,beam)
      m.beam([a,bottom,-4.08],[a,crest-.62,b-r+.5],.25,.294,oak,'wood',true)
      m.box(a,bottom,-4.26,.45,.45,.48,beam)
      n.box(a,crest-.566,b-r-.23,.324,.342,.11,green)
    }
    if(first){
      for(const f of [b,b+1.1]){
        m.beam([f,crest-.54,f],[0,crest-.54,0],.42,.38,beam,'wood',true)
        m.beam([f,crest-.62,f],[-4.16,5.44,-4.16],.38,.414,oak)
      }
    }
    for(const s of [-1,1]){
      if(s<0?first:last)continue
      const a=s<0?left:right,lip=a+s*r,foot=lip+s*riseRun
      const low=coping(side,foot)-base+.02
      slab(a-r,a+r,b+r,lane+r)
      rail(a-s*(r-.08),b+r,a-s*(r-.08),lane+r)
      rail(lip-s*.08,b-r,lip-s*.08,lane-r)
      if(s<0&&deck.link){
        // The inner end of the transverse walk picks up the original
        // stair landing to the left of its lodge. Keep the stairs intact.
        const p=deck.link,j=p.k-2.51,t=a+r,e=6.01,h=.911
        const y=datum(...point(p.k,0))-base+(p.kind==='post'?10.42:9)
        const mid=(y+crest)/2,grade=(y-crest)/(j-t)
        slab(a-r,a+r,lane+r,e+h)
        rail(a-r+.08,lane+r,a-r+.08,e+h)
        rail(a+r-.08,lane+r,a+r-.08,e-h)
        rail(a-r,e+h-.06,a+r,e+h-.06)
        m.beam([t,crest-.12,e],[j,y-.12,e],h*2,.238,oak,'wood',true)
        floor((t+j)/2,e,j-t,h*2,mid,.4+Math.abs(y-crest)/2,grade)
        for(const f of [e-h,e+h]){
          for(const l of [-.27,1])m.beam([t,crest+l,f],[j,y+l,f],.133,.144,beam,'wood',true)
          const count=Math.ceil((j-t)/1.33)
          for(let i=0;i<=count;i++){
            const x=t+(j-t)*i/count
            m.box(x,crest+grade*(x-t)+.48,f,.12,1.17,.12,red)
          }
          floor((t+j)/2,f,j-t,.14,mid+1.06,1.18+Math.abs(y-crest)/2,grade)
        }
        for(const x of [a-.87,a+.87])m.beam([x,6.87,4.14],[x,crest-.25,e+h],.23,.29,beam)
        for(let i=t+1.24;i<j;i+=2.8)m.beam([i,6.48,4.15],[i,crest+grade*(i-t)-.24,e+h],.19,.23,beam)
      }else rail(a-r,lane+r-.08,a+r,lane+r-.08)
      for(const i of [-1,1]){
        m.box(a+i*.9,crest-.33,(b+lane)/2,.23,.26,lane-b,beam)
        slopeMesh.beam([lip,crest-.256,lane+i*1.02],[foot,low-.256,lane+i*1.02],.21,.27,beam)
      }
      const slope=(low-crest)/(s*riseRun)
      slopeMesh.beam([lip,crest-.111,lane],[foot,low-.111,lane],r*2,.213,oak,'wood',true)
      floor((foot+lip)/2,lane,riseRun,r*2,(low+crest)/2,.52,slope)
      for(let i=1;i<=14;i++){
        const t=i/15
        cleats.box(lip+(foot-lip)*t,crest+(low-crest)*t,lane,.086,.048,2*r,pine)
      }
    }

    // The pennants identify staffed gate runs at a distance. Keep the
    // centre line and the gatehouse windows open.
    for(const p of piers)if(p.kind==='water'||p.kind==='gate'){
      for(const s of [-1,1]){
        const a=p.k+s*(p.r-2.1),f=b-r+.08
        m.box(a,crest+2.16,f,.155,5.38,.155,beam)
        m.box(a,crest+4.54,f,1.54,.081,.115,oak)
        for(let i=-1;i<=1;i++)m.box(a+i*.444,crest+3.48,f,.44,i?1.92:2.32,.04,i?p.kind==='water'?green:red:0xb59256,'loom')
      }
    }
    const body=template?template.body.clone():m.finish(id+'·女墙外栈')
    const detail=template?template.detail.clone():n.finish(id+'·栈板与栏花')
    body.name=id+'·女墙外栈'
    detail.name=id+'·栈板与栏花'
    if(repeat){
      if(!prototype)prototype={body,detail}
      for(const mesh of [...body.children,...detail.children])mesh.userData.ownBatch=true
      place(root,slopeMesh.finish(id+'·接坡'),x,base,z,yaw)
      place(props,cleats.finish(id+'·踏条'),x,base,z,yaw)
    }
    place(root,body,x,base,z,yaw)
    place(props,detail,x,base,z,yaw)
  }
}
