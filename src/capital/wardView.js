import * as T from 'three'

// Use the last published orientation as the centre of the existing .1*d
// sphere margin. For a rotation of .095 radians, 2*sin(angle/2) < .1.
// Keep nearby shadow casters
// on all sides, including a whole building overhanging a page boundary.
export function wardView(){
  const planes=new T.Frustum(),projection=new T.Matrix4()
  const orientation=new T.Quaternion(),anchor=new T.Quaternion(),lens=new T.Matrix4()
  const limit=Math.cos(.095/2)
  let revision=0,cell
  const sphere=new T.Sphere()
  let enabled=false,door
  return {
    sync(camera,opening,positionKey='',moved=false){
      door=opening
      enabled=!!camera
      if(!camera||door){
        cell=undefined
        return door?.key??''
      }
      camera.updateMatrixWorld()
      camera.getWorldQuaternion(orientation)
      if(!moved&&cell===positionKey&&lens.equals(camera.projectionMatrix)&&
         Math.abs(anchor.dot(orientation))>=limit)return revision
      cell=positionKey
      lens.copy(camera.projectionMatrix)
      anchor.copy(orientation)
      planes.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      return ++revision
    },
    inView(x,z,distance,radius=17,grass=false){
      if(!enabled||(!grass&&distance<49+radius))return true
      if(door){
        // Camera rotation still affects the render pass. Only the streamed
        // instance list is shared. Keep the same near shadow neighbourhood.
        const dx=x-door.x,dz=z-door.z
        const v=dx*door.s+dz*door.c
        const r=radius+(grass?10:18)
        if(v< -r)return false
        const u=dx*door.c-dz*door.s
        if(door.openings&&v>0){
          for(const o of door.openings)
            if(u>=o.lo-.12+o.l*v-r*o.nl&&u<=o.hi+.12+o.r*v+r*o.nr)return true
          return false
        }
        return u>=-door.half-door.left*v-r*door.leftNorm&&
          u<=door.half+door.right*v+r*door.rightNorm
      }
      sphere.center.set(x,grass?.4:7,z)
      sphere.radius=radius+(grass?10:18)+.1*distance
      return planes.intersectsSphere(sphere)
    }
  }
}
