import {quayEnabled,quayLanding,quayPile} from '../gpu/quayFinish.js'
import {freightBoat} from './freightBoat.js'
import {quayPaving,copingStones} from './riverPaving.js'
import {meshWriter} from '../architecture/mesh.js'
import {groveTier} from './grove.js'
import {addressKey} from './trades.js'

const dark=0x4e3023,ash=0x876043,cord=0xb38a5d,lacquer=0x68291d
function rope(m,a,b,dip,thick=.035){
  let p=a
  for(let j=1;j<=7;j++){
    const t=j/7,q=a.map((x,k)=>x+(b[k]-x)*t-(k===1?dip*4*t*(1-t):0))
    m.beam(p,q,thick,thick,cord,'reed')
    p=q
  }
}
function timber(m,x,z,h,fine){
  if(!fine){m.box(x,h/2-.4,z,.218,h+.8,.218,dark);return}
  m.lathe(x,-1.34,z,[[.146,0],[.118,h+1.29],[.106,h+1.34],[0,h+1.34]],dark,'wood',9)
  for(let k=0;k<4;k++)m.lathe(x,h-.239+.032*k,z,[[.119,0],[.138,.012],[.138,.023],[.118,.032]],cord,'reed',9)
}
function landing(material,fine,posts){
  const m=meshWriter(material)
  if(posts){
    for(const sign of [-1,1])timber(m,sign*1.53,-.39,.79,fine)
    if(fine)rope(m,[-1.53,.59,-.39],[1.53,.6,-.39],.193,.063)
    else m.box(0,.5,-.39,3.06,.07,.062,ash)
    return m.finish('河埠·纤绳')
  }
  for(const sign of [-1,1]){
    const start=quayEnabled&&fine&&m.indexCount('wood')
    timber(m,sign*1.96,1.21,.62,fine)
    if(quayEnabled&&fine)quayPile(m,start)
    timber(m,sign*1.96,-.29,.33,fine)
    m.box(0,-.194,.46+sign*.65,4.28,.225,.205,dark)
    if(fine)m.beam([sign*1.96,-.73,1.21],[sign*1.23,-.18,1.21],.146,.15,ash)
  }
  if(fine){
    for(let j=0;j<9;j++){
      const z=-.403+j*.216
      m.box(0,-.031,z,4.31+.042*Math.sin(j),.138,.205,j%3===0?ash:0x76523b)
      for(const x of [-1.69,1.69])m.box(x,.041,z,.036,.008,.042,0x3c312c)
    }
    for(let k=0;k<4;k++){
      const r=.27+k*.048
      m.lathe(.99,.045,.64,[[r,0],[r+.027,.012],[r+.022,.04],[r-.012,.045],[r-.024,.017],[r,0]],cord,'reed',18)
    }
  }else m.box(0,-.031,.46,4.36,.138,1.94,ash)
  const group=m.finish('河埠·木跳板')
  if(quayEnabled&&fine)quayLanding(group,material,m,true)
  return group
}
function skiff(art,fine){
  const m=meshWriter(art),n=fine?12:6
  // Tapered sheer and rising stems. Water crosses the second strake.
  function seam(t,sign,h){
    const q=Math.abs(t)
    return [3.09*t,-1.283+.83*h+.287*q**3.4,2.28+sign*(.697-.594*q**2.9)*(.53+.47*h)]
  }
  for(let i=0;i<n;i++){
    const a=i*2/n-1,b=(i+1)*2/n-1
    const p=(t,s,h)=>seam(t,s,h)
    m.quad('wood',dark,p(a,1,.35),p(b,1,.35),p(b,-1,.35),p(a,-1,.35))
    for(const sign of [-1,1]){
      const u=sign===1?a:b,v=sign===1?b:a
      for(let k=0;k<(fine?4:1);k++){
        const d=fine?k/4:0,e=fine?(k+1)/4:1
        m.quad('wood',k===3?lacquer:k===2?ash:dark,p(u,sign,d),p(v,sign,d),p(v,sign,e),p(u,sign,e))
      }
      if(fine){
        m.quad('wood',dark,p(v,sign,.35),p(u,sign,.35),p(u,sign,1),p(v,sign,1))
        m.beam(p(a,sign,1),p(b,sign,1),.089,.074,0xb58047)
        m.beam(p(a,sign,.76),p(b,sign,.76),.034,.046,0xa16337)
      }
    }
  }
  for(const t of [-1,1]){
    m.box(t*3.065,-.56,2.28,.12,.81,.22,dark)
    if(fine)rope(m,[t*2.71,-.194,2.11],[t*1.96,.42,1.21],.116)
  }
  for(let k=-2;k<=2;k++)m.box(k,-.587+.031*k*k,2.28,.197,.081,1.23-.081*k*k,ash)
  const hoop=(x,t)=>[x,-.46+1.277*Math.sin(t),2.28+.711*Math.cos(t)]
  const count=fine?13:6
  for(let j=0;j<count;j++){
    const a=j*Math.PI/count,b=(j+1)*Math.PI/count
    // A curved woven rain cover with open ends and a dark lining.
    m.quad('loom',0xc8995b,hoop(-1.4,a),hoop(.68,a),hoop(.68,b),hoop(-1.4,b),[.01,j/count,.99,(j+1)/count])
    if(!fine)continue
    m.quad('loom',0x62492f,hoop(.68,a),hoop(-1.4,a),hoop(-1.4,b),hoop(.68,b))
    for(const x of [-1.4,-.91,-.42,.16,.68])m.beam(hoop(x,a),hoop(x,b),.061,.058,dark)
  }
  if(fine){
    m.beam([-2.66,-.203,2.51],[2.57,-.212,2.69],.059,.054,ash)
    m.beam([1.94,-.214,2.678],[2.65,-.21,2.69],.16,.058,ash)
    for(const x of [1.23,1.79]){
      m.lathe(x,-.56,2.12,[[.174,0],[.241,.386],[.226,.412],[.187,.373],[.152,.036],[0,.036]],cord,'reed',13)
      for(const y of [-.51,-.26])m.lathe(x,y,2.12,[[.22,0],[.232,.03],[.22,.048]],ash,'reed',13)
    }
  }
  return m.finish('河埠·箬篷小舟')
}

export function landingKits(art,batch){
  const kit=fn=>[batch(fn(false),164,false),batch(fn(true),32,true)]
  const steps=kit(f=>landing(art,f,false)),bollards=kit(f=>landing(art,f,true))
  const hull=kit(f=>skiff(art,f)),barge=kit(f=>freightBoat(art,f))
  const wide=kit(f=>quayPaving(meshWriter(art),f,true))
  const narrow=kit(f=>quayPaving(meshWriter(art),f,false))
  const curb=kit(f=>copingStones(meshWriter(art),f))
  return (row,p,view,low,zoom,waterRange,grove,t,place,mirror,shade,freight)=>{
    for(const o of row.courses){
      const r=Math.hypot(o.x-p.x,o.z-p.z)
      if(r>(low?247:359)||!view.inView(o.x,o.z,r,12))continue
      const fine=Number(Math.hypot(r,p.y-1)<(low?34:58)*Math.min(zoom,1.5))
      t.position.set(o.x,0,o.z)
      t.rotation.y=o.angle
      t.scale.set(o.length/12,1,1)
      t.updateMatrix()
      place((o.broad?wide:narrow)[fine])
      if(o.curb){
        place(curb[fine])
        if(r<waterRange)mirror(curb[0])
      }
    }
    for(const o of row.items){
      const r=Math.hypot(o.x-p.x,o.z-p.z)
      if(r>(low?247:359)||!view.inView(o.x,o.z,r,12))continue
      const dist=Math.hypot(r,p.y-1)/Math.min(zoom,1.5)
      t.position.set(o.x,0,o.z)
      if(o.kind==='willow'){
        const tree=grove.at(o,6.8),k=o.scale
        t.rotation.y=tree.yaw
        t.scale.set(tree.width*k,tree.height*k,tree.width*k)
        t.updateMatrix()
        place(tree.levels[dist>128?3:groveTier(Math.hypot(r,p.y-4),zoom,low,tree)],tree.tint)
        if(r<waterRange)mirror(tree.levels[2],tree.tint)
        if(dist<120){
          t.position.y=-.018
          t.scale.setScalar(k*4.1)
          t.updateMatrix()
          place(shade)
        }
        if(dist<52){
          t.position.y=0
          t.scale.setScalar(k*.61)
          t.updateMatrix()
          place(grove.carpet,tree.tint)
        }
        continue
      }
      const small=o.kind==='posts'
      if(dist>(small?110:252))continue
      const fine=Number(dist<(low?36:59))
      t.rotation.y=o.angle
      t.scale.setScalar(1)
      t.updateMatrix()
      const platforms=small?bollards:steps
      place(platforms[fine])
      if(r<waterRange)mirror(platforms[0])
      if(o.freight){
        place(barge[fine])
        if(r<waterRange)mirror(barge[0])
      }
      if(o.kind==='skiff'){
        place(hull[fine])
        if(r<waterRange)mirror(hull[0])
      }
      if(!small&&dist<(low?37:70)){
        t.translateX(-1.12)
        t.translateZ(-1.13)
        if(addressKey(o.x,o.z)&1)t.rotation.y+=Math.PI
        t.updateMatrix()
        place(freight)
      }
    }
  }
}
