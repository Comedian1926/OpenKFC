import * as T from 'three'
import {paint,rng} from '../craft.js'

// A single repeat includes the two selvages and a faded indigo tally band.
// The vertical UV follows the cut of the cloth, including the turned-in cuff.
function hemp(){
  return paint(256,(c,n)=>{
    const r=rng(8146)
    c.fillStyle='#dfcba8'
    c.fillRect(0,0,n,n)
    for(let j=0;j<n;j++){
      c.fillStyle=j%2?'#593e222c':'#fff8cf37'
      c.fillRect(0,j,n,1)
      c.fillRect(j,0,1,n)
    }
    for(const x of [0,128]){
      c.fillStyle='#5237206b'
      c.fillRect(x,0,3,n)
      c.fillStyle='#fff2beaa'
      for(let y=0;y<n;y+=7)c.fillRect(x+2,y,2,4)
    }
    for(const [y,h] of [[161,3],[168,10],[182,2]]){
      c.fillStyle='#354b4eb8'
      c.fillRect(0,y,n,h)
    }
    for(let i=0;i<5500;i++){
      c.fillStyle=i%2?'#fff0ba38':'#492e1d42'
      c.fillRect(n*r(),n*r(),i%3?1:2,1+r()*7)
    }
  })
}

export function quaySacks(){
  const positions=[],colors=[],uv=[],indices=[],seams=[]
  const count=24,step=count+1
  const rows=[
    [.192,0,.43],[.256,.042,.64],[.288,.123,.87],[.294,.25,1],
    [.276,.372,.97],[.236,.46,.96],[.165,.526,.93],[.096,.569,.66],
    [.085,.578,.49],[.091,.6,.83],[.119,.647,1],[.121,.664,.92],
    [.098,.66,.69],[.066,.619,.31],[.006,.612,.16]
  ]
  function bag(x,z,scale,phase,tone){
    const base=new T.Color(tone)
    function ring(radius,h,ao,v,fold,connect,colour=base){
      const start=positions.length/3
      seams.push(start)
      for(let i=0;i<=count;i++){
        const u=i/count,a=2*Math.PI*u+phase
        const gather=Math.sin(7*a+phase+3*h)+.55*Math.cos(5*a-4*h)
        const neck=Math.min(1,Math.max(0,(h-.34)*3.8))
        const r=radius*(1+fold*(.043*Math.sin(3*a+7*h)+(.024+.13*neck)*gather))
        const y=h+fold*(.012*neck*Math.sin(4*a)+.008*Math.sin(2*a)*Math.sin(8*h))
        const tint=ao*(1+fold*.098*gather)
        positions.push(x+scale*(r*Math.sin(a)+.054*neck*Math.cos(phase)),scale*y,
          z+scale*(r*Math.cos(a)+.046*neck*Math.sin(phase)))
        colors.push(colour.r*tint,colour.g*tint,colour.b*tint)
        uv.push(u,v)
        if(i&&connect){
          const b=start+i
          indices.push(b-step-1,b-step,b,b-step-1,b,b-1)
        }
      }
    }
    const first=positions.length/3
    rows.forEach(([r,h,ao],j)=>ring(r,h,ao,h/.71,j===7||j===8?.14:1,j>0))
    // Close the gathered mouth and base, including in the reflected view.
    const lip=first+(rows.length-1)*step
    for(let i=1;i<count-1;i++){
      indices.push(first,first+i+1,first+i,lip,lip+i,lip+i+1)
    }
    const rope=new T.Color(0x77522c)
    for(const y of [.575,.593]){
      ring(.093,y-.009,.61,.05,0,false,rope)
      ring(.104,y,1,.09,0,true,rope)
      ring(.095,y+.009,.84,.13,0,true,rope)
    }
  }
  bag(-.235,-.036,1.09,1.24,0xf1e7d5)
  bag(.347,.039,.812,-1.8,0xcab593)
  const geometry=new T.BufferGeometry()
  for(const [key,data,size] of [['position',positions,3],['color',colors,3],['uv',uv,2]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(data,size))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const n=geometry.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
  for(const i of seams){
    a.fromBufferAttribute(n,i).add(b.fromBufferAttribute(n,i+count)).normalize()
    for(const k of [i,i+count])n.setXYZ(k,a.x,a.y,a.z)
  }
  const material=new T.MeshStandardMaterial({map:hemp(),vertexColors:true,roughness:.94})
  material.name='汴河·旧麻布'
  const group=new T.Group(),mesh=new T.Mesh(geometry,material)
  group.name='麻袋'
  mesh.name=material.name
  mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  return group
}
