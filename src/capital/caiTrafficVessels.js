import {meshWriter} from '../architecture/mesh.js'

const sides=[-1,1],pitch=0x422b21,elm=0xa56d40,oak=0x794631,red=0x9e4129,cord=0xc7a56a

// A pair of lidded creels ready to lift out with a shoulder pole.
// Leave space at the side of the well for the glazed buying jars.
function panniers(m,fine){
  for(const x of [-.55,.87]){
    const n=fine?14:8
    m.lathe(x,.12,0,[[.269,0],[.393,.453],[.374,.57],[.324,.6],[.33,.625],[0,.644]],cord,'reed',n)
    for(const y of [.086,.48,.58]){
      const r=y<.1?.303:y<.5?.397:.372
      m.lathe(x,.12+y,0,[[r,0],[r,.034]],oak,'wood',n)
    }
    for(const s of sides){
      const eye=[x,1.008,s*.032]
      for(const d of sides)m.beam([x+d*.107,.629,s*.369],eye,.027,.033,cord,'reed')
      if(fine)for(const k of [-1,0,1]){
        const t=k*.84
        m.beam([x+.27*Math.sin(t),.128,s*.27*Math.cos(t)],
          [x+.396*Math.sin(t),.573,s*.396*Math.cos(t)],.026,.028,elm)
      }
    }
  }
  for(let k=-4;k<4;k++){
    const p=i=>[.16+i*.252,1.118-.012*i*i,0]
    m.beam(p(k),p(k+1),.072,.039,0xcf9953,'wood',true)
  }
  for(const s of sides){
    m.box(.16,.598,s*.51,.083,.956,.071,oak)
    m.box(.16,1.072,s*.265,.084,.061,.53,elm)
    m.lathe(.16,.12,s*.29,[[.112,0],[.156,.068],[.211,.293],[.19,.39],[.089,.442],[.107,.48],[0,.48]],
      s<0?0x638782:0x84502c,'glaze',fine?12:7)
    m.lathe(.16,.595,s*.29,[[.125,0],[.088,.061],[0,.073]],red,'reed',8)
  }
}

export function marketSkiff(art,fine){
  const m=meshWriter(art)
  // Square transom for the sweep, narrowing to a raised cutwater.
  // Each section records x, keel, gunwale and half beam.
  const stations=[[-2.06,-.12,.323,.49],[-1.55,-.29,.387,.625],[-.82,-.33,.413,.736],
    [.52,-.33,.443,.75],[1.29,-.264,.491,.645],[1.9,-.04,.634,.354],[2.38,.331,.835,.061]]
  const rim=([x,y,h,w],s,f)=>[x,y+(h-y)*f,s*w*(.64+.36*f)]
  const sole=(p,s)=>rim(p,s,(Math.max(.12,p[1]+.07)-p[1])/(p[2]-p[1]))
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    m.quad('wood',i%2?elm:oak,sole(a,1),sole(b,1),sole(b,-1),sole(a,-1))
    m.quad('wood',pitch,rim(a,-1,0),rim(b,-1,0),rim(b,1,0),rim(a,1,0))
    for(const s of sides){
      const l=s===1?a:b,r=s===1?b:a
      for(const [f,g,tint] of [[0,.45,pitch],[.45,.79,oak],[.79,.91,red],[.91,1,elm]])
        m.quad('wood',tint,rim(l,s,f),rim(r,s,f),rim(r,s,g),rim(l,s,g))
      m.quad('wood',oak,sole(r,s),sole(l,s),rim(l,s,1),rim(r,s,1))
      m.beam(rim(l,s,1),rim(r,s,1),.068,.063,pitch)
      if(fine){
        m.beam(rim(l,s,.77),rim(r,s,.77),.031,.033,cord)
        m.beam(sole(b,s),rim(b,s,1),.064,.054,pitch)
      }
    }
  }
  for(const s of sides){
    const p=s<0?stations[0]:stations.at(-1)
    m.quad('wood',oak,rim(p,s,0),rim(p,-s,0),rim(p,-s,1),rim(p,s,1))
    m.quad('wood',red,sole(p,-s),sole(p,s),rim(p,s,1),rim(p,-s,1))
    m.box(p[0],p[2],0,.081,.075,2*p[3]+.076,pitch)
    m.beam([1.36,.135,s*.47],[1.36,.495,s*.62],.088,.073,elm)
  }
  m.box(1.36,.492,0,.261,.067,1.226,oak)
  m.box(1.895,.543,0,.172,.067,.643,oak)
  m.box(1.895,.698,0,.109,.38,.125,pitch)
  m.box(1.895,.856,0,.12,.071,.345,red)
  if(fine)for(let i=0;i<4;i++)m.lathe(1.895,.548+i*.045,0,[[.095,0],[.091,.042]],cord,'reed',10)
  panniers(m,fine)
  return m.finish('蔡河·采买脚船')
}

// Split bamboo toes turn up together under the forward binding.
function culm(m,j,fine){
  const n=fine?8:6,z=j*.187,tip=2.47-.056*Math.abs(j)
  const points=[[-2.11+.019*Math.abs(j),0],[1.67,0],[2.01,.046],[tip,.235]]
  const ring=([x,y],i,r=.095)=>[x,y+r*Math.cos(i*2*Math.PI/n),z+r*Math.sin(i*2*Math.PI/n)]
  const tint=[0xa18b4b,0x827a41,0xb69b5e][Math.abs(j)%3]
  for(let i=0;i<n;i++){
    for(let k=1;k<points.length;k++){
      const a=points[k-1],b=points[k]
      m.quad('wood',tint,ring(a,i),ring(a,i+1),ring(b,i+1),ring(b,i))
    }
    for(const p of [points[0],points.at(-1)]){
      const a=p===points[0]?i+1:i,b=a===i?i+1:i
      m.quad('wood',cord,ring(p,a),ring(p,b),ring(p,b,.066),ring(p,a,.066))
      m.quad('wood',pitch,ring(p,a,.066),ring(p,b,.066),ring(p,0,0),ring(p,0,0))
    }
    if(fine&&Math.cos((i+.5)*2*Math.PI/n)>.1)for(let x=-1.88+j*.037;x<1.58;x+=.83)
      m.quad('wood',cord,ring([x,0],i,.099),ring([x,0],i+1,.099),
        ring([x+.031,0],i+1,.099),ring([x+.031,0],i,.099))
  }
}

function harvest(m,x,z,kind,fine){
  m.box(x,.241,z,.795,.084,.661,0xac7949,'reed')
  for(const s of sides){
    m.box(x,.347,z+s*.311,.798,.164,.045,cord,'reed')
    m.box(x+s*.375,.347,z,.045,.163,.59,elm)
    if(fine)m.box(x,.418,z+s*.312,.804,.025,.053,oak)
  }
  // Alternate yellow squashes and long white roots with fans of leaves.
  for(const a of sides)for(const b of sides){
    const u=x+.164*a,v=z+.127*b
    if(kind){
      m.lathe(u,.28,v,[[.074,0],[.135,.067],[.142,.134],[.083,.198],[0,.19]],
        a===b?0xdf9b35:0xbd662b,'reed',fine?9:6)
      if(fine)m.beam([u,.454,v],[u+.036,.518,v],.034,.036,0x5d6730)
    }else{
      m.lathe(u,.28,v,[[.051,0],[.103,.178],[.08,.24],[.038,.259]],0xe8dab0,'reed',fine?8:5)
      for(let i=0;i<(fine?6:4);i++){
        const t=i*2.4+u*6+v*7,c=Math.cos(t),s=Math.sin(t)
        const p=(r,h,w)=>[u+r*c-w*s,h,v+r*s+w*c]
        const l=p(.1,.664,-.067),r=p(.1,.664,.067),base=p(0,.514,0),end=p(.158,.72+.108*Math.sin(t),0)
        m.quad('reed',i%2?0x67833a:0x435f34,base,l,end,r)
        m.quad('reed',0x79944b,base,r,end,l)
      }
    }
  }
}

export function vegetableRaft(art,fine){
  const m=meshWriter(art)
  for(let j=-4;j<=4;j++)culm(m,j,fine)
  for(const x of [-2.043,-1.214,-.63,.29,1.21,1.96]){
    const y=x>1.9?.182:.142
    m.box(x,y,0,.136,.114,1.72,oak)
    for(const s of sides){
      for(const k of (fine?[-.037,.037]:[0])){
        const a=x+k
        m.beam([a,y+.069,s*.661],[a,y+.069,s*.843],.032,.035,cord,'reed')
        m.beam([a,y+.069,s*.843],[a,-.048,s*.848],.036,.036,cord,'reed')
      }
    }
  }
  // A short footboard bridges the round culms between the bindings.
  m.box(-1.629,.111,-.06,.758,.042,.744,elm)
  for(let j=-1;j<=1;j++)for(const s of sides)harvest(m,.29+.916*j,.358*s,j===0||j===1&&s>0,fine)
  return m.finish('蔡河·鲜蔬竹筏')
}
