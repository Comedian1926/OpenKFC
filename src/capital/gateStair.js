import {patrolBench} from './patrolBench.js'
import {publicContacts,publicPlan} from '../architecture/publicHall.js'
import {datum} from './relief.js'
import {meshWriter} from '../architecture/mesh.js'

const red=0x903522,gold=0xb88841,elm=0x925c38,ink=0x48251d,green=0x395b52
const sides=[-1,1]
export function gateStair({x,z,name,w:portalWidth,water,duty,link},axis,w,d,f,top,roof,solid,materials){
  const [u,v]=axis,base=datum(x,z)
  function add(a,b,width,depth,h,min=0,roof=null){
    const i=x+u*a-v*b,j=z+v*a+u*b
    solid.push({x:i,z:j,w:width*.5,d:depth*.5,h,min,axis,shift:base-datum(i,j),roof})
  }
  const plan=publicPlan('','tower',w,d,f,41)
  publicContacts(plan,0,0,{...roof,eave:roof.eave-top},(a,b,w,d,h,min=0,r)=>add(a,b,w,d,h+top,min+top,r?roof:null))
  const m=materials?meshWriter(materials):null
  if(duty)patrolBench(duty,m,add,top+.24)
  const n=Math.ceil(top/.41),rise=top/(2*n),run=.286,length=run*n
  const start=Math.max(w,water?portalWidth:0)/2+2.42,end=start+length,mid=top/2
  const inner=d/2+2.11,outer=inner+1.92,half=.911
  function slab(a,b,c,e,y,h,color){
    add(a,b,c,e,y,y-h)
    m?.box(a,y-h*.5,b,c,h,e,color)
  }
  function rail(x,z,a,b,y){
    const w=Math.abs(x-a),d=Math.abs(z-b),n=Math.ceil((w+d)/.57)
    const cx=(x+a)/2,cz=(z+b)/2
    add(cx,cz,w||.12,d||.12,y+1.025,y)
    if(!m)return
    for(const h of [.213,1])m.box(cx,y+h,cz,w||.123,.118,d||.123,red)
    for(let i=0;i<=n;i++){
      const r=i%3?.063:.12
      m.beam([x+(a-x)*i/n,y,z+(b-z)*i/n],[x+(a-x)*i/n,y+1,z+(b-z)*i/n],r,r,elm)
    }
  }
  function support(a,b,y){
    add(a,b,.325,.325,y,0)
    if(!m)return
    m.box(a,y/2,b,.287,y,.287,red)
    m.box(a,.216,b,.45,.432,.45,0x999084,'stone')
    m.box(a,y-.453,b,.399,.208,.399,gold)
    for(const s of sides)m.beam([a,y-1.49,b],[a+s*1.205,y-.252,b],.17,.19,ink)
  }
  // Short deck above the city side of the portal. Keep all columns
  // beyond the carriageway, including the projecting lintel supports.
  const left=-2.51,lip=inner+half
  slab((start+left)/2,(lip+d/2)/2,start-left,lip-d/2,top,.29,elm)
  rail(left,lip,start,lip,top)
  rail(left,d/2,left,link?inner-half:lip,top)
  rail(w/2,d/2,start,d/2,top)
  rail(start,d/2,start,inner-half,top)
  m?.box((start+left)/2,top-.37,lip-.132,start-left,.249,.285,green)
  for(const x of [water?start-1.89:w/2-.33,start-.255])support(x,lip-.27,top)
  const finish=end+1.98
  slab(end+.99,(outer+inner)/2,1.98,outer-inner+2*half,mid,.244,elm)
  rail(end,inner-half,finish,inner-half,mid)
  rail(end,outer+half,finish,outer+half,mid)
  rail(finish,inner-half,finish,outer+half,mid)
  for(const b of [inner-half+.26,outer+half-.26])for(const a of [end+.31,finish-.31])support(a,b,mid)
  for(const s of sides){
    const b=s>0?outer:inner,low=s>0?0:mid,x=s>0?start:end
    for(let j=0;j<n;j++){
      const a=x+s*run*(j+.5),h=low+(j+1)*rise
      slab(a,b,run,half*2,h,rise,elm)
      m?.box(a-s*(run/2-.009),h-.015,b,.041,.03,half*2,gold)
    }
    for(const a of sides){
      const z=b+half*a
      add(start+length/2,z,length,.12,low+mid+1.06,0)
      if(!m)continue
      for(const h of [-.056,1])m.beam([x,low+h,z],[x+s*length,low+mid+h,z],.137,.156,red,'wood',true)
      for(let j=0;j<=n;j++){
        const p=x+s*run*j,q=low+rise*j
        m.beam([p,q,z],[p,q+1,z],.073,.073,elm)
      }
    }
  }
  return m?.finish(name+'·登城梯')
}
