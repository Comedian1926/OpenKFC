import {homeCourt} from './homeCourts.js'
import {yardShop} from './yardPassage.js'
import {openGallery} from './tradeGallery.js'
import {yawOf,facing,flat} from './bearing.js'
import {meshWriter} from '../architecture/mesh.js'
import {addressKey,shopTypes} from './trades.js'

const ash=0x49413a,ink=0x38221a,elm=0x81472b,honey=0xbf8a4c
const woods=[0x885236,0x723126,0x4e3b30,0x76452a]
const tiles=[0x746e60,0x566061,0x82776a,0x515956]
const names=['悬板','起翘','叠涩','斜撑']

export function craftAt(lot){
  const k=lot.edgeOrigin?.key??lot.northOrigin?.key??addressKey(lot.x,lot.z)
  return {hood:k%4,rail:(k>>>6)%3,sash:(k>>>10)%3,
    shutter:(k>>>16)&1}
}

// All coordinates are relative to the actual door centre at the front wall.
// Both the coarse silhouette and the finish layer share the same pitched curve.
export function doorway(art,id,fine){
  const m=meshWriter(art,fine?202+id:null)
  const wood=woods[id],tile=tiles[id],a=[1.37,1.57,1.31,1.47][id]
  const depth=[.79,1.06,.67,.95][id],lift=[.024,.228,.066,.13][id]
  const spring=x=>2.748+lift*(x/a)**4
  const at=(x,t,h=0)=>[x,spring(x)+t*(3.225-spring(x))+h,depth*(1-t)]
  if(!fine){
    for(let j=0;j<8;j++){
      const x=a*(j/4-1),b=x+a/4
      m.quad('tiles',tile,at(x,0),at(b,0),at(b,1),at(x,1),[j*.36,0,(j+1)*.36,.89])
      m.quad('wood',ink,at(b,0,-.068),at(x,0,-.068),at(x,1,-.068),at(b,1,-.068))
      m.beam(at(x,0,-.075),at(b,0,-.075),.113,.127,wood,'wood',true)
    }
    for(const sign of [-1,1]){
      const x=sign*1.012
      m.box(x,1.383,.145,.154,2.55,.191,wood)
      m.beam([x,2.23,.18],at(x,.16,-.09),.129,.125,wood,'wood',true)
      m.beam(at(sign*a,0,-.045),at(sign*a,1,-.045),.092,.119,ink,'wood',true)
    }
    m.box(0,2.551,.239,2.34,.151,.186,wood)
    if(id===2)for(let j=0;j<3;j++)m.box(0,2.686+.12*j,.233+.065*j,2.34+.09*j,.12,.38+.12*j,ash)
  }else{
    // Individually rolled tile ends. Use an open half-barrel and dark soffit.
    const n=Math.round(a*9)
    for(let j=-n;j<=n;j++){
      const x=j*(a-.043)/n
      const lip=.014*Math.sin(j*6.9+id)
      for(let k=0;k<4;k++){
        const pt=(u,t)=>{
          const v=at(x-.047*Math.cos(u*.785398),t,.009+.043*Math.sin(u*.785398))
          if(!t)v[2]+=.054+lip
          return v
        }
        m.quad('tiles',j%4===0?0x777667:tile,pt(k,0),pt(k+1,0),pt(k+1,1),pt(k,1),[k*.078,0,(k+1)*.078,.74])
        m.quad('tiles',ash,pt(k+1,0),pt(k,0),[x,spring(x),depth+.054+lip],[x,spring(x),depth+.054+lip])
      }
      if(j%2===0)m.beam(at(x,0,-.132),at(x,1,-.125),.082,.081,elm,'wood',true)
    }
    for(const s of [-1,1]){
      const x=s*1.012
      m.box(x,.253,.169,.273,.339,.267,0x807568,'stone')
      m.box(x,.438,.169,.296,.054,.308,0x60574c,'stone')
      for(let j=0;j<3;j++)m.box(x,2.31+j*.109,.26+.06*j,.222+.086*j,.091,.25+.18*j,j===1?honey:wood)
      if(id===1||id===3){
        // Stepped cloud spandrels nested inside the diagonal arm.
        for(let j=0;j<5;j++)m.box(s*(.98-.038*j),2.026+j*.091,.247,.081+j*.082,.102,.088,j===4?elm:wood)
        m.lathe(x,2.236,depth-.158,[[.023,0],[.069,.06],[.035,.16],[.085,.205],[.067,.293],[.062,.401]],wood,'wood',8)
      }
      for(let j=0;j<2;j++)m.box(s*(.28+j*.39),2.56,.351,.095,.096,.093,honey)
    }
    for(const y of [2.489,2.614])m.box(0,y,.341,2.33,.018,.02,honey)
    if(id===0||id===3){
      const n=id?13:9
      for(let j=0;j<n;j++){
        const x=1.6*((j+.5)/n-.5),h=.095+(id?.041:.106)*Math.abs(Math.sin((j+1)*Math.PI/(n+1)))
        m.box(x,2.63-h/2,depth-.048,1.6/n-.008,h,.067,wood)
      }
    }
  }
  return m.finish((fine?'门罩细作·':'门罩·')+names[id])
}

// A 10 m module follows the width of the existing gallery deck. Four bays
// anchor the projecting brackets and their rail, leaving the sign below clear.
export function gallery(art,id,fine){
  const m=meshWriter(art),wood=woods[id],z=.77
  if(!fine){
    for(let j=-2;j<=2;j++){
      const x=j*2.46
      m.box(x,4.526,z,.129,.948,.132,wood)
      m.box(x,3.952,.459,.147,.146,.91,ink)
      if(id!==2||Math.abs(j)===2){
        m.box(x,5.54,.65,.143,2.906,.154,wood)
        m.box(x,6.93,.358,.192,.181,.814,wood)
        m.beam([x,6.39,.65],[x+(j===2?-.61:.61),6.887,.65],.105,.123,wood)
      }
    }
    m.box(0,4.19,z,9.93,.154,.099,wood)
    m.box(0,6.934,.65,10.01,.198,.196,wood)
    if(id===1||id===0){
      for(let k=0;k<8;k++){
        const a=-5.08+1.27*k,b=a+1.27
        const tip=x=>[x,6.78+.213*(x/5.08)**4,1.047]
        m.quad('tiles',tiles[id],tip(a),tip(b),[b,7.179,0],[a,7.179,0],[k*.58,0,(k+1)*.58,.83])
        m.beam(tip(a),tip(b),.094,.122,ink)
      }
    }
  }else{
    for(let j=-2;j<=2;j++)m.box(j*2.46,5.008,z,.16,.059,.16,elm)
    for(let j=0;j<4;j++){
      const x=(j-1.5)*2.46
      if(id===0){
        for(let i=-2;i<=2;i++)m.box(x+i*.465,4.551,z,.063,.615,.069,wood)
        m.box(x,4.627,z,2.4,.048,.081,honey)
      }else{
        for(let k of [-1,1]){
          const q=x+k*.615
          const p=[[q-.565,4.536,z],[q,4.795,z],[q+.565,4.536,z],[q,4.264,z]]
          for(let i=0;i<4;i++)m.beam(p[i],p[(i+1)%4],.061,.06,wood)
          if(id===1)for(let s of [-1,1])m.box(q+s*.276,4.534,z,.04,.55,.065,elm)
          m.box(q,4.541,z,.07,.535,.074,id===2?wood:honey)
        }
        m.box(x,4.231,z+.057,2.4,.024,.027,honey)
      }
      if(id!==2)for(const s of [-1,1]){
        const q=x+1.08*s
        m.beam([q,6.331,.654],[q-.54*s,6.853,.654],.081,.082,elm)
        for(let k=0;k<3;k++)m.box(q-s*.06*k,6.588+.108*k,.66,.188+k*.14,.076,.173,wood)
      }
      if((id===1&&j%3===0)||(id===2&&j===1)){
        const drop=j===0?1.441:1.118
        m.panel('reed',x,6.84-drop/2,.574,2.207,drop,0xb69967,[0,0,1,drop*.61])
        m.box(x,6.84-drop,.582,2.273,.073,.074,elm)
        for(const s of [-1,1])m.box(x+s*.879,6.84-drop/2,.591,.031,drop,.032,ink)
      }
    }
  }
  return m.finish((fine?'廊栏细作·':'楼廊·')+['直棂','菱锦','疏栏'][id])
}

// Normalised to a one-metre aperture. The projecting side stays within
// the rain hood. A visible cheek on each leaf gives the shutter depth.
export function casement(art,id){
  const m=meshWriter(art),wood=woods[id]
  for(const s of [-1,1]){
    m.box(.537*s,0,.162,.041,1.11,.08,wood)
    m.box(0,.53*s,.172,1.114,.064,.106,wood)
    if(id===0){
      m.box(.524*s,-.614,.112,.063,.116,.21,ink)
      m.box(.217*s,0,.177,.039,1.03,.044,wood)
      m.box(0,.374*s,.18,.964,.039,.051,wood)
      for(let k of [-1,1])m.beam([0,.241*k,.195],[s*.217,0,.195],.034,.027,elm)
      for(let k of [-1,1])m.beam([.217*s,0,.185],[.505*s,.481*k,.185],.032,.029,elm)
    }
    if(id===1){
      const pt=(t,v,offset=0)=>[s*(.507-.241*t),v,.174+.426*t+offset]
      const plank=(u,v,y,h,c,off)=>m.quad('wood',c,pt(u,y,off),pt(v,y,off),pt(v,y+h,off),pt(u,y+h,off),[0,0,.51,1])
      for(let k=0;k<4;k++){
        plank(k*.25,(k+1)*.25,-.485,.97,k%2?elm:wood,0)
        plank((k+1)*.25,k*.25,-.485,.97,wood,.028)
      }
      for(let y of [-.42,.02,.426])m.beam(pt(0,y,.03),pt(1,y,.03),.042,.071,ink,'wood',true)
      for(let t of [0,1])m.beam(pt(t,-.49,.014),pt(t,.49,.014),.043,.052,wood,'wood',true)
      for(const y of [-.29,.29])m.box(.5*s,y,.198,.069,.092,.053,ash)
    }
    if(id===2){
      m.beam([s*.47,-.127,.178],[s*.47,.125,.653],.045,.042,wood,'wood',true)
      m.beam([s*.499,.106,.674],[s*.499,.497,.17],.044,.058,ink)
    }
  }
  if(id===2){
    m.quad('reed',0xb9935f,[-.495,.112,.676],[.495,.112,.676],[.495,.508,.164],[-.495,.508,.164])
    m.box(0,.1,.674,1.043,.064,.068,wood)
    for(let j=-2;j<=2;j++)m.beam([.168*j,.126,.676],[.168*j,.523,.17],.019,.019,ink)
  }
  m.box(0,-.55,.199,1.16,.056,.183,elm)
  return m.finish('窗扇·'+['花棂','支扉','挑帘'][id])
}

// Reconstruct the openings used by architecture.distant, including the
// inward shop counter. The front and returns must agree on all four sides.
export function openings(type,forms,visit){
  const [w,d,f]=forms[type],seed=type%3,shop=shopTypes.has(type)
  for(let face=0;face<4;face++){
    const span=face%2?d:w,z=(face%2?w:d)/2
    const bays=span>8?3:2,pitch=span/bays
    for(let j=0;j<f;j++){
      if(shop&&!face&&!j)continue
      for(let k=0;k<bays;k++){
        const x=(k-(bays-1)/2)*pitch,variant=(seed+2*k+face+j)%3
        if(!face&&!j&&k===seed%bays)visit('door',face,x,0,z,1,1,k)
        else if(face%2===0||variant!==1){
          const small=variant===2
          if(face===1+seed%3&&!j&&k===(seed+1)%bays)continue
          visit('sash',face,x,4*j+(small?2.09:1.882),z,small?1.12:pitch*.65,small?.88:1.49,k)
        }
      }
    }
  }
}

const placements=new WeakMap()
export function frontagePlan(lot,forms){
  // The oven has a bespoke one-storey front and no upper rails.
  if(lot.roof?.rowStyle!==undefined||lot.house==='oven'||lot.type===5&&homeCourt(lot,forms[5])?.elevation)return []
  if(placements.has(lot))return placements.get(lot)
  const [w,d,f]=forms[lot.type],{hood,rail,sash,shutter}=craftAt(lot)
  const list=[]
  const gallery=openGallery(lot),rear=yardShop(lot),lastBay=w>8?2:1
  if(f>=2&&!gallery)list.push({part:'rail',face:0,x:0,y:0,z:d/2,w:w/10,h:1,id:rail})
  openings(lot.type,forms,(part,face,x,y,z,w,h,k)=>{
    if(rear&&face===2&&y<4&&k===lastBay)return
    if(part==='door'){
      if(f>1||lot.type===6)return
      list.push({part,face,x,y,z,w,h,id:hood})
    }else{
      if(!face&&y>4&&(gallery||rail!==2))return
      if(face!==0&&(k+face+shutter)%3!==0)return
      list.push({part,face,x,y,z,w,h,id:(sash+k+face)%3})
    }
  })
  placements.set(lot,list)
  return list
}

// Transform the body into the local wall frame. Empty space beneath a
// projecting hood or gallery is traversable. Camera probes use the same test.
export function frontageHeight(lot,forms,x,z,head,radius){
  let top=0
  const [c,s]=lot.axis??flat
  const dx=(x-lot.x)*c+(z-lot.z)*s,dz=(z-lot.z)*c-(x-lot.x)*s
  for(const p of frontagePlan(lot,forms)){
    const a=(p.face+lot.side)%4
    const u=Math.abs((a===0?dx:a===1?-dz:a===2?-dx:dz)-p.x)
    const v=(a===0?dz:a===1?dx:a===2?-dz:-dx)-p.z
    if(v< -radius)continue
    if(p.part==='door'){
      if(v<.33+radius&&Math.abs(u-1.012)<.135+radius)top=Math.max(top,2.58)
      if(head>=2.38&&u<radius+[1.42,1.62,1.36,1.52][p.id]&&v<radius+[.86,1.13,.74,1.02][p.id])
        top=Math.max(top,3.27-.47*v)
    }else if(p.part==='rail'){
      if(head<3.88||u>5.09*p.w+radius)continue
      if(v<.91+radius)top=Math.max(top,4.1)
      if(Math.abs(v-.77)<.084+radius)top=Math.max(top,5.04)
      const post=p.id===2?4.92:2.46*Math.round(u/(2.46*p.w))
      if(Math.abs(u-post*p.w)<.08*p.w+radius&&Math.abs(v-.65)<.08+radius)
        top=Math.max(top,7.03)
      if(head>=6.71&&v<(p.id===2?.77:1.09)+radius)top=Math.max(top,7.18)
    }else if(u<p.w*.58+radius){
      if(head>=p.y-p.h*.59&&v<.29+radius)top=Math.max(top,p.y+.56*p.h)
      if(p.id===1&&head>=p.y-p.h*.49&&v<.64+radius&&u>.23*p.w-radius)
        top=Math.max(top,p.y+.49*p.h)
      if(p.id===2&&head>=p.y+.06*p.h&&v<.71+radius)
        top=Math.max(top,p.y+.54*p.h)
    }
  }
  return top
}

export function joineryKits(art,forms,batch){
  const kit=(count,fn,n)=>Array.from({length:count},(_,i)=>batch(fn(art,i),n,true))
  const doors=kit(4,doorway,224),rails=kit(3,gallery,256)
  const carvings=kit(4,(a,i)=>doorway(a,i,true),96)
  const screens=kit(3,(a,i)=>gallery(a,i,true),96)
  const sashes=kit(3,casement,512)
  return function dress(lot,dist,low,t,place,tint){
    // A row house already carries its own joinery. Its current transform
    // includes the setback, while lot.x and lot.z are the original parcel.
    // An empty dress pass must not move the attic, eaves or contact shadow.
    const mounts=frontagePlan(lot,forms)
    if(!mounts.length)return
    const {x,z}=lot
    // A short lateral offset along a bay rotates with the building, not the camera.
    function mount(turn,u,y,v,sx=1,sy=1){
      const [c,s]=facing(lot,turn)
      t.position.set(x+c*u+s*v,y,z-s*u+c*v)
      t.rotation.y=yawOf(lot,turn)
      t.scale.set(sx,sy,1)
      t.updateMatrix()
    }
    for(const {part,face,x:u,y,z:v,w,h,id} of mounts){
      if(part==='sash'&&dist>=(low?19:32))continue
      mount(face,u,y,v,w,h)
      if(part==='rail'){
        place(rails[id],tint)
        if(dist<(low?25:45))place(screens[id],tint)
      }else if(part==='door'){
        place(doors[id],tint)
        if(dist<(low?21:35))place(carvings[id],tint)
      }else place(sashes[id],tint)
    }
    t.rotation.y=yawOf(lot)
    t.position.set(x,0,z)
    t.scale.setScalar(1)
  }
}
