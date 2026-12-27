import {finishTiles,rolledClay,rolls} from './southwestTiles.js'
import {fittedProfiles} from './fittedProfiles.js'
import {ridgeTiles} from './southwestRidges.js'
import {courseFor,streetRidge} from './streetRidges.js'
import {streetFinials} from './streetFinials.js'
import {BufferGeometry,Int16BufferAttribute,Mesh} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rollMaterial} from '../architecture/kiln.js'
import {meshWriter} from '../architecture/mesh.js'
import {gableEnd,ridgeLift} from '../architecture/rooflines.js'
import {families,streetGables,ridgeEnd,hipCap,bargeBoards,bargeDrop,halfDepth as d,halfWidth as w,height as h} from './roofPlan.js'
import {rng} from '../craft.js'
import {facing} from './bearing.js'
import {shopTypes} from './trades.js'

// The near eave can still fill half the view when the centre is already
// outside the tile radius. Include individually fitted roofs
// in the footprint check without extending the surrounding wards.
export function showRolls(lot,p,r,low,zoom){
  const {hw,hd,eave}=lot.roof
  const range=(low?14:25)*Math.min(zoom,1.4)
  const dy=eave-p.y,limit=range*range-dy*dy
  if(r*r<limit)return true
  const raised=lot.roof.front&&p.y>eave-.8
  if(limit<=0||r>range+hw+hd||!raised&&(low||!shopTypes.has(lot.type)))return false
  const [c,s]=facing(lot),x=p.x-lot.x,z=p.z-lot.z
  const u=Math.max(0,Math.abs(x*c-z*s)-hw)
  const v=Math.max(0,Math.abs(x*s+z*c)-hd)
  return u*u+v*v<limit
}

// At a grazing angle the two intermediate shoulders are hidden. Keep
// the same joints, rim positions, colours and normals in both index sets.
export function visibleRolls(kit,roof,eye,r,zoom){
  if(!kit.shallow)return kit.relief
  return eye.y>roof.eave-.8&&r<11.5*Math.min(1.4,zoom)?kit.relief:kit.shallow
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
    if(!f.rowGable)return
    // Close the underside between the recessed plaster and the projecting
    // verge. The end is now often visible from below a transverse ridge.
    for(const sign of [-1,1]){
      const point=(i,z)=>[sign*d*(1-i/8),pitch(f,false,1,i/8)[1]-.093,z]
      for(let i=0;i<8;i++){
        const l=sign===1?i:i+1,r=sign===1?i+1:i
        m.quad('wood',umber,point(l,6.014),point(l,w),point(r,w),point(r,6.014),
          [0,i*.33,.294,(i+1)*.33])
      }
    }
    return
  }
  const z=f.rowGable?6.063:w*f.ratio,foot=f.rowGable?-.19:pitch(f,false,1,f.skirt)[1]-.09
  const rows=stations(f,false,fine).filter(t=>t>=f.skirt)
  for(const s of [-1,1]){
    const at=(t,delta=0)=>[s*d*(1-t),pitch(f,false,1,t)[1]-bargeDrop,z+delta]
    for(let j=1;j<rows.length;j++){
      const a=at(rows[j-1]),b=at(rows[j])
      const [l,r]=s<0?[a,b]:[b,a]
      m.quad(fine?'lime':'stone',f.id===5?0xb7754e:0xd3ba93,[l[0],foot,z],[r[0],foot,z],r,l,
        [l[0]*.5,0,r[0]*.5,0,r[0]*.5,r[1]*.5,l[0]*.5,l[1]*.5])
      if(fine){
        for(const [i,{offset,width,depth}] of bargeBoards.entries())
          m.beam(at(rows[j-1],offset),at(rows[j],offset),width,depth,i?0xb9854c:umber)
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

export function roofShell(art,f,fine,course){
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
      const pt=t=>lower(pitch(f,end,1,t),-hipCap.lift)
      m.beam(pt(rows[i-1]),pt(rows[i]),hipCap.width,hipCap.depth,ash,'stone')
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
    if(!course)m.beam(crest(a,.183),crest(b,.183),.244,.07,0xa29b86,'stone')
  }
  if(fine&&course)streetRidge(m,f,course)
  if(f.skirt&&fine&&course)streetFinials(m,f,course)
  else if(f.skirt&&fine)for(const sign of [-1,1]){
    const point=(x,y)=>[(ridge+x)*sign,h+.68*f.sweep+y,0]
    for(const [x,y,u,v,depth,thickness,color] of ridgeEnd(f.id)){
      m.beam(point(x,y),point(u,v),depth,thickness,color,'stone',true)
    }
  }
  return m.finish((fine?'近瓦·':'远瓦·')+f.name)
}

// Near-only convex roll tiles. Stop each course where it meets the hip,
// rather than squeezing parallel rows into a fan at the ridge.
export function clayRolls(art,f,fit){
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
    const count=fit?.courses??16,extent=end?d:w
    const rows=Array.from({length:count+1},(_,i)=>i/count)
    if(f.skirt>0&&f.skirt<1){
      if(fit)rows[Math.round(f.skirt*count)]=f.skirt
      else rows.splice(Math.ceil(f.skirt*count),0,f.skirt)
    }
    for(let j=-Math.floor(extent/.24);j<=Math.floor(extent/.24);j++){
      const x=j*.24
      if(Math.abs(x)>extent-.106)continue
      const stop=end?Math.min(f.skirt,1-Math.abs(x)/d):Math.abs(x)>w*f.ratio?
        f.skirt*(1-Math.abs(x)/w)/(1-f.ratio):1
      const offset=random()*.031
      const stagger=(random()-.5)*.012
      const joints=rows.map((t,k)=>{
        if(t===0||t===1||t===f.skirt&&(!fit||end||Math.abs(x)>w*f.ratio-.08))return t
        if(!fit)return t+stagger
        // Some runs were lifted and relaid together. Leave the ends on
        // the fixed hip and ridge, especially beside a short gable course.
        const gap=Math.min(t-rows[k-1],rows[k+1]-t)
        const drift=fit.drift*(.73*Math.sin(j*.51+fit.phase+k*.4)+.4*Math.cos(k*2.3-j*.26))
        return t+Math.max(-.4*gap,Math.min(.4*gap,drift+stagger))
      })
      const point=(t,u,lift)=>{
        const span=pitch(f,end,1,t)[0]
        const p=pitch(f,end,Math.min(1,Math.max(-1,(fit?x+u:x)/Math.max(span,.001))),t)
        return [x+u,p[1]+lift,p[2]+(t===0?offset:0)]
      }
      if(stop<.025)continue
      const run=Math.hypot(end?w*(1-f.ratio)/f.skirt:d,h)/.24
      const first=run*Math.min(stop,joints[1])*.5
      const shade=.74+random()*.42
      for(let k=1;k<joints.length&&joints[k-1]<stop;k++){
        const a=joints[k-1],b=Math.min(joints[k],stop)
        tag(fit?20:14,j,run*(a+b)*.5,side*32+k)
        // Each piece laps over the narrower head below it. The exposed
        // crescent at its foot is darkened independently of the barrel.
        const lift=.083+.013*random(),s=shade*(.84+random()*.31)
        if(fit){
          rolledClay(m,fit,point,a,b,f.tint,s,lift)
          continue
        }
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
// The Blender street assembly and the game use the same course spacing.
export const streetRolls=[
  {courses:14,width:.072,rise:.075,drift:.013,phase:1.71},
  {courses:16,width:.078,rise:.066,drift:.008,phase:5.93}
]
export function wardRoofKits(art,batch){
  const rollArt={stone:rollMaterial(art.stone)}
  // The full rounded sections and the grazing-angle version share
  // vertices, wear, lip ends and normals, with only the indices changed.
  function sections(raised,name,count){
    const {geometry,material}=raised.children[0]
    const coarse=new BufferGeometry().setIndex(geometry.userData.farIndex)
    coarse.attributes=geometry.attributes
    delete geometry.userData.farIndex
    const shallow=new Mesh(coarse,material)
    shallow.name=name+'·檐口筒瓦'
    return {relief:batch(raised,count,false),shallow:batch(shallow,count,false)}
  }
  const kit=f=>({
    close:batch(roofShell(art,f,true),384,true),
    distant:batch(roofShell(art,f,false),2048,false),
    ...f.rowGable?sections(clayRolls(rollArt,f,streetRolls[f.id]),f.name,96):
      {relief:batch(clayRolls(rollArt,f),96,false)}
  })
  const standard=families.map(kit),street=streetGables.map(kit)
  // Replace just the near stone draws. Both pitch meshes, the eaves,
  // grazing-angle relief, reflections and skyline keep their original batches.
  const rows=new Map()
  for(const f of [...streetGables,...families.slice(2,5)]){
    const base=(f.rowGable?street:standard)[f.id]
    const options={}
    for(const course of ['saddle','folded']){
      const model=roofShell(art,f,true,course)
      // A round gable has a second stone layer for the window reveal.
      // Let the same batch function decide whether those layers may merge.
      for(const o of [...model.children])if(o.material!==art.stone)model.remove(o)
      const stone=batch(model,96,true)
      let i=0
      const close=base.close.map(part=>part[0].material===art.stone?stone[i++]:part)
      if(i!==stone.length)throw Error('Roof material layout changed: '+f.name)
      options[course]={...base,close}
    }
    rows.set(f,options)
  }
  // Share the planar pitches. The fitted relief meshes use their own
  // sections and joints, keeping the ordinary city's roll kits intact.
  const fitted=new Map()
  for(const {front,family} of fittedProfiles){
    const base=standard[family]
    function tint(parts,shadow){
      return parts.map(part=>{
        const [{geometry,material}]=part
        if(shadow&&material===art.stone){
          const caps=ridgeTiles(art,families[family],front,pitch)
          const model=new Mesh(mergeGeometries([geometry,caps]),material)
          model.castShadow=true
          model.name=front+'·瓦脊'
          return batch(model,1,true)[0]
        }
        if(material!==art.tiles)return part
        const surface=new BufferGeometry().setIndex(geometry.index)
        for(const [name,attr] of Object.entries(geometry.attributes))
          surface.setAttribute(name,name==='color'?attr.clone():attr)
        const model=new Mesh(surface,material)
        model.castShadow=shadow
        model.name=front+'·'+material.name
        finishTiles(model,front,art)
        return batch(model,1,shadow)[0]
      })
    }
    const raised=clayRolls(rollArt,families[family],rolls[front])
    finishTiles(raised,front,art)
    fitted.set(front,{
      close:tint(base.close,true),
      distant:tint(base.distant,false),
      ...sections(raised,front,1)
    })
  }
  return (roof,style=roof.rowStyle)=>{
    if(roof.front)return fitted.get(roof.front)
    if(style!==undefined){
      const f=(roof.rowGable?streetGables:families)[roof.family]
      const row=rows.get(f)?.[courseFor(style)]
      if(row)return row
    }
    return (roof.rowGable?street:standard)[roof.family]
  }
}
