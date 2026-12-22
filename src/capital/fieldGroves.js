import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {ditches,byIrrigation,bankDistance,digField} from './irrigationPlan.js'
import {plainDatum,datum} from './relief.js'

// Each grove has a few old, tall culms on the sheltered side and a skirt
// of smaller shoots. Keep the towpaths and all sluice braces clear.
export const fieldGroves=[]
for(const farm of ditches){
  const {point,layout,tiles}=farm
  const centers=[[-36,19],[-15,13],[6,-16],[39,8],[-42,-11]]
  for(const [u,v] of centers){
    const [x,z]=point(u,v),parts=[],r=rng(addressKey(x,z))
    if(r()<.18)continue
    const count=11+Math.floor(15*r())
    for(let k=0;k<count;k++){
      const theta=k*2.4+.31*r(),radius=Math.sqrt(k/count)
      const [a,b]=point(u+Math.cos(theta)*radius*7.32,v+Math.sin(theta)*radius*4.36)
      if(byIrrigation(a,b,1.83)||parts.some(o=>(o.x-a)**2+(o.z-b)**2<1.42))continue
      const size=1.19-.55*radius+.28*r()
      parts.push({x:a,z:b,model:'culms',l:size,height:size*(.85+.28*r()),depth:size,
        yaw:6.28*r(),tone:.72+.35*r()})
    }
    if(parts.length)fieldGroves.push({x,z,parts})
  }
  const [x,z]=point(-35,3),parts=[],r=rng(addressKey(x,z))
  const {level}=digField(tiles[0],plainDatum)
  for(let k=0;k<79;k++){
    const [a,b]=point(-45+17*r(),-8+(layout===1?26:22)*r())
    const d=bankDistance(farm,a,b),depth=level-datum(a,b)
    if(d>1.1||depth<-.072||d< -3.6||parts.some(o=>(o.x-a)**2+(o.z-b)**2<.75))continue
    const scale=.62+.54*r(),lily=depth>.17
    parts.push({x:a,z:b,model:lily?'lily':'rush',l:scale,height:.6+.51*r(),depth:scale,
      shift:lily?level-.025:undefined,yaw:r()*6.28,tone:.76+.31*r()})
  }
  fieldGroves.push({x,z,parts})
}
