import {AdditiveBlending,Group,Sprite,SpriteMaterial} from 'three'
import {haze,smoke} from '../fish/effects.js'
import {lotusSites} from './sites.js'

// World-space lamp wicks. The fourth column on a plume is its rise.
// Steam stays close to its source, flues vent above the ridge.
const lights={
  supper:[[4314.184,2.49,432.911],[4327.498,2.553,432.854],[4347.324,2.04,432.743],
    [4316.802,2.261,414.795],[4349.718,2.432,413.697]],
  lily:[[4359.93,5.811,433.35],[4364.07,5.811,433.35],[4378.81,2.363,433.12],
    [4361.18,2.208,414.13],[4378.93,2.136,414.04]],
  cups:[[4432.79,2.638,424.69],[4438.26,2.23,423.136],[4445.42,2.526,421.92],
    [4457.97,2.44,422.56],[4467.67,2.39,421.46]]
}
const vapour={
  supper:[[4311.73,1.175,431.839,1.345],[4332.41,1.054,432.12,.606],
    [4313.18,.89,414.04,1.116,true],[4310.681,6.757,431.09,3.12,true],[4311.638,4.025,413.972,1.95,true]],
  lily:[[4358.47,1.293,413.53,1.017],[4381.15,1.123,413.26,.847],[4388.18,5.59,410.96,2.931,true]],
  cups:[[4471.33,1.221,420.95,.783],[4472.54,5.945,420.48,2.66,true],[4460.22,1.027,421.76,.851]]
}
export function lotusEffects(scene,installed,landmarks){
  const sites=Object.keys(installed)
  const nodes=sites.flatMap(id=>[...lights[id],...vapour[id]].map(([x,y,z,h,flue])=>({x,y,z,h,flue})))
  let map
  return (t,p,zoom,hour,weather)=>{
    const lit=hour>=2
    for(const id of sites){
      const {key,x}=lotusSites[id]
      landmarks.glow?.(key,lit?(hour===3?.78:1.34)+.06*Math.sin(t*5+x):.075,
        hour===3?.068:.98+.24*Math.sin(t*8+x)+.079*Math.cos(t*15.2))
    }
    for(const n of nodes){
      const {x,y,z,h,flue}=n
      const d=Math.hypot(p.x-x,p.y-y,p.z-z)/zoom
      const strength=Math.min(1,(1-d/(h?(flue?55:28):57))*4)
      const show=strength>0&&(h?hour!==3:lit)
      if(n.root)n.root.visible=show
      if(!show)continue
      if(!n.root){
        map??=haze()
        n.root=h?new Group():new Sprite(new SpriteMaterial({map,color:0xff962f,depthWrite:false,
          transparent:true,blending:AdditiveBlending}))
        n.root.position.set(x,y,z)
        n.root.name=h?(flue?'荷市 · 炊烟':'荷市 · 笼汽'):'荷市 · 灯晕'
        scene.add(n.root)
        if(h)n.step=smoke(n.root,map,!flue,h)
        else n.root.scale.setScalar(1.75)
      }
      if(h)n.step(t+x*.411,strength*(flue?.88:1.12),weather)
      else n.root.material.opacity=strength*(.196+.016*Math.cos(t*8.1+x))
    }
  }
}
