import {facing,yawOf} from '../capital/bearing.js'
import {distance} from '../capital/survey.js'
import {addressKey,trades} from '../capital/trades.js'
import {loomWards} from '../capital/loomWardPlan.js'
import {plumFarmLots} from '../capital/plumFarmPlan.js'
import {onDuty} from './housework.js'
import {opensLate} from './population.js'

// The four lower address ranges belong to streamed, district, grain and
// festival jobs. Hash the fixture, not the feet (registry XORs in the latter).
const address=(x,z)=>4*2**32+addressKey(x,z)
const cells=new Map()
const key=(i,j)=>i*1024+j
function post(row,homes){
  const {x,z}=row.point??row
  let house,best=Infinity
  for(const lot of homes){
    const d=(lot.x-x)**2+(lot.z-z)**2
    if(d<best){best=d;house=lot}
  }
  const k=key(Math.floor(x/48),Math.floor(z/48))
  if(!cells.has(k))cells.set(k,[])
  cells.get(k).push({...row,x,z,house})
}
function at(site,u,v,turn=1){
  const [c,s]=facing(site)
  return {x:site.x+c*u+s*v,z:site.z-s*u+c*v,yaw:yawOf(site,turn)}
}
function tend(homes,site,point,occupation,id,h,dryOnly=false){
  const job=address(site.x,site.z)
  post({id:job,point,occupation,dryOnly,work:{id,h,seed:job*10+job%9,sign:1}},homes)
}
function sale(homes,lot,u,trade){
  const v=lot.d/2+.76
  const point=at(lot,u-.65,v,0),guest=at(lot,u+.65,v,2)
  post({id:address(lot.x,lot.z),point,guest,trade},homes)
}
function walk(homes,occupation,x,z,a,b,r,pitches){
  const cx=(x+a)/2,cz=(z+b)/2,id=address(cx,cz)
  const route=x===a?['z',Math.min(z,b),Math.max(z,b),x]:['x',Math.min(x,a),Math.max(x,a),z]
  route.push(r,1,.86+.017*(id%13))
  if(x!==a&&z!==b){
    const length=Math.hypot(a-x,b-z)
    route[1]=cx-length/2
    route[2]=cx+length/2
    route[3]=cz
    route.push({x:cx,z:cz,axis:[(a-x)/length,(b-z)/length],bearing:Math.atan2(b-z,a-x)})
  }
  post({x:cx,z:cz,id,route,occupation,pitches},homes)
}

for(const ward of loomWards){
  const {lots,width}=ward
  const rooms=lots.filter(l=>['cot','pair','chamber'].includes(l.use))
  const homes=rooms.length?rooms:lots.filter(l=>l.use==='range')
  for(const o of ward.props){
    // Work the +X windlass handle from the flank, never from the spine.
    // Reach the cloth from the wall side of the freestanding rack.
    if(o.use==='well')tend(homes,o,at(o,2.06,.23,2),'汲水人',0,1.35)
    else tend(homes,o,at(o,0,-.98,-1),'晾绢工',0,1.54,true)
  }
  for(const l of lots){
    const v=l.d/2+.76
    if(l.use==='receiving')sale(homes,l,3.1,'綾羅')
    if(l.use==='loft')sale(homes,l,-3.2,'花絹')
    if(l.use==='warp')tend(homes,l,at(l,-2.81,v),'整经工',3,1.1)
    if(l.use==='loom'&&(width>=19||width===18&&l.side===ward.side))tend(homes,l,at(l,-2.18,v),'织工',3,1.04)
    if(l.use==='shed'){
      // One side can be the elbow linking two offset courts.
      const q=at(l,-2.6,v)
      const point=ward.paths.some(line=>distance(q.x,q.z,line)<1.18)?at(l,2.6,v):q
      tend(homes,l,point,'晾帛工',0,1.47,true)
    }
  }
  for(const [x,z,a,b,w] of ward.paths){
    const length=Math.hypot(a-x,b-z)
    if(w!==1.5||length<8)continue
    // Narrow kitchen steps project onto the paving. Offset towards the
    // blank bank. Turn before the elbows and never walk on raised slabs.
    const shift=width<=12?.32:width<=14?.26:0
    const dx=x===a?Math.sign(x-ward.x)*shift:0,dz=z===b?Math.sign(z-ward.z)*shift:0
    const n=Math.ceil(length/24),u=(a-x)/length,v=(b-z)/length
    for(let i=0;i<n;i++){
      const lo=length*i/n+1.56,hi=length*(i+1)/n-1.56
      walk(homes,i?'送布伙计':'织户',x+dx+u*lo,z+dz+v*lo,x+dx+u*hi,z+dz+v*hi,width<=14?.2:.28)
    }
  }
}

const farms=plumFarmLots.filter(l=>!l.through)
for(const l of plumFarmLots){
  const homes=farms.filter(h=>h.site===l.site),v=l.d/2+.76
  if(l.use==='sort'){
    sale(homes,l,-3.6,'果子行')
    // Separate the incoming deep baskets from the buyer at the graded
    // trays. The middle bay remains open to through traffic.
    const point=at(l,3.6,v)
    tend(homes,at(l,3.6,l.d/2),point,'分果装箩人',3,1.23)
  }
  if(l.use==='dry')tend(homes,l,at(l,4.14,v),'翻晒人',3,1.36,true)
  if(l.use==='range')tend(homes,l,at(l,-2.2,v),'灶户',1,.95)
}

// End each reach before the raised, through-running sheds. The buyer on
// the east apron can stop at the baskets and resume after yielding.
walk(farms,'收李客',-1589.8,3728,-1589.8,3739,.4,[[-1592.44,3736.6,0,trades.indexOf('果子行')]])
for(const [x,z,a,b] of [
  [-1587,3733,-1566,3733],[-1615,3733,-1604,3733],[-1680,3731,-1654,3731],
  [-1679,3755,-1655,3755],[-1748,3693.294,-1736,3702.471],[-1836,3665,-1811,3665],
  [-1906,3649,-1920,3649],[-1939,3642,-1961,3642],[-2020,3617,-2045,3617],
  [-2086,3585,-2111,3585],[-2146,3579,-2170,3579],[-2194,3573,-2206,3573]
])walk(farms,'果农',x,z,a,b,.41)

// Surveyed low fruit on the summer meshes, in world metres and +X yaw.
// Do not regenerate the whole planting or build tree meshes at startup.
// The stock bed has only juvenile whips. It needs pruning, never picking.
const branches=[
  ['foot',-1531.06,3754.198,-3.135,1.36],['stock',-1596.36,3721.406,0,1.37],
  ['back',-1619.597,3741.011,-2.742,1.62],['elbow',-1694.424,3746.591,3.031,1.37],
  ['lower',-1701.965,3715.984,2.244,1.34],['rise',-1782.041,3690.61,1.627,1.36],
  ['crown',-1846.884,3670.258,-2.574,1.5],['fork',-1925.434,3656.664,-3.138,1.36],
  ['old',-1912.944,3602.707,-2.03,1.36],['hollow',-1991.232,3640.661,-2.451,1.38],
  ['yard',-2058.59,3626.056,2.803,1.37],['rise-west',-2065.995,3607.552,2.257,1.39],
  ['bench',-2140.742,3589.933,-.298,1.37],['head',-2181.34,3570.121,1.706,1.31]
]
for(const [patch,x,z,yaw,h] of branches){
  const id=address(x+.68*Math.cos(yaw),z-.68*Math.sin(yaw))
  const picking=patch!=='stock'
  post({id,point:{x,z,yaw},patch,picking,occupation:picking?'采李人':'修枝人',
    work:{id:2,h,seed:id*10+id%6,sign:1}},farms)
}

// Append to districtLife before its distance sort. Pass the displayed
// season key through the ward refresh key as well as the candidate query.
export function weaveLife(p,low,time,wet,season='autumn'){
  const rows=[]
  if(time===3||wet>=.7||p.x> -1480||p.x< -3250||p.z<530||p.z>3820)return rows
  const r=low?24:39
  for(let i=Math.floor((p.x-r)/48);i<=Math.floor((p.x+r)/48);i++)
    for(let j=Math.floor((p.z-r)/48);j<=Math.floor((p.z+r)/48);j++){
      const nearby=cells.get(key(i,j))
      if(!nearby)continue
      for(const row of nearby){
        const d=(row.x-p.x)**2+(row.z-p.z)**2
        if(d>r*r||row.work&&!onDuty(row.work,time,wet))continue
        if(row.trade&&time===0&&opensLate(row.trade))continue
        if(row.picking&&(season!=='summer'||wet>.2||time===2))continue
        if(wet>.2&&row.dryOnly)continue
        rows.push({...row,r:Math.sqrt(d)})
      }
    }
  return rows
}
