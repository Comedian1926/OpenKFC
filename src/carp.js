import * as T from 'three'
import {meshWriter} from './architecture/mesh.js'
import {place,rng} from './craft.js'
import {bridges,deckY} from './layout.js'

const {sin,cos,PI}=Math
const red=0xb12914,gold=0xf2b34f,ink=0x331814,ivory=0xffedb5
const tau=2*PI
function finishes(){
  const map=new T.TextureLoader().load(new URL('./surfaces/carp-silk.webp',import.meta.url).href)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=T.RepeatWrapping
  map.anisotropy=8
  function light(name,tint,power,texture=null){
    const m=new T.MeshLambertMaterial({name,vertexColors:true,side:T.DoubleSide,map:texture,
      emissive:tint,emissiveMap:texture})
    m.userData.glow=power
    // The gold and ink of the paper filigree must modulate transmitted light too.
    m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;')
    }
    return m
  }
  const wood=new T.MeshStandardMaterial({name:'鱼灯·竹骨',vertexColors:true,roughness:.53,metalness:.21})
  wood.userData.noShadow=true // The silk skin already casts the silhouette.
  return {wood,skin:light('鱼灯·鳞锦',0xffe6bb,.49,map),
    fin:light('鱼灯·描金',0xffb458,.245),lamp:light('鱼灯·绢球',0xffb269,1.005)}
}

// Each transverse hoop carries the same angular UV seam under the belly.
// The left and right flanks read upright when seen from either side.
export function carp(materials=finishes()){
  const m=meshWriter(materials)
  const rings=[.116,.235,.34,.421,.482,.521,.552,.56,.559,.542,.517,.483,.442,.397,.34,.283,.231,.18,.139,.119,.121]
  const body=(i,a,extra=0)=>{
    const t=i/20,r=rings[i]+extra
    return [-1.32+2.15*t,.12-.235*sin(PI*t)+r*cos(a),.36*t*t*t+.755*r*sin(a)]
  }
  const line=(p,q,w=.012,c=gold,layer='detail:wood')=>m.beam(p,q,w,w,c,layer)
  for(let j=0;j<24;j++){
    const a=tau*j/24,b=tau*(j+1)/24
    const v=k=>.506+.488*Math.abs(1-k/12)
    for(let i=0;i<20;i++){
      const x=i/20
      const u=i<5?x:1.15*x-.282
      const y=i<5?.02+.444*Math.abs(1-j/12):v(j)
      const z=i<5?.02+.444*Math.abs(1-(j+1)/12):v(j+1)
      const step=i<5?.05:.0575
      m.quad('skin',0xffffff,body(i,a),body(i,b),body(i+1,b),body(i+1,a),
        [u,y,u,z,u+step,z,u+step,y],.93+.065*sin(a*3))
      if(i%2===1||i===0)line(body(i,a,.006),body(i,b,.006),i===5?.026:.009,i===5?gold:0xad481e)
      if(j%6===0)line(body(i,a,.004),body(i+1,a,.004),.009)
    }
    const rim=t=>[t,.12+.132*cos(a),.36+.103*sin(a)]
    const end=t=>[t,.12+.132*cos(b),.36+.103*sin(b)]
    m.quad('detail:wood',gold,rim(.807),end(.807),end(.839),rim(.839))
    for(const k of [0,20]){
      const center=body(k,0,-rings[k])
      m.quad('fin',red,body(k,k?a:b),body(k,k?b:a),center,center)
    }
  }
  // Gilt-lipped mouth, curling barbels and two raised porcelain eyes.
  for(const s of [-1,1]){
    const whisker=t=>[-1.32-.44*sin(t*2.52),.103-.37*t+.093*sin(t*tau),s*(.068+.31*t)]
    for(let j=0;j<14;j++)line(whisker(j/14),whisker((j+1)/14),.021-.011*j/14,gold,'fin')
    const eye=(a,r,d)=>[-1.019+cos(a)*r-.49*d,.142+sin(a)*r+.13*d,s*(.286+d+.49*r*cos(a)-.13*r*sin(a))]
    const iris=[[.153,-.037,red],[.14,.011,gold],[.118,.018,ink],[.102,.024,ivory],[.071,.03,ink],[0,.036,ink]]
    for(let j=0;j<24;j++){
      const a=tau*j/24,b=tau*(j+1)/24
      for(let i=0;i<iris.length-1;i++){
        const [r,d,c]=iris[i],[R,D]=iris[i+1]
        m.quad('fin',c,eye(a,r,d),eye(b,r,d),eye(b,R,D),eye(a,R,D))
      }
    }
    const dot=(a,b)=>[-1.058+a,.171+b,s*(.306+.49*a-.13*b)]
    for(let j=0;j<10;j++){
      const edge=i=>dot(.016*cos(i*tau/10),.016*sin(i*tau/10))
      const summit=dot(0,0)
      summit[2]+=s*.011
      m.quad('fin',ivory,edge(j),edge(j+1),summit,summit)
    }
  }
  // Fluted silk between fan ribs. The two caudal lobes fold in opposite directions.
  function fan(point,n){
    for(let j=0;j<n;j++)for(let i=0;i<7;i++){
      const a=j/n,b=(j+1)/n,u=i/7,v=(i+1)/7
      const A=point(a,u),B=point(a,v),C=point(b,v),D=point(b,u)
      // Interpolate from the root out to each free silk tip and its rib.
      const axis=B.map((x,k)=>x-A[k])
      const len=axis.reduce((sum,x)=>sum+x*x,0)
      m.hanging(p=>{
        if(p===A||p===D)return u
        if(p===B||p===C)return v
        const t=axis.reduce((sum,x,k)=>sum+x*(p[k]-A[k]),0)/Math.max(.00001,len)
        return u+(v-u)*Math.max(0,Math.min(1,t))
      },.123)
      m.quad('fin',[0xef6a25,0xff9c38,0xffcd65,0xffe9a2,0xffda8a,0xff813c,0xdc3422][i],
        A,B,C,D,undefined,j%2?.84:1)
      if(j%2===0&&(n!==16||i>=2))line(A,B,.01,red)
      if(i===6)line(B,C,.014,gold,'fin')
      if(j===n-1&&(n!==16||i>=2))line(D,C,.014)
      m.hanging()
    }
  }
  for(const s of [-1,1]){
    fan((v,t)=>[.75+t*(.993-.058*v+.099*cos(v*6.283)),.1+s*(.023+.098*v+t*(.022+.756*v)+.2*sin(PI*t)),
      .33+.32*t-.48*t*t+s*.12*t*v+.014*cos(v*PI*16)*t],16)
    fan((v,t)=>[-.73+.12*v+t*(.32+.59*v),-.24-.22*t-.237*t*cos(PI*v),
      s*(.341+t*(.67-.24*v)+.027*t*sin(10*PI*v))],10)
  }
  fan((v,t)=>[-.73+1.13*v+.34*t,.29-.23*v+.45*t*(1-v*.63)+.12*sin(PI*v),.16*v*v+.037*t*cos(14*PI*v)],14)
  return m.finish('汴河·锦鲤灯')
}

function pendant(m,x,y,z,r,cream){
  const top=y-1.08*r
  const pt=(a,i)=>[x+sin(a)*r*(.46+.54*sin(PI*i/10)**.73),top+r*(1-i*.2),z+cos(a)*r*(.46+.54*sin(PI*i/10)**.73)]
  for(let j=0;j<16;j++){
    const a=j*tau/16,b=(j+1)*tau/16
    for(let i=0;i<10;i++){
      const c=i===0||i===9?gold:cream?0xffdf96:0xff5324
      m.quad('lamp',c,pt(a,i+1),pt(b,i+1),pt(b,i),pt(a,i),undefined,i%2?.86:1)
      if(j%2===0)m.beam(pt(a,i),pt(a,i+1),.011,.011,0x873a1a,'detail:wood')
    }
  }
  for(const h of [y-.16*r,y-2.2*r])m.lathe(x,h,z,[[0,0],[r*.54,0],[r*.54,.19*r],[0,.19*r]],0xae7135)
  m.lathe(x,y-3.37*r,z,[[.16*r,0],[.065*r,.78*r],[.17*r,.91*r],[.08*r,1.22*r]],red)
}

export function lanternWalk(town,obstacle,shade,architecture){
  const materials=finishes(),fish=carp(materials)
  materials.post=architecture?.wood??materials.wood
  materials.foot=architecture?.stone??materials.wood
  // Tie the silk to the existing five lamp posts on each side of Hongqiao.
  const bridge=bridges.find(b=>b.x===0)
  const stride=bridge.run/2
  materials.brocade=new T.MeshLambertMaterial({name:'虹桥·锦绸',map:materials.skin.map,
    side:T.DoubleSide,vertexColors:true})
  for(const s of [-1,1]){
    const m=meshWriter(materials)
    for(let n=-2;n<2;n++){
      const a=stride*n, b=a+stride
      const at=(u,t)=>{
        const arc=sin(PI*u),fold=sin(28*PI*u+t*.8)
        const y=deckY(bridge,a)*(1-u)+deckY(bridge,b)*u
        return [s*(bridge.width/2+.01+arc*(.058*fold+.14*t)),y+3.15-.56*arc-t*(.105+.137*arc+.022*fold),a+u*stride]
      }
      m.hanging(([,,z])=>{
        const t=(z-a)/stride
        return Math.min(1,Math.abs(sin(6*PI*t))*1.5)
      },.125)
      for(let i=0;i<48;i++){
        const u=i/48,v=(i+1)/48
        for(let k=0;k<3;k++){
          const c=k/3,d=(k+1)/3
          m.quad('brocade',0xffffff,at(u,d),at(v,d),at(v,c),at(u,c),
            [u*6,.49-d*.477,v*6,.49-c*.477],.87+.11*sin(u*28*PI))
        }
        m.beam(at(u,0),at(v,0),.029,.029,0x89531f)
        m.beam(at(u,1),at(v,1),.016,.016,gold)
      }
      m.hanging()
      for(const t of [.17,.33,.5,.67,.83]){
        const [x,y,z]=at(t,1)
        const reach=s*.091
        m.hanging(y,-1,x,z)
        m.beam([x,y,z],[x+reach,y-.16,z],.028,.028,gold)
        pendant(m,x+reach,y-.16,z,t===.5?.188:.139,t===.33||t===.67)
        m.hanging()
      }
    }
    place(town,m.finish('虹桥·织锦'),0,0,0)
  }
  // Hands of each suspension line meet the top of the same timber poles.
  function span(cx,z,w,h,sag,school,count,tilt){
    const m=meshWriter(materials)
    const wire=x=>[x,h-sag*(1-(x/w)**2),tilt*x]
    for(const s of [-1,1]){
      const x=s*w,d=tilt*x
      // A stone shoe carries the tapered pole. The old fixed-size
      // collars floated several centimetres clear of the upper shaft.
      m.lathe(x,0,d,[[.29,0],[.29,.12],[.274,.15],[.202,.21],[.185,.4],[.166,.44],[.098,.44]],0x928576,'foot')
      m.lathe(x,0,d,[[.121,.405],[.115,.55],[.075,h],[.114,h+.048],[.092,h+.14],[0,h+.33]],0x773c29,'post',12)
      for(const a of [.46,.67,2.88,h-.18]){
        const r=.115-.04*(a-.55)/(h-.55)
        m.lathe(x,a,d,[[r-.005,0],[r+.011,.008],[r+.01,.057],[r-.004,.065]],0x9c713d,'wood',12)
      }
      for(let i=0;i<4;i++){
        const a=h-.107+i*.026
        m.lathe(x,a,d,[[.074,0],[.092,.006],[.093,.017],[.075,.026]],i%2?0x855638:0xad8150,'detail:wood')
      }
      shade(cx+x,z+d,1.27,1.24)
      obstacle(cx+x,z+d,.44,.44,h)
    }
    for(let i=0;i<40;i++)m.beam(wire(w*(i/20-1)),wire(w*((i+1)/20-1)),.031,.031,ink)
    for(let i=0;i<count;i++){
      const x=w*((i+.5)*2/count-1),[,,d]=wire(x)
      const y=wire(x)[1]-.12-(i%3)*.12
      const radius=(i%3===0?.263:.202)
      if(school.some(([u,k])=>Math.abs(x-u)<k*1.84+.16))continue
      m.hanging(wire(x)[1],-1,x,d)
      m.beam(wire(x),[x,y,d],.018,.018,gold)
      pendant(m,x,y,d,radius,i%3===1)
      m.hanging()
    }
    for(const [x,k,a,pitch,drop] of school){
      const [,y,d]=wire(x)
      const o=place(town,fish.clone(),cx+x,y-drop,z+d,a)
      o.rotation.z=pitch
      o.scale.setScalar(k)
      o.updateMatrix()
      for(const anchor of [[-.784,.479,0],[.548,.248,.19]]){
        const q=new T.Vector3(...anchor).applyMatrix4(o.matrix)
        q.x-=cx;q.z-=z
        m.beam(wire(q.x),q.toArray(),.014,.014,0x814126)
      }
    }
    place(town,m.finish('上元·灯索'),cx,0,z)
  }
  span(0,-39.65,5.23,6.52,.72,[[0,1.16,-.22,-.17,1.02]],13,.057)
  span(0,-50.96,5.19,6.78,.61,[[-2.43,.81,PI+.26,.25,1.01],[2.34,.78,.16,-.19,1.12]],13,-.11)
  span(0,-55.58,5.19,7.68,.79,[],15,.065)
  span(-20,-21.05,5.67,5.39,.57,[[-3.47,.64,PI+.21,.19,1.13],[3.47,.66,-.15,-.11,1.03]],15,.02)
  span(0,55.47,5.22,6.48,.72,[[-3.84,.49,PI-.35,-.14,.86],[3.84,.49,.35,.14,.86]],15,-.09)
}

// Drifting lanterns use one instanced envelope and a camera-facing haze pass.
// Each envelope fades in above the rooftops and out before its altitude wraps.
export function skyLights(scene,seed=3039){
  const random=rng(seed)
  const layer=new T.Group()
  layer.name='汴河·祈愿天灯'
  const t={value:0},gain={value:0},seeds=[]
  for(const [x,z,n,span] of [[33,1,78,30],[-56,-6,63,33],[-15,-78,42,38],[97,-39,75,45],[35,64,32,34]]){
    for(let i=0;i<n;i++){
      seeds.push(x+(random()-.5)*span*2,z+(random()-.5)*span,random(),.52+random()*.74)
    }
  }
  const data=new T.InstancedBufferAttribute(new Float32Array(seeds),4)
  const shape=new T.LatheGeometry([[.14,0],[.247,.32],[.249,.514],[.21,.584],[.04,.61],[0,.61]].map(a=>new T.Vector2(...a)),8)
  for(const glow of [false,true]){
    const geo=new T.InstancedBufferGeometry().copy(glow?new T.PlaneGeometry(1,1):shape)
    geo.setAttribute('lantern',data)
    geo.instanceCount=data.count
    const shader=new T.ShaderMaterial({
      uniforms:{t,gain},transparent:true,depthWrite:false,
      blending:glow?T.AdditiveBlending:T.NormalBlending,
      vertexShader:`
        attribute vec4 lantern;
        uniform float t,gain;
        varying float attenuation;
        varying vec2 st;
        void main(){
          float cycle=fract(lantern.z+t*(.005+.003*lantern.w));
          float yaw=lantern.x+.45*t;
          float h=13.+cycle*cycle*54.;
          vec3 p=vec3(lantern.x-12.*cycle+1.9*sin(.34*yaw),h,lantern.y+4.*cycle+.9*sin(.6*yaw));
          vec4 mv=modelViewMatrix*vec4(p,1.);
          float d=length(mv.xyz);
          attenuation=gain*smoothstep(0.,.1,cycle)*(1.-smoothstep(.81,1.,cycle))
            *(.94+.06*sin(9.*yaw))*(1.-smoothstep(110.,222.,d));
          ${glow?'mv.xy+=(position.xy*3.55+vec2(0.,.31))*lantern.w;st=uv;':
          'vec3 q=position; q.x+=.15*q.y*sin(yaw); mv.xyz+=mat3(modelViewMatrix)*q*lantern.w; st=vec2(uv.x,q.y);'}
          gl_Position=projectionMatrix*mv;
        }`,
      fragmentShader:`
        varying float attenuation;
        varying vec2 st;
        void main(){
          ${glow?'float r=length(st-.5);gl_FragColor=vec4(1.,.249,.036,attenuation*.43*exp(-r*10.)*(1.-smoothstep(.28,.5,r)));':
          'vec3 silk=mix(vec3(5.6,2.12,.389),vec3(1.83,.223,.032),smoothstep(.0,.55,st.y));gl_FragColor=vec4(silk,attenuation);'}
        }`
    })
    const mesh=new T.Mesh(geo,shader)
    mesh.frustumCulled=false
    mesh.renderOrder=glow?4:3
    layer.add(mesh)
  }
  scene.add(layer)
  return (time,phase)=>{
    t.value=time
    layer.visible=phase>=2
    gain.value=phase===3?1:.47
  }
}
