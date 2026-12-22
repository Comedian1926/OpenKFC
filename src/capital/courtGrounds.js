import {paveAudience} from './audiencePaving.js'
import {wingShell} from './wingRooms.js'
import {tiledRoof} from '../architecture/roof.js'
import {slab} from '../craft.js'
import {enclosures,wings,courtPaths,garden,yards} from './courtPlan.js'

// The two side ranges share their base profile but face into each court.
// A recessed timber front, a plaster rear and a raised stone threshold keep
// their entrances distinct from the walkable, open principal halls.
export function courtGrounds(frame,root,kit){
  for(const wing of wings){
    const {kind,x,z,w,d,side,bays}=wing
    const {m,block,finish}=frame(x,z,side)
    const major=kind==='挟屋'||kind==='后阁', plain=kind==='直舍'||kind==='祭器库'
    const eave=major?6.25:d*.22+2.75,rise=d*.27+.48,over=major?1.19:.84
    const wood=major?0x922f1f:plain?0x64382e:0x883723
    const lime=(x+z)%3?0xcaba9a:0xd2c3ac
    const tiles=major?0x667d77:plain?0x767775:0x6d7a78
    const shape={hip:major?.82:.46,wing:major?.82:.54,tint:tiles,eave,rise,hw:w/2+over,hd:d/2+over}
    const front=d/2,bay=w/bays
    m.box(0,.23,0,w+.55,.46,d+.55,0x887a6c,'stone')
    m.box(0,.48,0,w+.71,.12,d+.71,0xb4a391,'stone')
    wingShell(m,block,wing,eave,wood,lime)
    m.box(0,eave-.26,0,w+.26,.51,d+.33,wood)
    m.box(0,eave-.61,front,w+.31,.31,.25,major?0x325950:wood)
    if(!plain)m.panel('beamPaint',0,eave-.61,front+.135,w,.26,0xe7c796,[0,0,bays,1])
    for(let j=0;j<=bays;j++){
      const u=-w/2+j*bay,a=u+bay/2
      if(Math.abs(u)>.01){
        for(const t of [-1,1])m.box(u,eave/2+.24,t*front,.23,eave-.5,.23,wood)
        m.box(u,.7,front,.39,.35,.4,0x988a79,'stone')
        m.box(u,eave-.67,front,.53,.44,.53,0x57322b)
      }else{
        m.box(0,eave-.84,front,2*bay+.29,.25,.29,wood)
      }
      if(j<bays&&Math.abs(a)>bay*.82){
        m.panel(plain?'mulberry':'paper',a,eave*.54,front-.852,bay-.32,eave*.45,0xdfbf8b)
        for(const k of [-1,0,1])m.box(a+k*bay*.26,eave*.54,front-.82,.09,eave*.46,.09,wood)
        for(const t of [.32,.68,.77])m.box(a,eave*t,front-.804,bay,.074,.095,wood)
      }
    }
    tiledRoof(m,w+2*over,d+2*over,rise,'house',eave,0,null,false,0,0,false,0,shape)
    block(0,0,w+2*over,d+2*over,eave+rise,eave-.53,shape)
    finish(kind,w,d,1,.54)
  }
  for(const [x,z,w,side] of enclosures){
    const {m,block,finish}=frame(x,z,side)
    m.box(0,1.29,0,w,2.58,.48,0x943c29,'lime')
    m.box(0,.28,0,w,.56,.67,0x827c73,'stone')
    m.box(0,2.5,0,w,.15,.64,0x5a3625)
    for(let i=0,n=Math.ceil(w/9);i<=n;i++){
      const u=w*(i/n-.5)
      m.box(u,1.44,0,.35,2.07,.59,0x76321e)
      m.box(u,.38,0,.52,.75,.8,0x70695c,'stone')
    }
    // Ridge and drip course continue all the way into each corner.
    for(const s of [-1,1]){
      m.face(s===1?0:2)
      m.quad('tiles',0x6e7e77,[-w/2,2.58,.52],[w/2,2.58,.52],[w/2,2.96,0],[-w/2,2.96,0],[0,0,w/.92,.68])
      m.box(0,2.53,.46,w,.1,.12,0x655b51,'stone')
    }
    m.box(0,2.96,0,w+.21,.14,.21,0x807768,'stone')
    block(0,0,w,.66,3.04)
    finish('宫院墙')
  }
  // Low tiled gateways join the returning walls. A folded pair of door
  // leaves keeps the central opening wide enough for riders in every yard.
  for(const [x,z,r,len,rear] of yards){
    const {m,block,finish}=frame(x,z+len)
    const eave=rear?3.65:4.12
    for(const s of [-1,1]){
      const u=2.24*s
      for(const t of [-1,1]){
        m.box(u,eave/2,.86*t,.35,eave,.35,0x892e1c)
        m.box(u,.22,.86*t,.57,.44,.57,0x827469,'stone')
        m.box(u,eave-.4,.86*t,.69,.28,.65,0x49635d)
      }
      m.box(u,eave*.46,0,.16,eave-.62,1.63,0x7e2a19)
      for(let i=0;i<5;i++)m.box(u,eave*(.14+.157*i),0,.21,.086,1.6,0x472d25)
      block(u,0,.56,2.2,eave)
    }
    m.box(0,eave-.29,0,5.95,.58,2,0x6f261d)
    m.panel('beamPaint',0,eave-.29,1.01,5.84,.4,0xecce9b,[0,0,2,1])
    tiledRoof(m,7.36,4.04,1.38,'house',eave)
    block(0,0,7.36,4.04,eave+1.38,eave-.61)
    finish('院门')
  }
  courtPaving(root,kit)
  const [gx,gz]=garden
  const base=frame(gx,gz)
  base.m.box(0,.01,0,4.98,.08,4.98,0x978a79,'stone')
  for(let j=-6;j<=6;j++)base.m.box(0,.069,.38*j,4.82,.047,.37,j%3?0x80553e:0x734b31)
  base.block(0,0,4.98,4.98,.0925)
  base.finish('棋亭木座')
}

export function courtPaving(root,kit){
  const paving=kit.road.clone()
  paving.userData.courtStone=true
  paving.name='宫道·青砖'
  paving.onBeforeCompile=kit.road.onBeforeCompile
  paving.customProgramCacheKey=kit.road.customProgramCacheKey
  paving.polygonOffset=true
  paving.polygonOffsetUnits=-1
  paveAudience(root,paving)
  for(const [x,z,w,d] of courtPaths)
    slab(root,paving,x,w>d?-.092:-.076,z,w,.2,d,3.4)
}
