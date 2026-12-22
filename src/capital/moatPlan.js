import {walls} from './survey.js'

// Distances are measured along the four existing scarps in clockwise order.
// Bend around the original rural houses instead of reseeding their pages.
// Water gates retain dry levees on each side of the old channel.
const offsets=[
  [[254,40],[328,56],[405,56],[500,40],[2160,40],[2220,48],[2270,48],[2330,40],[2410,40],[2450,48],[2514,48],[2542,40],[3200,40],[3300,38],[3590,39],[3660,54],[3720,54],[3800,40],[4090,40],[4160,45],[4220,45],[4300,40],[4780,40],[4865,29],[4925,29],[5010,40],[5620,40],[5720,23],[5790,23],[5880,40],[6040,40],[6100,30],[6150,30],[6210,40],[6730,40],[6780,54],[6852,54]],
  [[1800,40],[1870,29],[2020,29],[2120,40],[2260,40],[2310,47],[2360,47],[2420,40],[5270,40],[5350,51],[5420,51],[5510,40]],
  [[1090,40],[1160,41],[1190,41],[1210,36],[1240,36],[1320,40],[1790,40],[1860,47],[1930,47],[1990,40],[2850,40],[2920,28.8],[2945,28.8],[2950,33.6],[2961,33.6],[2966,30],[3000,30],[3090,40],[6600,40],[6680,29],[6730,29],[6800,40]],
  [[1270,40],[1340,51],[1410,51],[1490,40],[1930,40],[1990,30],[2050,30],[2130,40],[3150,40],[3210,46],[3260,46],[3330,40],[6970,40],[7040,30],[7250,30],[7340,40]]
]
export const moatHalf=5.2
export const moatRuns=[],gateBridges=[],embankments=[]
const outer=walls.filter(w=>w.ring===0)
const cells=new Map()
const key=(i,j)=>i*2048+j
const grid=40
function index(run){
  const {loop}=run
  const xs=loop.map(p=>p[0]),zs=loop.map(p=>p[1])
  for(let i=Math.floor((Math.min(...xs)-3)/grid);i<=Math.floor((Math.max(...xs)+3)/grid);i++)
    for(let j=Math.floor((Math.min(...zs)-3)/grid);j<=Math.floor((Math.max(...zs)+3)/grid);j++){
      const k=key(i,j)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(run)
    }
}
const corner=(a,b)=>(a.u*b.v-a.v*b.u)/(1+a.u*b.u+a.v*b.v)
for(const wall of outer){
  const {x,z,u,v,edge,len,portals}=wall
  const before=corner(outer[(edge+3)%4],wall),after=corner(wall,outer[(edge+1)%4])
  const nodes=[[0,40],...offsets[edge],[len,40]]
  const at=k=>{
    const i=nodes.findIndex(([end])=>end>k)
    if(i<=0)return 40
    const [a,b]=nodes[i-1],[c,d]=nodes[i]
    return b+(d-b)*(k-a)/(c-a)
  }
  const slope=edge%2?u/v:-v/u
  const gaps=[]
  for(const p of portals){
    let k=p.k
    for(let i=0;i<4;i++)k=p.k+at(k)*slope
    if(p.water){
      const r=p.w/2+7
      gaps.push([k-r,k+r])
      continue
    }
    const q=at(k),sx=[0,1,0,-1][edge],sz=[-1,0,1,0][edge]
    const cx=x+u*k+v*q,cz=z+v*k-u*q
    const w=edge%2?9.8:p.name==='南薰门'?13.6:11.8
    const point=(a,b)=>[cx+sz*a+sx*b,cz-sx*a+sz*b]
    gateBridges.push({id:'moat/'+p.name,name:p.name,edge,x:cx,z:cz,sx,sz,w,point,run:p.name==='南薰门'?7.43:8.6})
  }
  const cuts=[...nodes.map(([k])=>k),...gaps.flat()].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],b=cuts[i]
    const end=(k,s)=>{
      const q=at(k)+s*moatHalf
      const t=k+(k===0?-before*q:k===len?after*q:0)
      return [x+u*t+v*q,z+v*t-u*q]
    }
    // One common boundary for the terrain atlas and crop roots. Continue
    // across dry tips at the sluices. Water itself keeps its original gap.
    const foot=k=>[x+u*k,z+v*k]
    embankments.push([foot(a),foot(b),end(b,1+3.6/moatHalf),end(a,1+3.6/moatHalf)])
    if(gaps.some(([l,r])=>(a+b)/2>l&&(a+b)/2<r))continue
    const loop=[end(a,-1),end(b,-1),end(b,1),end(a,1)]
    const sides=loop.map(([px,pz],j)=>{
      const [qx,qz]=loop[(j+1)%4],l=Math.hypot(qx-px,qz-pz)
      return [px,pz,(qz-pz)/l,(px-qx)/l]
    })
    const [ax,az]=end(a,0),[bx,bz]=end(b,0)
    const length=Math.hypot(ax-bx,az-bz)
    const run={edge,a,b,length,loop,sides,start:gaps.some(g=>g[1]===a),stop:gaps.some(g=>g[0]===b)}
    moatRuns.push(run)
    index(run)
  }
}

export function moatCell(x,z){
  return cells.get(key(Math.floor(x/grid),Math.floor(z/grid)))
}
export function inMoat(x,z,pad=0){
  const runs=moatCell(x,z)
  if(!runs)return false
  for(const {sides} of runs){
    let inside=true
    for(const [a,b,u,v] of sides)if((x-a)*u+(z-b)*v < -pad){inside=false;break}
    if(inside)return true
  }
  return false
}
export function onGateBridge(x,z,pad=0){
  for(const b of gateBridges){
    const dx=x-b.x,dz=z-b.z
    if(Math.abs(dx*b.sx+dz*b.sz)<=b.run+pad&&Math.abs(dz*b.sx-dx*b.sz)<=b.w/2+pad)return true
  }
  return false
}

export function moatTour(name){
  const {point,w}=gateBridges.find(b=>b.name===name)
  return [[0,23,0,-39,.22],[0,9,1,-35,.25],[0,0,w,0,-.14],
    [w/2-1.23,0,25,3,-.19,0,.83],[0,0,0,-42,.24],[0,-14,0,-42,.27],
    [0,-31,0,-13,.13],[0,-48,0,-12,.19,0,.57],[0,-31,0,0,.06],
    [0,-9,0,5,.04],[0,0,-26,-1,.06,0,.89],[0,19,0,-33,.24,0,.64]
  ].map(([x,z,a,b,...view])=>[...point(x,z),...point(a,b),...view])
}
