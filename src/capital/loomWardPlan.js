import {facing} from './bearing.js'
import {lanternWardTypes} from './lanternWardPlan.js'

// Fictional lane names. Both surveyed traces start at the buildable edge
// and follow the free ground out to an older lane or street centreline.
// Coordinates, not the order of this table, identify a parcel.
const sites=[
  ['锦桥','loft',3,30,35,[[-3050,1005],[-3053,1006],[-3062,1007],[-3077.1679,1007.0182]],[[-3015,1005],[-3014,1006],[-3014,1023],[-3018,1023],[-3023,1030],[-3022.5445,1065.807]]],
  ['靛池','loft',2,18,58,[[-2742,1828],[-2750,1812],[-2751.4821,1811.9147]],[[-2742,1886],[-2743,1887],[-2760,1886],[-2760,1881],[-2776,1872],[-2787,1871],[-2791.8269,1871.022]]],
  ['梭影','hearth',3,11,93,[[-3202,2160],[-3203,2159],[-3203,2153.7],[-3174,2153.7],[-3168,2122],[-3167.5168,2119.0985]],[[-3109,2160],[-3070,2159],[-3070,2145]]],
  ['青练','receiving',2,11,86,[[-3169,1680],[-3168.9932,1631.9314]],[[-3169,1766],[-3167,1768],[-3167,1785],[-3184.2755,1784.7428]]],
  ['缫丝','loft',3,21,44,[[-3184,866],[-3185,865],[-3185,854],[-3183,854],[-3182,834],[-3177,833],[-3177,809],[-3176.3674,808.1462]],[[-3140,866],[-3102,864],[-3101.6089,849.6651]]],
  ['柳浪','warp',2,24,38,[[-2883,1856],[-2883.4151,1802.3493]],[[-2883,1894],[-2878,1897],[-2877,1914],[-2883,1929],[-2890.1413,1929.0877]]],
  ['麻缕','hearth',2,11,81,[[-1726,814],[-1728,806],[-1727,773],[-1708,773],[-1708,780],[-1698,783],[-1698,785],[-1687,786],[-1684.5584,786.3722]],[[-1726,895],[-1729,905],[-1728,934],[-1712,934],[-1711.5131,920.1267]]],
  ['水磨','loft',2,22,40,[[-3024,1995],[-3030,1991],[-3052,1991],[-3052,1996],[-3054,1998],[-3061,1998],[-3066.3595,1996.4065]],[[-3024,2035],[-3023.5159,2069.1007]]],
  ['扇面','shed',2,26,31,[[-3023,2143],[-3026,2120],[-3022,2108],[-3018.9349,2107.7796]],[[-3023,2174],[-3022,2175],[-3009,2175],[-3009,2159],[-3007,2157],[-2986,2145]]],
  ['织金','loft',3,17,50,[[-3057,1726],[-3066,1728],[-3085.0872,1728.491]],[[-3007,1726],[-3006,1727],[-3006,1736],[-3001,1737],[-2991,1736],[-2990,1727],[-2972.8232,1726.5121]]],
  ['瑞云','loft',2,14,59,[[-3023,1144],[-3024,1068],[-3025,1067],[-3024.9809,1066.1833]],[[-3023,1203],[-3022.5101,1222.8351]]],
  ['槐井','receiving',2,19,41,[[-2448,1551],[-2447,1542],[-2433,1542],[-2433,1546]],[[-2448,1592],[-2449,1596],[-2448,1614],[-2446,1614],[-2447,1628],[-2449,1628],[-2448.6124,1646.8022]]],
  ['松筠','loft',3,19,37,[[-2913,1298],[-2936.871,1298.4466]],[[-2876,1298],[-2875,1297],[-2876,1263],[-2879,1263],[-2880,1238],[-2879.5087,1234.9721]]],
  ['碧罗','warp',3,13,57,[[-2167,1583],[-2185.3789,1583.3143]],[[-2110,1583],[-2085,1584],[-2071,1581],[-2065,1581],[-2064.7982,1600.204]]],
  ['机声','hearth',2,15,48,[[-3023,844],[-3023,809],[-3024,808],[-3023.5101,789.9589]],[[-3023,892],[-3022.5256,949.8237]]],
  ['青蓑','receiving',2,11,64,[[-1728,2014],[-1728.9427,1926.4148]],[[-1728,2078],[-1727,2079],[-1721.7,2079],[-1721.7,2065],[-1712.5039,2061.9835]]],
  ['桃花','loft',2,22,31,[[-3168,1131],[-3167,1122],[-3166.5348,1094.7262]],[[-3168,1162],[-3170,1164],[-3169.952,1206.3737]]],
  ['宛转','warp',2,26,26,[[-3166,1242],[-3169,1213],[-3167.5114,1205.9224]],[[-3166,1268],[-3154,1297],[-3106.8667,1297.4758]]],
  ['双梭','hearth',2,11,62,[[-2302,2122],[-2319.4943,2109.9854]],[[-2302,2184],[-2305,2229],[-2304.6886,2250.3412]]],
  ['皂角','receiving',2,11,61,[[-1876,1654],[-1874.5272,1606.3404]],[[-1876,1715],[-1866,1727],[-1834.8806,1727.4434]]],
  ['纱灯','loft',2,19,34,[[-2590,2272],[-2589.6004,2248.9637]],[[-2590,2306],[-2591,2307],[-2631,2306],[-2631.8867,2307.7082]]],
  ['罗纹','warp',3,19,32,[[-1904,863],[-1927,874],[-1936,874],[-1936.0832,879.4804]],[[-1872,863],[-1825,861],[-1824,862],[-1811.9912,862.3446]]],
  ['茶烟','hearth',2,19,32,[[-3167,1848],[-3168,1845],[-3169,1832],[-3169.4773,1821.7885]],[[-3167,1880],[-3166,1881],[-3156.7,1881],[-3156.7,1876],[-3138,1871],[-3109,1877],[-3101,1879],[-3100.8658,1882.4491]]],
  ['红绡','receiving',3,13,47,[[-3177,2013],[-3178,2014],[-3177,2033],[-3175,2033],[-3168,2062],[-3169,2100],[-3169,2108],[-3155.0865,2107.502]],[[-3130,2013],[-3122.3732,2013.0867]]],
  ['棠荫','loft',3,17,35,[[-3054,1873],[-3070.479,1869.0672]],[[-3019,1873],[-2994,1869],[-2966,1873],[-2963.3262,1873.4556]]],
  ['涤丝','warp',3,14,42,[[-2024,1012],[-2025,1011],[-2024,995],[-2018,995],[-2009,959],[-2000.5095,959.085]],[[-1982,1012],[-1978,1009],[-1952,1004],[-1952,999],[-1947.9158,992.5142]]],
  ['南缣','hearth',2,17,29,[[-3026,697],[-3032,693],[-3041,692],[-3042,691],[-3048,678],[-3058.158,677.799]],[[-3026,726],[-3022,742],[-3022,753],[-3040,753],[-3045.1631,754.5619]]],
  ['檀香','receiving',3,13,37,[[-2916,1008],[-2939.9345,1008.494]],[[-2879,1008],[-2878,1007],[-2877.507,964.8714]]],
  ['夹缬','loft',2,16,29,[[-3015,1272],[-3017,1270],[-3021,1252],[-3025.473,1223.234]],[[-3015,1301],[-3017,1303],[-3027,1318],[-3027,1335],[-3023,1335],[-3022.5117,1342.9215]]],
  ['雪绫','warp',3,15,30,[[-3136,1013],[-3166,1000],[-3167,974],[-3169,967],[-3187,968],[-3188,969],[-3197,970],[-3198.6633,969.6907]],[[-3106,1013],[-3081,1009],[-3076.7265,1009.4641]]],
  ['月白','hearth',2,11,41,[[-2879,1451],[-2889,1445],[-2928.1649,1445.4745]],[[-2879,1492],[-2880,1494],[-2881,1506],[-2881.4987,1545.9549]]],
  ['红梅','receiving',3,16,26,[[-1881,1581],[-1888,1585],[-1900,1586],[-1899.829,1603.4012]],[[-1855,1581],[-1820,1582],[-1818.9799,1582.2784]]],
  ['寒衣','shed',3,13,32,[[-2887,865],[-2896,868],[-2911,869],[-2952.351,869.4288]],[[-2855,865],[-2826,864],[-2825,863],[-2820,862.5]]],
  ['井绳','warp',2,11,38,[[-2882,1559],[-2882,1548],[-2883,1547],[-2883.4969,1545.8947]],[[-2882,1597],[-2874,1602],[-2862,1602],[-2860.6174,1603.0659]]],
  ['锁边','hearth',3,15,27,[[-2491,2302],[-2509,2315],[-2509.747,2314.6592]],[[-2464,2302],[-2447,2294],[-2446,2275],[-2448,2271],[-2450,2248],[-2449.9236,2236.5463]]],
  ['素绢','receiving',2,11,35,[[-2739,1699],[-2737,1668],[-2751,1658]],[[-2739,1734],[-2740,1735],[-2748,1735],[-2753,1753],[-2754,1771],[-2756,1773],[-2761.0433,1790.0292]]],
  ['荷包','shed',3,15,25,[[-2348,868],[-2349,869],[-2349.074,879.4933]],[[-2323,868],[-2304,868],[-2305,894],[-2304,915],[-2316,924],[-2319.4741,923.9288]]],
  ['竹筘','warp',2,11,31,[[-2733,1015],[-2741,1010],[-2801,1011],[-2801.0047,1022.0457]],[[-2733,1046],[-2745,1053],[-2746,1054],[-2751.4904,1061.0325]]],
  ['白苎','hearth',2,13,26,[[-2156,2183],[-2164,2159],[-2185.7643,2159.2689]],[[-2156,2209],[-2157,2210],[-2160,2210],[-2161,2220],[-2162,2229],[-2181.2297,2229.0533]]],
  ['衣桁','receiving',2,12,28,[[-2735,834],[-2742,791],[-2746,791],[-2751,784]],[[-2735,862],[-2736,863],[-2764,861],[-2764,851],[-2782,851],[-2782,845],[-2785,843.5]]],
  ['烟青','shed',2,11,30,[[-1732,1150],[-1731.8596,1133.1105]],[[-1732,1180],[-1733,1181],[-1742,1180],[-1742,1168],[-1744,1161],[-1758,1152],[-1808.8614,1151.0093]]],
  ['玉色','warp',3,13,25,[[-3017,583],[-3018,582],[-3018,575.7],[-3012,575.7],[-3008,574],[-3008,563],[-3015,561],[-3015,550],[-3011,550],[-3004,547],[-3002,547],[-3000,530]],[[-2992,583],[-2983,575],[-2971,575]]],
  ['春衫','hearth',3,11,29,[[-3104,578],[-3107,582],[-3106.813,584.3029]],[[-3075,578],[-3038,576],[-3038,560],[-3030,542],[-3030,519],[-3040,518.5]]],
  ['竹影','receiving',2,11,28,[[-1868,2137],[-1879,2098],[-1900.8334,2097.9376]],[[-1868,2165],[-1867,2166],[-1835,2163],[-1814.0208,2163.0825]]],
  ['榆钱','shed',2,12,25,[[-2304,970],[-2305,969],[-2312.0284,969.0786]],[[-2304,995],[-2305,996],[-2313,996],[-2313,982],[-2314.4961,982.15]]],
  ['双井','loft',3,17,57,[[-2049,2304],[-2050,2303],[-2050,2294.7],[-2029,2294.7],[-2020,2293],[-2017,2279],[-2016.9371,2263.1948]]],
  ['缂丝','loft',2,28,34,[[-2875,2152],[-2882,2128],[-2881.9352,2092.5973]]],
  ['通袖','receiving',0,14,66,[[-2155,1736],[-2156,1737],[-2173,1736],[-2174,1735],[-2186.1701,1735.3613]]],
  ['扫花','shed',2,27,27,[[-1878,1281],[-1877.5118,1251.3094]]],
  ['藤架','loft',0,19,37,[[-3159,2247],[-3160,2248],[-3176,2248],[-3176,2240],[-3176.6764,2239.7375]]],
  ['梧桐','hearth',1,11,64,[[-2699,2299],[-2693.4091,2307.6636]]],
  ['香囊','receiving',3,14,48,[[-2779,2164],[-2792,2158],[-2791.911,2144.5193]]],
  ['绿绮','shed',3,13,51,[[-1904,1439],[-1913,1440],[-1922,1440],[-1922,1425],[-1917.0472,1424.5054]]],
  ['鹅黄','warp',0,16,41,[[-2734,594],[-2743,625],[-2751,625]]],
  ['野葛','hearth',0,11,57,[[-2163,1880],[-2164,1881],[-2178,1880],[-2178,1870],[-2204.5943,1870.2185]]],
  ['斜纹','loft',3,16,38,[[-2367,1874],[-2379,1880],[-2379,1900]]],
  ['海棠','shed',0,13,43,[[-2014,1149],[-2013.7143,1155.1184]]],
  ['紫绫','warp',2,19,31,[[-2304,2283],[-2304,2252],[-2303,2251],[-2302.6984,2250.4793]]],
  ['织席','loft',1,15,39,[[-2866,2008],[-2844,2012],[-2840.1152,2011.6609]]],
  ['桑阴','receiving',1,18,31,[[-2865,1732],[-2854,1727],[-2820.8278,1726.5302]]],
  ['风帘','shed',3,13,43,[[-2775,2024],[-2779,2021],[-2789,2019],[-2815,2017],[-2841.2712,2017.4644]]],
  ['石榴','loft',2,15,37,[[-3166,1423],[-3165.5207,1394.7761]]],
  ['米汤','hearth',0,20,27,[[-2880,1360],[-2880,1363]]],
  ['花绢','receiving',2,15,36,[[-2160,1320],[-2162,1301],[-2181.4776,1301.4118]]],
  ['平安','loft',3,19,28,[[-1970,2021],[-1972,2024],[-1971.9693,2031.4886]]],
]

export const loomWardTypes={
  warp:{name:'双机穿堂',w:8.6,d:5.6,h:4.64,bays:3,front:[[0,2.62,.5]],back:[[0,2.62,.5]]},
  shed:{name:'通风晒帛棚',w:7.8,d:3.6,h:3.46,bays:3,front:[[0,2.36,0]],back:[[0,2.36,0]]},
  loft:{name:'下厅上作楼',w:11.4,d:8.4,h:7.23,bays:5,front:[[0,2.04,.65]],back:[[0,2.04,0]],levels:2},
  cot:{name:'偏榻短檐户',w:6.3,d:3.6,h:3.18,bays:3,front:[[0,1.86,.48]]},
  ...Object.fromEntries(['range','pair','chamber','loom','hearth','receiving'].map(k=>[k,lanternWardTypes[k]]))
}

function layout([name,kind,side,width,depth,entry,exit]){
  const [[x,z]]=entry,id='loom-ward/'+x+'/'+z,[c,s]=facing({side})
  const point=(u,t)=>[x+c*u-s*t,z-s*u-c*t]
  const lots=[],walls=[],paths=[],props=[],route=entry.slice().reverse(),visits=[]
  const edge=width/2-.73,hand=(x+z)%2?1:-1
  function line(list,type,a,b,w){
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<.01)return
    const l=w?[...a,...b,w]:[...a,...b]
    l.id=id+'/'+type+'/'+l.slice(0,4).join('/')
    list.push(l)
  }
  const wall=(u,t,a,b)=>line(walls,'wall',point(u,t),point(a,b))
  const pave=(a,b,w=1.68)=>line(paths,'lane',a,b,w)
  function approach(points){
    for(let i=1;i<points.length;i++)pave(points[i-1],points[i],1.54)
  }
  function house(key,use,u,t,turn=0){
    const [x,z]=point(u,t)
    const lot={levels:1,...loomWardTypes[use],x,z,use,side:(side+turn)%4,id:id+'/'+key}
    lots.push(lot)
    return lot
  }
  function lane(u,t,w=1.5){
    const to=point(u,t)
    if(Math.hypot(to[0]-route.at(-1)[0],to[1]-route.at(-1)[1])<.01)return
    pave(route.at(-1),to,w)
    route.push(to)
  }
  let stairStart,stairEnd
  function cross(key,use,t){
    const lot=house(key,use,0,t),r=lot.d/2+.83
    lane(0,t-r)
    for(const sign of [-1,1])wall(sign*lot.w/2,t,sign*edge,t)
    if(use==='loft'){
      // Left-hand stair up to the loom and the open street balcony.
      stairStart=route.length
      const climb=[[0,-2.98],[-4.41,-2.98],[-4.41,3.1],[-2.27,3.1],[.4,2.1],[.4,-3.54]]
      for(const [u,v] of [...climb,...climb.slice(0,-1).reverse()]){
        const stop=point(u,t+v)
        if(v===2.1)stop.push(point(3.41,t))
        if(v===-3.54)stop.push(point(0,-5))
        route.push(stop)
      }
      stairEnd=route.length
    }
    route.push(point(0,t))
    if(lot.back)route.push(point(0,t+r))
    return lot
  }

  // Fit complete wings between the two roof envelopes. A long narrow
  // lane switches banks at its intermediate hall. Keep the opposite
  // pocket open for bleaching and water, with no door facing a rack.
  function court(key,start,end,bank){
    const length=end-start,wide=width>=17
    const offset=wide?0:-bank*(width<=12?2.5:width<=14?1.94:1.33)
    const a=start+.14,b=end-.14
    if(offset)lane(0,a)
    lane(offset,a,1.34)
    const index=route.length
    lane(offset,b)
    const sequence=width<=12?['cot','pair','range','chamber']:
      width===17?['pair','range','cot','chamber']:['loom','cot','range','pair','chamber']
    function row(sign,seed){
      const rooms=[]
      let spare=length-(width<=12?.92:0)
      for(let j=0;j<sequence.length*2;j++){
        const use=sequence[(j+seed)%sequence.length]
        const span={cot:8.34,pair:9.36,range:8.55,chamber:8.26,loom:11.22}[use]
        if(spare<span||rooms.at(-1)?.use===use)continue
        rooms.push({use,span})
        spare-=span
      }
      const gap=spare/(rooms.length+1)
      let cursor=start+gap+(width<=12?.46:0)
      for(const [i,{use,span}] of rooms.entries()){
        const t=cursor+span/2,u=sign*(edge-1.1-loomWardTypes[use].d/2)
        const lot=house(key+(sign>0?'/right/':'/left/')+i,use,u,t,sign>0?3:1)
        for(const [shift] of lot.front){
          const at=t-sign*shift,junction=point(offset,at),room=point(u,at)
          pave(junction,point(u-sign*(lot.d/2+.83),at),use==='pair'?1.16:1.32)
          visits.push({use,index,at,junction,room,look:point(u,at+sign*(shift<0?2:-2))})
        }
        cursor+=span+gap
      }
    }
    const seed=Math.abs(x+3*z+bank)
    row(bank,seed%sequence.length)
    const second=wide&&(length<17||width>=22||seed%3)
    if(second)row(-bank,(seed+2)%sequence.length)
    if(second&&width>=22){
      // Stagger the shared well off the central axis between two doorways.
      const t=[start+2.1,end-2.1,(start+end)/2].find(t=>
        visits.every(v=>v.index!==index||Math.abs(v.at-t)>2.46))
      if(t!==undefined){
        const [x,z]=point(bank*2.45,t)
        props.push({id:id+'/'+key+'/well',use:'well',x,z,side:(side+(bank>0?3:1))%4})
      }
    }else if(!second&&width>=13){
      for(const [use,t] of length>14?[['well',start+length*.27],['rack',end-length*.27]]:
        [[seed%2?'well':'rack',(start+end)/2]]){
        const [x,z]=point(-bank*(edge-1.65),t)
        props.push({id:id+'/'+key+'/'+use,use,x,z,side:(side+(bank>0?1:3))%4})
      }
    }
  }

  approach(entry)
  const front=cross('street',kind,loomWardTypes[kind].d/2+1.23)
  // A short cookhouse court has no room for a separate drying bay.
  // In wider courts goods can instead be handed out at the far street.
  const rear=exit?{
    loft:width>=20&&width<=24?'receiving':'shed',shed:'warp',warp:'hearth',
    hearth:depth<45&&width<=17?'shed':'receiving',receiving:'shed'
  }[kind]:width>12&&kind!=='warp'?'loom':'cot'
  const start=front.d+2.38,tail=depth-loomWardTypes[rear].d/2-1.34,end=tail-loomWardTypes[rear].d/2-1.15
  for(const sign of [-1,1])wall(sign*edge,front.d/2+1.23,sign*edge,tail)
  if(end-start>=30){
    const mid=(start+end)/2,inside=kind==='shed'||rear==='shed'?'hearth':'shed'
    const r=loomWardTypes[inside].d/2+1.13
    court('outer',start,mid-r,hand)
    lane(0,mid-r-.14,1.34)
    cross('middle',inside,mid)
    court('inner',mid+r,end,-hand)
  }else court('yard',start,end,hand)
  lane(0,end-.14,1.34)
  cross('rear',rear,tail)
  if(exit){
    lane(0,depth)
    approach(exit)
    route.push(...exit.slice(1))
  }else{
    const back=route.slice(0,-1)
    // The return crosses the lower guest room without repeating the climb.
    if(stairStart!==undefined)back.splice(stairStart,stairEnd-stairStart)
    route.push(...back.reverse())
  }
  return {id,name:name+'巷',kind,x,z,side,width,depth,lots,props,walls,paths,visits,route,through:!!exit}
}
export const loomWards=sites.map(layout)
export const loomWardLots=loomWards.flatMap(c=>c.lots)
export const loomWardWalls=loomWards.flatMap(c=>c.walls)
export const loomWardPaths=loomWards.flatMap(c=>c.paths)
export const loomWardProps=loomWards.flatMap(c=>c.props)

export function loomWardDaylight(field){
  for(const lot of loomWardLots){
    const [c,s]=facing(lot),a=lot.w/2
    for(const sign of [1,-1])for(const [u,w,recess] of (sign>0?lot.front:lot.back)??[]){
      const v=sign*(lot.d/2-recess),pair=lot.use==='pair'
      field.opening(lot.x+c*u+s*v,lot.z-s*u+c*v,sign*c,sign*s,w,
        (pair&&u>0?0:-a)-sign*u,(pair&&u<0?0:a)-sign*u)
    }
  }
}

// Preserve the bends on the approach. Long straight links get intermediate
// targets so the walking controller can keep its normal obstruction timeout.
export function loomWardWalk(ward,title=ward.name,stops=[]){
  const {id,route,visits}=ward,path=[],points=route.slice()
  for(const v of visits.filter(v=>stops.includes(v.use)).sort((a,b)=>b.index-a.index||b.at-a.at)){
    points.splice(v.index,0,v.junction,[...v.room,v.look],v.junction)
  }
  for(const [i,[x,z,look]] of points.entries()){
    const [a,b]=points[i+1]??points[i-1],len=Math.hypot(x-a,z-b)
    const n=i===points.length-1?1:Math.ceil(len/21)
    for(let j=0;j<n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n
      const stair=ward.kind==='loft'&&Math.abs(len-6.08)<.001&&Math.hypot(u-ward.x,v-ward.z)<12
      const up=Math.hypot(a-ward.x,b-ward.z)>Math.hypot(x-ward.x,z-ward.z)
      if(look)path.push([u,v,...look,-.19,0,.82])
      else path.push([u,v,a,b,stair?(up?.32:-.34):.1])
    }
  }
  return {id:id+'/walk',courtId:id,name:title,path}
}
export const loomWardWalks=[
  ['瑞云巷','瑞云巷登楼看机，过井访两户',['loom','pair']],
  ['梭影巷','梭影长巷过两院访短檐户',['cot']],
  ['碧罗巷','碧罗巷穿双机堂访两户',['pair']],
  ['扇面巷','扇面巷看晒帛与织作',['loom']]
].map(([name,title,stops])=>loomWardWalk(loomWards.find(w=>w.name===name),title,stops))

// Three old alley joins, each under three metres. Continue walking across
// them on the existing surface without replacing it or resetting the camera.
const chain=['雪绫巷','锦桥巷','瑞云巷','夹缬巷'].map(name=>loomWards.find(w=>w.name===name))
const sweep=chain.flatMap((w,i)=>{
  const path=loomWardWalk(w,w.name,i===2?['loom']:i===3?['range']:[]).path
  const next=chain[i+1]
  if(next)path.at(-1).splice(2,2,...next.route[0])
  return path
})
loomWardWalks.push({id:'loom-ward/sweep',courtIds:chain.map(w=>w.id),name:'雪绫至夹缬，四巷连走',path:sweep})

// Only clear low ground cover. This index is never fed back to pageLots.
const cells=new Map()
function reserve(x,z,w,d,line){
  for(let i=Math.floor((x-w)/48);i<=Math.floor((x+w)/48);i++)
    for(let j=Math.floor((z-d)/48);j<=Math.floor((z+d)/48);j++){
      const k=i*1024+j
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push({x,z,w,d,line})
    }
}
for(const ward of loomWards){
  const {x,z,side,width,depth}=ward,[c,s]=facing(ward)
  reserve(x-s*depth/2,z-c*depth/2,(side%2?depth:width)/2+.4,(side%2?width:depth)/2+.4)
  for(const l of ward.paths){
    const [x,z,a,b]=l
    reserve((x+a)/2,(z+b)/2,Math.abs(x-a)/2+2,Math.abs(z-b)/2+2,l)
  }
}
export function loomWardClearing(x,z){
  const list=cells.get(Math.floor(x/48)*1024+Math.floor(z/48))
  if(!list)return false
  for(const o of list){
    if(Math.abs(x-o.x)>o.w||Math.abs(z-o.z)>o.d)continue
    if(!o.line)return true
    const [a,b,u,v,w]=o.line,dx=u-a,dz=v-b
    const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    if((x-a-f*dx)**2+(z-b-f*dz)**2<(w/2+.65)**2)return true
  }
  return false
}
