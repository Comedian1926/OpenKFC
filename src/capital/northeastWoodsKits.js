import {BufferGeometry,Color,Float32BufferAttribute} from 'three'
import {rng} from '../craft.js'
import {eastOrchardKits} from './eastOrchardKits.js'
import {mulberryKits} from './mulberryKits.js'

// Four growth stages at the same roots. V is also the wind binding of
// the shared understory material. Keep the whole head on the stem tip.
function tuft(season,fine){
  const position=[],color=[],uv=[],index=[],rand=rng(76125)
  const spring=season==='spring',winter=season==='winter',autumn=season==='autumn'
  const green=new Color(spring?0x94b65a:winter?0xb89a6a:autumn?0xb6a049:0x659448)
  const tip=new Color(spring?0xffebbc:autumn?0xffdda1:0xb6c470)
  function vertex(x,y,z,c,light,t,u){
    position.push(x,y,z)
    color.push(c.r*light,c.g*light,c.b*light)
    uv.push(u,.003+.494*t)
    return position.length/3-1
  }
  for(let i=0;i<20;i++){
    const angle=i*2.4+.51*rand(),c=Math.cos(angle),s=Math.sin(angle),r=.09+.31*rand()
    const stem=i%5===0
    const length=(stem?.81+.31*rand():.42+.45*rand())*(spring?.79:winter?.58:1)
    const bend=(stem?.19:.51)*length*(.67+.7*rand()),light=.69+.44*rand()
    if(!fine&&i%5>1||winter&&i%2)continue
    const steps=fine?4:2
    for(let j=0;j<=steps;j++){
      const t=j/steps,d=r+bend*t*t,y=length*t-.33*bend*t*t-.065
      const plume=stem&&autumn&&j===steps-1
      const w=(plume?.043:stem?.007:.024)*(fine?1:2.15)*(plume?1:1-.97*t*t)
      for(const side of [-1,1]){
        const k=vertex(c*d-s*w*side,y,s*d+c*w*side,plume?tip:green,light*(.25+.85*t),t,(side+1)/2)
        if(j&&side>0)index.push(k-3,k-2,k-1,k-2,k,k-1)
      }
      if(stem&&j===steps&&(spring||autumn)){
        const base=vertex(c*d,y,s*d,tip,.73,1,.5)
        for(let n=0;n<(fine?6:3);n++){
          const a=angle+n*2.4,h=autumn?.14+.019*n:.028,l=(fine?1:1.55)*(spring?.058:.039)
          for(const side of [-1,1]){
            vertex(c*(d+h*.48)+Math.cos(a+side*.46)*l,y+h,
              s*(d+h*.48)+Math.sin(a+side*.46)*l,tip,1.18,1,.5)
          }
          index.push(base,base+2*n+1,base+2*n+2)
        }
      }
    }
  }
  const g=new BufferGeometry()
  for(const [key,data] of Object.entries({position,color,uv}))
    g.setAttribute(key,new Float32BufferAttribute(data,key==='uv'?2:3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function woodsKits(plants,kind,variant){
  if(kind==='grass')return [true,false].map(fine=>Object.fromEntries(
    ['spring','summer','autumn','winter'].map(key=>[key,tuft(key,fine)])))
  if(kind==='young')return mulberryKits(kind)
  if(kind==='poplar')return eastOrchardKits(kind,variant)
  return [0,1,2,3].map(tier=>{
    const [wood,leaves]=plants.tree(kind,variant,tier).children
    return {wood:wood.geometry,leaves:leaves.geometry}
  })
}
