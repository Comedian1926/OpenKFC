import {walls} from './survey.js'
import {horseRamps} from './barbicanPlan.js'

// Both the model and the passage planner follow the cuts in the baked wall.
// Each stretch starts a new watch-house cadence after the gate jamb.
export function wallRun(left,right){
  const count=Math.ceil((right-left)/42),w=(right-left)/count
  return Array.from({length:count},(_,i)=>({k:left+(i+.5)*w,w,post:w>27&&i%6===0}))
}

export const riseRun=5.6,halfWalk=1.42,lane=-.6
const main=new Set(['朱雀门','景龙门','南薰门','新宋门','顺天门','新封丘门'])
// Intersect the two offset lines. The outer enclosure is a parallelogram
// with slightly acute and obtuse corners, unlike the inner enclosure.
const mitre=(a,b)=> (a.u*b.v-a.v*b.u)/(1+a.u*b.u+a.v*b.v)
function patrol(ring){
  const sides=walls.filter(w=>w.ring===ring)
  return sides.map(wall=>{
    const {edge,len,portals,x,z,u,v}=wall
    const point=(a,b)=>[x+u*a-v*b,z+v*a+u*b]
    const piers=[],sections=[],decks=[]
    const hold=(k,r,name,kind)=>piers.push({k,r,name,kind})
    function run(a,b){
      if(b<=a)return
      for(const {k,w,post} of wallRun(a,b)){
        sections.push([k-w/2,k+w/2])
        if(post)hold(k,8.9,'巡铺','post')
      }
    }
    hold(0,11.2,'角楼','corner')
    let cursor=0
    for(const p of portals){
      run(cursor,p.k-p.w/2)
      cursor=p.k+p.w/2
      if(p.name==='角门')continue
      const r=main.has(p.name)?10.5:p.water?Math.max(5.5,p.w/2):6.5
      hold(p.k,r+4.3,p.name,p.water?'water':'gate')
    }
    run(cursor,len)
    hold(len,11.2,'角楼','corner')
    for(const pier of piers){
      const {k,r}=pier,prev=decks.at(-1)
      if(prev&&k-r-prev.right<2*(riseRun+halfWalk)+4){
        prev.right=Math.max(prev.right,k+r)
        prev.piers.push(pier)
      }else decks.push({left:k-r,right:k+r,piers:[pier]})
    }
    const path=[],links=new Set()
    for(const d of decks){
      const first=d.left<0,last=d.right>len
      const b=first||last?-9.28:-7.12
      if(first)d.left=b*mitre(sides[(edge+3)%4],wall)
      if(last)d.right=len-b*mitre(wall,sides[(edge+1)%4])
      const {left,right}=d,span=halfWalk+riseRun
      Object.assign(d,{outer:b,first,last,id:(ring?'inner-':'outer-')+edge+'-'+Math.round(left*100)})
      if(!first&&!last){
        d.link=d.piers[0]
        links.add(d.link.k)
      }
      if(!first)path.push([left-span,lane],[left,lane])
      path.push([left,b],[right,b])
      if(!last)path.push([right,lane],[right+span,lane])
    }
    return {...wall,point,sections,decks,path,links}
  })
}
export const innerPatrol=patrol(1),outerPatrol=patrol(0)
export const patrols=[outerPatrol,innerPatrol]

// Break long runs up for the controller's waypoint watchdog. The two
// walks enter at horse ramps on opposite sides of their gatehouses.
function gateWalk(side,name,dir){
  const {foot,turn,lane:up,point}=horseRamps.find(p=>p.name===name)
  const {path,portals}=side
  const k=portals.find(p=>p.name===name).k
  const walk=[]
  function leg(a,b,c,d,pitch,wait=0){
    const last=walk.at(-1),[x,z]=point(a,b)
    if(last){
      const n=Math.ceil(Math.hypot(last[0]-x,last[1]-z)/24)
      for(let i=1;i<n;i++)walk.push([last[0]+(x-last[0])*i/n,last[1]+(z-last[1])*i/n,x,z,pitch])
    }
    walk.push([x,z,...point(c,d),pitch,0,wait])
  }
  leg(foot-4,up,turn,up,.2)
  leg(turn,up,turn,0,.07)
  leg(turn,lane,turn+18*dir,lane,.11)
  for(const [a,b] of dir===1?path:path.toReversed()){
    const s=a-k
    if(dir*(s-turn)<=.001)continue
    if(dir*s>57)break
    const gate=dir*s>0&&b<-5&&Math.abs(s)<40
    leg(s,b,gate?0:s+dir*9,gate?-31:b,gate?-.21:.09,gate?1:0)
    if(gate&&dir===-1){
      // Continue down the inner crosswalk to the original two flights.
      const start=10.5+2.42,end=start+Math.ceil(9/.41)*.286+.95
      leg(s,6.01,0,5.9,-.1)
      leg(-2,6.01,5,6.3,-.11)
      leg(start-.55,6.01,end,6.01,-.28)
      leg(end,6.01,end,8,-.15)
      leg(end,7.93,start,7.93,-.45)
      leg(start-.71,7.93,0,6,.1)
      leg(1.3,8.85,0,-3,.23)
      leg(0,-4,0,-22,.08)
      leg(0,-25,0,-49,.04)
      break
    }
  }
  return walk
}
export const vermilionWalk=()=>gateWalk(innerPatrol[2],'朱雀门',1)
export const songGateWalk=()=>gateWalk(outerPatrol[1],'新宋门',-1)
