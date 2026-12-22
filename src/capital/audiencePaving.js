import {BufferGeometry,Float32BufferAttribute,Mesh,Color} from 'three'
import {courtPaths} from './courtPlan.js'

// Local bounds between the gallery drip lines. Leave the trees on either
// side of Zichen and Mingtang in soil, beyond the outer drainage courses.
export const audienceCourts=[
  ['宣德门内',0,-149,88,74],['大庆殿',0,-246,88,120],
  ['文德殿',-94,-290.5,62,35],['垂拱殿',-94,-447,56,64],
  ['紫宸殿',-14,-447,36,64],['明堂',91,-211,26,28]
]

function bounds([x,z,w,d]){
  return [x-w/2,x+w/2,z-d/2,z+d/2]
}
const paths=courtPaths.map(bounds)
// Subtract the actual road network. The two older sets of stones stay a
// little proud and do not need depth bias against the apron in long shots.
function cut([a,b,c,d],[x,u,z,v]){
  if(x>=b||u<=a||z>=d||v<=c)return [[a,b,c,d]]
  const left=Math.max(a,x),right=Math.min(b,u)
  const out=[]
  if(a<left)out.push([a,left,c,d])
  if(right<b)out.push([right,b,c,d])
  if(c<z)out.push([left,right,c,z])
  if(v<d)out.push([left,right,v,d])
  return out
}

export function paveAudience(root,paving){
  const stone=paving.clone()
  stone.name='丹墀·甬路与散水'
  stone.vertexColors=true
  stone.onBeforeCompile=paving.onBeforeCompile
  stone.customProgramCacheKey=paving.customProgramCacheKey
  for(const [name,x,z,w,d] of audienceCourts){
    const position=[],normal=[],uv=[],color=[],index=[]
    function band(rect,hex,across=false){
      const tint=new Color(hex)
      let pieces=[rect]
      for(const path of paths)pieces=pieces.flatMap(r=>cut(r,path))
      for(const [a,b,c,e] of pieces){
        if(b-a<1e-5||e-c<1e-5)continue
        const k=position.length/3
        for(const [u,v] of [[a,c],[a,e],[b,e],[b,c]]){
          position.push(u-x,.005,v-z)
          normal.push(0,1,0)
          uv.push((across?v:u)/3.4,(across?-u:v)/3.4)
          color.push(tint.r,tint.g,tint.b)
        }
        index.push(k,k+1,k+2,k,k+2,k+3)
      }
    }
    let [a,b,c,e]=bounds([x,z,w,d])
    for(const [step,tint] of [[.85,0xb9b1a7],[.23,0x777577],[.48,0xfff6dc]]){
      band([a,b,c,c+step],tint)
      band([a,b,e-step,e],tint)
      band([a,a+step,c+step,e-step],tint,true)
      band([b-step,b,c+step,e-step],tint,true)
      a+=step;b-=step;c+=step;e-=step
    }
    // Paired station lines face the principal stairs. Split the two fields
    // at the original axial road, using the same continuous world UVs.
    const r=w>=80?10:6
    for(const [u,v] of [[x-r-.38,x-r],[x+r,x+r+.38]])band([u,v,c,e],0xf6e3be,true)
    for(const [u,v] of [[a,x-r-.38],[x+r+.38,b]])band([u,v,c,e],0xd2c9bf,true)
    band([x-r,x+r,c,e],0xe8e2d7)
    const g=new BufferGeometry()
    for(const [key,data] of Object.entries({position,normal,uv,color}))
      g.setAttribute(key,new Float32BufferAttribute(data,key==='uv'?2:3))
    g.setIndex(index)
    const mesh=new Mesh(g,stone)
    mesh.position.set(x,0,z)
    mesh.name=name+'·庭砖'
    root.add(mesh)
  }
}
