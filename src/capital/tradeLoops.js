import {forms} from './compounds.js'
import {rearDoor} from './yardPassage.js'
import {tradePlans} from './tradeLoopsPlan.js'

// A guide holds only numbers. No page generation or parcel searches on import.
const stop=(at,look,pitch,wait)=>({at,look,pitch,wait})

function passage({id,type,yaw,yard,work},climb,reverse){
  const [,,x,z]=id.split('/').map(Number)
  const [w,d,floors]=forms[type],c=Math.cos(yaw),s=Math.sin(yaw)
  const point=(u,q)=>[x/100+c*u+s*(d/2-q),z/100-s*u+c*(d/2-q)]
  const rear=rearDoor*w/10
  const offset=(yard[0]-x/100)*c-(yard[1]-z/100)*s
  const street=stop(point(0,-2.6),point(0,4.6),.04,.47)
  const hall=stop(point(0,2.43),point(0,4.64),-.21,.96)
  const counter=stop(point(rear,2.85),point(-.46*w,3.64),-.12,.67)
  const court=stop(yard,work,-.16,1.25)
  // Clear the return shelf and the rear sill before crossing the loading bay.
  const rearPath=[counter,point(rear,d+.91),point(offset,d+.91),court]
  const loft=[]
  function stairs(level){
    const landing=point(0,3.92)
    const flight=[point(3.64,2.43),point(3.64,3.92),landing]
    loft.push(...flight)
    if(level<floors){
      loft.push(point(0,2.43))
      stairs(level+1)
      loft.push(landing)
    }else if(level===3){
      loft.push(stop(point(-2.5,3.92),point(-.32*w,1.58),-.24,1.12),landing)
    }
    if(level===2){
      // Look diagonally down the original shopping street, past the railing.
      loft.push(stop(point(0,-.83),point(reverse?-7:7,-12),-.36,2),landing)
    }
    loft.push(flight[1],flight[0],point(0,2.43))
  }
  if(climb)stairs(2)
  return reverse?[...rearPath.reverse(),hall,...loft,point(0,-2.6)]:[street,point(0,-.7),point(0,.94),hall,...loft,...rearPath]
}

function circuit(plan){
  const {id,name,approach,enter,inward,lane,turn,outward,leave,returning,climb}=plan
  const bend=Math.floor(lane.length/2)
  const points=[
    ...approach,...passage(enter,climb===0,false),...inward,
    ...lane.map((p,i)=>i===bend?stop(p,turn,.19,1.1):p),
    ...outward,...passage(leave,climb===1,true),...returning,
    stop(approach[0],approach[1],.09,1.25)
  ]
  // Keep the gaze ahead through long runs. Start looking across the turn
  // only in the last few metres, so the whole approach isn't a sidestep.
  const path=[]
  const position=p=>Array.isArray(p)?p:p.at
  for(const [i,p] of points.entries()){
    const [x,z]=position(p),[a,b]=p.look??position(points[i+1])
    if(i){
      const [u,v]=position(points[i-1]),dx=x-u,dz=z-v,len=Math.hypot(dx,dz)
      if(len>10){
        const n=Math.ceil((len-5)/34)
        for(let j=1;j<=n;j++){
          const t=(1-5/len)*j/n
          path.push([u+t*dx,v+t*dz,x+dx/len*5,z+dz/len*5,.065,0,0])
        }
      }
    }
    path.push([x,z,a,b,p.pitch??.04,0,p.wait??0])
  }
  return {id,name,path}
}

export const tradeLoops=tradePlans.map(circuit)
