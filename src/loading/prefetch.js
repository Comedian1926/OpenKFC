import {wardCell} from '../capital/wardCell.js'
// The active cache is shared with collision and light placement. A hovered
// destination owns a separate, bounded set until the player actually travels.
export function prefetchWards(worker,cache,span,low){
  let queue=[],key='',busy=false,stopped=false,loaded=0,previewKey=''
  const radius=low?3:4
  const staged=new Map(),targets=new Set(),stats={staged:0,adopted:0}
  const stop=()=>{
    stopped=true
    queue=[]
    staged.clear()
    targets.clear()
    stats.staged=0
    worker.terminate()
  }
  function pump(){
    if(stopped||busy)return
    while(queue.length){
      const [i,j]=queue.pop()
      if(cache.has(i,j)||staged.has(i+','+j))continue
      busy=true
      worker.postMessage([i,j])
      return
    }
  }
  let x,z,source
  worker.onmessage=({data:[i,j,lots]})=>{
    busy=false
    if(!stopped&&!cache.has(i,j)){
      if(Math.abs(i-x)<=radius&&Math.abs(j-z)<=radius){
        cache.insert(i,j,lots)
        loaded++
      }else if(targets.has(i+','+j)){
        staged.set(i+','+j,[i,j,lots])
        stats.staged=staged.size
      }
    }
    pump()
  }
  worker.onerror=e=>{e.preventDefault();stop()}
  function schedule(p,previewing){
    if(!p||stopped)return
    const cx=wardCell(p.x,span),cz=wardCell(p.z,span)
    queue=[]
    for(let i=cx-radius;i<=cx+radius;i++)for(let j=cz-radius;j<=cz+radius;j++){
      if(cache.has(i,j))continue
      const dist=((i+.5)*span-p.x)**2+((j+.5)*span-p.z)**2
      if(previewing){
        // Match the maximum footprint of the destination's ground-level view.
        if(dist>((low?270:385)+102+6)**2)continue
        targets.add(i+','+j)
      }
      queue.push([i,j,dist])
    }
    queue.sort((a,b)=>b[2]-a[2])
    pump()
  }
  function preview(p){
    const next=p?wardCell(p.x,span)+','+wardCell(p.z,span):''
    if(next===previewKey||stopped)return
    previewKey=next
    targets.clear()
    staged.clear()
    stats.staged=0
    schedule(p||source,!!p)
  }
  function update(p){
    if(stopped)return
    x=wardCell(p.x,span)
    z=wardCell(p.z,span)
    source=p
    if(key===x+','+z)return
    key=x+','+z
    if(!previewKey)schedule(p,false)
  }
  function arrive(p){
    if(stopped)return
    if(previewKey===wardCell(p.x,span)+','+wardCell(p.z,span)){
      for(const [i,j,lots] of staged.values())if(!cache.has(i,j)){
        cache.insert(i,j,lots)
        stats.adopted++
        loaded++
      }
    }
    update(p)
    preview(null)
  }
  return {update,preview,arrive,stats,stop,get loaded(){return loaded}}
}
