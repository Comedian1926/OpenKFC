import {Quaternion,Vector3} from 'three'

// The root and its shadow are driven by the route at the simulation rate.
// Only interpolate local joints and prop pivots, never the route itself.
function poseBuffer(root){
  const joints=[]
  root.traverse(node=>{
    if(node!==root&&(node.isBone||node.isGroup)){
      joints.push({node,q0:new Quaternion(),q1:new Quaternion(),p0:new Vector3(),p1:new Vector3()})
    }
  })
  return {
    begin(restore){
      for(const {node,q0,q1,p0,p1} of joints){
        q0.copy(node.quaternion)
        p0.copy(node.position)
        if(restore){
          node.quaternion.copy(q1)
          node.position.copy(p1)
        }
      }
    },
    end(){
      for(const {node,q1,p1} of joints){
        q1.copy(node.quaternion)
        p1.copy(node.position)
      }
    },
    show(alpha){
      for(const {node,q0,q1,p0,p1} of joints){
        node.quaternion.slerpQuaternions(q0,q1,alpha)
        node.position.lerpVectors(p0,p1,alpha)
      }
    }
  }
}

export function streetLod(root,shade,animate,index){
  let level=-1,elapsed=0,progress=0,blend=1,buffer
  const phase=(index*.618034)%1
  return (dt,speed,turn,activity,u,look,reply,distance)=>{
    const next=distance>=36?4:distance>=25?3:distance>=12?2:distance>=5?1:0
    const resume=level<0||level===4
    if(next!==level){
      root.userData.animationLevel=level=next
      root.visible=shade.visible=level!==4
    }
    if(level===4)return
    // Keep nearby footfalls and gestures at full rate. Stagger the
    // expensive samples across the group even on a simultaneous arrival.
    const hz=level===3?12:level===2?24:level===1&&!speed&&activity==='idle'?30:0
    elapsed+=dt
    progress+=dt*hz
    if(resume||!hz||progress>=1-1e-8){
      progress=resume||!hz?phase:progress%1
      if(progress>1-1e-8)progress=0
      const interpolate=!resume&&hz&&dt*hz<1
      if(interpolate||blend<1){
        buffer??=poseBuffer(root)
        buffer.begin(blend<1)
      }
      animate(elapsed,speed,turn,activity,u,look,reply,distance)
      elapsed=0
      blend=1
      if(interpolate){
        buffer.end()
        blend=0
      }
    }
    if(blend<1){
      blend=Math.min(1,blend+dt*hz)
      buffer.show(blend)
    }
  }
}
