import {meshWriter} from '../architecture/mesh.js'
import {forms,roofs} from './compounds.js'
import {threshold,rise} from './familyRooms.js'
import {homeRanges,homeRange,rangeStructure} from './homeRanges.js'

const elm=0x936242,oak=0x613923,ink=0x40291d,stone=0x857967
const signs=[-1,1]

// A solid dado and paired lattice faces, visible from both rooms. Keep
// the sill and mullions inside the collision width of the end posts.
function screen(m,x,z,w,d,top,base,finish){
  const along=w>d,span=along?w:d,h=top-base
  m.face(along?0:3,x,z)
  const plaster=finish==='lime'
  m.box(0,base+h/2,0,span-.04,h,.097,plaster?0xccba9e:oak,finish)
  for(const s of signs)m.box(s*(span/2-.056),base+h/2,0,.112,h,.16,ink)
  for(const y of [.24,.94,2.6,h-.16])m.box(0,base+y,0,span-.14,.103,.14,elm)
  if(!plaster){
    const n=Math.ceil(span/1.25),bay=(span-.2)/n
    for(const s of signs){
      for(let i=0;i<n;i++){
        const u=bay*(i-(n-1)/2)
        m.box(u,base+1.77,s*.052,bay-.073,1.59,.014,0xd3bb8e,'paper')
        m.box(u,base+.58,s*.052,bay-.114,.492,.015,elm)
        for(let k=-1;k<=1;k++)m.box(u+k*bay*.225,base+1.77,s*.065,.029,1.62,.028,ink)
        for(const y of [1.26,2.28])m.box(u,base+y,s*.067,bay-.047,.037,.023,oak)
      }
    }
  }
  m.face(0)
}

export function pentRoof(m,x,z,w,d,edge,fine){
  const a=x-w/2,b=x+w/2,lip=z+d/2
  const point=(u,t,h=0)=>[u,edge+(3.46-edge)*t+h,lip-d*t]
  m.quad('tiles',0x606562,point(a,0),point(b,0),point(b,1),point(a,1),[0,0,w*.63,d*.68])
  m.quad('wood',ink,point(b,0,-.07),point(a,0,-.07),point(a,1,-.07),point(b,1,-.07))
  m.box(x,edge-.057,lip,w+.05,.119,.096,ink)
  m.box(x,edge-.136,lip-d+.84,w,.17,.17,oak)
  for(const u of [a,b])m.beam(point(u,0,-.04),point(u,1,-.04),.099,.138,oak,'wood',true)
  if(!fine)return
  const n=Math.ceil(w/.206)
  for(let j=0;j<n;j++){
    const u=a+w*(j+.5)/n
    m.beam(point(u,-.041,.012),point(u,1,.012),.071,.05,0x737571,'tiles',true)
    if(j%2===0)m.beam(point(u,.038,-.106),point(u,1,-.106),.082,.097,elm,'wood',true)
  }
}

// A transverse ridge over the reading bench, with its own king post and
// paired verge boards. Both pitches run back into the main wall plate.
export function readingGable(m,x,z,w,d,edge,fine){
  const front=z+d/2,rear=z-d/2,peak=3.46
  m.box(x,edge-.136,rear+.84,w,.17,.17,oak)
  m.box(x,(peak+edge)/2-.088,front-.1,.136,peak-edge+.14,.131,oak)
  for(const sign of signs){
    const u=x+sign*w/2
    const [a,b]=sign<0?[[u,edge],[x,peak]]:[[x,peak],[u,edge]]
    const point=(p,z,h=0)=>[p[0],p[1]+h,z]
    m.quad('tiles',0x686a61,point(a,front),point(b,front),point(b,rear),point(a,rear),[0,0,w*.32,d*.7])
    m.quad('wood',ink,point(b,front,-.074),point(a,front,-.074),point(a,rear,-.074),point(b,rear,-.074))
    m.beam(point(a,front,-.044),point(b,front,-.044),.14,.139,ink,'wood',true)
    m.box(u,edge-.052,z,.11,.124,d+.08,oak)
    if(!fine)continue
    m.beam([x,peak-.18,front-.1],[x+sign*.87,edge-.127,front-.1],.087,.095,elm)
    for(let j=0;j<5;j++){
      const v=front-d*(j+.5)/5
      m.beam([x,peak+.011,v],[u,edge+.011,v],.072,.06,0x757671,'tiles',true)
    }
  }
  m.box(x,peak+.025,z,.146,.09,d+.17,0x555658,'tiles')
}

export function homeRangeModel(art,plan,fine){
  const m=meshWriter(art),form=forms[plan.type]
  rangeStructure(plan,form,roofs[plan.type].eave,threshold,rise,(kind,x,z,w,d,top,base,finish)=>{
    if(kind==='wall'){
      if(fine)screen(m,x,z,w,d,top,base,finish)
    }else if(kind==='canopy'){
      const canopy=plan.gable?readingGable:pentRoof
      canopy(m,x,z,w,d,base+.22,fine)
    }else if(kind==='post'){
      m.box(x,(top+base)/2,z,.177,top-base,.177,ink)
      if(!fine)return
      m.box(x,.232,z,w,.31,d,stone,'stone')
      m.box(x,.399,z,.231,.058,.231,oak)
      for(const s of signs){
        if(s<0&&x===plan.posts[0]||s>0&&x===plan.posts.at(-1))continue
        m.beam([x,top-.65,z],[x+s*.58,top-.16,z],.109,.128,oak)
      }
      m.box(x,top-.218,z,.34,.101,.231,elm)
    }else if(kind==='lattice'){
      m.box(x,base+.04,z,w,.08,d,elm)
      const n=Math.ceil(w/(fine?.18:.54))
      for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),(base+top)/2,z,.044,top-base,.067,oak)
    }else if(kind==='bench'){
      m.box(x,top-.063,z,w,.126,d,elm)
      m.box(x,top-.17,z,w,.127,d-.12,ink)
      const n=Math.ceil(w/1.24)
      for(let i=0;i<=n;i++)m.box(x+(w-.25)*(i/n-.5),.25,z,.137,.34,.316,oak)
    }else{
      m.box(x,(top+base)/2,z,w,top-base,d,oak)
      // The thread rack has no tiled hood. Tenon it back into the wall plate.
      if(form[2]===1)for(const u of plan.posts)
        m.box(u,top-.12,z-.42,.151,.16,.94,ink)
    }
  })
  return m.finish((fine?'里坊·':'远坊·')+plan.id)
}

// Compose the existing shared wall, stair, illuminated windows and gallery
// batches with just the new bays. Do this once, never on a publication.
export function homeRangeKits(art,batch,homes){
  const kits=new Map()
  for(const plan of homeRanges){
    const base=homes.get(plan.type)
    kits.set(plan,{
      near:base.near.concat(batch(homeRangeModel(art,plan,true),1,true)),
      far:base.far.concat(batch(homeRangeModel(art,plan,false),1,false))
    })
  }
  return lot=>kits.get(homeRange(lot))
}
