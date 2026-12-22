import {supplyWardLots,supplyPoint} from './supplyWardPlan.js'
import {yawOf} from './bearing.js'
import {datum} from './relief.js'

// House centre, then metres along the frontage and out towards the lane.
// Turn the long loads down the gables. In particular, the west mouths of
// both porter halls have a live exchange at the other end of the rail.
const stops=[
  // South bend. Leave the handover and the return branch behind the hall.
  [-629,-2877.25,'cart',4.25,-.25,1],
  [-629,-2877.25,'grain',5.75,.75,1],
  [-629,-2877.25,'bench',-4,1,-1],
  [-607.2,-2875,'grain',4.26,1.21,1],
  [-591.8,-2885,'yoke',-3.43,.82,-1],
  [-586.6,-2875,'scale',-3.87,4.18],
  [-586.6,-2875,'grain',-6.24,4.14],
  [-576,-2874,'yoke',-2.83,2.9],
  [-570,-2844.2,'scale',-2.27,2.87],
  [-570,-2844.2,'grain',-3.49,.76,-1],
  [-578,-2829,'cart',5.12,2.28,1],
  [-585,-2804,'bench',-2.8,2.91],
  [-585,-2794,'yoke',-3.44,3.92],

  // The towpath enters from the west. Weigh before the ticket gate,
  // unload into the gap by the sample room, rest opposite the watch.
  [-674,-3745,'yoke',-3.51,2.92],
  [-674,-3745,'grain',-4.13,.82,-1],
  [-656,-3746,'scale',3.02,3.32],
  [-656,-3746,'grain',5.07,1.49,1],
  [-636,-3752,'cart',4.64,.69,-1],
  [-626,-3752,'grain',-5.3,3.45,-1],
  [-615,-3752,'grain',-6.04,.7,-1],
  [-613.7,-3740,'yoke',-4.14,2.8],
  [-605,-3752,'grain',4.58,1.23,1],
  [-578,-3752,'bench',-2.81,3.18],
  [-578,-3752,'yoke',-4.75,1.4,-1],
  [-578,-3729,'grain',-2.7,3],
  [-554,-3745,'bench',-2.95,2.95],
  [-567,-3751,'scale',-5.18,2,-1],
  [-567,-3751,'grain',-5.1,-.31,-1],

  // North bend. The bulk goods turn south at the watch tower.
  // Only the cloth loads continue to the eastern packing room.
  [-628.2,-4471,'grain',-1.93,2.83],
  [-628.2,-4471,'yoke',-3.49,.72,-1],
  [-608,-4471,'scale',-5.12,3.17,-1],
  [-608,-4471,'grain',-5.1,.79,-1],
  [-608,-4459,'cart',4.63,.38,1],
  [-573,-4472,'grain',2.9,3.32],
  [-573,-4459,'bench',3.9,4.12],
  [-577,-4447,'grain',-6.28,2.72,-1],
  [-577,-4447,'yoke',-6.4,.34,-1],
  [-562,-4472,'bale',6.12,1.43,1],
  [-541,-4472,'coat',-2.61,3.32],
  [-541,-4472,'bale',-4.89,2.85,-1],
  [-530.8,-4472,'bench',2.6,2.85],
  [-513,-4472,'dray',-4.95,.21,-1],

  // Issue and mending yards on the two overland approaches.
  [-370.5,-3895,'bale',3.45,2.71,1],
  [-352,-3884,'bench',-4,1.18,-1],
  [-328,-3894,'coat',-2.7,3.13],
  [-328,-3894,'bale',-4.45,1.21,-1],
  [-296,-3896,'coat',-2.81,3.33],
  [-296,-3896,'bale',4.81,1.02,1],
  [-285,-3896,'bench',-3.37,3.85],
  [-285,-3896,'yoke',-5.88,3.73,-1],
  [-263,-3751,'coat',-3.4,3.32],
  [-263,-3751,'bale',-4.78,1.72,-1],
  [-264.17,-3740,'yoke',1.91,2.82],
  [-284,-3751,'bale',6.1,1.12,1],
  [-284,-3740,'bench',-2.87,3.21],
  [-295,-3751,'dray',4.85,.67,1],
  [-295,-3751,'bale',-4.62,1.22,-1],
  [-330,-3743,'coat',-4.41,.71,-1],
  [-341,-3752,'grain',4.38,.84,1],
  [-341,-3741,'bench',-3.38,3.93],
  [-352,-3752,'dray',4.94,.37,1]
]

export function supplyCargoPlan(){
  return stops.map(([a,b,kind,u,v,turn=0])=>{
    const house=supplyWardLots.find(l=>l.x===a&&l.z===b)
    const [x,z]=supplyPoint(house,u,v)
    return {house,kind,id:house.id+'/cargo/'+kind,x,y:datum(x,z),z,yaw:yawOf(house,turn)}
  })
}
