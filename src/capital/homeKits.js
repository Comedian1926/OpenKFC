import {caneBench} from './southwestStoops.js'
import {roomDetails,paperShade} from './southwestInteriors.js'
import {northStations,northShade} from './northInteriors.js'
import {elevations} from './southwestRooms.js'
import {meshWriter} from '../architecture/mesh.js'
import {hanging} from '../architecture/shops.js'
import {stationTops} from './familyRooms.js'

const oak=0x4f3023,cedar=0x885332,elm=0xa3764d,iron=0x4e4941
const signs=[-1,1]
function workshop(m,kind,fitted=false){
  if(kind==='cane')return caneBench(m)
  if(kind==='scales'){
    m.box(0,.206,0,2.31,.412,1.134,elm)
    for(const s of signs)m.box(s*.536,1.03,.31,.137,1.62,.141,oak)
    m.box(0,1.751,.31,1.49,.16,.151,cedar)
    m.beam([-.99,1.54,-.06],[.99,1.27,-.06],.084,.102,oak)
    m.box(0,1.606,.126,.058,.327,.393,oak)
    for(const s of signs){
      const x=s*.74,h=.768-s*.105
      m.lathe(x,h-.13,-.086,[[.12,0],[.333,.127],[.29,.134],[.09,.058]],0xb69454,'wood',10)
      for(const t of signs)m.beam([x,h+.609,-.06],[x+t*.3,h,-.086],.026,.026,elm)
    }
  }else if(kind==='jars'){
    for(const s of signs){
      m.lathe(s*.568,.013,0,[[.29,0],[.461,.322],[.505,.789],[.378,.942],[.24,1.019],[.247,1.133]],s<0?0x535e55:0x6b4f39,'glaze',13)
      m.lathe(s*.568,1.043,0,[[.32,0],[.251,.148],[0,.159]],0x956049,'wood',11)
    }
  }else if(kind==='bed'){
    m.box(0,.32,0,2.32,.46,1.18,cedar)
    if(!fitted){
      m.box(0,.605,0,2.26,.13,1.14,0x527472,'loom')
      m.box(-.84,.775,0,.37,.209,.86,0xbd9e76,'loom')
    }
    for(const s of signs)m.box(1.135*s,.386,0,.072,.756,1.18,oak)
    for(let j=-2;j<=2;j++)m.box(j*.429,.325,-.593,.377,.32,.024,elm)
  }else if(kind==='oven'){
    m.box(0,.414,0,2.32,.828,1.16,0x9e8c76,'stone')
    m.box(0,.836,0,2.34,.094,1.19,0x81756a,'stone')
    for(const s of signs){
      m.lathe(s*.55,.857,0,[[.24,0],[.393,.194],[.419,.24],[.34,.246],[.21,.103]],iron,'wood',11)
      m.box(s*.55,.346,-.587,.56,.52,.033,0x311f17)
      m.box(s*.55,.61,-.589,.74,.11,.061,iron)
    }
  }else if(kind==='loom'){
    for(const s of signs){
      m.box(s*1.049,1.072,.433,.13,2.144,.142,cedar)
      m.beam([s*1.049,.036,-.503],[s*1.049,1.742,.433],.097,.115,oak)
    }
    for(const y of [1.1,2.11])m.box(0,y,.433,2.322,.14,.142,oak)
    hanging(m,0,2.071,.315,1.81,1.01,1,.043)
    m.box(0,.748,-.321,2.29,.113,.45,elm)
    for(let i=-6;i<=6;i++)m.beam([i*.14,1.136,.315],[i*.14,.802,-.381],.027,.044,0xbda383)
  }else if(kind==='chest'){
    m.box(0,.533,0,2.26,1.029,1.12,cedar)
    m.box(0,1.049,0,2.34,.114,1.19,elm)
    for(const s of signs){
      m.box(s*.49,.512,-.56,.94,.884,.035,oak)
      for(const y of [.283,.742]){
        m.box(s*.49,y,-.583,.883,.389,.035,cedar)
        m.box(s*.49,y,-.603,.19,.058,.058,0xbd9352)
      }
    }
  }else{
    for(const s of signs)for(const t of signs)m.box(s*.99,.374,t*.413,.12,.748,.121,oak)
    m.box(0,.781,0,2.33,.118,1.16,cedar)
    m.box(0,.66,0,2.065,.16,.854,oak)
    if(kind==='study'){
      for(const s of signs)m.box(s*.976,1.281,.314,.084,.926,.427,oak)
      for(const h of [1.272,1.702]){
        m.box(0,h,.314,2.152,.081,.454,elm)
        for(let k=0;k<4;k++)m.box(-.6+.334*k,h-.214,.281,.277,.313,.338,k%2?0x9f8862:0x616b61)
      }
    }
  }
}
export function frontStation(art,front){
  const {station}=elevations[front],m=meshWriter(art)
  if(northStations[front])northStations[front](m)
  else{
    workshop(m,station,true)
    roomDetails[station](m)
  }
  return m.finish('巷内·'+front)
}

export function hallLamp(art,elevation,front,cord=true){
  const lamp=meshWriter(art)
  // In fitted rooms the cord ends just inside the ceiling slab.
  const top=elevation?3.66-elevation.lamps[0][1]:1.555
  const paper=northStations[front]?northShade(lamp,front):elevation&&paperShade(lamp,elevation.station)
  const bottom=paper?.16:.225,width=paper?.021:.035
  if(cord)lamp.box(0,(top+bottom)/2,0,width,top-bottom,width,oak)
  if(!paper){
    lamp.lathe(0,-.28,0,[[.144,0],[.203,.089],[.203,.458],[.144,.548]],0xf5be76,'lantern',8)
    for(const s of signs){
      lamp.box(0,s*.259,0,.337,.083,.337,oak)
      for(const t of signs)lamp.box(s*.143,0,t*.143,.021,.48,.021,cedar)
    }
  }
  return lamp.finish(paper?'巷内·纸灯':'里坊·堂灯')
}

export function stationKits(art,batch){
  const kits={fitted:{},shades:{}}
  for(const [front,elevation] of Object.entries(elevations)){
    kits.fitted[front]=batch(frontStation(art,front),1,true)
    kits.shades[front]=batch(hallLamp(art,elevation,front),1,false)
  }
  for(const kind of Object.keys(stationTops)){
    const m=meshWriter(art)
    workshop(m,kind)
    kits[kind]=batch(m.finish('里坊·'+kind),48,true)
  }
  kits.lamp=batch(hallLamp(art),96,false)
  kits.shade=batch(hallLamp(art,null,null,false),24,false)
  return kits
}
