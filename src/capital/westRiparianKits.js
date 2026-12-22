import {meshWriter} from '../architecture/mesh.js'
import {canalKits} from './canalGroveKits.js'
import {eastOrchardKits} from './eastOrchardKits.js'
import {marshModule} from './marshKits.js'

// A low shoal, both flanks and both tips submerged. The centre ridge
// sits only a few centimetres above mean water. Its shallow shoulder
// supports both rows of shoots without adding a walkable platform.
function bar(art){
  const m=meshWriter(art)
  let last
  for(let i=0;i<=16;i++){
    const t=i/16,x=t-.5,a=Math.PI*t,full=Math.sin(a)
    const w=.04+full*(.4+.056*Math.cos(9*a))
    const drift=.043*Math.sin(5*a),y=.089*full-.06+.014*Math.sin(7*a)
    const row=[[x,-.32,drift-w],[x,y-.046,drift-w*.66],[x,y,drift],
      [x,y-.031,drift+w*.65],[x,-.32,drift+w]]
    if(i)for(let j=0;j<4;j++)
      m.quad('stone',[0x695539,0x878044,0x9d894e,0x665039][j],
        last[j],last[j+1],row[j+1],row[j],[j*.34,(i-1)*.375,(j+1)*.34,i*.375])
    last=row
  }
  return m.finish('汴水·浅滩').children[0].geometry
}

// The old line and its two timber posts belong to landingKits. Hitch a
// bound rush fender to one post, clearing the coping under the fairlead.
// Local water level -1.09. The lower wraps are darkened by immersion.
function fender(art,fine){
  const m=meshWriter(art),sides=fine?10:6
  const wrap=(z,y,r,tint)=>m.lathe(0,y,z,[[r,0],[r+.016,.012],[r+.016,.033],[r,.044]],tint,'reed',sides)
  wrap(-.39,.439,.125,0xe5bb76)
  wrap(-.39,.482,.125,0xd6ad67)
  const knots=[[0,.47,-.26],[0,.152,.08],[0,.11,.299],[0,-.41,.408]]
  for(let i=1;i<knots.length;i++)m.beam(knots[i-1],knots[i],.052,.052,0xc59860,'reed')
  m.lathe(0,0,.408,[[.064,-1.26],[.128,-1.08],[.145,-.64],[.095,-.45],[.031,-.38],[0,-.38]],
    0xab8045,'reed',sides)
  if(fine)for(let i=0;i<9;i++){
    const a=i*2*Math.PI/9,p=(r,h)=>[r*Math.sin(a),h,.408+r*Math.cos(a)]
    m.beam(p(.127,-1.077),p(.142,-.635),.022,.026,i%2?0xd7a765:0x896239,'reed')
    m.beam(p(.142,-.635),p(.08,-.437),.021,.023,0xc89351,'reed')
  }
  for(const [y,r,color] of [[-1.1,.125,0x55432b],[-.951,.14,0x78532c],[-.698,.149,0x826235],[-.492,.106,0xd4ab71]])
    wrap(.408,y,r,color)
  return m.finish('西堤·草把护舷').children[0].geometry
}

export function westKits(art){
  const {shelf,...models}=canalKits(art)
  models.poplar=eastOrchardKits('poplar',0)
  models.plantain=[true,false].map(fine=>({vine:marshModule(art,'plantain',fine).children[0].geometry}))
  models.bar=[{stone:bar(art)}]
  models.fender=[true,false].map(fine=>({reed:fender(art,fine)}))
  return models
}
