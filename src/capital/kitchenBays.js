// The work bays belong to the narrow 6.2 m houses. All sockets are in
// the existing street frame, including the setback of a recessed doorway.
import {mountTimber} from './mountTimber.js'
import {cupboard,settle,smokeJack,windShield} from './kitchenBayData.js'

const char=0x39271e,oak=0x70442b,heart=0x513324,worn=0x905e39

function rail(m,x,y,z,w,h,d,tint){
  m.beam([x-w/2,y,z],[x+w/2,y,z],d,h,tint,'wood',true)
}

// Keep the tapered shoulders and the deep, dark mouth at street distance.
function hood(m,x,y,z,w,h,d){
  const at=(u,v,q)=>[x+w*u,y+h*v,z+d*q]
  m.box(x,y+.226*h,z+.039*d,1.73*w,.367*h,.084*d,char)
  for(const s of [-1,1]){
    m.box(x+s*.87*w,y+.232*h,z+.112*d,.159*w,.337*h,.246*d,oak)
    const a=at(.98*s,.388,.291),b=at(.48*s,.682,.113)
    const c=at(.48*s,.682,0),e=at(.98*s,.388,0)
    if(s>0)m.quad('wood',heart,a,e,c,b)
    else m.quad('wood',heart,b,c,e,a)
  }
  m.quad('wood',0x4d3529,at(-.98,.388,.291),at(.98,.388,.291),at(.48,.682,.113),at(-.48,.682,.113))
  rail(m,x,y+.394*h,z+.143*d,2*w,.074*h,.318*d,oak)
  rail(m,x,y+.05*h,z+.133*d,2.048*w,.10*h,.294*d,heart)
  rail(m,x,y+.739*h,z+.056*d,1.1*w,.141*h,.154*d,heart)
}

// Full-height kitchens have a high smoke hood. A dropped front ceiling
// moves the same fitting below the barred window, over the stone hearth.
function smoke(m,p,fine,b){
  const [l,r,lo,hi]=p.windows[0],x=(l+r)/2
  const low=p.mass===1||p.mass===2,y=low?.786:hi+.102
  const h=((low?lo-.109:(p.volume?.ceiling??p.eave)-.29)-y)/.806
  const w=low?.869:1,d=low?.418:p.mass?.645:.917
  if(fine)mountTimber(m,smokeJack,x,y,b,w,h,d)
  else hood(m,x,y,b,w,h,d)
  if(!low){
    for(const s of [-1,1]){
      const u=x+s*.908
      m.beam([u,y-.251,b+.019],[u,y+.023,b+.226*d],.112,.113,heart,'wood',true)
      if(fine)m.box(u,y-.234,b+.023,.148,.15,.092,worn)
    }
  }
  // A low ash door under the worktop, held inside the stone nose.
  m.box(x,.425,b+.282,1.078,.277,.024,char)
  if(fine)rail(m,x,.569,b+.289,1.153,.057,.051,oak)
}

// The curve dies into the heads of the existing posts, above the tall
// window leaves. Give the wider seating bay a shallower spring.
function arcade(m,fine,b){
  const x=1.262
  if(fine)mountTimber(m,settle,x,.077,b+.648,1,1.08,1)
  else{
    rail(m,x,.115,b+.69,2.393,.077,.074,heart)
    for(const s of [-1,1])
      m.beam([x+.84*s,.107,b+.646],[x+.60*s,.459,b+.646],.214,.151,oak,'wood',true)
  }
  for(const [left,right,drop] of [[-2.766,-.353,.137],[-.353,2.89,.069]]){
    const y=2.779,z=b+.774
    const path=[[left,y-drop],[left+.155,y-.023],[left+.44,y+.022],
      [right-.44,y+.022],[right-.15,y-.023],[right,y-drop]]
    for(let j=1;j<path.length;j++){
      const [a,u]=path[j-1],[c,v]=path[j]
      const start=(a-left)/2,end=(c-left)/2
      m.quad('wood',oak,[a,u,z],[c,v,z],[c,2.821,z],[a,2.821,z],
        [start,u,end,v,end,2.821,start,2.821])
      m.quad('wood',heart,[a,u,z-.114],[c,v,z-.114],[c,v,z],[a,u,z],[start,0,end,.114])
      if(u<2.794||v<2.794)m.quad('wood',heart,[c,v,z-.114],[a,u,z-.114],
        [a,2.809,z-.114],[c,2.809,z-.114])
    }
  }
  if(fine)for(const u of [-2.766,-.353,2.89]){
    rail(m,u,2.817,b+.763,.236,.134,.081,heart)
    rail(m,u,2.821,b+.803,.067,.059,.054,worn)
  }
}

function hearth(m,p,fine,b){
  // The boarded light sits over a dry cupboard on the tall existing
  // stone bench. At the door carry the stone eyebrow back to its jambs.
  const x=1.847,y=.956
  if(fine)mountTimber(m,cupboard,x,y,b)
  else{
    m.box(x,y+.247,b+.045,1.311,.443,.108,char)
    m.box(x+.421,y+.25,b+.106,.455,.432,.091,worn)
    rail(m,x,y+.493,b+.102,1.449,.092,.237,heart)
    rail(m,x,y+.031,b+.085,1.378,.072,.205,oak)
  }
  const z=b-p.inset
  for(const s of [-1,1]){
    const u=p.door+s*1.082
    m.beam([u,2.607,z+.032],[u,2.943,z+.342],.113,.123,heart,'wood',true)
    if(fine){
      m.box(u,2.662,z+.069,.145,.242,.153,oak)
      rail(m,u,2.899,z+.312,.212,.072,.159,worn)
    }
  }
}

function endWall(m,fine,b){
  // The taller edge stands against the wall. Both ends are caught in
  // existing joinery. There is no paper or light source in this screen.
  const x=.175,y=1.16,z=b+.0265
  if(fine)mountTimber(m,windShield,x,y,z)
  else{
    const edge=u=>[[u,1.19,z],[u,1.313,z+.685],[u,2.562,z+.685],[u,2.958,z]]
    const a=edge(x+.039),c=edge(x-.039)
    m.quad('wood',heart,...c)
    m.quad('wood',oak,...a.reverse())
    m.box(x,2.01,z+.047,.089,1.7,.094,heart)
    m.box(x,1.935,z+.637,.086,1.248,.096,oak)
    m.beam([x,2.918,z+.028],[x,2.508,z+.673],.086,.094,worn,'wood',true)
  }
  // The other end is deliberately open. A sloping brace frames the
  // cooking ledge from the side without covering the paper behind it.
  m.beam([2.889,2.426,b+.738],[2.889,2.932,b+.082],.122,.139,oak,'wood',true)
  if(fine){
    m.box(2.89,2.352,b+.755,.197,.113,.208,heart)
    rail(m,2.89,2.863,b+.125,.216,.098,.206,worn)
  }
}

export function kitchenBays(m,p,fine){
  if(p.type!==18)return
  m.face(0)
  const b=p.depth/2
  switch(p.style){
    case 0:return smoke(m,p,fine,b)
    case 1:return arcade(m,fine,b)
    case 2:return hearth(m,p,fine,b)
    case 3:return endWall(m,fine,b)
  }
}
