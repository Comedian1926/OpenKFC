import {quayTimber} from './gpu/quayFinish.js'
import {finishBankWall} from './capital/bankFinish.js'
import {freightLanding} from './freightLanding.js'
import {boatFittings} from './boatFittings.js'
import {bale} from './boatCargo.js'
import {bianRail} from './architecture/bianRail.js'
import {zhouRail} from './architecture/zhouRail.js'
import {canalMaterials,deckWindow} from './architecture/canalMaterials.js'
import {bianTraffic,grainCarrier} from './capital/bianTraffic.js'
import {rainbow,berths} from './capital/bridgeMarket.js'
import {bridgeLights,wovenLights} from './capital/wovenBridge.js'
import {swimWake} from './swimWake.js'
import {waterRange} from './capital/waterSight.js'
import {waterways} from './capital/terrain.js'
import {centralLamps,floatHull,wharves,keelLength,beamWidth} from './riverFlow.js'
import {riverLights} from './riverLights.js'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {HarbourWater} from './water.js'
import {box, place, v, beam, mat, slab, paint, rng, fabric} from './craft.js'
import {combine} from './market/craft.js'
import {bridges,deckY,BANK} from './layout.js'

const ochre=mat(0xbc8658),timber=mat(0x795039),red=mat(0xad4832),
  stone=mat(0x938570), dark=mat(0x3d322c), rope=mat(0xb48b58)
const gold=new T.MeshStandardMaterial({color:0xba9559,metalness:.29,roughness:.54})
const iron=new T.MeshStandardMaterial({color:0x473e34,metalness:.34,roughness:.72})
const tau=Math.PI*2
function joinery() {
  const rand=rng(287)
  const worn=paint(256,c=>{
    c.fillStyle='#d4c4b2'
    c.fillRect(0,0,256,256)
    for(let i=0;i<2300;i++){
      c.fillStyle=rand()>.42?'#3f301d28':'#ffeac057'
      c.fillRect(rand()*256,rand()*256,.42+rand()*1.6,1+rand()**4*56)
    }
    for(const x of [0,247]){
      for(let k=0;k<141;k++){
        c.fillStyle=rand()>.5?'#ffc97587':'#57342959'
        c.fillRect(x+rand()*8,rand()*256,rand()*3,rand()*26)
      }
    }
  })
  for(const m of [timber,red,ochre,rope]){
    m.name='桥木'
    m.map=worn
  }
  stone.name='岸石'
  const carving=paint(384,c=>{
    c.fillStyle='#592f21'
    c.fillRect(0,0,384,384)
    c.fillStyle='#88432b'
    c.fillRect(4,15,376,354)
    c.strokeStyle='#bf8f50'
    c.lineWidth=6
    c.strokeRect(12,44,360,295)
    c.fillStyle='#443627'
    c.fillRect(19,64,346,257)
    for(const x of [26,271]) {
      c.strokeStyle='#9b6237'
      c.strokeRect(x,88,87,212)
      c.strokeRect(x+14,132,59,122)
    }
    c.beginPath()
    c.moveTo(122,192);c.lineTo(192,74);c.lineTo(262,192);c.lineTo(192,310)
    c.closePath();c.strokeStyle='#c6a974';c.lineWidth=9;c.stroke()
    c.fillStyle='#ad7741'
    c.fillRect(179,145,26,94)
    for(let j=0;j<5800;j++){
      c.fillStyle=rand()>.4?'#28170428':'#ecc18339'
      c.fillRect(rand()*384,rand()*384,rand()*26,rand()*4)
    }
  })
  return new T.MeshStandardMaterial({map:carving,bumpMap:carving,bumpScale:.008,roughness:.86})
}

function lashing(root,x,y,z,radius){
  const points=[]
  for(let k=0;k<=32;k++){
    const angle=k*tau/10
    points.push(v(x+radius*Math.cos(angle),y+.0054*k,z+radius*Math.sin(angle)))
  }
  const line=new T.CatmullRomCurve3(points)
  root.add(new T.Mesh(new T.TubeGeometry(line,32,.022,4,false),rope))
  beam(root,rope,v(x+radius,y,z),v(x+radius,y+.185,z),.026)
}

export function makeBridge(root,bridge,kit,lantern,stoneSpans=false){
  const first=root.children.length
  const {x,width:w,run:r}=bridge
  const zhou=x===0&&bridge.z===0
  const custom=zhou&&stoneSpans
  const rich=x===0||bridge.name==='东埠桥'
  const masonry=x===-82||bridge.name==='金梁桥'
  const pickets=x===82||bridge.name==='东埠桥'
  const stoneDeck=x===0||masonry
  const wood=stoneDeck?kit.brick:kit.plank
  const h=z=>deckY(bridge,bridge.z+z)
  const rand=rng(176)
  const n=rich?96:72
  const deck=deckWindow(x,bridge.z,w,2*r,stoneDeck,stoneDeck?undefined:n)
  const tint=new T.Color(stoneDeck?0xa6a69c:0xa07858)
  for(let i=0;i<n;i++){
    const a=(i/n*2-1)*r,b=((i+1)/n*2-1)*r
    const y1=h(a),y2=h(b)
    const plank=slab(root,wood,x,(y1+y2)/2-.119,(a+b)/2,w,.235,Math.hypot(b-a,y2-y1)-(stoneDeck?0:.008),3.7)
    const {position,uv,normal}=plank.geometry.attributes
    const color=new T.BufferAttribute(new Float32Array(uv.count*3),3)
    for(let j=0;j<uv.count;j++){
      const u=deck.u(position.getX(j)),t=position.getZ(j)>0?b:a
      if(Math.abs(normal.getY(j))>.9)uv.setXY(j,u,deck.v(t))
      else uv.setXY(j,Math.abs(normal.getX(j))>.9?.5+.47*t/r:u,.94+position.getY(j)*.32)
      color.setXYZ(j,tint.r,tint.g,tint.b)
    }
    plank.geometry.setAttribute('color',color)
    plank.rotation.x=-Math.atan2(y2-y1,b-a)
    if(rich)for(const side of [-1,1]){
      for(const gap of [.51,2.92]){
        const nail=box(root,iron,x+side*(w/2-gap)+rand()*.03,(y1+y2)*.5,(a+b)*.5,.039,.019,.04)
        nail.rotation.x=plank.rotation.x
      }
    }
  }
  for(const s of [-1,1]){
    const u=x+s*(w*.5-.11)
    if(zhou)zhouRail(root,kit.brick,u,s,r,h)
    const levels=custom?[]:zhou?[-.48]:rich?[-.48,.105,.43,.96]:[-.48,.37,.93]
    for(const y of levels){
      for(let i=0;i<24;i++){
        const a=(i/12-1)*r,b=((i+1)/12-1)*r
        beam(root,y<0?timber:masonry?stone:y>.8?red:ochre,v(u,h(a)+y,a),v(u,h(b)+y,b),y<0 ? .37 : y<.2 ? .185 : .125,true)
      }
    }
    function standardBay(i,z,y){
      box(root,masonry?stone:timber,u,y+.39,z,.2,1.58,.2)
      box(root,masonry?dark:gold,u,y+1.09,z,.235,.063,.235)
      if(rich&&i%6){
        box(root,iron,u,y+1.132,z,.186,.03,.186)
        box(root,gold,u,y+1.164,z,.091,.038,.091,Math.PI/4)
      }
      if(rich){
        box(root,iron,u,y+.165,z,.248,.23,.248)
        box(root,gold,u,y+.303,z,.224,.033,.224)
        box(root,red,u,y+1.167,z,.27,.097,.27)
        beam(root,gold,v(u,y+1.205,z),v(u,y+1.27,z),.099)
        if(i<12){
          const next=z+r/12,dy=h(next)-y
          const board=box(root,kit.carving,u,y+.274+dy*.5,(z+next)*.5,.104,.228,Math.hypot(dy,r/12)-.126)
          board.rotation.x=-Math.atan2(dy,r/12)
          const mid=(z+next)*.5
          beam(root,dark,v(u,y+.71+dy*.5,mid-.148),v(u,y+.71+dy*.5,mid+.148),.124,true)
          beam(root,gold,v(u-.087,y+.71+dy*.5,mid),v(u+.087,y+.71+dy*.5,mid),.067)
        }
      }
      if(i<12&&masonry){
        const next=z+r/12,dy=h(next)-y
        const panel=box(root,stone,u,y+.466+dy/2,(z+next)/2,.154,.495,Math.hypot(r/12,dy)-.13)
        panel.rotation.x=-Math.atan2(dy,r/12)
        beam(root,dark,v(u,y+.72,z),v(u,h(next)+.72,next),.096,true)
      }else if(i<12&&pickets){
        for(const f of [.33,.67]){
          const t=z+r*f/12
          box(root,rich?red:timber,u,h(t)+(rich?.69:.65),t,.081,rich?.52:.57,.081)
        }
      }else if(i<12){
        for(const a of [1,-1])
          beam(root,red,v(u,y+(rich ? .705 : .65)+.23*a,z),v(u,h(z+r/12)+(rich ? .705 : .65)-.23*a,z+r/12),.057,true)
      }
    }
    for(let i=-12;i<=12;i++){
      const z=r*i/12,y=h(z)
      if(!zhou)standardBay(i,z,y)
      else if(!custom)box(root,timber,u,y-.28,z,.2,.24,.2)
      if(i%6===0&&rich){
        const p=u+s*.12
        box(root,timber,p,y+2,z,.153,4.3,.153)
        box(root,red,p,y+4.1,z,.38,.18,.38)
        for(const rise of [4.03,4.165])box(root,gold,p,y+rise,z,.393,.022,.393)
        for(const a of [-1,1]){
          box(root,gold,p+.191*a,y+4.102,z,.023,.067,.063)
          box(root,gold,p,y+4.102,z+.191*a,.063,.067,.023)
        }
        box(root,gold,p,y+4.22,z,.23,.1,.23)
        lashing(root,p,y+1.35,z,.114)
        lashing(root,p,y+3.456,z,.114)
        for(const dy of [1.306,3.248,3.905])box(root,iron,p,y+dy,z,.19,.075,.19)
        beam(root,gold,v(p,y+4.278,z),v(p,y+4.487,z),.071)
        box(root,red,p,y+3.863,z,.154,.08,1.996)
        for(const k of [-1,1])beam(root,gold,v(p,y+3.87,z+k*.92),v(p,y+3.977,z+k*1.08),.066,true)
        for(const dir of [-1,1]){
          box(root,ochre,p,y+3.75,z+dir*.38,.12,.113,1.1)
          beam(root,timber,v(p,y+3.23,z),v(p,y+3.75,z+dir*.53),.08,true)
          const l=place(root,lantern(i===0?2:Math.abs(i)===6?0:1),p,y+3.7,z+dir*.79)
          l.scale.multiplyScalar(1.28)
        }
      }
    }
    if(custom)continue
    // Interlocking bow timbers span the water without intermediate piers.
    for(let k=-5;k<5;k++){
      const z0=r*k/5,z1=r*(k+1)/5,z2=r*(k+2)/5
      beam(root,ochre,v(u-s*.12,h(z0)-.76,z0),v(u-s*.12,h(z1)-.76,z1),.37,true)
      if(k<4) beam(root,timber,v(u-s*.5,h(z0)-.55,z0),v(u-s*.5,h(z2)-.55,z2),.43,true)
      if(s===1)box(root,red,x,h(z0)-.59,z0,w+.79,.32,.34)
      box(root,rich?gold:stone,u+s*.52,h(z0)-.59,z0,.17,.23,.23)
    }
  }
  // The three central bridges straddle the Z cell boundary. Keep repeated
  // hardware and beams on one crossing together, separate from bank props.
  // Leave the individually shaded deck boards and lantern assemblies alone.
  if(bridge.z===0){
    const cell='bridge:'+x
    for(let i=first;i<root.children.length;i++){
      const o=root.children[i]
      if(!o.isMesh||o.geometry.type!=='BoxGeometry')continue
      if(o.material===timber||o.material===ochre||o.material===red||
         o.material===stone||o.material===gold||o.material===iron||o.material===dark)
        o.userData.bridgeCell=cell
    }
  }
}

export function makeBoat(kit,market,large,variant,mooring,underway=false){
  const freight=variant===6 || variant===7
  const trim=variant%3===0?red:variant%3===1?kit.indigo:dark
  const model=new T.Group()
  const len=keelLength(large), w=beamWidth(large)
  function cable(a,b,sag=.15){
    const at=t=>a.clone().lerp(b,t).add(v(0,-4*t*(1-t)*sag,0))
    for(let j=0;j<5;j++)beam(model,rope,at(j*.2),at((j+1)*.2),.031,true)
  }
  const hull=(u,v)=>{
    const x=u*2-1
    return [x*len/2,.32+x*x*.73-v*.92,w*(.94-.63*x**4)*(1-.23*v)]
  }
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const side=fabric(model,kit.hull||(i%2?timber:ochre),16,1,(u,t)=>{
        const [x,y,z]=hull(u,(i+t)*.2)
        return [x,y,z*s]
      })
      side.material.side=T.DoubleSide
    }
    for(let i=0;i<16;i++){
      const a=hull(i/16,0),b=hull((i+1)/16,0)
      beam(model,trim,v(a[0],a[1],s*a[2]),v(b[0],b[1],s*b[2]),.119,true)
      beam(model,ochre,v(a[0],a[1]+.073,s*a[2]),v(b[0],b[1]+.073,s*b[2]),.036,true)
      if(i%3===1){
        const q=hull(i/16,.51)
        beam(model,dark,v(a[0],a[1]+.08,s*a[2]),v(q[0],q[1],s*q[2]),.077,true)
      }
    }
    box(model,timber,s*len/2,.41,0,.108,1.19,w*.619)
    const x=s*len/2
    beam(model,trim,v(x,.24,0),v(x+s*.246,1.27,0),.164,true)
    box(model,gold,x+s*.235,1.232,0,.216,.074,.264)
    for(const i of [-1,1])beam(model,dark,v(x+.054*s,.94,i*w*.275),v(x+s*.19,1.187,0),.062,true)
  }
  fabric(model,kit.plank,16,1,(u,t)=>{
    const [x,y,z]=hull(u,.072)
    return [x,y,z*(t*2-1)]
  })
  kit.plank.side=T.DoubleSide
  // Split bamboo canopy and wicker transverse ribs.
  const cabin=large?-2.55:-.62
  const open=freight||variant===3
  const hood=(u,t)=>[cabin+(u-.5)*3.88,.42+Math.sin(t*Math.PI)*1.72,Math.cos(t*Math.PI)*w*.83]
  if(open){
    const awning=(u,t)=>[cabin+(u-.5)*4.42,1.98+.235*Math.sin(t*Math.PI)-.146*Math.sin(Math.PI*u),w*(t-.5)*1.81]
    fabric(model,variant===3?kit.indigo:kit.sail,8,9,awning,(u,t)=>Math.sin(Math.PI*u)*Math.sin(Math.PI*t),.25)
    for(const s of [-1,1]){
      const x=cabin+1.908*s
      for(const dir of [-1,1])beam(model,ochre,v(x,.32,w*dir*.76),v(x,2.05,w*dir*.76),.092,true)
      beam(model,timber,v(x,1.957,-w*.9),v(x,1.957,w*.9),.088,true)
    }
  } else {
    fabric(model,kit.canopy,8,16,hood,(u,t)=>Math.abs(Math.sin(4*Math.PI*u))*Math.sin(Math.PI*t),.092)
    for(let k=0;k<5;k++)for(let j=0;j<12;j++)
      beam(model,timber,v(...hood(k/4,j/12)),v(...hood(k/4,(j+1)/12)),.07,true)
    box(model,timber,cabin-1.91,.89,0,.12,1.21,w*1.34)
  }
  for(const s of [-1,1]){
    beam(model,timber,v(cabin+1.97,.3,s*w*.83),v(cabin+1.97,2.07,s*w*.83),.061)
    place(model,market.lantern(variant%3),cabin+1.97,2.04,s*w*.83).scale.multiplyScalar(.76)
  }
  const prow=len*.34
  beam(model,ochre,v(prow,.53,-.72),v(prow,2.4,-.72),.05)
  beam(model,timber,v(prow,2.36,-.72),v(prow+.66,2.36,-.72),.05)
  place(model,market.lantern(),prow+.52,2.36,-.72).scale.multiplyScalar(.69)
  if(large || variant===1){
    const count=large?4:1
    for(let i=0;i<count;i++){
      const x=large?1.74+.88*(i%2):1.94,z=large?(i>1?-.51:.51):.239
      const y=.27+.73*(x*2/len)**2
      const h=i===2?1.018:.683
      // Keep square chests on passenger boats. Freight gets tied loads,
      // with the taller stack on the inboard side of the mast.
      if(kit.wrapBale&&(freight||variant===1||variant===2&&i%2===0||variant===0&&i>=2)){
        const wrap=variant===7&&i>1?kit.indigo:kit.baleCloth
        kit.wrapBale(model,wrap,i%2?dark:timber,x,y,z,h-.11*((i+variant)%2),variant*4+i)
        continue
      }
      box(model,kit.canopy,x,y+h*.5,z,.787,h,.865)
      for(const dx of [-.245,.245]) box(model,i%2?dark:timber,x+dx,y+h*.5,z,.041,h+.023,.891)
    }
  }
  if(mooring){
    const s=Math.sign(mooring.z)
    const chock=v(mooring.x>0?len*.33:-len*.33,.73,s*w*.81)
    box(model,timber,chock.x,.647,chock.z,.179,.596,.179)
    cable(chock,mooring,.211)
  }
  if(large){
    const reefed=variant===7||variant===5
    const height=reefed?6.67:variant===6?8.36:11.9
    const scale=(height-2.12)/9.78
    beam(model,timber,v(.75,.25,0),v(.75,height,0),.117)
    const sail=(u,t)=>[-1.22+u*(5.41-1.1*t)+.95*t,2.25+scale*(t*(7.2+1.56*u)+u*.46),
      Math.sin(u*3.14)*.95+(variant%2 ? .88 : -.52)*(u-.5)+.115*Math.sin(t*16*Math.PI)]
    const cotton=variant===6 || variant===4?kit.russet:kit.sail
    fabric(model,cotton,12,32,sail,(u,t)=>Math.sin(Math.PI*u)*Math.abs(Math.sin(8*Math.PI*t)),.38)
    for(let j=0;j<=8;j++)
      for(let i=0;i<6;i++)beam(model,ochre,v(...sail(i/6,j/8)),v(...sail((i+1)/6,j/8)),.055,true)
    for(const s of [-1,1]){
      cable(v(.75,height-.61,0),v(s*5.81,.915,-.69),.18)
      cable(v(...sail((s+1)/2,1)),v(.75,height-.075,0),.055)
      const edge=t=>v(...sail((s+1)/2,t))
      for(let j=0;j<8;j++)beam(model,trim,edge(j/8),edge((j+1)/8),.079,true)
    }
    fabric(model,variant===4?kit.indigo:kit.flag,12,3,(u,t)=>[.75-2.788*u,height-.094-t*(.719-.43*u)-u*.39,.285*Math.sin(6*u+.32*t)],u=>u,1.98)
  }else if(!underway){
    beam(model,ochre,v(-2.78,.76,.61),v(-4.75,.04,2.55),.042)
  }
  // A grip and three copper bindings at the base of the mast. Use hemp
  // hoops and a wooden gunwale for the two ends of the covered scull.
  if(large){
    for(const y of [.472,.731,1.643])lashing(model,.75,y,0,.096)
  }
  if(!open){
    for(const end of [0,1]){
      const t=end?.986:.014
      for(let k=0;k<20;k++){
        const rim=q=>{const p=v(...hood(t,q));p.y+=.047*Math.sin(Math.PI*q);p.z*=1.023;return p}
        beam(model,rope,rim(k/20),rim((k+1)/20),.034)
      }
    }
  }
  return combine(model,kit.boatPalette)
}

export function river(scene,root,kit,market,low,materials,junk,customBridge=false,stoneSpans=false){
  const ferryLights=customBridge?wovenLights:bridgeLights
  const water=HarbourWater.create(T,Reflector,{size:365,segments:low?406:692,level:-1.09,
    mirrorWidth:low?512:1024,mirrorHeight:low?288:576})
  water.swimWake=swimWake()
  waterways(water.mesh,low)
  water.mesh.material.uniforms.mirrorRange.value=waterRange
  water.setWeather(.34,0)
  scene.add(water.mesh)
  const drift=riverLights(scene,water)
  // Do not redraw the entire skyline for stationary ripples.
  const reflect=water.mesh.onBeforeRender
  const lastMatrix=new T.Matrix4(),lastProj=new T.Matrix4()
  const previousEye=new T.Vector3(),previousTurn=new T.Quaternion()
  let last=-Infinity
  water.mesh.onBeforeRender=function(renderer,s,c){
    if(this.userData.skyOnly)return
    const t=performance.now()
    // The previous reflection matrix still projects the moving surface.
    // Reuse it for short steps away from the water on low-power devices.
    if(low&&!this.forceUpdate&&Math.abs(c.position.z)>27&&t-last<100&&
       c.projectionMatrix.equals(lastProj)&&c.position.distanceToSquared(previousEye)<.8&&
       c.quaternion.angleTo(previousTurn)<.045)return
    if(!this.forceUpdate && t-last<(low?900:230) && c.matrixWorld.equals(lastMatrix) && c.projectionMatrix.equals(lastProj))return
    const layers=this.getReflectionCamera(c).layers
    layers.set(0)
    layers.enable(2)
    reflect.call(this,renderer,s,c)
    previousEye.copy(c.position);previousTurn.copy(c.quaternion)
    lastMatrix.copy(c.matrixWorld);lastProj.copy(c.projectionMatrix);last=t
  }
  kit.carving=joinery()
  // The three unpainted finishes share one worn texture. Keep red rails, sails,
  // cabin paper, moving lanterns and the double-sided hull independent.
  const boards=timber.clone()
  boards.color.set(0xffffff)
  boards.vertexColors=true
  kit.wrapBale=bale
  kit.boatPalette=new Map([timber,ochre,rope].map(m=>[m,boards]))
  const unpainted=(source,name,tint)=>{
    const m=source.clone()
    m.name=name
    m.vertexColors=false
    m.color.set(tint)
    return m
  }
  kit.baleCloth=unpainted(materials.twill,'船货·麻包',0xd2b186)
  const pileWood=unpainted(materials.elm,'系船桩',0xcdb6a4)
  const decking=unpainted(materials.elm,'埠头木板',0xe6d4bc)
  kit.hull=unpainted(materials.elm,'船板',0xd2ac8c)
  // Box UVs on vertical piles and crosswise planks both need the fibre
  // along V. Preserve the unrotated grain on the longitudinal hull strakes.
  for(const m of [pileWood,decking])for(const key of ['map','normalMap']){
    if(!m[key])continue
    m[key]=m[key].clone()
    m[key].rotation=Math.PI/2
    m[key].repeat.set(1,m===pileWood?.245:.351)
    m[key].needsUpdate=true
  }
  quayTimber(pileWood)
  freightLanding(root,decking,pileWood,iron)
  const paving=canalMaterials(materials)
  const bridgeKit={brick:paving.stone,plank:paving.wood,carving:kit.carving}
  for(const b of bridges)if(b!==rainbow)makeBridge(b.z?place(root,new T.Group(),0,0,b.z):root,b,bridgeKit,market.lantern,stoneSpans)
  for(const s of [-1,1]){
    finishBankWall(slab(root,kit.brick,0,-1.22,s*(BANK+.4),280,2.34,.8,5))
    bianRail(root,paving.stone,bridges,s)
    for(const p of wharves){
      const grain=rng(597+Math.round(p*11+s))
      for(let j=0;j<36;j++){
        const x=p+(j-18)*.34
        const plank=box(root,decking,x,-.23+grain()*.009,s*12.6,.332,.32,3.38+grain()*.043)
        plank.geometry=plank.geometry.clone()
        const uv=plank.geometry.attributes.uv
        const shift=grain(),cross=grain()
        for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+shift,uv.getY(i)+cross)
        // Non-repeating ends, using the same material and shadow batch.
        plank.rotation.y=(j%3?0:Math.PI)+.002*(grain()-.5)
        for(const z of [11.33,13.829])box(root,iron,x+.084,-.063,s*z,.036,.02,.036)
      }
      for(let j=-3;j<=3;j++){
        box(root,pileWood,p+j*2,-.78,s*11.14,.24,2.25,.24)
        if(!j||Math.abs(j)===3)lashing(root,p+j*2,.034,s*11.14,.168)
        box(root,iron,p+j*2,-.777,s*11.14,.258,.086,.258)
        box(root,ochre,p+j*2,.255,s*11.14,.28,.091,.28)
      }
    }
  }
  const pattern=(base,sail)=>mat(base,{side:T.DoubleSide,map:paint(256,(ctx)=>{
    const rand=rng(1389)
    ctx.fillStyle='#efdbc1';ctx.fillRect(0,0,256,256)
    if(sail){
      for(let x=0;x<256;x+=64){
        ctx.fillStyle='#7a431c28'
        ctx.fillRect(x,0,1.2,256)
        ctx.fillStyle='#ffffe466'
        ctx.fillRect(x+1.6,0,1.45,256)
        for(let y=0;y<256;y+=32){
          ctx.fillStyle=rand()>.5?'#fff0ce25':'#64290c0d'
          ctx.fillRect(x+2,y,61,31)
        }
      }
    }
    for(let i=0;i<1450;i++){
      ctx.fillStyle=rand()>.5?'#faebc81f':'#2c1a1021'
      ctx.fillRect(rand()*256,rand()*256,sail ? .76 : rand()*60,sail?rand()*11:1.6)
    }
    for(let i=0;i<256;i+=sail?32:6){
      ctx.fillStyle='#50362266';ctx.fillRect(0,i,256,1)
    }
  })})
  kit.canopy=unpainted(materials.twill,'船篷·箬席',0xeacb9d);kit.sail=pattern(0xffdda0,true)
  kit.flag=pattern(0xb63b28,true)
  kit.indigo=pattern(0x496674,false)
  kit.russet=pattern(0xb26343,true)
  // Keep the animated scull last. Its course is clear between the wharves.
  const boats=[[-47,8.4,1,.038],[-20,-8,0,.21],[30,-8.1,1,-.075],[57,7.8,0,.32],
    [-104,9.2,1,0],[110,-7,1,Math.PI],[-65,10.12,1,-.07],[53,-10.25,1,Math.PI+.038],
    [0,2,0,0]].map(([x,z,big,a],i)=>{
    let mooring
    if(i===0 || i===2 || i===6 || i===7){
      const px=i===0?-43:i===2?34:x+5,pz=Math.sign(z)*(i<3?11.14:13.1)
      if(i>=6)box(root,timber,px,-.79,pz,.255,2.37,.259)
      mooring=v(px-x,1.163,pz-z).applyAxisAngle(v(0,1,0),-a)
    }
    const obj=place(scene,makeBoat(kit,market,big,i,mooring,i===8),x,-1,z,a)
    obj.userData.halfLength=keelLength(big)/2
    obj.userData.large=big
    obj.traverse(o=>{o.castShadow=false})
    return obj
  })
  if(junk){
    const hull=new T.Group()
    hull.name='汴水·席帆貨船'
    junk.rotation.y=Math.PI/2
    junk.position.y=-.58
    hull.add(junk)
    hull.position.set(-44.5,-1.09,-7.72)
    hull.userData.halfLength=6.24
    hull.userData.large=true
    scene.add(hull)
    boats.splice(boats.length-1,0,hull)
  }
  // The two reaches never fit in the reflection frustum together. Share
  // the hull and light slots, including the wake on the last moving boat.
  const east=[makeBoat(kit,market,true,6,v(4.28,1.163,2.94))]
  east[0].position.set(rainbow.x-19,-1,rainbow.z+7.85)
  east[0].userData={large:true,halfLength:keelLength(true)/2}
  east[0].name='虹桥·粮船'
  for(const {x,z,large,variant,line} of berths){
    const boat=makeBoat(kit,market,large,variant,v(...line))
    boat.position.set(rainbow.x+x,-1,rainbow.z+z)
    boat.userData={large,halfLength:keelLength(large)/2}
    boat.name=large?'虹桥·卸货船':'虹桥·渡船'
    east.push(boat)
  }
  east.forEach(o=>{
    o.visible=false
    o.traverse(mesh=>{mesh.castShadow=false})
    scene.add(o)
  })
  const scull=boats.pop()
  const ferry=variant=>{
    const o=makeBoat(kit,market,false,variant,null,true)
    o.userData={large:false,halfLength:keelLength(false)/2}
    return o
  }
  const traffic=bianTraffic(scene,water,[scull,grainCarrier(materials),ferry(3),ferry(1)],low)
  const cullFittings=boatFittings([...boats,...east,...traffic.boats],market.lampTrim)
  return {water,traffic,cullFittings,update(t,position){
    water.setTime(t)
    drift(t)
    const atFerry=position&&Math.hypot(position.x-rainbow.x,position.z-rainbow.z)<550
    const active=atFerry?east:boats
    const {nearest:scull,speed,passing}=traffic.update(t,position)
    for(const o of east)o.visible=!!atFerry&&Math.hypot(position.x-o.position.x,position.z-o.position.z)<(low?147:223)
    if(scull&&speed>0)water.trackStern(scull.position.x-scull.userData.halfLength*Math.cos(scull.rotation.y),scull.position.z+scull.userData.halfLength*Math.sin(scull.rotation.y))
    else water.clearWake()
    for(const o of active)floatHull(o,water,o.userData.large)
    const {shuttle}=traffic
    const hulls=atFerry&&shuttle.visible?[...active,shuttle]:active
    water.setHulls(scull?[...hulls,scull]:hulls)
    const u=water.mesh.material.uniforms
    if(u.lampCount.value===8){
      const emitters=atFerry?ferryLights:centralLamps
      for(let i=0;i<6;i++)u.lamps.value[i].set(...emitters[i],.232)
      if(!scull||scull.userData.large){
        for(let i=6;i<8;i++)u.lamps.value[i].set(0,0,0,0)
        return passing
      }
      scull.updateMatrix()
      for(const side of [-1,1]){
        const light=u.lamps.value[side<0?6:7]
        light.set(1.35,1.635,side*1.18*.83,1).applyMatrix4(scull.matrix)
        light.w=.143
      }
    }
    return passing
  }}
}
