import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {gateBridges,moatRuns} from './moatPlan.js'
import {moatRushes} from './moatRushes.js'
import {sericultureBridge} from './sericulturePlan.js'
import {datum} from './relief.js'

// On the west wall chainage runs north. Read both mitres separately,
// including the two short returns at the Jinshui and Bian levees.
// +X along the coping, +Z into the water in each model's frame.
const banks=[[],[]]
for(const {edge,a:chainage,loop:[a,b,c,d],start,stop} of moatRuns){
  if(edge!==3||a[1]<-4800)continue
  for(const [side,p,q] of [[0,a,b],[1,d,c]]){
    const slope=(q[0]-p[0])/(q[1]-p[1])
    const v=(side?-1:1)/Math.hypot(1,slope),u=v*slope
    banks[side].push({side,u,v,min:q[1],max:p[1],at:z=>p[0]+(z-p[1])*slope,
      from:Math.max(-4800,q[1])+(stop?3:1.2),to:p[1]-(chainage===0?4:start?3:1.2)})
  }
}
const bankX=(z,side)=>banks[side].find(b=>z>=b.min&&z<=b.max).at(z)
const gates=gateBridges.filter(b=>b.edge===3)
const breaks=[...gates.map(b=>[b.z,b.w/2+3.6]),[sericultureBridge.z,sericultureBridge.width/2+4]]
  .sort(([a],[b])=>a-b)

// Pockets measured against the streamed courtyards, alleys, old tree
// crowns and watch road. Z limits, then eastward offsets from the lip.
// The outer fallow margin is only 3.6 m wide. Keep the taller stools
// on the town side and the approaches to all four crossings open.
const copses=[
  [-4793,-4760,4.75,10],[-4632,-4607,15],[-4535,-4509,4.75,10,15],[-4476,-4457,4.75,10],
  [-4419,-4413,15],[-4109,-4088,4.75,10,15],[-3975,-3966,15],[-3917,-3891,4.75,10,15],
  [-3890,-3871,4.75],[-3846,-3835,4.75,15],[-3750,-3737,15],[-3658,-3633,4.75,10,15],
  [-3570,-3547,15],[-3477,-3464,4.75,15],[-3438,-3414,4.75,10,15],[-3312,-3300,4.75],
  [-3244,-3220,15],[-3169,-3161,4.75,10],[-3119,-3098,4.75,10,15],[-3097,-3065,15],
  [-2994,-2981,4.75,15],[-2896,-2883,4.75,10,15],[-2831,-2814,4.75,10],[-2832,-2789,15],
  [-2772,-2760,4.75],[-2706,-2694,4.75,10,15],[-2590,-2576,15],[-2447,-2421,4.75,10,15],
  [-2382,-2362,15],[-2244,-2234,15],[-2168,-2161,4.75,10],[-2140,-2131,15],
  [-2021,-1978,15],[-1995,-1981,4.75,10],[-1902,-1892,15],[-1821,-1810,15],
  [-1774,-1749,4.75,10,15],[-1727,-1717,15],[-1695,-1682,15],[-1631,-1622,15],
  [-1453,-1432,4.75,10,15],[-1349,-1336,4.75,10,15],[-1300,-1289,4.75,10,15],
  [-1018,-1006,4.75,10],[-963,-955,4.75,15],[-921,-914,4.75,15],[-845,-833,15],
  [-697,-661,4.75,10,15],[-624,-615,15],[-542,-528,15],[-493,-479,15],
  [-453,-439,4.75,10],[-462,-427,15],[-374,-360,15],[-230,-223,4.75,10,15],
  [-139,-129,4.75,15],[93,102,15],[180,193,4.75,10],[237,252,15],[278,312,4.75,10,15],
  [338,382,4.75,10,15],[498,553,4.75],[527,555,10,15],[646,659,15],[711,726,15],
  [742,749,4.75,10],[792,802,4.75,10],[893,906,4.75,10,15],[963,975,4.75,15],
  [1063,1118,15],[1093,1108,4.75,10],[1191,1205,4.75,10],[1297,1311,4.75,10,15],
  [1374,1403,4.75,10,15],[1406,1452,15],[1429,1443,4.75,10],[1551,1565,15],
  [1678,1687,15],[1724,1733,15],[1909,1919,15],[1999,2007,15],[2050,2065,4.75,10,15]
]
const meadows=[
  [-4795,-4770],[-4758,-4355],[-4316,-3984],[-3969,-3380],[-3358,-3219],[-3196,-3056],
  [-3033,-2971],[-2959,-2878],[-2846,-2775],[-2770,-2676],[-2656,-2113],[-2090,-1776],
  [-1753,-1621],[-1601,-1470],[-1460,-1284],[-1262,-1095],[-1073,-742],[-705,-661],
  [-647,-592],[-576,-552],[-531,-360],[-291,-198],[-146,-129],[-30,-6],[58,529],
  [543,671],[694,858],[879,970],[993,1221],[1238,1256],[1271,1380],[1399,1552],
  [1570,1600],[1649,2016],[2032,2168],[2190,2198]
]

export function westMoatPlanting(){
  const rows=[],rushes=new Map()
  function sprout(kind,x,z,side,width,height,r,wet=false){
    rows.push({kind,x,z,side,width,height,depth:width,wet,y:datum(x,z)-(wet?.347:0),
      yaw:r()*Math.PI*2,age:r(),tone:.76+.37*r()})
  }
  for(const [a,b,...steps] of [...copses,...meadows.map(([a,b])=>[a,b,-1.94])]){
    for(const step of steps){
      const side=+(step<0),r=rng(addressKey(a,step))
      for(let start=a+r()*2;start<b;){
        const end=Math.min(b,start+5+r()*(side?21:14)),lush=r()
        let next=start+r()*2
        for(let z=start;z<end;z+=.62+.64*r()){
          const x=bankX(z,side)+step+.5*(r()-.5)
          const spread=.56+.44*Math.sin(Math.PI*(z-start)/(end-start))
          if(!side&&z>=next){
            const old=r()<.37+.3*lush
            const width=spread*(old?.83+.25*r():.58+.25*r())
            sprout(old?'stool':'whip',x,z,side,width,width*(old?.98+.34*r():.8+.53*r()),r)
            next=z+2.6+3.8*r()
          }else if(r()<.54+.42*lush){
            const w=(.64+.45*r())*spread
            sprout('grass',x,z,side,w,w*(.45+.42*lush+.15*r()),r)
          }
        }
        start=end+1.6+r()*(side?15:6)
      }
    }
  }

  // Keep the established page clumps. Narrow the entire mud tongue
  // beside lily pads and leave room for the original reed roots.
  function nearby(x,z){
    const parts=[]
    for(let i=Math.floor((x-15)/144);i<=Math.floor((x+15)/144);i++)
      for(let j=Math.floor((z-15)/144);j<=Math.floor((z+15)/144);j++){
        const k=i*1024+j
        if(!rushes.has(k))rushes.set(k,(moatRushes(i,j)??[]).flatMap(o=>o.parts))
        parts.push(...rushes.get(k))
      }
    return parts
  }
  function reach({at,side,u,v},from,to){
    const r=rng(addressKey(at(from),from)),speed=Math.abs(v)
    for(let left=from;to-left>3.6;){
      const repair=breaks.some(([z])=>Math.abs(z-left)<35)||Math.abs(left+324)<31
      const weir=r()<(repair?.78:side?.09:.22)
      const width=Math.min((to-left)/speed,weir?4.3+r()*3.6:9+r()*8)
      const z=left+width*speed/2,x=at(z)
      left+=speed*width+.22+r()*1.45+(r()<.12?3+r()*8:0)
      const kind=weir?'bamboo':r()<(side?.63:.34)?'fan':'silt'
      const old=nearby(x,z)
      let depth=weir?.69+r()*.27:1.06+r()*.85
      for(const o of old){
        if(o.model!=='lily')continue
        const dx=o.x-x,dz=o.z-z
        if(Math.abs(u*dx+v*dz)<width/2+1.25)
          depth=Math.min(depth,Math.max(.36,-v*dx+u*dz-1.15))
      }
      const rise=datum(x+u*width/2,z+v*width/2)-datum(x-u*width/2,z-v*width/2)
      rows.push({kind,x,z,side,width,depth,height:1,rise,y:datum(x,z),yaw:Math.atan2(-v,u),tone:.81+.33*r()})
      if(weir&&r()<.66)continue
      const lush=.48+.32*Math.sin(z*.034+side*3)+r()*.24
      const n=Math.floor(width*(.31+lush*.86)),seed=r()
      for(let i=0;i<n;i++){
        const f=(i+.16+r()*.68)/n-.5,run=f*width
        const d=Math.min(2.23,depth*(.68+.36*Math.cos(f*3))+.26+r()*.43)
        const a=x+u*run-v*d,b=z+v*run+u*d
        if(old.some(o=>(o.x-a)**2+(o.z-b)**2<(o.model==='lily'?1.55:.86)**2))continue
        const w=(.47+.31*r())*(.76+.24*Math.cos(f*3))
        sprout(r()<seed?'foxtail':'grass',a,b,side,w,w*(.79+.59*r()),r,true)
      }
    }
  }
  for(const b of banks.flat()){
    let start=b.from
    for(const [z,r] of breaks){
      if(z+r<=start||z-r>=b.to)continue
      reach(b,start,z-r)
      start=z+r
    }
    reach(b,start,b.to)
  }
  return rows
}

function walk(id,name,stops){
  const path=stops.map(([z,dz,dx,pitch=.04,setback=1.36])=>{
    const x=bankX(z,0)+setback
    return [x,z,x+dx,z+dz,pitch,0,pitch===.04?0:1.06]
  })
  return {id:'west-moat/'+id,name,district:'西城濠',path}
}
export const westMoatWalks=[
  walk('turn','北折岸看草滩',[
    [-4787,18,-5],[-4769,9,-7,-.16],[-4750,18,-6],[-4734,6,-17,-.06],[-4713,-16,8,.16]]),
  walk('coppice','长堤穿柳看泥汊',[
    [-3460,18,-3],[-3441,12,3,.07],[-3421,8,-7,-.17],[-3403,19,-4],[-3380,-15,-12,.08]]),
  walk('silk','沿桑村担桥回望换筐场',[
    [-760,20,-4],[-739,14,-10,-.09],[-728,6,-8,.04,4.3],[-721.2,0,-37,.06,4.7],[-715,13,-4,.04,3.7],[-712,11,-2],[-701,10,-7,-.14],[-682,13,3,.09],[-663,-21,-11]]),
  walk('jinshui','循金水河北堤看编竹',[
    [-432,19,-4],[-411,8,-6,-.18],[-390,16,-2],[-368,13,-9,-.09],[-346,17,-16,.06],[-339,-17,2]]),
  walk('guzi','金水河南堤到固子桥',[
    [-307,21,-3],[-289,8,-9,-.15],[-264,22,-3],[-241,10,3,.09],[-220,12,-6,-.14],
    [-199,24,-7,.08],[-181,6,-9,-.08,4.9],[-171,0,-21,.06,5.2]]),
  walk('wansheng','固子桥循濠望万胜门',[
    [-171,0,-21,.06,5.2],[-161,18,-4,.04,4.9],[-149,8,-7,-.16],[-131,11,3,.11],
    [-115,6,-9,-.08,2.8],[-112,9,-6,.04,4],[-105,0,29,.15,5.2]]),
  walk('lake','池东沿濠到顺天桥',[
    [131,-19,-3],[110,-9,-7,-.18],[89,-15,2],[68,-7,-16,-.07],[49,-23,-3,.07],
    [29,-12,-7,.04,4.9],[19,0,-32,.06,5.2]]),
  walk('shuntian','顺天桥北行望汴水',[
    [19,0,-32,.06,5.2],[9,-16,-2,.04,4.9],[-5,-11,-6,-.14],[-23,-16,1],
    [-41,-15,-9,-.09],[-50,-21,6,.08]]),
  walk('cut','西濠东岸南行看柳梢与草穗',[
    [767,15,-6],[782,8,-7,-.17],[802,12,3,.09],[823,23,-5],[843,9,-8,-.13],[866,-17,-3]]),
  walk('fields','南垄浅滩回看西南墙角',[
    [2092,19,-4],[2113,9,-7,-.17],[2136,22,-5],[2158,8,-15,-.07],[2180,19,4,.12],[2197,-18,-3]])
]
