import {facing} from './bearing.js'
import {lanternWardTypes} from './lanternWardPlan.js'
import {loomWardTypes} from './loomWardPlan.js'

// Surveyed in world metres. Each trace runs from a buildable end to an
// old street centre. A single point is a closed end. The two address
// lists read west to east or north to south, independently on each bank.
// A lateral jog at a mouth keeps the inner lane off existing tree roots.
// Finish paving at the surveyed kerb. The guide continues on the old
// surface to the centreline. "open" leaves a second approach un-walled.
const kerb=(x,z)=>Object.assign([x,z],{kerb:true})
const sites=[
  ['青筐','x',0.5,'greens granary range pair bunk beans melon','melon pickle cot broth pair beans mat',[[2275,1869],[2275,1878],[2293,1878],kerb(2293.1584,1895.4242),[2293.2,1900]],[[2335,1869],[2335,1878],[2305,1881],kerb(2305.1518,1895.4233),[2305.2,1900]]],
  ['荷担','x',1.9,'scale pickle chamber','melon cot broth bunk',[[2707,2310],[2707,2320],[2734,2320],[2733,2347],[2731,2355],kerb(2728.9872,2357.0128),[2728,2358],[2726.7824,2357.8262]],[[2744,2310],[2745,2304],[2756,2301],kerb(2793.3084,2302.0637),[2795.2577,2302.1193]]],
  ['南秤','z',0.5,'beans range bunk broth','granary pair chamber',[[1727,1837],[1737,1837],[1736,1870],[1734,1870],kerb(1734.1139,1881.1909),[1734.1615,1885.8636]],[[1727,1869],kerb(1725.0169,1880.272),[1724.2152,1884.8285]]],
  ['葵楼','z',0,'scale broth','granary greens',[[2294,1576],[2268,1577],kerb(2267.6029,1598.7299),[2267.5169,1603.4385]],[[2294,1599],kerb(2294.1658,1603.015),[2294.3637,1607.8078]]],
  ['柳渡','x',1.9,'scale melon','greens chamber',[[1570,861],[1557,862],kerb(1540.081,862.4066),[1538.1308,862.4535]],[[1594,861],kerb(1632.4162,861.3476),[1634.3944,861.3655]]],
  ['双井','z',0,'melon pickle pair','mat pickle chamber bunk',[[2156,1293],[2158,1291],kerb(2158.171,1264.3015),[2158.1995,1259.8601]],[[2156,1327],[2164,1327],[2164,1299],kerb(2180.056,1298.1549),[2183,1298],[2184.6388,1298.2457]]],
  ['蒜头','z',0,'mat greens','beans range',[[2881,905],kerb(2861.4761,904.8141),[2860,904.8]],[[2881,928],[2879,931],kerb(2878.8228,942.5202),[2878.8,944]]],
  ['卖姜','z',0,'melon pickle bunk','broth pickle melon',[[2876,1568],[2864,1568],[2864,1577],[2837,1585],[2826,1586],kerb(2818.7278,1586.3227),[2817.2255,1586.3894]],[[2876,1594],kerb(2876.2549,1632.419),[2876.2677,1634.3523]]],
  ['西瓜','x',0,'broth greens','mat beans bunk',[[2758,1436],[2758,1428],kerb(2763.8354,1426.1838),[2765.4992,1425.6659]],[[2781,1436],[2781,1441],kerb(2792.561,1441.1725),[2794.1034,1441.1955]]],
  ['豌豆','z',3.5,'mat greens bunk beans','bunk melon greens mat',[[2874,1081],[2879,1081],kerb(2878.8751,1078.502),[2878.8,1077]],[[2874,1117],[2880,1117],[2880,1129],[2870,1148],kerb(2831.8764,1148.3812),[2830,1148.4]]],
  ['春韭','x',-5,'greens melon bunk','mat cot broth',[[1848,1866],[1848,1869],[1829,1870],kerb(1818.6101,1870.2571),[1814.0164,1870.3708]],[[1878,1866],[1871,1882],kerb(1871.1491,1895.4229),[1871.2,1900]]],
  ['萝卜','x',-4,'beans bunk greens','mat melon cot',[[2232,1623],[2232,1612],kerb(2232.8471,1608.8335),[2234.1457,1603.9793]],[[2261,1623],[2275,1622],kerb(2275.3006,1609.4243),[2275.413,1604.7236]]],
  ['蒲席','z',0.5,'mat pair','broth greens beans',[[1726,2287],kerb(1726.3505,2254.5769),[1726.4,2250]],[[1726,2311],[1727,2322],[1724,2356],kerb(1712.4492,2356.2058),[1711.0328,2356.231]]],
  ['槐阴','z',0,'','greens granary pair bunk',[[2873,823],kerb(2868.5647,823.085),[2867.1523,823.1121]],[[2873,863],[2869,862],[2869,851],kerb(2868.1953,847.9182),[2867.8296,846.5174]]],
  ['草绳','x',0,'granary pair pickle cot bunk','',[[2498,1296]],[[2545,1296],kerb(2571.4721,1298.6472),[2575,1299],[2575.1806,1307.3554]]],
  ['青梅','z',-4,'mat melon','greens bunk',[[2308,2291],[2311,2292],[2309,2333],[2325,2336],kerb(2325,2340.0783),[2325,2341],[2324.1331,2341.4553]],[[2308,2313],[2303,2362],kerb(2303.3315,2365.963),[2303.4984,2367.9588]]],
  ['酸枣','z',0,'','school range chamber',[[2446,2308],[2391,2302],[2379,2307],kerb(2378.9486,2318.9094),[2378.9465,2319.3964]],[[2446,2339],kerb(2445.1786,2340.5006),[2444.0988,2342.4732]]],
  ['钟鼓','z',-3.5,'greens beans','mat beans',[[1727,1399],[1720,1363],[1710,1361],kerb(1710.1821,1341.8761),[1710.2,1340]],[[1727,1421],[1731,1438],[1752,1439],kerb(1781.9157,1439.0965),[1786.5161,1439.1113]]],
  ['斗斛','z',0,'','granary pair pickle',[[2300,1179]],[[2300,1217],[2301,1235],kerb(2298.0943,1236.8794),[2291.4677,1241.1654]]],
  ['书声','z',0,'school cot','',[[2450,1192],kerb(2450.3896,1154.1621),[2450.4374,1149.5226]],[[2450,1216],[2445,1227],kerb(2445.3008,1243.0745),[2445.3788,1247.2427]]],
  ['枣花','x',0,'beans chamber','',[[2912,1591],[2909,1588],[2895,1586],[2885,1586],[2885,1596],[2879,1602],kerb(2879.4266,1632.1439),[2879.4536,1634.0516]],[[2936,1591],kerb(2934.8756,1599.1979),[2934.669,1600.7045]]],
  ['莲藕','z',0,'mat greens melon bunk beans','',[[2878,1319],[2870,1319],[2870,1330],kerb(2859.3916,1333.4351),[2857.6696,1333.9927]],[[2878,1360],kerb(2894.6103,1360.9027),[2896.4,1361]]],
  ['旧秤','z',0,'beans bunk granary','open',[[2155,1153],[2156,1141],kerb(2155.826,1140.1302),[2155,1136],[2155.3147,1135.1277]],[[2155,1183],[2157,1181],[2157,1157],[2164,1156],kerb(2173.4934,1156.2673),[2178.0859,1156.3966]]],
  ['菜担','z',0,'open','mat greens beans',[[1576,1125],[1574,1126],kerb(1574.1004,1157.4464),[1574.1151,1162.0424]],[[1576,1155],kerb(1572.6808,1156.876),[1564.1205,1161.7141]]],
  ['独轮','x',0,'open','greens granary bunk',[[2803,857],[2804,855],kerb(2833.6887,855.1857),[2835.5947,855.1976]],[[2832,857],kerb(2833.3515,860.176),[2836,866.4]]],
  ['苦菜','x',0,'','pickle chamber',[[1727,1008],[1727,1010],[1676,1009],[1675,1008],[1673,1008],[1673,998],kerb(1673.921,993.264),[1674.0472,992.6149]],[[1749,1008],kerb(1777.172,1008.3789),[1781.7552,1008.4406]]],
  ['豆豉','x',0,'','mat beans',[[1867,2016]],[[1889,2016],[1889,2013],[1914,2014],kerb(1914.2215,2030.98),[1914.3678,2042.194]]],
  ['白露','z',0,'mat greens','',[[2161,2323],[2135,2323],[2135,2338],[2130,2349],kerb(2130.267,2356.2213),[2130.3378,2358.1364]],[[2161,2345],kerb(2161.169,2357.1583),[2161.196,2359.0982]]],
  ['蓼花','z',0,'','beans bunk greens',[[1658,1370],kerb(1650.4984,1370.3334),[1649,1370.4]],[[1658,1395],kerb(1655.4587,1395.2541),[1654,1395.4]]],
  ['双担','x',0,'','mat cot',[[1633,2010],[1633,2017],[1650,2017],kerb(1649.9829,2030.9718),[1649.9824,2031.3996]],[[1658,2010],[1658,2017],kerb(1650.87,2030.547),[1648,2036],[1648,2044],[1649.4186,2044.1872]]],
  ['葛衣','x',0,'open','melon cot',[[2800,1874],[2808,1866],[2809,1845],kerb(2813.028,1843.8492),[2816,1843],[2815.5955,1841.5634]],[[2824,1874],kerb(2825.4454,1874.1927),[2827,1874.4]]],
  ['一钱','z',0,'open','melon cot',[[2208,1871],kerb(2204.586,1871.0854),[2200,1871.2]],[[2208,1893],kerb(2208.1368,1895.3935),[2208.4,1900]]],
  ['账房','z',0,'gallery granary','scale broth mat',[[1884,1001],[1912,1002],kerb(1912.0156,993.34),[1912.0164,992.9073]],[[1884,1034]]],
  ['青仓','z',0,'scale melon pair','school greens granary',[[2878,2283],[2875,2261],kerb(2865.1707,2256.2213),[2864.6037,2255.9457]],[[2878,2319]]],
  ['菱角','x',1.9,'cot scale','chamber range',[[2296,2090]],[[2322,2090],kerb(2322.1772,2101.5202),[2322.2,2103]]],
  ['茶饭','x',0.5,'melon cot','mat greens',[[1864,2162],kerb(1812.161,2161.0575),[1809,2161],[1807.5198,2161.202]],[[1893,2162]],'school'],
  ['西芹','x',0,'mat melon bunk','pickle pair',[[2973,1878],[2973,1873],kerb(2959.4785,1873.1803),[2958,1873.2]],[[3007,1878]],'scale'],
  ['果担','z',0.5,'greens beans cot','broth beans bunk',[[3029,1627],kerb(3009.0568,1626.1329),[3006,1626],[3005.8013,1625.0918]],[[3029,1661]],'cot'],
  ['箩筐','x',0.5,'broth bunk','mat melon',[[2446,1437],[2407,1436],kerb(2407.36,1425.44),[2407.4874,1421.6523]],[[2471,1437]],'chamber'],
  ['缸沿','z',0.5,'mat pickle','melon cot',[[1574,992],[1581,985],kerb(1583.2448,964.8575),[1583.4556,962.9659]],[[1574,1014]]],
  ['木勺','z',3.5,'beans bunk greens mat','melon bunk greens beans',[[2156,1469],[2161,1468],[2161,1453],[2162,1442],[2187,1441],kerb(2188.3715,1441.0991),[2193.0913,1441.4401]],[[2156,1508]],'pickle'],
  ['香椿','z',0,'pair granary','greens mat',[[2350,2010]],[[2350,2034],[2370,2036],kerb(2370,2045.605),[2370,2047.4]]],
  ['马齿','x',0,'mat beans','broth bunk',[[3013,1300],[3013,1298],[2998,1295],kerb(2952.8755,1295.384),[2951,1295.4]],[[3037,1300]],'cot'],
  ['盐瓮','z',0,'granary broth','beans greens',[[2273,1924]],[[2273,1947],[2304,1945],[2304,1915],kerb(2303.4456,1904.6041),[2303.2,1900]]],
  ['百菜','x',0,'','mat greens granary pair bunk beans melon',[[2826,2013],kerb(2814.5578,2014.5843),[2813,2014.8]],[[2889,2013]]],
  ['竹枕','z',0.5,'melon mat','pair pickle',[[3021,1122]],[[3021,1144],[3030,1144],[3030,1165],kerb(3008.423,1168.1896),[3007,1168.4]]],
  ['花生','z',0,'','beans bunk granary greens broth cot',[[2014,996],[2011,957],[2005,952],kerb(2001.34,950.276),[2000.6061,949.9305]],[[2014,1047]]],
  ['细雨','x',3.5,'beans bunk greens','mat beans bunk',[[1919,1294]],[[1947,1294],[1964,1297],[1981,1298],[2006,1298],kerb(2006.2311,1283.457),[2006.2968,1279.3256]]],
  ['豆坡','z',4,'broth','melon',[[2877,2140],kerb(2877.9928,2087.3806),[2878,2087],[2877.6041,2085.86]],[[2877,2162]],'granary'],
  ['纸窗','z',0,'school cot beans','',[[2878,1708]],[[2878,1736],[2875,1758],[2871,1760],kerb(2863.6331,1761.0171),[2862.2541,1761.2075]]],
  ['瓜棚','z',0,'','beans bunk broth cot melon mat',[[2301,1103]],[[2301,1151],kerb(2304.6323,1153.5945),[2308,1156],[2308.3191,1158.9391]]],
  ['石碾','x',0,'','pickle melon',[[2923,1152]],[[2947,1152],[2974,1151],kerb(2978.1087,1151.137),[2980,1151.2]]],
  ['白菜','z',0,'','broth greens beans',[[2019,1288],kerb(2019.198,1284.6441),[2019.4392,1280.5567]],[[2019,1312]]],
  ['青萝','z',0,'broth melon cot','',[[1580,1182],kerb(1580.0859,1166.8283),[1580.1119,1162.2393]],[[1580,1210]]],
  ['柳条','z',0,'','bunk chamber pickle',[[1876,878]],[[1876,905],kerb(1886.7445,905),[1887,905],[1887.3939,903.0695]]],
  ['柴门','z',0,'','beans range',[[2733,1094],[2737,1080],[2742,1075],kerb(2750.8054,1072.1898),[2751.4,1072]],[[2733,1116]]],
  ['竹篾','x',0,'','pickle mat',[[3112,1001]],[[3134,1001],[3133,998],kerb(3129.4642,989.1606),[3129,988],[3129,986],[3127,986.4]]],
  ['米糠','z',0,'','broth greens bunk beans broth',[[2157,1798]],[[2157,1836],[2164,1836],[2164,1849],[2159,1879],kerb(2159.1564,1895.4239),[2159.2,1900]]],
  ['鸡头','z',0,'','cot bunk beans greens',[[1722,1623],[1725,1616],[1725,1608],kerb(1726.0391,1607.44),[1735.1966,1602.5049]],[[1722,1660]]],
  ['菜根','x',0,'','mat melon',[[2016,895],[2015,907],[1995,913],[1985,912],[1985,916],[1982,917],kerb(1971.4921,915.4884),[1970.0904,915.2868]],[[2039,895]]],
  ['斜阳','z',0,'','pickle melon',[[2550,1706]],[[2550,1729],kerb(2582.0334,1729.1678),[2586.6274,1729.1919]]],
  ['桔梗','z',0,'granary bunk','',[[3027,819],kerb(3040.3233,819.2571),[3041.7963,819.2855]],[[3027,841]]],
  ['井水','x',0,'','broth mat',[[2589,1870],kerb(2586.2046,1867.7637),[2584,1866],[2581.308,1866.2887]],[[2611,1870]]],
  ['荠菜','x',0,'','beans greens',[[2545,2012]],[[2567,2012],[2569,2017],kerb(2581.4856,2017.2118),[2586.061,2017.2894]]],
  ['藤筐','z',0,'','granary greens',[[2233,1273]],[[2233,1300],[2199,1297],kerb(2189.1944,1296.4899),[2184.5444,1296.248]]],
  ['青皮','x',0,'','bunk pickle mat',[[2793,1294]],[[2819,1294],kerb(2818.2154,1281.8564),[2818.124,1280.4416]]],
  ['霜柿','z',0,'','greens bunk beans',[[1868,1572]],[[1868,1598],kerb(1868.135,1600.6886),[1868.3671,1605.3101]]],
  ['冬藏','z',0,'','granary broth',[[2163,1577]],[[2163,1603],kerb(2163.1665,1607.0402),[2163.3587,1611.7045]]],
  ['草鞋','z',0,'','cot melon mat',[[2737,1783]],[[2737,1809],kerb(2751,1808),[2751.399,1806.9714]]],
  ['黍米','z',0,'bunk beans mat','',[[2016,2029]],[[2016,2055],[2014,2069],[2009,2074],kerb(2001.1258,2075.8943),[2000.6369,2076.0119]]],
  ['白藤','x',0,'','melon cot bunk',[[1634,1294],[1634,1302],[1651,1306],kerb(1651,1311),[1651,1311.4]],[[1659,1294]]],
  ['秋分','x',0,'','mat melon cot',[[3112,903],kerb(3110.9126,903.0725),[3109,903.2]],[[3143,903]]],
  ['布衣','x',0,'','greens broth',[[2945,2153]],[[2968,2153],[2971,2160],[2982,2160],[2981,2134],[2983,2130],[2986,2130],kerb(2987.0644,2117.5933),[2987.2257,2115.7125]]],
  ['青蒜','x',0,'cot melon broth','',[[1722,1581]],[[1751,1581],kerb(1778.5231,1581.1523),[1783.1224,1581.1777]]],
  ['向阳','z',0,'','mat greens melon',[[1586,1619],kerb(1586.3244,1593.1766),[1586.382,1588.5884]],[[1586,1648]]],
  ['三间','x',0,'','beans bunk mat',[[2991,857],[2991,859],[2978,860],kerb(2931.6959,861.2998),[2929.792,861.3532]],[[3013,857]]],
  ['黄豆','z',0,'open','granary bunk',[[2202,851],[2189,860],kerb(2175.1485,860.1962),[2170.506,860.262]],[[2202,873]]],
  ['落叶','x',0,'','broth mat',[[2433,2084],kerb(2432.6593,2092.5164),[2432.6,2094]],[[2455,2084]]],
  ['桃子','x',0,'open','beans bunk cot',[[2822,962]],[[2850,962],[2848,960],[2841,958],[2841,944],kerb(2858.5222,943.6311),[2860,943.6]]],
  ['五谷','x',0,'','melon cot broth',[[2586,1581],kerb(2582.6021,1581.1592),[2578.0345,1581.3731]],[[2614,1581]]],
  ['抱瓜','x',0,'beans bunk greens','',[[2017,2164],[2016,2220],kerb(2015.2295,2231.5582),[2015,2235],[2015.3488,2236.2146]],[[2045,2164]]],
  ['松子','z',0,'','broth beans greens',[[2010,1186]],[[2010,1211],[2015,1232],kerb(2015.4173,1276.0261),[2015.4567,1280.1837]]],
  ['收箩','x',0,'','greens broth',[[2502,867]],[[2525,867],[2525,866],kerb(2585.3477,864.0533),[2587,864],[2589.9716,864.3647]]],
  ['井台','x',0,'melon broth','',[[2726,1377]],[[2748,1377],kerb(2750.4808,1379.9019),[2751.3993,1380.9763]]],
  ['青石','x',0,'','greens bunk',[[1851,1437],[1851,1443],[1810,1442],[1810,1440],kerb(1791.0796,1440),[1788,1440],[1788,1437],[1786.6053,1437.1132]],[[1873,1437]]],
]

export const produceWardTypes={}
for(const [use,name,w,d,h,rise,hip,wing,over,door,recess] of [
  ['scale','下秤铺上卧楼',9.4,8.2,6.93,2.57,.83,.64,.85,2.44,.84],
  ['granary','脊窗收粟仓',8.4,4.6,4.83,1.93,.26,.21,.73,2.54,0],
  ['pickle','酱瓮铺',6.5,3.8,3.67,1.68,0,0,.63,1.9,.38],
  ['greens','通角菜棚',6,3.1,3.42,1.12,.78,.32,.58,1.78,0],
  ['beans','斗口豆肆',4.6,2.8,3.23,1.41,.69,.29,.52,1.54,.36],
  ['bunk','脚夫歇铺',4.8,2.95,3.06,1.06,.13,.14,.5,1.64,.2],
  ['melon','瓜果凉廊',5.4,3,3.76,1.58,.48,.44,.63,1.68,0],
  ['broth','挑锅汤铺',5.2,3.15,3.47,1.73,.19,.16,.58,1.64,.32],
  ['mat','竹帘席户',5.65,2.9,3.27,1.3,0,0,.56,1.71,.54]
]){
  const levels=use==='scale'?2:1
  produceWardTypes[use]={use,name,prototype:'produce/'+use,w,d,h,rise,hip,wing,over,levels,
    deck:levels===2?[.16,3.36]:[.16],front:[[0,door,recess]],margin:over+.27}
}
for(const [use,source] of Object.entries({
  cot:'weaving',pair:'lantern',gallery:'lantern',range:'li',school:'li',chamber:'li'
})){
  const spec=use==='cot'?loomWardTypes.cot:lanternWardTypes[use]
  produceWardTypes[use]={levels:1,...spec,use,prototype:source+'/'+use,
    deck:spec.levels===2?[.16,3.36]:[.16],margin:1.1}
}

function block([name,axis,jog,west,east,entry,exit,head]){
  const [[x,z]]=entry,along=axis==='x',id='produce-ward/'+x+'/'+z
  const length=exit[0][along?0:1]-(along?x:z)
  const point=(t,u=0)=>along?[x+t,z+jog+u]:[x+jog+u,z+t]
  const lots=[],paths=[],walls=[],visits=[],corners=[]
  function line(a,b,w){
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<.01)return
    const l=[...a,...b]
    l.id=id+(w?'/path/':'/wall/')+l.map(v=>+v.toFixed(4)).join('/')
    if(w){l.push(w);paths.push(l)}
    else walls.push(l)
  }
  const through=entry.length>1&&exit.length>1
  const terminal=produceWardTypes[head]
  const roomEnd=terminal?length-terminal.d-2.52:length
  const width=west&&east&&west!=='open'&&east!=='open'?1.86:1.48
  function bank(row,sign){
    if(!row||row==='open')return
    const types=row.split(' ').map(key=>produceWardTypes[key])
    const spare=roomEnd-types.reduce((s,t)=>s+t.w+2*t.margin,0)
    const gap=(spare-2.6)/(types.length+1)
    let cursor=1.3
    for(const [i,spec] of types.entries()){
      const t=cursor+gap+spec.w/2+spec.margin
      const depth=spec.d/2+(spec.levels===2?1.75:spec.d>=4?1.65:1.56)
      const [x,z]=point(t,sign*depth),side=along?(sign>0?2:0):(sign>0?3:1)
      const lot={...spec,x,z,side,id:id+(sign>0?'/positive/':'/negative/')+i,doors:[]}
      const [c,s]=facing(lot)
      for(const [u,span,recess] of lot.front){
        const v=lot.d/2-recess,at=t+(along?c:-s)*u
        const door={id:lot.id+'/door/'+u,x:x+c*u+s*v,z:z-s*u+c*v,c,s,u,span}
        lot.doors.push(door)
        line(point(at),point(at,sign*(depth-lot.d/2-.83)),Math.min(1.34,span-.5))
        visits.push({lot,at,u,junction:point(at)})
      }
      // Where an approach actually runs along the gable, extend a spur
      // into the clear aisle beside the baskets. Enter behind the leaf
      // table or in front of the melons, depending on the stall plan.
      if(lot.use==='greens'||lot.use==='melon'){
        const v=lot.use==='greens'?-.81:.66
        for(const [end,trace,turn] of [[0,entry,-1],[length,exit,1]]){
          if(!trace[1]||(turn<0?i!==0:i!==types.length-1))continue
          const u=sign*(depth-v),junction=point(end,u)
          const k=along?1:0
          if(trace[1][1-k]!==junction[1-k]||
            (junction[k]-trace[0][k])*(junction[k]-trace[1][k])>=0)continue
          const [a,b]=point(t+turn*lot.w/2,u)
          const dc=along?0:turn,ds=along?turn:0
          lot.doors.push({id:lot.id+'/gable/'+turn,x:a,z:b,c:dc,s:ds,span:1.22,u:0,side:true})
          line(junction,[a+.51*ds,b+.51*dc],1.08)
          corners.push({lot,turn,junction,aisle:point(t,u),street:point(t)})
        }
      }
      lots.push(lot)
      cursor=t+spec.w/2+spec.margin
    }
  }
  bank(west,-1)
  bank(east,1)
  // Offset the returns from the first and last gable. Leave both
  // flanks of the broad double-loaded streets open for unloading.
  if(!west||!east){
    const sign=west?1:-1
    line(point(2,sign*1.38),point(length-2,sign*1.38))
  }
  for(const [t,trace] of [[0,entry],[length,exit]]){
    if(trace.length===1){
      if(terminal)continue
      line(point(t,west&&west!=='open'?-4.5:-1.38),point(t,east&&east!=='open'?4.5:1.38))
      continue
    }
    line(trace[0],point(t),1.36)
    for(let i=1;i<trace.length&&!trace[i-1].kerb;i++)line(trace[i-1],trace[i],1.28)
  }
  const start=entry.length>1?0:1.7,end=terminal?roomEnd:exit.length>1?length:length-1.7
  if(terminal){
    const at=roomEnd+1.6+terminal.d/2,[x,z]=point(at)
    const lot={...terminal,x,z,side:along?3:2,id:id+'/head',doors:[]}
    const [c,s]=facing(lot),[[u,span,recess]]=lot.front
    const v=lot.d/2-recess
    lot.doors.push({id:lot.id+'/door/0',x:x+s*v,z:z+c*v,c,s,u,span})
    visits.push({lot,at,u,junction:point(end)})
    lots.push(lot)
    line(point(end),point(end+.77),1.42)
  }
  line(point(start),point(end),width)
  const first=entry.length>1?[...entry].reverse():[],last=exit.length>1?exit:[]
  return {id,x,z,name:name+'巷',lots,paths,walls,through,corners,visits:visits.sort((a,b)=>a.at-b.at),
    first:[...first,point(start)],last:[point(end),...last]}
}

export const produceWards=sites.map(block)
export const produceWardLots=produceWards.flatMap(w=>w.lots)
export const produceWardPaths=produceWards.flatMap(w=>w.paths)
export const produceWardWalls=produceWards.flatMap(w=>w.walls)

export function produceWardDaylight(field){
  for(const lot of produceWardLots)for(const {x,z,c,s,u,span,side} of lot.doors){
    const half=(side?lot.d:lot.w)/2,pair=lot.use==='pair'
    field.opening(x,z,c,s,span,(pair&&u>0?0:-half)-u,(pair&&u<0?0:half)-u)
  }
}

// Ground cover only. Nothing here feeds the original page or tree lottery.
const cells=new Map()
const cell=x=>Math.floor(x/32)
function reserve(x,z,w,d,line){
  for(let i=cell(x-w);i<=cell(x+w);i++)for(let j=cell(z-d);j<=cell(z+d);j++){
    const key=1024*i+j
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push({x,z,w,d,line})
  }
}
for(const {x,z,w,d,side} of produceWardLots)
  reserve(x,z,(side%2?d:w)/2+1.1,(side%2?w:d)/2+1.1)
for(const l of [...produceWardWalls,...produceWardPaths]){
  const [x,z,a,b,w=.6]=l,r=w/2+.54
  reserve((x+a)/2,(z+b)/2,Math.abs(a-x)/2+r,Math.abs(b-z)/2+r,l)
}
export function produceWardClearing(x,z){
  const list=cells.get(cell(x)*1024+cell(z))
  if(!list)return false
  for(const o of list){
    if(Math.abs(x-o.x)>o.w||Math.abs(z-o.z)>o.d)continue
    if(!o.line)return true
    const [u,v,a,b,w=.6]=o.line,dx=a-u,dz=b-v
    const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
    if((x-u-t*dx)**2+(z-v-t*dz)**2<=(w/2+.54)**2)return true
  }
  return false
}

// Route along each mouth in its surveyed direction. Enter the rooms
// from the same branch that supplies their paving and return to that
// exact junction before crossing to the opposite bank.
function visit({lot,u,junction}){
  const {x,z,use}=lot,[c,s]=facing(lot)
  const point=(a,b)=>[x+c*a+s*b,z-s*a+c*b]
  const look=use==='pair'?Math.sign(u)*2.9:use==='greens'||use==='melon'?1.93:-lot.w*.31
  const centre=[...point(u,0),...point(look,use==='scale'?1.18:0),-.26,0,.86]
  const steps=[junction,centre]
  if(lot.levels===2){
    const scale=use==='scale',a=scale?3.71:5.2,b=scale?2.81:2.88,d=scale?-3.13:-3.47
    const climb=[point(0,b),point(a,b),point(a,d),point(.26,d),point(.26,.15)]
    steps.push(...climb,[...point(.26,scale?2.96:3.12),...point(.26,6),-.33,0,1.3],
      ...climb.reverse())
  }
  return [...steps,junction]
}

export function produceWardWalk(ward,uses){
  const {id,first,last,name,through,visits}=ward,rooms=[]
  const reverse=first.length===1
  const start=reverse?last.slice().reverse():first
  const corner=!reverse&&ward.corners.find(c=>c.turn<0)
  const points=corner?[...start.slice(0,-2),corner.junction,
    [...corner.aisle,corner.lot.x,corner.lot.z,-.24,0,.72],corner.street]:[...start]
  if(corner)rooms.push(corner.lot.id)
  for(const v of reverse?visits.slice().reverse():visits){
    if(v.lot===corner?.lot)continue
    if(uses&&!uses.includes(v.lot.use))continue
    points.push(...visit(v))
    rooms.push(v.lot.id)
  }
  if(through)points.push(...last)
  else points.push(reverse?first[0]:last[0],...start.slice().reverse())
  const path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,[a,b]=points[i+1]??points[i-1],len=Math.hypot(a-x,b-z)
    if(i<points.length-1&&len<.001)continue
    path.push(p.length>2?p:[x,z,a,b,.06])
    const count=Math.ceil(len/19)
    if(i<points.length-1)for(let j=1;j<count;j++)path.push([x+(a-x)*j/count,z+(b-z)*j/count,a,b,.06])
  }
  return {id:id+'/walk',courtId:id,name,rooms,path}
}
function tour(key,title,...uses){
  const ward=produceWards.find(w=>w.name===key+'巷')
  return {...produceWardWalk(ward,uses),name:title}
}
const baskets=tour('青筐','青筐巷过粟仓，访共灶双租户','greens','granary','range','pair')
const soup=tour('盐瓮','汤铺与豆肆','broth','beans')
const link=baskets.path.at(-1).slice(0,2)
export const produceWardWalks=[
  tour('柳渡','由西街入柳渡，看瓜铺与秤楼','scale','melon','greens'),
  tour('荷担','荷担巷看酱瓮，上楼望南市','pickle','scale','bunk'),
  tour('葵楼','从秤楼下街，过粟仓访菜棚','granary','greens','scale'),
  tour('账房','秤铺过街，访内梯起居楼','scale','gallery'),
  tour('西芹','过瓜廊和双租间，登巷尾秤楼','melon','pair','scale'),
  // The two mouths share the old east-west road at Z=1900.
  {id:'produce-ward/sweep',name:'青筐过横街，沿盐瓮巷吃汤看豆',
    courtIds:[baskets.courtId,soup.courtId],rooms:[...baskets.rooms,...soup.rooms],
    path:[...baskets.path.slice(0,-1),[...link,...soup.path[0].slice(0,2),.04],...soup.path]}
]
