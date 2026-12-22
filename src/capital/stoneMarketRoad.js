import * as T from 'three'
import {rng} from '../craft.js'
import {datum} from './relief.js'
import {courtTree,marketWest,marketEast,marketZ} from './stoneMarketPlan.js'

// The slate atlas has nine courses. Sample interiors for the individually
// bevelled brick faces so the texture does not introduce a second bond.
const samples=[[.035,.199,0],[.269,.467,0],[.528,.777,0],[.082,.303,1],
  [.361,.598,1],[.673,.856,1],[.328,.678,2],[.743,.956,2],
  [.11,.29,3],[.347,.628,3],[.716,.96,3],[.126,.365,4],[.425,.727,4],
  [.049,.255,5],[.31,.62,5],[.678,.931,5],[.036,.273,6],[.347,.722,6]]
const tints=[0xbec2ca,0xc9ccce,0xb2b8c3,0xc9c0b9,0xa7abb4,0xb3b2b4,0xcecbc7]
const clamp=x=>Math.min(1,Math.max(0,x))
export function stoneBed(origin,length,seed,doors){
  const random=rng(seed),pos=[],uv=[],colors=[],indices=[],flat=[]
  const color=new T.Color()
  // Local X runs along the road. The old clay bed is 32 mm below datum.
  // The crown is flush with the controller plane. Outer steps are shallow.
  function brick(x,z,w,d,h,finish,shade=1,edge=.009){
    const [left,right,row]=samples[Math.floor(random()*samples.length)]
    const first=pos.length/3
    // Reuse the same worn top, UV and tint at distance. Omit the bevel.
    flat.push(first+1,first+5,first+9,first+1,first+9,first+13)
    color.setHex(finish)
    const flip=random()>.5,tilt=(random()-.5)*.007
    const chip=()=>Math.min(w*.14,d*.14,.008+random()**4*.053)
    const corners=[[chip(),0],[0,chip()],[0,d-chip()],[chip(),d],
      [w-chip(),d],[w,d-chip()],[w,chip()],[w-chip(),0]]
    for(const [i,[a,b]] of corners.entries()){
      const u=x+a,t=z+b
      const bevel=edge*(.64+random()**2*1.4)
      const high=h+tilt*(a/w-.5)
      const crown=1-.15*clamp(Math.abs(t)-2.45)
      // Only trim the last course at the tree pit. Use the same profile
      // on adjoining corners and on the bevel-free distant surface.
      const setback=t>4.49?.43*clamp((2.15-Math.abs(origin+u-courtTree.x))/1.31)*clamp((t-4.49)/.76):0
      for(let j=0;j<2;j++){
        const px=u+(a<w/2?1:-1)*(j?bevel:0),pz=t-setback+(b<d/2?1:-1)*(j?bevel:0)
        pos.push(px,datum(origin+px,marketZ+pz)+(j?high:high-edge*1.35),pz)
        const s=w>d?a/w:b/d,r=w>d?b/d:a/w
        uv.push(left+(right-left)*(flip?1-s:s),1-(row+.5)/9+(r-.5)*.083)
        const tone=crown*shade*(j?1:.46+random()*.25)
        colors.push(color.r*tone,color.g*tone,color.b*tone)
      }
      const k=first+i*2,l=first+((i+1)%8)*2
      indices.push(k,l,l+1,k,l+1,k+1)
      if(i>0&&i<7)indices.push(first+1,k+1,l+1)
    }
  }
  // At both mouths let the underlying clay and wheel ruts show through.
  // Stagger entire stones, so close and distant LODs end on the same joint.
  const west=origin===marketWest,east=origin+length===marketEast
  const courses=Math.round(length/.297)
  for(let i=0;i<courses;i++){
    const start=length*i/courses,end=length*(i+1)/courses
    let z=-3.12
    while(z<3.119){
      let size=z===-3.12&&i%2?.31:.62+(random()-.5)*.088
      if(3.12-z-size<.21)size=3.12-z
      const worn=.94+.11*Math.sin((origin+start)*.61+z*.27)+random()*.13
      const row=west?i:east?courses-1-i:Infinity
      const across=(z+size*.5)*(east?-1:1)
      const missing=row<6&&row<Math.floor(2.6-.72*across+1.25*Math.sin(4*across))
      if(!missing)brick(start,z,end-start,size,.003+random()*.004,tints[Math.floor(random()*tints.length)],worn)
      z+=size
    }
  }
  for(const side of [-1,1]){
    const strip=(a,x,w,d,h,tint,scale,lip)=>brick(x,side===1?a:-a-d,w,d,h,tint,scale,lip)
    const count=Math.round(length/.83)
    for(let i=0;i<count;i++){
      const x=i*length/count,w=length/count
      if((west&&i===0&&side===-1)||(east&&i===count-1&&side===1))continue
      const crossing=doors.some(o=>o.side===(side===1?2:0)&&Math.abs(o.x-origin-x-w/2)<1.16)
      // Three flush capstones in front of the tea landing bridge the dark
      // channel. Preserve the random sequence of every other stone.
      const landing=side===1&&Math.abs(origin+x+w/2+523.93)<1.21
      strip(3.12,x,w,.194,.009,landing?0xd2c4aa:0xbeb9ae,.95)
      strip(3.314,x,w,.206,crossing||landing?.012:-.013,landing?0xc6bba9:crossing?0xb9b9ae:0x646463,.92)
      strip(3.52,x,w,.21,.021,landing?0xd2c4ae:0x9ea1a3,.91)
      for(let j=0;j<2;j++){
        const tint=j?0xb6aca1:0xbeb9b6
        strip(3.73+j*.76,x,w,.76,.014+random()*.006,tint,.85+random()*.25,.012)
      }
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,n] of [['position',pos,3],['color',colors,3],['uv',uv,2]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,n))
  g.setIndex(indices)
  g.computeVertexNormals()
  // Compute normals only from the bevelled mesh. Keep a single layout
  // when the renderer packs the vertex colours and normals at startup.
  g.setIndex(indices.concat(flat))
  g.setDrawRange(0,indices.length)
  return g
}
export function marketPaving(group,road,doors){
  const mat=road.clone()
  mat.name='青石市·磨砖'
  mat.vertexColors=true
  mat.onBeforeCompile=road.onBeforeCompile
  mat.customProgramCacheKey=road.customProgramCacheKey
  const sections=[]
  const length=(marketEast-marketWest)/6
  for(let n=0;n<6;n++){
    const x=marketWest+n*length
    const mesh=new T.Mesh(stoneBed(x,length,2904+n,doors),mat)
    mesh.position.set(x,0,marketZ)
    mesh.name='青石市·路面'+n
    mesh.receiveShadow=true
    mesh.layers.set(1)
    group.add(mesh)
    const g=mesh.geometry,full=g.drawRange.count
    sections.push({g,full,flat:g.index.count-full,center:x+length/2})
  }
  return (p,zoom=1)=>{
    for(const {g,full,flat,center} of sections){
      const r=Math.hypot(Math.max(0,Math.abs(p.x-center)-length/2),p.z-marketZ,p.y??0)
      const far=r>(g.drawRange.start===0?42:36)*zoom
      g.setDrawRange(far?full:0,far?flat:full)
    }
  }
}
