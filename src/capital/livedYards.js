import {siltBeds,bankScrub} from './siltBeds.js'
import {lakeFringe} from './lakeFringe.js'
import {moorings} from './moorings.js'
import {fieldGroves} from './fieldGroves.js'
import {moatRushes} from './moatRushes.js'
import {villages,villageGear} from './roadVillages.js'
import {fieldBeds} from './postRoadPlan.js'
import {households} from './householdPlan.js'
import {addressKey} from './trades.js'
import {rng,place} from '../craft.js'
import {datum} from './relief.js'
import {courtOffset} from './scale.js'
import {imperialPools,poolBridges,gardenGrove,gardenFlowers} from './royalGardenPlan.js'
import {gardenPages,poolPlanting} from './gardenPlan.js'

// Separate visual survey, so adding beds never moves a legacy plot, tree
// or entrance. Soil marks crossing a 144 m page are stamped on both sides.
const pages=new Map(),fixtures=[],planting=[]
const key=(i,j)=>i*1024+j
function page(x,z){
  const k=key(Math.floor(x/144),Math.floor(z/144))
  if(!pages.has(k))pages.set(k,{gardens:[],yards:[],marks:[],solids:[]})
  return pages.get(k)
}
function mark(x,z,w,d,ch,strength,spread){
  const m={x,z,w,d,ch,strength,spread}
  for(let i=Math.floor((x-w-spread-1)/144);i<=Math.floor((x+w+spread+1)/144);i++)
    for(let j=Math.floor((z-d-spread-1)/144);j<=Math.floor((z+d+spread+1)/144);j++)
      page(i*144,j*144).marks.push(m)
}
function patch(x,z){
  const group={x,z,parts:[]}
  page(x,z).gardens.push(group)
  return (model,x,z,side=0,l=1,height=1,depth=1)=>{
    const yaw=side*Math.PI/2
    group.parts.push({x,z,yaw,l,height,depth,shift:0,model,tone:.83+addressKey(x,z)%25/100})
    const [w,d,h]=model==='well'?[2.06,1.88,2.04]:model==='fence'?[4*l,.18,1.1*height]:
      model==='beans'?[.61,depth*3.98,1.73*height]:[1.62*l,4.04*depth,.15]
    const [a,b]=side%2?[d,w]:[w,d]
    fixtures.push([x,z,a,b,h])
    mark(x,z,a/2,b/2,1,.92,1.15)
  }
}

const sizes={rack:[2.94,1.2,2.16],basin:[2.35,1.47,1],woodpile:[2.64,1.32,1.22],garden:[2.67,1.4,1.36]}
for(const {x,z,form,side,exit,offset} of households){
  const seed=addressKey(x,z),r=rng(seed),s=side===1?1:-1
  const at=(u,v)=>[x+s*v,z-s*u],add=patch(x,z)
  const main=['B','D','F'].includes(form)?0:-exit*1.12
  // An oblique run of flags joins the two actual thresholds.
  const [a,b]=at(main,-3.51),[c,d]=at(offset,13.7)
  const length=Math.hypot(c-a,d-b),yaw=Math.atan2(c-a,d-b)
  page(x,z).yards.push({x:(a+c)/2,z:(b+d)/2,yaw,model:'path',length})
  for(let j=0;j<=8;j++)mark(a+(c-a)*j/8,b+(d-b)*j/8,1.08,.72,3,.83,.82)
  mark(x,z,11.84,11.89,0,.63,1.31)
  mark(x,z-s*11.54,11.4,.45,1,.81,1.26)
  mark(x,z+s*11.54,11.4,.45,1,.84,1.43)
  function dress(model,u,v,turn){
    const [px,pz]=at(u,v),[w,d,h]=sizes[model]
    page(x,z).yards.push({x:px,z:pz,yaw:turn*Math.PI/2,model})
    fixtures.push([px,pz,turn%2?d:w,turn%2?w:d,h])
    mark(px,pz,.78,.78,1,.9,1.16)
  }
  const single=!['B','E'].includes(form)
  const open=form==='F'?-1:exit
  if(single){
    const flowers=form==='D'||form==='F'
    for(const [i,model] of (flowers?['gold','pink']:['greens','beans','leek']).entries())
      add(model,...at(open*(6.01+i*2.12),2.16),side,.96,.71+r()*.43,.95)
    if(seed%3===0)add('well',...at(open*8.89,8.8))
    dress(form==='A'?'rack':flowers?'garden':'woodpile',-open*7.37,10.28,side+2)
  }else{
    dress('rack',7.88,10.27,side+2)
    dress('woodpile',-8.45,10.22,side+2)
  }
  dress(seed%2?'basin':'garden',-exit*4.14,6.71,side+2)
  const [tx,tz]=at(single?open*5.91:exit*4.78,single?7.66:9.1)
  planting.push([tx,tz,seed%7===0?'ginkgo':'scholar',.63+.29*r(),seed])
  mark(tx,tz,.92,.92,1,.97,2.62)
  if(seed%3!==0){
    const [u,v]=at(-exit*8.4,15.39)
    planting.push([u,v,'far',.79+.36*r(),seed>>>2])
    mark(u,v,.78,.72,1,1,2.42)
  }
}

// Rural trestles and hedges are not on the flat inner-city datum.
// Retain the group extent used by garden culling, even across a page seam.
for(const {point,type} of villages){
  const [x,z]=point(0,0)
  mark(x,z,14.1,13.8,0,type==='orchard'?.54:.87,4.7)
}
for(const group of fieldGroves){
  page(group.x,group.z).gardens.push(group)
  for(const o of group.parts)if(o.model==='culms'){
    mark(o.x,o.z,.85,.85,1,.73,1.16)
    fixtures.push([o.x,o.z,.69*o.l,.69*o.l,3.55*o.height])
  }
}
const strips=new Map()
for(const {x,z,model,side,id} of villageGear){
  const p=page(x,z),yaw=side*Math.PI/2
  const [w,d,h]=sizes[model]??(model==='well'?[2.06,1.88,2.04]:
    model==='fence'?[4,.18,1.17]:[2.9,1.11,model==='pots'?1.59:1.2])
  fixtures.push([x,z,side%2?d:w,side%2?w:d,h])
  mark(x,z,(side%2?d:w)/2,(side%2?w:d)/2,1,.92,1.19)
  if(sizes[model])p.yards.push({x,z,yaw,model,rural:true})
  else{
    const key=id+'/'+Math.floor(x/24)+'/'+Math.floor(z/24)
    if(!strips.has(key)){
      const group={x,z,parts:[]}
      strips.set(key,group)
      p.gardens.push(group)
    }
    strips.get(key).parts.push({x,z,yaw,model,l:1,depth:1,height:1,tone:.86+addressKey(x,z)%24/100})
  }
}

for(const [x,v,kind,size] of gardenGrove){
  const z=v+courtOffset
  planting.push([x,z,kind,size,addressKey(x,z)])
  mark(x,z,1,1,1,.96,2.3)
}
for(const [x,v,side,count] of gardenFlowers){
  const z=v+courtOffset,add=patch(x,z)
  for(let j=0;j<count;j++){
    const d=(j-(count-1)/2)*4.06
    add(j%3?'gold':'pink',x+side*d,z+(1-side)*d,side,1.04,.94,.94)
  }
}

// Kitchen gardens occupy the strips between farm yards. The long sides
// retain a woven hedge, the short sides open towards the farm tracks.
for(const [x,z,n,rows] of fieldBeds){
  const add=patch(x,z),random=rng(addressKey(x,z))
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    const model=i===0?'beans':i%3===1?'greens':'leek'
    add(model,x+(i-(n-1)/2)*1.99,z+(j-(rows-1)/2)*4.4,0,.94,.78+.35*random(),1)
  }
  for(const side of [-1,1])for(let j=0;j<rows;j++)
    add('fence',x+side*(n+.39),z+4.4*(j-(rows-1)/2),1,1.1,.83+.24*random())
}
for(const [x,z,dx,dz,n] of [[-25,2776,-4,0,5],[-12,2810,0,4,4],[-49,2809,0,4,3],
  [44,2782,0,-4,3],[12,2810,0,4,3],[-58,2896,0,-4,5],[12,2962,4,0,4],
  [-23,2963,0,-4,2],[42,2903,0,4,4]]){
  const add=patch(x,z)
  for(let i=0;i<n;i++)add('fence',x+i*dx,z+i*dz,dx?0:1,1,.88+.19*Math.sin(i*3+x))
}
const carts=[[-30,2792,1],[-14,2792,2],[-46,2787,2],[26,2800,1],[-25,2835,2],
  [-39,2848,1],[13,2894,3],[34,2883,1],[-39,2949,1],[31,2947,0],[16,2977,1]]

export function dressYards(trees,props,plants,market,obstacle){
  for(const args of fixtures)obstacle(...args)
  for(const [x,z,kind,size,seed] of planting){
    const tree=place(trees,plants.tree(kind,seed),x,-.07,z)
    tree.scale.multiplyScalar(size)
    obstacle(x,z,.55*size,.55*size,4.8*size)
  }
  for(const [x,z,side] of carts){
    const yaw=side*Math.PI/2
    place(props,market.cart(addressKey(x,z)),x,datum(x,z),z,yaw)
    obstacle(x+.34*Math.sin(yaw),z+.34*Math.cos(yaw),side%2?2.5:1.5,side%2?1.5:2.5,1.42)
  }
}
export function soilPages(i,j){
  const p=pages.get(key(i,j)),base=gardenPages(i,j)
  return p?[...base,p]:base
}
// Generate after the terrain grid is available. A single planted bank
// must not consume the seed stream of an existing lowland garden.
const waterPlants=new Map()
function royalPlanting(pond){
  if(waterPlants.has(pond))return waterPlants.get(pond)
  const {x,z}=pond,r=rng(addressKey(x,z)),group={x,z,parts:[],kind:3}
  const point=(u,v)=>({x:x+u,z:z+v})
  poolPlanting(x,r,point,(model,u,v,l,height,depth,yaw,shift=0)=>{
    const tone=.82+r()*.26
    if(poolBridges.includes(pond)&&Math.abs(u)<2.31)return
    group.parts.push({...point(u,v),model,l,height,depth,yaw,shift,tone})
  })
  waterPlants.set(pond,group)
  return group
}
const royalPages=new Map()
for(const pond of imperialPools){
  const id=key(Math.floor(pond.x/144),Math.floor(pond.z/144))
  if(!royalPages.has(id))royalPages.set(id,[])
  royalPages.get(id).push(pond)
}
export function plantedPages(i,j){
  const p=pages.get(key(i,j)),base=gardenPages(i,j)
  const banks=moatRushes(i,j)
  const river=moorings(i,j).courses
  const reeds=lakeFringe(i,j)
  const toes=siltBeds(i,j),scrub=bankScrub(i,j)
  if(river.length||reeds||toes||scrub)return [...base,...(reeds??[]),...(toes??[]),...(scrub??[]),...(p?.gardens??[]),...river,...(banks??[]),...(royalPages.get(key(i,j))??[]).map(royalPlanting)]
  if(banks)return [...base,...(p?.gardens??[]),...banks]
  const royal=royalPages.get(key(i,j))
  if(royal)return [...base,...(p?.gardens??[]),...royal.map(royalPlanting)]
  return p?[...base,...p.gardens]:base
}
export function yardDetails(i,j,p,view,low,transform,place,yards){
  const row=pages.get(key(i,j))
  if(!row)return
  for(const o of row.yards){
    const d=Math.hypot(p.x-o.x,p.z-o.z,p.y)
    if(d>(o.length?(low?55:89):(low?30:51))||!view.inView(o.x,o.z,d,12))continue
    transform.position.set(o.x,o.length?0:(o.rural?datum(o.x,o.z):0)-.018,o.z)
    transform.rotation.y=o.yaw
    transform.scale.set(1,1,o.length?o.length/15.84:1)
    transform.updateMatrix()
    place(yards[o.model])
  }
}
