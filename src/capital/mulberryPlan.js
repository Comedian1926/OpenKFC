import {rng} from '../craft.js'
import {addressKey} from './trades.js'
import {datum} from './relief.js'
import {distance} from './survey.js'
import {fieldUV,groundXZ,parcel} from './tilth.js'
import {pageLots,span} from './compounds.js'

// No surveyed road reaches this sector. Follow the old tilth, including
// its double shear. For j = 11 mod 23 the i term in the crop hash vanishes:
// the entire strip is fallow (crop 3). Shorter side plots widen the groves
// where the adjoining field is also empty. These are planting envelopes,
// not new parcels or surveyed road lengths.
// Surveyed offsets and half widths, keyed by the two alternating sets of
// strips and their neighbours. Leave a margin before the planted furrows.
const beds={
  33:[13.5,16],34:[15.5,9.4],35:[11,10],
  10:[13.8,8.8],11:[12.6,14],12:[15,12]
}
export const mulberryPlots=[
  // field row, start and end along the furrow, husbandry
  [-104,-5750,-5520,'row'],[-104,-5504,-5364,'grove'],[-105,-5493,-5439,'grove'],
  [-104,-5194,-4980,'row'],[-104,-4910,-4812,'grove'],[-103,-4855,-4808,'grove'],
  [-81,-5540,-5394,'row'],[-81,-5304,-5184,'grove'],[-80,-5231,-5142,'grove'],
  [-81,-5174,-5010,'row'],[-82,-5159,-5075,'grove'],[-81,-4780,-4630,'row'],
  [-58,-5340,-5120,'row'],[-59,-5155,-5103,'grove'],[-58,-5106,-4980,'grove'],
  [-58,-4850,-4660,'row'],[-58,-4590,-4470,'grove'],[-57,-4528,-4469,'grove'],
  [-35,-5204,-5056,'grove'],[-36,-5165,-5108,'grove'],[-35,-4930,-4770,'row'],
  [-34,-4903,-4810,'grove'],[-35,-4758,-4604,'grove'],[-35,-4508,-4324,'row'],
  [-12,-5015,-4815,'row'],[-12,-4710,-4608,'row'],[-12,-4600,-4510,'grove'],
  [-12,-4502,-4458,'row'],[-11,-4509,-4479,'grove'],[-12,-4450,-4382,'grove'],
  [-13,-4447,-4394,'grove'],[-12,-4304,-4124,'row'],[-11,-4186,-4100,'grove'],
  [11,-4850,-4600,'row'],[11,-4576,-4438,'grove'],[12,-4578,-4485,'grove'],
  [11,-4420,-4224,'row'],[10,-4471,-4379,'grove']
].map(([j,start,end,kind])=>{
  const [centre,half]=beds[(j%46+46)%46]
  const v=27*j+centre
  return {id:j+'/'+start,j,start,end,kind,v,half}
})

// Climb between the cut heads, turn out onto the southern spur at the
// crest, then take the longer way round the north stand to look back.
const stops=[
  [-4718,-309,.08],[-4698,-309,.1],[-4677,-309,.13],[-4657,-309,.08],
  [-4636,-309,.1],[-4614,-309,.14,.6],[-4592,-309,.19],[-4573,-309,.12],
  [-4554,-309,.14],[-4536,-309,.16],[-4516,-309,.06],[-4502,-309,.08],
  [-4502,-293,.03],[-4502,-280,-.09,1],[-4482,-280,.08],[-4482,-294,.13],
  [-4482,-309,.16],[-4461,-309,.03,.65],[-4437,-309,.12],[-4437,-323,.16],
  [-4437,-339,.19],[-4420,-339,.09],[-4403,-339,.07,.8],[-4403,-324,.11],
  [-4403,-309,.04],[-4381,-309,.03],[-4365,-309,.14,1]
]
export const mulberryWalk={name:'西郊循垄穿桑林',path:stops.map(([u,v,pitch,wait],i)=>{
  const [a,b]=stops[i+1]??stops[i-2]
  return [...groundXZ(u,v),...groundXZ(a,b),pitch,0,wait??0]
})}
const legs=mulberryWalk.path.slice(1).map(([x,z],i)=>[...mulberryWalk.path[i].slice(0,2),x,z])

export const mulberryForms={
  row:{stem:1.65,radius:.23,reach:1.04,rise:1.36,arms:5},
  veteran:{stem:2.74,radius:.34,reach:1.56,rise:2.01,arms:6},
  young:{stem:1.38,radius:.096,reach:.69,rise:1.17,arms:4},
  scrub:{stem:0,radius:.033,reach:.39,rise:.39,arms:5}
}

// Small, temporary survey index. Read adjacent pages as well as the home
// page, without inserting these distant lots into the live streaming cache.
function survey(){
  const pages=new Map()
  return (x,z,tree)=>{
    for(let i=Math.floor((x-23)/span);i<=Math.floor((x+23)/span);i++)
      for(let j=Math.floor((z-23)/span);j<=Math.floor((z+23)/span);j++){
        const key=i*1024+j
        if(!pages.has(key)){
          const local=[]
          for(const o of pageLots(i,j)){
            local.push(o)
            for(const p of [o.yard,o.stoops,o.stand?.parts])if(p)local.push(...p)
          }
          pages.set(key,local)
        }
        for(const o of pages.get(key)){
          const pad=o.type<0?(tree?7.6:2.2):Math.hypot(o.w,o.d)+(tree?7:4)
          if((x-o.x)**2+(z-o.z)**2<pad*pad)return false
        }
      }
    return true
  }
}

export function mulberryPlanting(){
  const plants=[],clear=survey(),cells=new Map()
  function place(plot,id,u,v,form){
    const [x,z]=groundXZ(u,v),spec=mulberryForms[form],tree=!!spec?.stem
    const buffer=tree?3.1:1.15
    if(x< -4815||z< -4345||x> -3785||z> -805||parcel(u,v).crop>=4)return
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      if(parcel(...fieldUV(x+buffer*Math.cos(a),z+buffer*Math.sin(a))).crop>=4)return
    }
    if(plot.j>=-13&&plot.j<=-11&&legs.some(l=>distance(x,z,l)<(tree?3.65:2.4)))return
    if(!clear(x,z,tree))return
    const a=Math.floor(x/5),b=Math.floor(z/5)
    for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
      const group=cells.get(i*2048+j)
      if(group)for(const o of group){
        const gap=tree?3.62:o.contact?1.39:form==='scrub'&&o.form==='scrub'?1.23:.62
        if((o.x-x)**2+(o.z-z)**2<gap*gap)return
      }
    }
    const r=rng(addressKey(u,v))
    const width=.82+r()*.31,height=width*(.9+r()*.24)
    const plant={id:plot.id+'/'+id,plot:plot.id,x,z,y:datum(x,z),form,width,height,
      yaw:r()*Math.PI*2,tone:.79+r()*.39}
    if(tree){
      const w=spec.radius*width
      plant.contact={id:plant.id,x,z,w,d:w,min:0,h:spec.stem*height}
    }
    const key=a*2048+b
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(plant)
    plants.push(plant)
  }
  for(const plot of mulberryPlots){
    const {start,end,v,half,kind}=plot,managed=kind==='row'
    const pitch=managed?5.15:4.55
    const ridge=plot.j===-12&&start>=-4710&&end<=-4382
    const rows=ridge?[-4.9,4.3]:half>10?[-10,-4,4,10]:[-6.6,-2.15,2.15,6.6]
    for(const row of rows)for(let k=0;k*pitch<end-start-5;k++){
      const u=start+3+k*pitch,r=rng(addressKey(u,v+row))
      const fringe=Math.min(end-u,u-start)<10
      const gap=Math.sin(u*.107+v)+Math.sin(u*.061+row*.38)
      if(r()<(managed?.048:.28+.21*gap)+(fringe?.18:0))continue
      const form=r()<(fringe?.61:managed?.13:.27)?'young':managed?'row':'veteran'
      const spread=managed?.66:2.85
      place(plot,row+'/'+k,u+spread*(r()-.5),v+row+spread*(r()-.5),form)
    }
  }
  // Broken skirts of multistem scrub and bent grass on the light side.
  // Complete the tree pass first so undergrowth never evicts a trunk.
  for(const plot of mulberryPlots)for(const side of [-1,1]){
    const {start,end,v,half}=plot
    for(let k=0;k*5<end-start-6;k++){
      const u=start+3+k*5,r=rng(addressKey(u,v+side*half))
      if(r()<.41+.23*Math.sin(u*.154+side))continue
      for(let i=0;i<5;i++)place(plot,'edge/'+side+'/'+k+'/'+i,u+5*(r()-.5),
        v+side*(half-3.1*r()),i<2?'scrub':'grass')
    }
  }
  return plants
}
