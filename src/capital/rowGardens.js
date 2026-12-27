import {meshWriter} from '../architecture/mesh.js'
import {rowPassages} from './rowAddresses.js'
import {cane,spray,bloom} from './southwestVine.js'
import {yardShrub,yardTree} from './southwestTrees.js'

// The old vine starts a hand's breadth from the right wall, catches
// the end of the tie, then follows the outside lip. Only the tips close
// to the wall hang down into the shade. Keep the riding line open.
function overTie(m,g,fine){
  const right=g.x+g.w/2-.047,front=g.z+g.d/2
  const at=(u,y,v)=>[right-u,y,front+v]
  const stem=[
    at(.116,-.072,-.43),at(.065,.506,-.364),at(.159,.977,-.449),
    at(.079,1.416,-.322),at(.108,1.768,-.224),at(.062,2.295,-.323),
    at(.121,2.653,-.236),at(.205,2.803,-.161),at(.361,2.948,.041),
    at(.637,3.146,.085),at(.799,3.139,.017),at(1.096,3.184,-.049),
    at(1.419,3.176,.032),at(1.825,3.147,.059),at(2.137,3.207,-.107)
  ]
  const droop=[stem[8],at(.533,2.811,.092),at(.506,2.602,.13),at(.596,2.388,.171)]
  const fork=[stem[5],at(.082,2.384,-.627),at(.146,2.686,-.759),
    at(.284,2.873,-.953),at(.507,2.969,-1.102)]
  const tip=[stem[11],at(1.238,3.212,.147),at(1.342,3.09,.226),at(1.514,2.959,.233)]
  for(const [path,r] of [[stem,.046],[droop,.018],[fork,.019],[tip,.013]])cane(m,path,r,fine)
  for(const [n,p] of [stem,droop,fork,tip].entries()){
    for(let i=1;i<p.length;i++){
      if(!n&&i<3)continue
      const seed=1123+n*381+i*73
      const length=n===3||!n&&i>10?.118:.188
      const a=n===2?3.62:1.79+.65*Math.sin(7*i+n)
      spray(m,p[i],a,n===1?-.73:.46*Math.sin(.93*i),length,seed,fine)
      if(fine&&i<p.length-1)spray(m,p[i],a+1.27,.66,length*.83,seed+37,true)
    }
  }
  if(fine)for(const [pt,len] of [[stem[9],.293],[stem[8],.244],[tip[1],.183],[droop[2],.211]])
    bloom(m,pt,len,4621+len*1000)
}

export function rowGarden(art,g,fine){
  const m=meshWriter(art)
  const lip=g.z+g.d/2,right=g.x+g.w/2-.047
  // Pruning keeps a light well above the path. Bend just the outer
  // leaves, with the same clearance on both sides of the LOD change.
  function edge(left){
    const sign=left?-1:1
    return p=>{
      const inner=sign*(p.x-g.x),outer=g.w/2-.226
      if(inner<.938)p.x=g.x+sign*(.938-.219*Math.tanh((.938-inner)/.219))
      if(inner>outer&&p.z<3.283){
        const spread=.162+.71*Math.max(0,p.z-3.012)
        p.x=g.x+sign*(outer+spread*Math.tanh((inner-outer)/spread))
      }
      return p.toArray()
    }
  }
  if(g.tree){
    const {x,z,height}=g.tree
    yardTree(m,x,z,height,1206,fine)
    yardShrub(m,x+.318,z-.703,.914,643,fine)
    yardShrub(m,4.183,lip+.468,.652,989,fine,edge(true))
  }else if(g.garden==='hedge'){
    // A cut hedge at the end of the garden fence, with taller shoots
    // towards the empty corner of the neighbouring wall.
    yardShrub(m,3.911,3.561,.729,701,fine)
    yardShrub(m,4.227,3.368,1.276,1289,fine,edge(true))
    yardShrub(m,4.218,2.488,.827,1347,fine,edge(true))
    yardShrub(m,right-.227,lip+.163,.574,776,fine,edge(false))
  }else if(g.garden==='vine'){
    overTie(m,g,fine)
    yardShrub(m,right-.191,lip-.517,.876,763,fine,edge(false))
  }
  const model=m.finish('夹巷·'+g.garden)
  for(const mesh of model.children)if(mesh.material===art.yardCrown)
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
  return model
}

export function rowGardenKits(art,batch,plants){
  const [bark,crown]=plants.tree('willow',1,3).children
  const yard={...art,yardBark:bark.material,yardCrown:crown.material}
  return new Map(rowPassages.map(g=>[g.garden,[false,true].map(fine=>batch(rowGarden(yard,g,fine),1,fine))]))
}
