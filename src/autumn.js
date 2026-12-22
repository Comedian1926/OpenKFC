import * as T from 'three'
import {rng,paint} from './craft.js'

// Kitchen smoke rises and thins with distance. All the drifting veils share
// a single transparent draw, including the steam at the tea stalls.
export function autumn(scene,buildings,weather){
  const rand=rng(9344)
  const sprites=[]
  for(const b of buildings){
    if((b.kind==='shop'||b.kind==='house')&&rand()<.23){
      sprites.push([b.x+b.w*.29,b.floors*4+1.15,b.z-.54,1])
    }
  }
  sprites.push([14,1.36,22.15,.35],[17,1.32,17.36,.35],
    [46,1.23,22.15,.37],[-11,1.29,-21.95,.36],[-5,1.13,-65,.33],[5,1.13,-65,.33])
  for(const side of [-1,1])sprites.push([47+side*3.58,1.6,-45.29,.42])
  for(const b of buildings){
    if(!b.south)continue
    if(b.sign==='五味斋'){
      const x=b.x+b.w/2
      // Two trails escape the open basket, one from under the pot lid.
      sprites.push([x+1.15,1.50,b.z+1.87,.155],[x+1.16,1.51,b.z+2.13,.13],
        [x+1.28,1.48,b.z+3.42,.118],[x+1.83,.9,b.z-1.12,.079],[x+1.94,.9,b.z-2.16,.068])
    }
    if(b.sign==='同春堂')sprites.push([b.x-b.w/2-1.1,1.15,b.z+2.49,.126],[b.x-b.w/2-1.247,.88,b.z+1.68,.058])
    if(b.sign==='梨香斋')sprites.push([b.x-b.w/2-1.17,.992,b.z-2.83,.125])
  }
  // Stack chimneys behind the nearest ridges and vary their ascent rate.
  for(const s of [-1,1]){
    sprites.push([s*8.34,5.03,s*(118.8+.68*s),.91],[-s*8.34,9.04,s*(118.8-.68*s),1.26])
  }
  sprites.push([-4.823,1.021,69.34,.104],[-4.82,1.031,85.69,.086])
  const map=paint(128,(ctx,N)=>{
    ctx.translate(N/2,N/2)
    for(let i=0;i<139;i++){
      const phi=rand()*Math.PI*2,len=rand()**.78*N*.32,x=len*Math.cos(phi),y=len*Math.sin(phi)
      const r=rand()*15+7
      const g=ctx.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,'#ffffff49');g.addColorStop(1,'#ffffff00')
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
    }
  })
  const data=[]
  for(const [x,y,z,s] of sprites){
    // Close steam is a continuous plume. Keep distant chimney puffs cheap.
    const count=s<.2?1:9
    for(let k=0;k<count;k++)data.push(x,y,z,s,rand(),k/count)
  }
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  const attrs=new T.InstancedInterleavedBuffer(new Float32Array(data),6)
  geo.setAttribute('anchor',new T.InterleavedBufferAttribute(attrs,4,0))
  geo.setAttribute('seed',new T.InterleavedBufferAttribute(attrs,2,4))
  geo.instanceCount=data.length/6
  const uniforms={gust:weather?.windTravel??{value:0},climate:weather?.climate??{value:new T.Vector4()},time:{value:0},tint:{value:new T.Color()},soft:{value:map}}
  const smoke=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms,depthWrite:false,transparent:true,
    vertexShader:`
      attribute vec4 anchor;
      attribute vec2 seed;
      uniform float time,gust;
      uniform vec4 climate;
      varying vec2 st;
      varying float fade;
      varying float plume;
      void main(){
        float size=anchor.w;
        plume=size<.2?seed.x+1.:0.;
        st=uv;
        if(plume>0.){
          vec4 mv=modelViewMatrix*vec4(anchor.xyz+vec3(-(.72+climate.x*.96)*size*uv.y*uv.y,5.7*size*uv.y,0.),1.);
          mv.x+=position.x*size*4.2;
          fade=smoothstep(.15,1.,-mv.z)*(1.-smoothstep(12.,31.,-mv.z));
          gl_Position=projectionMatrix*mv;
          return;
        }
        float h=fract(seed.y+.091*time/size+.18*seed.x);
        vec3 p=anchor.xyz;
        p.y+=h*size*9.;
        p.x-=size*(h*h*(5.7+3.1*climate.x)+h*sin(gust*.9+seed.y*6.28));
        p.z+=size*(seed.x-.5)*h*3.;
        vec4 mv=modelViewMatrix*vec4(p,1.);
        float a=gust*.21+seed.x*9.;
        fade=sin(3.14159*h)*.121*(1.-smoothstep(85.,158.,-mv.z))*smoothstep(.7,3.,-mv.z);
        mv.xy+=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*size*(2.+h*5.);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      uniform sampler2D soft;
      uniform vec3 tint;
      varying vec2 st;
      varying float fade;
      varying float plume;
      uniform float time,gust;
      uniform vec4 climate;
      void main(){
        if(plume==0.){
          vec2 xy=st-.5;
          float edge=1.-smoothstep(.064,.245,dot(xy,xy));
          float tendril=texture2D(soft,st*1.73+vec2(-.057,.021)*gust).a;
          gl_FragColor=vec4(tint,texture2D(soft,st).a*fade*edge*(.53+.84*tendril));
          return;
        }
        float t=time*(.33+.09*plume);
        float h=st.y;
        vec2 flow=vec2(st.x*2.2+plume*7.,(h-t)*1.7);
        float curl=texture2D(soft,flow*.8).a-.43;
        float x=st.x-.5-(.035+.16*h)*sin(9.*h-5.*t+plume*13.)-curl*h*.14;
        float spread=.069+.17*h;
        float wisp=texture2D(soft,flow+vec2(curl*.12,.03*cos(t))).a;
        float body=exp(-x*x/(spread*spread));
        float vapor=smoothstep(0.,.09,h)*(1.-smoothstep(.18,1.,h));
        float eddy=texture2D(soft,flow*1.87+vec2(.18*curl+.047*gust,h*.24)).a;
        float thread=(x+(.032+.09*h)*sin(16.*h-4.3*t+plume)+curl*.08)/(.032+.069*h);
        float strand=exp(-thread*thread);
        float alpha=vapor*(body*(.06+.156*wisp)+strand*(.135+.24*eddy))
          *(.72+.66*eddy)*(1.-smoothstep(.35,.5,abs(st.x-.5)));
        gl_FragColor=vec4(tint,alpha*fade);
      }
    `
  }))
  smoke.frustumCulled=false
  smoke.layers.set(1)
  scene.add(smoke)
  // Fan, central split and a narrow petiole, shared by all airborne leaves.
  const leaf=new T.BufferGeometry()
  const vertices=[-.002,-.073,0,.002,-.073,0,-.003,-.019,0,.003,-.019,0]
  const triangles=[0,1,2,2,1,3]
  for(let j=-5;j<=5;j++){
    const a=j*.195,r=j===0?.047:.079+.004*Math.sin(j*13.57)
    vertices.push(r*Math.sin(a),r*Math.cos(a)-.019,.012*Math.sin(a*2)+.005*(j%2))
    if(j>-5)triangles.push(j<=0?2:3,j+9,j+8)
    if(!j)triangles.push(2,3,9)
  }
  leaf.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  leaf.setIndex(triangles)
  leaf.computeVertexNormals()
  const leaves=new T.InstancedMesh(leaf,new T.MeshLambertMaterial({side:T.DoubleSide}),112)
  const points=[[-28,-21],[7.45,-37],[-7.4,-37],[7.4,40],[-7.4,40],[-48,24],[-51,-47],[-75,-47],[54,22],[-54,22],[11,22],[-31,27]]
  const root=new T.Object3D()
  const seeds=Array.from({length:leaves.count},(_,i)=>{
    leaves.setColorAt(i,new T.Color([0xbe7128,0xf4bf4b,0xc28635,0x996128][i%4]))
    return [...points[i%points.length],rand()*12,rand()*8+6,rand()*5-2.5]
  })
  leaves.layers.set(1);leaves.frustumCulled=false
  scene.add(leaves)
  return (t,phase)=>{
    uniforms.time.value=t
    uniforms.tint.value.set([0xc5c5bd,0xd9dbde,0xf3d9bd,0x8c8a88][phase])
    const year=weather?.year?.weights
    const fall=year?Math.max(0,1-year.x-year.y-year.z):1
    leaves.visible=fall>.01
    if(!leaves.visible)return
    seeds.forEach(([x,z,offset,period,d],i)=>{
      const a=t+offset,h=(a%period)/period
      root.position.set(x+Math.cos(a*1.28)+d-h*5,(1-h)*10,z+d+Math.sin(a*1.56))
      root.rotation.set(a*3.74,a*2.2,Math.sin(a*1.4)*1.2)
      root.scale.setScalar(fall*Math.min(1,h*14,(1-h)*20))
      root.updateMatrix()
      leaves.setMatrixAt(i,root.matrix)
    })
    leaves.instanceMatrix.needsUpdate=true
  }
}
