import {homeRanges,homeRange} from './homeRanges.js'
import {facing} from './bearing.js'
import {forms} from './compounds.js'
import {homeEntry,stairBay} from './familyRooms.js'

// Distances along the door normals to A-12/-29/4 and R39 legs 14–16.
// Approach each door from the lane, turn inside the room, and retrace the
// actual bends. No camera teleports between houses or across flights.
const stops=[
  [6.91,[-2,-.63],[-.26,-.63],[-.26,-1.07],[.96,-1.07],[.96,.34],[2.23,.34]],
  [7.37,[-2,.65],[2.17,.65],[.06,.65],[.06,-.85],[2.18,-.85,1.27,-1.91]],
  [6.94,[-2,.06],[2.25,.06]],
  [7.29,[-2,.4],[1.73,.4],[1.73,-.95],[-1.83,-.95,-3,-1.97]],
  [6.87,[-2,.25],[1.45,.25],[1.45,-.98,2.75,-1.96]],
  [12.57,[2.58,.05],[.23,.05]],
  [11.61,[2.64,.07],[-.03,.07]],
  [12.8,[2.58,-.32],[-2.68,-.32]]
]

export function homeRangeWalk(lot){
  const plan=homeRange(lot)
  if(!plan)return
  const [road,...turns]=stops[homeRanges.indexOf(plan)]
  const [w,d,f]=forms[lot.type],[c,s]=facing(lot),door=homeEntry(lot.type,w)
  const visit=[[door,road],[door,4.55]]
  if(f===1)visit.push(...turns)
  else{
    const {landing,z}=stairBay(w,d)
    visit.push([door,-.32],[-landing,-.32],[-landing,z],[landing,z],[landing,-.32],...turns)
  }
  const path=visit.concat(visit.slice(0,-1).reverse())
  const world=([u,v])=>[lot.x+c*u+s*v,lot.z-s*u+c*v]
  return path.map((point,i)=>{
    const end=i===visit.length-1,front=i===0||i===path.length-1
    const focus=point.length===4?point.slice(2):[point[0],point[1]+2.4]
    const look=front?[0,d/2]:end?focus:path[i+1]
    const pitch=front?.14:end?-.33:f>1&&point[1]<-2?(i<visit.length?.34:-.42):.02
    return [...world(point),...world(look),pitch,0,end?.75:0]
  })
}

// Optional walks.js entries. Resolve only the two selected pages on demand.
export function homeRangeTours(pages){
  return ['北斜巷五户','西街三家寝楼'].map((name,i)=>{
    const lots=i?pages.get(-18,0):pages.get(-12,-29)
    const path=[]
    for(const plan of i?homeRanges.slice(5):homeRanges.slice(0,5)){
      const visit=homeRangeWalk(lots.find(lot=>homeRange(lot)===plan))
      if(i&&path.length){
        const [x,z]=path.at(-1),[a,b]=visit[0]
        for(let j=1;j<5;j++)path.push([x+(a-x)*j/5,z+(b-z)*j/5,a,b,.03])
      }
      path.push(...visit)
    }
    return {name,path}
  })
}
