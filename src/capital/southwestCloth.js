import {DoubleSide,MeshStandardMaterial} from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'

const oak=0x603b29,hemp=0xb18550,flax=0xe9c999,blue=0x475e74
const {sin,cos,PI}=Math

// Share the irregular fibres of the unprinted stock. The folds below
// carry their own colour and hem, without a repeating silk medallion.
export function linenMaterial(art){
  return new MeshStandardMaterial({name:'巷院·布幅',map:art.fibrePaper.map,
    side:DoubleSide,vertexColors:true,roughness:.98})
}

export function softenCloth(model,linen){
  for(const mesh of model.children)if(mesh.material===linen){
    const old=mesh.geometry
    old.deleteAttribute('normal')
    mesh.geometry=mergeVertices(old,.00001)
    mesh.geometry.computeVertexNormals()
    const {position:p,color}=mesh.geometry.attributes
    // Light reaches the outer crests. The returning layer over the rope
    // and the small folds beneath the hanging rail are more enclosed.
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),porch=z>3.7
      const forward=porch?z-3.991:z-3.133
      const ridge=Math.min(1,Math.max(0,forward*12))
      const fading=1+.047*sin(9*x-1.7*y)+.027*sin(34*y+13*x)
      const depth=porch?1-.29*Math.max(0,1-(2.78-y)*4):1
      const light=(.48+.64*ridge)*fading*depth
      color.setXYZ(i,color.getX(i)*light,color.getY(i)*light,color.getZ(i)*light)
    }
    old.dispose()
  }
}

// Grid runs from the selvedge on the left to the right. Depth is measured
// from the hanging rail downwards. Use actual edge lengths for thin borders.
function fabric(m,n,rows,at,colour,length){
  let last
  for(let j=0;j<=n;j++){
    const u=j/n,next=rows.map(v=>at(u,v))
    if(j)for(let k=1;k<rows.length;k++){
      const col=colour(j,k)
      const first=(j-1)/n*length,end=u*length
      m.quad('linen',col,last[k],next[k],next[k-1],last[k-1],
        [first,last[k][1],end,next[k][1],end,next[k-1][1],first,last[k-1][1]])
    }
    last=next
  }
}

function turn(m,points,w,h,color){
  for(let i=1;i<points.length;i++)m.beam(points[i-1],points[i],w,h,color)
}

// A single length of indigo cotton shields the condiment counter. The
// working end is pulled up to the rail, so two transom lights stay open.
export function counterShade(m,fine){
  const left=-3.604,right=-.684,rail=2.777
  m.beam([left-.079,rail,3.993],[right+.068,rail,3.993],.056,.052,oak,'wood',true)
  for(const x of [left,right]){
    m.beam([x,rail+.132,3.887],[x,rail-.009,4.004],.058,.054,oak)
  }
  const n=fine?54:18
  const lift=u=>Math.exp(-(((u-.967)/.142)**2))
  function fall(u,v){
    const pull=lift(u),wave=sin(PI*u)
    const x=left+(right-left)*u+v*(.031*sin(8*u+v)-.296*u*u+.033)
    const t=u+.021*v*sin(u*7)-.047*v*u*u
    const flute=sin(46*t+1.23*sin(t*13))*.027+sin(84*t+2*v)*.011
    const depth=.674+.066*wave-.151*u-.358*pull-.084*sin(6.4*u+.44)
    const y=rail-.035*wave-v*depth+.024*v*sin(24*t+.8)-.018*sin(14*u)**2
    const pinch=sin(21*u+10*v*wave)*u*u
    const z=4.019+flute*(.44+.56*v)+.018*sin(PI*v)*sin(u*6)+.008*v+.016*pinch
    return [x,y,z]
  }
  const rows=fine?[0,.055,.208,.461,.688,.821,.84,.889,.918,.983,1]:[0,.46,.881,.928,1]
  fabric(m,n,rows,fall,(i,k)=>{
    if(fine&&(i===1||i===n||k===10))return 0x314754
    if(k===(fine?8:3))return 0xb4b4a1
    if(fine&&k===6)return 0x939e98
    return blue
  },2.99)
  const eye=fall(.96,.97)
  turn(m,[eye,[right+.036,rail+.024,4.033],[right+.083,rail-.196,3.962],
    [right+.047,rail-.415,3.982]],.017,.018,hemp)
  if(!fine)return
  for(const u of [0,.218,.484,.703,.941,1]){
    const [x,y,z]=fall(u,0)
    turn(m,[[x-.023,y-.091,z+.013],[x-.016,rail+.038,4.026],[x+.009,rail+.038,3.958],
      [x+.018,y-.086,3.963]],.022,.018,hemp)
  }
  // A small overlap on the stitched selvedge, below the first tie.
  const patch=(u,v)=>{
    const [x,y,z]=fall(u,v)
    return [x,y,z+.007]
  }
  for(let i=2;i<6;i++){
    const a=i/n,b=(i+1)/n
    m.quad('linen',0x59717f,patch(a,.688),patch(b,.688),patch(b,.461),patch(a,.461))
    for(const v of [.48,.663])
      m.beam(patch(a+.004,v),patch(b-.005,v),.005,.006,0xc4aa7e)
  }
}

// A line stretched between the jamb and the next timber. Each wet length
// returns over the rope. The loose back edge is shorter than the front.
export function dryingLine(m,fine){
  const cord=u=>[-1.197+1.848*u,2.417+.221*u-.175*sin(PI*u),3.157-.029*u+.017*sin(PI*u)]
  for(const u of [0,1]){
    const [x,y,z]=cord(u)
    m.beam([x,y,3.009],[x,y+.012,z+.063],.047,.052,oak,'wood',true)
    m.box(x,y+.013,z+.046,.076,.085,.025,hemp)
  }
  const knots=Array.from({length:17},(_,i)=>cord(i/16))
  turn(m,knots,.018,.017,hemp)
  function towel(a,b,drop,col,trim,phase){
    const n=fine?23:8
    const path=fine?[[.582,-.041],[.27,-.047],[.015,-.019],[-.019,-.005],
      [-.014,.019],[.084,.031],[.371,.034],[.738,.044],[.902,.043],[.928,.041],[.977,.036],[1,.032]]:
      [[.582,-.041],[-.016,-.012],[.01,.021],[.711,.04],[.93,.04],[1,.035]]
    function point(u,k){
      const [t,offset]=path[k],ratio=a+(b-a)*u
      const [x,y,z]=cord(ratio)
      const wave=sin(u*PI*4.3+phase+1.31*t)+.31*sin(31*u-.6*t)
      const edge=.035*cos(u*7+phase)+.061*(u-.4)+.011*wave
      return [x+t*(.036*sin(phase+u*5+t)-.012),y-t*(drop+edge),
        z+offset+wave*(.003+.031*Math.max(t,0))]
    }
    fabric(m,n,path.map((_,i)=>i),point,(j,k)=>{
      if(k===(fine?9:4))return trim
      if(fine&&(j===2||j===n-1))return trim
      return col
    },(b-a)*1.848)
    if(fine)for(const u of [.075,.902]){
      const [x,y,z]=point(u,3)
      m.beam([x,y+.04,z-.029],[x+.027,y-.074,z+.052],.024,.032,0x987449,'wood',true)
    }
  }
  towel(.126,.481,.823,flax,0x977c56,.33)
  towel(.634,.844,1.287,0x9c513d,0xc29668,2.47)
}
