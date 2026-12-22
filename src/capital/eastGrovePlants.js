import {BufferGeometry,Float32BufferAttribute,Vector3,Color,Group,Mesh} from 'three'
import {rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'

const tau=Math.PI*2
const radial=(a,r,h)=>new Vector3(r*Math.cos(a),h,r*Math.sin(a))
const needles=[0x314e3e,0x4e694c,0x536f50,0x60794f,0x758651]

// Carry a radial frame around each crook. The duplicate last vertex closes
// the bark UV seam while retaining a smooth normal across it.
function bark(){
  const position=[],normal=[],color=[],uv=[],index=[]
  function limb(points,radii,n){
    let u=new Vector3(1,0,0),length=0
    for(const [i,p] of points.entries()){
      const tangent=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize()
      const v=tangent.clone().cross(u).normalize()
      u=v.clone().cross(tangent)
      if(i)length+=p.distanceTo(points[i-1])
      const tint=new Color(p.y>4.6?0x956342:0x654536)
      for(let j=0;j<=n;j++){
        const a=tau*j/n,k=position.length/3
        const dir=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
        const flute=1+.07*Math.sin(3*a+length*2)
        position.push(...p.clone().addScaledVector(dir,radii[i]*flute).toArray())
        normal.push(...dir.toArray())
        color.push(tint.r*flute,tint.g*flute,tint.b*flute)
        uv.push(j/n*Math.max(1,Math.round(tau*radii[0])),length*.72)
        if(i&&j)index.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k)
      }
    }
  }
  function finish(){
    const geo=new BufferGeometry()
    for(const [key,values] of Object.entries({position,normal,color,uv}))
      geo.setAttribute(key,new Float32BufferAttribute(values,key==='uv'?2:3))
    geo.setIndex(index)
    return geo
  }
  return {limb,finish}
}

// Fans on upturned twig ends. Flex is zero at attachment and short at
// the tips, using the same wind field as the street garden material.
function fan(m,p,a,len,width,h,tint){
  const end=p.clone().add(radial(a,len,h)),mid=p.clone().lerp(end,.59)
  const side=radial(a+Math.PI/2,width,.06*Math.sin(a*5))
  mid.y+=.12
  m.quad('vine',tint,p.toArray(),mid.clone().add(side).toArray(),end.toArray(),
    mid.sub(side).toArray(),[.5,0,1,.24,.5,.58,0,.27])
}

export function grovePine(art,variant,low){
  const {limb,finish}=bark(),m=meshWriter(art),r=rng(9187+variant*613)
  const bend=[-.57,.38,.18][variant]
  const spine=[[0,-.12,0],[0,.38,0],[.08,1.95,.05],[bend,3.12,.14],
    [bend*.81,3.9,.38],[bend-.22,4.68,.1],[bend+.21,5.27,-.12],[bend+.1,5.96,.07],
    [bend-.26,6.53,.25]].map(v=>new Vector3(...v))
  limb(spine,[.57,.35,.27,.238,.21,.183,.14,.096,.043],low?6:10)
  for(let i=0;i<6;i++){
    const a=2.4*i+variant
    limb([spine[1],radial(a,.42,.19),radial(a+.19,.77,0)],[.15,.106,.03],low?3:5)
  }
  // Centre-leading split and two unequal scaffolds at each lower level.
  // Draw topology from a separate seed so changing detail cannot move a fork.
  const spray=rng(319+variant)
  for(let i=0;i<11;i++){
    const start=spine[3+Math.floor(i/2)],a=i*2.4+variant*1.13+r()*.61
    const reach=(1.66+.43*r())*(1-i*.055)
    const elbow=start.clone().add(radial(a-.25,reach*.49,.35+r()*.48))
    const end=start.clone().add(radial(a,reach,.23+r()*.71))
    limb([start,elbow,end],[.14-.007*i,.083-.004*i,.03],low?4:6)
    for(let j=0;j<5;j++){
      const base=j===0?elbow:end,b=a+(j-2)*.91+r()*.44
      const tip=base.clone().add(radial(b,.24+r()*.48,.21+r()*.38))
      limb([base,tip],[.046,.012],low?3:4)
      const count=low?8:17
      for(let k=0;k<count;k++){
        const f=k/count,t=b+2.4*k+spray()*.53
        fan(m,tip,t,(.52+.39*spray())*(1-.47*f),low?.313:.19,
          .03+.64*f,needles[Math.min(4,Math.floor(f*3+spray()*2))])
      }
    }
  }
  const group=new Group()
  group.add(new Mesh(finish(),art.wood),...m.finish('松针').children)
  return group
}

export function iris(art,low){
  const m=meshWriter(art),r=rng(254)
  const greens=[0x466039,0x879349,0x687e43,0x708445]
  for(let i=0;i<(low?10:21);i++){
    const a=2.4*i,f=r(),h=.29+.36*f,l=.56-.39*f,width=low?.119:.071
    const root=radial(a,.058,0),side=radial(a+Math.PI/2,width,0)
    const mid=radial(a,l*.55,h*.84),tip=radial(a,l,h)
    m.quad('vine',greens[i%4],root.toArray(),mid.clone().add(side).toArray(),
      tip.toArray(),mid.sub(side).toArray(),[.5,0,1,.45,.5,1,0,.45])
  }
  return m.finish('石菖蒲')
}
