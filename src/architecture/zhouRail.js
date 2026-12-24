import {meshWriter} from './mesh.js'

// The section is a game reconstruction. Keep the old post rhythm and
// the inner limit of the original caps, including at the lamp stations.
const plinth=0x88887e,ash=0xa6a69b,pale=0xbdb9ac
const depth=.135
const courses=[
  [.16,.109,depth,plinth],
  [.218,.1,.111,ash],
  [1.045,.1,.111,ash],
  [1.079,.12,depth,plinth],
  [1.134,.12,depth,pale],
  [1.2,.084,.098,pale]
]
const rails=[[-.03,.115,.07,plinth],[.304,.45,.054,ash],[.852,1.013,.061,pale]]
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])

export function zhouRail(root,stone,u,side,run,height){
  const m=meshWriter({stone})
  const end=run-depth,axis=u-side*.048
  const station=i=>Math.max(-end,Math.min(end,run*i/12))

  // Orient the unjointed strip of the canal stone atlas along each cut.
  function join(a,b,color){
    const seed=Math.sin(31*a[0][2]+17*side+7*a[0][1])
    const center=.5+.14*seed
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length
      const du=Math.min(.32,.13*distance(a[k],b[k]))
      const dv=Math.min(.044,.09*distance(a[k],a[j]))
      m.quad('stone',color,a[k],b[k],b[j],a[j],
        [center-du,.9375-dv,center+du,.9375+dv],.99+.054*seed)
    }
  }

  for(let i=-12;i<=12;i++){
    const z=station(i),y=height(z)
    // Cut back only the river face beside each existing lamp mast.
    const trim=i%6===0 ? .033 : 0
    const x=u-side*(.015+trim)
    function ring(lift,half,d){
      const l=x-half+trim,r=x+half-trim,f=z+d,b=z-d
      const level=t=>(lift<0?height(t):y)+lift
      return [[l,level(f),f],[r,level(f),f],[r,level(b),b],[l,level(b),b]]
    }
    // The foot enters the sloping paving. All higher cuts stay level.
    let a=ring(-.04,.109,depth)
    m.quad('stone',plinth,a[3],a[2],a[1],a[0],[.45,.913,.51,.962])
    for(const [lift,half,d,color] of courses){
      const b=ring(lift,half,d)
      join(a,b,color)
      a=b
    }
    m.quad('stone',pale,...a,[.37,.917,.415,.956])
    if(i===12)continue

    // Plumb end cuts meet inside the shafts at every change of pitch.
    const next=station(i+1)
    for(const [low,high,half,color] of rails){
      const l=axis-half,r=axis+half,e=.016
      function section(t){
        const base=height(t),bottom=base+low,top=base+high
        return [[l,bottom,t],[r,bottom,t],[r,top-e,t],
          [r-e,top,t],[l+e,top,t],[l,top-e,t]]
      }
      join(section(z),section(next),color)
    }
  }
  root.add(m.finish('州桥石栏'))
}
