import * as T from 'three'
import {paint,rng} from './craft.js'
import {meshWriter} from './architecture/mesh.js'

const tau=Math.PI*2
function paperFlower(){
  const silk=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
  const m=meshWriter({paper:silk})
  m.lathe(0,0,0,[[.125,0],[.18,.067],[.138,.071],[.09,.035],[0,.033]],0x91361a,'paper',12)
  for(let k=0;k<3;k++){
    for(let i=0;i<8;i++){
      const a=tau*(i+k*.5)/8
      const pt=(t,s)=>{
        const u=a+s*.39*(1-.78*t*t)
        const r=.108+k*.011+t*(.042+k*.071)
        return [r*Math.cos(u),.034+(.236-k*.052)*t-.037*Math.abs(s),r*Math.sin(u)]
      }
      const mid=pt(.58,0), tip=pt(1,0)
      for(const s of [-1,1]){
        const base=pt(0,0), edge=pt(.53,s)
        m.quad('paper',[0xffd054,0xff7735,0xcb3226][k],base,pt(0,s*.82),edge,mid)
        m.quad('paper',[0xffe392,0xffa74d,0xf26b3f][k],mid,edge,tip,tip)
      }
    }
  }
  m.lathe(0,.069,0,[[.066,0],[.046,.183],[.053,.223],[0,.303]],0xffed9e,'paper',7)
  return m.finish('莲花灯').children[0]
}

// One rigid transform per floating light. Estimate the local wave slope
// from the same wave spectrum as the hulls, including in reflected views.
export function riverLights(scene,water){
  const rand=rng(7565), list=[]
  for(const [x,z,n] of [[-30,9.5,9],[-19,6.4,6],[-8,-8.2,5],[12,6,10],[19,-4,6],[39,8.7,6],[-59,-6.3,5],[69,-7,7]]){
    for(let i=0;i<n;i++)list.push([x+(i/n-.5)*8.5,z+(rand()-.5)*4.47,rand()*tau,.71+.47*rand()])
  }
  const flower=paperFlower(), lamps=new T.InstancedMesh(flower.geometry,flower.material,list.length)
  const ring=paint(96,(c,n)=>{
    const g=c.createRadialGradient(48,48,1,48,48,48)
    g.addColorStop(0,'#ffb351e5');g.addColorStop(.35,'#ff6e2067');g.addColorStop(1,'#981c0400')
    c.fillStyle=g;c.fillRect(0,0,n,n)
  })
  const pool=new T.MeshBasicMaterial({map:ring,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
  const pools=new T.InstancedMesh(new T.PlaneGeometry(1.94,1.94).rotateX(-Math.PI/2),pool,list.length)
  pools.layers.set(1)
  lamps.name='汴河莲灯';pools.name='河灯倒光'
  for(const mesh of [pools,lamps]){
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    scene.add(mesh)
  }
  const buoy=new T.Object3D(),up=new T.Vector3(0,1,0), normal=new T.Vector3()
  return time=>{
    // Overcast noon also has very little direct sun. The time preset,
    // independent of storm intensity, controls the lotus candles.
    const {daylight,gleam,sunset}=water.mesh.material.uniforms
    const dark=daylight?daylight.value<.1:gleam.value<.5, dusk=sunset.value.y<.22
    lamps.material.color.setScalar(dark?3.81:dusk?2.16:.72)
    pool.opacity=dark?.72:.54
    pools.visible=dusk||dark
    for(const [i,[px,pz,angle,size]] of list.entries()){
      const x=px+.47*Math.sin(time*.161+angle), z=pz+.286*Math.cos(time*.25+angle)
      const h=water.heightAt(x,z)
      normal.set(h-water.heightAt(x+.13,z),.13,h-water.heightAt(x,z+.13)).normalize()
      buoy.quaternion.setFromUnitVectors(up,normal)
      buoy.rotateY(angle+.12*time)
      buoy.scale.setScalar(size)
      buoy.position.set(x,h-.016,z)
      buoy.updateMatrix()
      lamps.setMatrixAt(i,buoy.matrix)
      buoy.position.y=h+.037
      buoy.updateMatrix()
      pools.setMatrixAt(i,buoy.matrix)
    }
    lamps.instanceMatrix.needsUpdate=pools.instanceMatrix.needsUpdate=true
  }
}
