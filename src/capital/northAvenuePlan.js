import {facing,yawOf} from './bearing.js'
import {westFlight,westPoint,westResidencesLots} from './westResidencesPlan.js'
import {supplyWardLots} from './supplyWardPlan.js'

export const northAvenueLots=[],northAvenuePaths=[],northAvenueWalls=[],northAvenueWalks=[]

// Private trades on the road between the two Fengqiu gates. Keep the
// frame keys of the rooms borrowed from other districts, but no site data.
const frames=new Map()
for(const [lots,key] of [[westResidencesLots,'tea'],[westResidencesLots,'rack'],
  [supplyWardLots,'meal'],[supplyWardLots,'inn']]){
  const l=lots.find(site=>site.use===key)
  const {use,name,prototype,w,d,h,rise,roof,over,posts,bays,front,rear,upper,
    entry,exit,through,rooms,levels,deck,stair}=l
  frames.set(use,{use,name,prototype,w,d,h,rise,roof:{...roof,cap:.179},over,posts,bays,front,rear,upper,
    entry,exit,through,rooms,levels,deck,stair})
}

// In the narrow cuts the street entrance occupies one bay and the second
// bay is fitted against the gable. Larger inns carry a return stair.
function frame(use,name,spans,d,h,rise,hip,front,rear,rooms,stair=0,upper=''){
  const w=spans.reduce((a,b)=>a+b),posts=[-w/2],over=stair?.64:.51
  for(const span of spans)posts.push(posts.at(-1)+span)
  const entry=i=>(posts[i]+posts[i+1])/2
  const deck=stair?[.14,3.34]:[.14]
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.66,cap:.179,
    tint:stair?0x566562:hip?0x757970:0x756b61}
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  if(stair)roof.sweep=.17
  frames.set(use,{use,name,prototype:'north-avenue/'+use,w,d,h,rise,roof,over,posts,bays:spans.length,
    front,rear,upper,entry:entry(front.indexOf('D')),exit:rear.includes('D')?entry(rear.indexOf('D')):null,
    through:rear.includes('D'),rooms,levels:deck.length,deck,stair})
}
frame('cases','寄箧廊',[2.26,2.44],3.68,3.72,1.39,0,'WD','BD',[['chest','-']])
frame('letter','代书铺',[2.56,2.12],3.53,3.66,1.35,.36,'DC','BW',[['-','book']])
frame('wick','行灯铺',[2.14,2.56],3.64,3.92,1.55,0,'CD','WW',[['lamps','-']])
frame('repair','修车棚',[2.12,2.54,2.12],4.17,4.18,1.56,.48,'RDC','WRB',[['wheel','pegs']])
frame('court','客邸穿堂',[1.83,2.54,1.83],3.73,3.88,1.57,.52,'CDW','RDB',[['tags','chest']])
frame('broker','客商会馆',[1.91,2.78,1.96,1.97],6.08,7.12,2.44,.58,'WDRB','BDWW',
  [['slips','-'],['cups','-']],1,'WRRW')
frame('lodge','临巷客楼',[3.52,2.58,2.84],5.98,6.87,2.19,0,'BDC','BWW',
  [['-','cups'],['-','bed']],-1,'WRW')

function line(list,a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.1)return
  const edge=[...a,...b]
  edge.id='north-avenue/'+(width?'path/':'wall/')+edge.join('/')
  if(width)edge.push(width)
  list.push(edge)
}
const wall=(x,z,a,b)=>line(northAvenueWalls,[x,z],[a,b])
// Pass over the old streets, stoops and existing gaps without resurfacing
// them. Only the runs between the marked shoulders belong to this district.
const old=(x,z)=>[x,z,true]
function lane(key,name,start,...stops){
  const points=[start]
  let prev=start
  function path(to){
    line(northAvenuePaths,prev,to,1.5)
    prev=to
  }
  for(const stop of stops){
    if(typeof stop[0]==='number'){
      const p=stop.slice(0,2)
      if(stop[2])prev=p
      else path(p)
      points.push(p)
      continue
    }
    const [use,x,z,side]=stop
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:'north-avenue/'+key+'/'+x+'/'+z}
    northAvenueLots.push(l)
    const {d,w,entry,exit,stair,through}=l,at=(u,v)=>westPoint(l,u,v)
    const front=at(entry,d/2+1),mid=at(entry,0),branch=prev
    const focus=i=>at((l.rooms[i][0]&&l.rooms[i][0]!=='-'?-1:1)*(w/2-1.32),0)
    path(at(entry,d/2+.52))
    points.push(front,[...mid,...focus(0),-.24,0,.72])
    if(stair){
      const flight=westFlight(l).path.slice(0,-1).map(p=>at(...p))
      points.push(...flight,[...mid,...focus(1),-.21,0,1.12],...flight.reverse(),mid)
    }
    if(through){
      prev=at(exit,-d/2-.52)
      points.push(at(exit,-d/2-1))
    }else{
      points.push(front,branch)
      prev=branch
    }
  }
  const marks=points.filter(([x,z],i)=>!i||Math.hypot(x-points[i-1][0],z-points[i-1][1])>.06)
  const route=marks.map((p,i)=>p.length>2?p:[...p,...(marks[i+1]??marks[i-1]).slice(0,2),.03])
  northAvenueWalks.push({id:'north-avenue/walk/'+key,name,district:'封丘大街',path:route,budget:key==='north'?175:150})
}

// The inner approach enters between two existing shop backs. The two
// courtyards share a luggage desk and a separate return beside its gable.
lane('inner','旧封丘门外·寄箧巷访客楼',[380.4,-2564],old(373,-2564),[350,-2564],
  old(349,-2573),old(352,-2579),old(352,-2588),[356.66,-2588],['lodge',357,-2582,2],
  [349,-2593.5],[341,-2593.5],['tea',341,-2597.5,0],old(349.98,-2593.5),
  ['cases',348.85,-2598.3,0],[349.98,-2608],[347.9,-2608],['letter',348.96,-2613,0],
  old(349.98,-2608),[353,-2608],[353,-2612],['inn',359,-2612,3],
  old(353,-2608),old(352.3,-2603),old(352.3,-2593.5),[373,-2593.5],old(381,-2593.5))
wall(354,-2618,362,-2618)

lane('bend','东弯·灯铺过寄物廊到茶寮',[399.2,-2832.5],old(414,-2832.5),old(424,-2832.5),
  old(425.07,-2835.8),['wick',424,-2839,0],old(428,-2834),old(428,-2843),
  old(426,-2847),old(427,-2855),[430,-2856],['court',430,-2860,0],
  [430,-2865],['meal',430,-2870,0],old(435,-2865),old(435,-2877),[433,-2877],
  ['cases',431.87,-2882,0],[433,-2886],[434,-2893],['tea',434,-2899,0],
  old(429,-2893),old(429,-2885),old(427,-2880),old(426,-2877.5),[416,-2877.5],old(408,-2877.5))

// Two entrances around the hall. The unpaved transverse passage is also
// the approach to the older dwellings on the west.
lane('cross','西横巷·穿堂看车作',[428,-3314],old(421,-3314),
  ['court',417,-3314,1],[413,-3314],['repair',409,-3314,1],
  [413,-3319.03],[406.7,-3319.03],old(392,-3318),[389,-3318],['meal',389,-3312.5,2],
  [382.46,-3318],['letter',381.4,-3313,2],old(392,-3318),old(405,-3319.03),old(421,-3319.03),old(428,-3319.03))

lane('east','封丘东街·会馆后巷过寄箧廊',[409,-3455.4],old(417,-3455.4),[431,-3455.4],
  [450,-3455.4],[456.34,-3455.4],
  ['lodge',456,-3461,0],old(450,-3455.4),old(431,-3455.4),[431,-3467],
  [431,-3473],['tea',438,-3473,3],[431,-3480],['cases',429.87,-3484,0],
  [431,-3488.6],[426.99,-3488.6],['broker',428,-3494,0],
  [426.99,-3500],[431,-3500],[431,-3520.6],
  old(419,-3520.6),old(414,-3518),old(406,-3517.6),old(397,-3517.6))

// Cross the main street on the open line between the old gables, then
// turn north to the pre-existing diagonal alley behind the eastern shops.
lane('north','北街·茶食穿邸到东斜巷',[367,-4033],old(359,-4033),[351.07,-4033],
  ['wick',350,-4038,0],[346.16,-4033],['letter',345.1,-4026,2],
  [329.14,-4033],['rack',330.25,-4037.3,0],[323,-4033],['inn',323,-4027,2],
  old(344,-4033),old(366.9,-4033),old(378,-4033),[392,-4033],old(407,-4033),[419,-4033],
  ['meal',419,-4039,0],[433,-4033],['repair',433,-4039,0],
  [435.51,-4033],['broker',434.5,-4026,2],[435.51,-4019],[433.66,-4019],['lodge',434,-4014,2],
  old(435.51,-4019),[440,-4019],[440,-4010.8],[457,-4010.8],old(473,-4011.6))

lane('outer','新封丘门里·林边行旅客舍',[373,-4610],old(366,-4610),[348.66,-4610],
  ['lodge',349,-4601,2],[327.84,-4609.9],['letter',328.9,-4613.6,0],[311,-4610],
  [298,-4610],['inn',298,-4602,2],['meal',298,-4615,0],
  [291,-4610],[291,-4597],[291,-4580],[291,-4572.93],['wick',299,-4574,3],
  [291,-4568.66],['letter',299,-4567.6,3],old(291,-4563),old(312,-4563),old(343.5,-4563),
  old(343.5,-4569),old(352,-4569),old(373,-4569))

export function northAvenueDaylight(field){
  for(const l of northAvenueLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++){
        if(!'DCR'.includes(row[i]))continue
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...westPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

const cells=new Map()
function reserve(x,z,w,d){
  for(let i=Math.floor((x-w)/32);i<=Math.floor((x+w)/32);i++)
    for(let j=Math.floor((z-d)/32);j<=Math.floor((z+d)/32);j++){
      const key=i*1024+j
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push([x,z,w,d])
    }
}
for(const {x,z,side,roof:{hw,hd}} of northAvenueLots)
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
for(const [x,z,a,b,width=.64] of [...northAvenuePaths,...northAvenueWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function northAvenueClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}
