import {facing,yawOf} from './bearing.js'

// Game extension of the old west court. The surviving stele, six-office
// cabinet and public hall stay at the original address (prefecture-sources.md).
// The cross street runs at z=-105. The bank turns north at the west end,
// so put the delivery lane on the dry shelf and turn both entries inland.
const axis=-93.6,lane=-85.98
export const prefectureWardLots=[],prefectureWardPaths=[],prefectureWardWalls=[]
export function prefecturePoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function house(use,title,x,z,side,w,d,door,h,rise,hip,over,through=false,upper=0){
  const deck=upper?[.16,upper]:[.16],formal=['gate','inner','sign'].includes(use)
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:formal?.69:hip*.59,
    tint:formal?0x446760:upper?0x506373:0x837568}
  if(!hip)Object.assign(roof,{gable:'loft',lined:true,local:true})
  if(formal)Object.assign(roof,{sweep:.24,crown:true})
  const l={id:'prefecture-ward/'+use,prototype:'prefecture-ward/type/'+use,name:'开封府·'+title,
    use,x,z,side,yaw:yawOf({side}),w,d,door,h,rise,over,roof,deck,levels:deck.length,through,formal,porch:use==='sign'?1.18:0}
  prefectureWardLots.push(l)
  return l
}
const gate=house('gate','三间仪门',-272.8,axis,1,9.8,4.4,3.62,5.78,2.32,.59,.84,true)
const petition=house('petition','受状理事房',-283.1,-97.28,0,9.1,3.22,2.7,4.48,1.76,0,.67)
const shelter=house('shelter','市民等候棚',-283.1,-89.92,2,8.62,2.98,3.46,3.58,1.37,.48,.52)
const inner=house('inner','传呼内门',-293.4,axis,1,8.52,3.54,3.18,4.8,2.32,.82,.79,true)
const sign=house('sign','通判签押堂',-304.3,-92.72,1,8.36,7.4,3.4,5.83,3.28,.69,.8,true)
const check=house('check','对读勘合房',-317.85,-97.23,0,8.36,3.12,2.56,4.12,2.09,.39,.59)
const relay=house('relay','送卷取递廊',-317.4,-89.94,2,8.32,3.06,2.96,3.92,1.66,.22,.56,true)
const vault=house('vault','档册架阁库',-330.3,axis,1,9.66,8.4,2.84,8.12,3.46,.41,.94,false,3.76)
const dorm=house('dorm','当直吏舍',-345.4,axis,1,9.22,7.54,3.08,7.27,2.85,0,.74,false,3.46)
const west=house('west','西街交割门房',-355.5,axis,2,7.46,5.2,2.6,4.25,1.98,.58,.72,true)

// The archive lift for document baskets is separate from the transverse
// stair. Keep both landings and the ground-floor cross aisle clear.
export function prefectureStair(l){
  return {z:1.3-l.d/2,half:2.46,landing:3.52,width:1.72,steps:18}
}
function segment(list,key,a,b,width){
  const line=[...a,...b]
  if(width)line.push(width)
  line.id='prefecture-ward/'+key
  list.push(line)
}
const path=(key,a,b,w=1.8)=>segment(prefectureWardPaths,'path/'+key,a,b,w)
function wall(key,x,a,z,basin=0){
  segment(prefectureWardWalls,'wall/'+key,[x,z],[a,z])
  if(basin)prefectureWardWalls.at(-1).basin=basin
}
const threshold=(l,t=1)=>prefecturePoint(l,0,t*(l.d/2+.24))
const east=-267.5,files=-324,night=-338.1
path('street',[east,-99.8],[east,lane],2.02)
path('forecourt',[east,axis],threshold(gate),2.52)
path('public',threshold(gate,-1),threshold(inner),2.25)
path('hearing',threshold(inner,-1),threshold(sign),2.17)
path('bench-turn',threshold(sign,-1),[-311,axis],1.96)
path('records',[-311,axis],threshold(vault),1.91)
for(const l of [petition,shelter,check,relay])path(l.use,[l.x,axis],threshold(l))
path('dispatch',threshold(relay,-1),[relay.x,lane])
path('library',[files,axis],[files,lane])
path('clerk',[night,-99.8],[night,lane],1.94)
path('lodging',[night,axis],threshold(dorm))
path('west',[west.x,-99.8],threshold(west))
path('rear',threshold(west,-1),[west.x,lane])
path('courier',[west.x,lane],[east,lane],1.68)
// Separate boundary runs leave the cross alleys open at both wings.
segment(prefectureWardWalls,'wall/board',[-265.74,-98.92],[-265.74,-94.52])
wall('notice',-290.23,-276.36,-100.02)
wall('bench',-290.23,-276.36,-87.29)
wall('north',-299.15,-296.44,-98.58,1)
wall('south',-299.15,-296.44,-88.62,-1)
wall('keys',-324.65,-313.08,-100.02)
wall('chest',-316.02,-309.58,-87.29)
wall('return',-322.43,-318.76,-87.29)
wall('rest',-350.3,-340.67,-99.78)
wall('wash',-350.3,-340.67,-87.43)

export function prefectureWardDaylight(field){
  for(const l of prefectureWardLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1]){
      const v=t*l.d/2-(t>0?l.porch:0)
      field.opening(...prefecturePoint(l,0,v),t*c,t*s,l.door-.4,-l.w/2,l.w/2)
    }
  }
}
const clear=prefectureWardLots.map(l=>{
  const swap=l.side%2,{hw,hd}=l.roof
  return [l.x,l.z,(swap?hd:hw)+.42,(swap?hw:hd)+.42]
})
for(const [x,z,a,b,w=.6] of [...prefectureWardPaths,...prefectureWardWalls]){
  const r=w/2+.42
  clear.push([(x+a)/2,(z+b)/2,Math.abs(a-x)/2+r,Math.abs(b-z)/2+r])
}
for(const line of prefectureWardWalls)if(line.basin){
  clear.push([(line[0]+line[2])/2,line[1]+line.basin,1.1,1.1])
}
export function prefectureWardClearing(x,z){
  return clear.some(([a,b,u,v])=>Math.abs(a-x)<=u&&Math.abs(b-z)<=v)
}

function look(l,u,v,h){
  return [l.x,l.z,...prefecturePoint(l,u,v),Math.atan2(h-1.67,Math.hypot(u,v)),0,1.6]
}
function upstairs(l,target){
  const {landing:x,z}=prefectureStair(l)
  const flight=[[-x,0],[-x,z],[x,z],[x,0]].map(([u,v])=>prefecturePoint(l,u,v))
  return [...flight,target,...flight.reverse(),[l.x,l.z]]
}
function guide(key,name,budget,points){
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1]
    path.push(p.length>2?p:[x,z,a,b,.045])
    if(i+1===points.length)break
    const steps=Math.ceil(Math.hypot(a-x,b-z)/17)
    for(let j=1;j<steps;j++)path.push([x+(a-x)*j/steps,z+(b-z)*j/steps,a,b,.035])
  }
  return {id:'walk/prefecture-ward/'+key,name,district:'寺观与公廨',path,budget}
}
const approach=[east,axis],publicYard=[petition.x,axis],library=[check.x,axis]
export const prefectureWardWalks=[
  guide('hear','府前街经西院·过仪门受状会签',185,[
    [-63,-49,-63,-64,.25],[-73,-50],[-79,-55.3],[-94,-54.85],[-109,-54.85],[-117,-57.25],
    [-124,-57.25],[-130,-56.4],[-154,-56.4],[-163,-57.35,-163,-65,.42,0,.8],
    [-179,-57.35],[-182,-60.3],[-195,-60.3],[-195,-105],[east,-105],
    [east,axis,gate.x,axis,.56,0,1],look(gate,3.28,0,1.32),publicYard,
    look(shelter,2.7,0,.78),publicYard,look(petition,-2.8,0,.94),publicYard,
    look(inner,-2.91,0,1.52),[-297.55,axis,sign.x,sign.z,.46,0,1],look(sign,2.82,0,.98),
    [-311,axis],library,look(check,-2.78,-.41,1.43),[relay.x,axis],look(relay,2.73,0,1.2),
    [relay.x,lane],[east,lane],approach,[east,-105]
  ]),
  guide('store','西街交割·登吏舍赴架阁库送卷',135,[
    [west.x,-105],look(west,-2.35,0,1.27),[west.x,lane],[night,lane],[night,axis],
    look(dorm,-2.78,1.91,.87),...upstairs(dorm,look(dorm,2.78,1.91,.58)),
    [night,axis],[night,lane],[files,lane],[files,axis],look(vault,-2.84,2.28,1.12),
    ...upstairs(vault,look(vault,2.83,2.29,1.39)),[files,axis],[files,lane],
    [night,lane],[night,-105]
  ])
]
