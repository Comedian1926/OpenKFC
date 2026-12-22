import {westLots} from './westPort.js'
import {weighHouse} from './weighHouse.js'
import {buildFieldWorks} from './fieldWorks.js'
import {roadKit} from './roadKits.js'
import {villageLots,villages} from './roadVillages.js'
import {addressKey} from './trades.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {place,rng} from '../craft.js'
import {datum} from './relief.js'
import {roomKit} from './households.js'
import {postLots} from './postRoadPlan.js'

const sides=[-1,1],stone=0x948776,cedar=0x855335,oak=0x46291d,straw=0xab874c
function stationKit(art,{use,name,w,d,h}){
  const stable=use==='stable',a=w/2,b=d/2
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  function part(x,z,width,depth,top,bot=0,col=cedar,mat='wood'){
    m.box(x,(top+bot)/2,z,width,top-bot,depth,col,mat)
    contacts.push([x,z,width,depth,top,bot])
  }
  if(stable){
    // A cart can pass through both portals. The lateral pens each have
    // a turning bay, a long manger and an opening towards the courtyard.
    part(0,0,w+.26,d+.26,.105,-.28,stone,'stone')
    for(const s of sides){
      part(s*a,0,.22,d,2.64,.105,0xbca584,'lime')
      part(s*5.55,-b,6.87,.19,2.64,.105,0xbca584,'lime')
      for(const t of sides){
        for(const x of [2.12,5.56,a]){
          part(s*x,t*b,.27,.27,h,0,oak)
          n.box(s*x,.25,t*b,.44,.5,.44,stone,'stone')
          n.beam([s*x,h-1.05,t*b],[s*(x-.93),h-.33,t*b],.138,.15,cedar)
        }
        m.box(0,h-.29,t*b,w+.45,.45,.37,oak)
      }
      for(const x of [2.12,5.56,a]){
        m.box(s*x,h-.34,0,.21,.32,d+1.52,oak)
        part(s*x,-.07,.22,.22,h,.105)
        for(const y of [.54,1.17])m.box(s*x,y,-2.24,.17,.16,4.47,cedar)
        contacts.push([s*x,-2.24,.17,4.47,1.25,.105])
      }
      const x=s*5.53
      part(x,-3.45,6.54,1.08,.88,.105,oak)
      n.box(x,.91,-3.44,6.4,.19,.87,straw,'reed')
      for(const t of sides)n.box(x,.92,-3.44+t*.51,6.54,.32,.127,cedar)
      for(const y of [.48,1.09])m.box(s*5.53,y,b,6.82,.16,.16,cedar)
      contacts.push([s*5.53,b,6.82,.18,1.19,.105])
      silkLamp(n,s*2.73,h-.39,b+.37,1.18)
    }
  }else{
    const deck=.9
    for(const x of [-a,-1.76,1.76,a])for(const z of [-b,0,b]){
      m.box(x,.13,z,.56,1.15,.56,stone,'stone')
      m.box(x,.62,z,.82,.15,.82,stone,'stone')
      part(x,z,.23,.23,h,deck,oak)
    }
    part(0,0,w+.81,d+.84,deck,.64)
    for(let j=1;j<=4;j++)part(0,b+.42+(4.5-j)*.39,3.47,.39,.18*j,-.19,stone,'stone')
    part(0,-b,w,.22,h-.34,deck)
    for(const s of sides){
      part(s*a,0,.24,d,h-.34,deck)
      part(s*(a+1.76)/2,b-.55,a-1.76,.22,h-.36,deck)
      for(let j=0;j<10;j++){
        const y=1.16+j*.34
        n.box(s*(a+1.76)/2,y,b-.417,a-1.76,.054,.081,oak)
        n.box(s*(a+.12),y,0,.071,.054,d,oak)
      }
      m.box(0,h-.26,s*b,w+.46,.42,.31,oak)
      for(const z of [-1.72,.79]){
        const x=s*3.81
        for(let i=0;i<3;i++){
          const u=x+(i-1)*1.08
          m.lathe(u,deck,z,[[.46,0],[.528,1.16],[.47,1.4],[.1,1.51],[0,1.49]],straw,'reed',10)
          for(const y of [.18,1.06])n.lathe(u,deck+y,z,[[.54,0],[.54,.076]],oak,'wood',10)
        }
        contacts.push([x,z,3.26,1.09,deck+1.51,deck])
      }
    }
    part(0,b-.55,3.55,.23,h-.23,3.67,oak)
  }
  const roof={hw:a+1.06,hd:b+1.03,eave:h,hip:stable?.54:0,rise:stable?2.2:2.84,
    gable:stable?null:'brick',local:true,wing:stable?.49:0,tint:stable?0x736f62:0x686c67}
  tiledRoof(m,roof.hw*2,roof.hd*2,roof.rise,'slate',h,0,null,false,0,0,false,0,roof,1.06)
  contacts.push([0,0,2*roof.hw,2*roof.hd,h+roof.rise,h-.46,roof])
  return {body:m.finish(name),detail:n.finish(name+'·细部'),contacts}
}

export function buildPostRoad(root,props,trees,art,plants,solid){
  buildFieldWorks(root,art,solid)
  const kits=new Map()
  for(const lot of [...postLots,...villageLots,...westLots]){
    const {use,id,x,z,side}=lot,yaw=side*Math.PI/2,y=datum(x,z)
    const c=Math.round(Math.cos(yaw)),s=Math.round(Math.sin(yaw))
    if(!kits.has(use)){
      const kit=use==='weigh'?weighHouse:['stable','granary'].includes(use)?stationKit:
        ['wain','press','hostel'].includes(use)?roadKit:roomKit
      kits.set(use,kit(art,lot))
    }
    const {body,detail,contacts}=kits.get(use)
    const main=place(root,body.clone(),x,y,z,yaw)
    const near=place(props,detail.clone(),x,y,z,yaw)
    main.name=id
    if(id.startsWith('road/')||id.startsWith('west-port/')){
      const cell='post/'+Math.floor((x+61)/144)+'/'+Math.floor((z+61)/144)
      for(const group of [main,near])for(const mesh of group.children)
        if(mesh.geometry.index.count>=300&&!mesh.geometry.userData.farIndex)mesh.userData.sharedCell=cell
    }
    for(const [u,v,w,d,h,min=0,roof] of contacts){
      const a=x+c*u+s*v,b=z-s*u+c*v
      solid.push({x:a,z:b,w:(s?d:w)/2,d:(s?w:d)/2,h,min,shift:y-datum(a,b),roof:roof&&{...roof,side:!!s}})
    }
  }
  for(const v of villages)for(const [x,z,kind] of v.trees){
    const seed=addressKey(x,z),size=(kind==='pear'?.77:.57)+.21*rng(seed)()
    const tree=place(trees,plants.tree(kind,seed),x,datum(x,z)-.05,z)
    tree.scale.multiplyScalar(size)
    solid.push({x,z,w:.29*size,d:.29*size,h:4.4*size,min:0})
  }
  // Windbreaks follow the fields. Young trees line the inner edge, with
  // older crowns and gaps on the exposed side. Each strip has its own seed.
  for(const [x,z,dx,dz,count,kind,seed] of postGroves){
    const random=rng(seed)
    for(let i=0;i<count;i++){
      const a=x+i*dx+(random()-.5)*2.4,b=z+i*dz+(random()-.5)*2.1
      const scale=.58+.34*random()+.18*Math.sin(i*.64)
      const tree=place(trees,plants.tree(kind,Math.floor(500*random())),a,datum(a,b)-.079,b)
      tree.scale.multiplyScalar(scale)
      solid.push({x:a,z:b,w:.27*scale,d:.27*scale,h:4.72*scale,min:0})
    }
  }
}
export const postGroves=[
  [-59,2778,5.94,-.14,5,'scholar',528],[-63,2786,-.26,5.83,5,'far',228],
  [49,2777,0,5.89,7,'willow',318],[-60,2836,-.76,5.5,4,'ginkgo',628],
  [-10,2857,-5.35,.9,5,'scholar',5280],[-55,2882,.38,5.46,6,'far',229],
  [50,2872,-.22,5.29,10,'willow',834],[-50,2910,5.34,1.07,7,'far',113],
  [-60,2934,.37,5.65,8,'scholar',552],[-49,2977,5.59,.64,5,'ginkgo',921],
  [54,2935,.17,5.28,9,'far',439],[10,2963,.7,5.33,4,'scholar',581]
]
