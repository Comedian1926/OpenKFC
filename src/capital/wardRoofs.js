import {Int16BufferAttribute} from 'three'
import {rollMaterial} from '../architecture/kiln.js'
import {meshWriter} from '../architecture/mesh.js'
import {gableEnd,ridgeLift} from '../architecture/rooflines.js'
import {families,ridgeEnd,halfDepth as d,halfWidth as w,height as h} from './roofPlan.js'
import {rng} from '../craft.js'
import {facing} from './bearing.js'
import {shopTypes} from './trades.js'

// The opposite shop's eaves can be several metres nearer than its centre.
// Extend the existing tile tier only at high-detail commercial frontages.
export function showRolls(lot,p,r,low,zoom){
  const {hw,hd,eave}=lot.roof
  const range=(low?14:25)*Math.min(zoom,1.4)
  const dy=eave-p.y,limit=range*range-dy*dy
  if(r*r<limit)return true
  if(low||limit<=0||r>range+hw+hd||!shopTypes.has(lot.type))return false
  const [c,s]=facing(lot),x=p.x-lot.x,z=p.z-lot.z
  const u=Math.max(0,Math.abs(x*c-z*s)-hw)
  const v=Math.max(0,Math.abs(x*s+z*c)-hd)
  return u*u+v*v<limit
}

const ash=0x686862,umber=0x472b20,cedar=0x8c5230
export function pitch(f,end,u,t){
  const x=w*(1-(1-f.ratio)*Math.min(1,t/(f.skirt||1)))
  const z=d*(1-t),corner=f.wing*Math.abs(u)**4.5*Math.max(0,1-t/(f.skirt||1))**2
  const y=h*t*(.53+.47*t)+corner+ridgeLift(f,end?x:x*u,w*f.ratio,t)
  return end?[z*u,y,x]:[x*u,y,z]
}
function stations(f,end,fine){
  const rows=fine?8:2
  const knots=Array.from({length:rows+1},(_,i)=>i/rows)
  if(f.skirt>0&&f.skirt<1)knots.push(f.skirt)
  return knots.filter(t=>!end||t<=f.skirt).sort((a,b)=>a-b)
}
const lower=([x,y,z],v)=>[x,y-v,z]

// The cheek stands on the end of the lower pitch. Join the upper
// windboards to its actual sloping outline, including the ridge lift.
function cheek(m,f,fine){
  if(f.gable&&fine){
    gableEnd(m,f,0,w,d,w-6)
    return
  }
  const z=w*f.ratio,foot=pitch(f,false,1,f.skirt)[1]-.09
  const rows=stations(f,false,fine).filter(t=>t>=f.skirt)
  for(const s of [-1,1]){
    const at=(t,delta=0)=>[s*d*(1-t),pitch(f,false,1,t)[1]-.04,z+delta]
    for(let j=1;j<rows.length;j++){
      const a=at(rows[j-1]),b=at(rows[j])
      const [l,r]=s<0?[a,b]:[b,a]
      m.quad(fine?'lime':'stone',f.id===5?0xb7754e:0xd3ba93,[l[0],foot,z],[r[0],foot,z],r,l,
        [l[0]*.5,0,r[0]*.5,0,r[0]*.5,r[1]*.5,l[0]*.5,l[1]*.5])
      if(fine){
        m.beam(at(rows[j-1],.035),at(rows[j],.035),.174,.21,umber)
        m.beam(at(rows[j-1],.082),at(rows[j],.082),.103,.096,0xb9854c)
      }
    }
  }
  const half=d*(1-f.skirt),rise=pitch(f,false,1,1)[1]-foot
  m.panel('stone',0,foot+rise*.32,z+.015,1.35,rise*.41,0x32241b)
  if(!fine)return
  m.box(0,foot+.093,z+.039,half*2,.152,.143,cedar)
  for(let i=-4;i<=4;i++)m.box(i*.164,foot+rise*.32,z+.049,.048,rise*.41,.071,cedar)
  for(const y of [.117,.52])m.box(0,foot+rise*y,z+.054,1.54,.084,.091,umber)
  for(const sign of [-1,1]){
    m.beam([sign*half*.76,foot+.14,z+.071],[sign*.71,foot+rise*.498,z+.071],.084,.092,cedar)
    m.box(.71*sign,foot+.305*rise,z+.05,.104,.48*rise,.124,umber)
  }
  m.box(0,foot+.73*rise,z+.054,.157,.41*rise,.16,umber)
}

export function roofShell(art,f,fine){
  const m=meshWriter(art)
  const spans=fine?[-1,-.88,-.7,-.43,0,.43,.7,.88,1]:[-1,-.66,0,.66,1]
  for(let side=0;side<4;side++){
    const end=side%2,rows=stations(f,end,fine)
    m.face(side)
    if(end&&f.skirt<1)cheek(m,f,fine)
    if(end&&!f.skirt)continue
    for(let i=1;i<spans.length;i++){
      const l=spans[i-1],r=spans[i]
      for(let j=1;j<rows.length;j++){
        const t=rows[j-1],v=rows[j]
        const a=pitch(f,end,l,t),b=pitch(f,end,r,t),c=pitch(f,end,r,v),e=pitch(f,end,l,v)
        const k=end&&f.skirt?w*(1-f.ratio)/f.skirt:d
        const uv=(p,t)=>[p[0]/1.92,t*Math.hypot(k,h)/1.92]
        m.quad('tiles',f.tint,a,b,c,e,[...uv(a,t),...uv(b,t),...uv(c,v),...uv(e,v)])
      }
      const a=pitch(f,end,l,0),b=pitch(f,end,r,0)
      const u=lower(a,.18),v=lower(b,.18)
      m.quad(fine?'drip':'stone',ash,u,v,b,a,[a[0]/1.92,0,b[0]/1.92,1])
      const plate=t=>[t*(end?4:6),-.32,end?6:4]
      m.quad(fine?'wood':'stone',umber,plate(l),plate(r),v,u)
    }
    if(!f.skirt)continue
    // A continuous ridge cap conceals the joint of the two cut pitches.
    if(fine)for(let i=1;i<rows.length&&rows[i]<=f.skirt;i++){
      const pt=t=>lower(pitch(f,end,1,t),-.054)
      m.beam(pt(rows[i-1]),pt(rows[i]),.197,.172,ash,'stone')
    }
  }
  m.face(0)
  const ridge=w*f.ratio
  const crest=(x,y)=>[x,h+ridgeLift(f,x,ridge,1)+y,0]
  const n=f.sweep?(fine?12:2):1
  for(let i=0;i<n;i++){
    const a=(ridge+.105)*(2*i/n-1),b=(ridge+.105)*(2*(i+1)/n-1)
    if(!fine){
      for(const sign of [-1,1]){
        m.face(sign===1?0:2)
        const edge=(x,t)=>[x,crest(x,t?.215:0)[1],t?0:.17]
        m.quad('stone',ash,edge(a,0),edge(b,0),edge(b,1),edge(a,1))
      }
      m.face(0)
      continue
    }
    m.beam(crest(a,.062),crest(b,.062),.32,.23,0x53504b,'stone',i===0||i===n-1)
    m.beam(crest(a,.183),crest(b,.183),.244,.07,0xa29b86,'stone')
  }
  if(f.skirt&&fine)for(const sign of [-1,1]){
    const point=(x,y)=>[(ridge+x)*sign,h+.68*f.sweep+y,0]
    for(const [x,y,u,v,depth,thickness,color] of ridgeEnd(f.id)){
      m.beam(point(x,y),point(u,v),depth,thickness,color,'stone',true)
    }
  }
  return m.finish((fine?'近瓦·':'远瓦·')+f.name)
}

// Near-only convex roll tiles. Stop each course where it meets the hip,
// rather than squeezing parallel rows into a fan at the ridge.
export function clayRolls(art,f){
  const m=meshWriter(art),random=rng(2900+f.id),slots=[]
  function tag(n,x,y,id){
    // Keep signed course indices and a 1/256-course ordinate in six bytes.
    const ordinate=Math.round(y*256)
    for(let i=0;i<n;i++)slots.push(x,ordinate,id)
  }
  for(let side=0;side<4;side++){
    const end=side%2
    if(end&&!f.skirt)continue
    m.face(side)
    const rows=Array.from({length:17},(_,i)=>i/16),extent=end?d:w
    if(f.skirt>0&&f.skirt<1)rows.splice(Math.ceil(f.skirt*16),0,f.skirt)
    for(let j=-Math.floor(extent/.24);j<=Math.floor(extent/.24);j++){
      const x=j*.24
      if(Math.abs(x)>extent-.106)continue
      const stop=end?Math.min(f.skirt,1-Math.abs(x)/d):Math.abs(x)>w*f.ratio?
        f.skirt*(1-Math.abs(x)/w)/(1-f.ratio):1
      const offset=random()*.031
      const stagger=(random()-.5)*.012
      const joints=rows.map(t=>t===0||t===1||t===f.skirt?t:t+stagger)
      const point=(t,u,lift)=>{
        const span=pitch(f,end,1,t)[0]
        const p=pitch(f,end,Math.min(1,Math.max(-1,x/Math.max(span,.001))),t)
        return [x+u,p[1]+lift,p[2]+(t===0?offset:0)]
      }
      if(stop<.025)continue
      const run=Math.hypot(end?w*(1-f.ratio)/f.skirt:d,h)/.24
      const first=run*Math.min(stop,joints[1])*.5
      const shade=.74+random()*.42
      for(let k=1;k<joints.length&&joints[k-1]<stop;k++){
        const a=joints[k-1],b=Math.min(joints[k],stop)
        tag(14,j,run*(a+b)*.5,side*32+k)
        // Each piece laps over the narrower head below it. The exposed
        // crescent at its foot is darkened independently of the barrel.
        const lift=.083+.013*random(),s=shade*(.84+random()*.31)
        const u=point(a,0,lift),v=point(b,0,.049)
        const l=point(a,-.068,-.004),r=point(a,.068,-.004)
        m.quad('stone',f.tint,l,u,v,point(b,-.054,-.004),[0,a,.08,b],s)
        m.quad('stone',f.tint,u,r,point(b,.054,-.004),v,[.08,a,.16,b],s)
        m.roundCrown('stone')
        const inner=point(a,0,.04)
        m.quad('stone',ash,l,inner,u,u,[0,0,.06,.07],.52)
        m.quad('stone',ash,inner,r,u,u,[0,0,.06,.07],.52)
      }
      tag(56,j,first,side*32+1)
      const cap=(k,r,delta)=>{
        const p=point(0,Math.cos(k*Math.PI/4)*r,Math.sin(k*Math.PI/4)*r-.013)
        p[2]+=.019+delta
        return p
      }
      const boss=cap(0,0,.016)
      for(let k=0;k<8;k++){
        const a=cap(k,.079,0),b=cap(k+1,.079,0)
        m.quad('stone',0x888172,a,b,boss,boss,[0,0,.12,.12],shade)
        m.quad('stone',ash,cap(k,.079,-.068),cap(k+1,.079,-.068),b,a,[0,0,.1,.1])
      }
    }
  }
  const group=m.finish('筒瓦·'+f.name)
  const geo=group.children[0].geometry
  if(slots.length!==geo.attributes.position.count*3)throw Error('Invalid barrel slot count')
  geo.setAttribute('rollSlot',new Int16BufferAttribute(slots,3))
  return group
}
export function wardRoofKits(art,batch){
  const rollArt={stone:rollMaterial(art.stone)}
  return families.map(f=>({
    close:batch(roofShell(art,f,true),384,true),
    distant:batch(roofShell(art,f,false),2048,false),
    relief:batch(clayRolls(rollArt,f),96,false)
  }))
}
