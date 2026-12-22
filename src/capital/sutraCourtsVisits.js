// Only authored approach points depend on the neighbouring streets. The
// interiors use the same handed stair and cabinet coordinates as the kits.
export function courtVisits(lots,point,flight,display){
  const tours=[]
  function tour(id,name,steps){
    const path=[]
    for(const ref of steps){
      if(typeof ref!=='string'){path.push(ref);continue}
      const l=lots.find(o=>o.key===ref)
      const route=flight(l).route.map(p=>point(l,...p))
      for(let i=0;i<l.levels;i++){
        if(i)path.push(...route)
        const {x,z,height}=display(l,i)
        path.push([l.x,l.z,...point(l,x,z),Math.atan2(height-1.67,Math.hypot(x,z)),0,1.65])
      }
      if(l.levels===3)path.push([l.x,l.z,...point(l,0,25),-.07,0,1.3])
      for(let i=1;i<l.levels;i++)path.push(...route.slice().reverse(),[l.x,l.z])
    }
    for(let i=0;i<path.length;i++){
      const p=path[i]
      if(p.length!==2)continue
      const [x,z]=path[i+1]??path[i-1]
      path[i]=[...p,x,z,.035]
    }
    tours.push({id:'sutra-courts/walk/'+id,name,district:'相国寺市',path,budget:240})
  }

  // The original through shops link the inside and outside of the
  // pagoda court. Keep both turns clear of their stair and counter ends.
  tour('tower','山门入塔院，经素茶铺看殿前绷绣',[
    [47,-21.3,47,-56,.32],[47,-46.7,47,-56,.57,0,1.1],[38,-47],[30,-46.48],
    'west',[29.43,-46.48],[29.43,-49.3],[29.43,-57.85],[31.53,-57.85],
    [31.53,-64.37],'wash',[31.53,-64.37],[37.5,-65.9],'silk',
    [37.5,-65.9],[47,-65.5,47,-83,.29,0,1.1],[63.67,-65.5],[63.67,-54.96],
    [66.12,-54.96],[66.12,-46.44],[66.12,-41.2],[70.05,-41.2],[70.05,-36.8],
    'east',[70.05,-36.8],[70.05,-41.2],[64,-41.2],[64,-23.4,47,-38,.16]
  ])
  tour('trade','过传帖廊，沿旧经市入拓碑作',[
    [82,-67.8,90,-82.8,.09],[82,-82.8],'shade',[97.3,-82.8],[91.45,-82.8],[82,-82.8],
    [82,-67.8,94,-70,.02],[82,-53.55],[98,-53.55],[110.98,-53.55],[110.98,-42.36],
    [107,-42.36],'rubbing',[107,-42.36],[110.98,-42.36],[110.98,-53.55],[129.55,-53.55],
    [129.55,-45.3,127,-45,-.1],[129.55,-39.4],[129.55,-19,147,-28,.11]
  ])
  tour('bank','北岸裁幡廊登鼓楼，转东夹巷听钟',[
    [129.55,-19,147,-28,.1],[147,-19],'veil',[147,-24.1],[154,-21.3],[164.45,-21.3],
    'drum',[164.45,-27.06],[177,-27.06],[188.34,-27.06],[188.34,-32],'water',
    [188.34,-32],[194,-32],[194,-45,206,-51,.54,0,1],[194,-54.1],'incense',
    [183.93,-54.1],[187.5,-54.1],[195,-54.1],[195,-51],'bell',[195,-51],[195,-67,187,-54,.09]
  ])
  tour('north','从旧配帖穿堂登刊版楼，访七间曝经长屋',[
    [139.15,-96.35,139,-104,.13],[139.15,-103.75],[139.15,-114],[153.5,-114],
    'print',[153.5,-109.2],[171.85,-109.2],'thread',[171.85,-114],
    [158,-114,158,-124,.21],'air',[158,-127.9],[158,-124],[158,-119.6],
    [171.7,-119.6],[183,-117],[195,-114,187,-131,.17]
  ])
  tour('library','讲经楼访纸作，穿收经仪门登三层轮藏阁',[
    [195,-114,187,-131,.21],[195,-131],'lecture',[195,-131],[195,-151],'paper',
    [195,-151],[195,-132,210,-133,.38],[195,-120],[200.65,-120],[200.65,-117.6],
    [210,-117.6,210,-133,.34,0,.95],'receipt',[210,-127.35,210,-134,.48,0,1.12],
    'treasury',[210,-127.35],[200.65,-127.35],[200.65,-117.6],[195,-114,210,-134,.21]
  ])
  return tours
}
