import {BufferAttribute,BufferGeometry,ShapeUtils,Sphere,Vector2,Vector3} from 'three'

// Cut once, pin to a rigid link, then move only the xy coordinates. From
// back to front within a single indexed draw. Holes show the original weave.
const ink=[4,2,2,238],lacquer=[32,5,2,221],amber=[115,40,5,196]
const indigo=[3,9,12,229],bamboo=[9,4,2,126]
function disc(x,y,r){
  const ring=[]
  for(let i=0;i<10;i++)ring.push(x+r*Math.cos(i*Math.PI/5),y+r*Math.sin(i*Math.PI/5))
  return ring
}
function loop(a){
  const points=[]
  for(let i=0;i<a.length;i+=2)points.push(new Vector2(a[i],a[i+1]))
  return points
}

export function shadowPlayCutouts({parts:p,rods}){
  const index=[],rgba=[],bind=[],links=[]
  function cut(link,paint,edge,...piercings){
    const outline=loop(edge),holes=piercings.map(loop)
    const first=bind.length/2
    for(const tri of ShapeUtils.triangulateShape(outline,holes))for(const i of tri)index.push(first+i)
    for(const ring of [outline,...holes])for(const v of ring){
      bind.push(v.x,v.y)
      rgba.push(...paint)
    }
    links.push({link,first,end:bind.length/2,rod:rods.includes(link)})
  }
  function pin(j){
    cut(j,ink,disc(0,0,4.1))
    cut(j,amber,disc(0,0,2))
  }
  for(const rod of rods)cut(rod,bamboo,[-.75,0,.75,0,.75,-1,-.75,-1])

  // Reeds on the right bank, a rope-bound mooring post and two ripples.
  cut(p.stage,ink,[394,8,413,10,394,29,413,15,402,47,417,18,416,62,421,24,433,47,424,19,448,32,426,11,440,9,421,6])
  cut(p.stage,lacquer,[410,58,411,52,415,48,416,61,412,73,409,70])
  cut(p.stage,ink,[344,9,348,30,343,34,344,39,380,38,380,34,375,31,378,8],
    [357,15,359,29,362,27,360,18])
  cut(p.stage,amber,[346,30,377,26,377,22,346,26])
  cut(p.stage,ink,[289,7,327,11,374,8,403,11,388,6,350,5,331,8])
  cut(p.stage,ink,[230,3,271,6,296,3,275,4,253,2])
  cut(p.stage,ink,[34,4,92,8,137,4,172,6,153,2,97,5,79,3])

  // Split bamboo awning, pierced gable and a creel at the low point of the cast.
  cut(p.boat,ink,[-94,6,-89,37,-81,48,-69,54,-50,55,-35,50,-25,40,-21,5],
    [-49,12,-48,36,-43,42,-35,37,-31,12],[-69,14,-66,39,-62,45,-60,42,-62,14],
    [-84,14,-81,35,-76,40,-78,14])
  cut(p.boat,lacquer,[-100,35,-86,50,-68,57,-49,58,-32,53,-19,37,-29,39,-39,47,-55,49,-77,46,-90,36])
  cut(p.boat,amber,[-94,37,-80,47,-62,51,-52,51,-69,48,-81,44])
  cut(p.boat,ink,[19,4,14,13,17,19,22,20,20,24,38,24,36,20,43,17,43,9,37,5])
  cut(p.boat,amber,[16,15,42,16,43,13,15,12])

  // Seated boatman in profile. The far sleeve braces against the awning.
  cut(p.coat,ink,[-8,36,-24,25,-36,1,-32,-3,-19,3,0,27])
  cut(p.coat,ink,[-21,-13,-14,11,-17,32,-5,40,9,38,16,17,10,7,31,-1,39,-15,32,-18,19,-10,15,-22,-23,-23],
    [-12,20,-9,29,-8,14],[-15,-10,-8,1,-11,-12])
  cut(p.coat,indigo,[-12,32,0,38,10,35,8,25,-1,9,-10,13,-7,20])
  cut(p.coat,lacquer,[-18,8,11,10,13,4,-11,3,-26,-6,-18,3,-30,6])
  cut(p.coat,amber,[-10,34,5,21,9,23,-5,37])
  cut(p.hat,ink,[-10,-3,-15,13,-8,23,9,23,13,16,12,11,18,6,12,5,14,2,10,1,13,-1,10,-5,13,-18,7,-13,4,-19,1,-9,-6,-6],
    [4,12,10,11,6,8,3,9],disc(-6,6,2.6))
  cut(p.hat,lacquer,[-13,7,-24,0,-36,3,-29,-2,-37,-4,-24,-6,-12,2])
  cut(p.hat,ink,[-34,11,-28,17,-11,24,-5,30,2,31,13,24,32,19,29,16,-8,12],
    [-16,20,-6,26,-10,20],[2,26,15,21,8,21])
  cut(p.hat,amber,[-31,15,-7,16,26,19,13,16,-17,13])
  cut(p.sleeve,lacquer,[-7,7,1,11,15,7,30,8,32,-6,23,-15,10,-12,-5,-6],
    [5,6,19,3,13,1,7,2],[9,-5,22,-8,17,-10])
  pin(p.sleeve)
  cut(p.cuff,ink,[-6,6,8,7,22,5,21,-5,11,-11,-4,-9],[4,2,15,3,9,0])
  cut(p.cuff,amber,[15,6,19,6,17,-7,13,-9])
  pin(p.cuff)
  cut(p.hand,ink,[-3,-4,-3,3,4,6,7,6,5,3,15,3,19,5,16,0,8,-4])
  pin(p.hand)

  // Raised stem and long gunwale. Cut the oculi through the hull.
  cut(p.boat,ink,[-114,23,-107,24,-96,15,-71,9,30,7,71,11,94,20,103,30,101,34,110,32,107,21,97,8,78,-5,62,-9,-76,-9,-92,-4,-103,7],
    disc(94,14,3),[-85,6,-35,3,-24,0,-67,1],[13,1,65,5,78,7,67,2,24,-2])
  cut(p.boat,lacquer,[-99,13,-62,9,32,8,78,14,91,20,88,15,69,10,30,5,-58,6,-93,9])
  for(let i=0;i<6;i++){
    const x=-45+i*15
    cut(p.boat,amber,[x-4,-4,x,-1,x+4,-4,x,-7])
  }

  // Egret. Two stilt legs, an S-neck, long head plumes and a jointed fan.
  cut(p.stage,ink,[342,38,350,41,351,50,346,64,351,66,355,50,353,41,361,39,357,37])
  cut(p.stage,ink,[361,38,370,42,367,52,369,66,374,65,371,52,374,41,381,38])
  cut(p.breast,ink,[-23,15,-10,18,9,14,28,6,50,-10,26,-7,33,-15,7,-10,-4,-15,-21,-10,-27,2])
  cut(p.neck,ink,[6,-3,-5,-9,-16,-6,-20,1,-19,11,-13,21,-14,27,-22,30,-23,39,-12,38,-4,31,-3,21,-10,10,-9,5,3,6])
  cut(p.neck,amber,[-15,2,-14,10,-8,20,-10,11])
  pin(p.neck)
  cut(p.head,ink,[-11,-3,-9,5,-3,9,7,8,24,3,35,6,29,1,14,0,24,-5,6,-2,1,-7,-6,-6],disc(-4,3,2.3))
  cut(p.head,ink,[-8,4,-39,1,-27,-1,-8,-2])
  cut(p.head,amber,[-11,3,-36,1,-11,1])
  cut(p.wing,indigo,[-4,9,8,18,29,20,49,17,69,23,62,12,49,8,65,9,53,2,43,1,55,-2,43,-7,26,-5,33,-10,10,-7,-6,0],
    [8,10,16,15,34,15,19,12],[14,5,36,10,41,8,22,4],[16,1,37,3,42,1,26,-2])
  pin(p.wing)

  cut(p.fish,lacquer,[-16,9,-5,4,1,8,3,6,10,6,16,2,17,-1,10,-5,3,-6,-6,-3,-16,-9,-13,0],disc(10,2,1.9))
  cut(p.fish,amber,[-5,0,2,4,6,0,2,-4])

  const geometry=new BufferGeometry()
  const position=new BufferAttribute(new Float32Array(bind.length/2*3),3)
  geometry.setAttribute('position',position)
  geometry.setAttribute('color',new BufferAttribute(new Uint8Array(rgba),4,true))
  geometry.setIndex(index)
  geometry.boundingSphere=new Sphere(new Vector3(2.25,.92,0),2.5)
  const points=new Float32Array(bind)
  function project(){
    for(const {link:j,first,end,rod} of links){
      for(let i=first;i<end;i++){
        const u=points[i*2],v=points[i*2+1]
        const x=rod?u-j.s*v:(j.c*u-j.s*v)*j.scale
        const y=rod?j.scale*v:(j.s*u+j.c*v)*j.scale
        position.setXY(i,(j.x+x)*.01,(j.y+y)*.01)
      }
    }
    position.needsUpdate=true
  }
  return {geometry,project}
}
