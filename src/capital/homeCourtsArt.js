import {meshWriter} from '../architecture/mesh.js'
import {forms,roofs} from './compounds.js'
import {threshold,rise} from './familyRooms.js'
import {courtFamilies,courtPlans,courtStructure,homeCourt} from './homeCourts.js'

const oak=0x522e21,elm=0xa26c43,cedar=0x80462c,dark=0x39261f
const signs=[-1,1]

// One wood stream per kit. Overlapping mortises hide the open ends of
// the battens. Solid skirt, translucent-looking light wood and open
// transom are legible from either room, even looking back at the door.
function screen(m,x,z,w,d,y,h){
  const span=Math.max(w,d)
  m.face(w>d?0:3,x,z)
  for(const s of signs)m.box(s*(span/2-.061),y+h/2,0,.122,h,.16,oak)
  m.box(0,y+.45,0,span-.16,.9,.098,cedar)
  m.box(0,y+1.68,0,span-.16,1.56,.062,0xdec195)
  for(const v of [.14,.89,2.46,h-.083])m.box(0,y+v,0,span-.2,.127,.14,oak)
  const n=Math.ceil(span/.46)
  for(let i=1;i<n;i++)m.box((i/n-.5)*(span-.18),y+h/2,0,.039,h-.12,.098,elm)
  for(const v of [1.18,2.17])m.box(0,y+v,0,span-.22,.047,.11,cedar)
  m.face(0)
}

// A boarded lean-to over the window bay. The split porch has a raised
// fascia at the short return, carried by the middle column.
function hood(m,x,z,w,d,top,base,step,fine){
  const front=z+d/2,rear=z-d/2,left=x-w/2,right=x+w/2
  const breaks=step?[left,step,right]:[left,right]
  for(let k=1;k<breaks.length;k++){
    const a=breaks[k-1],b=breaks[k],edge=base+.079+(step&&k===1?.17:0)
    const p=(u,offset=0)=>[u,edge+offset,front],q=(u,offset=0)=>[u,top+offset,rear]
    m.quad('wood',0x695141,p(a),p(b),q(b),q(a),[0,0,(b-a)*.66,.68])
    m.quad('wood',oak,p(b,-.063),p(a,-.063),q(a,-.063),q(b,-.063))
    m.box((a+b)/2,edge-.056,front,b-a,.12,.082,dark)
    if(step&&k===1)m.box((a+b)/2,edge-.156,front-.129,b-a,.21,.149,elm)
    for(const u of [a+.036,b-.036])m.beam(p(u,-.038),q(u,-.038),.071,.107,oak,'wood',true)
    if(step&&k===1){
      const u=step+.036,v=step-.036
      m.quad('wood',cedar,p(u),p(u,-.205),q(u,-.025),q(u,-.025))
      m.quad('wood',cedar,p(v,-.205),p(v),q(v,-.025),q(v,-.025))
    }
    if(!fine)continue
    const n=Math.ceil((b-a)/.36)
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*(b-a)/n
      m.beam(p(u,.008),q(u,.008),.043,.032,elm,'wood',true)
      if(i%2===0)m.beam(p(u,-.115),q(u,-.115),.082,.112,cedar)
    }
  }
}

export function homeCourtModel(art,plan,fine){
  const m=meshWriter(art),form=forms[plan.type]
  courtStructure(plan,form,roofs[plan.type].eave,threshold,rise,(kind,x,z,w,d,top,base)=>{
    const h=top-base,y=(top+base)/2
    if(kind==='screen'){
      if(fine)screen(m,x,z,w,d,base,h)
    }else if(kind==='hood'){
      hood(m,x,z,w,d,top,base,plan.index===2?plan.posts[1]:null,fine)
    }else if(kind==='post'){
      m.box(x,y,z,.16,h,.16,oak)
      if(form[2]===1&&(plan.index===1||plan.index===3))
        m.box(x,top-.097,z-.44,.149,.148,.91,cedar)
      if(!fine)return
      m.box(x,.215,z,w,.26,d,dark)
      m.box(x,.36,z,.204,.046,.204,elm)
      for(const s of signs){
        if(x===(s<0?plan.posts[0]:plan.posts.at(-1)))continue
        m.beam([x,top-.66,z],[x+s*.48,top-.15,z],.091,.128,cedar)
      }
      m.box(x,top-.228,z,.36,.106,.22,elm)
    }else if(kind==='rail'){
      m.box(x,top-.05,z,w,.1,d,elm)
      m.box(x,base+.124,z,w,.19,d-.035,oak)
      const n=Math.ceil(w/(fine?.39:1.1))
      for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),y,z,.067,h-.093,.077,cedar)
      if(fine)for(let i=0;i<n;i++){
        const a=x+w*(i/n-.5),b=a+w/n
        for(const s of signs)m.beam([a,y+s*.236,z],[b,y-s*.236,z],.045,.054,elm)
      }
    }else if(kind==='settle'){
      m.box(x,top-.064,z,w,.128,d,elm)
      for(const s of [-1,0,1])m.box(x+s*(w/2-.17),y-.04,z,.131,h-.08,d-.061,oak)
      if(fine)m.box(x,top-.193,z+.13,w,.151,.069,cedar)
    }else m.box(x,y,z,w,h,d,cedar)
  })
  return m.finish((fine?'里坊·':'远坊·')+plan.id)
}

export function homeCourtKits(art,batch,homes){
  const kits=new Map()
  for(const type of Object.keys(courtFamilies).map(Number)){
    const base=homes.get(type)
    for(const plan of courtPlans(type,forms[type])){
      kits.set(plan,{
        near:base.near.concat(batch(homeCourtModel(art,plan,true),32,true)),
        far:base.far.concat(batch(homeCourtModel(art,plan,false),64,false))
      })
    }
  }
  return lot=>kits.get(homeCourt(lot,forms[lot.type]))
}
