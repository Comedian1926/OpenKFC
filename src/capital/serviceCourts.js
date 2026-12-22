import {meshWriter} from '../architecture/mesh.js'
import {annexFittings} from './annexFittings.js'
import {place} from '../craft.js'

// Fixed districts inside the streamed city's exclusion zone. Each site
// records centre, entrance quarter-turn and use (store, kitchen, workshop).
export const courts=[
  [-128,-30,1,0],[69,-32,3,1],[134,-32,3,1],[-129,31,1,1],[-45,31,3,0],
  [134,33,3,1],[27,-75,3,0],[-127,-46,1,2],[-27,-49,2,2],[128,-60,3,0],
  [129,-76,3,0],[-128,-90,1,2],[-50,-101,0,1],[104,-101,0,1],[127,-91,3,2],
  [-125,46,1,1],[116,71,2,1],[-124,76,1,1],[-75,64,0,0],[-61,77,1,2],
  [-128,91,1,2],[-101,102,2,1],[-63,101,2,2],[-38,100,2,1],[28,103,2,2],
  [66,102,2,2],[104,100,2,1],[-28,143,1,0],[-239,-358,1,0],[-158,-333,2,1],
  [-93,-347,3,2],[-144,-322,2,2],[-50,-344,0,2],[-37,-321,2,2],[33,-169,3,1],
  [58,-328,0,0],[-51,-294,2,0],[-22,-143,2,0],[22,-143,2,1],[70,-292,2,0],
  [110,-316,0,2],[-239,-289,1,1],[151,-280,2,1],[178,-302,0,1],[206,-299,0,0],
  [-94,-289,0,2],[272,-287,0,0],[297,-276,3,1],[110,-274,0,0],[146,-264,3,2],
  [191,-250,2,2],[244,-271,0,2],[296,-260,3,2],[164,-258,0,2],[216,-246,3,0],
  [-253,-232,1,0],[300,-232,3,0],[-213,-227,0,0],[248,-207,2,2],[289,-209,2,2],
  [-252,-203,1,2],[-185,-215,0,1],[-135,-191,3,2],[-131,-164,1,0],[-96,-191,1,1],
  [70,-192,1,2],[123,-192,3,2],[217,-190,3,0],[259,-176,3,2],[286,-176,3,0],
  [162,-164,3,1],[177,-175,0,2],[216,-161,3,0],[283,-161,3,0],[-137,-148,3,0],
  [-257,-143,0,1],[-239,-133,1,0],[177,-123,2,2],[283,-133,3,0],[-266,-120,1,2],
  [-204,-119,3,1],[-136,-121,3,2],[-239,-80,2,1],[-145,-80,2,0],[143,-94,1,0],
  [180,-103,0,1],[285,-91,3,1],[-212,-65,2,2],[-185,-66,2,0],[-136,-64,3,2],
  [234,-50,2,0],[273,-62,3,0],[-146,-39,2,0],[141,-51,1,0],[-270,-45,0,2],
  [-246,-35,3,0],[-231,-31,0,2],[-256,35,3,2],[236,37,1,0],[-292,49,1,1],
  [152,50,0,2],[180,51,0,0],[259,65,3,1],[-257,105,2,2],[-174,90,1,2],
  [-136,104,3,1],[-295,118,1,0],[-160,120,1,1],[-204,136,3,0],[-185,135,1,2],
  [-212,176,2,1],[-62,162,1,2],[58,173,2,1],[-170,175,1,1],[-118,187,2,0],
  [-95,174,3,2],[-76,175,1,1],[-50,187,2,0],[-26,176,3,2],[99,163,0,1],
  [137,174,3,2],[-26,191,3,2],[74,190,1,0],[124,199,2,0],[53,204,3,2],
  [137,190,0,2],[245,205,3,0],[53,-309,0,1],[128,-288,2,1],[241,-291,0,0],
  [-143,-206,3,2],[276,-195,2,2],[-171,42,2,1],[246,51,1,2],[-294,89,1,1],
  [185,79,0,1],[-122,124,3,2],[165,137,2,2],[174,124,1,2],[-162,143,1,0],
  [-105,144,3,0],[-77,133,0,1],[-41,133,0,0],[34,134,0,1],[62,143,3,2],
  [116,142,1,2],[-162,161,3,2],[175,199,1,1],[91,227,2,0],[128,226,2,1],
  [173,235,1,1],[221,246,2,1],[130,-124,3,1],[30,-88,0,1],[-26,-86,0,2],
  [-40,-48,2,0],[38,-30,0,2],[-26,44,0,1],[38,62,2,0],[-66,64,2,1],
  [50,82,2,1],[74,84,2,0],
]

// Bake with the existing residential cells. Keep the existing addresses and
// four courses per pitch, with the same camber as the walkable roof.
export function serviceCourts({distant,detail,materials,structures,obstacle,shade}){
  const wood=0x543827,dark=0x38281e
  const fittings=new Map()
  for(const [x,z,turn,use] of courts){
    const m=meshWriter(materials),side=!!(turn%2)
    const w=side?4.2:6.2,d=side?6.2:4.2
    const roof={side,hw:3.64,hd:2.64,hip:0,wing:0,cap:.14,
      eave:[2.94,3.21,3.46][use],rise:[1.16,1.38,1.29][use]}
    const {hw,hd,eave,rise}=roof
    const plaster=[0xbba68b,0xd4c4a4,0xc6b69e][use]
    const tile=[0x696862,0x73736b,0x566264][use]
    const door=use===1?-2:0,c=[1,0,-1,0][turn],s=[0,1,0,-1][turn]
    function solid(a,b,w,d,h,min=0){
      obstacle(x+c*a+s*b,z-s*a+c*b,side?d:w,side?w:d,h,min)
    }
    const variant=Math.abs(x*7+z)%3,key=3*use+variant
    if(!fittings.has(key)){
      const kit=meshWriter(materials),parts=[]
      for(const px of [-1,1])kit.box(px,eave-.47,0,.136,.17,3.82,wood)
      for(const a of [0,2]){
        kit.face(a)
        for(const px of [-2,0,2]){
          if(a===0?!use:px===-door)continue
          // Keep the plaster behind the bench clear of competing lattice.
          if(!a&&use===2&&!px)continue
          const high=a===2&&use===2
          kit.panel('paper',px,1.52,-1.885,1.7,high?1.42:.86,0xf4dba1,[0,0,1,.24])
          for(const k of [-1,1])kit.box(px,1.52+k*(high?.74:.46),-1.85,1.84,.075,.12,wood)
        }
        for(const px of [-1,1])kit.box(px,(eave-.2)/2,-1.87,.12,eave-.2,.12,wood)
      }
      kit.face(0)
      annexFittings(kit,use,variant,(...part)=>parts.push(part))
      fittings.set(key,{template:kit.finish('坊内用具'),parts})
    }
    const {template,parts}=fittings.get(key)
    place(detail,template.clone(),x,.2,z,turn*Math.PI/2)
    for(const [a,b,width,depth,h] of parts)solid(a,b,width,depth,.2+h)
    m.box(0,.1,0,6.38,.2,4.38,0x756a5e,'stone')
    solid(0,0,6.38,4.38,.2)
    m.box(door,.23,2.03,1.84,.06,.26,wood)
    solid(door,2.03,1.84,.26,.26)
    const wall=(a,b,width,depth,h=eave)=>{
      m.box(a,(h+.2)/2,b,width,h-.2,depth,plaster,'lime')
      solid(a,b,width,depth,h)
    }
    for(const k of [-1,1]){
      wall(k*3,0,.2,3.8)
      const width=2.22-k*door
      wall(door+k*(.88+width/2),2,width,.2)
      m.box(door+k*.88,1.39,2.02,.11,2.38,.29,wood)
      m.box(door+k*.81,1.39,1.72,.072,2.26,.54,dark)
      solid(door+k*.81,1.72,.072,.54,2.52)
    }
    wall(0,-2,6.2,.2)
    m.box(door,(eave+2.52)/2,2,1.76,eave-2.52,.2,plaster,'lime')
    m.box(door,2.52,2,1.94,.14,.38,wood)
    solid(door,2,1.94,.38,eave,2.45)
    m.box(0,eave-.08,0,6.53,.21,4.55,dark)
    for(const a of [0,2]){
      m.face(a)
      const y=t=>eave+rise*t*(.53+.47*t)
      const point=(s,t)=>[s*hw,y(t),hd*(1-t)]
      for(let k=0;k<4;k++){
        const t=k/4,u=t+.25
        m.quad('tiles',tile,point(-1,t),point(1,t),point(1,u),point(-1,u),[0,t,3,u])
      }
      m.box(0,eave-.07,hd-.03,2*hw,.145,.14,dark)
      for(const px of [-3,-1,1,3])m.box(px,eave/2,2.11,.145,eave,.16,wood)
      m.panel('wood',0,eave-.32,2.13,6.2,.18,wood)
      for(const px of [-2,0,2]){
        if(!a&&px===door||a&&use===2&&!px)continue
        if(use||!a){
          const window=use===2&&!a
          m.panel('paper',px,1.72,2.14,1.7,window?1.42:.86,0x8a7352,[0,0,1,.24])
          m.box(px,window?.96:1.24,2.24,1.82,.11,window?.52:.28,wood)
        }
      }
      m.face(a+1)
      for(let k=0;k<4;k++){
        const t=k/4,u=t+.25
        const edge=(s,v)=>[s*Math.min(2.1,hd*(1-v)),y(v),3.1]
        m.quad('lime',plaster,edge(-1,t),edge(1,t),edge(1,u),edge(-1,u))
      }
      m.panel('wood',0,eave/2,3.12,.16,eave,wood)
    }
    m.face(0)
    m.box(0,eave+rise+.05,0,hw*2+.16,.18,.21,0x484640,'stone')
    place(distant,m.finish('坊内厢房'),x,0,z,turn*Math.PI/2)
    shade(x,z,w*1.6,d*1.6,distant)
    obstacle(x,z,w,d,eave+rise,eave-.185,roof)
    structures.push({x,z,w,d,floors:1,kind:'annex',sign:['库房','灶间','木作间'][use]})
  }
}
