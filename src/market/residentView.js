import * as T from 'three'
import {datum} from '../capital/relief.js'
import {ground} from '../travel.js'

export function residentView(people,worldHeight){
  const frustum=new T.Frustum(),projection=new T.Matrix4(),body=new T.Sphere(new T.Vector3(),1.55)
  // Scratch values belong to this crowd. Consume each motion before the next actor.
  const motion={}
  function begin(camera){
    if(!camera)return
    camera.updateMatrixWorld()
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  }
  function sample(actor,job,frame,t,point,d2){
    const {range,camera}=frame
    const {root,patch}=actor
    const {x,z,yaw}=point
    actor.laneYaw=yaw
    actor.turning=!!point.turning
    const reach=range+(root.visible?4:0)
    if(d2>=reach*reach){
      actor.rejoin=null
      actor.feet?.reset()
      actor.stridePose?.reset()
      root.visible=patch.visible=false
      return null
    }
    const y=ground(x,z)
    body.center.set(x,1+y+datum(x,z),z)
    const continuous=root.visible&&actor.lateral!==undefined&&t-actor.last<.21
    const inView=!camera||frustum.intersectsSphere(body)
    actor.observed=inView||d2<25
    // The central streets also contribute to the river reflection.
    root.visible=patch.visible=job===actor||d2<16||inView
    if(!root.visible)return null
    motion.point=point
    motion.t=t
    motion.y=y
    motion.d2=d2
    motion.inView=inView
    motion.continuous=continuous
    return motion
  }
  const cursor=new T.Vector3()
  function focus(position,camera){
    let target,best=Infinity
    const y=position.y+datum(position.x,position.z)
    for(const {root} of people){
      if(!root.visible)continue
      const p=root.position,d=Math.hypot(p.x-position.x,p.z-position.z)
      if(d>9||Math.abs(p.y-y)>1.8)continue
      cursor.copy(p)
      cursor.y+=1
      cursor.project(camera)
      if(Math.abs(cursor.z)>=1||Math.abs(cursor.x)>.65||Math.abs(cursor.y)>.9)continue
      const score=cursor.x**2+cursor.y**2+.002*d*d
      if(score>=best)continue
      // Do not reveal residents behind a courtyard wall.
      let blocked=false
      if(worldHeight)for(let step=.4;step<d-.3;step+=.4){
        const u=step/d,h=y+(p.y-y)*u
        if(worldHeight(position.x+(p.x-position.x)*u,position.z+(p.z-position.z)*u,h,.04,1.5)>h+1.35){
          blocked=true
          break
        }
      }
      if(!blocked){best=score;target=root}
    }
    return target
  }
  return {begin,sample,focus}
}
