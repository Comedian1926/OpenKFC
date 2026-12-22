import {quarterFlight,station} from './pagodaQuarterVisits.js'

// The same bench coordinates drive the printed sheets and the camera.
export function workPlace(l,i,j=0){
  const p=station(l,i,j)
  const aim={rubbing:1.42,dry:1.57,planks:1.04,inkstone:.89,bind:.95,cut:.88,
    mount:.9,brush:.92,proof:.88,fold:.93}
  return {...p,work:aim[p.kind]!==undefined,h:aim[p.kind]??p.h}
}

export function printVisits(lots,point){
  const walks=[]
  function route(key,name,steps){
    const points=[]
    for(const step of steps){
      if(typeof step!=='string'){points.push(step);continue}
      const l=lots.find(o=>o.key===step),centre=[l.x,l.z]
      const flight=quarterFlight(l).route.map(p=>point(l,...p))
      for(let i=0;i<l.levels;i++){
        if(i)points.push(...flight)
        const {x,z,h}=workPlace(l,i)
        points.push([...centre,...point(l,x,z),Math.atan2(h-1.67,Math.hypot(x,z)),0,1.65])
      }
      if(l.balcony)points.push([...point(l,0,l.d/2+.87),333,149,-.31,0,2.2],centre)
      for(let i=1;i<l.levels;i++)points.push(...flight.slice().reverse(),centre)
    }
    const path=points.map((p,i)=>{
      if(p.length>2)return p
      const [a,b]=points[i+1]??points[i-1]
      return [...p,a,b,.04]
    })
    walks.push({id:'print-ward/walk/'+key,name,district:'繁塔书坊',path,budget:180})
  }
  route('carve','施水廊南选梨板，入刻坊登楼取样',[
    [113,162.2,120.85,162.2,.1],[114.4,187.8],'grain',[114.4,187.8],[114.4,207.64],
    'cut',[130.11,207.64],[114.4,207.64],[113,230.12],'ink',[113,230.12],[113,235.5]
  ])
  route('proof','由西街校样，入南巷刷印折页',[
    [113,260],[113,247.6],'proof',[113,247.6],[113,235.5],[137.1,235.5],'fold',
    [137.1,235.5],[145,235.5],[148.18,234.17],[150.91,234.17],'press',[150.91,234.17],
    [148.18,234.17],[145,235.5],[130,235.5]
  ])
  route('bind','树下熬糊裁纸，转绢廊入蝴蝶装院',[
    [113,290],[113,279.49],'glue',[113,279.49],[113,261],[130.3,261],'trim',
    [130.3,261],[144.15,261],'cloth',[144.15,261],[164,261],[184.12,261],
    'bind',[184.12,279.02],[184.12,261],[197,261]
  ])
  route('case','择帙带穿版库入后院收匣',[
    [197,261],[207.38,261],'ties',[207.38,261],[220.23,261.38],'store',[220.23,278.1],
    'case',[220.23,278.1],[220.23,261.38],[228,261.5]
  ])
  route('rubbing','五观堂前访拓碑，过裱楼看悬拓',[
    [195,195,161,155,.4],[195,209.47],'stone',[195,209.47],[195,231],[195,237.05],
    [193.34,237.05],'mount',[193.34,237.05],[198.92,237.05],[198.92,243.34],
    [212.81,243.34],'hang',[212.81,243.34],[198.92,243.34],[198.92,237.05],[195,231]
  ])
  route('river','循繁塔东巷洗刷，出收帖楼至桥边',[
    [195,197,161,155,.32],[213,197],[228.54,197],'wash',[228.54,197],[243,197],[262.11,191],
    'folio',[262.11,221],[277,221],[288,221]
  ])
  route('inn','东桥歇茶，登客楼出挑廊，穿后门交牌',[
    [316,177,304,152,.21],[316,157.1],'tea',[316,157.1],[316,152.31],'inn',
    [297.72,152.31],'key',[288.8,152.31],[288.8,145.12],[280,145.12],[280,135]
  ])
  route('paper','沿河背小街寄囊、凉纸、裹书',[
    [280,145.12],[280,137.16],'bag',[280,137.16],[280,123.61],'dry',[280,123.61],
    [280,98.14],'packs',[280,98.14],[280,86.26],'rest',[280,86.26],[280,96]
  ])
  route('lodge','由录名房穿两重客舍，浴后赁席',[
    [280,115.5],[280,110.06],'register',[303.2,110.06],'lodge',[322.5,110.06],
    [322.5,113.76],'bath',[341.34,113.76],'bed',[341.34,113.76],[322.5,113.76],[322.5,128.5]
  ])
  route('quiet','桥街北拐穿门楼，过晒被堂登静阁',[
    [322.5,149],[343,148],[361.15,147.1],'gate',[361.15,129.86],'quilt',
    [361.15,115.5],'quiet',[361.15,115.5],[361.15,129.86],[361.15,147.1],[343,148]
  ])
  return walks
}
