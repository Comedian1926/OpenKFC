import {galleryTypes} from './tradeGallery.js'
// The shelf turns onto the left return. The axial display and specialist
// bench stay in their original bays. Dimensions are in tenths of frontage.
export const rearTypes=[7,11,16,23]
export const serviceTypes=[...rearTypes,...galleryTypes]
export const rearDoor=-2.87,rearHalf=.999
export const yardShop=o=>o.trade&&o.plot&&o.rearAccess&&!o.house&&!o.guard&&serviceTypes.includes(o.type)&&!marketShop(o)
export function rearShell(m,w,d,h){
  const k=w/10,x=k*rearDoor,a=rearHalf*k
  const l=x-a,r=x+a,start=d/2-4.93,back=-d/2
  m.face(0)
  m.box(0,.12,(start+back)/2,w,.24,start-back,0x877a6a,'stone')
  m.box(x,.087,back-.262,2*a+.27,.174,.535,0x887464,'stone')
  for(const [p,q] of [[-w/2,l],[r,w/2]]){
    m.box((p+q)/2,h/2,(start+back)/2,q-p,h,start-back,0xb8a285,'lime')
  }
  m.box(x,(h+2.64)/2,(start+back)/2,2*a,h-2.64,start-back,0x5b3726)
  for(const z of [start+.024,back-.021]){
    for(const s of [-1,1])m.box(x+s*(a+.026),1.47,z,.118,2.6,.163,0x70442c)
    m.box(x,2.67,z,2*a+.36,.175,.216,0x492b1c)
  }
  for(const s of [-1,1]){
    const u=x+s*(a+.329)
    m.box(u,1.395,back-.075,.55,2.29,.082,0x89543a)
    for(const v of [.396,1.34,2.38])m.box(u,v,back-.136,.57,.094,.082,0x573524)
  }
}

// Coordinates in metres from the centre of the fitted 7.6 × 5.6 m parcel.
// Keep collision attached to the loaded facade, including during worker
// page replacement. Fallback buildings retain their original solid volume.
export function marketShop(lot){
  if(lot.type!==16||lot.roof?.tier)return
  const x=Math.round(lot.x*100),z=Math.round(lot.z*100)
  // Individual frontages on the northern trade roads.
  if(x===37268&&z===-274196&&lot.trade==='書畫'&&lot.side===1)return '青石市·shop-08'
  if(x===111436&&z===-352481&&lot.trade==='香藥'&&lot.side===1)return '青石市·shop-10'
  if(x===39149&&z===-285868&&lot.trade==='花果'&&lot.side===1)return '青石市·shop-13'
  if(x===41802&&z===-246044&&lot.trade==='蒸餅'&&lot.side===0)return '青石市·shop-14'
  if(x===-43881&&z===54408&&lot.trade==='花果'&&lot.side===0)return '青石市·shop-13'
  if(x===-66268&&z===54421&&lot.trade==='蒸餅'&&lot.side===0)return '青石市·shop-17'
  if(x===-50489&&z===54382&&lot.trade==='花果'&&lot.side===0)return '青石市·shop-06'
  if(x===-49386&&z===56570&&lot.trade==='蒸餅'&&lot.side===2)return '青石市·shop-14'
}

// Qingshi market. Enter the raw-herb shop, turn through the left service
// bay, visit the dispensary, cross the back lane and leave via the tavern.
export const supplyWalk=[
  [-473.84,553,-473.84,542,.19],[-473.84,546,-473.84,542,.04],
  [-473.84,543.15,-473.84,541.56,-.057,0,.64],
  [-476.71,543.15,-476.71,538,.02],[-476.71,539.4487,-474.197,537,.097],
  [-474.197,539.4487,-477.23,536.58,.11],[-474.197,536.49,-477.23,536.58,-.09,0,.58],
  [-474.197,533.967,-477.87,533,.067],[-477.87,533.967,-477.87,529,.11],[-477.87,530.28,-474.32,531,-.134,0,1.3],
  [-477.87,534.09,-481,534.09,.036],[-480.95,534.09,-481,524,.077],
  [-480.95,522,-481,519,.011],[-479.176,519,-479.176,514,.064],
  [-479.176,512.63,-482,512.63,-.054],[-482.046,512.63,-482.046,504,.04],
  [-482.046,504,-461,504,.11],[-470,504,-482.046,511,.22,0,.88]
]

// A cantilevered weather hood over the loading side. Keep the full yard
// clear at cart height. Two-storey shops cover the left-hand delivery bay,
// deeper three-storey plots carry a longer awning across the work wall.
export function loadingHood(m,w,d,fine){
  m.face(2,0,-d/2)
  const x=-rearDoor*w/10,wide=d>8
  const l=wide?-w*.38:x-1.98,r=Math.min(x+1.94,w/2-.09)
  const n=wide?4:2,bay=(r-l)/n,t=wide?1.58:1.15
  const lip=u=>[u,2.98+.13*((2*u-l-r)/(r-l))**4,t]
  const oak=0x835338,dark=0x4b3225
  for(let i=0;i<n;i++){
    const a=l+i*bay,b=a+bay
    m.quad('tiles',wide?0x697775:0x72685b,[a,3.46,0],[b,3.46,0],lip(b),lip(a),[0,0,bay*.68,1])
    m.beam(lip(a),lip(b),.117,.147,dark)
    if(fine)for(let j=0;j<5;j++){
      const u=a+bay*(j+.5)/5
      const [,y]=lip(u)
      m.beam([u,3.39,.03],[u,y-.07,t-.03],.073,.091,oak)
    }
  }
  // Braces sit on the outer jambs, leaving a fully open headway.
  const edge=rearHalf*w/10+.17
  for(const u of wide?[l+.24,l+bay*1.24,x-edge,x+edge]:[x-edge,x+edge]){
    m.box(u,2.928,.169,.133,.889,.21,dark)
    m.beam([u,2.51,.14],[u,2.94,t*.84],.119,.122,oak)
    m.box(u,2.937,t*.48,.172,.13,t*.94,dark)
  }
  m.face(0)
}

// From the wine shop's gallery, descend the return stair and take the
// service aisle. Pass behind the apothecary and come back via the tea shop.
export function wineLaneWalk(){
  const wine=(-556.092),tea=-533.447,x=-11.649
  const turn=(u,v,a,b,pitch,...view)=>[x-v,wine-u,x-b,wine-a,pitch,...view]
  return [
    [-.2,-556.8,x,wine,.26],[-7.78,wine,-15.6,wine,.09],
    turn(0,-1,0,3,.16),turn(0,2.43,3.68,2.43,.16),
    turn(3.68,2.43,3.68,3.92,.11),turn(3.68,3.92,0,3.92,.19),
    turn(0,3.92,0,-4,.06),turn(0,.56,0,-10,.04),
    turn(0,-.83,0,-12,-.19,0,.41),turn(-3.81,-.83,-19,-9,-.16,0,1.14),
    turn(0,-.83,0,2,.06),turn(0,3.92,3.68,3.92,-.19),
    turn(3.68,3.92,3.68,2.43,-.17),turn(3.68,2.43,0,2.43,-.31),
    turn(0,2.43,-3.44,3.21,.02),turn(-3.444,3.21,-3.444,8,.09),
    turn(-3.444,9.13,-3.44,17,.07),[-22.38,-552.648,-22,-541,.07],
    [-22.38,-544,-29,-541,.06],[-22.39,-536,-22,-530,.08],
    [-22.35,-531.8848,-20.55,-534.7,.045,0,.48],[-18.496,-531.8848,-17.59,tea+2.583,.13],
    [-18.496,tea+2.583,-17.55,tea+2.583,.14,0,.51],
    [-13.796,tea+2.583,-13.796,tea,.11],[-13.796,tea,-4,tea,.07],
    [-7.19,tea,0,tea,.17],[-.2,tea,-2,-504,.13]
  ]
}
