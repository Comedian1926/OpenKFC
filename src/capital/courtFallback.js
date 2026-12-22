import {DynamicDrawUsage,InstancedMesh,Matrix4} from 'three'
import {fixedGroups,fixedLayout} from './fixedLayout.js'
import {flushInstances,linkWardParts,streamedRigid} from './instanceRoom.js'

// Each surveyed wall is a straight run of equal spans, all from the same
// lanternWardWallKit. Keep the first bay's full precision pose on the mesh.
// Instance translations are integer bays and a small change in ground level,
// never float32 world coordinates at the far end of the city.
export function courtFallback(root,rows,firstWall){
  const dirty=new Set(),local=new Matrix4()
  function pack(line,tier){
    const first=line[0],parts=[]
    for(const {mesh} of first[tier]){
      const batch=new InstancedMesh(mesh.geometry,mesh.material,line.length)
      batch.name=mesh.name
      batch.userData=mesh.userData
      batch.layers.mask=mesh.layers.mask
      batch.castShadow=mesh.castShadow
      batch.receiveShadow=mesh.receiveShadow
      batch.customDepthMaterial=mesh.customDepthMaterial
      batch.renderOrder=mesh.renderOrder
      batch.position.copy(mesh.position)
      batch.quaternion.copy(mesh.quaternion)
      batch.scale.copy(mesh.scale)
      batch.updateMatrix()
      batch.matrixAutoUpdate=false
      batch.instanceMatrix.setUsage(DynamicDrawUsage)
      // Keep Lambert's custom lighting on the native instancing path.
      if(!mesh.material.isMeshLambertMaterial)streamedRigid.add(batch)
      root.add(batch)
      parts.push(batch)
    }
    linkWardParts(parts.map(mesh=>[mesh,mesh.matrix]))
    const group={parts,line,tier}
    for(const row of line){
      // The distance gate changes all materials in this tier together.
      let shown=true
      const gate={
        get visible(){return shown},
        set visible(value){
          if(shown===value)return
          shown=value
          dirty.add(group)
        }
      }
      for(const record of row[tier]){
        root.remove(record.mesh)
        record.mesh=gate
      }
    }
    dirty.add(group)
  }

  function publish(){
    for(const {parts,line,tier} of dirty){
      let count=0
      for(let i=0;i<line.length;i++){
        const row=line[i]
        if(!row[tier][0].mesh.visible)continue
        local.makeTranslation(i,row.y-line[0].y,0)
        for(const mesh of parts)mesh.setMatrixAt(count,local)
        count++
      }
      for(const mesh of parts){
        mesh.visible=count>0
        mesh.count=count
        mesh.boundingBox=null
        if(count){
          flushInstances(mesh)
          mesh.computeBoundingSphere()
        }else mesh.boundingSphere?.makeEmpty()
      }
    }
    dirty.clear()
    // The same cull also updates ordinary building visibility.
    fixedGroups.get(root).version++
  }

  for(let start=firstWall;start<rows.length;){
    let end=start+1
    while(end<rows.length&&rows[end].id===rows[start].id)end++
    if(end-start>1){
      const line=rows.slice(start,end)
      pack(line,'body')
      pack(line,'shell')
    }
    start=end
  }
  fixedLayout(root)
  publish()
  return publish
}
