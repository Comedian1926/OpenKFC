import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {lakeHamletKit} from './lakeHamletKits.js'

const oak=0x563827,elm=0x94603c,reed=0xb7955c,stone=0x918575,sides=[-1,1]

export function plumRail(art){
  const m=meshWriter(art),n=meshWriter(art),far=meshWriter(art)
  for(const s of sides){
    m.box(s*.48,.49,0,.041,1.42,.14,oak)
    m.box(0,.62+s*.34,0,1,.086,.115,elm)
    n.beam([s*.47,.23,.073],[0,1.03,.073],.032,.053,oak)
  }
  for(let i=-4;i<=4;i++)m.box(.1*i,.62,.05,.047,.98+.07*Math.sin(i),.044,reed,'reed')
  far.box(0,.59,0,1,.96,.13,elm)
  return {body:m.finish('竹篱'),detail:n.finish('篱撑'),shell:far.finish('田界')}
}

// Sun trays pull out past their rails. The opposite shed has a long
// sorting bench and nests of deep, hooped wicker transport baskets.
function rack(m,n,block,s){
  const x=4.14*s
  for(const a of sides)for(const b of sides){
    const u=x+1.37*a,v=b*1.84
    m.box(u,1.24,v,.124,2.38,.12,oak)
    n.beam([u,.29,v],[x,1.75,v],.091,.095,elm)
  }
  for(const k of [0,1,2]){
    const y=.54+k*.71
    for(const a of sides)m.box(x+a*1.34,y,0,.15,.11,3.97,elm)
    for(const j of [-1,0,1]){
      const z=j*1.21+(j===1&&k===1?.56:0)
      m.box(x,y+.09,z,2.8,.072,1.1,reed,'reed')
      for(const a of sides){
        n.box(x,y+.17,z+a*.53,2.82,.13,.054,elm)
        n.box(x+a*1.38,y+.17,z,.06,.13,1.08,elm)
      }
      // The top trays are empty. Lower tiers hold spread, cured halves.
      if(k===2||j===s&&k===0)continue
      for(let i=0;i<18;i++){
        const u=x+(i%6-2.5)*.41+.084*Math.sin(i*4+j),v=z+.28*(Math.floor(i/6)-1)+.055*Math.cos(i)
        n.lathe(u,y+.127,v,[[.065,0],[.111,.047],[.086,.085],[0,.068]],
          (i+k)%3?0x833c32:0xbc6734,'wood',5)
      }
    }
  }
  block(x,.22,2.96,4.37,2.44,.12)
}
function grading(m,n,block,s){
  const x=s*3.6
  if(s<0){
    for(const a of sides)for(const b of sides)m.box(x+a*.73,.53,b*2.19,.14,.92,.17,oak)
    m.box(x,1,0,1.85,.15,4.81,elm)
    for(const z of [-1.49,0,1.49]){
      m.lathe(x,1.075,z,[[.45,0],[.711,.15],[.73,.24],[.647,.24],[.58,.13],[0,.09]],reed,'reed',12)
      for(let i=0;i<22;i++){
        const r=.115*Math.sqrt(i),a=i*2.4
        n.lathe(x+Math.cos(a)*r,1.19,z+Math.sin(a)*r,[[.04,0],[.104,.074],[.083,.159],[0,.19]],
          z<0?0x918146:z>0?0x743947:0x623350,'wood',6)
      }
    }
    block(x,0,1.85,4.81,1.4,.12)
  }else{
    for(const z of [-2.19,-.73,.73,2.19]){
      const h=z>0?1.39:.89
      m.lathe(x,.12,z,[[.45,0],[.68,h*.73],[.62,h],[.55,h],[.56,h*.78],[0,.1]],reed,'reed',12)
      for(const t of [.26,.72,.96]){
        const r=t<.4?.55:t<.8?.69:.64
        n.lathe(x,.12+h*t,z,[[r,0],[r,.063]],oak,'wood',12)
      }
      for(const a of sides)n.beam([x+a*.49,.13,z],[x+a*.64,h+.19,z],.054,.055,elm)
      block(x,z,1.36,1.36,h+.19,.12)
    }
  }
}

export function plumFarmKit(art,lot){
  if(!lot.through)return lakeHamletKit(art,lot)
  const {use,w,d,h,name,half,rise}=lot,a=w/2,b=d/2,dry=use==='dry'
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art),contacts=[]
  const block=(...p)=>contacts.push(p)
  m.box(0,-.09,0,w+.52,.42,d+.52,stone,'stone')
  block(0,0,w+.52,d+.52,.12,-.3)
  for(const s of sides){
    for(const out of [m,f]){
      out.box(0,h-.26,s*b,w+.54,.37,.31,oak)
      for(const u of [-a,-half,half,a])out.box(u,h/2,s*b,.26,h,.26,oak)
    }
    for(const x of [-a,-half,half,a]){
      block(x,s*b,.38,.38,h)
      m.box(x,.28,s*b,.39,.34,.39,stone,'stone')
      n.beam([x,h-.95,s*b],[x-.71*Math.sign(x),h-.32,s*b],.14,.14,elm)
    }
    for(const x of [a,half])m.box(s*x,h-.27,0,.25,.29,d+.81,elm)
    for(const t of sides)n.beam([s*half,h-.3,b*t],[s*half,h+rise-.31,0],.14,.16,elm)
    if(dry)rack(m,n,block,s)
    else grading(m,n,block,s)
    f.box(s*(a+half)/2,.87,0,a-half-.6,1.5,d-.82,elm)
  }
  const roof={hw:a+.96,hd:b+.97,eave:h,hip:dry?.31:.59,rise,wing:dry?.18:.42,tint:dry?0x847969:0x666c69}
  const r=roof.hw-roof.hd*roof.hip
  m.box(0,h+rise-.23,0,2*r,.22,.22,oak)
  tiledRoof(m,roof.hw*2,roof.hd*2,rise,'house',h,0,null,false,0,0,false,0,roof)
  block(0,0,2*roof.hw,2*roof.hd,h+rise,h-.48,roof)
  // Keep the hips and ridge in silhouette. Only four patches per shell.
  for(const s of sides){
    const end=[s*r,h+rise,0],corner=[s*roof.hw,h,s*roof.hd]
    f.quad('tiles',roof.tint,[-s*roof.hw,h,s*roof.hd],corner,end,[-s*r,h+rise,0])
    f.quad('tiles',roof.tint,corner,[s*roof.hw,h,-s*roof.hd],end,end)
  }
  return {body:m.finish(name),detail:n.finish(name+'·筛箩'),shell:f.finish(name+'·远景'),contacts}
}
