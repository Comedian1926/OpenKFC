import {Path,ShapeUtils,Vector2} from 'three'
import {BANK,bridges} from '../layout.js'

// 马形、卷云与分石比例为场景推演。每块使用同一石材的迎水面坐标。
function carvedBlock(vertices,indices,x,y,w,h,leap){
  function contour([start,...segments]){
    const path=new Path()
    path.moveTo(...start)
    for(const p of segments){
      if(p.length===2)path.lineTo(...p)
      else path.bezierCurveTo(...p)
    }
    const points=path.getPoints(5)
    if(points.at(-1).equals(points[0]))points.pop()
    if(ShapeUtils.isClockWise(points))points.reverse()
    for(const p of points)p.set(x+w*p.x/360,y+h*p.y/100)
    return points
  }

  // 共用正面顶点，斜肩另留硬法线。内孔反绕，收住凹角的斜接长度。
  function cut(outline,foot,crest,rim,light,openings=[]){
    const outer=contour(outline),holes=openings.map(p=>contour(p).reverse())
    const faces=ShapeUtils.triangulateShape(outer,holes)
    const loops=[outer,...holes],first=vertices.length
    for(const loop of loops)for(const p of loop){
      vertices.push([p.x,p.y,crest,0,0,1,light*(.89+.21*(p.y-y)/h)])
    }
    for(const [a,b,c] of faces)indices.push(first+a,first+b,first+c)
    for(const loop of loops){
      const n=loop.length,lip=loop===outer?rim:Math.min(.012,rim)
      const dz=crest-foot,length=Math.hypot(dz,lip)
      const sides=loop.map((p,i)=>{
        const q=loop[(i+1)%n]
        return new Vector2(q.y-p.y,p.x-q.x).normalize()
      })
      const skirt=loop.map((p,i)=>{
        const bisector=sides[(i+n-1)%n].clone().add(sides[i]).normalize()
        return p.clone().addScaledVector(bisector,lip/Math.max(.75,bisector.dot(sides[i])))
      })
      for(let i=0;i<n;i++){
        const j=(i+1)%n,e=sides[i],k=vertices.length
        const nx=e.x*dz/length,ny=e.y*dz/length,nz=lip/length
        const shade=Math.max(.19,light*(.56+.68*ny-.12*nx))
        for(const [p,d] of [[skirt[i],foot],[skirt[j],foot],[loop[j],crest],[loop[i],crest]]){
          vertices.push([p.x,p.y,d,nx,ny,nz,shade])
        }
        indices.push(k,k+1,k+2,k,k+2,k+3)
      }
    }
  }

  // 石面只抬起一小层，块间露出原砌石，保留上下水渍带。
  cut([[5,3],[355,3],[355,97],[5,97]],-.003,.012,.021,.68)

  // 奔马的鬃、尾、前后肢连成一块完整轮廓。相邻石块略换步态。
  cut([
    [57,61],[74,76,95,56,118,63],[127,66,130,72,139,76],
    [125,75,117,78,109,85],[124,80,143,94,157,86],
    [154,93],[166,87],[173,92],[173,84],
    [183,80,182,75,194,70],[197,66],[192,59],[185,59],[171,67],
    [164,64],[159,65],[156,57,156,52,150,46],
    [177,54+leap],[186,54+leap],[206,43+leap],[217,44+leap],
    [214,34+leap],[204,33+leap],[181,43+leap],[151,35],
    [172,18],[187,16],[192,7],[171,7],[136,28],
    [122,27,112,32,106,33],[97,30,88,33,82,36],
    [76,21],[48,15],[39,7],[25,7],[39,23],[65,29],[64,39],
    [41,32+leap*.45],[16,42+leap*.45],[10,41+leap*.45],
    [12,51+leap*.45],[39,44+leap*.45],[51,54],
    [35,61,28,47,10,63],[24,59,33,72,44,66],
    [37,76,21,68,13,77],[30,85,46,74,57,61]
  ],.012,.048,.025,1.83,[[[167,76],[171,80],[177,78],[176,74],[171,73]]])
  cut([[60,50],[66,65,78,68,92,54],[78,60,78,42,65,42]],.048,.059,.011,1.98)
  cut([[124,39],[128,55,137,75,153,77],[142,67,148,49,132,40]],.048,.059,.011,1.98)

  // 云头折回，留出可见的负形和下方独立的云尾。
  cut([
    [226,14],[242,16,253,29,266,33],[259,36],
    [232,45,239,73,262,72],[269,96,304,98,318,74],
    [352,82,362,41,334,34],[309,28,302,51,321,54],[327,51],
    [318,41,342,44,338,58],[334,69,320,66,309,63],
    [302,84,274,82,273,57],[252,67,244,43,268,47],
    [303,55,309,28,283,24],[264,22,246,2,226,14]
  ],.012,.044,.022,1.66)
  cut([[289,9],[304,14,308,27,340,22],[322,20,316,5,289,9]],.012,.035,.014,1.49)
}

export function zhouBankRelief(cx,z,half,bottom,cap,level){
  // layout.js 将东埠中心两侧各八米留给码头和进出，桥口另留一米。
  // 同时容纳测绘砌面与州桥背墙的厚度差，始终以实际迎水面为基准。
  const east=30-8
  if(Math.abs(z+BANK)>.16||cx-half>=east||cx+half<=8)return
  const bridge=bridges.find(b=>b.x===0&&b.z===0)
  if(!bridge)return
  const west=Math.max(8,bridge.x+bridge.width/2+1)
  const low=Math.max(bottom,level)+.08,high=Math.min(cap,-.05)-.025
  const h=high-low,count=Math.round((east-west)/3.5)
  if(count<1||h<.8)return
  const width=(east-west)/count,vertices=[],indices=[]
  for(let i=0;i<count;i++){
    const left=west+i*width
    // 不让一块雕石跨出当前砌面的端头。
    if(left<cx-half-1e-5||left+width>cx+half+1e-5)continue
    carvedBlock(vertices,indices,left,low,width,h,i%2?7:0)
  }
  if(vertices.length)return {vertices,indices}
}
