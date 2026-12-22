import {facing} from './capital/bearing.js'
import {courtOffset} from './capital/scale.js'
import {towers} from './capital/courtPlan.js'
import {rainbow,pier} from './capital/bridgeMarket.js'
import {span,forms} from './capital/compounds.js'
import {wares} from './capital/wares.js'
// One foreground event at a time, chosen by proximity. A silent period leaves
// only wind, water, temple bells and the score. Hours follow the four sky slots.
const trades={
  五味斋:['chop','chop','tea','pack'],张记绸庄:['cloth','loom','cloth','pack'],
  三元楼:['sweep','tea','bell',null],清风客栈:['bell','tea','bell','bell'],
  同春堂:['pestle','tea','tea','pack'],丰乐楼:['sweep','tea','tea','tea'],
  孙羊正店:['pack','crock','crock','pack'],梨香斋:['pestle','chop','cloth','pack']
}
export function sources(buildings){
  const shops=buildings.filter(b=>b.south).map(({x,z,w,sign})=>({
    x:x-Math.sign(x)*(w*.5+1),z,schedule:trades[sign]
  }))
  return shops.concat([
    ...towers.map(([x,z,,,s])=>({x,z:z+courtOffset,schedule:s<0?['bell',null,'bell',null]:[null,'drum',null,'drum']})),
    {x:144,z:courtOffset-554,schedule:['chop','crock','chop',null]},
    {x:-202,z:courtOffset-735,schedule:['tea','tea',null,null]},
    {x:rainbow.x+pier.x,z:rainbow.z+pier.z,schedule:['winch','winch','pack',null]},
    {x:rainbow.x-5.7,z:rainbow.z+24.2,schedule:['tea','tea','crock',null]},
    {x:rainbow.x-5.25,z:rainbow.z-26.5,schedule:['sweep','cloth','pack','bell']},
    {x:30,z:15.6,schedule:['winch','winch','pack','bell']},
    {x:-26,z:-16.6,schedule:['sweep','tea','lute','lute']},
    {x:9,z:-98,schedule:['drum','bell','drum','drum']},
    {x:41,z:55,schedule:['winch','winch','cloth','bell']}
  ])
}
// Cache by page object so crossing a tile boundary does not restart an
// audible event. Weak keys let all associated sounds leave with the tile.
const activities={
  herbs:trades.同春堂,silk:trades.张记绸庄,inn:trades.三元楼,
  wine:trades.孙羊正店,stage:['sweep','pack','cloth',null],
  cake:trades.梨香斋,noodles:trades.五味斋,feast:['sweep','crock','pack',null]
}
export function wardSources(districts){
  const cache=new WeakMap()
  return (x,z)=>{
    const nearby=[]
    if(!districts)return nearby
    for(let i=Math.floor((x-18)/span);i<=Math.floor((x+18)/span);i++)
      for(let j=Math.floor((z-18)/span);j<=Math.floor((z+18)/span);j++){
        const lots=districts.at(i*span+1,j*span+1)
        if(!cache.has(lots))cache.set(lots,lots.filter(p=>p.trade).map(p=>{
          const offset=forms[p.type][1]/2+1
          const [style,,kind]=wares[p.trade]
          const schedule=kind==='bamboo'?['sweep','pack','pack',null]:activities[style]
          if(p.stand)return {x:p.stand.x,z:p.stand.z,schedule}
          const [c,s]=facing(p)
          return {x:p.x+s*offset,z:p.z+c*offset,schedule}
        }))
        nearby.push(...cache.get(lots))
      }
    return nearby
  }
}
export function audible(spots,x,z,yaw,phase,y=0){
  let best=10,event=null
  for(const source of spots){
    const dx=source.x-x,dz=source.z-z
    const d=Math.hypot(dx,dz,y)
    if(d>=best||!source.schedule[phase])continue
    best=d
    event={source,kind:source.schedule[phase],gain:(1-d/10)**1.45,
      pan:.86*(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(1,d)}
  }
  return event
}

const sounds={
  bell:[1547,.47,[0,.27]],tea:[1193,.21,[0,.13,.53]],crock:[376,.19,[0,.31]],
  winch:[198,.093,[0,.25,.5,.75]],pack:[144,.134,[0,.18,.76]],
  pestle:[314,.12,[0,.32,.64,1.06]],chop:[407,.08,[0,.12,.24,.74]],
  drum:[86,.73,[0,.82]],loom:[269,.067,[0,.093,.36,.46]],lute:[293,.85,[0,.21,.62,1.15]]
}
// The same short noise buffer supplies brushing cloth and a closing shutter.
export function playStreet(ctx,channel,noise,strike,event,t){
  const {kind}=event
  if(['cloth','sweep','pack','loom'].includes(kind)){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),envelope=ctx.createGain()
    src.buffer=noise
    filter.type='bandpass'
    filter.frequency.value=kind==='cloth'?1830:685
    filter.frequency.exponentialRampToValueAtTime(420,t+.54)
    envelope.gain.setValueAtTime(0,t)
    envelope.gain.linearRampToValueAtTime(.14,t+.116)
    envelope.gain.exponentialRampToValueAtTime(.0001,t+.6)
    src.connect(filter).connect(envelope).connect(channel)
    src.start(t,1.31,.61)
  }
  if(!sounds[kind])return
  const [hz,tail,rhythm]=sounds[kind]
  const overtone=kind==='bell'?2.68:kind==='tea'?2.19:1.997
  const partials=[[1,1,tail],[overtone,.48,tail*.7],[3.21,.18,tail*.45]]
  rhythm.forEach((beat,i)=>{
    const f=kind==='lute'?[1,1.125,1.5,1.33][i]:1-.04*(i%3)
    strike(channel,partials,t+beat,hz*f,hz>1000?.077:.125)
  })
}
