import {meshWriter} from '../architecture/mesh.js'
import {datum} from './relief.js'
import {festivalPitch} from './festivalPitch.js'

const oak=0x623624,elm=0xaf6e40,gold=0xe2ae58,lacquer=0x963c2e,jade=0x96c4ad
const sides=[-1,1]
const styles={
  steamer:['笼饼灯棚',0xa43826,2.61,0],
  preserve:['梅红蜜煎担',0x2c595e,2.44,1],
  kettle:['素茶歇脚棚',0x325077,2.73,2],
  lotus:['莲灯小市',0x983b44,2.54,3]
}

// The existing silk material follows the city clock. No light anchors,
// second emissive material or extra shadow pass for these portable lamps.
function lamp(m,x,y,z,kind){
  const tall=kind===2||kind===3,h=tall?.47:.33,r=tall?.148:.189
  const n=tall?6:8,base=y-h-.134
  m.box(x,y-.067,z,.021,.134,.021,oak)
  m.lathe(x,base,z,[[r*.67,0],[r,h*.26],[r,h*.71],[r*.67,h]],0xffe8b9,'lantern',n)
  for(const v of [base,base+h])
    m.lathe(x,v,z,[[r*.72,-.022],[r*.72,.02],[0,.02]],kind===2?jade:lacquer,'wood',n)
  m.lathe(x,base,z,[[.035,-.164],[.012,-.06],[.038,-.04],[.026,0]],lacquer,'wood',6)
}

function canopy(m,colour,h,kind){
  // Two uprights grow out of the ends of the table. Everything above
  // the seller is cantilevered, leaving the approach clear at ground level.
  for(const s of sides){
    const x=.823*s
    m.box(x,h/2,0,.071,h,.071,oak)
    m.box(x,h-.02,-.15,.069,.062,1.49,elm)
    m.beam([x,h-.41,0],[x,h-.05,-.61],.048,.05,elm)
    for(const y of [.67,1.06,h-.14])m.box(x,y,0,.081,.049,.081,gold)
  }
  for(const z of [-.86,.56])m.box(0,h-.017,z,2.14,.061,.058,oak)
  const peak=kind===1?.105:kind===3?.32:.23
  function fold(u,v){
    const sag=Math.sin(u*Math.PI)
    return [(u-.5)*2.16,h+.067+peak*Math.sin(v*Math.PI)-.045*sag+.02*Math.cos(u*8*Math.PI),
      -.91+1.53*v]
  }
  // Bent bamboo bows carry the raised centre of the cloth. The crown
  // runs along the row and comes off with the two end trestles.
  for(const s of sides){
    const u=.5+s*.823/2.16
    const rib=v=>{
      const [x,y,z]=fold(u,v)
      return [x,y-.024,z]
    }
    for(let j=0;j<4;j++)m.beam(rib(j/4),rib((j+1)/4),.036,.041,elm)
  }
  m.box(0,h+peak+.018,-.145,1.76,.048,.048,oak)
  for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8,tone=i===0||i===7?0xeac68e:colour
    const u=kind*.25+.006
    for(let j=0;j<4;j++){
      const v=j/4,w=(j+1)/4
      m.quad('loom',tone,fold(a,w),fold(b,w),fold(b,v),fold(a,v),[u,.95-.9*w,u+.237,.95-.9*v])
    }
    const hem=t=>[2.16*(t-.5),h-.13-.085*Math.sin(t*Math.PI),.651]
    m.quad('loom',tone,hem(a),hem(b),fold(b,1),fold(a,1),[u,.06,u+.237,.42])
    m.beam(hem(a),hem(b),.016,.023,gold)
  }
  for(const s of sides)lamp(m,s*.803,h-.047,kind===1&&s<0?-.62:.355,kind)
}

function stock(m,kit){
  // A clear centre leaves room for the paired reach and presentation clips.
  if(kit==='steamer'){
    for(const s of sides){
      const x=s*.425,n=s<0?3:1
      for(let j=0;j<n;j++){
        const y=.824+j*.131
        m.lathe(x,y,0,[[.222,0],[.222,.111],[.23,.131]],j%2?elm:0xeeb05a)
      }
      const top=.824+n*.131
      m.lathe(x,top,0,[[.23,0],[0,0]],elm)
      for(let i=0;i<4;i++){
        const a=i*Math.PI*.5
        m.lathe(x+.125*Math.cos(a),top,.125*Math.sin(a),[[.08,0],[.081,.055],[0,.107]],0xffebbd,'wood',6)
      }
    }
  }else if(kit==='preserve'){
    for(const s of sides){
      const x=s*.435
      m.box(x,.871,0,.575,.094,.48,lacquer)
      m.box(x,.919,0,.528,.014,.431,oak)
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        m.lathe(x+i*.152,.926,j*.135,[[.058,0],[.067,.054],[0,.103]],s<0?0xf7ab30:0xb63b24,'wood',5)
    }
  }else if(kit==='kettle'){
    m.lathe(-.44,.824,0,[[.11,0],[.169,.14],[.116,.251],[.072,.34],[.1,.359],[0,.393]],jade,'wood',12)
    m.beam([-.33,1,0],[-.141,1.15,0],.054,.054,jade,'wood',true)
    for(const x of [.26,.54])for(const z of [-.128,.128])
      m.lathe(x,.824,z,[[.058,0],[.117,.102],[.095,.102],[0,.066]],0xf4debb)
  }else{
    for(const s of sides){
      const x=s*.441
      m.lathe(x,.824,0,[[.196,0],[.225,.064],[0,.074]],jade)
      m.lathe(x,.898,0,[[.069,0],[.109,.139],[0,.21]],0xffcd69,'lantern')
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4
        const p=(r,y,w)=>[x+r*Math.cos(a)-w*Math.sin(a),y,r*Math.sin(a)+w*Math.cos(a)]
        m.quad('loom',s<0?0xf07567:0xffda9c,p(.065,.895,0),p(.159,.975,.063),
          p(.207,1.082,0),p(.159,.975,-.063),[.02,.1,.22,.4])
      }
    }
  }
}

function model(kit,materials){
  const [name,colour,h,kind]=styles[kit],m=meshWriter(materials)
  for(const s of sides){
    for(const t of sides)m.box(.658*s,.379,t*.21,.072,.758,.067,oak)
    m.box(.658*s,.156,0,.058,.07,.47,elm)
    m.box(0,.676,s*.21,1.39,.107,.063,elm)
  }
  m.box(0,.79,0,1.77,.068,.59,elm)
  m.panel('loom',0,.55,.299,1.34,.424,colour,[kind*.25+.01,.04,kind*.25+.24,.9])
  m.box(0,.352,.302,1.34,.029,.012,gold)
  canopy(m,colour,h,kind)
  stock(m,kit)
  const group=m.finish('夜担·'+name)
  for(const mesh of group.children)mesh.castShadow=false
  return group
}

// Keep festival tables on their existing lifecycle. Reuse the four prototypes
// by kit, and retain only one transform and one transient contact per site.
export function bridgeNightPitch(scene,movers,materials){
  const festival=festivalPitch(scene,movers),models=new Map(),entries=new Map()
  let last
  return jobs=>{
    if(jobs===last)return
    last=jobs
    festival(jobs)
    for(const [pitch,entry] of entries){
      if(!entry.group.visible)continue
      const job=jobs?.get(entry.actor)
      if(job?.nightPitch===pitch&&!job.recovering)continue
      entry.group.visible=false
      const index=movers.indexOf(entry.box)
      if(index!==-1)movers.splice(index,1)
      entry.actor=null
    }
    if(!jobs)return
    for(const [actor,{nightPitch:pitch,recovering}] of jobs){
      if(!pitch||recovering)continue
      let entry=entries.get(pitch)
      if(!entry){
        const {kit,x,z,dir}=pitch
        if(!models.has(kit))models.set(kit,model(kit,materials))
        const group=models.get(kit).clone()
        group.position.set(x,datum(x,z),z)
        if(dir<0)group.rotation.y=Math.PI
        scene.add(group)
        entry={group,box:{x,z,w:.885,d:.31,h:.824}}
        entries.set(pitch,entry)
      }
      if(!entry.actor)movers.push(entry.box)
      entry.actor=actor
      entry.group.visible=true
    }
  }
}
