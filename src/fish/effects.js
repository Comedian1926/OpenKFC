import * as T from 'three'
import {fishSites} from './sites.js'

const {sin,cos,PI,hypot,max}=Math
const clamp=v=>Math.min(1,max(0,v))
const TAU=2*PI
export function haze(){
  // Soft opacity right to the edge, with a broken, tapering upper lobe.
  const n=64,pixels=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++){
    const x=(i%n+.5)/n*2-1,y=(Math.floor(i/n)+.5)/n*2-1
    const u=x+.106*sin(y*7+x*4),v=y+.087*cos(x*9-y*5)
    const k=max(0,1-u*u-v*v)**2*clamp((1-x*x-y*y)*2)
    pixels.set([255,255,255,Math.round(255*k*(.86+.14*sin(x*9+y*11)))],i*4)
  }
  const map=new T.DataTexture(pixels,n,n)
  map.magFilter=map.minFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}

export function smoke(root,map,pot,scale){
  const n=pot?6:8
  const wisps=Array.from({length:n},(_,i)=>{
    const obj=new T.Sprite(new T.SpriteMaterial({color:pot?0xfff4d7:i%2?0xc3b8a2:0x918e88,
      map,transparent:true,depthWrite:false,opacity:0}))
    obj.name=pot?'灶上水汽':'炉烟'
    root.add(obj)
    return obj
  })
  return (t,strength,weather)=>{
    const wind=1+(weather?.y||0)*.45
    for(let i=0;i<n;i++){
      const w=wisps[i]
      const u=(t*(pot?.461:.247)+i/n)%1
      const phase=t*1.95+i*2.31
      const h=scale*(.047+u**1.21)
      const r=(pot?.223:.399)+h*.57
      w.position.set(h*u*wind*.341+.117*h*sin(phase),h,h*.17*cos(phase*.78))
      w.scale.set(r*.926,r*1.281,1)
      w.material.rotation=phase*.38
      w.material.opacity=strength*(pot?.293:.237)*sin(u*PI)**.73*(1-.69*u)
    }
  }
}

function carp(root){
  // Two articulated sections. At the crest the pale side turns up before
  // the tail whips back beneath the opaque, inset surface of the tank.
  const roller=new T.Group(),tail=new T.Group()
  roller.add(tail)
  tail.position.set(.117,0,0)
  const shell=new T.SphereGeometry(1,16,10)
  const dark=new T.MeshStandardMaterial({color:0x373934,roughness:.24})
  const silver=new T.MeshStandardMaterial({color:0x90927b,metalness:.12,roughness:.248})
  const vermilion=new T.MeshStandardMaterial({color:0xa4502c,roughness:.38})
  function part(parent,x,y,z,w,h,d,color,turn=0){
    const obj=new T.Mesh(shell,color)
    obj.scale.set(w,h,d)
    obj.position.set(x,y,z)
    obj.rotation.z=turn
    parent.add(obj)
  }
  part(roller,-.008,0,0,.19,.079,.056,silver)
  part(roller,.006,.032,0,.173,.06,.053,dark)
  part(roller,.027,.071,0,.088,.039,.008,vermilion,-.22)
  for(const s of [-1,1]){
    part(roller,-.147,.023,.033*s,.009,.009,.008,dark)
    part(roller,-.053,-.024,.051*s,.053,.013,.022,vermilion,-.41)
    part(tail,.138,s*.032,0,.057,.021,.008,vermilion,.5*s)
  }
  part(tail,.035,0,0,.079,.041,.033,dark,-.04)
  root.add(roller)
  const glint=new T.MeshBasicMaterial({color:0xceebdb,transparent:true,opacity:.69,depthWrite:false})
  const rings=Array.from({length:3},()=>{
    const o=new T.Mesh(new T.RingGeometry(.963,1,42),
      new T.MeshBasicMaterial({color:0xc9daca,side:T.DoubleSide,transparent:true,depthWrite:false}))
    o.rotation.x=-PI/2
    root.add(o)
    return o
  })
  const drops=Array.from({length:6},()=>{
    const o=new T.Mesh(shell,glint)
    o.scale.set(.006,.013,.006)
    root.add(o)
    return o
  })
  return (t,strength)=>{
    const phase=(t*.26+.289)%1
    const turn=clamp((phase-.059)/.553)
    const lift=sin(turn*PI)
    roller.visible=phase<.68
    roller.position.set(.074-.147*turn,-.144+lift*.168,-.073*cos(PI*turn))
    roller.rotation.set(lift*.91,.34+.22*cos(turn*TAU),.331*sin(turn*TAU+.37))
    tail.rotation.y=.78*sin(t*13.6)
    for(let i=0;i<3;i++){
      const ring=rings[i],u=(phase+1-.181-i*.095)%1
      const r=.09+u*.662
      ring.position.set(.037*i-.066,.001+i*.0006,.019)
      ring.scale.set(r,r*.815,1)
      ring.material.opacity=.64*strength*(1-u)**2
    }
    drops.forEach((o,i)=>{
      const v=(phase-.206-.011*i)*3.846
      const reach=.107+v*(.217+.1*sin(i))
      const y=v*(1.18+.19*sin(i*3.42))-1.78*v*v
      o.visible=y>0&&v>0
      o.position.set(.124+cos(i*1.14)*reach,y,sin(i*1.14)*reach)
    })
  }
}

export function marketEffects(scene,installed){
  // Allocate nothing beyond the station records until this street is in
  // sight. Missing site data must never leave a smoke plume above empty land.
  let map
  const nodes=[]
  function add(site,name,x,y,z,r,h=0){
    if(installed[site])nodes.push({name,x,y,z,r,h,site})
  }
  add('pool','活水鱼行 · 翻背',4364.04,.711,437.95,18)
  add('pool','鲙案 · 汤锅',4369.67,.99,453.13,29,.892)
  add('pool','鲙案 · 烟口',4371.96,4.643,453.22,54,2.132)
  add('cure','熏鱼坊 · 烟口',4214.76,6.57,439.79,72,3.816)
  return (t,view,zoom,hour,weather)=>{
    for(const node of nodes){
      const {x,y,z,r,h}=node
      const range=hypot(view.x-x,view.y-y,view.z-z)/zoom
      // In the two kitchen packs only the coals use this emissive
      // material. A site's base and detail meshes share its palette.
      if(h>1&&range<r){
        if(!node.coals)scene.getObjectByName(fishSites[node.site].title)?.traverse(o=>{
          if(o.material?.name==='bridge_silk')node.coals=o.material
        })
        if(node.coals){
          node.coals.emissive.setHex(0xee4813)
          node.coals.emissiveIntensity=hour===3?.08:1.041+.182*sin(t*10+x)+.104*sin(t*19+z)
        }
      }
      const on=range<r&&(!h||hour!==3)
      if(node.root)node.root.visible=on
      if(!on)continue
      if(!node.root){
        const group=node.root=new T.Group()
        group.name=node.name
        group.position.set(x,y,z)
        scene.add(group)
        node.step=h?smoke(group,map??=haze(),h<1,h):carp(group)
      }
      node.step(t,clamp((r-range)/(r*.22)),weather)
    }
  }
}
