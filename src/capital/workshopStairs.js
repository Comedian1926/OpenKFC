import {facing} from './bearing.js'

// Surveyed cross-aisles in the delivered ground floors. The two stores with
// stacked goods need the rear aisle, then the gap beside the stair stringer.
const aisles={
  B09:-1.34,B15:-1.36,B21:-1.48,B22:-1.34,B26:-1.35,
  B31:[[0,-1.44],[2.12,-1.44],[2.12,-.78]],
  B38:-3.52,B45:-1.4,B50:-1.57,
  B51:[[-1.5,-8.25],[4.03,-8.25],[4.03,-2.55]],
  B58:-1.25,B61:-1.42,B64:[[0,-4.8],[2.6,-4.8],[2.6,-1.04]]
}

export function workshopStairs(id,collision){
  if(!Object.hasOwn(aisles,id))return collision
  const [[x,y,z],[endX,top,endZ],width]=collision.stairRamp
  const count=18,run=(z-endZ)/count,rise=(top-y)/count
  if(x!==endX||width!==1.1||Math.abs(run-.255)>.001||Math.abs(top-3.27)>.001||y!==0)
    throw Error(id+' changed staircase')
  const boxes=collision.boxes.slice()
  // LOD0 door head spans both jambs. Keep the original leaves, upper floor
  // and landing guard. The stairRamp width is between handrails, not boards.
  boxes.push({center:[collision.entry[0],2.566,-.085],size:[2.66,.093,.254]})
  // Work surfaces omitted from the merged boxes along the front cross-aisle.
  if(id==='B26'){
    boxes.push({center:[1.69,.208,-5.98],size:[4.61,.064,9.706]},
      {center:[1.71,.26,-5.945],size:[4.33,.04,9.06]})
    for(let i=0;i<6;i++)boxes.push({center:[1.71,.288,-1.46-i*1.51],size:[4.36,.018,.03]})
  }
  if(id==='B58')boxes.push({center:[1.472,.78,-2.133],size:[3.087,.08,1.01]})
  for(let i=0;i<count;i++){
    const v=z-(i+.5)*run,h=y+(i+1)*rise
    // Each tread has an underside. Keep the space under the high end open.
    boxes.push({center:[x,h-.093,v],size:[1.23,.186,run]})
    boxes.push({center:[x,h-.029,v+run/2-.0085],size:[1.26,.058,.062]})
    for(const side of [-1,1]){
      boxes.push({center:[x+side*width/2,h+.35,v],size:[.1,1.12,run]})
    }
  }
  return {...collision,boxes}
}

export function workshopStairWalk(lot){
  const {id,name,x,z,w,d,entry,roadX,roadZ}=lot
  if(!Object.hasOwn(aisles,id))return
  const [c,s]=facing(lot),door=entry[0],stair=w/2-.86,foot=5.71-d
  const point=([u,v])=>[x+c*u+s*v,z-s*u+c*v]
  const road=Number.isFinite(roadX)&&Number.isFinite(roadZ)?[roadX,roadZ]:point([door,4])
  const cross=aisles[id]
  const approach=Array.isArray(cross)?cross:[[door,cross]]
  const turn=[stair,approach.at(-1)[1]]
  // The side post at B31 projects farther into the landing. At B58 the
  // puppet racks leave a viewing aisle along the right side upstairs.
  const landing=(id==='B31' ? .72 : .62)-d
  const upper=id==='B58'?3.55:door
  const hall=[upper,landing],view=[upper,id==='B58'?-4.25:-d*.46]
  const path=[[...road,...point([door,0]),.14]]
  function advance([u,v],pitch){
    const [a,b]=path.at(-1)
    const ahead=1.5/Math.hypot(u-a,v-b)
    path.push([u,v,u+(u-a)*ahead,v+(v-b)*ahead,pitch])
  }
  const walk=(at,pitch)=>advance(point(at),pitch)
  function look(target,pitch,wait){
    const [a,b]=path.at(-1)
    path.push([a,b,...point(target),pitch,0,wait])
  }
  const middle=[stair,foot-2.3]
  walk([door,.92],-.06)
  for(const p of approach)walk(p,-.15)
  walk(turn,-.12)
  look(middle,.15,.6)
  walk(middle,.21)
  walk([stair,landing],.04)
  walk(hall,-.16)
  walk(view,-.16)
  look([upper-2,-d*.34],-.24,1.45)
  walk(hall,-.14)
  walk([stair,landing],-.16)
  look(turn,-.72,.82)
  walk(middle,-.82)
  walk(turn,-.56)
  for(const p of approach.toReversed())walk(p,-.14)
  walk([door,.92],-.06)
  advance(road,-.04)
  look([door,0],.18,1.22)
  return {id:'workshop/'+id,name,path}
}
