import {Group,InstancedMesh,Matrix4,Sphere,Vector3} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {scullingKit} from './boatman.js'
import {sack} from './quayRooms.js'

const oak=0x7e4930,tar=0x432e23,elm=0xab7443,pine=0x355556,cord=0xe0bc77
const sides=[-1,1],deck=.105,pivot=1.6
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// Square sculling stern, flat floor, nearly vertical hold sides and a
// rising spoon bow. Keep the three empty cradles readable on the return.
function lighter(art,fine){
  const m=meshWriter(art)
  const stations=[[-2.56,-.15,.36,.54],[-1.86,-.34,.42,.76],[-.82,-.38,.49,.875],
    [1.54,-.38,.49,.875],[2.17,-.29,.55,.77],[2.68,-.07,.68,.54],[3.21,.37,.91,.28]]
  const plank=([x,y,h,w],s,f)=>[x,y+(h-y)*f,s*w*(.8+.2*f)]
  const floor=(p,s)=>plank(p,s,(Math.max(deck,p[1]+.1)-p[1])/(p[2]-p[1]))
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    m.quad('wood',i%2?elm:oak,floor(a,1),floor(b,1),floor(b,-1),floor(a,-1))
    m.quad('wood',tar,plank(a,-1,0),plank(b,-1,0),plank(b,1,0),plank(a,1,0))
    for(const s of sides){
      const l=s>0?a:b,r=s>0?b:a
      for(const [f,g,col] of [[0,.49,tar],[.49,.8,oak],[.8,.95,pine],[.95,1,elm]])
        m.quad('wood',col,plank(l,s,f),plank(r,s,f),plank(r,s,g),plank(l,s,g))
      m.quad('wood',oak,floor(r,s),floor(l,s),plank(l,s,1),plank(r,s,1))
      m.beam(plank(l,s,1),plank(r,s,1),.076,.074,tar)
      if(fine){
        m.beam(plank(l,s,.8),plank(r,s,.8),.042,.034,cord)
        m.beam(plank(l,s,.54),plank(r,s,.54),.052,.042,tar)
        m.beam(floor(b,s),plank(b,s,1),.059,.081,tar)
      }
    }
  }
  for(const s of sides){
    const p=s<0?stations[0]:stations.at(-1)
    m.quad('wood',oak,plank(p,s,0),plank(p,-s,0),plank(p,-s,1),plank(p,s,1))
    m.quad('wood',pine,floor(p,-s),floor(p,s),plank(p,s,1),plank(p,-s,1))
    m.box(p[0],p[2],0,.09,.09,2*p[3]+.05,tar)
    m.box(.32,.374,s*.717,2.39,.096,.092,elm)
    m.box(-.83,.433,s*.63,.13,.67,.139,tar)
    m.box(-.83,.751,s*.63,.28,.076,.14,elm)
    if(fine)for(let j=0;j<4;j++)m.lathe(-.83,.545+j*.041,s*.63,[[.11,0],[.108,.039]],cord,'reed',9)
    for(let i=0;i<4;i++){
      const x=-.706+.71*i
      m.box(x,.29,s*.691,.077,.374,.087,tar)
      if(s>0)m.box(x,.173,0,.052,.139,1.38,oak)
    }
  }
  // Low woven hood over the dry forelocker, open to the hatch.
  const rib=(x,t)=>[x,.51+.57*Math.sin(t),(.808-.267*(x-1.78))*Math.cos(t)]
  const n=fine?12:6
  for(let j=0;j<n;j++){
    const a=j*Math.PI/n,b=(j+1)*Math.PI/n
    m.quad('loom',0xd3ac6f,rib(1.78,a),rib(2.61,a),rib(2.61,b),rib(1.78,b))
    m.quad('loom',oak,rib(2.61,a),rib(1.78,a),rib(1.78,b),rib(2.61,b))
    for(const x of fine?[1.78,2.05,2.34,2.61]:[1.78,2.61])m.beam(rib(x,a),rib(x,b),.047,.052,tar)
  }
  m.box(2.19,.505,0,.91,.082,1.19,oak)
  m.box(2.78,.84,-.22,.091,.91,.091,tar)
  silkLamp(m,2.78,1.263,.23,.53)
  m.box(pivot,.748,0,.201,1.29,.211,tar)
  for(const s of sides)m.beam([pivot,.105,s*.61],[pivot,.91,0],.092,.094,elm)
  return m.finish('五丈河·青舷浅底船')
}

// One instanced load per boat. Each sling carries two of the quay's
// cinched grain sacks. Both sack and tray are lifted from the same knot.
function tackle(art,fine){
  const cargo=meshWriter(art)
  for(const s of sides){
    sack(cargo,0,.067,s*.395,false)
    for(const d of sides){
      const edge=[d*.36,.62,s*.66]
      cargo.beam([d*.358,.045,s*.753],edge,.035,.035,cord)
      cargo.beam(edge,[0,1.24,0],.035,.035,cord)
    }
  }
  cargo.box(0,.034,0,.766,.068,1.53,oak)
  const bundle=cargo.finish('双袋粮兜').children[0].geometry
  const boom=meshWriter(art)
  boom.box(-1.42,0,0,3.03,.102,.104,oak)
  boom.box(0,-.61,0,.132,1.31,.132,elm)
  boom.box(-2.84,0,0,.164,.163,.153,pine)
  if(fine){
    for(const x of [-2.76,-2.66,-.22,-.12])boom.box(x,0,0,.043,.119,.127,cord)
    boom.box(-1.45,.061,0,2.76,.022,.026,cord)
  }
  const arm=boom.finish('五丈河·横吊杆')
  const line=meshWriter(art)
  line.box(0,-.5,0,.032,1,.032,cord)
  const rope=line.finish('五丈河·提索')
  return boat=>{
    const loads=new InstancedMesh(bundle,art.reed,3)
    loads.name='五丈河·双袋粮兜'
    loads.boundingSphere=new Sphere(new Vector3(.32,1,0),3.6)
    const jib=arm.clone(),hook=rope.clone(),matrix=new Matrix4()
    boat.add(loads,jib,hook)
    return ({transfer,rig,side},shore)=>{
      // Ten seconds per pair. Raise clear of the gunwale before the
      // outboard throw, set down on the landing and retrieve the hook.
      const row=Math.min(2,Math.floor(transfer)),t=transfer-row
      const rise=smooth((t-.12)/.18),cross=smooth((t-.3)/.31)
      const land=smooth((t-.61)/.17),release=smooth((t-.78)/.09)
      const back=smooth((t-.87)/.13)
      const x=-.351+row*.71,z=side*2.11*cross,height=deck+(1.37-deck)*rise+(shore-1.37)*land
      loads.count=0
      for(let i=row;i<3;i++){
        if(i===row&&t>=.87)continue
        matrix.makeScale(.77,.77,.77)
        matrix.setPosition(-.351+i*.71,i===row?height:deck,i===row?z:0)
        loads.setMatrixAt(loads.count++,matrix)
      }
      loads.visible=loads.count>0
      loads.instanceMatrix.needsUpdate=true
      const top=1.24+1.31*rig
      jib.position.set(pivot,top,0)
      jib.rotation.y=Math.atan2(z,pivot-x)*(1-back)
      hook.visible=rig===1
      if(hook.visible){
        const length=Math.hypot(pivot-x,z)
        const r=length+(pivot-x-(row===2?0:.71)-length)*back
        hook.position.set(pivot-r*Math.cos(jib.rotation.y),top,r*Math.sin(jib.rotation.y))
        const grip=smooth(t/.12)*(1-release)
        hook.scale.y=.139+(top-height-.955-.139)*grip
      }
    }
  }
}

export function grainBoatKit(art,fine){
  const hull=lighter(art,fine),equip=tackle(art,fine),fit=scullingKit(false,0x375363)
  let blade
  return ()=>{
    const boat=hull.clone(),cargo=equip(boat),crew=new Group()
    crew.position.set(3.7*.92-2.55,deck-.77*.92,0)
    crew.scale.setScalar(.92)
    boat.add(crew)
    const stroke=fit(crew)
    // The kit owns its geometries. Only shorten the outboard section,
    // once, leaving the pin and both hand targets untouched.
    for(const part of crew.children){
      const g=part.geometry
      if(!g.boundingBox)g.computeBoundingBox()
      if(!blade&&g.boundingBox.min.y< -2){
        blade=g
        const p=g.attributes.position
        for(let i=0;i<p.count;i++)if(p.getY(i)< -2)p.setY(i,p.getY(i)+.96)
        g.computeBoundingBox()
        g.computeVertexNormals()
      }
      part.name=g===blade?'五丈河·艉橹':'五丈河·艄公'
    }
    boat.traverse(o=>{o.castShadow=false})
    return {boat,cargo,stroke}
  }
}
