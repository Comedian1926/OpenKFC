import {meshWriter} from '../architecture/mesh.js'
import {contact} from './teaCourt.js'

const oak=0x573626,elm=0x94643d,red=0x853924,iron=0x453d34
const ash=0x847969,stone=0xa79982,pale=0xb8ab92

// Half extents in the same frame as the mesh. The stone socket and the
// narrow post have separate bodies. Riders also meet the projecting boards.
function standard(m){
  m.lathe(0,0,0,[[.275,-.14],[.275,.102],[.227,.156],[.198,.31],[.17,.35],[0,.35]],ash,'stone')
  m.box(0,1.61,0,.205,2.56,.205,oak)
  for(const h of [.39,.51,1.846,2.351,2.825])m.box(0,h,0,.224,.041,.224,iron)
  m.box(0,2.891,0,.279,.081,.279,red)
  m.box(0,2.943,0,.32,.041,.32,oak)
  m.lathe(0,2.96,0,[[.148,0],[.071,.082],[.071,.11],[0,.125]],iron,'wood')
  contact(m,0,.024,0,.52,.48)
  return [[0,.275,.275,-.14,.35],[0,.113,.113,.35,3.085]]
}

// The tenon passes through the upright. Shortened top and bottom edges
// leave a clipped end on the destination side, with no painted arrow.
function board(m){
  m.box(.625,0,0,1.49,.382,.106,elm)
  for(const s of [-1,1]){
    m.box(.615,s*.174,0,1.47,.045,.126,oak)
    m.box(.142,s*.106,0,.044,.044,.142,iron)
    m.box(.652,s*.144,0,1.01,.012,.113,red)
    m.beam([1.32,s*.165,0],[1.435,s*.064,0],.124,.052,oak,'wood',true)
  }
  m.box(1.391,0,0,.098,.163,.109,oak)
  m.box(1.281,0,0,.035,.36,.119,red)
  m.box(-.094,0,0,.045,.288,.148,oak)
  return [[.67,.79,.075,-.197,.197]]
}

function inscription(m,art,text){
  const uv=art.label(text,'paper',false,true)
  for(const side of [0,2]){
    m.face(side)
    m.panel('plaque',side?-.714:.714,0,.055,.25*text.length,.274,0xffffff,uv)
  }
}

// Unnumbered way stone with a dressed foot and a recessed waist.
function stonePost(m){
  const x=.78
  m.lathe(x,0,0,[[.31,-.15],[.31,.116],[.249,.174],[.217,.19],[.189,.72],
    [.162,.75],[.162,.81],[.198,.83],[.198,.87],[.142,.96],[0,.985]],stone,'stone')
  m.lathe(x,0,0,[[.174,.758],[.174,.801]],ash,'stone')
  contact(m,x,.023,0,.53,.47)
  return [[x,.31,.31,-.15,.174],[x,.22,.22,.174,.985]]
}

// A short slab on two separate sleepers, the long edge along the road.
function seat(m){
  for(const x of [.513,1.272]){
    m.box(x,.076,0,.246,.412,.38,ash,'stone')
    m.box(x,.301,0,.303,.069,.427,stone,'stone')
  }
  m.box(.892,.392,0,1.208,.115,.493,stone,'stone')
  m.box(.892,.463,0,1.164,.029,.454,pale,'stone')
  contact(m,.892,.023,0,.87,.42)
  return [[.892,.604,.247,-.13,.478]]
}

export function roadMarkerKits(art){
  const cache=new Map()
  return (key,text)=>{
    const id=text?'榜文·'+text:key
    if(!cache.has(id)){
      const m=meshWriter(art)
      const contacts=text?inscription(m,art,text):({standard,board,stonePost,seat})[key](m)
      const group=m.finish(id)
      cache.set(id,{group,contacts:contacts??[]})
    }
    return cache.get(id)
  }
}
