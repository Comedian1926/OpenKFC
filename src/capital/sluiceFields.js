import {Group,MeshStandardMaterial,DoubleSide} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {datum} from './relief.js'
import {wardView} from './wardView.js'
import {station,stroke,point} from './sluiceFieldsPlan.js'
import {works,sweep,margin} from './sluiceFieldsKits.js'

export {sluiceFieldsWalks,sluiceFieldsViews} from './sluiceFieldsPlan.js'

// Falling sheet from the dipping rim to the surface of the header.
// The angle of the bucket changes during release. Anchor the short fall
// at the moving lip, keeping the lower end inside the receiving trough.
function spill(art){
  const m=meshWriter(art)
  const p=(u,s)=>[-.21*u,-u*u,s*(.067-.033*u)]
  for(let i=0;i<9;i++){
    const a=i/9,b=(i+1)/9
    m.quad('water',i%3?0x99b7ab:0x87a89e,p(a,-1),p(b,-1),p(b,1),p(a,1))
  }
  return m.finish('桔槔·注水')
}

export function sluiceFields(scene,art,plants,low,solid){
  const root=new Group(),view=wardView()
  root.name='戴楼门外·陂田双笕'
  root.visible=false
  root.position.set(station.x,station.y,station.z)
  const water=new MeshStandardMaterial({name:'陂田·槽流',roughness:.19,vertexColors:true,side:DoubleSide})
  const palette={...art,water}
  const {contacts,body,detail,far}=works(palette)
  const {beam,rod,cup}=sweep(palette),jet=spill(palette),leaves=margin(art)
  root.add(body,detail,far,beam,rod,jet,leaves)
  root.traverse(o=>{
    if(!o.isMesh)return
    o.layers.set(1)
    if(o.material===water||o.parent===leaves||o.parent===detail)o.castShadow=false
  })
  scene.add(root)
  for(const c of contacts){
    const [x,z]=point(c.x,c.z)
    solid.push({...c,x,z,owner:'sluice-fields/'+c.kind,shift:station.y-datum(x,z)})
  }

  let seconds=0
  function update(t){
    seconds=t
    if(!root.visible)return
    const {angle,tip,x,y,pour}=stroke(t)
    beam.rotation.z=angle
    rod.position.set(x,y,0)
    cup.rotation.z=tip
    jet.visible=body.visible&&pour>.001
    if(jet.visible){
      const lip=y-.157*Math.sin(tip)+.08*Math.cos(tip)
      jet.position.set(x-.157*Math.cos(tip)-.08*Math.sin(tip),lip,0)
      jet.scale.set(1,lip-1.73,pour)
    }
  }
  function cull(p,zoom=1,year,camera){
    const focus=Math.min(1.7,Math.max(.85,zoom))
    const d=Math.hypot(p.x-station.x+9,p.z-station.z-2,(p.y??0)-station.y-2)
    if(d>Math.min(630,(low?296:418)*focus)){root.visible=false;return}
    view.sync(camera,null,'',true)
    root.visible=view.inView(station.x-9,station.z+2,d,31)
    if(!root.visible)return
    body.visible=d<30+(low?48:84)*focus
    far.visible=!body.visible
    detail.visible=d<28+(low?16:32)*focus
    leaves.visible=body.visible&&(year?.weights?.z??0)<.5
    update(seconds)
  }
  return {root,cull,update}
}
