import * as T from 'three'
import {crewStation} from './boatCrew.js'
import {meshWriter} from '../architecture/mesh.js'

const tau=2*Math.PI,sides=[-1,1],gold=0xc69b54,elm=0x92603e,ink=0x462820
const water=-1.09
// Measure distance on two straights and two semicircles. The tangent
// stays continuous at all four joins, including when time wraps to zero.
export function raceCourse(t,i){
  const radius=i?12.86:7.16,x=-4170,end=-4108,len=end-x
  const arc=Math.PI*radius,loop=2*(len+arc),speed=loop/59
  const a=((t*speed+24+i*4.4)%loop+loop)%loop
  let q,z,u,v
  if(a<len){q=x+a;z=-radius;u=1;v=0}
  else if(a<len+arc){
    const f=(a-len)/radius
    u=Math.cos(f);v=Math.sin(f);q=end+radius*v;z=-radius*u
  }else if(a<2*len+arc){q=end-(a-len-arc);z=radius;u=-1;v=0}
  else{
    const f=(a-2*len-arc)/radius
    u=-Math.cos(f);v=-Math.sin(f);q=x+radius*v;z=-radius*u
  }
  return {x:q,z:z-31,u,v,speed,loop}
}

// Elliptical sections sweep from the stem into the cheek, upper lip
// and lower jaw. Split horn tines and the two whiskers break the outline.
function dragon(m,tint){
  function carve(rows,tone){
    const ring=([x,y,z,ry,rz],i)=>[x,y+ry*Math.cos(i*tau/14),z+rz*Math.sin(i*tau/14)]
    for(let j=1;j<rows.length;j++)for(let i=0;i<14;i++){
      const a=rows[j-1],b=rows[j]
      m.quad('wood',tone,ring(a,i),ring(a,i+1),ring(b,i+1),ring(b,i))
    }
  }
  carve([[6.02,.75,0,.12,.135],[6.58,1.08,0,.28,.18],[6.84,1.32,0,.38,.213],
    [7.03,1.57,0,.394,.252],[7.26,1.68,0,.377,.315],[7.47,1.688,0,.278,.263],
    [7.78,1.67,0,.121,.199],[7.96,1.707,0,.164,.214],[8.08,1.718,0,.089,.143],
    [8.13,1.71,0,.008,.009]],tint)
  carve([[7.08,1.38,0,.144,.185],[7.46,1.351,0,.087,.208],[7.83,1.283,0,.074,.159],
    [8.026,1.342,0,.084,.163],[8.085,1.371,0,.004,.009]],tint)
  carve([[7.41,1.393,0,.041,.148],[7.67,1.394,0,.038,.101],[7.99,1.45,0,.013,.057]],0x912e26)
  for(const s of sides){
    for(const [x,y,z,r,w,tone] of [[7.393,1.761,.284,.101,.069,gold],[7.423,1.768,.335,.058,.033,ink],
      [7.979,1.809,.111,.052,.066,gold],[7.987,1.83,.135,.031,.051,ink]]){
      carve([[x-r,y,s*z,.004,.004],[x-r*.64,y,s*z,.78*r,.78*w],[x,y,s*z,r,w],
        [x+r*.64,y,s*z,.78*r,.78*w],[x+r,y,s*z,.004,.004]],tone)
    }
    for(let i=0;i<5;i++){
      const j=i/4,x=7.39-j*.244,y=1.46+j*.394
      m.beam([x,y,.218*s],[x-.413,y+.195,.376*s],.113,.072,i%2?gold:tint,'wood',true)
      m.beam([x-.413,y+.195,.376*s],[x-.53,y+.31,.415*s],.063,.069,gold)
    }
    m.beam([7.53,1.876,s*.222],[7.168,1.937,s*.32],.058,.082,gold)
    m.beam([7.05,1.76,s*.129],[6.73,2.282,s*.337],.097,.099,gold)
    m.beam([6.73,2.282,s*.337],[6.32,2.423,s*.375],.064,.068,gold)
    m.beam([6.815,2.13,s*.3],[6.51,2.086,s*.448],.054,.055,gold)
    m.beam([6.73,2.282,s*.337],[6.766,2.498,s*.353],.051,.048,gold)
    m.beam([7.778,1.605,s*.137],[7.79,1.454,s*.147],.048,.052,0xdfd7ae)
    for(let i=0;i<12;i++){
      const whisker=f=>[7.963-.929*f,1.639-.41*Math.sin(f*3.5),s*(.152+.469*f)]
      m.beam(whisker(i/12),whisker((i+1)/12),.029,.028,gold)
    }
  }
}

function racingHull(art,tint){
  const m=meshWriter(art)
  function hull(t,s,h){
    const l=Math.abs(t),wide=1.197-.989*l**3.9
    return [6.96*t*(.9+.1*h),-.51+1.04*h+(.51+.124*t)*l**4,s*wide*(.42+.58*h)]
  }
  for(let j=0;j<26;j++){
    const a=j/13-1,b=(j+1)/13-1
    m.quad('wood',elm,hull(a,1,.62),hull(b,1,.62),hull(b,-1,.62),hull(a,-1,.62))
    for(const s of sides){
      const l=s>0?a:b,r=s>0?b:a
      for(const [start,end,tone] of [[0,.47,ink],[.47,.89,tint],[.89,1,gold]]){
        const p=hull(l,s,start),q=hull(r,s,start),c=hull(r,s,end),d=hull(l,s,end)
        m.quad('wood',tone,p,q,c,d)
        if(end>.6)m.quad('wood',ink,d,c,q,p)
      }
      m.beam(hull(a,s,.93),hull(b,s,.93),.077,.084,ink)
      m.beam(hull(a,s,.57),hull(b,s,.57),.046,.043,gold)
    }
  }
  for(const s of sides){
    m.quad('wood',tint,hull(s,s,0),hull(s,-s,0),hull(s,-s,1),hull(s,s,1))
    if(s<0)m.beam([s*6,.49,0],[s*7.38,1.8,0],.24,.24,tint,'wood',true)
    m.beam([s*5.06,.34,0],[s*5.06,3.39,0],.085,.085,elm)
    for(let j=0;j<5;j++){
      const x=5.06*s-j*.235
      m.box(x,2.78+j*.079,0,.239,1.16-.19*j,.032,j===0?gold:tint,'loom')
    }
    for(let j=0;j<4;j++)m.beam([-6.4,.85,s*.1],[-7.17-j*.15,1.98-j*.24,s*(.31-.05*j)],.074,.098,j%2?tint:gold)
  }
  dragon(m,tint)
  for(let j=0;j<7;j++){
    const x=(j-3)*1.285
    m.box(x,.547,0,.329,.105,2.091,elm)
  }
  return m.finish('金明池·彩首竞渡船')
}

// The upper hand follows the torso. Pivot a rigid paddle about the grip.
// The blade enters forward, draws aft, lifts on the return and re-enters.
export function rowPose(t,side){
  const k=Math.cos(t),rise=Math.max(0,-Math.sin(t)),tilt=.402*k
  const grip=[.287+.106*k,1.34+.147*rise,.616*side]
  const sweep=.56+.178*rise
  const axis=[tilt,-Math.sqrt(1-tilt**2-sweep**2),side*sweep]
  const at=l=>axis.map((a,j)=>grip[j]+a*l)
  return {grip,low:at(.646),tip:at(2.06),lean:-.203*k-.078}
}

const up=new T.Vector3(0,1,0)
function crew(root){
  const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.89})
  const m=meshWriter({wood:cloth})
  m.box(0,.399,0,.049,.819,.053,elm)
  m.box(0,.894,0,.064,.212,.191,0xbc8446)
  const oar=new T.InstancedMesh(m.finish('木桨').children[0].geometry,cloth,14)
  oar.name='竞渡·木桨'
  oar.castShadow=oar.receiveShadow=true
  oar.instanceMatrix.setUsage(T.DynamicDrawUsage)
  oar.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),6.24)
  root.add(oar)
  const spacing=1.285,delay=.043
  const rows=sides.map(s=>{
    const hip=new T.Vector3(0,.695,s*.527)
    return crewStation(oar,{hip,side:s,count:7,spacing,delay,pose(t){
      const {grip,low,lean}=rowPose(t,s)
      const local=p=>new T.Vector3(...p).sub(hip)
      return {lean,grip:local(grip),low:local(low)}
    }})
  })
  const tmp=new T.Object3D(),direction=new T.Vector3()
  return t=>{
    let k=0
    for(let j=0;j<7;j++)for(const s of sides){
      const {grip,tip}=rowPose(t+j*delay,s)
      tmp.position.fromArray(grip)
      direction.fromArray(tip).sub(tmp.position)
      tmp.scale.set(1,direction.length(),1)
      tmp.quaternion.setFromUnitVectors(up,direction.normalize())
      tmp.position.x+=(j-3)*spacing
      tmp.updateMatrix()
      oar.setMatrixAt(k++,tmp.matrix)
    }
    oar.instanceMatrix.needsUpdate=true
    for(const stroke of rows)stroke(t)
  }
}

export function regatta(scene,art){
  const group=new T.Group()
  group.name='金明池·竞渡'
  scene.add(group)
  const courses=[0x963123,0x285562].map((tone,i)=>{
    const root=racingHull(art,tone),row=crew(root)
    const track=new T.Vector4(),contact={w:6.8,d:1.15,h:.94,x:0,z:0,axis:[1,0]}
    group.add(root)
    function frame(t){
      const {x,z,u,v,speed}=raceCourse(t,i),stride=t*speed/3.61*tau+i*.82
      const heave=.028*Math.sin(stride*2)+.023*Math.sin(3*t+i)
      root.position.set(x,water+heave,z)
      root.rotation.set(.012*Math.sin(stride),Math.atan2(-v,u),.006*Math.cos(stride),'YXZ')
      row(stride)
      track.set(x,z,u,v)
      contact.x=x;contact.z=z;contact.axis[0]=u;contact.axis[1]=v
    }
    return {frame,track,contact}
  })
  group.visible=false
  return {tracks:courses.map(c=>c.track),contacts:courses.map(c=>c.contact),update(t,p){
    group.visible=Math.hypot(p.x+4175,p.z+30)<715
    if(group.visible)for(const c of courses)c.frame(t)
  }}
}
