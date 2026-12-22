import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {hollows,sedges} from './hollows.js'
import {datum} from './relief.js'
import {fieldUV,parcel} from './tilth.js'
import {distance} from './survey.js'

// Broken runs traced along the zero-depth contour, in metres from the
// survey pin (not the centre of the water). Preserve the open bays between
// runs. The two very shallow pans need a narrower submerged shelf.
const banks=new Map([
  [2840,{shelf:.056,reed:.8,runs:[
    [[-31,-12],[-28,-26],[-17,-41],[0,-44],[14,-41],[24,-36]],
    [[40,-13],[38,4],[28,21]],[[6,34],[-7,33],[-22,24]]],
    trees:[[2816,3827],[2851,3837],[2863,3751],[2886,3795]]}],
  [1320,{shelf:.06,reed:.58,runs:[
    [[-45,-18],[-43,-33],[-25,-32],[-8,-24],[0,-22],[10,-8]],
    [[-34,10],[-20,26],[-6,34],[12,38],[25,35]],[[30,11],[38,28]]],
    trees:[[1323,3753],[1315,3828]]}],
  [-1700,{shelf:.058,reed:.74,runs:[
    [[-31,1],[-25,-13],[-20,-19],[-2,-17],[16,-10],[32,-5]],
    [[35,13],[22,21],[5,21]],[[-15,14],[-25,9]]],trees:[]}],
  [-780,{shelf:.026,reed:.85,runs:[
    [[-22,-10],[-20,-19],[-7,-23],[3,-20],[14,-10],[22,-3],[24,10]],
    [[20,25],[8,30],[1,32]],[[-15,18],[-20,8]]],trees:[[-799,3211]]}],
  [-260,{shelf:.03,reed:.55,runs:[
    [[-22,1],[-27,-20],[-21,-37],[-5,-39],[9,-29]],
    [[21,-17],[22,-5]],[[20,17],[13,24],[-1,31],[-9,20]]],
    trees:[[-248,3551],[-254,3556],[-285,3470]]}],
  [-1560,{shelf:.053,reed:.42,runs:[
    [[-11,5],[-14,-2],[-2,-15],[12,-10],[23,-7]],
    [[29,10],[27,21],[19,24],[6,22]]],trees:[[-1548,3508]]}]
])

// From the Dai Lou road through the gap south of the old tree, then
// around the dry western lip. Each stop looks across a different inlet.
const approach=[
  [-1100,3240,-1036,3244],[-1035,3244,-978,3240],[-972,3240,-916,3246],
  [-916,3246,-838,3241],[-839,3241,-799,3211],[-811,3244,-775,3243],
  [-804,3241,-796,3220,1.3],[-803,3248,-785,3244],[-799,3255,-793,3252,1],
  [-793,3264,-770,3269],[-784,3275,-777,3241,1.6]
]
export function marshWalk(){
  return approach.flatMap(([x,z,a,b,wait],i)=>{
    const [u,v]=approach[i-1]??approach[0],n=Math.max(1,Math.ceil(Math.hypot(x-u,z-v)/24))
    return Array.from({length:n},(_,k)=>{
      const pause=k===n-1&&wait
      return [u+(x-u)*(k+1)/n,v+(z-v)*(k+1)/n,a,b,pause?-.13:-.055,0,pause||0]
    })
  })
}
const path=approach.slice(1).map(([x,z],i)=>[...approach[i].slice(0,2),x,z])

// Reserve the original sedge crowns, including those on the next page.
// The temporary index is only needed when a pond is first approached.
function sedgeMask(h){
  const cells=new Map(),key=(i,j)=>i*16384+j
  for(const p of sedges(h)){
    const i=Math.floor(p.x),j=Math.floor(p.z)
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const k=key(a,b)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(p)
    }
  }
  return (x,z)=>cells.get(key(Math.floor(x),Math.floor(z)))?.some(p=>
    (p.x-x)**2+(p.z-z)**2<(.33+.24*p.scale)**2)
}

// Same freeboard and furrow mask as cropCell. Check the skirt as well
// as the root, so an osier clump cannot grow over a cultivated strip.
function cultivated(x,z,level){
  if(datum(x,z)<level+.034)return false
  const {crop,edge}=parcel(...fieldUV(x,z))
  return crop>=4&&edge>.69
}

export function marshPlants(h){
  const bank=banks.get(h.x)
  if(!bank||h.z-h.r<3200)return []
  const {shelf,reed,runs,trees}=bank
  const segments=runs.flatMap(run=>run.slice(1).map((p,i)=>[...run[i],...p]))
  const occupied=sedgeMask(h),plants=[]
  const step=1.24,n=Math.ceil(h.r/step),seed=addressKey(h.x,h.z)
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    const random=rng(seed^addressKey(i,j))
    const u=step*(i+.64*random()-.32),v=step*(j+.64*random()-.32)
    if(Math.max(Math.abs(u),Math.abs(v))>h.r-1)continue
    let edge=Infinity
    for(const line of segments)edge=Math.min(edge,distance(u,v,line))
    if(edge>11)continue
    const x=h.x+u,z=h.z+v,depth=h.level-datum(x,z)
    if(depth>shelf||depth<-.116)continue
    const drift=Math.sin(.31*x+.15*z)+.7*Math.cos(.48*z-.17*x)
    const width=(depth<0?8.6:6.3)+1.54*drift
    if(edge>width||random()>.91-.48*(edge/width)**2+.14*drift)continue
    if(h.x===-780&&path.some(l=>distance(x,z,l)<2.1))continue
    if(trees.some(([a,b])=>(x-a)**2+(z-b)**2<5)||occupied(x,z))continue
    const shoal=depth/shelf,back=depth<-.021
    const species=random()+.22*Math.sin(.27*x-.39*z)
    const kind=back?(species<.62?'osier':'smartweed'):
      shoal>.57&&species<.7?'plantain':
      depth<0&&species>reed?'smartweed':species<reed?'reed':'cattail'
    const radius=kind==='osier'?1.14:.76
    if(depth<-.012&&(cultivated(x,z,h.level)||cultivated(x+radius,z,h.level)||
      cultivated(x-radius,z,h.level)||cultivated(x,z+radius,h.level)||cultivated(x,z-radius,h.level)))continue
    const age=random(),size=.67+.48*age+.055*drift
    plants.push({id:h.x+'/'+i+'/'+j,x,z,kind,age,yaw:random()*6.283,
      width:size*(.93+.19*random()),height:size*(.84+.34*random()),tone:.78+.34*random()})
  }
  return plants
}

// Only index the six surveyed tiles at startup. A 12 m cell lies wholly
// inside one ward page. No neighbouring page loads or global plant scans.
const sites=new Map(),pages=new Map(),pageKey=(i,j)=>i*1024+j
for(const h of hollows){
  if(!banks.has(h.x)||h.z-h.r<3200)continue
  for(let i=Math.floor((h.x-h.r)/144);i<=Math.floor((h.x+h.r)/144);i++)
    for(let j=Math.floor((h.z-h.r)/144);j<=Math.floor((h.z+h.r)/144);j++){
      const key=pageKey(i,j)
      if(!sites.has(key))sites.set(key,[])
      sites.get(key).push(h)
    }
}
// Called only on a season change to invalidate a stationary selection.
// Max reach 168 m at 1.55x zoom, plus one movement bucket.
export function nearMarsh({x,z}){
  return z>=2930&&hollows.some(h=>banks.has(h.x)&&Math.hypot(x-h.x,z-h.z)<h.r*Math.SQRT2+266)
}
const planted=new Set()
export function marshPages(i,j){
  const key=pageKey(i,j),local=sites.get(key)
  if(!local)return
  for(const h of local){
    if(planted.has(h))continue
    const cells=new Map()
    for(const plant of marshPlants(h)){
      const a=Math.floor(plant.x/12),b=Math.floor(plant.z/12),id=pageKey(a,b)
      if(!cells.has(id)){
        const group={x:a*12+6,z:b*12+6,parts:[]}
        const address=pageKey(Math.floor(a/12),Math.floor(b/12))
        if(!pages.has(address))pages.set(address,[])
        pages.get(address).push(group)
        cells.set(id,group)
      }
      cells.get(id).parts.push(plant)
    }
    planted.add(h)
  }
  return pages.get(key)
}
