import {Group} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {walls} from './plan.js'
import {datum} from './relief.js'

// Dongjing meng Hua lu, juan 1: iron-clad grilles lower to water at night.
// The four hinged leaves stowing in the vault are a game interpretation.
export function eastSluice(scene,materials,solid){
  const name='东水门'
  const wall=walls.find(w=>w.portals.some(p=>p.name===name))
  const {x,z,w}=wall.portals.find(p=>p.name===name)
  const {yaw,u,v}=wall
  const root=place(scene,new Group(),x,datum(x,z),z,yaw)
  root.name=name+'·铁裹窗门'
  const pivot=-3.54,head=5.89,span=7.02,width=(w-.72)/4
  const oak=0x75412b,iron=0x45433d,rust=0x634937,brass=0xb0864e
  const m=meshWriter(materials)
  for(let i=0;i<4;i++){
    const mid=(i-1.5)*width
    const post=(a,h,d)=>m.box(mid+a,-span/2,0,h,span-.19,d,oak)
    for(let j=0;j<=12;j++){
      const t=(j-6)*(width-.34)/12,outer=!j||j===12
      post(t,outer?.241:.096,outer?.26:.124)
      if(outer||j%3===0){
        for(const s of [-1,1])m.box(mid+t,-span/2,s*(outer?.136:.07),outer?.244:.103,span-.25,.018,iron,'gilt')
      }
    }
    for(let j=0;j<=6;j++){
      const y=-.146-j*(span-.292)/6,end=!j||j===6
      m.box(mid,y,0,width-.036,end?.282:.103,end?.308:.142,end?rust:oak)
      for(const s of [-1,1]){
        m.box(mid,y,s*(end?.163:.081),width-.033,end?.207:.071,.024,iron,'gilt')
        for(let k=-2;k<=2;k++){
          if(!end&&Math.abs(k)<2)continue
          m.box(mid+k*(width-.34)/4,y,s*(end?.188:.104),.058,.058,.028,brass,'gilt')
        }
      }
    }
  }
  const grate=place(root,m.finish('水门格扇'),0,head,pivot)
  const mount=meshWriter(materials)
  for(const s of [-1,1]){
    const a=s*(w/2-.19)
    mount.box(a,2.49,pivot,.38,7.31,.51,oak)
    for(let j=0;j<7;j++)mount.box(a,-.83+j*1.11,pivot,.414,.143,.56,iron,'gilt')
    solid.push({x:x+u*a-v*pivot,z:z+v*a+u*pivot,w:.207,d:.28,min:-1.17,h:6.15,axis:[u,v]})
  }
  for(let j=-2;j<=2;j++){
    const a=j*width
    mount.box(a,6,pivot,.35,.38,.55,iron,'gilt')
    mount.beam([a-.29,head,pivot],[a+.29,head,pivot],.21,.21,brass,'gilt')
  }
  root.add(mount.finish('承轴与抱箍'))
  // Keep the collider centred on the hinge, with the same footprint in
  // the controller's spatial index. Only vertical clearance changes.
  const gate={x:x-v*pivot,z:z+u*pivot,w:width*2,d:.202,min:head-.202,h:head+.202,axis:[u,v]}
  const centre=pivot+span/2
  const vault={x:x-v*centre,z:z+u*centre,w:width*2,d:span/2,min:gate.min,h:6.2,axis:[u,v]}
  solid.push(vault,gate)
  let night=false,closed=false
  grate.rotation.x=-Math.PI/2
  return {
    get closedGate(){return night&&closed?gate:null},
    setHour(phase){night=phase===3},
    update(p,passing=false){
      const a=p.x-x,b=p.z-z
      root.visible=a*a+b*b<540*540
      if(night===closed||night&&passing)return
      // Keep the current position until a swimmer clears the threshold.
      if(night&&Math.abs(a*u+b*v)<width*2+.6&&Math.abs(b*u-a*v-pivot)<.85&&p.y<head)return
      closed=night
      gate.min=closed?head-span:head-.202
      vault.min=closed?6.2:head-.202
      grate.rotation.x=closed?0:-Math.PI/2
    }
  }
}
