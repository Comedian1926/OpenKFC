// The north berth is centred at (30,-8.1). The cut between cabin and
// mast is narrower than the space between the two shore piles.
// See docs/rebuild/river-sources.md for the limits of the historical claim.
import {BoxGeometry,Mesh} from 'three'

const start=-11.72,end=-8.57,stop=-7.19
const x=31,dx=-.91,top=-.038,bottom=-.73
const width=1.02
const along=z=>(z-start)/(end-start)

export function freightLevel(u,z){
  if(z<start||z>stop)return
  const t=Math.min(1,along(z))
  if(Math.abs(u-x-dx*t)>width/2)return
  return top+(bottom-top)*t
}

export function freightLanding(root,elm,pile,iron){
  // Skew each board so the ends sit square on the wharf and the deck
  // bearer. Both the collider and the upper face use the same plane.
  function board(material,u,a,b,w,depth,lift=0){
    const g=new BoxGeometry(w,depth,b-a)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const z=(a+b)/2+p.getZ(i),t=Math.min(1,Math.max(0,along(z)))
      p.setXYZ(i,x+dx*t+u+p.getX(i),top+(bottom-top)*t+lift+p.getY(i)-depth/2,z)
    }
    g.computeVertexNormals()
    root.add(new Mesh(g,material))
  }
  for(const i of [-1,0,1]){
    board(elm,i*.34,start,end,.334,.085)
    board(elm,i*.34,end,stop,.334,.078)
  }
  for(const z of [end+.09,stop-.11])board(pile,0,z-.06,z+.06,width,.096,-.078)
  for(const s of [-1,1])board(pile,s*.37,start+.93,end-.11,.081,.075,-.085)
  for(let j=0;j<8;j++){
    const z=start+.18+j*.396
    board(pile,0,z-.032,z+.032,width-.028,.022,.021)
    for(const s of [-1,1])board(iron,s*.374,z-.012,z+.012,.022,.008,.028)
  }
}
