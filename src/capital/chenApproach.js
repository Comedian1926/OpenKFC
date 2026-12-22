// Travellers arrive through the centre of the gate. The backs of the
// roadside houses face that route. Put deliveries and refreshments here,
// leaving doors and the residential stalls on the alley side unchanged.
const pitches=[
  // owner x/z, road-side x/z, facing, cover, stock
  [1083.86,-4812.28,1090.3,-4813.6,1,'awning','cakes'],
  [1085.11,-4797.17,1092.1,-4795.8,1,'plain','herbs'],
  [1115.04,-4812.28,1107.9,-4814.8,3,'stack','freight'],
  [1114.32,-4800.84,1108.1,-4802.3,3,'parasol','tea'],
  [1113.30,-4790.26,1107.9,-4789.1,3,'plain','fruit']
]
export function chenPitches(lots){
  for(const [u,v,x,z,side,style,kind] of pitches){
    const owner=lots.find(o=>o.roof&&Math.abs(o.x-u)<.1&&Math.abs(o.z-v)<.1)
    if(!owner||owner.trade||owner.stand)continue
    const parts=[{x,z,w:.545,d:1.195,h:style==='stack'?1.17:1.38,min:0}]
    if(style==='awning'||style==='parasol'){
      const round=style==='parasol'
      parts.push({x,z,w:round?1.37:.96,d:1.405,h:round?2.93:2.86,min:2.18})
    }
    owner.stand={detached:true,x,z,side,kind,style,parts}
  }
}
