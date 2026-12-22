// Delivery equipment after Dongjing meng Hua lu I. Original textile folds,
// lacquer profiles and embroidered figure, with no surviving set implied.
const lacquer=0x903624,black=0x432620,gold=0xe5ac43
function carrier(m,x,y,z){
  m.lathe(x,y,z,[[.21,0],[.235,.026],[.327,.058],[.35,.109],[.336,.121],[.302,.068],[0,.068]],black,'wood',24)
  m.lathe(x,y+.108,z,[[.35,0],[.35,.014],[.33,.014]],gold,'gilt',24)
  m.lathe(x,y+.068,z,[[.19,0],[.263,.042],[.267,.26],[.236,.316],[0,.316]],lacquer,'wood',24)
  // Cloth falls from the circular crown. The hem gathers in short folds.
  const n=36
  function point(j,k){
    const a=j*Math.PI*2/n,f=Math.sin(a*9+.4)+.47*Math.sin(a*5)
    const radius=[.314+.012*f,.298+.01*f,.283+.007*f,.254,.232,0][k]
    const h=[.148+.022*Math.sin(a*5),.174+.019*Math.sin(a*5),.337,.384,.393,.393][k]
    return [x+Math.sin(a)*radius,y+h,z+Math.cos(a)*radius]
  }
  for(let j=0;j<n;j++)for(let k=0;k<5;k++){
    const a=point(j,k),b=point(j+1,k),c=point(j+1,k+1),d=point(j,k+1)
    if(!k)m.quad('gilt',0xb66329,a,b,c,d)
    else m.quad('wood',k===4?0xe1a439:0xe7ae46,a,b,c,d,[.01,.01,.08,.14])
  }
  // Coiled body, swept horns and a forked tail in contrasting thread.
  function stitch(points,width){
    const p=([a,b])=>[x+a,y+.398,z+b]
    for(let j=1;j<points.length;j++)m.beam(p(points[j-1]),p(points[j]),width,.007,0x934128)
  }
  stitch([[-.155,.095],[-.11,.13],[-.036,.106],[.057,.132],[.138,.092],[.166,.026],
    [.14,-.085],[.035,-.145],[-.065,-.137],[-.136,-.071],[-.098,.02],[-.034,.035],[.038,-.024],[.089,-.017]],.025)
  stitch([[-.109,.13],[-.083,.174],[-.023,.16]],.009)
  stitch([[-.022,.026],[-.045,-.049],[-.089,-.071]],.011)
  stitch([[.022,-.015],[.004,-.064],[.034,-.082]],.009)
  m.lathe(x+.06,y+.398,z-.025,[[.016,0],[.016,.006],[0,.006]],black,'wood',8)
}

export function serviceBench(m,x,y,z){
  m.box(x,y+.01,z,2.93,.02,.985,0x762619)
  carrier(m,x-.01,y+.02,z)
  // A second lidded vessel remains uncovered beside its plate.
  const u=x+.959,h=y+.02
  m.lathe(u,h,z,[[.126,0],[.146,.037],[.242,.109],[.247,.18],[.216,.198]],0xc78c39,'gilt',24)
  m.lathe(u,h+.198,z,[[.23,0],[.238,.024],[.17,.07],[.044,.084],[.029,.121],[.049,.14],[0,.154]],gold,'gilt',24)
  // Folded red kerchief on a small tray, kept clear of the vessels.
  m.box(x-.965,h+.024,z,.737,.048,.613,black)
  for(let i=0;i<4;i++){
    const a=x-.97+.012*Math.sin(i*2),b=z+.009*i
    m.box(a,h+.061+.026*i,b,.553,.026,.407,i%2?0xcb392b:0x9d241f)
    m.box(a+.218,h+.076+.026*i,b,.018,.004,.409,gold,'gilt')
  }
  for(let i=0;i<11;i++){
    const a=x-.965+.023*i
    m.beam([a,h+.142,z+.225],[a+.014*Math.sin(i),h+.076,z+.281],.01,.01,0xcd4631)
  }
}
