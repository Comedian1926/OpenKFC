import {Vector3,Matrix4,Quaternion,MeshStandardMaterial,InstancedMesh,Object3D,Sphere} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {crewStation} from './boatCrew.js'

const up=new Vector3(0,1,0),ochre=0x97603b,ink=0x3b2922
function direction(axis,swing){
  return axis.set(.817+.16*swing,.534,-.268+.199*swing).normalize()
}

// Build the fittings synchronously. Short boats trim only the outboard
// section of the sweep, leaving its pin and both grip distances unchanged.
export function scullingKit(carrier){
  const material=new MeshStandardMaterial({vertexColors:true,roughness:.83})
  const geometry=draw=>{
    const m=meshWriter({wood:material})
    draw(m)
    return m.finish('摇橹').children[0].geometry
  }
  const deck=carrier?.871:.77,base=carrier?-4.71:-3.29
  const hip=new Vector3(base,deck+.693,-.1)
  const pin=new Vector3(base-.41,deck+.453,.35)
  const support=geometry(m=>m.box(-.41,-.478,.35,.115,.569,.114,ochre))
  // Cast all three rings with the blade. After the city packs large
  // streams, a separate ring would have a different colour attribute type.
  const sweep=geometry(m=>{
    m.lathe(0,0,0,[[0,-2.99],[.034,-2.98],[.039,0],[.031,.88],[0,.9]],ochre,'wood',10)
    m.box(0,-2.66,0,.201,.771,.056,0x784529)
    for(const y of [-.082,.014,.119])m.lathe(0,y,0,[[.044,0],[.044,.061]],ink,'wood',9)
  })
  const bound=new Sphere(hip.clone(),4.3)
  return function fit(boat){
    function part(g){
      const mesh=new InstancedMesh(g,material,1)
      mesh.boundingSphere=bound
      mesh.name=g===sweep?'汴河·艉橹':'汴河·橹架'
      boat.add(mesh)
      return mesh
    }
    const oar=part(sweep)
    part(support).setMatrixAt(0,new Matrix4().makeTranslation(hip.x,hip.y,hip.z))
    const cursor=new Object3D(),axis=new Vector3(),tip=new Quaternion()
    function pose(t){
      const swing=Math.sin(t)
      const at=d=>pin.clone().sub(hip).addScaledVector(direction(axis,swing),d)
      return {lean:.196,sway:swing,grip:at(.389),low:at(.763)}
    }
    const stroke=crewStation(oar,{hip,pose})
    return t=>{
      cursor.position.copy(pin)
      direction(axis,Math.sin(t))
      cursor.quaternion.setFromUnitVectors(up,axis).multiply(tip.setFromAxisAngle(up,.74*Math.cos(t)))
      cursor.updateMatrix()
      oar.setMatrixAt(0,cursor.matrix)
      oar.instanceMatrix.needsUpdate=true
      stroke(t)
    }
  }
}
