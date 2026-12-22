import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {signboard} from '../architecture/signboard.js'
import {datum} from './relief.js'
import {shadeWalks,avenueTrees,festivalGates} from './processionPlan.js'

const cedar=0x75432c,red=0x962e1d,ox=0x632719,ink=0x41271e,jade=0x30534c
const gold=0xbc9151,stone=0xa69581,sides=[-1,1]

function shadeFrame(art,{length,bays,court}){
  const m=meshWriter(art),n=meshWriter(art)
  const e=court?4.46:4.12,a=length/2,pitch=length/bays
  const timber=court?red:cedar
  for(const t of sides){
    const v=t*1.06
    m.box(0,e-.33,v,length+.48,.38,.25,court?jade:ink)
    m.box(0,e-.57,v,length+.27,.11,.29,timber)
    m.box(0,e-.18,v+t*.24,length+.56,.22,.28,timber)
    n.face(t===1?0:2)
    n.panel('beamPaint',0,e-.34,1.19,length,.27,court?0xedcea1:0xb49365,[0,0,bays,1])
    n.face(0)
    for(let i=0;i<=bays;i++){
      const u=i*pitch-a
      // Leave enough depth below grade at the low end of a sloping lane.
      m.lathe(u,-.16,v,[[.243,0],[.243,.29],[.178,.35],[.212,.43],[0,.43]],stone,'stone',8)
      m.lathe(u,.238,v,[[.156,0],[.178,.24],[.13,e-.58]],timber,'wood',8)
      m.box(u,e-.58,v,.39,.27,.39,ink)
      m.box(u,e-.42,v+t*.12,.66,.17,.47,timber)
      n.box(u,e-.265,v+t*.13,.19,.15,.83,court?jade:ox)
      if(t>0){
        m.box(u,e-.235,0,.237,.34,3.05,ox)
        n.box(u,e+.18,0,.168,.69,.175,ink)
        for(const k of sides)n.beam([u,e-.82,k*1.06],[u,e-.33,k*.49],.12,.14,timber)
      }
      if(i<bays&&(i===0||i===bays-1||bays>=8&&i===4)&&t===1)
        silkLamp(n,u+pitch*.5,e-.61,1.43,court?.98:.81)
    }
  }
  m.box(0,e+.61,0,length+.47,.25,.23,ink)
  for(const t of sides){
    const u=t*a
    for(const k of sides)m.beam([u,e-.16,k*1.29],[u,e+.7,0],.16,.17,timber)
  }
  const roof={eave:e,hw:a+.85,hd:1.68,hip:court?.87:.51,rise:court?1.35:1.09,side:true,
    wing:court?.48:.28,tint:court?0x637770:0x777366}
  tiledRoof(m,roof.hw*2,roof.hd*2,roof.rise,'house',e,0,null,false,0,0,false,0,roof)
  return {roof,body:m.finish('御街步廊'),trim:n.finish('御街步廊·彩梁')}
}

// Four post pairs carry three independent ridges. The two lower canopies
// return under the tall lintel, leaving both side walks open to the street.
function gateway(root,props,art,solid,{id,z,high}){
  const y=datum(0,z),m=meshWriter(art),n=meshWriter(art)
  const e=high?9.23:7.32,h=high?5.69:4.99
  function block(x,v,w,d,top,min=0,roof){
    solid.push({x,z:z+v,w:w/2,d:d/2,h:top,min,roof,shift:y-datum(x,z+v)})
  }
  function cap(x,hw,hd,eave,rise,tint){
    const main=x===0
    const roof={hw,hd,eave,rise,tint,hip:main?.87:.64,wing:main?.9:.5,sweep:main?.28:.14,crown:main}
    tiledRoof(m,hw*2,hd*2,rise,main&&high?'jade':'slate',eave,x,null,false,0,0,false,0,roof)
    block(x,0,hw*2,hd*2,eave+rise,eave-(main?1.72:.93),roof)
    m.face(0)
  }
  for(const s of sides){
    for(const t of sides){
      const v=t*1.21
      for(const [u,top,r] of [[4.07,e,.313],[6.71,h,.214]]){
        const x=s*u
        m.lathe(x,-.1,v,[[r*1.6,0],[r*1.6,.35],[r*1.24,.44],[r*1.39,.59],[0,.59]],stone,'stone',10)
        m.lathe(x,.44,v,[[r,0],[r*1.04,.43],[r*.89,top-.71]],red,'wood',12)
        block(x,v,r*3.2,r*3.2,top)
        for(let i=0;i<3;i++){
          m.box(x,top-1.04+i*.31,v+t*i*.12,.68+i*.48,.31,.56, i===1?jade:ox)
          m.box(x,top-.89+i*.31,v+t*i*.13,.32,.17,.98+i*.41,i===1?red:jade)
        }
        for(const k of [-.92,-.55])n.box(x,top+k,v+t*.28,.68,.042,.63,gold,'gilt')
      }
      m.box(s*5.38,h-.49,v,2.75,.71,.34,jade)
      m.beam([s*4.07,e-2.61,v],[s*2.51,e-1.39,v],.24,.255,red)
      n.beam([s*4.07,e-2.09,v],[s*3.22,e-1.41,v],.118,.15,gold,'gilt')
      m.box(s*5.38,h-.84,v,2.82,.14,.37,ox)
    }
    for(const [x,y] of [[s*4.07,e],[s*6.71,h]])m.box(x,y-.68,0,.43,.64,3.32,ox)
    m.box(s*4.07,h-.45,0,.46,.58,3.41,jade)
    for(const t of sides)n.beam([s*4.07,h-1.43,t*1.21],[s*4.07,h-.43,0],.16,.17,ox)
    m.face(s>0?0:2)
    n.face(s>0?0:2)
    m.box(0,e-.8,1.21,8.68,1.23,.45,ox)
    m.box(0,e-.73,1.47,8.68,.88,.17,jade)
    m.box(0,e-1.44,1.23,8.69,.28,.58,red)
    n.panel('beamPaint',0,e-.7,1.561,8.36,.68,0xebcc9b,[0,0,4,1])
    for(const k of sides){
      silkLamp(n,k*2.6,e-1.55,1.62,1.64)
      silkLamp(n,k*5.38,h-.88,1.56,1.1)
      n.panel('beamPaint',k*5.38,h-.5,1.392,2.48,.49,0xe7c195)
    }
    if(high)signboard(n,art,'御街',0,e-1.05,1.62,2.36,1.19)
    else for(let i=-2;i<=2;i++)n.box(i*.51,e-1.36,1.55,.18,.67,.21,gold,'gilt')
    m.face(0);n.face(0)
    cap(s*5.38,1.98,2.11,h,1.29,0x697a70)
  }
  cap(0,5.28,2.86,e,high?2.49:1.97,high?0x587973:0x64706d)
  place(root,m.finish(id),0,y,z)
  place(props,n.finish(id+'/trim'),0,y,z)
}

export function processionalStreet(root,props,trees,art,plants,solid){
  const cache=new Map()
  for(const lot of shadeWalks){
    const {x,z,id,bays,length,s,court}=lot,key=court+'/'+bays,y=datum(x,z)
    if(!cache.has(key))cache.set(key,shadeFrame(art,lot))
    const {body,trim,roof}=cache.get(key)
    place(root,body.clone(),x,y,z,-s*Math.PI/2).name=id
    place(props,trim.clone(),x,y,z,-s*Math.PI/2)
    solid.push({x,z,w:roof.hd,d:roof.hw,h:roof.eave+roof.rise,min:roof.eave-.68,roof})
    for(const t of sides)for(let i=0;i<=bays;i++){
      const u=x+t*1.06,v=z+length*(i/bays-.5)
      solid.push({x:u,z:v,w:.244,d:.244,h:roof.eave,min:0,shift:y-datum(u,v)})
    }
  }
  for(const gate of festivalGates)gateway(root,props,art,solid,gate)
  const pit=meshWriter(art)
  pit.box(0,.015,0,1.15,.095,1.49,0x544329,'lime')
  for(const s of sides){
    pit.box(.64*s,.035,0,.14,.19,1.76,stone,'stone')
    pit.box(0,.035,.814*s,1.14,.19,.133,stone,'stone')
  }
  const curb=pit.finish('御街·树池')
  for(const {x,z,kind,key} of avenueTrees){
    const y=datum(x,z),size=.78+(key%23)*.01
    place(root,curb.clone(),x,y,z)
    const tree=place(trees,plants.tree(kind,key),x,y-.06,z)
    tree.scale.multiplyScalar(size)
    tree.scale.x*=.74
    tree.scale.z*=.84
    solid.push({x,z,w:.31,d:.34,h:4.9*size,min:0})
  }
}
