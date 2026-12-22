import {BufferGeometry,Color,Float32BufferAttribute,Vector3} from 'three'
import {rng} from '../craft.js'
import {eastSpecies} from './eastOrchardPlan.js'
import {mulberryForms} from './mulberryPlan.js'

const radial=(a,r,y)=>new Vector3(r*Math.cos(a),y,r*Math.sin(a))
const up=new Vector3(0,1,0)
function surface(){
  const position=[],normal=[],color=[],uv=[],index=[]
  function add(p,n,c,light,u,v){
    position.push(p.x,p.y,p.z)
    normal.push(n.x,n.y,n.z)
    color.push(c.r*light,c.g*light,c.b*light)
    uv.push(u,v)
    return position.length/3-1
  }
  function finish(){
    const g=new BufferGeometry()
    for(const [name,data] of Object.entries({position,normal,color,uv}))
      g.setAttribute(name,new Float32BufferAttribute(data,name==='uv'?2:3))
    g.setIndex(index)
    return g
  }
  return {add,index,finish}
}

// Only build the skyline tier, using the same trunk, reach and autumn
// pigments as the orchards. Each tapered fork carries its own sprays;
// in winter the branch silhouettes remain after the canopy has fallen.
export function horizonTree(kind){
  const column=kind==='poplar',stool=kind==='row'
  const spec=stool?mulberryForms.row:eastSpecies[kind]
  const {stem,radius,reach,rise}=spec,count=spec.limbs??spec.arms
  const bark=new Color(spec.bark??0xb8a193)
  const shades=(spec.autumn??[0xbca440,0x909544,0x8b943c]).map(c=>new Color(c))
  const wood=surface(),leaves=surface(),r=rng(1841*count)
  const root=new Vector3(0,-.34,0),top=radial(1.3,.19,stem)
  for(let i=0;i<=4;i++){
    const normal=radial(i*Math.PI/2,1,0)
    const k=wood.add(root.clone().addScaledVector(normal,radius*1.2),normal,bark,.55,i/4,0)
    wood.add(top.clone().addScaledVector(normal,radius*(stool?.85:.26)),normal,bark,1,i/4,stem/1.24)
    if(i)wood.index.push(k-2,k-1,k,k,k-1,k+1)
  }
  for(let i=0;i<count;i++){
    const t=i/(count-1),a=i*2.4+.46*r()
    const base=root.clone().lerp(top,stool?.85+.15*t:column?.28+.72*t:.49+.51*t)
    const run=reach*(.83+.36*r())*(1-(column?.71:.23)*t*t)
    const tip=base.clone().add(radial(a,run,rise*(.71+.44*r())*(column?1-.4*t:1)))
    const axis=tip.clone().sub(base).normalize()
    const side=axis.clone().cross(up).normalize(),back=side.clone().cross(axis)
    const end=wood.add(tip,axis,bark,1,.5,1)
    for(let j=0;j<3;j++){
      const f=j*Math.PI*2/3,n=side.clone().multiplyScalar(Math.cos(f)).addScaledVector(back,Math.sin(f))
      wood.add(base.clone().addScaledVector(n,radius*(stool?.52:.39)),n,bark,.86,j/3,0)
      wood.index.push(end+1+(j+1)%3,end+1+j,end)
    }
    for(let j=0;j<3;j++){
      const start=base.clone().lerp(tip,[.45,.78,1][j])
      const angle=a+(j-1)*1.42+r()*.52
      const dir=radial(angle,1,(column?.92:stool?.25:-.2)+r()).normalize()
      const across=dir.clone().cross(up).normalize().applyAxisAngle(dir,1.75*r()-.875)
      const len=(column?2.32:stool?1.55:1.89)*(.8+.32*r())
      const shade=shades[(i+j)%3],tile=+(r()>.5)
      for(const h of [0,1])for(const s of [-.5,.5]){
        const p=start.clone().addScaledVector(dir,len*h).addScaledVector(across,s*len*(column?.66:.91))
        const n=radial(a,.56,1).addScaledVector(across,s*.73).normalize()
        const k=leaves.add(p,n,shade,.57+.52*h,(tile+.5+.988*s)*.25,(.006+.988*h)*.5)
        if(h&&s>0)leaves.index.push(k-3,k-2,k-1,k-2,k,k-1)
      }
    }
  }
  return {wood:wood.finish(),leaves:leaves.finish()}
}

// Broken banks of seed heads and bent leaves along four metres of berm.
// The instance's first column carries both the local tangent and grade.
export function vergeKit(){
  const mesh=surface(),r=rng(4727)
  const leaf=new Color(0x778844),ear=new Color(0xc6ad67)
  for(let j=0;j<5;j++){
    const x=(j-2)*.79+.22*r(),z=.39*(r()-.5),h=.43+.38*r()
    for(let i=0;i<2;i++){
      const a=2.1*i+2.4*j+1.56*r(),n=radial(a,.63,1).normalize()
      const foot=new Vector3(x,-.12,z),head=i===0
      const mid=foot.clone().add(radial(a,head?.06:.16,h*.61))
      const tip=foot.clone().add(radial(a,head?.14:.42,h*(head?1.29:.87)))
      const side=radial(a+Math.PI/2,head?.088:.17,0)
      const k=mesh.add(foot.clone().sub(side),n,leaf,.39,0,0)
      mesh.add(foot.clone().add(side),n,leaf,.39,1,0)
      mesh.add(mid.clone().sub(side),n,leaf,.88,0,.6)
      mesh.add(mid.clone().add(side),n,leaf,.88,1,.6)
      mesh.add(tip,n,head?ear:leaf,1.07,.5,1)
      mesh.index.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)
    }
  }
  return mesh.finish()
}
