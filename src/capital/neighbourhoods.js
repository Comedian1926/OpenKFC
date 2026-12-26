import {planPlot} from './plots.js'
import {roads,channels,distance,inner,contains} from './plan.js'

// The boundaries are game coordinates. Each note distinguishes the textual
// evidence from the art direction, including places extrapolated from it.
export const districts={
  潘楼街:['綾羅 花絹 香藥 書畫','卷二 · 东角楼街巷','潘楼街南有珠帛、香药铺，楼下清早还卖衣物、书画。这一带借用宽铺面和垂下的彩帛表现交易。'],
  马行街:['生藥 香藥 藥鋪','卷三 · 马行街北诸医铺','马行街往北至旧封丘门，两边有许多医药铺，各有所长。这里用药柜、瓷罐和晾药盘表现，未按医家逐户定位。'],
  相国寺市:['筆墨 書畫 素茶 花絹','卷三 · 相国寺内万姓交易','寺中每月五次开放交易，廊下有绣作，近殿有笔墨。为便于漫游，部分摊席移到了寺外街面。'],
  州桥西街:['果子行 紙畫 花果 酒肆','卷二 · 御街','州桥往西有果子行，附近也卖时兴的纸画和花果。这里的果盘和卷轴借用了这段记载。'],
  朱雀门外:['湯餅 蒸餅 茶坊 花果','卷二 · 州桥夜市、朱雀门外街巷','从州桥到朱雀门、龙津桥一线，入夜仍有吃食买卖。这里选了蒸笼、汤碗和茶具作街景。'],
  梁门大街:['客店 酒肆 熟藥 茶坊','卷三 · 大内西右掖门外街巷','通往梁门的街上有客店、药铺和酒店。柜上行囊、封口酒瓮是据行当推想的陈设。'],
  保康门里:['客店 腳店 茶坊 蒸餅','卷三 · 大内前州桥东街巷','保康门以东沿城多客店，商旅在此投宿。这里把行李、茶盘和酒瓮安排在路旁。'],
  五丈河岸:['米行 糧斛 邸店','卷一 · 河道','五丈河把京东路的粮食运入城中。岸边安排了斗斛、麻包和货栈，铺址与招幌均为推演。'],
  汴河埠头:['邸店 酒肆 米行 竹器','卷一 · 河道','汴河承担粮食与东南货物的运输。货栈和竹器铺表现装卸与周转，具体店址没有史料定位。'],
  里巷人家:['竹器 茶坊 瓷器 蒸餅','卷三 · 诸色杂卖','背街也能见到修补器物的营生。此处以家宅为主，竹器、茶具与晒衣表现寻常日用。']
}
const northCanal=channels[1][2].slice(1).map(([x,z],i)=>[...channels[1][2][i],x,z])
export function quarter(x,z){
  if(z< -148&&z> -224&&Math.abs(x-93)<30)return '马行街'
  if(z>=-148&&z< -94&&x>48&&x<131)return '潘楼街'
  if(z>=-94&&z<0&&x>22&&x<86)return '相国寺市'
  if(x< -53&&Math.abs(z+105)<34)return '梁门大街'
  if(northCanal.some(l=>distance(x,z,l)<32))return '五丈河岸'
  if(x<0&&x> -92&&Math.abs(z)<42)return '州桥西街'
  if(Math.abs(x)<68&&z>98)return '朱雀门外'
  if(x>46&&x<133&&z>38&&z<107)return '保康门里'
  if((Math.abs(z)<41&&Math.abs(x)<215)||(x>127&&x<245&&z>34&&z<150))return '汴河埠头'
  return '里巷人家'
}

// Use the nearest street edge, not its centreline. Rotate the *local*
// dimensions too, so the world footprint stays exactly on the reserved lot.
export function streetLot(lot,streets=roads){
  if(lot.name!==undefined||lot.depot)return lot
  const {x,z,side,w,d}=lot
  let best=22,front=side
  for(const l of streets){
    const [a,b,c,e,width]=l
    const r=distance(x,z,l)-width/2
    if(r>=best)continue
    best=r
    const t=Math.min(1,Math.max(0,((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2)))
    const dx=a+(c-a)*t-x,dz=b+(e-b)*t-z
    front=Math.abs(dx)>Math.abs(dz)?(dx>0?1:3):(dz>0?0:2)
  }
  const swap=(side-front)%2!==0
  return {...lot,side:front,w:swap?d:w,d:swap?w:d,street:best<15}
}

export function frontageFor({x,z,w,d,side,addressId,shop,street,depot,seed=0,f=1,base=0}){
  const ward=quarter(x,z),names=districts[ward][0].split(' ')
  const id=addressId??(Math.imul(Math.round(x*37),73856093)^Math.imul(Math.round(z*41),19349663))>>>0
  const business=ward==='潘楼街'||shop||depot||id%100<(ward==='里巷人家'?(street?46:12):(street?94:55))
  // Specific displays either side of the temple and along the new silk row.
  const stall=ward==='潘楼街'?(x<113?(z< -130?2:0):(z< -130?3:1)):
    ward==='相国寺市'&&shop?(z< -45?(x<47?2:3):(x<47?0:1)):id>>>9
  const trade=business?names[stall%names.length]:''
  const yaw=side*Math.PI/2
  const plot={x:x+Math.sin(yaw)*d/2,z:z+Math.cos(yaw)*d/2,yaw,w,d,f,seed,shop,ward,trade,id,base}
  return {...plot,design:planPlot(plot)}
}

// 门内铺面沿用原条目的出处和正文。阅读别名不增加生成铺面时枚举的分区。
Object.defineProperty(districts,'朱雀门内',{value:districts.朱雀门外,enumerable:false})
const innerShopReadings=new WeakMap()

export function facingWard(fronts,{p,yaw,pitch}){
  if(p.y>2.25||Math.abs(pitch)>.94)return null
  let best=8.8,found=null
  for(const b of fronts){
    const dx=b.x-p.x,dz=b.z-p.z,r=Math.hypot(dx,dz)
    if(r>=best||dx*Math.sin(b.yaw)+dz*Math.cos(b.yaw)>-.15)continue
    if(dx*Math.sin(yaw)-dz*Math.cos(yaw)<.74*r)continue
    best=r
    found=b
  }
  if(!found?.trade||found.ward!=='朱雀门外'||!contains(inner,found.x,found.z))return found
  // 按命中铺面的位置辨门内外，保留原铺面和陈设数据，复读时复用同一对象。
  let reading=innerShopReadings.get(found)
  if(!reading){
    reading={...found,ward:'朱雀门内'}
    innerShopReadings.set(found,reading)
  }
  return reading
}
