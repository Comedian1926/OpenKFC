// Original lantern market east of 南门东横市. Keep the old shed at (252,244)
// and dwelling at (269,243). Width and depth exclude the metre of overhang.
const forms={
  ribs:[3.76,1.75],paint:[4.47,2.12],show:[4.96,2.35],
  stands:[3.61,1.56],wheel:[11.54,3.65]
}
function row(dir,sites){
  return sites.map(([key,name,x,z,w,d,use])=>{
    const [eave,rise]=forms[use]
    // The painting rooms use the second bay from the right on both fronts.
    const door=use==='paint'?(w-.4)/8:0
    return {id:'south-fair/'+key,name,x,z,w,d,dir,use,eave,rise,door}
  })
}
export const southFairMarkets=[
  {name:'南城灯市',x:282,z:235,lots:[
    ...row(1,[
      ['north-ribs','细篾灯骨作',255,227,10,6,'ribs'],
      ['north-stands','座灯架院',268,227,12,6,'stands'],
      ['north-show','小灯样廊',280.5,227.5,8,5.5,'show'],
      ['north-paint','描金花灯铺',297.5,227,10,6,'paint']
    ]),
    ...row(-1,[
      ['wheel','十六盏灯轮堂',288,243,18,10,'wheel'],
      ['east-ribs','长骨作',305,243,10,8,'ribs']
    ])
  ]},
  {name:'灯市南巷',x:266,z:261,lots:[
    ...row(-1,[
      ['west-show','巷口试灯廊',228,256.5,9,6,'show'],
      ['west-ribs','竹圈作',240,256.5,10,5,'ribs'],
      ['west-stands','双棚灯架院',253,256.5,11,6,'stands'],
      ['south-paint','画绢灯面铺',266,257,10,6,'paint'],
      ['south-show','垂穗样廊',279,257,10,7,'show'],
      ['south-ribs','竹骨作',294.9,257,10,6,'ribs'],
      ['east-show','街口灯廊',306.5,257,9,6,'show'],
      ['yard-ribs','小篾作',266.5,269.5,8,5.5,'ribs'],
      ['yard-stands','高架灯院',279.5,270.5,13.2,8,'stands']
    ])
  ]}
]
export const southFairLots=southFairMarkets.flatMap(g=>g.lots)

// Join the bridge road at x=316 and the existing east market at (197,261).
// The southern lane bends between the backs of the shops and streamed courts.
const backLane=[
  [197,261,228,261.5,3],[228,261.5,251,261.5,2.3],
  [251,261.5,265,263,2.5],[265,263,288,263,3],
  [288,263,294,262,2.5],[294,262,316,262,2.5],
]
export const southFairPaths=[
  [255,221,299,221,2.5],[240,234.8,316,234.8,3.9],
  [228,251,316,251,3.35],[240,234.8,240,251,3.25],
  ...backLane,[288,221,288,277.5,3.4],[266.5,277.5,288,277.5,2.5],
  ...southFairLots.filter(l=>l.use!=='wheel').map(({x,z,dir,door})=>{
    const u=x+dir*door
    if(z<230)return [u,221,u,234.8,2]
    if(z<250)return [u,234.8,u,251,2.4]
    if(z>265)return [u,263,u,277.5,2.1]
    const [a,b,c,d]=backLane.find(([left,,right])=>left<=u&&u<=right)
    return [u,251,u,b+(d-b)*(u-a)/(c-a),2]
  })
]

// Look through the gap in the north row, pass beneath the wheel, then
// return by the split lamp sheds and the off-centre painting room.
export function southFairWalk(){
  return [
    [316,234.8,288,241,.19],[305,234.8,288,241,.27],
    [298.7,234.8,298,227,.09],[298.7,227,295,227,-.16,0,.6],
    [298.7,221,288,221,.03],[288,221,288,241,.32,0,.87],
    [288,234.8,288,241,.68,0,1],[288,239,288,241,.94],
    [288,243.8,281,243,-.04,0,.72],[288,251,288,241,.44],
    [288,263,279.5,270,.12],[279.5,263,279.5,271,.16],
    [279.5,270.5,275,271,.04,0,.61],[279.5,277.5,266.5,277.5,.03],
    [266.5,277.5,266.5,269,.14],[266.5,269.5,264,269,-.18],
    [266.5,263,265,257,.13],[264.8,263,264.8,257,.09],
    [264.8,257,268,257,-.13,0,.75],[264.8,251,288,243,.28],
    [279,251,288,243,.42],[288,251,288,241,.52,0,1]
  ]
}
