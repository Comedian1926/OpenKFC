import {facing} from '../capital/bearing.js'
import {streetBody} from '../capital/rowVolumes.js'
import {streetHome} from '../capital/rowHouses.js'
import {forms} from '../capital/compounds.js'
import {addressKey} from '../capital/trades.js'

// Mark the actual tread from door to street and across to the working
// side of the stall. A sheltered corner can be damp without turning
// the whole frontage green. The same paths feed the near gravel atlas.
export function rowSoil(lot,mark,workshop){
  const body=streetBody(lot),p=streetHome(lot,forms[lot.type])
  if(!p)return
  const [c,s]=facing(lot),axis=[c,-s],b=p.depth/2,a=p.width/2
  const key=addressKey(lot.x,lot.z),right=p.door<0?1:-1
  function patch(u,v,w,d,ch,spread,weight,direction=axis){
    mark(body.x+c*u+s*v,body.z-s*u+c*v,w,d,ch,spread,weight,direction)
  }
  // A soft-ended line in world axes. Spread is a distance in metres.
  function trail(x,z,u,v,r,strength){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
    const turn=[(dz*c-dx*s)/len,(-dz*s-dx*c)/len]
    patch((x+u)/2,(z+v)/2,r,len*.47,2,.83,strength,turn)
  }
  const drift=right*((key%9)*.142-.41),toe=b+.73
  const end=b+lot.roof.setback+3.93
  const middle=p.door+.37*drift
  trail(p.door,b-p.inset,middle,toe+.92,.389,.976)
  trail(middle,toe+.81,p.door+drift,end,.49,.86)
  patch(p.door,toe,.98,.354,0,.91,.69)
  patch(p.door,toe,.67,.097,3,.641,.553)
  // Ground the new benches and post shoes at their own feet. The old
  // stalls may have stood several metres away on the same frontage.
  if(workshop)for(const [l,r,back,front,lo] of workshop.boxes){
    if(lo>.12)continue
    patch((l+r)/2,(back+front)/2,(r-l)*.42,(front-back)*.45,3,.42,.77)
  }
  const item=!workshop&&lot.stoops?.[0]
  if(item&&item.id<4){
    const x=item.x-body.x,z=item.z-body.z
    const u=c*x-s*z,v=s*x+c*z+(item.id===0?.94:-.94)
    trail(middle,toe+(item.id===0?1.91:.426),u,v,.19,.685)
    patch(u,v,.455,.216,2,.71,.804)
  }
  if(!workshop&&lot.curb?.kind==='cart'){
    const q=lot.curb,dx=q.x-body.x,dz=q.z-body.z
    const u=c*dx-s*dz,v=s*dx+c*dz
    // The last turn of both wheels, fading out into ordinary foot traffic.
    for(const rim of [-.347,.347]){
      trail(u+.47,v+rim,u-1.68,v+rim+.123,.037,.933)
      trail(u-1.68,v+rim+.123,u-3.066,v+rim+.493,.061,.543)
      patch(u+.47,v+rim,.257,.092,0,.38,.955)
    }
  }
  const edge=right*(a-.281)
  patch(edge,b-.253,.369,.443,1,1.126,.913)
  patch(edge-right*.792,b+.213,.525,.146,3,.634,.677)
  patch(-edge,b-p.inset-.549,.37,.94,1,1.287,.841)
  patch(-edge,b-p.inset,.19,.221,3,.738,.72)
  if(p.inset){
    patch(p.cut+.093,b-.22,.154,.241,3,.78,.656)
    patch(p.cut-.123,b-p.inset*.531,.213,p.inset*.39,1,.56,.81)
  }
  const g=lot.roof.passage
  if(g){
    trail(g.x-.18,-b-.25,g.x+.113,g.z,.39,.903)
    trail(g.x+.113,g.z,g.x-.27,b+2.112,.356,.921)
    patch(g.x,g.z,g.w*.471,g.d*.362,3,.94,.473)
    patch(g.x-.068,g.z+g.d/2,g.w*.446,.058,1,.634,.54)
    if(g.tree){
      const {x,z}=g.tree
      patch(x+.109,z-.264,.423,.688,1,1.181,.928)
      patch(x,z,.113,.147,3,.753,.842)
    }
  }
}
