import {DoubleSide,MeshStandardMaterial} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {volumes} from '../architecture/sanctuary.js'
import {datum} from './relief.js'

const elm=0x955733,umber=0x542e20,gilt=0xd9a54a,jade=0x8ebdb0
const cloth={books:0x304c65,flowers:0xa23732,cups:0x306762}
const titles={books:'经卷书担',flowers:'献花架',cups:'试饮小案'}

// The customer's cup in workPose rests at 0.846 m. Leave the centre of
// the tray bare, put the ewer and the spare bowl at opposite ends.
function service(m){
  m.box(0,.832,0,1.02,.028,.42,umber)
  m.lathe(-.32,.846,0,[[.085,0],[.14,.15],[.105,.23],[.053,.267],[.053,.36],[.08,.37],[0,.38]],jade,'wood',10)
  m.beam([-.24,1,0],[-.088,1.144,0],.048,.046,jade,'wood',true)
  m.lathe(.32,.846,0,[[.062,0],[.118,.102],[.103,.102],[.084,.058],[0,.058]],0xf3d8ac)
}

function bouquets(m){
  for(const s of [-1,1]){
    const x=s*.27
    m.lathe(x,.818,0,[[.128,0],[.177,.17],[.106,.266],[.116,.29],[0,.29]],s<0?jade:umber)
    for(let j=-1;j<=1;j++){
      const a=x+j*.134,h=1.49+.065*s-.104*Math.abs(j),z=.067*j
      m.beam([x,1.08,0],[a,h,z],.019,.019,0x415c33)
      for(let i=0;i<6;i++){
        const angle=i*Math.PI/3
        const p=(r,y,t)=>[a+r*Math.cos(angle)-t*Math.sin(angle),h+y,z+r*Math.sin(angle)+t*Math.cos(angle)]
        m.quad('wood',s<0?0xffcc64:0xef6657,p(0,0,0),p(.078,.038,.042),p(.092,.09,0),p(.078,.038,-.042))
        if(i%2)m.quad('wood',0x6e893b,p(0,-.148,0),p(.082,-.12,.034),p(.15,-.056,0),p(.082,-.12,-.034))
      }
    }
  }
}

function model(kit,wood){
  const m=meshWriter({wood})
  for(const s of [-1,1]){
    for(const t of [-1,1])m.box(s*.453,.385,t*.192,.065,.77,.065,umber)
    m.box(0,.672,s*.192,.94,.099,.042,elm)
    m.box(s*.453,.18,0,.063,.065,.404,elm)
  }
  m.box(0,.784,0,1.14,.068,.54,elm)
  // A dyed end panel faces each approach along the street.
  for(const s of [-1,1]){
    m.box(s*.574,.639,0,.012,.356,.456,cloth[kit])
    m.box(s*.574,.506,0,.015,.018,.46,gilt)
  }
  if(kit==='books'){
    volumes(m,-.176,.818,0,3,0x374e70)
    for(let j=0;j<3;j++){
      const x=.258+j*.105
      m.lathe(x,.818,0,[[.048,0],[.048,.276+.052*j],[0,.276+.052*j]],0xead4a1)
      m.lathe(x,.94,0,[[.05,0],[.05,.034]],0xa03429)
    }
  }else if(kit==='flowers')bouquets(m)
  else service(m)
  const group=m.finish(titles[kit])
  group.children[0].castShadow=false
  return group
}

// Use the same live mover array passed to createTravel. Fixed city
// contacts, baked pages and the wagon's leading entries stay untouched.
export function festivalPitch(scene,movers){
  const models=new Map(),active=new Map()
  let wood,last
  return jobs=>{
    if(last===jobs)return
    last=jobs
    for(const [actor,{group,box}] of active){
      if(jobs?.get(actor)?.pitch===box.pitch&&!jobs.get(actor).recovering)continue
      group.visible=false
      const i=movers.indexOf(box)
      if(i!==-1)movers.splice(i,1)
      active.delete(actor)
    }
    if(!jobs)return
    for(const [actor,{pitch,recovering}] of jobs){
      if(!pitch||recovering||active.has(actor))continue
      const {kit,x,z,side}=pitch,w=side?.27:.58,d=side?.58:.27
      let group=models.get(pitch)
      if(!group){
        if(!models.has(kit)){
          wood??=new MeshStandardMaterial({name:'行市·担案',vertexColors:true,side:DoubleSide,roughness:.84})
          models.set(kit,model(kit,wood))
        }
        group=models.get(kit).clone()
        group.position.set(x,datum(x,z),z)
        group.rotation.y=side?Math.PI/2:0
        models.set(pitch,group)
        scene.add(group)
      }
      group.visible=true
      const box={x,z,w,d,h:.818,pitch}
      movers.push(box)
      active.set(actor,{group,box})
    }
  }
}
