// Neighbourhood specialities are art direction, not a census of Song trades.
// Reuse atlas cells, counters and recipes from the hand-built central streets.
const districts=[
  ['米行','糧斛','邸店','竹器','果子行','瓷器'],
  ['紙畫','書畫','筆墨','茶坊','香藥','花絹'],
  ['綾羅','花絹','瓷器','熟藥','綾羅','藥鋪'],
  ['蒸餅','湯餅','腳店','酒肆','花果','客店']
]
const everyday=['茶坊','客店','湯餅','花果','生藥','蒸餅','酒肆','素茶']
export const shopTypes=new Set([7,8,9,11,16,17,22,23])
export const trades=[...new Set([...districts.flat(),...everyday])]
export function addressKey(x,z){
  let k=Math.imul(Math.round(x*32),0x9e3779b1)^Math.imul(Math.round(z*32),0x85ebca77)
  k=Math.imul(k^(k>>>16),0x7feb352d)
  return (k^(k>>>15))>>>0
}
export function shopTrade(x,z,neighbours=[]){
  const key=addressKey(x,z)
  const area=Math.abs(z)<160?0:z< -1700?1:x>0?2:3
  const choices=key%5<2?everyday:districts[area]
  const start=(key>>>5)%choices.length
  for(let j=0;j<choices.length;j++){
    const trade=choices[(start+j)%choices.length]
    if(!neighbours.some(p=>p.trade===trade&&(p.x-x)**2+(p.z-z)**2<26**2))return trade
  }
  return choices[start]
}


// Both the live plot and baked horizon know the address to one centimetre.
// Limewash, clay render, smoke-darkened plaster and red ochre. A shared
// neighbourhood bias is broken up by the individual centimetre address.
const washes=[[.86,.83,.77],[.63,.51,.41],[.48,.45,.42],[.58,.30,.205]]
export function wallWash(x,z){
  const u=Math.round(x*100),v=Math.round(z*100)
  const key=addressKey(u/100,v/100)
  const district=addressKey(Math.floor(u/8300),Math.floor(v/8300))
  const roll=((key>>>10)%100+(district%17))%100
  return washes[roll<22?0:roll<59?1:roll<91?2:3]
}
export function addressTint(color,x,z,wall=false){
  const n=addressKey(Math.round(x*100)/100,Math.round(z*100)/100)
  const light=.74+.31*(n&255)/255,clay=((n>>>8)&255)/255-.5
  color.setRGB(light+.14*clay,light,light-.22*clay)
  if(wall){
    const [r,g,b]=wallWash(x,z)
    color.r*=r;color.g*=g;color.b*=b
  }
  return color
}
