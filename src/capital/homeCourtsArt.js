import {MeshStandardMaterial} from 'three'
import {massOptions} from './rowVolumes.js'
import {streetForBay,streetPlans} from './rowHouses.js'
import {workshopClay} from './workshopStreets.js'
import {streetModel} from './rowHousesArt.js'
import {sampleFront,streetFittings} from './sampleStreet.js'
import {streetLevels,streetBatches,rowClay} from './rowBlender.js'
import {fittedHouse} from './southwestHouse.js'
import {washMaterial} from './southwestWash.js'
import {linenMaterial,softenCloth,counterShade,dryingLine} from './southwestCloth.js'
import {bambooWall} from './southwestBamboo.js'
import {postBase} from './southwestBases.js'
import {northEntrance} from './northJoinery.js'
import {northGround} from './northGround.js'
import {northYards} from './northYards.js'
import {meshWriter} from '../architecture/mesh.js'
import {roomPaper} from '../lighting/rooms.js'
import {forms,roofs} from './compounds.js'
import {threshold,rise} from './familyRooms.js'
import {dressGround} from './southwestGround.js'
import {dressYard} from './southwestYardArt.js'
import {entrance,porchPart} from './southwestJoinery.js'
import {courtFamilies,courtPlans,courtStructure,homeCourt,fittedCourts} from './homeCourts.js'

const oak=0x522e21,elm=0xa26c43,cedar=0x80462c,dark=0x39261f
const signs=[-1,1]

// One wood stream per kit. Overlapping mortises hide the open ends of
// the battens. Solid skirt, translucent-looking light wood and open
// transom are legible from either room, even looking back at the door.
function screen(m,x,z,w,d,y,h,front){
  const span=Math.max(w,d)
  m.face(w>d?0:3,x,z)
  if(front==='山面窗厦'){
    // The weaver has fitted the two old screens with broad reed panels.
    // Lower battens protect the edge that baskets brush past.
    const cut=x<0?-.19:.35
    for(const u of [-span/2+.061,cut,span/2-.061])
      m.box(u,y+h/2,0,.121,h,.152,0x87593e)
    for(const [a,b] of [[-span/2+.084,cut],[cut,span/2-.084]]){
      m.box((a+b)/2,y+.359,0,b-a,.718,.087,0x78513a)
      m.box((a+b)/2,y+1.57,0,b-a,1.727,.058,x<0?0xffe2b2:0xfff6d4,'reed')
      for(const s of signs)m.box((a+b)/2+s*(b-a)*.28,y+1.57,0,.031,1.74,.081,elm)
    }
    for(const v of [.113,.7,2.435,h-.074])m.box(0,y+v,0,span-.123,.118,.141,0x74472d)
    for(let j=-3;j<=3;j++)m.box(j*span/8,y+(h+2.43)/2,0,.069,h-2.43,.085,0xa06c43)
    m.face(0)
    return
  }
  for(const s of signs)m.box(s*(span/2-.061),y+h/2,0,.122,h,.16,oak)
  m.box(0,y+.45,0,span-.16,.9,.098,cedar)
  m.box(0,y+1.68,0,span-.16,1.56,.062,0xdec195,front?'lime':'wood')
  for(const v of [.14,.89,2.46,h-.083])m.box(0,y+v,0,span-.2,.127,.14,oak)
  const n=Math.ceil(span/.46)
  for(let i=1;i<n;i++)m.box((i/n-.5)*(span-.18),y+h/2,0,.039,h-.12,.098,elm)
  for(const v of [1.18,2.17])m.box(0,y+v,0,span-.22,.047,.11,cedar)
  m.face(0)
}

// A boarded lean-to over the window bay. The split porch has a raised
// fascia at the short return, carried by the middle column.
function hood(m,x,z,w,d,top,base,step,fine){
  const front=z+d/2,rear=z-d/2,left=x-w/2,right=x+w/2
  const breaks=step?[left,step,right]:[left,right]
  for(let k=1;k<breaks.length;k++){
    const a=breaks[k-1],b=breaks[k],edge=base+.079+(step&&k===1?.17:0)
    const p=(u,offset=0)=>[u,edge+offset,front],q=(u,offset=0)=>[u,top+offset,rear]
    m.quad('wood',0x695141,p(a),p(b),q(b),q(a),[0,0,(b-a)*.66,.68])
    m.quad('wood',oak,p(b,-.063),p(a,-.063),q(a,-.063),q(b,-.063))
    m.box((a+b)/2,edge-.056,front,b-a,.12,.082,dark)
    if(step&&k===1)m.box((a+b)/2,edge-.156,front-.129,b-a,.21,.149,elm)
    for(const u of [a+.036,b-.036])m.beam(p(u,-.038),q(u,-.038),.071,.107,oak,'wood',true)
    if(step&&k===1){
      const u=step+.036,v=step-.036
      m.quad('wood',cedar,p(u),p(u,-.205),q(u,-.025),q(u,-.025))
      m.quad('wood',cedar,p(v,-.205),p(v),q(v,-.025),q(v,-.025))
    }
    if(!fine)continue
    const n=Math.ceil((b-a)/.36)
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*(b-a)/n
      m.beam(p(u,.008),q(u,.008),.043,.032,elm,'wood',true)
      if(i%2===0)m.beam(p(u,-.115),q(u,-.115),.082,.112,cedar)
    }
  }
}

export function homeCourtModel(art,plan,fine){
  const m=meshWriter(art,plan.elevation&&fine?plan.index+31:null),form=forms[plan.type]
  if(plan.elevation){
    fittedHouse(m,plan,roofs[plan.type].eave,threshold,fine)
    if(plan.ward==='north')northEntrance(m,plan,fine)
    else entrance(m,plan,fine)
    if(plan.front==='通檐廊')counterShade(m,fine)
    if(plan.front==='竹帘半廊')dryingLine(m,fine)
    if(plan.front==='山面窗厦')bambooWall(m,fine)
  }
  courtStructure(plan,form,roofs[plan.type].eave,threshold,rise,(kind,x,z,w,d,top,base)=>{
    const h=top-base,y=(top+base)/2
    if(kind==='screen'){
      if(fine)screen(m,x,z,w,d,base,h,plan.front)
    }else if(kind==='hood'){
      hood(m,x,z,w,d,top,base,plan.index===2?plan.posts[1]:null,fine)
    }else if(kind==='post'){
      m.box(x,y,z,.16,h,.16,plan.elevation?0x805338:oak)
      const north=plan.ward==='north'
      if(!north&&form[2]===1&&(plan.index===1||plan.index===3)&&plan.front!=='通檐廊')
        m.box(x,top-.097,z-.44,.149,.148,.91,cedar)
      if(!fine)return
      if(plan.elevation)postBase(m,plan.front,x,z,w,d,fine)
      else m.box(x,.215,z,w,.26,d,dark)
      m.box(x,plan.elevation?.395:.36,z,.204,.046,.204,elm)
      if(north)return
      for(const s of signs){
        if(x===(s<0?plan.posts[0]:plan.posts.at(-1)))continue
        m.beam([x,top-.66,z],[x+s*.48,top-.15,z],.091,.128,cedar)
      }
      m.box(x,top-.228,z,.36,.106,.22,elm)
    }else if(kind==='rail'){
      m.box(x,top-.05,z,w,.1,d,elm)
      m.box(x,base+.124,z,w,.19,d-.035,oak)
      const n=Math.ceil(w/(fine?.39:1.1))
      for(let i=1;i<n;i++)m.box(x+w*(i/n-.5),y,z,.067,h-.093,.077,cedar)
      if(fine)for(let i=0;i<n;i++){
        const a=x+w*(i/n-.5),b=a+w/n
        for(const s of signs)m.beam([a,y+s*.236,z],[b,y-s*.236,z],.045,.054,elm)
      }
    }else if(kind==='settle'){
      m.box(x,top-.064,z,w,.128,d,elm)
      for(const s of [-1,0,1])m.box(x+s*(w/2-.17),y-.04,z,.131,h-.08,d-.061,oak)
      if(fine)m.box(x,top-.193,z+.13,w,.151,.069,cedar)
    }else if(kind==='beam')m.box(x,y,z,w,h,d,cedar)
    else porchPart(m,kind,x,z,w,d,top,base,fine)
  })
  const model=m.finish((fine?'里坊·':'远坊·')+(plan.front??plan.id))
  if(plan.elevation)softenCloth(model,art.linen)
  return model
}

export function yardModel(art,front,fine){
  // The gate and sheds can share the adjoining house's timber batch.
  const m=meshWriter(art,fine&&northYards[front]?57:null)
  dressGround(m,front,fine)
  northGround(m,front,fine)
  dressYard(m,front,fine)
  const model=m.finish((fine?'巷院·':'远院·')+front)
  for(const mesh of model.children)if(mesh.material===art.yardCrown)
    mesh.customDepthMaterial=mesh.material.userData.depthMaterial
  return model
}

export function rowScreens(art,plan,form,ceiling){
  const m=meshWriter(art)
  courtStructure(plan,form,ceiling,threshold,rise,(_,x,z,w,d,top,base)=>{
    screen(m,x,z,w,d,base,top-base)
  },true)
  return m.finish('内间·'+plan.id)
}

export function homeCourtKits(art,batch,homes,plants,rowWash=washMaterial('row'),rowBlender,workshops,streetPool){
  const [bark,crown]=plants.tree('willow',1,3).children
  const yardArt={...art,yardBark:bark.material,yardCrown:crown.material}
  // These houses already carry their lattice in relief. Use the existing
  // fibre sheet behind it, retaining the ward's per-window wick shader.
  const room={...art,room:roomPaper(art.mulberry,true),linen:linenMaterial(art)}
  const roomArt=new Map()
  const kits=new Map()
  for(const type of Object.keys(courtFamilies).map(Number)){
    const base=homes.get(type)
    const plans=courtPlans(type,forms[type])
    for(const plan of type===5?[...plans,...fittedCourts(forms[5]).values()]:plans){
      function details(fine){
        if(plan.ward&&!roomArt.has(plan.ward))roomArt.set(plan.ward,{...room,wash:washMaterial(plan.ward)})
        const model=homeCourtModel(roomArt.get(plan.ward)??art,plan,fine)
        if(plan.front)model.add(yardModel(yardArt,plan.front,fine))
        return batch(model,plan.front?1:fine?32:64,fine)
      }
      kits.set(plan,{
        front:plan.front,lamps:plan.elevation?.lamps,
        near:plan.elevation?details(true):base.near.concat(details(true)),
        far:plan.elevation?details(false):base.far.concat(details(false))
      })
    }
  }
  // A row shares one shell per elevation and one interior per floor plan.
  // Screens and partition walls can be reused at equal ceiling heights.
  const rows=new Map(),sample=new Map(),streetArt={...room,wash:rowWash}
  if(rowBlender)streetArt.slate=rowClay()
  if(workshops){
    streetArt.fired=workshopClay()
    streetArt.stucco=art.lime
    // Leave the rib shadows and dyed silk colours on the mesh. Only the
    // shade lights up at dusk, on the same clock as the other street lamps.
    streetArt.lamp=new MeshStandardMaterial({name:'灯彩·纱罩',vertexColors:true,
      roughness:.9,emissive:0xffa454,emissiveIntensity:0})
    streetArt.lamp.userData.glow=.93
  }
  const fitted=[...(rowBlender?streetFittings:[]),...(workshops?.sites??[])]
  for(const type of Object.keys(courtFamilies).map(Number)){
    const form=forms[type],eave=roofs[type].eave
    const fronts=streetPlans(type,form,eave)
    if(!fronts)continue
    const shells=[],built=new Map()
    for(const {style} of fronts)for(const mass of massOptions(type,style)){
      shells[style*4+mass]=streetPlans(type,form,eave,mass)[style]
    }
    for(const plan of courtPlans(type,form)){
      const screens=new Map()
      rows.set(plan,shells.map(shell=>{
        const p=streetForBay(shell,plan.index)
        const ceiling=p.volume?.ceiling??eave
        if(!built.has(p))built.set(p,{
          near:batch(streetModel(streetArt,p,true),32,true),
          far:batch(streetModel(streetArt,p,false),64,false)
        })
        const {near,far}=built.get(p)
        if(!screens.has(ceiling)){
          screens.set(ceiling,batch(rowScreens(art,plan,form,ceiling),32,true))
        }
        const interior=screens.get(ceiling)
        for(const spec of fitted){
          if((spec.type??5)!==type||spec.style!==p.style||spec.mass!==p.mass||spec.bay!==plan.index)continue
          const craft=spec.models.workshop
          const levels=streetLevels(craft?workshops.get(spec,streetArt):rowBlender.get(spec.name,streetArt))
          // A full Blender roof includes the low porches. Its distant shell
          // must not inherit a generic bench canopy or closed gallery end.
          const ordinary=built.get(p)
          const shellKey=craft?'workshop':'bare'
          const walls=ordinary[shellKey]??=batch(streetModel(streetArt,p,false,{roof:spec.models.roof,workshop:craft}),1,false)
          const shared={row:true,sample:spec,lamps:p.lamps,cover:levels.cover,
            far:walls.concat(batch(levels.crest,1,false))}
          const parts=levels.near.children.slice()
          const {near,mid,winter}=streetBatches(levels,batch,interior)
          const front={...shared,near,mid,winter:winter&&{...shared,...winter}}
          streetPool?.register(craft||'row',craft?workshops.key(spec):spec.name,
            spec.x/100,spec.z/100,streetArt,parts,front)
          sample.set(spec,front)
        }
        return {row:true,lamps:p.lamps,near:near.concat(interior),far}
      }))
    }
  }
  const lookup=(lot,cold=false)=>{
    const front=sample.get(workshops?.at(lot)??sampleFront(lot))
    if(front)return cold&&front.winter?front.winter:front
    const plan=homeCourt(lot,forms[lot.type]),style=lot.roof?.rowStyle
    return (style!==undefined&&rows.get(plan)?.[style*4+lot.roof.mass])||kits.get(plan)
  }
  lookup.courts=(workshops?.courts??[]).map(site=>{
    const {near,mid}=streetLevels(workshops.get(site,streetArt))
    const yard={...site,near:batch(near,1,true),mid:batch(mid,1,true)}
    streetPool?.register(site.area,workshops.key(site),site.x,site.z,streetArt,near.children,yard)
    return yard
  })
  return lookup
}
