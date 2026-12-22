import {distance,portals} from './survey.js'
import {dwellingTypes} from './householdPlan.js'

// One transverse yard on a radial road. Distances are measured from its
// meeting place. The first axis points into the fields, the second away
// from the gate. The last two columns select a frontage and a room kit.
export const stationTypes={
  ...dwellingTypes,
  stable:{name:'通车马厩',w:18,d:8.8,h:4.38},
  granary:{name:'架空谷廒',w:11.8,d:7,h:4.78},
  wain:{name:'修车长棚',w:19.2,d:10,h:5.08},
  hostel:{name:'官道脚店',w:17.6,d:10.8,h:4.89},
  press:{name:'双碾榨房',w:13.6,d:10.4,h:5.73}
}
const forms={
  relay:[[16,0,3,'stable'],[0,-15,0,'loft'],[-15,-13,1,'range'],[2,17,2,'hostel'],[-16,12,1,'loom']],
  smith:[[15,1,3,'wain'],[-3,15,2,'hall'],[-4,-13,0,'stable'],[-18,-10,1,'loom']],
  mill:[[13,0,3,'press'],[0,-15,0,'granary'],[-15,-12,1,'range'],[8,14,2,'hall'],[-11,11,2,'granary']],
  fair:[[18,-1,3,'hostel'],[1,14,2,'stable'],[-1,-16,0,'wain'],[-17,-11,1,'range'],[-17,13,1,'hall']],
  granary:[[14,-9,3,'granary'],[14,9,3,'granary'],[-2,-16,0,'loft'],[-3,16,2,'press'],[-17,12,1,'range'],[-18,-12,1,'loom']],
  orchard:[[14,1,3,'hall'],[-3,-12,0,'press'],[-17,-10,1,'range'],[-14,11,2,'loom']],
  croft:[[15,5,3,'loom'],[3,-13,0,'hall'],[-13,-9,1,'range'],[-4,13,2,'granary']],
  farm:[[16,-7,3,'hall'],[14,10,3,'range'],[-2,-16,0,'granary'],[-3,14,2,'loom'],[-15,-9,1,'loom']],
  inn:[[16,0,3,'hostel'],[0,-14,0,'loft'],[-16,-12,1,'range'],[-4,13,2,'stable']],
  loom:[[14,-1,3,'loft'],[0,-13,0,'loom'],[-13,-9,1,'loom'],[4,14,2,'hall'],[-12,11,2,'range']],
  // Enter through the repair shed, turn beside the inn, then pass
  // under the stable into a separate threshing yard open to the south.
  cart:[[-15,0,3,'wain'],[0,-16,0,'granary'],[16,0,3,'hostel'],[0,17,2,'stable']],
  thresh:[[16,-10,3,'granary'],[16,9,3,'granary'],[0,16,2,'loft'],[-15,11,1,'range'],[-16,-11,1,'loom']]
}

export function village(gate,id,type,across,along,bend,adjust={},setback=2.65){
  const {edge,x,z}=portals.find(g=>g.name===gate&&!g.water)
  const turn=(6-edge)%4,c=[1,0,-1,0][turn],s=[0,1,0,-1][turn]
  const sign=Math.sign(across)
  const a=Math.round(x+c*across+s*along),b=Math.round(z-s*across+c*along)
  const point=(u,v)=>[a+c*sign*u+s*v,b-s*sign*u+c*v]
  const address='road/'+id,main=point(-Math.abs(across),bend)
  const elbow=point(type==='cart'?-24:-17,0)
  const lanes=[[...main,...elbow,4.9],[...elbow,a,b,4.9]]
  const lots=forms[type].map(([baseU,baseV,front,use])=>{
    const [u,v]=adjust[use]??[baseU,baseV]
    const side=(turn+sign*front+4)%4
    const [x,z]=point(u,v),kit=stationTypes[use]
    const reach=kit.d/2+(use==='granary'?2.54:.85)
    const q=u+[0,1,0,-1][front]*reach,r=v+[1,0,-1,0][front]*reach
    // The entrance to the outer hitching sheds opens onto the side
    // lane. Keep wheel tracks outside raised foundations.
    const joint=u< -9?-10:0
    // The main track already runs through the repair shed. Continue
    // through the rear portal of the stable instead of stopping at it.
    if(type==='cart'&&use==='stable')lanes.push([a,b,...point(0,25),3.6])
    else if(type!=='cart'||use!=='wain')
      lanes.push([...point(joint,0),...point(q,r),use==='stable'||use==='wain'?4.1:2.87])
    return {id:address+'/'+u+'/'+v,x,z,side,use,...kit,site:address}
  })
  const trees=[]
  if(type==='orchard'){
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      if(i===1&&j===1)continue
      trees.push([...point(-5+i*5.21+j*.56,9.2+j*5.35+i*.35),'pear'])
    }
  }
  for(const [u,v] of [[-6,-4.1],[6.4,5.9],[-18,4.53],[4,-5.2],[-6.9,6.7]]){
    const [tx,tz]=point(u,v)
    if(lanes.some(l=>distance(tx,tz,l)<l[4]/2+1.01))continue
    if(lots.some(o=>Math.abs(tx-o.x)<(o.side%2?o.d:o.w)/2+setback&&Math.abs(tz-o.z)<(o.side%2?o.w:o.d)/2+setback))continue
    if(type==='orchard'&&u>0||type==='croft'&&v<0)continue
    trees.push([tx,tz,u>0?'ginkgo':'scholar'])
  }
  return {id:address,gate,type,point,lots,lanes,trees,main,elbow,turn,sign}
}

// Surveyed clearings. Edits to one court do not resample another road.
const sites=[
  ['新封丘门','fq-relay','relay',-35,252,-5],
  ['新封丘门','fq-loom','loom',39,166,2],
  ['新封丘门','fq-inn','inn',-37,314,-2],
  ['新封丘门','fq-mill','mill',59,218,5],
  ['新封丘门','fq-smith','smith',-47,384,1],
  ['新封丘门','fq-orchard','orchard',63,442,-3],
  ['新封丘门','fq-farm','farm',-35,438,4],
  ['新封丘门','fq-croft','croft',59,102,0],
  ['陈桥门','cq-fair','fair',-35,120,-2],
  ['陈桥门','cq-smith','smith',35,138,5],
  ['陈桥门','cq-granary','granary',-53,196,1],
  ['陈桥门','cq-loom','loom',35,212,-3],
  ['陈桥门','cq-relay','relay',-71,456,4],
  ['陈桥门','cq-mill','mill',41,400,0],
  ['陈桥门','cq-farm','farm',-65,260,-4],
  ['陈桥门','cq-orchard','orchard',37,452,3],
  ['新宋门','xs-smith','smith',-41,116,1],
  ['新宋门','xs-relay','relay',61,144,-3],
  ['新宋门','xs-fair','fair',-71,240,4],
  ['新宋门','xs-loom','loom',43,260,0],
  ['新宋门','xs-orchard','orchard',-45,292,-4],
  ['新宋门','xs-inn','inn',49,426,3],
  ['新宋门','xs-croft','croft',-39,378,-1],
  ['陈州门','cz-mill','mill',-41,232,4],
  ['陈州门','cz-inn','inn',73,102,0],
  ['陈州门','cz-granary','granary',-49,284,-4],
  ['陈州门','cz-relay','relay',49,190,3],
  ['陈州门','cz-farm','farm',-43,340,-1],
  ['陈州门','cz-croft','croft',39,282,-5],
  ['陈州门','cz-orchard','orchard',-43,394,2],
  ['陈州门','cz-loom','loom',59,364,-2],
  ['戴楼门','dl-loom','loom',-61,142,-1],
  ['戴楼门','dl-fair','fair',57,116,-5],
  ['戴楼门','dl-smith','smith',-57,224,2],
  ['戴楼门','dl-inn','inn',45,204,-2],
  ['戴楼门','dl-mill','mill',-63,324,5],
  ['戴楼门','dl-granary','granary',37,288,1],
  ['戴楼门','dl-orchard','orchard',-41,376,-3],
  ['戴楼门','dl-farm','farm',41,382,4],
  // Preserve all five yard IDs on the dry side of the Jinming approach,
  // clear of both basins, Qionglin and the southern field ditches.
  ['顺天门','st-inn','inn',42,543,2],
  ['顺天门','st-smith','smith',49,124,-2],
  ['顺天门','st-mill','mill',48,610,5],
  ['顺天门','st-fair','fair',39,210,1],
  ['顺天门','st-farm','farm',55,654,-3],
  ['顺天门','st-orchard','orchard',43,428,4],
  ['顺天门','st-loom','loom',53,487,0],
  ['顺天门','st-croft','croft',51,382,-4]
]
// The two northern roads have no barbicans. Their paired yards have
// independent public entrances and share one cart track across the fields.
// Leave 5.25 m for crowns. The two optional room offsets separate projecting
// ridge ends without altering the established inn or relay plans elsewhere.
export const countryVillages=[
  ['新酸枣门','sz-cart','cart',54,111,4],
  ['新酸枣门','sz-thresh','thresh',47,186,-3],
  ['新酸枣门','sz-inn','inn',-35,123,-3,{loft:[-2,-14]}],
  ['新酸枣门','sz-loom','loom',-43,264,2],
  ['新酸枣门','sz-farm','farm',-65,359,-4],
  ['新酸枣门','sz-mill','mill',-41,416,4],
  ['新酸枣门','sz-croft','croft',48,355,1],
  ['新酸枣门','sz-grain','granary',49,419,-2],
  ['卫州门','wz-cart','cart',-38,183,-5],
  ['卫州门','wz-thresh','thresh',-36,252,4],
  ['卫州门','wz-farm','farm',33,281,-4],
  ['卫州门','wz-relay','relay',-34,402,-2,{hostel:[2,18]}]
].map(([gate,id,type,across,along,bend,adjust])=>village(gate,id,type,across,along,bend,adjust,5.25))
for(const gate of ['新酸枣门','卫州门']){
  const cart=countryVillages.find(v=>v.gate===gate&&v.type==='cart')
  const thresh=countryVillages.find(v=>v.gate===gate&&v.type==='thresh')
  cart.lanes.push([...cart.point(0,25),...thresh.point(0,-22),3.6])
  thresh.lanes.push([...thresh.point(0,-22),...thresh.point(0,0),3.6])
}
export const villages=[...sites.map(args=>village(...args)),...countryVillages]
export const villageLots=villages.flatMap(v=>v.lots)
export const villageLanes=villages.flatMap(v=>v.lanes)

// The crop and ground-cover generators query many thousands of positions
// per page. Index only the affected tiles, without changing their seeds.
const clearings=new Map()
const cell=(x,z)=>Math.floor(x/64)*1024+Math.floor(z/64)
function reserve(x,z,w,d){
  for(let i=Math.floor((x-w)/64);i<=Math.floor((x+w)/64);i++)
    for(let j=Math.floor((z-d)/64);j<=Math.floor((z+d)/64);j++){
      const k=i*1024+j
      if(!clearings.has(k))clearings.set(k,[])
      clearings.get(k).push([x,z,w,d])
    }
}
for(const v of villages){
  for(const {x,z,w,d,side} of v.lots)reserve(x,z,(side%2?d:w)/2+1.42,(side%2?w:d)/2+1.42)
  for(const [x,z,a,b,w] of v.lanes){
    const n=Math.ceil(Math.hypot(x-a,z-b)/1.8)
    for(let i=0;i<=n;i++)reserve(x+(a-x)*i/n,z+(b-z)*i/n,w/2+.56,w/2+.56)
  }
  for(const [x,z,kind] of v.trees)reserve(x,z,kind==='pear'?3:1.12,kind==='pear'?3:1.12)
}
export function villageClearing(x,z){
  const row=clearings.get(cell(x,z))
  return !!row&&row.some(([a,b,w,d])=>Math.abs(x-a)<=w&&Math.abs(z-b)<=d)
}

// Fences wrap the windward corners, leaving the mouths of the cart sheds
// and the return to the trunk road clear. Partial enclosures admit walkers
// coming across the fields. Each yard keeps its own harvest and work gear.
export const villageGear=[]
for(const {id,point,type,turn,sign,trees,lanes,lots} of villages){
  const [x,z]=point(0,0)
  reserve(x,z,17.3,17.3)
  const kit={loom:['rack','basin'],orchard:['baskets','well'],mill:['baskets','woodpile'],
    inn:['well','pots'],smith:['woodpile','rack'],relay:['basin','well'],fair:['baskets','well'],
    granary:['rack','baskets'],farm:['woodpile','baskets'],croft:['well','rack'],
    cart:['basin','woodpile'],thresh:['baskets','rack']}[type]
  function add(model,u,v,side){
    const [x,z]=point(u,v)
    villageGear.push({id,x,z,model,side:(turn+side*sign+4)%4})
  }
  const span=type==='farm'||type==='orchard'?5:3
  for(const s of [-1,1]){
    if(s<0&&type==='smith')continue
    // Leave a service strip outside the upper gallery. Move both legs
    // together so there is still one continuous return at the corner.
    const across=type==='fair'||type==='cart'?26:type==='inn'||type==='thresh'?24:22
    const along=(type==='relay'||type==='cart')&&s>0?25:22
    for(let i=0;i<span;i++)add('fence',across-2-i*4,s*along,0)
    for(let i=0;i<(s<0?3:4);i++)add('fence',across,s*(along-2-i*4),1)
  }
  // A two-metre radius covers the long axis of racks, basins and benches.
  const used=[]
  for(const [u,v] of [[-14,5.7],[4.3,-6.1],[-7.2,5.4],[-5.2,-6],[7.5,6],[1.9,6],[type==='loom'?-18.3:-17.6,-5]]){
    if(!kit.length)break
    const [a,b]=point(u,v)
    if(trees.some(([x,z])=>Math.hypot(x-a,z-b)<2.13)||used.some(([x,z])=>Math.hypot(x-a,z-b)<3.37))continue
    if(lots.some(o=>Math.abs(a-o.x)<(o.side%2?o.d:o.w)/2+1.93&&Math.abs(b-o.z)<(o.side%2?o.w:o.d)/2+1.93))continue
    if(lanes.some(l=>distance(a,b,l)<1.57+l[4]/2))continue
    add(kit.shift(),u,v,v<0?0:2)
    used.push([a,b])
  }
}
