import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {bindRoom} from './roomApertures.js'

// Planes are recessed in the actual walls, floor and ceiling. Every uncovered
// bay has a hole, including open lattice windows and the whole front of the
// saddle room. A single draw supplies both the timber and its visibility proof.
const plans=new Map([
  ['邓宅·候见房',[3.35,-1.49,1.43,.16,3.38,[
    ['z',1,-3.35,3.35],['z',-1,-1.62,1.62,1.26,2.79]]]],
  ['邓宅·听琴堂',[5.15,-3.06,2.88,.38,4.84,[
    ['z',1,-1.86,1.86],['z',-1,-5.06,-1.76,1.49,4.27],['z',-1,1.76,5.06,1.49,4.27],
    ['x',1,-1.56,1.56,1.49,4.27],['x',-1,-1.56,1.56,1.49,4.27]]]],
  ['邓宅·南卧房',[4.36,-2.05,1.97,.19,3.85,[
    ['z',1,-1.38,1.38],['z',-1,-3.73,-1.2,1.29,3.09]]]],
  ['邓宅·谱斋',[2.22,-2.9,2.9,.19,3.64,[
    ['z',1,-1.15,1.15],['x',1,-2.9,2.9,1.31,3.07]]]],
  ['邓宅·茶灶间',[1.7,-1.52,1.52,.17,3.12,[
    ['z',1,-1.7,1.7],['x',1,-1.52,1.52,1.27,2.56],['x',-1,-1.52,1.52,1.27,2.56]]]],
  ['刘宅·北厅',[5.34,-3.03,1.91,.19,3.81,[
    ['z',1,-2.57,5.34],['z',1,-5.34,-2.57,1.2,3.81]]]],
  ['刘宅·西寝',[2.321,-2.244,1.922,.2,3.22,[
    ['z',1,-1.12,1.12],['z',1,-2.321,-1.12,.85,3.22],['z',1,1.12,2.321,.85,3.22],
    ['z',-1,-2.321,2.321,.2,2.43]]]],
  ['刘宅·灶房',[1.611,-1.556,1.489,.14,2.96,[
    ['z',1,-1.611,1.611],['x',1,.62,1.489]]]],
  ['刘宅·鞍房',[3.46,-1.57,1.46,.15,3.085,[['z',1,-3.46,3.46]]]],
  ['潘府·门房',[1.992,-1.229,1.163,.15,2.96,[['z',1,-1.09,1.09]]]],
  ['潘府·小宴厅',[1.992,-1.229,1.163,.18,3.11,[['z',1,-1.09,1.09]]]]
])

// Work in world axes relative to the room centre, independent of quaternion
// rounding at 90 and 270 degrees. Use the same rectangles to cut and cull.
export function lineResidence(parent,materials,name,x,z,side){
  const spec=plans.get(name)
  if(!spec)return
  const [w,n,s,b,t,holes]=spec
  const bounds=[[-w,w,b,t,n,s],[n,s,b,t,-w,w],[-w,w,b,t,-s,-n],[-s,-n,b,t,-w,w]][side]
  const windows=holes.map(([axis,sign,l,r,y=b,h=t])=>{
    const along=axis==='x',flip=side===2||side===(along?3:1)
    return [side%2?(along?'z':'x'):axis,side===2||side===(along?1:3)?-sign:sign,
      flip?-r:l,flip?-l:r,y,h]
  })
  const m=meshWriter(materials),tone=0x593727
  const [left,right,,,back,front]=bounds
  for(const sign of [-1,1]){
    const y=sign<0?b:t,a=sign<0?front:back,d=sign<0?back:front
    m.quad('wood',tone,[left,y,a],[right,y,a],[right,y,d],[left,y,d],[0,0,right-left,front-back])
    for(const axis of ['x','z']){
      const along=axis==='x',plane=along?sign<0?left:right:sign<0?back:front
      const holes=windows.filter(([q,k])=>q===axis&&k===sign).sort((a,b)=>a[2]-b[2])
      function plank(l,r,y,h){
        if(r<=l||h<=y)return
        const point=(u,v)=>along?[plane,v,u]:[u,v,plane]
        const [a,d]=(sign>0)===along?[l,r]:[r,l]
        m.quad('wood',tone,point(a,y),point(d,y),point(d,h),point(a,h),[0,0,r-l,h-y])
      }
      let edge=along?back:left
      for(const [,,lo,hi,y,h] of holes){
        plank(edge,lo,b,t)
        plank(lo,hi,b,y)
        plank(lo,hi,h,t)
        edge=hi
      }
      plank(edge,along?front:right,b,t)
    }
  }
  const lining=m.finish(name+'·内衬')
  bindRoom(lining,[materials.wood],bounds,windows)
  lining.children[0].castShadow=false
  place(parent,lining,x,0,z)
}
