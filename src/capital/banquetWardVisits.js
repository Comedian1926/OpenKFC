import {quarterFlight} from './pagodaQuarterVisits.js'

// Orient work surfaces towards the aisle. Long flights use the right
// bay. With the stair across the rear, keep both turns on the centre line.
export function setting(l,i,j=0){
  const kind=l.rooms[i][j],side=l.transverse?0:j?3:1
  const x=(j?1:-1)*(l.w<5?l.w/2-.71:l.w*.29),z=l.transverse?l.d/2-1.04:0
  const height={bed:.56,bench:.47,logs:.62,steam:1.23,pot:1.04,wok:1.01,wash:.45,
    cool:.54,jars:.64,lamps:1.46,chest:.48,basket:.4}[kind]??.81
  // In the shallow fruit pavilion, keep both end bays on the floor aisle.
  if(l.key==='fruit')return {x,z:-.81,kind,side:0,height}
  return {x,z,kind,side,height}
}

export function banquetVisits(lots,point){
  const tours=[]
  function tour(key,name,steps){
    const points=[],path=[]
    for(const step of steps){
      if(typeof step!=='string'){points.push(step);continue}
      const l=lots.find(o=>o.key===step),centre=[l.x,l.z]
      const flight=quarterFlight(l).route.map(p=>point(l,...p))
      for(let i=0;i<l.levels;i++){
        if(i)points.push(...flight)
        const {x,z:mid,height,kind}=setting(l,i)
        // The two tubs straddle the bench centre. Look into the first.
        const z=kind==='wash'?mid+.51:mid
        points.push([...centre,...point(l,x,z),Math.atan2(height-1.67,Math.hypot(x,z)),0,1.65])
      }
      if(l.balcony)points.push([...point(l,0,l.d/2+.88),...point(l,0,l.d+15),-.3,0,2.2],centre)
      for(let i=1;i<l.levels;i++)points.push(...flight.slice().reverse(),centre)
    }
    let length=0
    for(const [i,p] of points.entries()){
      const [a,b]=points[i+1]??points[i-1]
      path.push(p.length>2?p:[...p,a,b,.048])
      if(i===points.length-1)break
      const d=Math.hypot(a-p[0],b-p[1]),n=Math.ceil(d/18)
      length+=d
      for(let j=1;j<n;j++)path.push([p[0]+(a-p[0])*j/n,p[1]+(b-p[1])*j/n,a,b,.045])
    }
    tours.push({id:'banquet-ward/walk/'+key,name,district:'潘楼东街',path,
      budget:Math.ceil(length*.42+path.length*.74+32)})
  }
  tour('order','自潘楼绕北巷写席单，回东街取蜜果',[
    [82,-117,82,-132,.28],[82,-114],[93,-114],[93,-151],[127,-151],'bill',
    [127,-151],[93,-151],[93,-114],[105.5,-114],'fruit',[105.5,-114],[179,-114]
  ])
  tour('cool','穿洗篮廊、尝凉水汤饼，登藏冰阁',[
    [179,-114],[187.3,-114],'basket',[187.3,-97.59],[187.3,-114],
    [202.55,-114],'water',[202.55,-114],[216,-114],[216,-104],[217.05,-103],'flour',
    [217.05,-103],[216,-104],[216,-114],[227,-114],[227,-146.5],'chill',[227,-146.5],[227,-169]
  ])
  tour('oil','看油瓮，穿柴棚入细切间，循蒸作回街',[
    [227,-169],[227,-163.77],'oil',[227,-163.77],[227,-153.57],'fire','slice',
    [227,-153.57],[227,-144.65],'steam',[227,-144.65],[227,-133.64],'sauce',
    [227,-133.64],[227,-124.37],'lamp',[227,-124.37],[227,-114]
  ])
  tour('tea','上团茶楼，穿收帕廊到温酒楼',[
    [227,-114],[237.54,-114],'tea',[237.54,-96.45],[237.54,-114],
    [246.75,-114],'cloth',[246.75,-98.78],[246.75,-114],[254.72,-114],'wine',[254.72,-114],[265.78,-114]
  ])
  tour('meal','送盘、取竹罩，登临街宴阁出挑台',[
    [265.78,-114],'tray',[265.78,-133],[265.78,-114],[265.72,-113],'reed',[265.72,-98.23],
    [265.72,-114],[275.45,-114],'fan',[275.45,-114],[278.14,-114],'view',[278.14,-114],[284.82,-114]
  ])
  tour('fish','穿出菜门，从煎炒灶房到鱼脍楼',[
    [284.82,-114],'arch',[284.82,-128.54],[287.97,-128.54],[287.97,-144.4],
    [285.24,-144.4],[285.24,-150.54],'wok',[285.24,-150.54],[285.24,-153.78],
    [290.37,-153.78],'salt',[290.37,-153.78],[301.5,-153.78],'fish',[301.5,-153.78],[306,-153.78]
  ])
  tour('fire','穿传菜廊，转炊饭间，由东巷出街',[
    [306,-153.78],[311.35,-153.78],'rinse',[311.35,-147.31],[311.35,-153.78],
    [313.58,-153.78],'rice',[313.58,-153.78],[322.5,-153.78],[322.5,-114],[294.8,-114]
  ])
  tour('coal','提壶摊西折入贮炭库，回街寻客栈',[
    [294.8,-114],'jug',[294.8,-114],[288.68,-114],[288.68,-85.1],[296.58,-85.1],
    'store',[296.58,-85.1],[288.68,-85.1],[288.68,-114],[330.29,-114]
  ])
  tour('stay','过栈门账房入浴汤廊，绕井登客楼',[
    [330.29,-114],'register','bath',[330.29,-83.92],[335.2,-83.92],[335.2,-84.05],
    'keys',[335.2,-84.05],[330.29,-84.05],[330.29,-79.65],[323.37,-79.65],
    [323.37,-78.4],'linen',[323.37,-78.4],[323.37,-79.65],[329.41,-79.65],
    'rest',[329.41,-79.65],[330.29,-79.65],[330.29,-114]
  ])
  tour('cup','歇担铺后洗盏，经穿堂厨到分羹阁',[
    [330.29,-114],[366.77,-114],'porter',[366.77,-94.58],[370,-94.58],'wash',
    [370,-94.58],[366.77,-94.58],[366.77,-114],[359.04,-114],'pass',[359.04,-135.02],
    [364.87,-135.02],[364.87,-140.14],'soup',[364.87,-140.14],[364.87,-144.02]
  ])
  tour('stone','登迎宾夹楼，穿过厅绕假山入正楼',[
    [364.87,-144.02],[371.33,-144.02],'lyre',[371.33,-144.02],[367.2,-144.02],'screen',
    [367.2,-152.96],[371.65,-152.96],[371.65,-156.43],'pavilion',[371.65,-156.43],
    [371.65,-159.46],[363.8,-159.46],[363.8,-156.82],'flame',[363.8,-156.82],
    'peak',[363.8,-152.96],[367.2,-152.96],[367.2,-144.02],[364.87,-144.02],
    [364.87,-135.02],[359.04,-135.02],[359.04,-114]
  ])
  return tours
}
