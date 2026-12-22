// Fictional school for the southern wards. The original Taixue and its
// east court remain by Zhou Bridge. All positions are world metres.
export const lectureTypes={
  notices:{w:15.6,d:4.4,bays:5,eave:3.58,rise:1.44,hip:.21,wing:.22},
  lending:{w:8.4,d:8.4,bays:3,eave:4.61,rise:3.47,hip:1,wing:.97},
  register:{w:11.4,d:3.6,bays:3,eave:4.42,rise:2.08,hip:.53,wing:.58},
  collation:{w:7.4,d:4.4,bays:3,eave:3.76,rise:1.49,hip:.33,wing:.25},
  gallery:{w:16.4,d:10.8,bays:5,eave:7.48,rise:3.98,hip:.81,wing:1.12},
  dormitory:{w:12.4,d:4.8,bays:5,eave:3.71,rise:1.86,hip:0,wing:0},
  reading:{w:9.6,d:4.8,bays:3,eave:4.36,rise:2.18,hip:.61,wing:.59},
  sighting:{w:11.6,d:6.4,bays:3,eave:4.96,rise:2.37,hip:.78,wing:.83},
  reckoning:{w:12,d:5.1,bays:3,eave:4.06,rise:1.78,hip:.27,wing:.41}
}
export const lectureLots=[
  ['notice','明德书院·揭榜廊','notices',929.5,1619.6,1],
  ['loan','明德书院·借书亭','lending',942,1618,3],
  ['gate','明德书院·入籍门','register',908,1630.5,2],
  ['west','明德书院·西校书房','collation',901.5,1639,1],
  ['east','明德书院·东校书房','collation',914.9,1639,3],
  ['hall','明德书院·观象堂','gallery',908,1651.5,2],
  ['beds','明德书院·寄宿斋','dormitory',902,1666.8,1],
  ['study','明德书院·夜读斋','reading',914,1668.9,3],
  ['poles','明德书院·测望廊','sighting',927,1651,1],
  ['rods','明德书院·算筹斋','reckoning',940.25,1652,3]
].map(([key,name,use,x,z,side])=>({
  ...lectureTypes[use],id:'lecture/'+key,name,use,x,z,side,floors:use==='gallery'?2:1
}))

// Keep array tuples for the shared map and pavement consumers. Site keys
// stay independent of array order, including the two halves of each gate.
function segments(kind,rows){
  return rows.map(([key,...line])=>Object.assign(line,{id:'lecture/'+kind+'/'+key}))
}
export const lectureWalls=segments('wall',[
  ['nw',897.3,1630.5,902.3,1630.5],['ne',913.7,1630.5,918.95,1630.5],
  ['west',897.3,1630.5,897.3,1675.5],['south',897.3,1675.5,918.95,1675.5],
  ['divider',918.95,1630.5,918.95,1659.25],['rear',918.95,1662.75,918.95,1675.5],
  ['lane-w',918.95,1643,933,1643],['lane-e',937,1643,944.5,1643],
  ['east',944.5,1643,944.5,1662.75],['return',918.95,1662.75,944.5,1662.75]
])

// The north street has a slight bend. Both mouths meet its actual axis.
// Stop the new paving at the thresholds of the two through buildings.
const west=1599.1076485,east=1602.5815589
export const lecturePaths=segments('path',[
  ['approach',894.7,west,894.7,1622.5,3.4],['bend',894.7,1622.5,908,1622.5,3.4],
  ['entry',908,1622.5,908,1628.4,2.8],['front',908,1632.6,908,1645.8,2.1],
  ['collation',904,1639,912.4,1639,1.5],['back',908,1657.2,908,1668.9,2.1],
  ['beds',904.7,1666.8,908,1666.8,1.5],['study',908,1668.9,911.3,1668.9,2.2],
  ['postern',908,1661,935,1661,2.3],['lane',935,east,935,1661,3.1],
  ['notice',932,1619.6,935,1619.6,2.1],['loan',935,1618,937.5,1618,1.8],
  ['poles',930.5,1651,935,1651,2.7],['rods',935,1652,937.4,1652,2.7]
])

// Enter from the western mouth, climb the open book gallery, cross the
// dormitory court and return to the old road through the measuring court.
export function lectureWalk(){
  return [
    [894.7,west,894.7,1622,.1],[894.7,1622.5,908,1630,.24],
    [908,1622.5,908,1630,.31],[908,1630.5,912,1630,-.09,0,.61],
    [908,1639,901,1639,.08],[901.5,1639,900,1636,-.2,0,.64],
    [908,1639,915,1639,.1],[914.9,1639,916,1641,-.15,0,.67],
    [908,1639,908,1652,.58,0,.92],[908,1645,908,1655,.16],
    [908,1651.5,904.7,1655,.11,0,1.2],[908,1653.2,913,1655,.09],
    [913,1653.2,915,1656,-.17],[913,1656.1,914.8,1650,.37],
    [914.8,1656.1,914.8,1648,.34],[914.8,1648.25,911,1647,.02],
    [911.3,1648.25,911.3,1646.5,-.24,0,.89],[908,1648.25,904.7,1655,-.34,0,1.22],
    [908,1645.8,908,1630,-.25,0,1.21],[908,1648.25,908,1657,-.08,0,.79],
    [914.8,1648.25,914.8,1655,-.42],[914.8,1656.1,913,1656,-.1],
    [913,1656.1,913,1653,0],[913,1653.2,904.7,1655,.08],
    [908,1653.2,908,1661,.04],[908,1661,902,1667,.23],
    [908,1666.8,902,1667,.08],[902,1666.8,901,1663,-.22,0,.72],
    [908,1666.8,914,1669,.17],[908,1668.9,914,1669,.08],
    [914,1668.9,915,1672,-.15,0,.74],[908,1668.9,908,1652,.27],
    [908,1661,935,1661,.03],[919,1661,927,1651,.29],
    [935,1661,927,1651,.21],[935,1651,927,1651,.26],
    [927,1651,926,1647,.1,0,.98],[935,1651,940,1652,.13],
    [935,1652,941,1652,.09],[940.25,1652,941,1655,-.21,0,.87],
    [935,1652,935,1643,.03],[935,1640,927,1651,.29,0,.67],
    [935,1619.6,929,1620,.16],[929.5,1619.6,927,1619.6,-.07,0,.76],
    [935,1619.6,942,1618,.33],[935,1618,942,1618,.15],
    [942,1618,945,1621,-.13,0,.84],[935,1618,935,1602,.04],
    [935,east,942,1618,.32,0,.78]
  ]
}
