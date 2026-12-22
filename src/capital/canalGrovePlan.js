import {waters} from './survey.js'
import {addressKey} from './trades.js'
import {rng} from '../craft.js'

// Stations measured along X (Jinshui) or Z (Wuzhang), in the gaps between
// the old landing kits. Each group has an independent upstream pin. The
// short bare stretches and staggered banks frame the view across the water.
// [bank, station, length, shelf width, willow offsets]. Positive is the
// south/west bank. Keep the stone lip and both wheel tracks intact.
const jinshui=[
  [-1,-1195,27,.83,[3,16,23]], [1,-1188,12,1.02,[]],
  [1,-1166,29,.93,[8,19]], [-1,-1154,17,.66,[12]],
  [-1,-1064,21,.9,[5,13]], [1,-1055,15,.68,[9]],
  [1,-1031,24,1.06,[2,9,21]], [-1,-1020,12,.65,[]],
  [-1,-933,23,.71,[3,11,20]], [1,-923,16,1.06,[]],
  [1,-899,23,.97,[4,16]], [-1,-889,12,.78,[8]],
  [-1,-863,31,1.01,[3,12,26]], [1,-855,10,.77,[]],
  [1,-835,23,.9,[8,19]], [-1,-824,14,.65,[6]],
  [1,-744,21,.81,[4,17]], [-1,-740,12,.97,[]]
]
const wuzhang=[
  [1,-2062,27,1.42,[5,14,24]], [-1,-2046,17,.85,[]],
  [-1,-2024,18,1.2,[3,15]], [1,-1925,29,1.28,[8,21]],
  [-1,-1912,18,1.52,[]], [-1,-1887,16,.9,[5,13]],
  [1,-1792,31,1.49,[4,20,27]], [-1,-1786,12,.88,[]],
  [-1,-1758,24,.97,[3,12]], [1,-1752,15,1.33,[]],
  [-1,-1724,19,1.32,[5,16]], [1,-1681,16,1.06,[9]],
  [-1,-1588,35,.97,[4,13,29]], [1,-1573,15,1.47,[]],
  [1,-1551,21,1.38,[3,17]], [-1,-1451,16,1.54,[]],
  [1,-1444,26,.84,[4,13,23]], [-1,-1419,24,1.28,[6,17]],
  [1,-1317,18,.96,[7]], [-1,-1311,12,1.38,[]],
  [-1,-1184,24,1.32,[5,19]], [1,-1177,13,.86,[]],
  [1,-1157,17,.96,[2,12]], [-1,-1150,11,1.28,[]],
  [-1,-1131,31,1.46,[4,15,22]], [1,-1129,14,.89,[7]],
  [1,-1100,17,1.41,[8]], [-1,-1097,12,.89,[]],
  [1,-1075,13,1.13,[6]], [1,-1020,18,1.49,[4,13]],
  [-1,-1011,24,.86,[8]], [1,-993,17,1.42,[]],
  [-1,-985,11,1.21,[6]], [1,-910,27,.92,[3,10,24]],
  [-1,-906,14,1.36,[]], [-1,-882,19,1.39,[4,15]],
  [1,-874,13,1.19,[8]]
]

// The centreline tangent and normal are exact on these straight pieces
// of the routed polygon. Local +Z points down the slope towards the river.
function section(channel,side,t){
  const {path,w}=waters[channel],axis=channel===1?1:0
  const i=path.findIndex(p=>p[axis]>=t)
  const [x,z]=path[i-1],[a,b]=path[i],length=Math.hypot(a-x,b-z)
  const u=(a-x)/length,v=(b-z)/length
  const at=(station,setback)=>{
    const run=(station-path[i-1][axis])/(axis?v:u)
    return [x+run*u-side*v*(w+setback),z+run*v+side*u*(w+setback)]
  }
  return {at,yaw:Math.atan2(side*v,-side*u)}
}

export function canalPlanting(){
  const plants=[]
  for(const [channel,runs] of [[2,jinshui],[1,wuzhang]]){
    for(const [side,start,length,toe,trees] of runs){
      const {at,yaw}=section(channel,side,start)
      const r=rng(addressKey(start,side*channel))
      const id=channel+'/'+side+'/'+start
      function add(kind,station,setback,y,width,height,depth,angle){
        const [x,z]=at(station,setback)
        const rand=rng(addressKey(x,z))
        const p={id:id+'/'+kind+'/'+station.toFixed(2),kind,x,z,y,width,height,depth,
          channel,side,setback,yaw:angle,tone:.78+.31*rand(),age:rand()}
        plants.push(p)
        return p
      }
      for(const offset of trees){
        const rand=rng(addressKey(start+offset,side))
        const height=.79+.34*rand(),width=height*(.79+.16*rand())
        const p=add('willow',start+offset,1.03+.46*rand(),0,width,height,width,yaw+.47*rand()-.235)
        p.variant=rand()<.5?0:1
        p.contact={x:p.x,z:p.z,w:.38*width,d:.38*width,h:3.5*height,min:0}
      }
      // Low coppice retreats inland on the cut bank. On the shallower
      // slip-off slope, rushes wrap around gravel tongues below the coping.
      const bar=toe>(channel===1?1.22:.87)
      for(let s=1+r()*2;s<length-1;s+=3.5+r()*5){
        const run=Math.min(length-s,1.6+r()*3.4)
        for(let j=0;j<run;j+=.62+r()*.38){
          if(trees.some(t=>Math.abs(t-s-j)<.85))continue
          const brush=j<run*.68&&r()<.68,size=.42+.22*r()
          add(brush?'osier':'smartweed',start+s+j,1.09+.26*r(),-.024,size,
            size*(bar?.64:.94)*(.74+r()*.58),size*.82,r()*6.28)
        }
      }
      for(let s=0;s<length-4;){
        const run=Math.min(length-s,4.1+5*r())
        const width=toe*(.82+.18*r())
        add('shelf',start+s+run/2,0,-1.09,run,bar?.92:.56,width,yaw)
        for(let j=.65+r()*.83;j<run-.55;j+=.49+r()*.52){
          const centre=Math.sin(j/run*Math.PI)
          const setback=width*(.34+centre*.21+.14*r())
          const kind=!bar&&r()<.57?'smartweed':channel===2&&r()<.59?'cattail':'reed'
          const size=width*(.47+.21*r())
          add(kind,start+s+j,-setback,-1.095,size,
            (.43+.49*centre)*(.76+.42*r())*(channel===2?.83:1),size*.73,r()*6.28)
        }
        s+=run+.24+r()*(bar?1.4:3.6)
      }
    }
  }
  return plants
}

// Look over the low bars, down the path under paired trees, then back
// upstream. The sight target can cross the channel, the path never does.
function walk(channel,side,stops){
  return stops.map(([t,forward,offset,pitch,pause])=>{
    const {at}=section(channel,side,t)
    return [...at(t,4.6),...at(t+forward,offset),pitch,0,pause??0]
  })
}
export const canalGroveWalks=[
  {name:'金水河柳下看蒲湾',path:walk(2,-1,[
    [-1198,18,2,.08],[-1178,15,-6,.02],[-1159,19,-8,-.1],[-1136,22,1,.08],
    [-1115,17,-3,.01],[-1090,20,2,.1],[-1066,18,-4,.07],[-1045,16,-9,.03],
    [-1023,14,-8,-.05],[-1002,24,0,.08],[-980,21,3,.06],[-956,25,-4,.09],
    [-935,19,3,.14],[-916,16,-7,-.09,.5],[-894,17,-5,.02],[-870,17,2,.15],
    [-850,19,-3,.03],[-830,13,-9,-.06],[-805,18,2,.08],[-782,19,-2,.06],
    [-759,13,-7,.02],[-738,-16,-6,-.07,1]
  ])},
  {name:'五丈河西岸穿芦湾',path:walk(1,1,[
    [-1188,18,-8,.07],[-1164,19,1,.1],[-1140,21,-7,.03],[-1117,18,-10,.08],
    [-1094,15,0,-.08],[-1073,24,1,.11],[-1050,16,-8,.03],[-1026,18,2,.13],
    [-1005,11,-6,-.08,.6],[-985,19,-4,.05],[-964,21,1,.07],[-939,17,-5,.02],
    [-916,19,3,.16],[-897,13,-7,-.06],[-879,17,-8,.04],[-859,19,0,.08],
    [-838,27,-6,.05],[-817,-21,-6,.09,1]
  ])}
]
