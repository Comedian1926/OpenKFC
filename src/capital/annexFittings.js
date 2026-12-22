import {storeGoods} from './storeGoods.js'
import {joinery} from './workshopBench.js'
import {kitchenWork} from './kitchenWork.js'

// A clear strip along the front connects the door, the rear work bay and
// the side shelves. Coordinates are measured above the local stone floor.
export function annexFittings(m,use,variant,block){
  const wood=[0x835337,0x68462e,0x765239][variant],ink=0x38241b
  const jar=(x,h,z,r,t,col)=>m.lathe(x,h,z,[[r*.61,0],[r,t*.42],[r*.94,t*.71],
    [r*.6,t*.91],[r*.68,t*.95],[r*.68,t],[r*.5,t],[r*.5,t*.9],[0,t*.82]],col,'glaze',10)
  const bench=(x,z,w,d,h)=>{
    m.box(x,h-.045,z,w,.09,d,wood)
    for(const i of [-1,1])for(const j of [-1,1])
      m.box(x+i*(w/2-.09),h/2-.045,z+j*(d/2-.09),.1,h-.09,.1,ink)
    block(x,z,w,d,h)
  }
  const rack=(x,z,n)=>{
    for(const i of [-1,1])for(const j of [-1,1])m.box(x+i*.285,1,z+j*.78,.075,2,.075,ink)
    for(let i=0;i<n;i++)m.box(x,.22+i*.54,z,.65,.06,1.62,wood)
    block(x,z,.65,1.64,2)
  }
  if(use===0){
    // Bound chests above the damp floor, sealed jars and a receiving ledger.
    rack(-2.47,-.36,4)
    storeGoods(m,variant,wood,jar)
    for(let i=0;i<4;i++){
      const x=-1.34+i*.86,t=.79+.11*((variant+i)%3)
      jar(x,0,-1.39,.37,t,i%2?0x57352a:0x665a43)
      m.box(x,t+.02,-1.39,.52,.046,.52,wood)
      block(x,-1.39,.74,.74,t)
    }
    bench(2.32,-.15,.81,1.86,.79)
    m.box(2.27,.813,-.21,.43,.046,.56,0xdcc395)
    m.box(2.27,.843,-.4,.33,.016,.037,ink)
    jar(2.32,.79,.4,.114,.17,0x597464)
  }else if(use===1){
    // Ash door faces the cook, chimney against the rear wall. The well
    // water jar sits at the delivery end, apart from the cutting board.
    m.box(1.47,.44,-1.33,2.15,.88,1.04,0x827161,'stone')
    m.box(1.47,.92,-1.33,2.24,.08,1.12,0xb19778,'stone')
    m.box(1.44,1.94,-1.69,.47,1.96,.37,0x857461,'lime')
    block(1.47,-1.33,2.24,1.12,.96)
    for(const x of [.91,2.01]){
      m.box(x,.41,-.799,.4,.39,.04,0x201c1a)
      m.lathe(x,.96,-1.23,[[.19,0],[.34,.15],[.35,.18],[.33,.18],[.31,.14],[0,.04]],0x37322c,'stone',12)
    }
    jar(-1.63,0,-1.29,.49,.99,0x574334)
    block(-1.63,-1.29,.96,.96,.99)
    bench(2.17,.7,1.08,1.44,.82)
    m.box(2.1,.855,.84,.66,.07,.54,0xc89a62)
    kitchenWork(m,variant,jar)
  }else{
    // Joinery in progress, with cut lengths and stacked boards.
    bench(-.2,-1.26,3.6,1,.82)
    joinery(m,variant)
    rack(2.48,-.3,4)
    for(let i=0;i<3;i++)for(let k=0;k<=((i+variant)%3);k++)
      m.box(2.49,.302+i*.54+k*.11,-.3,.41,.104,1.39,0xb08050)
    for(let j=0;j<4;j++)m.beam([-2.24,0,-.94+j*.34],[-2.74,1.65+.2*((j+variant)%3),-.94+j*.34],.135,.21,wood,'wood',true)
    block(-2.49,-.42,.68,1.39,2.08)
  }
}
