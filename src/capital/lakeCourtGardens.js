import {Box3,Group,Vector3} from 'three'
import {bake,place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {datum} from './relief.js'
import {yawOf} from './bearing.js'
import {packBlocks} from './blockBatches.js'
import {wardView} from './wardView.js'
import {skylineRange} from './skyline.js'
import {lakeCourtGardens,courtPoint} from './lakeCourtPlan.js'
import {lakeCourtKit} from './lakeCourtKits.js'

// Low garden returns with open diagonal lattice above a plaster dado.
// Keep the two sides of the viewing axis open and follow the graded plots.
function enclosure(art,walls,body,detail,shell,contacts){
  if(!walls.length)return
  const m=meshWriter(art),n=meshWriter(art),f=meshWriter(art)
  const posts=new Set()
  for(const [x,z,a,b] of walls){
    const length=Math.hypot(a-x,b-z),count=Math.ceil(length/2.7)
    for(let i=0;i<=count;i++){
      const u=x+(a-x)*i/count,v=z+(b-z)*i/count,y=datum(u,v)
      const key=u+'/'+v
      if(!posts.has(key)){
        m.box(u,y+.85,v,.25,2,.25,0x73432d)
        posts.add(key)
      }
      if(!i)continue
      const p=x+(a-x)*(i-1)/count,q=z+(b-z)*(i-1)/count,h=datum(p,q)
      for(const out of [m,f]){
        out.beam([p,h+.38,q],[u,y+.38,v],.32,1.05,0xcfc1a3,'lime')
        out.beam([p,h+1.79,q],[u,y+1.79,v],.51,.17,0x606862,'tiles')
      }
      m.beam([p,h+.92,q],[u,y+.92,v],.36,.099,0x603720)
      for(let j=0;j<3;j++)for(const s of [-1,1]){
        const mid=(j+.5)/3
        const point=(t,k)=>[u+(p-u)*t,y+(h-y)*t+k,v+(q-v)*t]
        n.beam(point(mid,.93),point(mid+s/6,1.33),.075,.064,0x8e5a40)
        n.beam(point(mid,1.75),point(mid+s/6,1.33),.075,.064,0x8e5a40)
      }
    }
    contacts.push({x:(x+a)/2,z:(z+b)/2,w:Math.abs(a-x)/2+.16,d:Math.abs(b-z)/2+.16,h:1.88,min:0})
  }
  body.add(m.finish('粉墙'))
  detail.add(n.finish('菱格'))
  shell.add(f.finish('粉墙远景'))
}

function install(lot,art,groups,lamps,contacts){
  const kit=lakeCourtKit(art,lot),{x,z}=lot,y=datum(x,z),turn=lot.side%2===1
  for(const tier of ['body','detail','shell']){
    const part=kit[tier]
    place(groups[tier],part,x,y,z,yawOf(lot))
    for(const [u,h,v,r] of part.userData.lamps??[]){
      const [a,b]=courtPoint(lot,u,v)
      lamps.push([a,y+h,b,r])
    }
  }
  for(const [u,v,w,d,h,min=0,profile] of kit.contacts){
    const [a,b]=courtPoint(lot,u,v)
    // inCollar uses world axes. Rotate the opening and its outer limits
    // together. The upper pitch otherwise keeps the kit's local axes.
    const roof=turn&&profile?.collar?
      {...profile,hw:profile.hd,hd:profile.hw,collar:[...profile.collar].reverse()}:
      profile&&{...profile,side:turn}
    contacts.push({x:a,z:b,w:(turn?d:w)/2,d:(turn?w:d)/2,h,min,roof,shift:y-datum(a,b)})
  }
}

export function lakeCourt(scene,art,low,solid,multiDraw=false){
  const root=new Group(),lamps=[],contacts=[],records=[],view=wardView()
  root.name='金明池·池畔外苑'
  root.userData={id:'lake-court',lots:lakeCourtGardens.flatMap(g=>g.lots.map(l=>l.id)),lamps}
  root.visible=false
  scene.add(root)
  const bounds=new Box3(),eye=new Vector3()
  const courts=lakeCourtGardens.map(({id,name,lots,walls})=>{
    const groups={body:new Group(),detail:new Group(),shell:new Group()}
    for(const lot of lots)install(lot,art,groups,lamps,contacts)
    enclosure(art,walls,groups.body,groups.detail,groups.shell,contacts)
    const box=new Box3(),parts=[]
    for(const [tier,group] of Object.entries(groups)){
      // Merge by material within each court. Keep the eave caps and
      // wind-bound lamps off the main shadow-casting tier.
      group.traverse(o=>{if(o.isMesh)o.userData.sharedCell=id})
      const merged=bake(group,5120)
      box.expandByObject(merged)
      for(const mesh of merged.children.slice()){
        mesh.name=name+'·'+tier+'·'+mesh.name
        if(tier==='detail')mesh.layers.set(1)
        if(tier!=='body')mesh.castShadow=false
        root.add(mesh)
        const record={mesh,tier,triangles:mesh.geometry.index.count/3}
        parts.push(record)
        records.push(record)
      }
    }
    bounds.union(box)
    const centre=box.getCenter(new Vector3()),radius=box.getSize(new Vector3()).length()/2
    return {id,parts,box,centre,radius,level:-1}
  })
  solid.push(...contacts)
  packBlocks(records,multiDraw)
  function cull(p,zoom=1,camera){
    eye.set(p.x,p.y??0,p.z)
    const range=skylineRange(low,eye.y),scale=Math.min(1.75,Math.max(.85,zoom))
    root.visible=false
    if(bounds.distanceToPoint(eye)>range)return
    view.sync(camera,null,'',true)
    for(const site of courts){
      const {box,centre,radius,parts,level}=site
      const d=box.distanceToPoint(eye)
      const next=d>range||!view.inView(centre.x,centre.z,centre.distanceTo(eye),radius)?0:
        d<(low?14:27)*scale+(level===3?4:0)?3:
        d<(low?60:98)*scale+(level>=2?8:0)?2:1
      if(next)root.visible=true
      if(next===level)continue
      site.level=next
      for(const {mesh,tier} of parts)mesh.visible=tier==='shell'?next===1:next>=(tier==='detail'?3:2)
    }
  }
  return Object.assign(cull,{cull,root,courts,contacts})
}
