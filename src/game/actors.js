import {AnimationMixer} from 'three'
import {datum} from '../capital/relief.js'
import {citizenFactory,disposeCitizens} from '../market/residentPool.js'
import {residentView} from '../market/residentView.js'
import {postLook} from '../market/cityLibrary.js'
import {cast} from './characters.js'

const posts={
  clerk:{role:'摊主',dye:2,x:-183.9,y:.2,z:92.09,yaw:1.75,work:'照看药柜'},
  watchman:{role:'禁卫',dye:0}
}

export function namedActors(session,scene,model,clips,maps,travel){
  const {make}=citizenFactory(model,clips,maps)
  const actors=cast.map(({id,name,home,job},i)=>{
    const {role,dye}=posts[id]
    const {x,y,z,yaw,work}=id==='watchman'?session.world.watch:posts[id]
    const {root,patch,idle,walk}=make(role,dye,'man',i,i,postLook(id))
    root.name='行旅·'+name
    root.position.set(x,y+datum(x,z),z)
    root.rotation.y=yaw
    Object.assign(root.userData,{actorId:id,routine:work,saying:name+' · '+job,
      citizen:{name,occupation:job,role,home:{ward:home}}})
    patch.position.copy(root.position)
    patch.position.y+=.01
    const mixer=new AnimationMixer(root)
    const rest=mixer.clipAction(idle).play()
    rest.time=i*.7
    const stride=id==='watchman'?mixer.clipAction(walk):null
    root.visible=patch.visible=false
    scene.add(root,patch)
    return {id,root,patch,mixer,rest,stride,token:null}
  })
  const view=residentView(actors,travel.worldHeight)
  function update(dt,camera,controlled){
    const {p,ride,swimming,flight,ragdoll,air}=travel.state
    for(const actor of actors){
      const {id,root,patch,mixer,token}=actor
      if(actor.stride){
        const {x,y,z,yaw,work,moving}=session.world.watch
        root.position.set(x,y+datum(x,z),z)
        root.rotation.y=yaw
        root.userData.routine=work
        patch.position.copy(root.position)
        patch.position.y+=.01
        if(moving!==actor.moving){
          actor.moving=moving
          const from=moving?actor.rest:actor.stride,to=moving?actor.stride:actor.rest
          from.stop()
          to.reset().play()
        }
      }
      const near=Math.hypot(p.x-root.position.x,p.z-root.position.z)<(root.visible?32:28)
      root.visible=patch.visible=near
      if(near){
        if(!session.valid(token))actor.token=session.bind(id,root)
        mixer.update(controlled?dt:0)
      }else if(token){
        session.release(token)
        actor.token=null
      }
    }
    if(!controlled||ride||swimming||flight||ragdoll||air)return
    camera.updateMatrixWorld()
    const target=view.focus(p,camera)
    if(target&&Math.hypot(p.x-target.position.x,p.z-target.position.z)<=5){
      session.recognize(actors.find(a=>a.root===target).token)
      return target
    }
  }
  function dispose(){
    for(const {token} of actors)session.release(token)
    disposeCitizens(actors)
  }
  return {actors,update,dispose}
}
