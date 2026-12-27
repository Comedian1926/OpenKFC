import {chamfer} from './chamfer.js'
import {streetFinish} from '../gpu/streetFinish.js'
import * as T from 'three'

const shades = new Map()
const right = [[1,0],[0,-1],[-1,0],[0,1]]
const up = new T.Vector3(0,1,0)

// Work in local facade coordinates. Each side looks out along its local +Z.
export function meshWriter(materials,streetSeed=null) {
  const street=streetSeed!==null
  const timber=layer=>street && (layer==='wood'||layer==='detail:wood')
  let grainU=0,grainV=0,edged=false
  function billet(x,y,z){
    const key=x*91.76+y*53.14+z*17.42+streetSeed+axisX*3.1+axisZ
    grainU=.5+.5*Math.sin(key)
    grainV=.5+.5*Math.sin(key*1.791)
  }
  const layers = new Map()
  let suspension=null
  function hanging(top,length,x=0,z=0){
    suspension=length?{top,length,x,z}:null
  }
  let axisX=1, axisZ=0, offsetX=0, offsetZ=0
  let lamps
  function lampAnchor(x,y,z,size){
    lamps??=[]
    lamps.push([offsetX+axisX*x-axisZ*z,y,offsetZ+axisZ*x+axisX*z,size])
  }
  function face(side, x=0, z=0) {
    ;[axisX,axisZ]=right[side]
    offsetX=x
    offsetZ=z
  }
  function quad(layer, color, a,b,c,d, uv=[0,0,1,1], shadow=1) {
    if (!layers.has(layer)) layers.set(layer,{p:[],rgb:[],uv:[],idx:[]})
    const g=layers.get(layer)
    if (!shades.has(color)) shades.set(color,new T.Color(color))
    const {r,g:green,b:blue}=shades.get(color)
    const i=g.p.length/3
    // The last row of a hip roof and the finial converge to a single point.
    const tip=c[0]===d[0] && c[1]===d[1] && c[2]===d[2]
    for (const v of tip ? [a,b,c] : [a,b,c,d]) {
      g.p.push(offsetX+axisX*v[0]-axisZ*v[2],v[1],offsetZ+axisZ*v[0]+axisX*v[2])
      g.rgb.push(shadow*r,shadow*green,shadow*blue)
      if(suspension){
        const {top,length,x,z}=suspension
        const f=typeof top==='function'?top(v):(top-v[1])/Math.abs(length)
        const dx=v[0]-x,dz=v[2]-z
        g.bind??=new Array(g.p.length/3*4-4).fill(0)
        g.bind.push(Math.max(0,Math.min(1.65,f)),length,
          length<0?axisX*dx-axisZ*dz:0,length<0?axisZ*dx+axisX*dz:0)
        if(layer==='bannerCord'||layer==='bannerSilk'||layer==='windCloth'){
          g.drop??=[]
          g.drop.push(Math.max(0,f))
        }
      }else if(g.bind)g.bind.push(0,0,0,0)
    }
    if(uv.length===8)g.uv.push(...(tip ? uv.slice(0,6) : uv))
    else {
      g.uv.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3])
      if(!tip)g.uv.push(uv[0],uv[3])
    }
    if(timber(layer)){
      // The scanned fibres run vertically. The existing local U axis follows
      // the length of a board, even on a tilted strut or a tapered post.
      const n=tip?3:4
      for(let j=i*2;j<(i+n)*2;j+=2){
        const u=g.uv[j],v=g.uv[j+1]
        g.uv[j]=v*1.41+grainU
        g.uv[j+1]=u*1.76+grainV
      }
      g.cut??=[]
      if(edged&&!tip){
        const length=(v,w)=>Math.hypot(v[0]-w[0],v[1]-w[1],v[2]-w[2])*.5
        const w=length(a,b),h=length(a,d)
        g.cut.push(-w,-h,w,h,w,-h,w,h,w,h,w,h,-w,h,w,h)
      }else for(let j=0;j<n;j++)g.cut.push(0,0,1,1)
    }
    g.idx.push(i,i+1,i+2)
    if(!tip)g.idx.push(i,i+2,i+3)
    if(g.far)g.far.push(i,i+1,i+2,...(tip?[]:[i,i+2,i+3]))
    return i
  }
  // Keep the colour mesh intact. A caller can select a smaller set of
  // triangles made from the same vertices for a shadow silhouette.
  function shadowPatch(layer,draw){
    const start=layers.get(layer)?.idx.length??0
    const silhouette=draw(),g=layers.get(layer)
    const shadow=g.shadow??={index:[],cursor:0}
    for(let i=shadow.cursor;i<start;i++)shadow.index.push(g.idx[i])
    shadow.index.push(...silhouette)
    shadow.cursor=g.idx.length
  }
  // Coplanar triangles share only their painted face. The bevel and the
  // vertical sides retain separate vertices for hard edges and grain UVs.
  function giltFace(points,faces,edgeCount){
    if(!faces.length)return
    const g=layers.get('gilt')
    // Each calligraphic outline has two extruded edge quads. At street
    // distance keep the exact front, including the counters, and the frame.
    if(edgeCount){
      const end=g.idx.length
      ;(g.rims??=[]).push([end-12*edgeCount,end])
    }
    const lookup=new Map(),c=new T.Color(0xffdf91)
    for(const face of faces)for(const k of face){
      let i=lookup.get(k)
      if(i===undefined){
        const [x,y,z]=points[k]
        i=g.p.length/3
        lookup.set(k,i)
        g.p.push(offsetX+axisX*x-axisZ*z,y,offsetZ+axisZ*x+axisX*z)
        g.rgb.push(c.r,c.g,c.b)
        g.uv.push(x*3,y*3)
      }
      g.idx.push(i)
    }
  }
  // Record a pair of adjacent quads. Their shared crown is smooth but the
  // ends and the cut edges at the next overlap must keep their hard normals.
  function roundCrown(layer){
    const g=layers.get(layer)
    g.crowns??=[]
    g.crowns.push(g.p.length/3-8)
  }
  // Share vertices across the barrel, but keep the overhanging lip and
  // the drainage channel separate. Face normals then meet only on the arc.
  function tileStrip(color,lower,upper,start,end,value,layer='tiles'){
    if(!layers.has(layer))layers.set(layer,{p:[],rgb:[],uv:[],idx:[]})
    const g=layers.get(layer)
    if(!shades.has(color))shades.set(color,new T.Color(color))
    g.far??=g.idx.slice()
    const stride=layer==='stone'||end-start===8?2:1
    const tint=shades.get(color)
    for(let k=start;k<=end;k++){
      const i=g.p.length/3
      for(const {pos:[x,y,z],uv} of [lower[k],upper[k]]){
        g.p.push(offsetX+axisX*x-axisZ*z,y,offsetZ+axisZ*x+axisX*z)
        g.rgb.push(tint.r*value,tint.g*value,tint.b*value)
        g.uv.push(...uv)
      }
      if(k===start)continue
      if((k-start)%stride===0){
        const j=i-2*stride
        if(lower[k].uv[1]!==upper[k].uv[1])g.far.push(j,i,i+1)
        if(lower[k-stride].uv[1]!==upper[k-stride].uv[1])g.far.push(j,i+1,j+1)
      }
      if(lower[k].uv[1]!==upper[k].uv[1])g.idx.push(i-2,i,i+1)
      if(lower[k-1].uv[1]!==upper[k-1].uv[1])g.idx.push(i-2,i+1,i-1)
    }
  }
  function box(x,y,z,w,h,d,c,layer='wood') {
    const l=x-w/2, r=x+w/2, a=y-h/2, b=y+h/2, f=z+d/2, k=z-d/2
    if(timber(layer)){billet(x,y,z);edged=true}
    const uv=(w,h)=>layer==='lime'?[l/1.8,a/1.8,(l+w)/1.8,(a+h)/1.8]:w<h && (layer==='wood'||layer==='detail:wood') ? [0,0,0,w, h*.46,w, h*.46,0] : [0,0,w*.48,h]
    const front=uv(w,h), side=uv(d,h), top=uv(w,d)
    if(layer==='paper')streetFinish(materials.paper,w,h,d,front,side)
    // Reserve silhouette geometry for substantial street timbers.
    const min=Math.min(w,h,d)
    const e=street && layer==='wood' && min>=.062 && Math.max(w,h,d)>=.285 ? Math.min(.014,.102*min) : 0
    quad(layer,c,[l+e,a+e,f],[r-e,a+e,f],[r-e,b-e,f],[l+e,b-e,f],front)
    quad(layer,c,[r-e,a+e,k],[l+e,a+e,k],[l+e,b-e,k],[r-e,b-e,k],front)
    quad(layer,c,[r,a+e,f-e],[r,a+e,k+e],[r,b-e,k+e],[r,b-e,f-e],side)
    quad(layer,c,[l,a+e,k+e],[l,a+e,f-e],[l,b-e,f-e],[l,b-e,k+e],side)
    quad(layer,c,[l+e,b,f-e],[r-e,b,f-e],[r-e,b,k+e],[l+e,b,k+e],top)
    quad(layer,c,[l+e,a,k+e],[r-e,a,k+e],[r-e,a,f-e],[l+e,a,f-e],top,.72)
    if(e)chamfer(quad,[x,y,z],[w,h,d],e,c,layer)
    edged=false
  }
  function panel(layer,x,y,z,w,h,col,uv) {
    const l=x-w/2,r=x+w/2,a=y-h/2,b=y+h/2
    quad(layer,col,[l,a,z],[r,a,z],[r,b,z],[l,b,z],uv)
  }
  // Rectangular timber or ridge segment, open ends for joining successive spans.
  function beam(start,end,width,height,color,layer='wood',capped=false) {
    if(timber(layer))billet(...start)
    const a=new T.Vector3(...start),b=new T.Vector3(...end)
    const length=a.distanceTo(b)
    if(length<.001)return
    const v=b.clone().sub(a).normalize()
    const s=new T.Vector3().crossVectors(v,up).normalize()
    if(!s.lengthSq())s.set(0,0,1)
    const t=new T.Vector3().crossVectors(s,v).normalize()
    const points=[]
    for(const [i,j] of [[1,-1],[1,1],[-1,1],[-1,-1]]) {
      const o=s.clone().multiplyScalar(i*width/2).addScaledVector(t,j*height/2)
      points.push([a.clone().add(o).toArray(),b.clone().add(o).toArray()])
    }
    if(capped) {
      quad(layer,color,points[0][0],points[1][0],points[2][0],points[3][0])
      quad(layer,color,points[3][1],points[2][1],points[1][1],points[0][1])
    }
    for(let i=0;i<4;i++) {
      const p=points[i],q=points[(i+1)%4]
      quad(layer,color,p[0],p[1],q[1],q[0],[0,0,length*.5,height])
    }
  }
  function lathe(x,y,z,profile,color,layer='wood',steps=8,finishGlaze=null) {
    if(timber(layer))billet(x,y,z)
    // A hand-finished pot shares ring normals even when the clay is matte.
    // Project fine mineral grain continuously around the UV seam.
    const clay=layer==='stone'&&finishGlaze
    if(layer==='detail:glaze'||layer==='glaze'||clay){
      if(!layers.has(layer))layers.set(layer,{p:[],rgb:[],uv:[],idx:[]})
      const g=layers.get(layer),start=g.p.length/3,c=new T.Color(color)
      for(const [k,[r,h,lobes=0]] of profile.entries()){
        for(let j=0;j<steps;j++){
          const a=j*2*Math.PI/steps
          const radius=lobes?r*(1+lobes*Math.cos(4*a)):r
          const px=x+radius*Math.sin(a),pz=z+radius*Math.cos(a)
          g.p.push(offsetX+axisX*px-axisZ*pz,y+h,offsetZ+axisZ*px+axisX*pz)
          const shade=finishGlaze?finishGlaze(k,a,c):c
          g.rgb.push(shade.r,shade.g,shade.b)
          g.uv.push(clay?px+.63*pz:j/steps,h)
          if(!k)continue
          const i=start+k*steps+j,n=start+k*steps+(j+1)%steps
          g.idx.push(i-steps,n-steps,n)
          if(r>0)g.idx.push(i-steps,n,i)
        }
      }
      return
    }
    const pt=(angle,[r,h])=>[x+r*Math.sin(angle),y+h,z+r*Math.cos(angle)]
    for(let j=0;j<steps;j++) {
      const u=j/steps,v=(j+1)/steps
      const a=u*Math.PI*2,b=v*Math.PI*2
      for(let k=0;k<profile.length-1;k++){
        const bot=profile[k], top=profile[k+1]
        const uv=layer==='lantern'?[u,bot[1]/profile.at(-1)[1],v,top[1]/profile.at(-1)[1]]:
          [bot[1]*.5,u,bot[1]*.5,v,top[1]*.5,v,top[1]*.5,u]
        quad(layer,color,pt(a,bot),pt(b,bot),pt(b,top),pt(a,top),uv)
      }
    }
  }
  function finish(name) {
    const group=new T.Group()
    group.name=name
    if(lamps)group.userData.lamps=lamps
    for(const [layer,g] of layers) {
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2))
      geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3))
      if(g.bind)geo.setAttribute('windBind',new T.Float32BufferAttribute(g.bind,4))
      if(g.drop)geo.setAttribute('drop',new T.Float32BufferAttribute(g.drop,1))
      if(g.cut)geo.setAttribute('cut',new T.Float32BufferAttribute(g.cut,4))
      geo.setIndex(g.idx)
      if(g.shadow){
        const {index,cursor}=g.shadow
        for(let i=cursor;i<g.idx.length;i++)index.push(g.idx[i])
        geo.userData.shadowIndex=new geo.index.array.constructor(index)
      }
      if(g.far)geo.userData.farIndex=g.far
      if(g.rims){
        const far=[]
        let cursor=0
        for(const [start,end] of g.rims){
          while(cursor<start)far.push(g.idx[cursor++])
          cursor=end
        }
        while(cursor<g.idx.length)far.push(g.idx[cursor++])
        geo.userData.farIndex=far
      }
      geo.computeVertexNormals()
      if(g.crowns){
        const n=geo.attributes.normal,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
        for(const i of g.crowns)for(const [l,u,v,r] of [[0,1,4,5],[3,2,7,6]]){
          a.fromBufferAttribute(n,i+l)
          b.fromBufferAttribute(n,i+r)
          c.addVectors(a,b).normalize()
          a.lerp(c,-.77).normalize()
          b.lerp(c,-.77).normalize()
          n.setXYZ(i+l,a.x,a.y,a.z)
          n.setXYZ(i+r,b.x,b.y,b.z)
          for(const k of [u,v])n.setXYZ(i+k,c.x,c.y,c.z)
        }
      }
      const near=layer.startsWith('detail:')
      const slot=timber(layer)?'timber':near?layer.slice(7):layer
      if(!materials[slot])throw new Error('Missing architectural material '+slot+' in '+name)
      const mesh=new T.Mesh(geo,materials[slot])
      mesh.userData.nearDetail=near
      // The high-density facade is already one mesh per trade and material.
      // Keep its own bounds for camera and shadow frustum rejection.
      if(street && ['wood','tiles','stone'].includes(layer))mesh.userData.ownBatch=true
      mesh.name=materials[slot].name
      mesh.receiveShadow=true
      mesh.castShadow=layer!=='lantern' && layer!=='plaque'
      group.add(mesh)
    }
    return group
  }
  // Snapshot a draw boundary without finishing or copying the geometry.
  const indexCount=layer=>layers.get(layer)?.idx.length??0
  return {quad,shadowPatch,giltFace,roundCrown,box,panel,beam,face,lathe,tileStrip,hanging,lampAnchor,finish,indexCount}
}
