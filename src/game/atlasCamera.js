// One transform for the survey, the player's bearing and every destination.
// The anchor may move as the midpoint of a two-finger gesture moves.
export function atlasCamera(world){
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  let w,h,x,z,scale,min
  function move(factor,fromX=w/2,fromY=h/2,toX=fromX,toY=fromY){
    const next=clamp(scale*factor,min,8)
    x=clamp(x+(fromX-w/2)/scale-(toX-w/2)/next,world.left,world.right)
    z=clamp(z+(fromY-h/2)/scale-(toY-h/2)/next,world.top,world.bottom)
    scale=next
  }
  function locate(p){
    x=p.x;z=p.z
    scale=clamp(Math.min(w/600,h/356),1.15,3)
  }
  function overview(){
    x=(world.left+world.right)/2
    z=(world.top+world.bottom)/2
    scale=min
  }
  function resize(width,height){
    w=width;h=height
    min=Math.min(w/(world.right-world.left),h/(world.bottom-world.top))*.85
    if(scale)move(1)
  }
  function project(a,b){return [(a-x)*scale+w/2,(b-z)*scale+h/2]}
  return {move,locate,overview,resize,project,get scale(){return scale},get min(){return min},
    get center(){return {x,z}}}
}

export function mapGestures(map,camera,paint){
  const pointers=new Map()
  let dragged=false
  function gesture(){
    const [a,b]=pointers.values()
    if(!b)return {x:a.x,y:a.y,span:1}
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,span:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  map.addEventListener('wheel',e=>{
    e.preventDefault()
    const rect=map.getBoundingClientRect()
    const amount=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?rect.height:1)
    camera.move(Math.exp(Math.max(-1,Math.min(1,-amount*.0025))),e.clientX-rect.left,e.clientY-rect.top)
    paint()
  },{passive:false})
  map.onpointerdown=e=>{
    if(e.button!==0||pointers.size>=2)return
    dragged=pointers.size>0
    const box=map.getBoundingClientRect()
    pointers.set(e.pointerId,{x:e.clientX-box.left,y:e.clientY-box.top,left:box.left,top:box.top})
    // Keep taps on their landmark. A drag that started on it must not travel.
    const receiver=e.target.closest('.spot')||map
    receiver.setPointerCapture(e.pointerId)
  }
  map.onpointermove=e=>{
    const p=pointers.get(e.pointerId)
    if(!p)return
    const x=e.clientX-p.left,y=e.clientY-p.top
    if(!dragged&&Math.hypot(x-p.x,y-p.y)<5)return
    // Continue panning even when the starting icon scrolls off screen.
    if(!map.hasPointerCapture(e.pointerId))map.setPointerCapture(e.pointerId)
    dragged=true
    map.classList.add('dragging')
    const old=gesture()
    p.x=x;p.y=y
    const now=gesture()
    camera.move(now.span/old.span,old.x,old.y,now.x,now.y)
    paint()
  }
  map.onpointercancel=map.onlostpointercapture=map.onpointerup=e=>{
    if(e.type==='lostpointercapture'&&map.hasPointerCapture(e.pointerId))return
    pointers.delete(e.pointerId)
    if(!pointers.size)map.classList.remove('dragging')
  }
  map.addEventListener('click',e=>{
    if(dragged&&e.detail!==0){e.stopPropagation();e.preventDefault()}
  },true)
  map.closest('dialog').addEventListener('close',()=>{
    pointers.clear()
    map.classList.remove('dragging')
  })
}
