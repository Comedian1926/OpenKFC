import {floorsFor,loftCeiling} from './courtLofts.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel} from '../architecture/joinery.js'

export function courtPostHead(m,x,top,z,rich){
  for(let k=0;k<3;k++){
    m.box(x,top-.52+k*.18,z+k*.135,.4+k*.27,.16,.44+k*.14,k===1?0x477375:0x68291e)
    m.box(x,top-.44+k*.18,z+.25,.19,.104,.55+.27*k,k===1?0xb08950:0x325950)
  }
  if(rich)corbel(m,x,top-.15,z,true,false)
}

// Silhouettes are art direction, not measured reconstructions. A cut gable
// uses the same hip=0 travel surface as the roof mesh in the southern wards.
export const roofForms={
  大庆殿:{rise:7.24,hip:.92,wing:.97,sweep:.27,tint:0x79897e,tiers:2},
  文德殿:{rise:5.72,hip:.59,wing:1.06,sweep:.48,tint:0x789190,crown:true},
  明堂:{rise:5.15,hip:1,wing:.88,tint:0x869785,tiers:3},
  紫宸殿:{rise:5.33,hip:.43,wing:1.05,sweep:.53,tint:0x537474,tiers:2,bell:true},
  垂拱殿:{rise:4.18,hip:0,wing:0,gable:'loft',tint:0x7a807f},
  福宁殿:{rise:3.88,hip:.64,wing:.88,sweep:.25,tint:0x778370},
  坤宁殿:{rise:3.71,hip:.32,wing:.96,sweep:.4,tint:0x658686,bell:true},
  崇政殿:{rise:4.04,hip:.78,wing:.71,tint:0x757970,tiers:2},
  保和殿:{rise:3.68,hip:0,wing:0,gable:'round',tint:0x66787b},
  皇仪殿:{rise:2.4,hip:.84,wing:.92,bell:true,tint:0x6a7770},
  集英殿:{rise:3.95,hip:.52,wing:.95,sweep:.4,tint:0x698379},
  太子宫:{rise:3.98,hip:.76,wing:.93,tint:0x698374,tiers:2},
  学士院:{rise:2.45,hip:0,wing:0,gable:'loft',tint:0x706f6b},
  资善堂:{rise:2.22,hip:.49,wing:.48,tint:0x818884},
  睿思殿:{rise:1.83,hip:.67,wing:.59,tint:0x6b807f},
  凝晖殿:{rise:3.23,hip:.85,wing:.93,tint:0x7e886f},
  御厨:{rise:1.65,hip:0,wing:0,gable:'brick',tint:0x76716a},
  天章阁:{rise:2.66,hip:.84,wing:.87,tint:0x668580,tiers:2,balcony:true},
  宝文阁:{rise:2.19,hip:0,wing:0,gable:'round',tint:0x7d766b,tiers:2,balcony:true},
  枢密院:{rise:2.16,hip:.4,wing:.65,tint:0x687d7c},
  中书省:{rise:1.94,hip:0,wing:0,gable:'loft',tint:0x747c7d},
  门下省:{rise:1.73,hip:0,wing:0,gable:'brick',tint:0x737670}
}

export function hallCrown(m,block,hall,over,low,lintel,custom=false){
  const {w,d,h,eave,name,type}=hall
  const shape=roofForms[name],{tiers=1,rise,balcony}=shape
  const great=type==='state',square=type==='ritual'
  const levels=floorsFor(hall)
  const start=h+eave
  let width=w,depth=d,y=start
  for(let level=1;level<tiers;level++){
    const cut=balcony?1.38:square?2.74:great?2.32:1.79
    const rw=width+2*over,rd=depth+2*over
    const {lift}=levels[level-1]
    const roofRise=great?1.89:1.18
    width-=cut;depth-=cut
    if(!custom)tiledRoof(m,rw,rd,roofRise,'jade',y,0,[width,depth],great&&!low)
    if(!custom)for(const s of [-1,1]){
      block(s*(rw+width)/4,0,(rw-width)/2,rd,y+roofRise,y-.56)
      block(0,s*(rd+depth)/4,width,(rd-depth)/2,y+roofRise,y-.56)
    }
    if(levels[level])loftCeiling(m,levels[level],width,depth,5)
    for(let f=0;f<4;f++){
      m.face(f)
      const span=f%2?depth:width,b=(f%2?width:depth)/2
      m.box(0,y+lift/2,b-.092,span,lift,.184,balcony?0x483129:0x752b1a)
      const n=Math.ceil(span/(balcony?2.1:1.74))
      lintel(m,span,y+lift,b)
      for(let i=0;i<=n;i++){
        const x=span*(i/n-.5)
        m.box(x,y+lift*.5,b,.16,lift,.17,0xa03725)
        if(i===n)continue
        if(balcony||great){
          const u=x+span/(2*n)
          m.panel('paper',u,y+lift*.64,b+.017,span/n-.26,balcony?1.39:.68,0xd3bb8e)
          for(let j=1;j<=5;j++)m.box(x+span*j/(6*n),y+lift*.64,b+.052,.04,balcony?1.46:.77,.071,0x492d23)
        }
      }
      if(balcony){
        const floor=y+roofRise+.04
        m.box(0,floor,b+.33,span+1.46,.19,.79,0x533326)
        for(const t of [.25,.91])m.box(0,floor+t,b+.66,span+1.43,.102,.094,0x9d3924)
        for(let j=0;j<=n*5;j++)m.box((span+1.27)*(j/(n*5)-.5),floor+.54,b+.66,.066,.86,.079,0xaa4528)
      }
    }
    y+=lift
  }
  m.face(0)
  if(custom)return tiers
  const rw=width+2*over,rd=depth+2*over
  tiledRoof(m,rw,rd,rise,square?'spire':shape.gable?'slate':'jade',y,0,null,great&&!low,0,0,false,0,shape,over)
  block(0,0,rw,rd,y+rise,y-.51,{...shape,eave:y,hw:rw/2,hd:rd/2})
  return tiers
}
