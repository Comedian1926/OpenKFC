import {BufferAttribute,BufferGeometry,Color,DynamicDrawUsage,Frustum,Matrix4,Mesh,MeshLambertMaterial,Sphere,Vector3} from 'three'
import {avenueHorizon} from './avenueHorizon.js'
import {ridgeLift} from '../architecture/rooflines.js'
import {skylineRange} from './skyline.js'
import {address,fixedCourts,roofSites} from './courtHorizonPlan.js'

// The top and bottom of every pitch use the same local axes as tiledRoof.
// Keep the lifted hip corners, the ends of the ridge, and the open centre
// of a lower skirt. No soffits, individual tiles, shadows or atlas reads.
export function courtEnvelope(site){
  const position=[],color=[],normal=[],a=new Vector3(),b=new Vector3(),origin=new Vector3(),paint=new Color()
  const {lot,roofs,y}=site
  function tri(p,q,r){
    origin.fromArray(p)
    a.fromArray(q).sub(origin)
    a.cross(b.fromArray(r).sub(origin))
    if(a.lengthSq()<1e-12)return
    a.normalize()
    for(const v of [p,q,r]){
      position.push(...v)
      normal.push(a.x,a.y,a.z)
      color.push(paint.r,paint.g,paint.b)
    }
  }
  function quad(p,q,r,s){
    tri(p,q,r)
    tri(p,r,s)
  }
  const timber=lot.formal||lot.kind?0x803c2d:0x654131
  const lime=lot.formal?0xc9b797:lot.use==='store'?0xa3896e:0xc1ac8b
  let base=-.15
  for(const {x,z,f,yaw} of roofs){
    const {hw,hd,eave,rise,wing=0,hip=.49,collar}=f
    const [rx,rz]=collar??[Math.max(0,hw-hip*hd),0]
    const cos=Math.cos(yaw),sin=Math.sin(yaw)
    const point=(u,h,v)=>[x+cos*u+sin*v,y+h,z-sin*u+cos*v]
    const top=eave+rise
    for(const k of [-1,1]){
      const front=(u,t)=>point(k*u*(hw+(rx-hw)*t),
        eave+rise*t*(.53+.47*t)+wing*Math.abs(u)**4.5*(1-t)**2+ridgeLift(f,u*(hw+(rx-hw)*t),rx,t),
        k*hd*(1-t)+k*rz*t)
      paint.setHex(f.tint??0x707678)
      const spans=wing||f.sweep?[-1,-.58,.58,1]:[-1,1]
      for(let i=1;i<spans.length;i++){
        const l=spans[i-1],r=spans[i]
        for(const t of [0,.5])quad(front(l,t),front(r,t),front(r,t+.5),front(l,t+.5))
      }
      // End faces meet the diagonal halfway up both pitches.
      const tip=(v,t)=>point(k*(hw+(rx-hw)*t),
        eave+rise*t*(.53+.47*t)+wing*(1-t)**2+ridgeLift(f,hw+(rx-hw)*t,rx,t),k*v*(hd+(rz-hd)*t))
      if(!hip&&!collar)paint.setHex(timber)
      for(const t of [0,.5])quad(tip(1,t),tip(-1,t),tip(-1,t+.5),tip(1,t+.5))
    }
    if(site.roofOnly||site.joinery)continue
    // Separate wings can stand side by side. Only a collar starts an
    // elevated upper drum. Leave the through bays open from either bank.
    const open=lot.open||lot.bridge||['gallery','turn','gate'].includes(lot.kind)||['shed','drying','long','rack'].includes(lot.use)
    const through=lot.through||lot.use==='drums'||lot.use==='wain'||lot.use==='stable'
    const w=Math.min(lot.w/2,hw-.3),d=Math.min(lot.d/2,hd-.3)
    const floors=lot.levels??lot.floors??(eave>6.8?2:1)
    for(const k of [-1,1]){
      function panel(l,r,lo,hi,shade,offset=0){
        paint.setHex(shade)
        const p=(u,h)=>point(k*u,h,k*(d+offset))
        quad(p(l,lo),p(r,lo),p(r,hi),p(l,hi))
      }
      if(open){
        const n=Math.max(1,Math.min(8,lot.bays??Math.ceil(w/2)))
        for(let i=0;i<=n;i++){
          const u=w*(2*i/n-1)
          panel(u-.12,u+.12,base,eave-.37,timber)
        }
      }else{
        const half=through?Math.min(w*.62,(lot.width??w*.7)/2):0
        if(half){
          panel(-w,-half,base,eave-.37,lime)
          panel(half,w,base,eave-.37,lime)
        }else panel(-w,w,base,eave-.37,lime)
        paint.setHex(lime)
        quad(point(k*w,base,k*d),point(k*w,base,-k*d),point(k*w,eave,-k*d),point(k*w,eave,k*d))
        if(base<0)for(let i=1;i<floors;i++){
          const deck=lot.deck?.[i]??eave*i/floors
          panel(-w,w,deck-.38,deck+.06,timber,.13)
        }
      }
      panel(-w,w,eave-.37,eave+.12,timber)
    }
    base=collar?top-.15:-.15
  }
  site.joinery?.(quad,paint)
  return {position:new Float32Array(position),normal:new Float32Array(normal),color:new Float32Array(color)}
}

// Retain the actual visibility records. packBlocks replaces page.mesh with
// a gate, so keeping the original Mesh would permanently mask its proxy.
function pageGates(pages){
  const selected=new Map(fixedCourts.filter(g=>g.page).flatMap(g=>g.lots.map(l=>[address(l.x,l.z),l])))
  const targets=[...selected.values()],gates=new Map()
  const matrix=new Matrix4()
  for(const page of pages){
    const {mesh}=page
    if(mesh.material.name!=='木作·筒瓦')continue
    function mark(x,z){
      const k=address(x,z)
      if(!selected.has(k))return
      if(!gates.has(k))gates.set(k,new Set())
      gates.get(k).add(page)
    }
    const offset=mesh.geometry.attributes.kilnOffset
    if(mesh.isInstancedMesh){
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix)
        mark(matrix.elements[12],matrix.elements[14])
      }
    }else if(offset){
      const {min,max}=page.box
      if(!targets.some(t=>t.x>=min.x&&t.x<=max.x&&t.z>=min.z&&t.z<=max.z))continue
      let x,z
      for(let i=0;i<offset.count;i++){
        const u=offset.getX(i),v=offset.getY(i)
        if(u!==x||v!==z)mark(x=u,z=v)
      }
    }else mark(mesh.position.x,mesh.position.z)
  }
  return gates
}

function buffer(size){
  const geo=new BufferGeometry()
  for(const key of ['position','normal','color'])
    geo.setAttribute(key,new BufferAttribute(new Float32Array(size*3),3).setUsage(DynamicDrawUsage))
  geo.setDrawRange(0,0)
  return geo
}

export function courtHorizon(scene,low,solid){
  const first=solid.length,child=scene.children.length
  const mesh=new Mesh(buffer(3),new MeshLambertMaterial({name:'街坊·远瓦与粉墙',vertexColors:true}))
  mesh.name='街坊·补远檐'
  mesh.visible=mesh.frustumCulled=false
  mesh.layers.set(1)
  scene.add(mesh)
  let pages=[],extras=[],sites,positions,epoch=0
  const lists=[],avenue=[],cells=new Map(),active=[],previous=[]
  const frustum=new Frustum(),matrix=new Matrix4(),sphere=new Sphere()

  function bind(wards,courts,additional=[]){
    const {at,byId}=roofSites(solid,first,courts)
    for(const [k,records] of pages){
      const t=at.get(k)
      if(t)t.pages=records
    }
    pages=[]
    for(const {root,rows,batches,courts:gardens,contacts} of wards){
      if(rows)for(const row of rows){
        const t=byId.get(row.id)
        if(t)t.covered=()=>root.visible&&row.tier<3
      }
      if(batches){
        lists.push({root,ids:batches.filter(b=>!b.tree&&b.tier!=='detail').map(b=>b.ids)})
        const track=t=>{if(t)t.covered=()=>t.seen===epoch}
        for(const id of root.userData.lots??[])track(byId.get(id))
        for(const o of contacts??[])if(o.roof)track(byId.get(o.owner)??at.get(address(o.x,o.z)))
      }
      if(gardens)for(const garden of gardens)for(const t of byId.values()){
        if(t.lot.site===garden.id)t.covered=()=>root.visible&&garden.level>0
      }
    }
    // Older builders return a bare cull callback. Their three sibling
    // groups share one visibility gate per court, with addresses on main.
    for(let i=child;i<scene.children.length;i++){
      const main=scene.children[i],shell=scene.children[i+2]
      if(main.userData.lots&&shell?.name===main.name+'·远景'){
        for(const id of main.userData.lots){
          const t=byId.get(id)
          if(t)t.covered=()=>main.visible||shell.visible
        }
      }
      if(main.name==='南门大街·南市'){
        // All materials in a body or shell share one published prefix.
        for(const part of main.children)if(part.children[0]?.isInstancedMesh)avenue.push(part)
        for(const t of byId.values())if(t.group.id==='avenue')t.covered=()=>t.seen===epoch
      }
      if(main.userData.id==='gate-fair')for(const id of main.userData.lots){
        // No outer hysteresis or retained camera anchor in gateFair.
        const t=byId.get(id)
        if(t)t.covered=(p,range)=>main.visible&&Math.hypot(t.x-p.x,t.y+3-p.y,t.z-p.z)<=range+10
      }
      if(main.name==='五丈河转运仓')for(const part of main.children){
        const t=byId.get(part.name)
        if(t)t.covered=()=>part.visible
      }
      if(main.name==='皇城西廊')for(const t of byId.values())if(t.group.id==='westGallery'){
        const body=main.children[t.lot.court*2]
        t.covered=()=>body.visible
      }
    }
    for(const t of extras.concat(additional)){
      const prior=byId.get(t.id)
      if(!prior?.covered&&!prior?.pages)byId.set(t.id,t)
    }
    extras=[]
    avenueHorizon(byId,wards)
    for(const t of byId.values()){
      if(!t.roofs.length&&!t.joinery)continue
      if(t.pages)t.covered=()=>{
        for(const record of t.pages)if(record.mesh.visible)return true
        return false
      }
      // Never infer absence from an unidentified or detached builder.
      if(!t.covered)continue
      const i=Math.floor(t.x/144),j=Math.floor(t.z/144),key=i*256+j
      if(!cells.has(key))cells.set(key,{x:(i+.5)*144,z:(j+.5)*144,items:[]})
      cells.get(key).items.push(t)
    }
    positions=at
    sites=byId
    return sites
  }

  function publish(){
    if(active.length===previous.length&&active.every((t,i)=>t===previous[i]))return
    previous.length=0
    let count=0
    for(const t of active){
      previous.push(t)
      t.data??=courtEnvelope(t)
      count+=t.data.position.length/3
    }
    mesh.visible=count>0
    if(count>mesh.geometry.attributes.position.count){
      mesh.geometry.dispose()
      mesh.geometry=buffer(2**Math.ceil(Math.log2(count)))
    }
    mesh.geometry.setDrawRange(0,count)
    if(!count)return
    for(const [key,attr] of Object.entries(mesh.geometry.attributes)){
      let start=0
      for(const t of active){
        attr.array.set(t.data[key],start)
        start+=t.data[key].length
      }
      attr.clearUpdateRanges()
      attr.addUpdateRange(0,start)
      attr.needsUpdate=true
    }
  }
  function cull(p,camera){
    epoch++
    active.length=0
    const range=skylineRange(low,p.y)
    if(camera){
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth)
    }
    for(const part of avenue)if(part.visible){
      const {instanceMatrix,count}=part.children[0],m=instanceMatrix.array
      for(let i=0;i<count;i++){
        const t=positions.get(address(m[16*i+12],m[16*i+14]))
        if(t)t.seen=epoch
      }
    }
    for(const list of lists)if(list.root.visible){
      for(const ids of list.ids)for(const id of ids){
        const t=sites.get(id)
        if(t)t.seen=epoch
      }
    }
    for(const cell of cells.values()){
      if((cell.x-p.x)**2+(cell.z-p.z)**2>(range+102)**2)continue
      for(const t of cell.items){
        const r2=(t.x-p.x)**2+(t.z-p.z)**2
        if(r2>range*range||r2+(p.y-t.y)**2<150**2||t.covered(p,range))continue
        sphere.center.set(t.x,t.y,t.z)
        sphere.radius=t.radius
        if(!camera||frustum.intersectsSphere(sphere))active.push(t)
      }
    }
    publish()
  }
  return {mesh,active,bind,cull,pages:(records,extra=[])=>{pages=pageGates(records);extras=extra}}
}
