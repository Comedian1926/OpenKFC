import {waters} from './survey.js'
import {datum} from './relief.js'
import {addressKey} from './trades.js'
import {rng} from '../craft.js'
import {waterAnchor} from '../swimWake.js'

// The entire reach is revetted. Read each mitred face independently,
// including the four bends where the tow lane leaves the old map line.
// Station is world X on the stone edge. Local +Z faces the fairway.
const {sections}=waters.find(w=>w.name==='汴河')
function bank(side,station){
  const k=(1+side)/2,i=sections.findIndex(row=>row[k][0]>station)
  const [x,z]=sections[i-1][k],[a,b]=sections[i][k]
  const slope=(b-z)/(a-x),u=-side/Math.hypot(1,slope),v=u*slope
  const base=z+(station-x)*slope
  return {yaw:Math.atan2(-v,u),at:(along,wet)=>({
    x:station+u*along-v*wet,z:base+v*along+u*wet
  })}
}

// Dry verge pockets [bank, west, east, willow stations]. Break the
// planting across loading fronts, at gate approaches and under bridges.
// The busy straight with existing skiffs and willow rows only gets scrub.
const verges=[
  [-1,-3623,-3603,-3616], [1,-3615,-3602],
  [1,-3494,-3469,-3488,-3474], [-1,-3481,-3450,-3462],
  [-1,-3377,-3350,-3373,-3361], [1,-3380,-3366,-3377],
  [-1,-3320,-3299,-3314], [1,-3305,-3270,-3296,-3276],
  [-1,-3203,-3164,-3181,-3170], [1,-3202,-3180,-3197],
  [1,-3146,-3129,-3138], [-1,-3129,-3106,-3120,-3109],
  [1,-3024,-3012], [-1,-2955,-2944], [1,-2906,-2897],
  [-1,-2737,-2730], [1,-2694,-2684],
  [1,-2580,-2559,-2574], [-1,-2567,-2545,-2553],
  [-1,-2484,-2466,-2474], [1,-2486,-2451,-2461],
  [-1,-2433,-2400,-2430,-2415,-2406], [1,-2426,-2395,-2399],
  [-1,-2336,-2307,-2331,-2311], [1,-2310,-2295],
  [1,-2283,-2244,-2278,-2268,-2250], [-1,-2261,-2246,-2256],
  [-1,-2159,-2123,-2142,-2129], [1,-2147,-2116,-2140],
  [1,-2066,-2039,-2058,-2042], [-1,-2055,-2046],
  [-1,-2020,-1994,-2014,-2004], [1,-2024,-2006,-2020],
  [-1,-1986,-1960,-1983], [1,-1962,-1952,-1957],
  [1,-1943,-1916,-1932,-1922], [-1,-1905,-1882,-1894],
  [1,-1864,-1824,-1858,-1842,-1833], [-1,-1855,-1831,-1838],
  [-1,-1777,-1746,-1771,-1762], [1,-1763,-1743,-1756],
  [-1,-1740,-1726,-1730], [1,-1716,-1701,-1709],
  [-1,-1687,-1675,-1684], [1,-1638,-1623,-1633], [-1,-1642,-1626,-1637]
]

// Taller, narrow crowns set back behind the towpath. These addresses
// are in the gaps beside westTow approaches, outside their paved fans.
const streets=[
  [-3338,-82.9],[-3315,-36],[-3259.65,-25],[-3155,-87],[-3142,-86.6],
  [-3009.5,-100],[-2850.5,-96],[-2811,-36],[-2804.5,-98],[-2582,-101],
  [-2480,-34.05],[-2454,-78.05],[-2426,-28.05],[-2316,-78.9],
  [-2289,-35.6],[-2204,-23],[-2156,-97.95],[-2000,-77.85]
]

// Small depositional tongues in the lee of the bends. Leave water
// between their back edge and the masonry. No grading or path changes.
// [bank, centre station, length, breadth, dominant stand]
const bars=[
  [1,-3485,14,1.42,'reed'],[1,-3467,9,1.19,'cattail'],
  [-1,-3369,18,1.85,'cattail'],[-1,-3353,9,1.27,'plantain'],
  [-1,-3311,13,1.69,'reed'],[1,-3283,16,1.42,'plantain'],
  [1,-3197,15,1.85,'reed'],[1,-3178,13,1.52,'cattail'],
  [-1,-3131,16,1.15,'plantain'],[1,-2476,19,1.58,'reed'],
  [1,-2456,12,1.37,'cattail'],[-1,-2424,19,1.84,'reed'],
  [-1,-2403,14,1.68,'cattail'],[-1,-2323,21,1.52,'plantain'],
  [1,-2302,14,1.31,'reed'],[1,-2269,20,1.87,'cattail'],
  [1,-2251,9,1.15,'plantain'],[1,-2056,21,1.64,'cattail'],
  [1,-2040,8,1.12,'reed'],[-1,-2012,21,1.9,'reed'],
  [-1,-1998,7,1.16,'plantain'],[-1,-1976,16,1.42,'cattail'],
  [1,-1933,19,1.91,'reed'],[1,-1890,17,1.4,'plantain'],
  [1,-1708,14,1.58,'reed'],[-1,-1634,13,1.61,'cattail']
]

// Original paired posts from moorings(), station and end of the line.
// A short survey avoids materialising the parcel pages at city start.
const hitches=[
  [-1,-3588.1248,1],[1,-3422.9429,1],[-1,-3407.61,-1],[1,-3254.0838,-1],
  [-1,-3244.0963,1],[1,-3079,-1],[-1,-3032.7559,1],[-1,-2985,-1],
  [1,-2941,1],[-1,-2921,1],[1,-2856,-1],[1,-2778,-1],[-1,-2713,-1],
  [-1,-2673,1],[1,-2639,1],[-1,-2515.7375,-1],[1,-2349.5023,1],
  [-1,-2208.6262,1],[1,-2104.2203,-1],[-1,-2083.77,-1],[1,-1665.6738,1]
]

export function westPlanting(){
  const list=[]
  function add(kind,{x,z},y,yaw,width,height,depth=width){
    const random=rng(addressKey(x,z))
    const p={id:'west/'+kind+'/'+x.toFixed(3)+'/'+z.toFixed(3),kind,x,z,y,yaw,width,height,depth,
      tone:.79+.29*random(),age:random()}
    list.push(p)
    return p
  }
  function tree(kind,point,yaw,width,height){
    const p=add(kind,point,datum(point.x,point.z),yaw,width,height)
    const radius=(kind==='poplar'?.26:.38)*width
    p.contact={x:p.x,z:p.z,w:radius,d:radius,h:3.5*height,min:0}
    p.model=kind==='poplar'?kind:'willow'+Number(p.age>.5)
  }
  for(const [side,start,end,...pins] of verges){
    for(const x of pins){
      const r=rng(addressKey(x,side)),face=bank(side,x)
      const h=.86+.25*r()
      tree('willow',face.at(0,-1.24-.12*r()),face.yaw+.24*r()-.12,.65+.23*r(),h)
    }
    const r=rng(addressKey(start,side))
    for(let x=start+1;x<end-2;){
      const run=Math.min(end-x-1,2.3+4*r()),brush=r()<.63
      for(let j=0;j<run;j+=.58+.46*r()){
        if(pins.some(a=>Math.abs(x+j-a)<1.16))continue
        const shrub=brush&&j<run*.7
        const root=bank(side,x+j).at(0,-1.15-.25*r())
        add(shrub?'osier':'smartweed',root,-.034,r()*6.28,shrub?.33+.11*r():.62+.29*r(),
          shrub?.34+.23*r():.43+.34*r())
      }
      x+=run+2.8+5.5*r()
    }
  }
  for(const [x,z] of streets){
    const r=rng(addressKey(z,x))
    tree('poplar',{x,z},6.28*r(),.72+.21*r(),.72+.26*r())
    for(let j=0;j<5;j++){
      const a=2.4*j+r(),d=.54+.39*r()
      add(j===1?'osier':'smartweed',{x:x+d*Math.cos(a),z:z+d*Math.sin(a)},datum(x,z)-.034,
        a,.38+.17*r(),.32+.28*r())
    }
  }
  for(const [side,x,length,width,dominant] of bars){
    const r=rng(addressKey(x,side)),face=bank(side,x),wet=.65+width/2+.22*r()
    add('bar',face.at(0,wet),waterAnchor,face.yaw,length,1,width)
    for(let j=0;j<2;j++){
      for(let t=.11+.05*r();t<.9;t+=(.53+.49*r())/length){
        const full=Math.sin(t*Math.PI)
        if(j&&r()>.78*full)continue
        const d=(j?1:-1)*width*full*(.051+.11*r())
        const kind=r()<.68?dominant:j?'plantain':r()<.53?'smartweed':'cattail'
        const scale=(.49+.25*r())*(.65+.35*full)
        add(kind,face.at(length*(t-.5),wet+d),waterAnchor-.055,r()*6.28,scale,
          (.5+.49*full)*(.73+.37*r()),scale*.86)
      }
    }
  }
  for(const [side,x,end] of hitches){
    const face=bank(side,x)
    add('fender',face.at(end*1.53,0),0,face.yaw,1,1)
  }
  return list
}
