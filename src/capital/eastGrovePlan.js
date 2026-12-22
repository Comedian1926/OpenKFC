import {courtOffset} from './scale.js'

// Fictional garden courts. Draft against courtPlan in palace metres here only.
// All public arrays, including path rectangles and camera targets, use WORLD Z.
// Keep these masks out of courtClearAt's orchard lottery to retain the old trees.
const Z=z=>z+courtOffset
export const eastGroveMap=[],eastGrovePaths=[],eastGroveCourts=[]
function court(key,name){
  const items=[],paths=[]
  eastGroveCourts.push({key,name,items,paths})
  function add(kind,x,z,w,d,extra={}){
    const item={id:'eastGrove/'+key+'/'+kind+'/'+x+'/'+z,name,kind,x,z:Z(z),w,d,...extra}
    items.push(item)
    eastGroveMap.push(item)
  }
  function path(l,r,t,b){
    const p=[(l+r)/2,Z((t+b)/2),r-l,b-t]
    paths.push(p)
    eastGrovePaths.push(p)
  }
  // Axis-aligned returns. Break the masonry at the full span of each gate.
  function wall(...line){
    for(let i=2;i<line.length;i+=2){
      const [x,z,a,b]=line.slice(i-2,i+2)
      add('wall',(x+a)/2,(z+b)/2,Math.abs(a-x)||.48,Math.abs(b-z)||.48)
    }
  }
  function gate(x,z,side=0){
    add('gate',x,z,side?1.62:5.6,side?5.6:1.62,{side})
  }
  function bed(x,z,w,d){
    add('bed',x,z,w,d)
  }
  function pine(x,z,size,yaw,variant){
    add('pine',x,z,.86*size,.86*size,{size,yaw,variant})
  }
  function rock(x,z,size,yaw=0){
    add('rock',x,z,2*size,2*size,{size,yaw})
  }
  return {path,wall,gate,bed,pine,rock}
}

// From the observatory cloister to the incense crossing. The middle return
// reverses the planting side while the view through the two portals stays open.
{
  const {path,wall,gate,bed,pine,rock}=court('clock','漏影夹庭')
  path(142,144.6,-751.6,-699)
  for(const z of [-743,-709]){
    gate(143.3,z)
    wall(137.8,z+4,137.8,z,140.5,z)
    wall(146.1,z,148.9,z,148.9,z-4)
  }
  wall(137.8,-734,137.8,-724,140.7,-724)
  wall(145.9,-729,148.9,-729,148.9,-718)
  bed(139.9,-733.5,2.9,15)
  bed(146.9,-736.5,3.2,10)
  bed(147,-719,2.9,15)
  bed(139.8,-716.5,3,10)
  pine(140,-736,.84,.92,0)
  pine(146.7,-733,.73,2.37,1)
  pine(146.7,-722,.88,4.9,2)
  pine(140,-716,.8,5.64,1)
  rock(140,-729,1.03)
  rock(146.8,-715,.84,1)
}

// Two openings between the drum pavilion and the mixing room. Leave the
// diagonal from the academy to Zishan Tang between the two halves of the wall.
{
  const {path,wall,gate,bed,pine,rock}=court('music','乐院松障')
  path(195,198,-693,-672.65)
  path(198,206,-689,-686)
  path(206,218,-689,-687)
  path(218,220.6,-693,-672.65)
  gate(196.5,-681)
  wall(188,-676,188,-681,193.7,-681)
  wall(199.3,-681,203,-681,203,-684)
  wall(175,-683,175,-690,185,-690,185,-687)
  bed(179.5,-686.5,6.9,4.8)
  pine(178,-686,.95,1,2)
  rock(181.2,-686.6,1.2,2)
  bed(191.7,-677,4,5.4)
  pine(192,-677,.9,3.1,0)
  bed(201.7,-677,4.8,5.6)
  rock(200.6,-677.5,1.17,1)
  pine(202.5,-676,.8,2,1)
  bed(201.5,-691,5.4,2.5)
  bed(208.25,-691,4.5,2.5)
  for(const x of [202,208])pine(x,-691,.86,x,Math.floor(x/5)%3)
  wall(222,-690,238,-690,238,-681,235,-681)
  bed(231,-686,11,5.6)
  pine(228,-686,1.02,4.4,1)
  pine(235,-686,.86,.65,2)
  rock(231,-685.2,1.34,2.5)
}

// The galleries at X 135 and 144 stand less than nine metres apart.
// Use low iris drifts on the incense side. Leave both ends of each bay open.
{
  const {bed,pine,rock}=court('eaves','听风廊下')
  for(const z of [-673,-656,-639,-622,-605]){
    bed(129.8,z,4.4,11.6)
    pine(129.8,z-1.8,.89+.07*Math.cos(z),z,(z+675)%3)
    rock(129.9,z+2.4,.8+.13*Math.sin(z),z)
  }
  for(const [z,d] of [[-653,7],[-645,6],[-627,9],[-619,4],[-598,7]])
    bed(138.8,z,2.4,d)
  bed(152,-626,2.8,11)
  bed(152,-618,2.8,3.4)
  rock(152,-626,.86,1.3)
}

// A loop behind the west wing, returning to the original door axis.
// Keep the east half of this yard with its existing loose orchard intact.
{
  const {path,wall,gate,bed,pine,rock}=court('study','学士院西松庭')
  path(171.055,199.5,-611.8,-609.2)
  path(176.6,179.4,-635,-611.8)
  path(179.4,187.4,-635,-632.2)
  path(184.6,187.4,-632.2,-611.8)
  gate(178,-619)
  wall(172.4,-625,172.4,-619,175.2,-619)
  wall(180.8,-619,182,-619,182,-616)
  wall(189,-615,189,-624,192,-624,192,-621)
  wall(163.5,-628,163.5,-640,180,-640,180,-637)
  bed(169,-634,8,8.8)
  pine(167,-636,1.17,1.6,0)
  pine(171,-632,.91,4.3,2)
  rock(167,-631,1.4,2.3)
  bed(181.9,-626,3.8,9)
  pine(181.9,-628,.85,2.7,1)
  rock(182,-623,1.19)
  bed(184,-638,6.5,2.7)
  bed(194,-617.7,6.5,5.9)
  pine(195,-619,1.01,4.1,0)
  rock(192.5,-616.6,1.07,2)
  bed(178,-598,9.5,6)
  pine(175,-599,.93,2.6,2)
  pine(181,-597,.82,.24,1)
  rock(178,-598,1.15,1)
}

// Clear the foot of the incense stair and both oblique approaches to the
// kitchens. The return opposite the academy gate continues along the rear wall.
{
  const {path,wall,gate,bed,pine,rock}=court('south','横街南夹苑')
  path(144.1,146.9,-585,-573)
  path(146.9,155.4,-575.8,-573)
  path(152.6,155.4,-585,-575.8)
  gate(145.5,-580)
  wall(142.7,-580,141.5,-580,141.5,-575)
  wall(148.3,-580,149,-580,149,-583)
  bed(149.6,-577.6,4.3,2.5)
  rock(149.6,-577.6,.94)
  bed(149.4,-569.9,12.2,4.5)
  pine(145,-570,1,2.9,1)
  pine(152,-570,.89,5,0)
  bed(178.8,-581,13.6,5)
  pine(174,-581,.98,3.1,2)
  pine(181,-581,.84,.91,1)
  rock(184,-581,1.14,2)
  path(209.5,212.5,-585,-575)
  path(212.5,237.5,-578,-575)
  path(234.5,237.5,-585,-578)
  gate(224,-576.5,1)
  wall(241,-583,241,-573,239,-573)
  wall(204,-579,204,-572,224,-572,224,-573.7)
  wall(224,-579.3,224,-583.5,233,-583.5)
  bed(218,-581,9.6,4.5)
  pine(215,-581,.91,1.6,1)
  rock(220,-581,1.32,4)
  bed(229.4,-581,7.6,3.3)
  pine(228,-581,.94,5.1,2)
  bed(232,-573.5,12,2)
}

// An antechamber outside Mingtang and three short planting runs beyond the
// Taihe gallery. Never plant inside the great audience paving (|X| <= 44).
{
  const {path,wall,gate,bed,pine,rock}=court('rites','明堂东序')
  path(130.5,140,-263,-260)
  path(130.5,133.5,-260,-199)
  path(133.5,140,-202,-199)
  gate(132,-249)
  wall(123.5,-257,123.5,-249,129.2,-249)
  wall(134.8,-249,138,-249,138,-247)
  wall(123.5,-226,123.5,-215,128,-215)
  for(const [i,z] of [-255,-240,-223,-206].entries()){
    bed(126.8,z,4.8,9)
    pine(126.8,z,.97,i*1.4,i%3)
    if(i%2===1)rock(126.8,z+2.7,.91,i)
    if(i)bed(136.7,z,3.4,i===3?5:10)
  }
  for(const [x,z,d] of [[52,-245,9],[53,-204,12],[55,-274,8]]){
    bed(x,z,4.8,d)
    pine(x,z,.94,z,(z+279)%3)
    rock(x,z+3,.79,2)
  }
}

export const eastGroveClear=[
  ...eastGrovePaths.map(p=>[...p,.22]),
  ...eastGroveMap.filter(o=>o.kind!=='pine'&&o.kind!=='rock').map(({x,z,w,d})=>[x,z,w,d,.32])
]
const tour=(name,line)=>({name,path:line.map(([x,z,a,b,...pose])=>[x,Z(z),a,Z(b),...pose])})
export const eastGroveWalks=[
  tour('观象廊穿漏影庭至乐院',[
    [143.3,-754,143,-743,.12],[143.3,-744,143,-736,.14],[143.3,-732,147,-722,.23],
    [143.3,-719,140,-716,.22,0,.6],[143.3,-706,156,-682,.16],[143.3,-696,156,-682,.28],
    [156,-696,156,-682,.31,0,.65],[172,-696,178,-686,.13],[196.5,-696,196,-681,.12],
    [196.5,-685,196,-679,.16],[196.5,-675,206,-659,.24],[196.5,-671,211,-679,.19,0,.6],
    [219.3,-671,211,-679,.21],[219.3,-688,228,-686,.18,0,.55],
    [196.5,-688,178,-686,.16],[196.5,-696,156,-682,.22,0,.6]
  ]),
  tour('听风廊过夹苑入学士院',[
    [120,-661,144,-637,.22],[120,-639,144,-637,.21],[120,-612,144,-610,.18],
    [120,-588,144,-610,.27],[145.5,-588,144,-610,.3,0,.55],[145.5,-574.4,152,-570,.11],
    [154,-574.4,154,-588,.1],[154,-588,181,-581,.06],[182,-588,202,-592,.12],
    [211,-588,211,-576,.12],[211,-576.5,224,-576,.15],[224,-576.5,228,-581,.19],
    [236,-576.5,236,-588,.12],[236,-588,206,-592,.1],[206,-588,206,-592,.19],
    [206,-598,202,-633,.2],[202,-610.5,178,-619,.11],[178,-610.5,178,-619,.14],
    [178,-625,167,-635,.24],[178,-633.6,167,-635,.19,0,.7],[186,-633.6,182,-628,.15],
    [186,-620,178,-619,.14],[186,-610.5,202,-633,.17],[202,-610.5,202,-633,.24,0,.7]
  ]),
  tour('左长庆门北望明堂东序',[
    [144,-193,132,-200,.15],[144,-200.5,132,-200,.15],[132,-200.5,132,-249,.13],
    [132,-220,127,-223,.17],[132,-242,132,-249,.19],[132,-261.5,144,-263,.1],
    [144,-261.5,144,-286,.12,0,.6]
  ])
]
