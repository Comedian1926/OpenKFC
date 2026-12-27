import {fitGate} from './gateRoom.js'
// Building coordinates point toward the street. Each upper floor starts
// with the same stair aperture used by the ceiling and the travel solver.
import {split,lineStoreys,endBeams} from './storeyLining.js'
import {silkLamp} from './silkLamp.js'
import {fitLake} from './lakeRooms.js'
import {fitGarden,pavilions} from './gardenRooms.js'
import {fitPrecinct,cells} from './towerPrecinct.js'
import {fitStudies} from './studies.js'
import {fitBanquet} from './banquet.js'
import {fitSanctuary,rackSide} from './sanctuary.js'

const red=0x7f3524,ink=0x492821,elm=0x996044,brass=0xddac57
const sides=[-1,1]
const plans=new Map()
function plan(name,w,d,count,scale,reach,z,half,fit=fitSanctuary){
  const flight={x:-reach,z,dx:1,dz:0,run:reach/10,steps:20,half}
  const levels=Array.from({length:count},(_,i)=>({
    floor:i?4*i+.2335:.24,eave:4*i+3.83,w:w*scale**i,d:d*scale**i,flight:i?flight:null
  }))
  plans.set(name,{name,levels,fit})
}
plan('相国寺',14,14,8,.908,2.5,-1.94,.595)
plan('大相国寺',24,14,2,.885,3.02,-4.46,.82)
plan('开封府',24,15,2,.885,3.02,-4.81,.86)
plan('金明池',14,11,2,.885,2.72,-3.19,.69,fitLake)
plan('琼林苑',20,12,2,.885,2.92,-3.72,.78,fitLake)
plans.get('金明池').levels[1].viewHalf=14*.885/4
plan('艮岳',14,10,2,.885,2.64,-2.85,.65,fitGarden)
plan('延福宫',24,13,2,.885,3.02,-4.06,.76,fitGarden)
for(const name of pavilions)plan(name,12,7,1,.885,0,0,0,fitGarden)
plan('开宝寺',23,13,2,.885,2.93,-4.07,.741,fitPrecinct)
plan('繁塔',19,12,1,.885,0,0,0,fitPrecinct)
for(const name of cells)plan(name,12,6,1,.885,0,0,0,fitPrecinct)
plan('太学',21,12,2,.885,2.92,-3.79,.78,fitStudies)
plan('广盈仓',21,12,2,.885,2.92,-3.79,.78,fitStudies)
plan('殿前司',19,11,2,.885,2.82,-3.32,.74,fitStudies)
plan('三元楼',18,13,2,.885,2.91,-3.97,.75,fitBanquet)
plan('丰乐楼',17,12,3,.885,2.81,-3.32,.72,fitBanquet)
plan('太平坊',19,14,3,.885,2.95,-3.84,.77,fitBanquet)
plan('',12,12,5,.908,2.5,-1.94,.595)
plan('水关',11,7.8,1,.885,0,0,0,fitGate)
plan('城门',13,7.8,1,.885,0,0,0,fitGate)
plan('角楼',14,7.8,2,.885,2.68,-1.973,.684,fitGate)
plan('城门楼',21,7.8,2,.885,2.68,-1.973,.684,fitGate)
plan('巡铺',9,7.8,1,.885,0,0,0,fitGate)
plan('禁门',13,6.2,1,.885,0,0,0,fitGate)
plan('宣德值阁',29,6.2,2,.885,2.68,-1.34,.63,fitGate)
export function publicPlan(sign='',kind,w,d,count,seed=0){
  if(!sign&&kind==='tower'&&seed===41&&d===7.8){
    if(w===9&&count===1)return plans.get('巡铺')
    if(w===11&&count===1)return plans.get('水关')
    if(w===13&&count===1)return plans.get('城门')
    if(w===14&&count===2)return plans.get('角楼')
    if(w===21&&count===2)return plans.get('城门楼')
  }
  if(!sign&&kind==='tower'&&seed===41&&d===6.2){
    if(w===13&&count===1)return plans.get('禁门')
    if(w===29&&count===2)return plans.get('宣德值阁')
  }
  if(!sign&&kind==='hall'&&w===12&&d===7&&count===1)return plans.get(pavilions[seed])
  if(!sign&&kind==='hall'&&w===12&&d===6&&count===1)return plans.get(cells[seed])
  const spec=plans.get(sign)
  // Identical signs recur on several shopfronts and gates.
  if(kind===undefined)return spec
  if(!spec||kind!==(sign===''||sign==='相国寺'?'pagoda':'hall'))return
  const first=spec.levels[0]
  if(first.w===w&&first.d===d&&count===spec.levels.length)return spec
}

function steps(i,levels,m,block){
  const {floor:y,flight}=levels[i]
  const {x,z,steps,run,half}=flight
  const low=levels[i-1].floor,rise=(y-low)/steps
  for(let k=0;k<steps;k++){
    const u=x+(k+.5)*run,h=low+(k+1)*rise
    if(block)block(u,z,run,half*2,h,h-rise)
    else{
      m.box(u,h-rise*.5,z,run,rise,half*2,elm)
      m.box(u-.016,h-.025,z,run+.032,.05,half*2,red)
      m.box(u-run*.5,h+.001,z,.022,.003,half*1.96,brass)
    }
  }
  for(const s of sides){
    const b=z+half*s
    if(block){block(0,b,-2*x,.13,y+.97,low);continue}
    for(const h of [0,.94])m.beam([x,low+h,b],[-x,y+h,b],.109,.115,red,'wood',true)
    for(let k=0;k<=steps;k++){
      const u=x+k*run,w=k%4?.042:.09
      m.box(u,low+k*rise+.47,b,w,.94,w,elm)
      if(k<steps)m.box(u,y+.47,b,w,.94,w,red)
    }
    for(const h of [.09,.94])m.box(0,y+h,b,-2*x,.095,.105,red)
  }
  if(i===levels.length-1){
    if(block)block(x,z,.12,2*half,y+.97,y)
    else{
      m.box(x,y+.94,z,.12,.097,2*half,red)
      for(let j=-2;j<=2;j++)m.box(x,y+.47,z+j*half*.37,.047,.94,.047,elm)
    }
  }
}

// A deep setback can put the standard upper eaves inside the lower walls.
// Extend the floor and its contact surface together, leaving the flight open.
function splitLanding(levels,i,emit){
  const below=levels[i-1],upper=levels[i]
  split(Math.max(upper.w+1.72,below.w),Math.max(upper.d+1.72,below.d),upper.flight,emit)
}

export function publicInterior(m,{name,levels,fit}){
  m.face(0)
  for(const [i,{floor:y,w,d,flight}] of levels.entries()){
    if(i){
      splitLanding(levels,i,(x,z,u,v)=>{
        m.box(x,y-.15,z,u,.232,v,ink)
        const n=Math.ceil(v/.344)
        for(let j=0;j<n;j++)m.box(x,y-.039,z+v*((j+.5)/n-.5),u,.078,v/n-.003,j%3?elm:0x80462f)
      })
      steps(i,levels,m)
    }
    if(levels[i+1]&&levels[i+1].w+1.72<w&&name!=='宣德值阁')endBeams(m,w,d,i*4)
    const top=i*4+3.49
    for(const t of [-1,1]){
      const z=t*d*.23
      // Never bridge the headroom over an ascending flight.
      if(i+1<levels.length&&t<0)continue
      m.box(0,top-.134,z,w,.268,.194,ink)
      for(const s of sides){
        m.beam([s*(w/2-.35),top-.836,z],[s*(w/2-1.11),top-.188,z],.127,.133,red)
        if(t>0){
          // Keep both pendants on the crossbeam and clear of the upper
          // shelves, including the narrower top storeys.
          const racks=(!name||name==='相国寺')&&fit===fitSanctuary&&rackSide(i)
          const offset=racks?w*.286-1.24:w*.255
          silkLamp(m,s*offset,top-.298,z,i?.78:1.01)
        }
      }
    }
    for(const s of sides){
      const x=(w/2-.292)*s
      m.box(x,y+.4,0,.141,.79,d-.38,ink)
      m.box(x,y+.817,0,.177,.064,d-.38,elm)
      for(let j=1;j<6;j++){
        const z=d*(j/6-.5)
        m.box(x,y+1.65,z,.17,3.3,.157,red)
        for(const h of [.72,2.75])m.box(x,y+h,z,.19,.075,.192,brass)
      }
    }
    fit(name,i,levels,m)
    m.face(0)
  }
}

export function publicContacts({name,levels,fit},x,z,roof,obstacle,dir=1,side=0){
  const add=side?(a,b,w,d,...rest)=>obstacle(x+side*b,z-side*a,d,w,...rest):
    (a,b,...rest)=>obstacle(x+dir*a,z+dir*b,...rest)
  const base=levels[0],last=levels.at(-1)
  if(roof)add(0,0,last.w,last.d,roof.eave+roof.rise,last.eave-.34,roof)
  add(0,0,base.w+.515,base.d+.515,.24)
  add(0,base.d/2+.542,5.25,.52,.11)
  for(const [i,{floor:y,w,d,flight}] of levels.entries()){
    const top=4*i+3.97
    add(0,-d/2+.14,w,.36,top,y)
    for(const s of sides){
      add(s*(w/2-.191),0,.411,d,top,y)
      if(!i){
        add(s*(w+3.1)/4,d/2-.14,(w-3.1)/2,.36,top,y)
        add(s*1.51,d/2-.71,.18,1.24,2.61,y)
      }
    }
    if(i){
      add(0,d/2-.14,w,.36,top,y)
      splitLanding(levels,i,(a,b,u,v)=>add(a,b,u,v,y,y-.268))
      steps(i,levels,null,add)
    }else add(0,d/2,3.1,.31,top,2.53)
    fit(name,i,levels,null,add)
  }
}

export function linePublic(group,materials,{levels,name},dir=1,side=0){
  lineStoreys(group,materials,levels,name,1.57,2.61,dir<0,side)
}
