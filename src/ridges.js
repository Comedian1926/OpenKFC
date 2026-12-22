import {SurfaceLoader} from './loading/surfaceLoader.js'
import {viewSelections} from './capital/passBounds.js'
import * as T from 'three'

// Fixed terrain, beyond the last navigable strip of farmland. Ridges have
// different watersheds on the lit and shaded sides, even at flying height.
function noise(a,b){
  const h=(x,y)=>{
    let n=Math.imul(x,1597334677)^Math.imul(y,3812015801)
    n=Math.imul(n^(n>>>16),2246822519)
    return ((n^(n>>>13))>>>0)/4294967295
  }
  const x=Math.floor(a),z=Math.floor(b),u=a-x,v=b-z
  const s=u*u*(3-2*u),t=v*v*(3-2*v)
  return (h(x,z)*(1-s)+h(x+1,z)*s)*(1-t)+(h(x,z+1)*(1-s)+h(x+1,z+1)*s)*t
}
// The last navigable square extends to ±5000 m about (0,-700).
// Preserve this flat apron even at the corners of the rounded contour.
export const bands=[
  {name:'郊外丘陵',start:5530,width:590,height:103},
  {name:'青嶂',start:5910,width:940,height:245},
  {name:'天际远峰',start:6600,width:1430,height:459}
]

// Art-directed skyline, clockwise from north about (0,-700). Each column
// scales one range. Let middle spurs cross the distant saddles, keeping
// the Bian's eastern exit and the southern post road open over the plain.
const skyline=[
  // bearing, hills, middle, peaks
  [-180,.28,.23,.43],
  [-170,.74,.34,.61],
  [-151,.87,.54,.69],
  [-130,.52,1.02,.84],
  [-110,.93,.65,1.02],
  [-96,.61,1.10,.49],
  [-85,.74,.32,.67],
  [-69,.84,.73,1.05],
  [-59,.98,1.04,.59],
  [-44,.54,.50,1.09],
  [-27,.73,.86,1.01],
  [-9,.36,.55,.61],
  [6,.71,.78,.96],
  [29,.96,1.06,.48],
  [47,.55,.60,.75],
  [64,.82,.92,.62],
  [79,.40,.52,.49],
  [87,.74,.61,.65],
  [99,.12,.17,.40],
  [104,.21,.32,.41],
  [111,.67,.29,.56],
  [117,.53,.72,.47],
  [126,.89,1.01,.52],
  [145,.62,.45,.76],
  [160,.48,.92,.58],
  [167,.78,.43,.68],
  [175,.19,.26,.42],
  [180,.28,.23,.43]
]
function skylineScale(bearing,k){
  let i=1
  while(skyline[i][0]<bearing)i++
  const a=skyline[i-1],b=skyline[i],t=(bearing-a[0])/(b[0]-a[0])
  return a[k+1]+(b[k+1]-a[k+1])*t*t*(3-2*t)
}

export function mountain(k,segments=2048,rows=25){
  const {start,width,height}=bands[k]
  const g=new T.PlaneGeometry(1,1,segments,rows)
  const pos=g.attributes.position
  for(let i=0;i<=segments;i++){
    const a=(i%segments)/segments*2*Math.PI,dx=Math.sin(a),dz=Math.cos(a)
    const q=Math.pow(dx**12+dz**12,1/12)
    const ax=start*dx/q,az=start*dz/q
    const shoulder=noise(ax/880+k,az/880-k)
    const summit=noise(ax/409+3*k,az/409)
    const spine=.32+.38*noise(ax/692,az/692+5*k)
    const scale=skylineScale(180-360*(i%segments)/segments,k)
    // Keep a low, continuous horizon even from a flying camera. Restrict
    // the larger rock breaks to the high country above that shoulder.
    const base=k===2 ? .32 : 0
    const relief=scale-base
    const mass=.65+.30*shoulder+.39*summit
    const bench=2.2+2.1*shoulder
    for(let j=0;j<=rows;j++){
      const t=j/rows
      const r=(start+width*t+86*(shoulder-.5))/q
      const x=r*dx,z=r*dz-700
      // Channels follow the fall line, sweeping sideways across the
      // lower slopes and dying away at the divide.
      const bend=(t-spine)*(summit-.5)*width*1.16
      const u=ax+bend*dz,v=az-bend*dx
      const spur=noise(u/178,v/178+7*k)
      const rock=noise(x/54,z/54)
      const ridge=spine+.16*(spur-.5)
      const ramp=t<ridge?t/ridge:(1-t)/(1-ridge)
      // Ease the crest across adjacent rows so a low divide doesn't
      // pick up sawteeth as its high point moves between samples.
      const s=1-(1-ramp)**2/(1-.92*ramp)
      const channel=Math.max(0,1-2*spur)
      // Push out the lower slope and set back the upper face to leave
      // a gentle wooded bench. Cut gullies across it, tapering to zero
      // at both the foot and crest so the three ranges stay closed.
      const skirt=s*(1-s)
      const fold=bench*(2*s-1)+2.4*channel*channel
      const profile=s+skirt*(.12-.22*k+.36*(spur-.5)-skirt*fold)
      const crest=mass+.23*(spur-.5)+.11*(rock-.5)+.05*(noise(x/21,z/21)-.5)
      const h=height*profile*(base+relief*crest)
      pos.setXYZ(j*(segments+1)+i,x,h-5,z)
    }
  }
  g.computeVertexNormals()
  const n=g.attributes.normal,first=new T.Vector3(),last=new T.Vector3()
  for(let j=0;j<=rows;j++){
    const a=j*(segments+1),b=a+segments
    first.fromBufferAttribute(n,a).add(last.fromBufferAttribute(n,b)).normalize()
    for(const i of [a,b])n.setXYZ(i,first.x,first.y,first.z)
  }
  return g
}

// The vertex shader compresses distance, preserving each ray but changing its
// depth. Only the four lateral clip planes are safe for world-space culling.
// Reflector also changes the depth plane, so evaluate each camera independently.
export function ridgeRange(geometry){
  const {widthSegments:cols,heightSegments:rows}=geometry.parameters
  const sectors=Math.min(128,cols)
  if(cols%sectors)throw RangeError('Uneven ridge sectors')
  const stride=cols/sectors,block=6*rows*stride
  const position=geometry.attributes.position,src=geometry.index.array
  // Contiguous angular sectors plus a wrapped prefix let one draw cross north.
  const indices=new src.constructor(2*src.length-block)
  const boxes=[],point=new T.Vector3()
  let offset=0
  for(let s=0;s<sectors;s++){
    const box=new T.Box3()
    for(let j=0;j<=rows;j++){
      const first=j*(cols+1)+s*stride
      for(let k=first;k<=first+stride;k++)box.expandByPoint(point.fromBufferAttribute(position,k))
      if(j===rows)continue
      const start=(j*cols+s*stride)*6
      indices.set(src.subarray(start,start+6*stride),offset)
      offset+=6*stride
    }
    boxes.push(box.expandByScalar(1))
  }
  const count=src.length
  indices.copyWithin(src.length,0,src.length-block)
  geometry.setIndex(new T.BufferAttribute(indices,1))
  geometry.setDrawRange(0,count)
  const frustum=new T.Frustum(),matrix=new T.Matrix4()
  return (_renderer,_scene,camera)=>{
    if(!camera.isPerspectiveCamera||camera.isArrayCamera){
      geometry.setDrawRange(0,count)
      return
    }
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // Cut out the longest empty arc. Retain gaps inside the remaining arc
    // rather than issuing more draws or uploading new indices on every turn.
    let first=-1,last=-1,gap=0,begin=0
    for(let i=0;i<sectors;i++){
      const {min,max}=boxes[i]
      let visible=true
      for(let k=0;k<4;k++){
        const plane=frustum.planes[k],n=plane.normal
        point.set(n.x<0?min.x:max.x,n.y<0?min.y:max.y,n.z<0?min.z:max.z)
        if(plane.distanceToPoint(point)<0){visible=false;break}
      }
      if(!visible)continue
      if(first<0)first=i
      else if(i-last-1>gap){gap=i-last-1;begin=i}
      last=i
    }
    if(first<0)geometry.setDrawRange(0,0)
    else if(sectors+first-last-1>=gap)geometry.setDrawRange(first*block,(last-first+1)*block)
    else geometry.setDrawRange(begin*block,(sectors-gap)*block)
  }
}

export function ridges(scene,sky){
  const forest=new SurfaceLoader().load(new URL('./surfaces/woodland.webp',import.meta.url).href)
  forest.wrapS=forest.wrapT=T.RepeatWrapping
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{climate:sky.climate,woodland:{value:forest},sun:sky.sun,phase:sky.phase,air:{value:scene.fog.color}},
    vertexShader:`
      varying vec3 p,n;
      void main(){
        p=position;n=normal;
        vec3 offset=p-cameraPosition;
        // Map the distant range monotonically into the camera depth buffer.
        // Projecting all three ranges onto a single sphere loses their order.
        float dist=length(offset);
        float tail=max(0.,dist-1260.);
        float scale=(min(dist,1260.)+1010.*tail/(1010.+tail))/dist;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*(offset*scale),1.);
      }`,
    fragmentShader:`
      varying vec3 p,n;
      uniform vec3 sun,air;
      uniform float phase;
      uniform vec4 climate;
      uniform sampler2D woodland;
      // The source is a panorama. Mirror-repeat its lower wooded belt,
      // excluding the bright sky above the photographed ridge.
      vec3 trees(vec2 uv){
        vec2 st=1.-abs(fract(uv*.5)*2.-1.);
        return texture2D(woodland,vec2(st.x,.014+.236*st.y)).rgb;
      }
      void main(){
        vec3 N=normalize(n);
        if(N.y<0.) N=-N;
        vec2 uv=vec2(p.x+.54*p.z,p.z*.6-p.y*1.4);
        vec3 needles=trees(uv/vec2(396.,48.));
        float grain=needles.g;
        float grove=trees(vec2(p.z-.42*p.x,p.y+.23*p.z)/vec2(837.,121.)+.26).g;
        float slope=smoothstep(.56,.96,N.y+.21*(grain-.5));
        float light=.31+.96*max(0.,dot(N,sun));
        float rim=pow(max(0.,dot(sun,normalize(p-cameraPosition))),6.);
        vec3 rock=mix(vec3(.088,.086,.097),vec3(.29,.238,.172),grove);
        vec3 wood=mix(vec3(.021,.059,.052),vec3(.164,.169,.071),grove*grove);
        vec3 base=mix(rock,wood,slope);
        float snow=smoothstep(.49,.95,N.y+.26*grain)*climate.y;
        base=mix(base,vec3(.72,.78,.83),snow*smoothstep(0.,146.,p.y+56.*grove));
        base*=light*(.48+1.86*grain)*mix(vec3(1.),vec3(1.26,.67,.34),float(phase==2.));
        base*=phase==3.?.092:1.;
        float r=length(cameraPosition-p);
        float haze=.22+.53*smoothstep(480.,5600.,r)+.12*smoothstep(80.,360.,p.y);
        haze+=climate.w*.20+climate.z*.32+float(phase==0.)*.19;
        vec3 mist=air*(.89+rim*.24)+float(phase==2.)*vec3(.23,.063,.012)*rim;
        vec3 peak=mix(base,mist,min(.96,haze));
        float veil=smoothstep(0.,46.+.009*r,p.y*(.8+.63*grove));
        gl_FragColor=vec4(mix(air,peak,veil),1.);
      }`
  })
  for(const [k,{name}] of bands.entries()){
    const ridge=new T.Mesh(mountain(k),mat)
    ridge.geometry.deleteAttribute('uv') // woodland uses world coordinates
    viewSelections.add(ridge)
    ridge.onBeforeRender=ridgeRange(ridge.geometry)
    ridge.frustumCulled=false
    ridge.name=name
    scene.add(ridge)
  }
}
