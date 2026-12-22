import {forms} from './compounds.js'
import {facing} from './bearing.js'
import {homeEntry,stairBay} from './familyRooms.js'
import {shopRanges} from './shopRangesPlan.js'
import {courtAisle} from './shopWorkyards.js'
import {rearDoor} from './yardPassage.js'

// Centimetre addresses on the finished pages. Keep the street and alley
// joins in world metres. Opening the menu needs neither pages nor a scene.
function frame(bearing=0){
  const axis=[Math.cos(bearing),Math.sin(bearing)]
  function local(x,z,side){
    const [c,s]=facing({side,axis})
    return (u,v)=>[x/100+c*u+s*v,z/100-s*u+c*v]
  }
  function shop(x,z,side,type,pattern,street,yard){
    const p=shopRanges.find(t=>t.type===type&&t.pattern===pattern&&t.through===!!yard)
    const world=local(x,z,side),at=(u,a)=>world(u,p.d/2-a)
    const [main,other]=p.doors,rear=rearDoor*p.w/10
    // Two-door shops on the way through to a workshop use the side
    // entrance. Elsewhere return through the second opening after the visit.
    const door=yard&&other!==undefined?other:main
    const enter=[street,at(0,-.8)]
    if(door)enter.push(at(door,-.8))
    enter.push(at(door,.48))
    const aisle=p.pattern==='lane'?.62:main
    if(yard){
      const {range,sign,workbench,backtrack}=yard
      const turns=courtAisle({type,plot:yard},forms,sign)
      const bay=turns.map(([u,t])=>at(u,p.d+t))
      bay[3]=view(bay[3],workbench,-.16,1.25)
      if(door===main)enter.push(at(aisle,1.29))
      const counter=at(door===main?aisle:door+.16,3.59)
      const hall=[...enter,view(counter,at(p.w*.32,2.42),-.17),at(rear,3.59)]
      const work=bay.pop(),sill=bay.at(-1)
      const [a,b]=work,[u,v]=sill
      // Turn from the threshold toward the working bay on the other
      // side of the door. Continue along the back lane where it is open.
      const hand=Math.sign(homeEntry(range,forms[range][0]))
      const stop=view(work,[a+hand*(b-v),b-hand*(a-u)],-.25)
      const way=hall.concat(bay)
      if(!backtrack)return [...way,stop,sill]
      if(other===undefined)return [...way,stop,...returning(way)]
      return [...way,stop,...returning(bay),at(rear,3.59),at(aisle,3.59),
        at(aisle,1.29),at(main,-.8),at(0,-.8),street]
    }
    let inside,stop
    if(p.loft){
      if(other!==undefined)enter.push(at(.44,1.42))
      inside=[at(0,2.43),view(at(3.65,2.43),at(4.8,2.43),.29,0),at(3.65,3.92),
        view(at(0,3.92),at(-1.2,3.92),.28,0)]
      stop=view(at(0,-.83),at(other===undefined?-6:6,-12),-.35,2)
    }else{
      enter.push(at(aisle,1.29),at(aisle,p.end+.48))
      const depth=pattern==='screen'?3.69:p.end+.73
      inside=[at(0,depth)]
      stop=view(at(-p.w*.255,depth),at(-p.w*.32,1.25),-.28)
    }
    const exit=other===undefined?returning(enter):
      [at(other,p.end+.55),at(other,-.8),at(0,-.8),street]
    if(p.loft){
      exit.unshift(at(0,3.92),view(at(3.65,3.92),at(4.8,3.92),-.35,0),
        at(3.65,2.43),view(at(0,2.43),at(-1.2,2.43),-.36,0))
    }else exit.unshift(...returning(inside))
    return [...enter,...inside,stop,...exit]
  }

  function home(x,z,side,type,bay,street){
    const at=local(x,z,side),[w,d,f]=forms[type],door=homeEntry(type,w)
    const path=[street,at(door,d/2+.83)]
    const sideBay=-Math.sign(door)*(w/2-1.66)
    const work=v=>view(at(door,v),at(sideBay,d/2-1.12),-.2,1)
    const bed=w/2-1.59,rear=-d/2+.96
    let stop
    if(f===2){
      const {landing,z:flight}=stairBay(w,d)
      path.push(bay===2?work(1.06):at(door,1.06),at(door,-.4),at(-landing,-.4))
      const bottom=at(-landing,flight),top=at(landing,flight)
      // The double opening is centred. The book loft and divided bedroom
      // have a narrow return between the screen and the window furniture.
      const u=bay===1?0:type===15?-1.57:1.57
      const upper=[at(landing,-.4),at(u,-.4)]
      stop=view(at(u,bay===2?.76:1.43),at(type===15?-bed:bed,d/2-1.15),-.31)
      return [...path,bottom,view(top,at(landing+1,flight),.35,0),...upper,stop,
        ...returning(upper),top,view(bottom,at(-landing-1,flight),-.42,0),...returning(path)]
    }else if(bay===0){
      const u=type===18?-.15:0
      path.push(work(1.13),at(u,1.13))
      stop=view(at(0,-.97),at(-bed,rear),-.34)
    }else if(bay===1){
      path.push(at(door,-1.52))
      stop=view(at(.07,-1.52),at(bed,rear),-.24)
    }else if(bay===2){
      path.push(at(door,-.21))
      stop=view(at(0,-.21),at(-bed,rear),-.34)
    }else{
      const u=Math.sign(door)*1.67
      if(type===2)path.push(at(door,.39))
      path.push(at(u,.39))
      const first=view(at(u,-.72),at(Math.sign(u)*bed,rear),-.4)
      const other=at(-u,.39)
      stop=view(at(-u,-.72),at(-Math.sign(u)*bed,rear),-.4)
      return [...path,first,at(u,.39),other,stop,other,...returning(path)]
    }
    return [...path,stop,...returning(path)]
  }
  return {shop,home}
}

const view=(point,look,pitch,wait=1.45)=>[...point,...look,pitch,0,wait]
const returning=path=>path.slice().reverse().map(p=>p.slice(0,2))
const gap=([x,z],[u,v])=>Math.hypot(x-u,z-v)
function visit(key,name,budget,...legs){
  const points=legs.flat(),path=[]
  for(const [i,p] of points.entries()){
    const [x,z]=p,last=path.at(-1)
    if(last){
      const length=gap(last,p)
      // Keep the camera down the street until the last few metres.
      if(length>8){
        const dx=(x-last[0])/length,dz=(z-last[1])/length
        const count=Math.ceil((length-3)/19)
        for(let j=1;j<=count;j++){
          const run=(length-3)*j/count
          path.push([last[0]+dx*run,last[1]+dz*run,x+dx*3,z+dz*3,.045,0,0])
        }
      }
    }
    const [a,b]=points[i+1]??points[i-1]
    path.push(p.length>2?p:[x,z,a,b,.025,0,0])
  }
  return {id:'court/'+key,name,district:'里坊与宅院',path,budget}
}

const flat=frame(),east=frame(-.1340525),west=frame(.0082483),silk=frame(.1040887)
const south=frame(.1766949),north=frame(-.0517181),tea=frame(.072535)
export const courtVisits=[
  // R36 → R62. At the crossroads look back to the pen shop.
  visit('ink','宫西十字街·笔墨铺转客店后巷',120,
    flat.shop(-38525,-170640,3,11,'hatch',[-400,-1706.4]),
    [view([-400,-1686],[-385.25,-1706.4],.09)],
    flat.shop(-36671,-167445,2,7,'lane',[-366.71,-1686]),
    flat.shop(-34949,-169991,0,11,'lobby',[-349.49,-1686]),
    [[-345.29,-1677.6],[-345.29,-1669.2]],
    flat.home(-35216,-166123,2,18,0,[-350.61,-1666.18]),
    flat.home(-33148,-166275,2,14,2,[-329.78,-1667.8])),
  // R83. The silk workshop opens to a pair of opposing two-storey homes.
  visit('weaver','东城花绢行·穿织房访两家寝楼',125,
    east.shop(217227,-118253,1,16,'screen',[2184.02,-1184.12]),
    east.shop(219559,-119287,3,16,'lane',[2183.27,-1191.21],{
      offset:-.6982,depth:7.132,range:14,sign:-1,workbench:[2201.57,-1196.12]}),
    [[2203.96,-1198.52],[2206.76,-1199.92],[2210.26,-1199.92],[2224.26,-1188.72]],
    east.home(222652,-119372,0,14,2,[2225.51,-1188.49]),
    east.home(223022,-118407,2,5,0,[2231.49,-1189.64]),
    [[2230.79,-1202.24]],
    east.home(223404,-120994,0,15,2,[2232.88,-1204.48]),
    east.home(223610,-119740,2,15,1,[2237.25,-1202.86])),
  visit('grain','东城米行·登粮铺挑廊穿秤房',95,
    flat.shop(221192,7802,3,9,'screen',[2200,78.02]),
    flat.shop(221216,5997,3,7,'hatch',[2200,59.97],{
      offset:-2.4486,depth:8.0995,range:18,wing:true,sign:-1,workbench:[2219.21,57.47]}),
    [[2229.71,61.24],[2231.81,56.34],[2234.61,54.24],[2251.41,54.24]],
    flat.home(226708,4392,3,14,1,[2262.03,42.22]),
    [[2259.93,35.92],[2259.93,33.12]],
    flat.home(226579,3330,3,14,0,[2260.74,31.6])),
  // R87. The jars are in a long work wing behind the tavern.
  visit('wine','西城横街·过药铺穿酒坊到纱屏巷',115,
    west.shop(-233563,-43997,2,23,'lobby',[-2335.54,-451.44]),
    west.shop(-240245,-44350,2,23,'screen',[-2402.35,-454.88]),
    west.shop(-241783,-46514,0,16,'lane',[-2417.93,-454.06],{
      offset:-.5634,depth:6.3307,range:21,sign:1,workbench:[-2415.8,-471.09]}),
    [[-2422.23,-473.13],[-2423.63,-478.73],[-2423.63,-481.53],[-2418.73,-493.43]],
    west.home(-241423,-48887,2,5,0,[-2412.19,-494.21]),
    west.home(-241155,-50533,0,14,1,[-2413.29,-500.29])),
  // R77. Alternate between the two sides of the same street.
  visit('books','西南花果街·茶坊双门与连窗书阁',145,
    [[-2168,1900]],
    flat.shop(-214033,188798,0,7,'lane',[-2140.33,1900]),
    flat.home(-212707,191242,2,20,2,[-2130.21,1900]),
    flat.shop(-211560,191158,2,23,'screen',[-2115.6,1900]),
    flat.home(-209924,191333,2,20,0,[-2102.37,1900]),
    flat.shop(-207826,188833,0,16,'screen',[-2078.26,1900])),
  // R34. Three different bearings over the two page boundaries.
  visit('silk','南城绫罗街·登双门挑廊访织户',150,
    silk.shop(84901,212131,3,16,'lane',[836.42,2120]),
    silk.shop(82044,215318,1,16,'lobby',[832.82,2154.47]),
    frame(.0217415).shop(81739,219104,1,17,'lane',[829.91,2191.32]),
    [view([842.51,2187.12],[817.39,2191.04],.12),[860.71,2183.62],[875.41,2168.92],[936.31,2178.72]],
    south.home(94601,217822,0,14,1,[943.45,2182.89]),
    south.home(94342,219022,2,14,2,[945.98,2185.55])),
  // R74 → R73. Enter the wine shop at the side. Leave the noodle
  // workshop by its front trading hall, this time taking the main door.
  visit('noodles','北城两街间·酒坊过双寝到汤饼铺',160,
    north.shop(98288,-239617,2,16,'lane',[982.26,-2408.1]),
    north.shop(94545,-239250,2,16,'lane',[944.83,-2404.32],{
      offset:-1.6537,depth:6.1978,range:18,wing:true,sign:-1,workbench:[947.84,-2386.71]}),
    [[945.33,-2367.86]],
    north.home(95410,-235739,3,14,3,[948.97,-2358.83]),
    north.home(94164,-235707,1,5,0,[947.09,-2355.35]),
    [[938.69,-2336.45],[940.09,-2320.35]],
    north.shop(93527,-232419,0,16,'screen',[935.87,-2312.51]),
    north.shop(90809,-232141,0,16,'lane',[908.7,-2309.6],{
      offset:.1757,depth:5.8802,range:20,sign:-1,backtrack:true,workbench:[905.41,-2327.02]})),
  visit('screens','东北花果行·绕后巷看四家隔扇',120,
    flat.shop(117098,-243661,0,7,'screen',[1170.98,-2424.42]),
    flat.shop(122287,-241521,2,7,'hatch',[1222.87,-2427.64],{
      offset:-2.6321,depth:7.6338,range:14,wing:true,sign:1,workbench:[1222.82,-2408.39]}),
    [[1212.58,-2393.08],[1213.98,-2387.48]],
    flat.home(121781,-239094,0,14,3,[1216.11,-2385.89]),
    flat.home(121796,-237956,2,14,2,[1219.66,-2384.61]),
    [[1221.76,-2382.51],[1222.46,-2375.51],[1214.76,-2367.81],[1215.46,-2362.91]],
    flat.home(121970,-236558,0,14,1,[1218,-2360.53]),
    flat.home(122020,-235396,2,14,0,[1221.9,-2359.01])),
  visit('tea','西南斜街·茶坊支窗与蒸饼铺对门',80,
    tea.shop(-250660,128060,2,16,'hatch',[-2505.77,1269.22]),
    tea.home(-249683,125749,0,2,2,[-2494.75,1270.3]),
    tea.shop(-246895,128360,2,16,'lobby',[-2468.1,1271.93]),
    tea.home(-246835,126037,0,2,3,[-2466.18,1271.88])),
  // R49 → R56 → R50. Cross the page seam before turning at the inn.
  visit('porcelain','内城瓷行·两街口登书阁访客店',185,
    flat.shop(38981,-35069,1,11,'hatch',[402,-350.69]),
    [[402,-362]],
    flat.shop(43896,-35250,2,16,'lobby',[438.96,-362]),
    [view([527,-362],[438.96,-362],.055)],
    flat.home(51506,-34972,1,20,0,[527,-352.85]),
    flat.shop(53790,-33319,3,7,'hatch',[527,-333.19],{
      offset:-2.9014,depth:5.9601,range:18,wing:true,sign:-1,backtrack:true,workbench:[543.88,-335.91]}),
    flat.home(51499,-32448,1,20,2,[527,-327.61]))
]
