import {waters} from './survey.js'

// Gaps along the actual coping, not offsets from the river centreline.
// The two berths at the bend frame the view upstream from the south bank.
// side, bank X, working bay, side of aisle, outgoing load, load setback.
const pins=[
  [0,482,'haul',1,'reeds',-.57],
  [1,642,'sort',1,'bales',.38],
  [0,754,'kiln',-1,'sieves',-.32],
  [1,884,'dry',-1,'reeds',.21],
  [1,962,'haul',-1,'bales',.58],
  [0,1031,'sort',-1,'sieves',-.44],
  [0,1295,'dry',1,'sieves',-.39],
  [1,1352,'kiln',1,'reeds',.36],
  [1,1520,'sort',1,'reeds',-.17],
  [0,1773,'haul',1,'sieves',.34],
  [0,2102,'kiln',-1,'bales',-.42],
  [1,2406,'dry',1,'bales',.28],
  [0,2556,'sort',-1,'bales',-.29],
  [1,2710,'haul',-1,'reeds',.49]
]

export const platforms={long:[8.1,4.08],wide:[7.8,3.58],short:[7.5,3.18]}
export const deckHeight=.12
const {sections}=waters.find(w=>w.name==='汴河')
export const freightSites=pins.map(([side,x,work,sign,load,offset])=>{
  const i=sections.findIndex(p=>p[side][0]>=x)
  const [a,b]=sections[i-1][side],[c,d]=sections[i][side]
  const length=Math.hypot(c-a,d-b)*(side?-1:1)
  const u=(c-a)/length,v=(d-b)/length,z=b+(x-a)*v/u
  const point=(s,t)=>[x+s*u-t*v,z+s*v+t*u]
  const base=work==='haul'?'long':work==='dry'?'short':'wide'
  const [width,depth]=platforms[base],mid=depth/2-.48
  // +Z is always waterward. Keep the windlass on the landward end even
  // when the working bay switches banks. Clear aisle to the outer beam.
  const parts=[
    [base,0,0,mid],
    [work,sign*1.8,deckHeight,mid],
    [load,-sign*(width/2-1.32),deckHeight,mid+offset]
  ]
  return {id:'bian-freight/'+side+'/'+x,x,z,side,point,axis:[u,v],yaw:Math.atan2(-v,u),
    width,depth,aisle:-sign*.68,parts}
})
