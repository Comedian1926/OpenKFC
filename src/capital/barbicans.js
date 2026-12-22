import {buildGateReturns} from './gateReturns.js'
import {buildSluices} from './sluices.js'
import {buildRiverOffices} from './riverOffices.js'
import {buildWallPatrol} from './wallPatrol.js'
import {moatCrossings} from './moat.js'
import {buildHorseRoads} from './horseRoads.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {place} from '../craft.js'
import {datum} from './relief.js'
import {barbicans} from './barbicanPlan.js'
import {rampartStone} from './masonry.js'

const red=0x883522,dark=0x45281d,green=0x355750,cap=0x988979
const brick=0x9d9990,ash=0x736e67,sides=[-1,1]

// Keep the rampart archive's mitres and door cuts intact. This second
// line of defence sits entirely on the outer side of the old jambs.
export function buildBarbicans(root,props,materials,wall,solid){
  const palette={...materials,masonry:rampartStone(wall,true,'城关·瓮城与官桥')}
  buildHorseRoads(root,props,palette,solid)
  buildWallPatrol(root,props,palette,solid)
  buildSluices(root,props,palette,solid)
  buildRiverOffices(root,props,palette,solid)
  moatCrossings(root,props,palette,solid)
  for(const lot of barbicans){
    const {name,radius:r,reach,top,clear,offset,kind,point,u,v,stair,start,end,steps}=lot
    const m=meshWriter(palette),n=meshWriter(palette),z=-reach
    const base=datum(lot.x,lot.z),axis=[u,v],run=(start-end)/steps
    function block(a,b,w,d,h,min=0,roof=null){
      const [x,z]=point(a,b)
      solid.push({x,z,axis,w:w/2,d:d/2,h,min,roof,shift:base-datum(x,z)})
    }
    function masonry(a,b,w,d){
      m.box(a,top/2-.39,b,w,top+.74,d,brick,'masonry')
      m.box(a,.415,b,w+.21,1.44,d+.21,ash,'masonry')
      m.box(a,top-.162,b,w+.23,.324,d+.23,cap,'stone')
      block(a,b,w+.23,d+.23,top)
    }
    function merlons(a,b,c,d){
      const len=Math.hypot(c-a,d-b),count=Math.ceil(len/1.92),along=a!==c
      const parapet=(x,z,l,h,y,tint)=>{
        m.box(x,top+y,z,along?l:.49,h,along?.49:l,tint,'masonry')
      }
      parapet((a+c)/2,(b+d)/2,len,.68,.34,brick)
      block((a+c)/2,(b+d)/2,along?len:.49,along?.49:len,top+1.31,top)
      for(let i=0;i<count;i++){
        const t=(i+.5)/count,x=a+t*(c-a),z=b+t*(d-b),w=len/count*.62
        parapet(x,z,w,.59,.974,brick)
        m.box(x,top+1.283,z,along?w+.08:.56,.104,along?.56:w+.08,cap,'stone')
      }
    }
    merlons(-r,z-2.26,r,z-2.26)
    for(const s of sides){
      const edge=offset+s*clear/2
      const mid=(edge+s*r)/2,w=Math.abs(s*r-edge)
      masonry(mid,z,w,5.1)
      const length=reach-2.55-4.26
      masonry(s*(r-1.56),-4.26-length/2,3.12,length)
      merlons(s*(r-.26),z-2,s*(r-.26),-4.41)
      // Deep buttresses and iron-strapped folded leaves in the outer throat.
      for(const a of [edge+s*.84,s*(r-1.03)]){
        m.box(a,2.85,z-2.78,1.58,6.34,.63,ash,'masonry')
        m.box(a,5.97,z-2.82,1.82,.31,.84,cap,'stone')
        block(a,z-2.78,1.82,.84,6.13)
        for(let i=0;i<11;i++)n.box(a,.37+i*.51,z-3.12,1.59,.039,.09,cap,'stone')
      }
      m.box(edge-s*.12,2.58,z,.28,5.42,4.81,red)
      block(edge-s*.12,z,.32,4.84,5.31)
      for(let i=0;i<5;i++){
        n.box(edge-s*.26,.51+i*1.04,z,.118,.171,4.84,dark)
        for(let j=-3;j<=3;j++)n.box(edge-s*.34,.51+i*1.04,z+j*.67,.072,.094,.094,0xb1894f,'gilt')
      }
      for(let j=0;j<steps;j++){
        const x=s*stair,b=start-run*(j+.5),h=top*(j+1)/steps
        m.box(x,(h-.32)/2,b,2.56,h+.32,run,ash,'masonry')
        n.box(x,h-.053,b,2.57,.106,run+.015,cap,'stone')
        block(x,b,2.56,run,h)
      }
      const rail=s*(stair-1.24)
      for(const h of [.21,1.02])m.beam([rail,h,start],[rail,top+h,end],.139,.133,dark)
      for(let j=0;j<=steps;j+=2)n.box(rail,.51+j*top/steps,start-j*run,.104,1.02,.105,red)
      block(rail,(start+end)/2,.134,start-end,top+1.04)
      // A clear walk continues beside each stair and around both corners.
      m.box(s*(stair-1.35)/2,top+.44,z+2.35,stair-1.35,.88,.27,ash,'masonry')
      block(s*(stair-1.35)/2,z+2.35,stair-1.35,.27,top+.88,top)
    }
    m.box(offset,top-.52,z,clear,1.04,5.1,brick,'masonry')
    block(offset,z,clear,5.1,top,top-1.19)
    for(const s of sides){
      m.box(offset,top-.89,z+s*2.53,clear+.97,.56,.43,dark)
      m.box(offset,top-.56,z+s*2.53,clear+1.56,.13,.49,red)
      for(const j of sides){
        const a=offset+j*(clear/2-.38)
        m.box(a,2.69,z+s*2.52,.39,5.66,.46,red)
        block(a,z+s*2.52,.42,.47,5.57)
        n.beam([a,4.03,z+s*2.54],[a-j*1.21,5.38,z+s*2.54],.21,.24,dark)
        silkLamp(n,a+j*1.51,5.57,z+s*3.06,1.27)
      }
    }
    if(kind==='gallery'){
      const w=clear+3.8,eave=top+3.89,form={eave,hw:w/2+1.38,hd:3.56,hip:.68,wing:.73,rise:2.38,tint:0x667173}
      for(const s of sides){
        const b=z+s*1.81
        m.box(offset,eave-.35,b,w+.6,.46,.32,green)
        for(let i=0;i<=5;i++){
          const a=offset+(i/5-.5)*w
          m.box(a,top+1.87,b,.245,3.74,.245,red)
          m.box(a,eave-.52,b,.54,.32,.53,dark)
          block(a,b,.28,.28,eave,top)
          if(s>0)m.box(a,eave-.22,z,.21,.25,5.81,red)
          for(const j of sides)n.beam([a,eave-1.28,b],[a+j*.84,eave-.45,b],.13,.15,dark)
        }
      }
      tiledRoof(m,2*form.hw,2*form.hd,form.rise,'slate',eave,offset,null,false,z,0,false,0,form)
      block(offset,z,2*form.hw,2*form.hd,eave+form.rise,eave-.59,form)
    }else for(const s of sides){
      const a=s*(r-2.71)
      m.box(a,top+2.12,z-1.53,.14,4.24,.14,dark)
      m.box(a,top+3.92,z-1.53,1.41,.08,.09,dark)
      for(let j=0;j<3;j++)m.box(a+(j-1)*.39,top+3.18,z-1.54,.36,1.42-(j%2)*.27,.046,j===1?green:red,'loom')
      block(a,z-1.53,.19,.19,top+4.24,top)
    }
    place(root,m.finish(name+'·瓮城'),lot.x,base,lot.z,lot.yaw)
    place(props,n.finish(name+'·瓮城近景'),lot.x,base,lot.z,lot.yaw)
  }
  buildGateReturns(root,props,palette,solid)
}
