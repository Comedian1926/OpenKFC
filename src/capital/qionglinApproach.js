import {BufferGeometry,Color,DoubleSide,Float32BufferAttribute,Mesh,MeshLambertMaterial,Vector3} from 'three'
import {place,rng} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {datum} from './relief.js'

const tau=2*Math.PI
const V=(x,y,z)=>new Vector3(x,y,z)
const radial=(p,a,r,h)=>V(p.x+r*Math.cos(a),p.y+h,p.z+r*Math.sin(a))

// 松针横展成层，柏叶沿枝梢上举。每簇从实际枝端生出，叶缘保留缺口。
function crownWriter(material,cypress,rand){
  const positions=[],normals=[],colors=[],uv=[],indices=[]
  const palette=(cypress ? [0x254638,0x365d49,0x4b755b,0x739270] :
    [0x294732,0x3e603b,0x567b47,0x819b56]).map(c=>new Color(c))
  const cuts=cypress ? 6 : 10
  function tuft(p,size){
    const phase=rand()*tau
    for(let i=0;i<26;i++){
      const t=(i+rand())/26,a=phase+i*2.39996,c=Math.cos(a),s=Math.sin(a)
      const length=size*(.87+.25*rand())
      const reach=length*(cypress ? .61 : 1.03)*Math.sqrt(1-t*t)
      const lift=length*(cypress ? .48+1.22*t : -.14+.99*t)
      const width=length*(cypress ? .22 : .265)*(1-.27*t)
      const roll=(rand()-.5)*.74,tint=palette[Math.floor(2.45*t+1.5*rand())]
      const base=positions.length/3
      function vertex(u,f){
        const w=u*width,d=f*reach
        positions.push(p.x+c*d-s*w,p.y+f*lift+w*(roll-.29*u),p.z+s*d+c*w)
        const n=V(c-.42*u*s,(cypress ? .36 : 1.1)+t,s+.42*u*c).normalize()
        normals.push(n.x,n.y,n.z)
        const light=.36+f*(.56+.25*t)
        colors.push(tint.r*light,tint.g*light,tint.b*light)
        uv.push(.5+.5*u,f)
      }
      vertex(0,0)
      for(let j=0;j<=cuts;j++){
        const u=2*j/cuts-1
        const tip=j%2 ? (cypress ? .74 : .54) : .88
        vertex(u,(1-.32*u*u)*(tip+.12*rand()))
        if(j){
          const k=base+j+1
          if(cypress)indices.push(base,k-1,k)
          else indices.push(base,k,k-1)
        }
      }
    }
  }
  function finish(){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(positions,3))
    g.setAttribute('normal',new Float32BufferAttribute(normals,3))
    g.setAttribute('color',new Float32BufferAttribute(colors,3))
    g.setAttribute('uv',new Float32BufferAttribute(uv,2))
    g.setIndex(indices)
    g.computeBoundingSphere()
    const mesh=new Mesh(g,material)
    mesh.name=cypress ? '柏叶' : '松针'
    mesh.castShadow=mesh.receiveShadow=true
    return mesh
  }
  return {tuft,finish}
}

function grow(root,art,solid,material,gate,side,cypress){
  // 以仙桥南门和彩楼间距校读现有门道。轴线约偏东四米。
  // 仅为游戏场地推演，保留街南路肩、苑门前坪和两侧田畦。
  const x=gate.x+4+side*(cypress ? 5.2 : 5.65)
  const z=gate.z+(cypress ? 33.5+side : 26-.3*side)
  const ground=datum(x,z),rand=rng((cypress ? 8591 : 5813)+side)
  const m=meshWriter(art),crown=crownWriter(material,cypress,rand)
  const bark=cypress ? [0x55483b,0x806b50,0x695a46,0x98816b] :
    [0x503a2d,0x77533b,0x67452f,0x89664a]
  const stretch=1+side*(cypress ? -.045 : .04),skew=side>0 ? .13 : -.11
  const P=(u,h,v)=>V(side*(u+skew*v),h*stretch,side*v)

  // 只沿主干分段占位。枝叶和裸根不扩大行走碰撞范围。
  function contact(a,b,r0,r1){
    const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.32))
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,u=x+a.x+dx*t,v=z+a.z+dz*t,r=r0+(r1-r0)*t
      solid.push({x:u,z:v,w:r+Math.abs(dx)/(2*count),d:r+Math.abs(dz)/(2*count),
        min:Math.max(0,a.y+dy*i/count),h:a.y+dy*(i+1)/count,shift:ground-datum(u,v)})
    }
  }

  // 用连续截面收细枝干，柏干的沟棱随高度旋转。
  function limb(path,radii,stem=false){
    const sides=stem ? 14 : 5
    let right=V(1,0,0),last,length=0
    for(let i=0;i<path.length;i++){
      const p=path[i],q=path[Math.max(0,i-1)]
      const axis=path[Math.min(i+1,path.length-1)].clone().sub(q).normalize()
      if(Math.abs(axis.dot(right))>.97)right=Math.abs(axis.y)<.85 ? V(0,1,0) : V(0,0,1)
      const back=axis.clone().cross(right).normalize()
      right=back.clone().cross(axis).normalize()
      const ring=[]
      for(let j=0;j<sides;j++){
        const angle=tau*j/sides+(stem ? i*(cypress ? .31 : .12) : 0)
        const flute=stem ? 1+.085*Math.cos(j*Math.PI)+.045*Math.cos(angle*3) : 1
        const r=radii[i]*flute
        ring.push(p.clone().addScaledVector(right,r*Math.cos(angle)).addScaledVector(back,r*Math.sin(angle)).toArray())
      }
      if(i){
        const end=length+p.distanceTo(q)
        for(let j=0;j<sides;j++){
          const k=(j+1)%sides,u=j/sides,v=(j+1)/sides
          m.quad('wood',bark[(j+Math.floor(j/5))%4],last[j],last[k],ring[k],ring[j],
            [u,length,v,length,v,end,u,end])
        }
        if(stem)contact(q,p,radii[i-1],radii[i])
        length=end
      }
      last=ring
    }
  }

  const trunk=cypress ? [P(0,-.2,0),P(0,.15,0),P(-.08,1.13,.06),P(.19,2.19,-.11),
    P(.36,3.08,.17),P(.14,4.23,.21),P(.39,5.45,-.17),P(.43,6.6,.12),P(.2,7.71,.1),P(.37,8.35,-.06)] :
    [P(0,-.2,0),P(0,.16,0),P(.09,1.31,-.08),P(.34,2.55,.08),P(.15,3.31,.12),
      P(.72,4.27,-.18),P(.61,5.12,.03),P(.95,5.92,.29),P(.7,6.59,.06)]
  limb(trunk,cypress ? [.51,.43,.36,.32,.27,.23,.17,.13,.078,.039] :
    [.55,.43,.35,.31,.26,.21,.17,.11,.041],true)
  for(let i=0;i<6;i++){
    const a=tau*(i+.24*rand())/6,origin=V(0,0,0)
    const foot=radial(origin,a,.67+.13*rand(),0)
    foot.y=datum(x+foot.x,z+foot.z)-ground-.1
    limb([P(0,.55,0),radial(origin,a+.13,.41,.13),foot],[.16,.12,.035])
  }

  if(cypress){
    const fork=[trunk[3],P(.94,3.41,-.33),P(1.12,4.25,-.36),P(.95,5.31,-.11),P(1.34,6.18+.35*side,.08)]
    limb(fork,[.19,.15,.11,.071,.028],true)
    function sprays(path,count,width){
      for(let i=0;i<count;i++){
        const t=(i+.35)/count,u=t*(path.length-1),k=Math.floor(u)
        const base=path[k].clone().lerp(path[k+1],u-k)
        const a=i*2.39996+side+.4*rand(),r=width*(1-.74*t)*(.8+.31*rand())
        const knee=radial(base,a+.22,r*.78,.22)
        const tip=radial(base,a,r,.62+.39*rand())
        limb([base,knee,tip],[.073-.033*t,.036,.011])
        crown.tuft(tip,(.85+.2*rand())*(1-.27*t))
      }
      crown.tuft(path.at(-1),.87)
    }
    sprays(trunk.slice(3),22,.91)
    sprays(fork,9,.51)
  }else{
    // 朝田侧舒展长枝，门道一侧短枝抬高，留出双向视线。
    const arms=[[3,2.53,3.88,-.37,.98],[4,-.56,4.38,.64,.86],
      [4,1.19,4.78,1.71,1.01],[5,.34,5.21,-1.67,.91],
      [5,2.28,5.39,.32,1.04],[6,-.28,5.96,-.52,.9],[7,1.63,6.38,.66,.94]]
    for(const [k,u,h,v,size] of arms){
      const base=trunk[k],tip=P(u,h+.26*(rand()-.5),v)
      const bend=base.clone().lerp(tip,.48)
      bend.y-=.26+.21*rand()
      bend.z+=.44*(rand()-.5)
      const wrist=bend.clone().lerp(tip,.66)
      wrist.y-=.17
      const r=.15-.017*(k-3)
      limb([base,bend,wrist,tip],[r,r*.69,r*.39,.018])
      crown.tuft(tip,size)
      for(const s of [-1,1]){
        const twig=P(.77*u+.12+(rand()-.5)*.36,h-.21+rand()*.37,.78*v+s*(.52+.27*rand()))
        const start=s<0 ? bend : wrist,joint=start.clone().lerp(twig,.65)
        joint.y-=.16
        limb([start,joint,twig],[.054,.032,.009])
        crown.tuft(twig,size*(.74+.19*rand()))
      }
    }
    crown.tuft(trunk.at(-1),1.15)
  }
  const group=m.finish('jinming/琼林苑北门'+(side<0 ? '西' : '东')+(cypress ? '柏' : '松'))
  group.add(crown.finish())
  place(root,group,x,ground,z)
}

export function plantQionglinApproach(root,art,solid,gate){
  // 四株使用独立种子和常绿叶材，沿用原地形，不改田块、道路或全城植树规则。
  const material=new MeshLambertMaterial({name:'琼林苑·松柏常青',vertexColors:true,side:DoubleSide})
  for(const side of [-1,1]){
    grow(root,art,solid,material,gate,side,false)
    grow(root,art,solid,material,gate,side,true)
  }
}
