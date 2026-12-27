import {Group,Sprite,SpriteMaterial,AdditiveBlending} from 'three'
import {haze,smoke} from '../fish/effects.js'
import {guestSites} from './sites.js'

const lamps={
  inn:[[4418.32,6.24,408.86],[4421.68,6.24,408.86],[4435.21,3.03,388.74],[4449.52,2.76,406.95]],
  court:[[4347.32,1.884,373.68],[4350.27,1.884,373.68],[4360.89,1.709,352.978]],
  night:[[4396.42,5.19,370.56],[4408.9,2.05,368.97],[4423.04,1.971,369.635],
    [4398.9,1.921,350.46],[4419.69,1.55,349.82],[4430.01,2.41,350.77]],
  look:[[4497.98,9.16,429.92],[4501.37,3.94,429.32]]
}
export function guestEffects(scene,installed,landmarks){
  const sites=Object.keys(installed),nodes=[]
  for(const id of sites)for(const [x,y,z] of lamps[id])nodes.push({x,y,z})
  if(installed.inn)nodes.push({x:4446.077,y:.89,z:407.1,h:1.41},{x:4444,y:.94,z:406.82,h:.94},
    {x:4443.66,y:7.02,z:405.95,h:3.12})
  if(installed.look)nodes.push({x:4517.32,y:1.31,z:409.3,h:.821})
  let map
  return (t,p,zoom,hour,weather)=>{
    const night=hour===2||hour===3
    for(const id of sites)landmarks.glow?.(guestSites[id].key,night?1.31+.048*Math.sin(4.72*t+guestSites[id].z):.089)
    for(const n of nodes){
      const {x,y,z,h}=n
      const range=Math.hypot(p.x-x,p.y-y,p.z-z)/zoom
      const strength=Math.min(1,(1-range/(h?43:61))*4)
      const on=strength>0&&(h?hour!==3:night)
      if(n.root)n.root.visible=on
      if(!on)continue
      if(!n.root){
        map??=haze()
        n.root=h?new Group():new Sprite(new SpriteMaterial({map,color:0xff952d,depthWrite:false,
          transparent:true,blending:AdditiveBlending}))
        n.root.position.set(x,y,z)
        n.root.name=h?'汤烟':'灯晕'
        scene.add(n.root)
        if(h)n.rise=smoke(n.root,map,h<2,h)
        else n.root.scale.setScalar(1.79)
      }
      if(h)n.rise(t,strength,weather)
      else n.root.material.opacity=strength*(.218+.023*Math.sin(t*7.68+x))
    }
  }
}
