import {rainbowWardCourts} from './rainbowWardPlan.js'
import {northWards} from './northWardPlan.js'
import {facing} from './bearing.js'

// Original address, work, offset along the chosen elevation, quarter turns
// from the front, colourway. Outside corners can extend into the side yard.
// A single unbroken run across a gate or the centre of a hall is never used.
const fronts={
  kiln:[
    ['west','dye',.7,2],['west','wash',-2.86],
    ['samples','pack',-5.2],['samples','linen',6.8,2,1],
    ['family','linen',-6.56],['family','wash',5.93],
    ['home','wash',-4.46],['east','shade',-.69,1,1],['east','wash',3.32,2],['room','weave',2,3]
  ],
  granary:[
    ['grain','shade',3.94],['grain','weave',3.93,2],
    ['hearth','fuel',0,2],['hearth','weave',0,3],['lodge','weave',0,2,1],
    ['tutor','wash',-2.94],['sleep','linen',6.56,0,1],
    ['sleep','wash',-5.55],['kitchen','fuel',0,1]
  ],
  stock:[
    ['home','fuel',-3.68,2],['home','wash',4.2],
    ['poles','timber',0,1],['poles','shade',4.32,2,1],['poles','shade',-4.24],
    ['grain','shade',-3.9,0,1],['grain','weave',-3.9,2],
    ['loom','dye',-1.77,2,1],['loom','wash',-2.81],
    ['sleep','linen',-6.56,0,2],['sleep','wash',-5.76],['sleep','weave',9.98],
    ['tea','wash',3.39],['east','wash',-4.52]
  ],
  mulberry:[
    ['beams','timber',0,3],['beams','shade',-4.3,2],
    ['grain','shade',3.89,0,1],['grain','weave',3.92,2,1],['grain','shade',-3.94,2],
    ['room','fuel',0,2],['home','wash',4.27],['home','weave',-8.21],
    ['family','linen',-6.56,0,1],['family','wash',5.77],
    ['tea','wash',-3.25]
  ],
  glaze:[
    ['tea','wash',3.28],['samples','pack',-5.1,0,1],
    ['samples','linen',-6.8,2,2],['study','weave',0,1],['study','shade',-1.68,2,1],
    ['side','wash',0,1],['loom','dye',-6.55,0,2],
    ['loom','wash',-2.85],['home','wash',4.34],
    ['hearth','fuel',0,1]
  ],
  rush:[
    ['rush','weave',0,1],['bed','wash',1.99],
    ['gate','shade',-3.96,2],['school','wash',0,1],
    ['home','wash',4.14],['loom','dye',-6.57],
    ['outer','shade',3.95,2,1],['hall','linen',-6.56,0,2],
    ['hall','wash',5.8],['east','weave',0,3,1],['kitchen','fuel',0,3]
  ],
  bolts:[
    ['west','weave',0,1,1],['gate','shade',3.98,2,1],
    ['home','linen',6.56],['home','wash',-5.97],
    ['loom','dye',-6.45,0,2],['bed','wash',-2.04],
    ['outer','shade',-3.97,2],['school','wash',2.93],['east','weave',0,1]
  ],
  elm:[
    ['gate','shade',3.95,2],['west','weave',0,1],
    ['kitchen','fuel',0,3],['outer','shade',3.95,2,1],
    ['home','linen',-6.56,0,1],['home','wash',5.97],
    ['bed','wash',2.02],['east','weave',0,1,1],['loom','dye',6.57,0,1]
  ],
  deep:[
    ['gate','shade',-3.97,2,1],['west','weave',0,1,1],
    ['loom','dye',-6.62,0,2],['inner','wash',3.25],
    ['home','linen',6.56],['home','wash',5.83],
    ['east','wash',-2.06],['kitchen','fuel',0,1]
  ],
  ledger:[
    ['gate','shade',3.95,2],['home','linen',-6.56,0,2],
    ['home','wash',5.95],['school','wash',-2.95],
    ['west','weave',0,1],['loom','dye',-6.48,0,1],
    ['east','wash',-2.02],['outer','shade',-4.36,2,1],['stall','weave',0,1,1]
  ]
}

// Full sizes. Ground pieces start outside the 27 cm plinth. The linen
// folds over the original upper rail and rests inside its collision.
export const courtLaneSizes={
  pack:[5.62,1.24,3.04],shade:[3.24,1.55,2.98],
  timber:[6.42,1.34,2.09],fuel:[3.62,1.04,1.52],
  weave:[3.12,1.08,2.39],dye:[3.84,1.12,2.94],
  wash:[1.68,.78,.94],linen:[2.76,.36,4.8]
}

export const courtLaneGroups=[...rainbowWardCourts,...northWards].map(court=>{
  const {id,lots}=court
  const sites=fronts[id.split('/')[1]].map(([unit,kind,offset,turn=0,tone=0])=>{
    const address=id+'/'+unit
    const lot=lots.find(l=>l.id===address)
    const [width,depth,maxHeight]=courtLaneSizes[kind]
    const height=kind==='wash'&&['school','teaHall'].includes(lot.use)?.77:maxHeight
    const [c,s]=facing(lot,turn),side=(lot.side+turn)%4
    const edge=(turn%2?lot.w:lot.d)/2
    // Tuck the dye frames beside the gable back from the cart track.
    const setback=kind==='dye'&&Math.abs(offset)>6?1.15:0
    const rail=lot.use==='loft'?-.1:0
    const out=edge+(kind==='linen'?rail:.34+depth/2-setback)
    return {id:address+'/'+kind+'/'+turn,address,court:id,kind,side,tone,
      x:lot.x+c*offset+s*out,z:lot.z-s*offset+c*out,
      width,depth,height,lot}
  })
  return {id,sites}
})
export const courtLaneSites=courtLaneGroups.flatMap(group=>group.sites)
