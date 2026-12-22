import {districtAnimals} from './districts.js'
import {wildlife} from './wildlife.js'
import {Group} from 'three'
import {sampleDelta} from '../simulation/cadence.js'
import {animalModels} from './appearance.js'
import {animal,sites,senseAnimals,stepAnimal} from './life.js'
import {ground} from '../travel.js'

export function animals(scene,height,low=false,load,loadWildlife){
  const group=new Group()
  group.name='汴京动物'
  scene.add(group)
  const models=animalModels(group,low,load),population=[],active=[]
  function family(flock,type,x,z,count){
    const members=[]
    for(let i=0;i<count;i++){
      const spread=type==='hen'?.78:.48
      const r=i?spread*Math.sqrt(i):0
      const a=animal(type,x+r*Math.cos(i*2.4),z+r*Math.sin(i*2.4),flock*10+i,flock)
      if(low&&type==='sparrow'&&i>=3)continue
      population.push(a)
      members.push(a)
    }
    return members
  }
  for(const [flock,site] of sites.entries())family(flock,...site)
  const flocks=wildlife(group,low,height,population,loadWildlife)
  const stream=districtAnimals((id,type,x,z,count)=>{
    if(flocks.has(type))return flocks.add(id,type,x,z,count)
    const brood=type==='brood'
    const members=brood?family(id,'hen',x,z,1):family(id,type,x,z,count)
    const leave=brood?flocks.add(id,'chick',x,z,count,members[0]):null
    return ()=>{
      leave?.()
      for(const a of members){
        population.splice(population.indexOf(a),1)
        a.model?.root.removeFromParent()
        a.model?.skin.skeleton.dispose()
      }
    }
  })
  let nextScan=0
  function step(frame,people=[]){
    const {now,dt,viewer,zoom}=frame
    stream(viewer,zoom)
    active.length=0
    let changed=false
    for(const a of population){
      const d=Math.hypot(viewer.x-a.x,viewer.z-a.z,viewer.y-a.y)
      const range=(a.type==='sparrow'?17:low?23:32)*Math.max(1,zoom)
      if(d>range+(a.active?3:0)){
        if(a.active)a.model.root.visible=a.active=false
        continue
      }
      if(!a.model){
        if(now<a.nextCheck||!models.ready(a.type))continue
        const y=ground(a.x,a.z)
        if(height(a.x,a.z,y,a.traits.radius,.75)>y+.045){
          a.nextCheck=now+2
          continue
        }
        a.model=models.create(a)
        if(a.flock>=100)a.model.root.userData.address=a.flock
      }
      if(!a.active){
        changed=true
        a.model.root.visible=a.active=true
        a.poseClock.at=undefined
        a.until=now+1.1+3.7*a.variation
      }
      a.range=d
      active.push(a)
    }
    const residents=active.length
    if(flocks.collect(frame,active))changed=true
    if(changed||now>=nextScan||now<nextScan-.2||frame.events.rider){
      senseAnimals(active,frame,people,height)
      nextScan=now+.1
    }
    for(const a of active)stepAnimal(a,frame,height)
    for(let i=0;i<residents;i++){
      const a=active[i]
      a.model.place(zoom)
      const hz=a.range<10||a.activity==='fly'||a.activity==='flee'?0:low?8:15
      const elapsed=sampleDelta(a.poseClock,now,dt,hz,a.id*.381,a.poseClock.at!==undefined)
      if(elapsed!==null)a.model.pose(now,elapsed)
    }
    flocks.draw(frame)
  }
  function dispose(){
    scene.remove(group)
    for(const a of population)a.model?.skin.skeleton.dispose()
    flocks.dispose()
    models.dispose()
  }
  return {step,dispose,group,prepare:key=>flocks.has(key)?flocks.prepare(key):models.prepare(key)}
}
