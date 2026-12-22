import {facing} from './bearing.js'

// The tower changes aisles on the middle landing. All climbs are retraced
// on foot, including the turn on each landing. No height override.
export function stair(l,i){
  return {x:(i===1?1:-1)*(l.w/2-1.54),run:5.58,span:2.14,turn:l.d/2-.97}
}
export function roomX(l,i){
  return l.levels===3&&i>0?-3.3:1.65-l.w/2
}
function visit(l){
  const [c,s]=facing(l),at=(u,v)=>[l.x+c*u+s*v,l.z-s*u+c*v]
  const centre=at(0,0),path=[],returnLine=[]
  for(let i=0;i<l.levels;i++){
    if(i){
      const {x,turn:z}=stair(l,i)
      const steps=[at(0,z),at(x,z),[...at(x,-z),...at(x,-z-3),.37],at(0,-z)]
      path.push(...steps)
      returnLine.unshift(...steps.reverse().map(p=>p.slice(0,2)),centre)
    }
    if(i===2){
      path.push(centre,at(0,4.45),[...at(-3.4,4.45),4490,531,-.04,0,2.2],at(0,4.45),centre)
    }else{
      const x=roomX(l,i),kind=l.rooms[i][0]
      const height={bed:.57,seats:.41,quilt:.71,tray:.59,tea:.87,tub:.69,keys:1.45,lantern:1.11,
        rack:1.14,trap:.69,hoop:.62,rod:1.3,yoke:1.74,stave:1.1,hearth:1.1,clogs:.84}
      path.push([...centre,...at(x,0),Math.atan2((height[kind]??.85)-1.67,-x),0,1.1])
    }
  }
  return path.concat(returnLine)
}

export function marketVisit(key,name,front,rear,at,street,back,exit){
  const gate=front.find(l=>l.through),points=[]
  for(const l of front){
    if(l===gate)continue
    const p=at(l.station,street)
    points.push(p,...visit(l))
    if(l.through){
      // Visit the other doorway from the street as well.
      points.push(at(l.station,back),[l.x,l.z])
    }
    points.push(p)
  }
  points.push(at(gate.station,street),...visit(gate),at(gate.station,back))
  for(const l of rear){
    const p=at(l.station,back)
    points.push(p,...visit(l),p)
  }
  points.push(at(exit,back),at(exit,street))
  return tour(key,name,points)
}

function tour(key,name,points){
  const path=[]
  for(const [i,p] of points.entries()){
    const [a,b]=points[i+1]??points[i-1]
    const n=Math.ceil(Math.hypot(a-p[0],b-p[1])/21)
    if(!n&&p.length===2)continue
    path.push(p.length>2?p:[...p,a,b,.055])
    for(let j=1;j<n&&i+1<points.length;j++)
      path.push([p[0]+j*(a-p[0])/n,p[1]+j*(b-p[1])/n,a,b,.06])
  }
  return {id:'bridge-backstreet/walk/'+key,district:'虹桥西市',name,path}
}

export const crossings=[
  tour('unload','旧埠穿卸鲜巷到望虹阁',[
    [4356.5,507],[4356.5,486],[4321.5,486],[4321.5,468],[4310,468],
    [4310,486],[4306,486],[4306,435],[4387,435],[4420,434],[4420,410],
    [4484,410],[4489,432.8],[4503,432.8],[4503,412],[4538,412],[4538,432.8],[4528,432.8],[4528,436]
  ]),
  tour('link','从问渡楼沿西市到旧桥街',[
    [4085.88,434.62],[4101,436],[4277,436],[4277,458],[4306,458],
    [4306,486],[4356.5,486],[4356.5,507],[4366,507.5],[4401,510],[4424,511]
  ]),
  tour('north','从灯楼过客院接桥北大路',[
    [4208,436],[4208,410],[4212,410],[4212,390],[4277,390],[4277,353.5],
    [4315.6,353.5],[4317.6,355.5],[4358,355.5],[4366,372],[4445,372],
    [4445,380],[4472,380],[4472,391],[4472,410],[4484,410],[4490,440]
  ])
]
