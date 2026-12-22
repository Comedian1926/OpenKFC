import {meshWriter} from '../architecture/mesh.js'
import {gardenModule,leaf} from './gardenKits.js'
import {iris} from './eastGrovePlants.js'
import {plumTreeKits} from './plumFarmTrees.js'

// The flower bench in gardenKits is too deep for a rented bay. Seat one
// pot on the ground instead. A recessed soil disk closes the turned rim.
function pot(art,fine,glazed){
  const m=meshWriter(art),flowers=meshWriter(art)
  m.fine=flowers.fine=fine
  const steps=fine?16:8
  const profile=glazed?
    [[.18,-.026],[.18,.036],[.16,.05],[.27,.29],[.29,.34],[.29,.38],[.248,.38],[.236,.33]]:
    [[.143,-.026],[.194,.19],[.21,.201],[.214,.236],[.18,.236],[.174,.207]]
  const y=profile.at(-1)[1]
  m.lathe(0,0,0,profile,glazed?0x85a99a:0x99563b,glazed?'glaze':'stone',steps)
  m.lathe(0,y,0,[[profile.at(-1)[0]+.003,0],[0,.001]],0x483427,glazed?'glaze':'stone',steps)
  const greens=glazed?[0x415533,0x748340,0x55713c]:[0x658245,0x929b4b,0x5d693b]
  for(let i=0;i<(fine?24:11);i++){
    const a=i*2.4,t=i%7/6
    leaf(m,.06*Math.sin(a),y-.008,.06*Math.cos(a),a,.38-.15*t,.12+.39*t,
      (glazed?.082:.037)*(fine?1:1.49),greens[i%3],.49,.62)
  }
  if(glazed)for(let i=0;i<5;i++){
    const a=i*2.4,x=.17*Math.sin(a),z=.17*Math.cos(a),h=y+.63-.067*i
    flowers.beam([0,y-.014,0],[x,h,z],.014,.014,0x586534,'vine')
    for(let j=0;j<(fine?13:6);j++){
      const b=j*2.4+a
      leaf(flowers,x,h,z,b,.113-.004*j,.022+j*.005,fine?.033:.057,
        [0xeeaa44,0xffdf8e,0xd57c37][j%3],.35,.17)
    }
  }
  const parts=m.finish(glazed?'青釉菊盆':'陶钵青蔬').children
  if(glazed){
    const [head]=flowers.finish('秋菊').children
    head.userData.season='autumn'
    parts.push(head)
  }
  return parts
}

export function courtPlantingKits(art,plants){
  const [stem,crown]=plants.tree('scholar',1,3).children
  const plum=plumTreeKits(0).map(({wood,leaves,spring})=>[
    {geometry:wood,material:stem.material},
    {geometry:leaves,material:crown.material,userData:{season:'summergreen'}},
    {geometry:spring,material:art.leaf,userData:{season:'spring'}}
  ])
  const levels=[true,false]
  return {
    plum,bamboo:levels.map(fine=>gardenModule(art,'culms',fine).children),
    iris:levels.map(fine=>iris(art,!fine).children),
    chrys:levels.map(fine=>pot(art,fine,true)),
    herbs:levels.map(fine=>pot(art,fine,false)),
    shade:[plants.tree('understory',1,0).children]
  }
}
