import {BufferGeometry,Float32BufferAttribute,Vector3,Color} from 'three'
import {rng} from '../craft.js'

const up=new Vector3(0,1,0),tau=Math.PI*2
const step=(p,a,r,h)=>p.clone().add(new Vector3(r*Math.cos(a),h,r*Math.sin(a)))
const bark=new Color(0xbca199),gold=new Color(0xbb8532),rust=new Color(0xa55125)
const ivory=new Color(0xfff9dc),heart=new Color(0xeac163),red=new Color(0x983754),bloom=new Color(0x76496d)

function surface(){
  const position=[],normal=[],uv=[],color=[],index=[]
  function vertex(p,n,c,light=1,u=0,v=0){
    position.push(p.x,p.y,p.z)
    normal.push(n.x,n.y,n.z)
    color.push(c.r*light,c.g*light,c.b*light)
    uv.push(u,v)
    return position.length/3-1
  }
  function geometry(){
    const g=new BufferGeometry()
    for(const [key,values] of Object.entries({position,normal,color,uv}))
      g.setAttribute(key,new Float32BufferAttribute(values,key==='uv'?2:3))
    g.setIndex(index)
    return g
  }
  return {vertex,index,geometry}
}

// Transport the cross-section along each bent leader. The longitudinal
// bark coordinate follows actual arc length, including the buttress.
function wood(out,path,base,tip,n){
  let right=new Vector3(1,0,0),v=0
  for(const [i,p] of path.entries()){
    const axis=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize()
    if(Math.abs(axis.dot(right))>.98)right.set(0,0,1)
    const back=axis.clone().cross(right).normalize()
    right=back.clone().cross(axis)
    if(i)v+=p.distanceTo(path[i-1])
    const t=i/(path.length-1),r=(base*(1-t)+tip*t)*(p.y<.1?1.38:1)
    for(let j=0;j<=n;j++){
      const a=tau*j/n,normal=right.clone().multiplyScalar(Math.cos(a)).addScaledVector(back,Math.sin(a))
      const k=out.vertex(p.clone().addScaledVector(normal,r),normal,bark,.68+.33*t,j/n,v)
      if(i&&j)out.index.push(k-n-2,k-n-1,k-1,k-n-1,k,k-1)
    }
  }
}

// A trained whip, a bearing tree with arched laterals, and a low,
// storm-cut stool with replacement shoots. All tiers share the same buds.
function frame(age){
  const [h,r,count,span,rise,buds]=[
    [1.83,.082,4,.69,1.01,3],[2.24,.158,5,1.43,1.14,4],[2.07,.238,6,1.84,.83,4]
  ][age]
  const random=rng(23871+age*122),base=new Vector3(0,-.19,0)
  const fork=step(base,1,.07*age,.92+.22*(2-age)),knee=step(fork,3,.15*age,.44)
  const top=step(knee,2,.13,h-knee.y),trunk=[base,fork,knee,top],arms=[]
  for(let i=0;i<count;i++){
    const node=trunk[1+Math.floor(i*3/count)],a=i*2.4+.5*random()
    const reach=span*(.78+.33*random()),lift=rise*(.7+.59*random())
    const elbow=step(node,a-.34,reach*.46,lift*.73)
    const tip=step(elbow,a+.2,reach*.59,lift*.27+(age===2?-.28:0))
    const shoots=[]
    for(let j=0;j<buds;j++){
      const foot=elbow.clone().lerp(tip,j/(buds-1))
      const angle=a+(j%2?1:-1)*(.49+random()),length=.32+.34*random()
      const end=step(foot,angle,length,.25+.55*random()+(age===2&&j===0?.73:0))
      shoots.push({foot,end,angle,seed:Math.floor(random()*65536)})
    }
    arms.push({node,elbow,tip,shoots})
  }
  return {trunk,arms,r,age}
}

function spray(out,p,a,incline,length,tint,fold){
  const dir=new Vector3(Math.cos(a),incline,Math.sin(a)).normalize()
  const side=dir.clone().cross(up).normalize().applyAxisAngle(dir,.68*Math.sin(4*a))
  const rows=fold?2:1
  for(let i=0;i<=rows;i++)for(const s of [-.5,.5]){
    const t=i/rows,point=p.clone().addScaledVector(dir,length*t).addScaledVector(side,s*length*.83)
    if(fold&&i===1)point.y+=length*.14
    const normal=up.clone().addScaledVector(dir,.46).addScaledVector(side,s*.83).normalize()
    const k=out.vertex(point,normal,tint,.53+.59*t,((a>4?1:0)+.5+s*.988)/4,.003+.494*t)
    if(i&&s>0)out.index.push(k-3,k-2,k-1,k-2,k,k-1)
  }
}
function flower(out,p,a,r,close){
  const normal=new Vector3(Math.cos(a),.47+.72*Math.sin(3*a),Math.sin(a)).normalize()
  const u=normal.clone().cross(up).normalize(),v=normal.clone().cross(u)
  const centre=out.vertex(p,normal,heart)
  function petal(angle,length,height){
    const point=p.clone().addScaledVector(u,r*length*Math.cos(angle)).addScaledVector(v,r*length*Math.sin(angle))
    return out.vertex(point.addScaledVector(normal,r*height),normal,ivory,.88+height*.49)
  }
  for(let i=0;i<5;i++){
    const t=a+tau*i/5,l=petal(t-.57,.84,.21),b=petal(t+.57,.84,.21)
    if(close){
      const tip=petal(t,1.08,.45)
      out.index.push(centre,l,tip,centre,tip,b)
    }else out.index.push(centre,l,b)
  }
}
function plum(out,p,a,r,close){
  const n=close?6:4
  const rings=close?[[0,0],[.94,.58],[1,1.36],[.71,1.9],[0,2.16]]:[[0,0],[1,1],[0,2.16]]
  for(const [i,[width,h]] of rings.entries())for(let j=0;j<n;j++){
    const angle=a+j*tau/n,point=step(p,angle,width*r*(j===0?.9:1),-h*r)
    const normal=step(new Vector3(),angle,width,1-h).normalize()
    const k=out.vertex(point,normal,j<n/2?red:bloom,1.38-.29*h),b=j===n-1?k-n+1:k+1
    if(i>1)out.index.push(k-n,b-n,k)
    if(i&&i<rings.length-1)out.index.push(k,b-n,b)
  }
}

// The old, spreading stools shelter small patches of broad-leaved herbs.
// Blades emerge from below the root flare and broaden after flowering.
// Keep them in the seasonal mesh, without a separate ground-cover batch.
function undergrowth(out,summer){
  const green=new Color(summer?0x637f32:0x92a348)
  for(let j=0;j<3;j++){
    const root=step(new Vector3(),j*1.9,.68+.13*j,-.041)
    for(let k=0;k<8;k++){
      const a=k*2.4+j,r=(summer?.37:.24)*(.83+.24*Math.sin(k+j))
      const middle=step(root,a,r*.44,r*.8)
      const start=out.vertex(root,up,green,.39)
      for(const s of [-1,1])out.vertex(step(middle,a+s*Math.PI/2,r*.16,0),up,green,.85)
      out.vertex(step(root,a,r,r*(.59+.26*Math.sin(k))),up,green,1.17)
      out.index.push(start,start+2,start+1,start+1,start+2,start+3)
    }
  }
}

function level(tree,tier){
  const {trunk,arms,r,age}=tree
  const parts={wood:surface(),leaves:surface(),spring:surface(),summer:surface(),autumn:surface()}
  const close=tier===0,far=tier===3
  wood(parts.wood,trunk,r,.034,[9,6,4,3][tier])
  if(close&&age===2){
    undergrowth(parts.spring,false)
    undergrowth(parts.summer,true)
  }
  if(close)for(let j=0;j<5;j++){
    const a=j*tau/5,p=trunk[0].clone().lerp(trunk[1],.38)
    wood(parts.wood,[p,step(trunk[0],a,r*1.46,.23),step(trunk[0],a+.31,r*3.2,.12)],r*.52,.009,4)
  }
  for(const [i,{node,elbow,tip,shoots}] of arms.entries()){
    wood(parts.wood,far?[node,tip]:[node,elbow,tip],r*.52,.019,[5,4,3,3][tier])
    for(const [j,{foot,end,angle,seed}] of shoots.entries()){
      if(far&&j!==shoots.length-1)continue
      const random=rng(seed),base=tier<2?end:foot
      if(tier<2)wood(parts.wood,[foot,end],r*.23,.006,close?4:3)
      const count=[7,4,2,2][tier],size=[.52,.67,.85,1.43][tier]
      for(let k=0;k<count;k++){
        const root=tier<2?foot.clone().lerp(end,(k+1)/count):base
        spray(parts.leaves,root,angle+k*2.4,random()-.19,size*(.86+.3*random()),k%3?gold:rust,close)
      }
      for(let k=0;k<[5,3,1,1][tier];k++){
        const p=tier<2?foot.clone().lerp(end,1-k*.19):base
        flower(parts.spring,p,angle+k*2.21,[.091,.122,.192,.35][tier],close)
      }
      if(age&&tier<2){
        plum(parts.summer,end,angle,tier?.116:.083,close)
        if(close&&j%2===0)plum(parts.summer,foot.clone().lerp(end,.57),angle+2,.079,true)
      }
      // Leaf fall is confined to a small skirt at the root so even on
      // the slope the fallen leaves rest on the ground, clear of the path.
      if(close&&age&&j===0)for(let k=0;k<3;k++){
        const a=i*2.4+k*.36,p=step(new Vector3(),a,.4+.41*random(),.024)
        const b=parts.autumn.vertex(p,up,rust)
        parts.autumn.vertex(step(p,a-.4,.14,.006),up,gold)
        parts.autumn.vertex(step(p,a+.4,.14,.006),up,rust)
        parts.autumn.index.push(b,b+2,b+1)
      }
    }
  }
  return Object.fromEntries(Object.entries(parts).filter(([,p])=>p.index.length).map(([k,p])=>[k,p.geometry()]))
}
export function plumTreeKits(age){
  const tree=frame(age)
  return [0,1,2,3].map(tier=>level(tree,tier))
}
