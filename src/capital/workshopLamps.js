import {meshWriter} from '../architecture/mesh.js'
import {workshopLots} from '../workshops/addresses.js'
import {datum} from './relief.js'

// Measurements from the street origin of the delivered LOD0s. Attach to
// the underside of the round purlin or the end of a projecting floor beam.
// The drying terrace at B38 has only the latter above the shop.
const eave={y:2.966,z:.659}
const umbrella={y:3.113,z:.653}
const shed={y:2.596,z:.659}
const loft={y:6.236,z:.659}
const beam={y:3.02,z:.643}

const elm=0x694534,brass=0xb28850,ink=0x48332a
// Low sheds carry shallow, fixed lanterns. Tailors and printers have
// narrow faceted cases, confectioners a fuller shade and stages a drum.
const watch={r:.134,h:.21,neck:.78,n:6,paint:0x635644,flux:.36}
const reed={r:.136,h:.37,neck:.88,n:6,paint:0x48635b,flux:.48}
const fruit={r:.18,h:.32,neck:.52,n:10,paint:0x95512f,flux:.56}
const drum={r:.185,h:.435,neck:.76,n:10,paint:0x853d31,flux:.73}

// Keep the central aperture free. Blank addresses include the paper
// stores, hayloft, cellar, net store and unstaffed working sheds.
const fronts={
  B01:[umbrella,reed,-2.24,2.24],
  B02:[eave,reed,1.1], B03:[eave,reed,.76], B05:[eave,fruit,1.87],
  B07:[eave,reed,.89], B08:[eave,fruit,2.3,3.34],
  B09:[beam,reed,-3], B10:[eave,reed,.85], B13:[eave,reed,-2.17],
  B14:[shed,watch,2.65], B16:[eave,reed,.9], B17:[eave,reed,1.7],
  B18:[shed,watch,-2.76], B21:[beam,reed,-3],
  B22:[beam,reed,-1.5,1.5], B23:[eave,reed,1.15],
  B26:[beam,reed,0], B30:[shed,watch,-5.47,-2.28,2.28,5.47],
  B31:[beam,reed,-1.5], B33:[eave,fruit,-2.3], B35:[eave,fruit,-4.12],
  B37:[eave,fruit,.95], B38:[beam,fruit,1.5], B39:[shed,watch,-2.45,2.45],
  B42:[eave,reed,.85], B43:[eave,reed,2.07], B48:[eave,reed,1.08],
  B49:[eave,fruit,-2.06,2.06], B50:[beam,reed,1.5], B53:[shed,watch,1.05],
  B54:[eave,reed,-2.26,2.26], B56:[shed,watch,-3.12,3.12],
  B57:[shed,watch,-4.15,1.42], B58:[beam,drum,-3,3],
  B59:[eave,drum,-5.59,-2.28,2.28,5.59], B60:[eave,drum,-2.63],
  B61:[beam,reed,0], B62:[shed,watch,1.05], B63:[eave,fruit,-2.23,2.17],
  B64:[beam,drum,-1.5,1.5]
}
const galleries={
  B22:[loft,reed,2.93],
  B58:[loft,drum,-4.4,.88,4.4],
  B64:[loft,fruit,-2.72,2.72]
}

function row(m,low,[mount,form,...bays]){
  const {r,h,neck,paint,flux}=form,n=low?6:form.n
  const short=mount===shed,tenon=mount===beam
  const z=short?mount.z:tenon?.91:.934
  const pin=mount.y-(short?.025:tenon?.042:.055)
  // Leave 2.285 m below the brass pendant even on the lower B59/B60 rail.
  const drop=short?.058:mount===loft?.247:form===drum?.086:.132
  const top=pin-drop,base=top-h
  const rim=r*neck+.012
  for(const x of bays){
    // Seat the shoe into both the round near and hexagonal middle rail.
    // Project past the shop blinds. No uprights on the pavement.
    const rear=mount.z-(tenon?.018:.054),end=z+(short?.054:.072)
    const crown=mount.y+(tenon?.042:.022)
    m.box(x,(pin+crown)/2,(rear+end)/2,.104,crown-pin,end-rear,elm)
    if(!short&&!low)m.box(x,pin+.026,end-.023,.113,.074,.026,brass)
    m.lampAnchor(x,(base+top)/2,z,flux)
    if(!short)m.hanging(pin,-.75,x,z)
    m.box(x,(pin+top)/2,z,.024,pin-top,.024,ink)
    const profile=low||form===reed||short?
      [[r*neck,0],[r,.15*h],[r,.85*h],[r*neck,h]]:
      [[r*neck,0],[.91*r,.16*h],[r,.5*h],[.91*r,.84*h],[r*neck,h]]
    m.lathe(x,base,z,profile,0xffecd2,'lantern',n)
    for(const sign of [-1,1]){
      const y=sign<0?base:top
      m.lathe(x,y,z,[[rim,-.018],[rim,.018]],paint,'wood',n)
      const lid=y+sign*.018,centre=[x,lid,z]
      const at=i=>[x+rim*Math.sin(i*2*Math.PI/n),lid,z+rim*Math.cos(i*2*Math.PI/n)]
      for(let i=0;i<n;i++)m.quad('wood',ink,at(i),at(i+sign),centre,centre)
    }
    if(!low&&form===reed)for(let i=0;i<n;i++){
      const a=i*2*Math.PI/n
      m.box(x+r*Math.sin(a),(top+base)/2,z+r*Math.cos(a),.012,h*.71,.012,ink)
    }
    if(form===drum&&!low){
      m.lathe(x,base,z,[[.038,-.105],[.014,-.051],[.031,-.034],[.02,-.016]],brass,'wood',6)
    }
    m.hanging()
  }
}

// Call inside fixtures.collect(solid,scene). One local frame per lot keeps
// the fixedLight marks independent of distance switches and streamed LODs.
export function workshopLamps(scene,art,low){
  const entries=[],models=new Map()
  for(const {id,name,x,z,side} of workshopLots){
    if(!fronts[id])continue
    const m=meshWriter(art)
    row(m,low,fronts[id])
    if(galleries[id])row(m,low,galleries[id])
    // B57 already has three oil cups, wicks and flames behind the screen.
    if(id==='B57')for(const u of [.861,2.271,3.681])m.lampAnchor(u,1.779,-4.85,.62)
    const group=m.finish('百工檐灯·'+name)
    group.position.set(x,datum(x,z),z)
    group.rotation.y=side*Math.PI/2
    group.userData.id=id
    group.visible=false
    for(const mesh of group.children){
      mesh.castShadow=false
      mesh.layers.set(1)
      if(mesh.material===art.lantern)mesh.layers.enable(0)
    }
    scene.add(group)
    const entry={group,seen:0}
    entries.push(entry)
    for(const file of ['model.glb','lod1.glb'])models.set(id+'/'+file,entry)
  }
  // workshopBatch is assembled after the fixture capture. Only the near
  // and middle models retain the supporting beams. Hide pending, failed
  // and evicted addresses, including while stationary after a teleport.
  let stream,frame=0
  return function cull(position,zoom=1){
    if(stream===undefined)stream=scene.children.find(o=>o.name==='外协作坊')??null
    frame++
    if(stream)for(const page of stream.children)for(const model of page.children){
      const entry=models.get(model.name)
      if(entry)entry.seen=frame
    }
    const radius=(low?60:88)*Math.min(zoom,1.5)
    for(const {group,seen} of entries){
      const edge=radius+(group.visible?5:0)
      group.visible=(!stream||seen===frame)&&group.position.distanceToSquared(position)<edge*edge
    }
  }
}
