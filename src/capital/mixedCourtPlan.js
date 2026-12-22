import {facing,yawOf} from './bearing.js'

// Playable infill in the existing lanes, in metres. The addresses and
// household arrangements are conjectural. Local +Z always faces the visitor.
export const mixedCourtLots=[],mixedCourtPaths=[],mixedCourtWalls=[],mixedCourtWalks=[]
const houses=new Map()
export function mixedPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}

// Read each elevation from local -X. Door / open / counter / rail /
// lattice / solid. The optional third row faces out from the gallery.
function house(use,name,x,z,side,w,d,h,rise,hip,front,rear,goods,top='',stair=1){
  const levels=top?2:1,deck=top?[.16,3.36]:[.16],pitch=w/front.length
  const formal=front.length===5||hip>.55,over=formal?.86:.62
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,wing:hip*.82,
    tint:formal?0x54666a:hip?0x737570:0x867766}
  if(!hip)Object.assign(roof,{gable:'loft',local:true,lined:true})
  const l={use,name,x,z,side,yaw:yawOf({side}),w,d,h,deck,levels,pitch,roof,over,formal,
    front,rear,top,through:rear.includes('D'),goods:goods.split(' '),stair,
    id:'mixed-court/'+use,prototype:'mixed-court/type/'+use}
  mixedCourtLots.push(l)
  houses.set(use,l)
}

function wall(key,height,...points){
  for(let i=1;i<points.length;i++){
    const line=[...points[i-1],...points[i]]
    line.id='mixed-court/wall/'+key+'/'+i
    line.height=height
    mixedCourtWalls.push(line)
  }
}

export function mixedStair(l){
  return {x:l.stair*(l.w/2-1.33),half:2.4,width:1.76,steps:16,landing:l.d/4+1.2}
}
export function mixedStation(l,floor){
  const kind=l.goods[floor],x=(1.42-l.w/2)*(l.levels===2?l.stair:1)
  const height={bed:.55,cot:.58,crib:.74,water:.69,stove:1.1,books:1.38,
    coats:1.45,frame:1.32,screen:1.34,jar:.83,dryer:1.42,lathe:1.19}[kind]??.85
  return {kind,x,height}
}

// A string visits a room. A through hall is crossed again on the return
// without repeating its inspection. Pave only uncovered stretches between
// plinths. The first and last points remain on the existing public street.
function walk(key,name,budget,width,...route){
  const path=[],seen=new Set(),paved=new Set()
  let prev
  function outside(p){
    if(prev&&Math.hypot(p[0]-prev[0],p[1]-prev[1])>.12){
      const id=[prev.join(','),p.join(',')].sort().join('/')
      if(!paved.has(id)){
        const line=[...prev,...p,width]
        line.id='mixed-court/path/'+key+'/'+paved.size
        mixedCourtPaths.push(line)
        paved.add(id)
      }
    }
    prev=p
  }
  for(const [i,value] of route.entries()){
    if(typeof value!=='string'){
      if(value.street)prev=undefined
      else if(i&&i<route.length-1)outside(value)
      path.push(value)
      continue
    }
    const l=houses.get(value),at=(u,v)=>mixedPoint(l,u,v)
    const front=at(0,l.d/2+.27),rear=at(0,-l.d/2-.27)
    const returning=seen.has(value)
    outside(returning?rear:front)
    prev=l.through&&!returning?rear:front
    path.push(returning?rear:front)
    if(returning)path.push(at(0,0))
    else{
      seen.add(value)
      function observe(floor){
        const {x,height}=mixedStation(l,floor)
        path.push([l.x,l.z,...at(x,0),Math.atan2(height-1.67,Math.abs(x)),0,1.55])
      }
      observe(0)
      if(l.levels===2){
        const {x,landing:v}=mixedStair(l)
        const climb=[at(0,v),at(x,v),at(x,-v),at(0,-v)]
        path.push(...climb)
        observe(1)
        path.push([l.x,l.z,...at(0,14),-.12,0,1.25],...climb.reverse(),at(0,0))
      }
    }
    path.push(prev)
  }
  mixedCourtWalks.push({id:'mixed-court/walk/'+key,name,district:'内城东南',budget,
    path:path.map((p,i)=>p.length>2?p:[...p,...(path[i+1]??path[i-1]).slice(0,2),-.045,0,0])})
}

// The T junction ends at X=527. Set the first door off the axis and
// stagger the two side rooms on opposite sides of the reception hall.
house('porter','投帖门房',548.8,148,3,10.5,4.4,4.3,1.86,.26,'SDW','RDR','letter coats')
house('tea','候客茶轩',557.6,154.95,2,7.45,4.1,3.85,1.85,.37,'ODO','WBW','tea water')
house('hall','对屏穿厅',566,150.5,3,14.3,5.9,5.45,2.63,.76,'WRDRW','WODOW','screen tea')
house('copy','抄书小斋',574.38,144.65,0,7.12,4.1,3.76,1.68,0,'WDW','BWB','books letter')
house('inner','藏书寝楼',584.5,150.5,3,13.65,8.65,7.83,3.04,.57,'WWDRW','BWBWW','books bed','WRRRW',-1)
wall('front',2.54,[552.6,142],[561.5,142])
wall('inner',2.2,[570.6,155],[570.6,159],[577.7,159],[577.7,155])
wall('back',2.58,[590.7,142.5],[590.7,154.5])
walk('letters','自横街投帖过两院登藏书楼',120,1.64,
  [527,148],[531.6,148],'porter',[557.6,148],[557.6,150.5],'tea',[557.6,150.5],
  'hall',[574.38,150.5],'copy',[574.38,150.5],'inner',[574.38,150.5],
  'hall',[557.6,150.5],[557.6,148],'porter',[531.6,148],[527,148])

// A short branch off the north towpath. The kitchen serves the neighbours
// from a separate door to the north, outside the household's two thresholds.
house('kitchen','邻灶蒸饼房',712.4,275.5,0,10.1,5.6,4.22,2.12,0,'ODS','BWB','stove jar')
house('thread','绣户接活间',718.2,292,3,9.7,4.25,3.69,1.69,0,'SDS','WDW','frame letter')
house('sew','裁衣穿堂',729.4,291.25,3,10.85,5.46,4.34,2.08,.36,'ODW','BDR','cut coats')
house('family','绣户后楼',743,291.25,3,10.45,8.55,7.04,2.5,0,'WDB','BBW','crib bed','WRW')
wall('sewing',2.16,[722.2,289],[722.2,284.8],[734,284.8],[734,289])
wall('linen',1.86,[734,293.5],[734,297.5],[737,297.5])
walk('thread','从饼灶到接活门房穿堂看绣户起居',95,1.78,
  [710.7,292.3],[712.4,288.5],'kitchen',[712.4,288.5],[714.1,292],'thread',
  [724,292],[724,291.25],'sew',[735.5,291.25],'family',[735.5,291.25],
  'sew',[724,291.25],[724,292],'thread',[714.1,292],[710.7,292.3])

// The lane bends south around an existing tree row before turning east
// behind it. Boarders share the rinsing gallery and the stove at the bend.
house('rent','寄居收租门屋',828.7,289.5,3,8.05,4.22,3.64,1.57,0,'SDR','BDW','letter jar')
house('wash','漂洗通廊',840.1,290,3,8.7,4.75,3.9,1.7,.24,'ODO','RDO','water dryer')
house('dye','晾染小楼',858.1,289,3,10.24,8.5,7.36,2.74,.31,'RDW','RBR','jar dryer','RRR',-1)
house('meal','合灶饭间',857.5,299.65,3,6.95,5.38,3.66,1.79,.22,'ODR','BBW','stove tea')
house('single','短赁单间',861,307.7,2,8.1,4.23,3.53,1.59,0,'BDW','BWB','cot coats')
house('bunk','长赁通铺楼',877.6,318.45,2,11.24,8.52,6.94,2.4,0,'WDW','BWB','coats cot','WRR')
wall('turn',1.82,[846,296.3],[846,305.7],[850.5,305.7])
wall('bunks',2.14,[870.65,307],[870.65,324.5],[884.1,324.5])
walk('rent','过收租门屋看漂洗晾染再折入合灶夹巷',175,1.55,
  [819.6,294.3],[820.4,290.5],[823.7,289.5],'rent',[834.2,289.5],[834.2,290],
  'wash',[849.6,289],'dye',[849.6,289],[849.6,299.65],'meal',[849.6,299.65],
  [849.6,304.35],[861,304.35],'single',[861,304.35],[877.6,304.35],'bunk',
  [877.6,304.35],[861,304.35],[849.6,304.35],[849.6,299.65],[849.6,289],
  'wash',[834.2,290],[834.2,289.5],'rent',[823.7,289.5],[820.4,290.5],[819.6,294.3])

// A shared drying strip along the south bank, with two deep pockets for
// sleeping ranges. Leave the old towpath uninterrupted between visits.
house('wicker','竹器前作',1090.7,431,2,11.02,5.18,4.25,1.82,.12,'ODS','WDR','lathe dryer')
house('mat','席户起居间',1090.7,442.43,2,9.84,5.63,3.82,1.78,0,'WDR','BBW','bed cut')
house('reed','篾帘棚',1106.75,431.55,2,12.64,4.86,3.78,1.77,.25,'ORDRO','BRRRB','dryer frame')
house('mend','补伞门面',1126.7,430.62,2,9.56,4.57,3.64,1.54,0,'SDO','RDB','umbrella cut')
house('paper','糊伞后屋',1126.7,442,2,10.45,6.24,4.11,2.11,.25,'WDW','BRB','cut umbrella')
house('water','送水歇棚',1141.15,429.95,2,8.97,4.17,4.04,2.04,.82,'RDO','RBR','water tea')
wall('mat',2,[1084.4,437.5],[1084.4,446.6],[1096.7,446.6])
wall('paper',1.87,[1133.25,435.4],[1133.25,445.5])
const street=(x,z)=>Object.assign([x,z],{street:true})
walk('reed','从南堤篾棚穿席户后院再访糊伞人家',110,1.81,
  [1090.7,423.2],[1090.7,426.2],'wicker',[1090.7,436.8],'mat',[1090.7,436.8],
  'wicker',[1090.7,426.2],street(1090.7,423.2),street(1106.75,422.4),
  [1106.75,425.5],'reed',[1106.75,425.5],street(1106.75,422.4),
  street(1126.7,421.1),[1126.7,423.95],'mend',[1126.7,436],'paper',[1126.7,436],
  'mend',[1126.7,423.95],street(1126.7,421.1),street(1141.15,419.15),
  [1141.15,422.5],'water',[1141.15,422.5],[1141.15,419.15])

// The alley at (765,159) stops short of two offset doors. A shallow
// lodger's room sits across the court from the taller owner's range.
house('lodger','寄读偏屋',772.8,148.14,0,7.45,5.32,3.71,1.83,.18,'WDB','BWW','letter cot')
house('tutor','家塾楼',782.8,151.75,3,12.45,8.55,7.64,2.89,.66,'RDO','WBB','books screen','RRW')
wall('study',2.3,[768.8,144.1],[776.6,144.1])
walk('tutor','巷尾访寄读人家登家塾楼',75,1.72,
  [765,159],[769,158.4],[772.8,158.4],[772.8,154.15],'lodger',[772.8,154.15],[777.04,154.15],
  [777.04,151.75],'tutor',[777.04,151.75],[777.04,154.15],[772.8,154.15],[772.8,158.4],[769,158.4],[765,159])

export function mixedCourtDaylight(field){
  for(const l of mixedCourtLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...mixedPoint(l,0,t*l.d/2),t*c,t*s,l.pitch-.29,-l.w/2,l.w/2)
  }
}
const clear=[]
for(const l of mixedCourtLots){
  const {hw,hd}=l.roof
  clear.push([l.x,l.z,(l.side%2?hd:hw)+.27,(l.side%2?hw:hd)+.27])
}
for(const [x,z,a,b,width=.65] of [...mixedCourtPaths,...mixedCourtWalls]){
  const dx=a-x,dz=b-z
  clear.push([(x+a)/2,(z+b)/2,Math.abs(dx)/2+width/2+.28,Math.abs(dz)/2+width/2+.28])
}
export function mixedCourtClearing(x,z){
  return clear.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}
