import {cornerSite,westCornerAt} from './westCornerHome.js'
import {avenueApproach,southRow,xunApproach} from './avenueApproach.js'
import {eastApproach} from './eastApproach.js'
import {westApproach} from './westApproach.js'
import {familyHome,homeTypes} from './familyRooms.js'

// The two Fengqiu gates already have fitted wings. These are fictional uses
// for the nine red-column halls, in the original centimetre address frame.
// A west-facing pair in each service court shares the same approach axis.
export const garrisonSites=[
  [17018,-178077,3,'court','gate','北院验符廊'],
  [20614,-178052,3,'court','rest','北院值宿'],
  [16972,-174709,3,'court','drill','中院习射'],
  [20669,-174683,3,'court','gate','中院验符廊'],
  [16974,-170908,3,'court','rest','南院值宿'],
  [20733,-171117,3,'court','drill','南院习射'],
  [6200,-34500,2,'avenue','gate','御街东验符廊'],
  [29900,-7100,0,'eastApproach','drill','东街北习射'],
  [34600,5200,2,'eastApproach','rest','东街南值宿']
].map(([x,z,side,group,use,name])=>({x:x/100,z:z/100,side,group,use,name,id:'garrison/'+x+'/'+z}))

const halls=new Map(garrisonSites.map(p=>[Math.round(p.x*100),p]))
export function garrisonAt(o){
  if(o.type!==6||!o.roof||o.guard||o.trade||o.house||o.bearing)return
  const p=halls.get(Math.round(o.x*100))
  if(p&&p.side===o.side&&p.group===o.group&&Math.round(o.z*100)===Math.round(p.z*100))return p
}

// Keep census membership and generation untouched. Only the hand-placed
// residential addresses get the existing family kit, never their shop row.
const approaches=new Map()
const address=(x,z)=>Math.round(x*100)+'/'+Math.round(z*100)
function record(x,z,type,side,group,trade){
  if(trade||!homeTypes.includes(type)||cornerSite(x,z,type,side))return
  if(!approaches.has(group))approaches.set(group,new Map())
  approaches.get(group).set(address(x,z),{type,side})
}
for(const [group,row] of [['avenue',avenueApproach],['southRow',southRow],['xun',xunApproach]])
  for(const [x,z,type,side,trade] of row)record(x,z,type,side,group,trade)
for(const j of [-1,0]){
  westApproach(-3,j,record)
  for(const i of [1,2])eastApproach(i,j,record)
}
export function approachHome(o){
  if(westCornerAt(o))return true
  const row=approaches.get(o.group)
  if(!row||!o.roof||o.trade||o.guard||o.house)return false
  const p=row.get(address(o.x,o.z))
  return !!p&&p.type===o.type&&p.side===o.side
}
export const occupiedHome=o=>familyHome(o)||approachHome(o)

// Window seed 1 leaves the centre bay empty. Slot 7 faces the back
// lane at the same offset. Both the paper mesh and lamp map omit it.
export const garrisonPlans={
  gate:{name:'验符穿堂',opening:2,seed:1,through:true,skipRoom:7,lamps:[[-4.8,2.72,0,0],[4.8,2.72,0,0]]},
  rest:{name:'双间值宿',opening:1.24,seed:1,lamps:[[-4,2.72,-.6,0],[4,2.72,-.6,0]]},
  drill:{name:'三间习射',opening:8,seed:1,arcade:true,lamps:[[-5.6,2.72,2.4,0],[5.6,2.72,2.4,0]]}
}
