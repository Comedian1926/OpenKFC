import {facing} from './bearing.js'
import {stoneLaneLots,stoneLaneVisit,stoneLaneWalks} from './stoneLanePlan.js'

// Local targets in stoneLaneKits. Look across the working aisle at the
// shuttle, spindle, hem, labels or cutting rule, never into the exit wall.
const views={
  loom:[-3.13,.67,-.18],
  reel:[2.6,.47,-.1],
  dry:[-3.87,1.58,.04],
  dye:[-3.6,1.37,-.21],
  chest:[2.93,1.36,-.25],
  pack:[-2.2,-.86,-.49],
  cord:[2.4,-.92,.04],
  measure:[-3.4,1.24,-.24],
  home:[-2.71,.8,-.24],
  exchange:[2.71,.8,-.24]
}

function guide(key,name,plan){
  const points=[]
  function lane(x,z){points.push([x,z])}
  // The row and street coordinate identify the address even on opposite
  // banks. The three shuttle workshops face east, across the old yards.
  function enter(row,x){
    const lot=stoneLaneLots.find(l=>l.id.startsWith('stone-lane/'+row+'/')&&l.x===x)
    const {use,z,levels}=lot,[c,s]=facing(lot)
    function look(v,uTarget,vTarget,pitch){
      points.push([x+s*v,z+c*v,x+c*uTarget+s*vTarget,z-s*uTarget+c*vTarget,pitch,0,1])
    }
    // Stop a quarter metre in from the usual stair approach, so even
    // the shallower home has over a metre of floor behind the traveller.
    const aisle=levels>1?3.03:0
    look(aisle,...views[use])
    if(levels===1)return
    // Follow the surveyed landings. At the exchange step away from the
    // stair to inspect the folded bolts before taking the opposite flight.
    const [foot,head,second,farFoot,farHead,third]=stoneLaneVisit(lot).slice(3)
    function flight(start,end,pitch){
      const [a,b]=start,[u,v]=end
      points.push(start,[u,v,u+(u-a)/2,v+(v-b)/2,pitch,0,0])
    }
    flight(foot,head,.24)
    points.push(second)
    if(levels===3){
      look(-.8,2.58,0,-.24)
      points.push(second)
      flight(farFoot,farHead,.24)
      points.push(third)
    }
    // Sight the foot of the cot past the end of its screen.
    look(2.5,levels===3?3.4:-3.4,1.16,-.29)
    if(levels===3){
      points.push(third)
      flight(farHead,farFoot,-.44)
    }
    points.push(second)
    flight(head,foot,-.44)
    lane(x+s*aisle,z+c*aisle)
  }
  function spur(row,x,z){
    lane(x,z)
    enter(row,x)
    lane(x,z)
  }
  plan(lane,enter,spur)
  // Keep looking down long streets until the last four metres, then
  // turn towards the opening. The next guide starts at the same junction.
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p
    if(i){
      const [u,v]=points[i-1],dx=x-u,dz=z-v,len=Math.hypot(dx,dz)
      if(len>14)path.push([x-4*dx/len,z-4*dz/len,x,z,.04,0,0])
    }
    const [a,b]=points[i+1]??points[i-1]
    path.push(p.length>2?p:[x,z,a,b,.05,0,0])
  }
  return {id:'stone-lane/walk/'+key,name,path}
}

export const stoneVisits=[
  ...stoneLaneWalks,
  guide('spindle','桑巷看花机赏晒绫访两库',(lane,enter,spur)=>{
    lane(719,555);lane(719,590.5);lane(733,590.5);lane(733,584)
    spur('spindle',740,584)
    spur('mulberry',752,584)
    spur('mulberry',763.4,584)
    spur('spindle',767,584)
    spur('spindle',779,584)
    lane(791,584)
    enter('spindle',791)
    enter('mulberry',791)
    lane(791,584)
    spur('spindle',801.5,584)
    spur('mulberry',805,584)
    spur('mulberry',826.5,584)
    lane(831.46,584);lane(831.46,555);lane(860,555)
  }),
  guide('shuttle','靛巷穿缫丝间过晒廊入绦带肆',(lane,enter,spur)=>{
    lane(860,555);lane(860,589.5)
    spur('blue',881.5,589.5)
    lane(894,589.5);lane(894,581)
    enter('shuttle',898)
    lane(902,581);lane(902,586.6)
    lane(913.5,586.6);lane(913.5,581)
    enter('shuttle',917.6)
    lane(913.5,581);lane(913.5,589.5)
    // The L-shaped wall closes the south and west sides of the shed.
    lane(950,589.5);lane(950,582)
    enter('shuttle',943)
    lane(950,582);lane(950,589.5)
    lane(966,589.5);lane(972,587.8)
    // Cross both open gables under the hanging silk.
    lane(975,587.8)
    enter('blue',975)
    lane(982,580.3)
    enter('blue',987)
    lane(987,587.8)
    lane(1011,587.8);lane(1011,574.7)
    spur('bolt',1041,574.7)
  }),
  guide('store','绢库后巷登寝楼看沉缸',(lane,enter,spur)=>{
    lane(1041,574.7)
    lane(1057,574.7);lane(1057,579.6)
    spur('store',1056,579.6)
    spur('store',1083,579.6)
    spur('store',1095,579.6)
    spur('yard',1096.5,579.6)
    spur('store',1110,579.6)
    lane(1131,579.6)
    enter('store',1131)
    lane(1136,585.4);lane(1136,587.7)
    enter('store',1144)
    lane(1144,579.6)
    spur('store',1174,579.6)
    spur('yard',1183.2,579.6)
    spur('store',1198,579.6)
  }),
  guide('pier','东梢穿机房过量裁堂访北巷机户',(lane,enter,spur)=>{
    lane(1198,579.6)
    lane(1224,579.6)
    enter('store',1224)
    enter('east',1224)
    lane(1224,560.4)
    spur('east',1208,560.4)
    spur('north',1175,550)
    // Reuse the four through-houses to reach the diagonal north road.
    lane(1152,550);lane(1152,519);lane(1152,489.1)
    lane(1116.5,491.8)
    enter('north-pier',1116.5)
    lane(1116.5,509)
  }),
  guide('guild','北巷验绫登楼穿寝舍看后院花机',(lane,enter,spur)=>{
    lane(1116.5,509);lane(1113,509)
    enter('north-pier',1113)
    lane(1113,539);lane(1117,541.6)
    enter('north',1117)
    lane(1117,541.6);lane(1113,538);lane(1095,536)
    enter('north-back',1095)
    lane(1094,536)
    enter('north',1094)
    lane(1094,550)
    spur('north',1060.6,550)
    lane(1048,550)
    enter('north',1048)
    lane(1048,536);lane(1034.5,536)
    enter('north-back',1034.5)
    lane(1034.5,555)
  })
]
