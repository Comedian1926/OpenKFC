import {facing} from './bearing.js'

// Fictional extensions of the east towpath. The narrow transverse sheds
// turn their ridges across the lane. Use the clear centre bay for carts.
export const cartStreetTypes={}
for(const [use,name,w,d,h,rise,hip,wing,width,levels=1,open=false] of [
  ['scale','过秤廊',7.2,4.6,4.83,1.82,.44,.37,3.62,1,true],
  ['relay','穿担棚',6.4,3.8,3.86,1.46,.7,.27,3.28,1,true],
  ['tally','交割行楼',12,8.2,7.35,2.82,.52,.69,3.24,2],
  ['grain','分斛行',9.6,5,4.58,2.27,0,0,2.88],
  ['wheel','辋辐作',8.4,4.5,4.2,2.09,0,0,2.34],
  ['shed','歇辕车棚',10.8,6,4.45,1.71,.29,.23,3.74,1,true],
  ['water','饮骡长廊',10.2,3.6,3.55,1.35,.24,.1,3.44,1,true],
  ['harness','挽具铺',6.6,3.6,3.51,1.62,.52,.29,2.04],
  ['tea','车脚茶寮',7.6,4.8,3.89,2,.82,.48,2.48],
  ['inn','车夫通铺楼',13.6,8.6,10.3,3.46,.86,.85,2.92,3]
]){
  const over=levels>1?1:.73
  cartStreetTypes[use]={use,name,w,d,h,rise,hip,wing,width,levels,open,over}
}
export const cartStreetLots=[],cartStreetPaths=[],cartStreetWalls=[]
function row(group,entries){
  for(const [key,use,x,z,side] of entries)
    cartStreetLots.push({...cartStreetTypes[use],id:'cart-street/'+group+'/'+key,x,z,side})
}
function line(array,points,width){
  for(let i=1;i<points.length;i++){
    const segment=[...points[i-1],...points[i]]
    segment.id='cart-street/'+(width?'path':'wall')+'/'+segment.join('/')
    if(width)segment.push(width)
    array.push(segment)
  }
}
const way=(width,...points)=>line(cartStreetPaths,points,width)
const wall=(...points)=>line(cartStreetWalls,points)

// Leave the bend of the main road unpaved. Split the first consignment
// beside the old tree, then pass it through to the back of the court.
row('bend',[
  ['west','wheel',-616.5,-3229.54,0],
  ['stall','harness',-606,-3229.6,0],
  ['weigh','scale',-594,-3235.9,0],
  ['mill','grain',-582.7,-3240.3,0],
  ['east','relay',-566,-3236.22,0]
])
way(1.6,[-616.5,-3227],[-616.5,-3226],[-606,-3225.7],[-594,-3225.7])
way(1.44,[-606,-3225.7],[-606,-3227.5])
way(2.4,[-594,-3225],[-594,-3233.3])
way(2,[-594,-3238.5],[-594,-3243.2])
way(2.1,[-594,-3231.5],[-588,-3231.5],[-588,-3236],[-571.3,-3236])
way(1.5,[-571.3,-3236],[-571.3,-3233.09],[-566,-3233.09])
way(1.76,[-582.7,-3236],[-582.7,-3237.2])
wall([-599.4,-3234],[-599.4,-3243],[-597,-3243])

// Pass through three different working bays from the towpath. The last
// court has a high counting room facing the single-storey measure shop.
row('quay',[
  ['repair','wheel',-644,-3325,1],
  ['sling','relay',-636,-3311.5,3],
  ['balance','scale',-620,-3311.9,3],
  ['strap','harness',-615,-3320.36,0],
  ['shoulder','relay',-606,-3313.8,3],
  ['count','tally',-588,-3319.9,0],
  ['bridle','harness',-577.8,-3318.6,3],
  ['bushel','grain',-572,-3303.3,2],
  ['rest','water',-546,-3322,0]
])
way(2.8,[-648,-3311.5],[-638.2,-3311.5])
way(2.7,[-633.8,-3311.5],[-622.6,-3311.9])
way(2.6,[-617.4,-3311.9],[-608.2,-3313.8])
way(2.5,[-603.8,-3313.8],[-598,-3313.8],[-595,-3312],[-571,-3312])
way(1.74,[-571,-3312],[-546,-3312],[-546,-3319.9])
way(1.85,[-639.8,-3311.5],[-639.8,-3325],[-641.45,-3325])
way(1.46,[-615,-3312.4],[-615,-3318.26])
way(2.36,[-588,-3312],[-588,-3315.5])
way(1.46,[-573,-3312],[-573,-3318.6],[-575.7,-3318.6])
way(2.14,[-572,-3312],[-572,-3306.1])
wall([-596.5,-3316],[-596.5,-3318.5],[-595.6,-3318.5])
wall([-579,-3309],[-579,-3298],[-575,-3298])
wall([-566,-3309],[-566,-3308])

// Existing lane from the towpath ends west of a rotated garden wall.
// Leave that pinch point alone. Empty carts have a full return around
// the trough and enter the long north lane between the paired sheds.
row('turn',[
  ['entry','scale',-591,-3427.4,3],
  ['trough','water',-569,-3425.9,2],
  ['axle','wheel',-567,-3416.6,2],
  ['yoke','harness',-576.9,-3416.4,2],
  ['west','shed',-587.55,-3440.4,1],
  ['east','harness',-574.7,-3444,3],
  ['bench','tea',-575.3,-3463.2,3],
  ['rim','wheel',-586.5,-3465.5,1],
  ['inn','inn',-579.4,-3476.9,0]
])
way(2.8,[-594.7,-3427.4],[-593.6,-3427.4])
way(3,[-588.4,-3427.4],[-581,-3427.4],[-581,-3432],[-558.2,-3432],
  [-558.2,-3421.6],[-581,-3421.6],[-581,-3427.4])
way(3.2,[-581,-3432],[-581,-3455.6])
way(2.4,[-581,-3455.6],[-581,-3469.5],[-579.4,-3469.5],[-579.4,-3472.3])
way(2.2,[-581,-3440.4],[-584.25,-3440.4])
way(1.46,[-581,-3444],[-576.8,-3444])
way(1.8,[-581,-3465.5],[-583.95,-3465.5])
way(2,[-581,-3463.2],[-578,-3463.2])
way(1.8,[-567,-3421.6],[-567,-3419.15])
way(1.46,[-576.9,-3421.6],[-576.9,-3418.5])
wall([-592.7,-3435.7],[-592.7,-3446],[-591.9,-3446])
wall([-589.6,-3460],[-589.6,-3453],[-586,-3453])
wall([-555.9,-3433],[-555.9,-3421.7])
wall([-585.7,-3483.1],[-570.7,-3483.1],[-570.7,-3474])

// A sliver between two old eave lines carries the lane east to the
// eastern cart shed. Keep the copse beyond its final gable untouched.
row('east',[
  ['north','water',-537.3,-3461.3,0],
  ['south','harness',-534.8,-3451.1,2],
  ['gate','relay',-503.9,-3454.1,3],
  ['scale','scale',-482.5,-3456.9,3],
  ['wheel','wheel',-472.6,-3455.7,3],
  ['porters','relay',-461.5,-3455.73,3],
  ['ledger','tally',-444.7,-3457.25,3],
  ['yard','shed',-430,-3456.8,3]
])
way(1.72,[-581,-3455.6],[-512,-3455.6],[-506.1,-3454.1])
way(1.8,[-537.3,-3455.6],[-537.3,-3459.2])
way(1.46,[-534.8,-3455.6],[-534.8,-3453.2])
way(2,[-501.7,-3454.1],[-492,-3454.1],[-489,-3456.9],[-485.1,-3456.9])
way(1.58,[-479.9,-3456.9],[-475.15,-3455.7])
way(1.8,[-470.05,-3455.7],[-463.7,-3455.73])
way(2,[-459.3,-3455.73],[-452,-3457.25],[-449.1,-3457.25])
way(2.3,[-440.3,-3457.25],[-433.3,-3456.8])
wall([-451,-3451],[-451,-3449.5],[-442,-3449.5])
wall([-436.6,-3452.4],[-436.6,-3449.7],[-428,-3449.7])

export function cartStreetDaylight(field){
  for(const lot of cartStreetLots){
    const {x,z,w,d,width,open}=lot,[c,s]=facing(lot)
    for(const k of [1,-1]){
      field.opening(x+k*s*d/2,z+k*c*d/2,k*c,k*s,width,-w/2,w/2)
      if(lot.use==='wheel'&&k===1){
        const u=-(w+width+.28)/4
        field.opening(x+c*u+s*d/2,z-s*u+c*d/2,c,s,(w-width)/2-.42,-w/2-u,w/2-u)
      }
      if(open)field.opening(x+k*c*w/2,z-k*s*w/2,-k*s,k*c,d-.32,-d/2,d/2)
    }
  }
}
const clearings=cartStreetLots.map(({x,z,w,d,side,over})=>
  [x,z,(side%2?d:w)/2+over+.3,(side%2?w:d)/2+over+.3])
for(const [x,z,a,b,w=.62] of [...cartStreetPaths,...cartStreetWalls])
  clearings.push([(x+a)/2,(z+b)/2,Math.abs(x-a)/2+w/2+.4,Math.abs(z-b)/2+w/2+.4])
export function cartStreetClearing(x,z){
  if(x< -651||x> -420||z< -3486||z> -3222)return false
  return clearings.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}

// Stand on each landing before turning. The second flight climbs back
// towards the street and returns by the same cut in the upper deck.
export function cartStreetVisit(lot){
  const {x,z,d,levels}=lot,[c,s]=facing(lot),r=d/2+1
  const points=[[0,r],[0,0]]
  if(levels>1){
    const up=[[0,3.24],[4.55,3.24],[4.55,-3.24],[0,-3.24]]
    if(levels===3)up.push([-4.55,-3.24],[-4.55,3.24],[0,3.24])
    points.push(...up,[0,0],...up.reverse())
  }
  points.push([0,-r])
  return points.map(([u,v])=>[x+c*u+s*v,z-s*u+c*v])
}

function tour(key,name,points){
  const path=[],visited=new Set()
  for(const [i,[x,z]] of points.entries()){
    const [u,v]=points[i+1]??points[i-1]
    const count=i===points.length-1?1:Math.ceil(Math.hypot(x-u,z-v)/18)
    const room=cartStreetLots.find(l=>Math.hypot(l.x-x,l.z-z)<.1)
    // Look across the work bay at the stop. On the second visit to the
    // inn's centre we are upstairs, facing the curtained beds on the right.
    if(room){
      const [c,s]=facing(room)
      const focus=room.use==='inn'&&visited.has(room.id)?3:-3
      path.push([x,z,x+c*focus,z-s*focus,room.use==='scale'?.02:-.18,0,.8])
      visited.add(room.id)
    }
    for(let j=room?1:0;j<count;j++){
      const a=x+(u-x)*j/count,b=z+(v-z)*j/count
      path.push([a,b,u,v,.09])
    }
  }
  return {id:'cart-street/walk/'+key,name,path}
}
const visit=key=>cartStreetVisit(cartStreetLots.find(l=>l.id==='cart-street/'+key))
export const cartStreetWalks=[
  tour('bend','出转运仓循纤道看过秤',[
    [-573.55,-3168],[-626,-3168],[-650.4,-3168],[-650.4,-3220],[-621,-3220],
    [-594,-3217.5],[-594,-3226],[-594,-3235.9],[-594,-3243.2],[-594,-3231.5],
    [-588,-3231.5],[-588,-3236],[-582.7,-3236],[-582.7,-3240.3],[-582.7,-3236],
    [-588,-3236],[-588,-3231.5],[-594,-3231.5],[-594,-3217.5],[-621,-3220],[-650.4,-3220]
  ]),
  tour('quay','沿五丈河穿担登交割行楼',[
    [-650.4,-3220],[-650.4,-3300.5],[-651.5,-3311.5],[-636,-3311.5],[-622.6,-3311.9],
    [-620,-3311.9],[-617.4,-3311.9],[-608.2,-3313.8],[-606,-3313.8],[-598,-3313.8],
    [-595,-3312],[-588,-3312],...visit('quay/count'),[-588,-3312],[-572,-3312],
    [-572,-3303.3],[-572,-3312],[-595,-3312],[-598,-3313.8],[-608.2,-3313.8],
    [-617.4,-3311.9],[-622.6,-3311.9],[-636,-3311.5],[-651.5,-3311.5]
  ]),
  tour('turn','从纤道支巷过回车院登通铺楼',[
    [-651.5,-3311.5],[-657.5,-3371.5],[-665.68,-3408.84],[-620,-3418.8],
    [-615,-3418.1],[-602,-3418.1],[-595.5,-3419.6],[-595.5,-3427.4],[-591,-3427.4],[-581,-3427.4],
    [-581,-3421.6],[-558.2,-3421.6],[-558.2,-3432],[-581,-3432],[-581,-3440.4],
    [-587.55,-3440.4],[-581,-3440.4],[-581,-3463.2],[-575.3,-3463.2],[-581,-3463.2],
    [-581,-3469.5],[-579.4,-3469.5],...visit('turn/inn'),[-579.4,-3469.5],[-581,-3469.5],[-581,-3455.6]
  ]),
  tour('east','穿担廊过轮作访东行车棚',[
    [-581,-3455.6],[-537.3,-3455.6],[-537.3,-3461.3],[-537.3,-3455.6],
    [-512,-3455.6],[-506.1,-3454.1],[-503.9,-3454.1],[-492,-3454.1],
    [-489,-3456.9],[-482.5,-3456.9],[-479.9,-3456.9],[-475.15,-3455.7],
    [-472.6,-3455.7],[-461.5,-3455.73],[-459.3,-3455.73],[-452,-3457.25],
    ...visit('east/ledger'),[-430,-3456.8],[-425,-3456.8]
  ])
]

// Branches for the side shops bypassed by the four long haulage routes.
// Return by the same threshold when a yard has no paved rear approach.
function callAt(key,rear=false){
  const [front,inside,back]=visit(key)
  const outside=rear?back:front
  return [outside,inside,outside]
}
export const cartStreetRounds=[
  tour('spokes','弯巷选辋辐过穿担棚',[
    [-616.5,-3226],...callAt('bend/west'),[-616.5,-3226],[-606,-3225.7],
    ...callAt('bend/stall'),[-606,-3225.7],[-594,-3225.7],[-594,-3231.5],
    [-588,-3231.5],[-588,-3236],[-571.3,-3236],[-571.3,-3233.09],...visit('bend/east')
  ]),
  tour('tackle','码头修轮配挽具到饮骡廊',[
    [-651.5,-3311.5],[-639.8,-3311.5],[-639.8,-3325],...callAt('quay/repair'),
    [-639.8,-3325],[-639.8,-3311.5],[-636,-3311.5],[-622.6,-3311.9],[-620,-3311.9],
    [-617.4,-3311.9],[-615,-3312.4],...callAt('quay/strap'),[-615,-3312.4],
    [-608.2,-3313.8],[-606,-3313.8],[-598,-3313.8],[-595,-3312],[-573,-3312],
    [-573,-3318.6],...callAt('quay/bridle',true),[-573,-3318.6],[-573,-3312],
    [-546,-3312],...callAt('quay/rest'),[-546,-3312]
  ]),
  tour('watering','绕饮槽访回车院与东巷作铺',[
    [-581,-3421.6],[-576.9,-3421.6],...callAt('turn/yoke'),[-576.9,-3421.6],
    [-567,-3421.6],...callAt('turn/axle'),[-567,-3421.6],[-558.2,-3421.6],
    [-558.2,-3432],[-569,-3432],...callAt('turn/trough'),[-569,-3432],[-581,-3432],
    [-581,-3444],...callAt('turn/east'),[-581,-3444],[-581,-3465.5],...callAt('turn/rim'),
    [-581,-3465.5],[-581,-3455.6],[-534.8,-3455.6],...callAt('east/south'),[-534.8,-3455.6]
  ])
]
