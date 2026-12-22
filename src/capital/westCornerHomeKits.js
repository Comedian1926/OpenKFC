import {meshWriter} from '../architecture/mesh.js'
import {roomAt,roomPanel} from '../lighting/rooms.js'
import {rise,threshold,homeEntry} from './familyRooms.js'
import {cornerForm} from './westCornerHome.js'
import {cornerStructure} from './westCornerHomeRooms.js'

const ink=0x432d24,oak=0x77432b,elm=0x9d6c43,lime=0xd7c5a4
const [width,depth]=cornerForm,signs=[-1,1],upper=threshold+rise

// Cut the jambs and paper apertures through both faces. Side walls stop
// at the returns. Keep the same paper slots as the two ward light bands.
function elevations(m,eave,fine){
  for(let face=0;face<4;face++){
    const span=face%2?depth:width,half=span/2-(face%2?.16:0)
    const z=(face%2?width:depth)/2
    m.face(face)
    function fill(l,r,a,b){
      if(r>l&&b>a)m.box((l+r)/2,(a+b)/2,z-.08,r-l,b-a,.16,lime,'lime')
    }
    for(let j=0;j<2;j++){
      const lo=j?upper:threshold,hi=j?eave-.15:upper
      let left=-half
      for(let k=0;k<2;k++){
        const pane=roomAt(span,0,face,j,k,false)
        if(!pane){
          if(face||j||k)continue
          const x=homeEntry(15,width)
          fill(left,x-.86,lo,hi)
          fill(x-.86,x+.86,2.44,hi)
          left=x+.86
          continue
        }
        const {x,y,w,h}=pane
        fill(left,x-w/2,lo,hi)
        fill(x-w/2,x+w/2,lo,y-h/2)
        fill(x-w/2,x+w/2,y+h/2,hi)
        left=x+w/2
        roomPanel(m,pane,z-.045)
        m.face((face+2)%4)
        roomPanel(m,{...pane,x:-x},-z+.053)
        m.face(face)
        if(!fine)continue
        for(const s of signs){
          m.box(x,y+s*h/2,z-.072,w+.11,.081,.207,ink)
          m.box(x+s*w/2,y,z-.072,.079,h,.201,oak)
        }
        for(let n=-2;n<=2;n++)m.box(x+n*w/6,y,z-.073,.032,h,.149,oak)
        m.box(x,y+.19*h,z-.073,w,.039,.171,ink)
      }
      fill(left,half,lo,hi)
    }
    for(const y of [upper-.11,eave-.19])m.box(0,y,z+.018,2*half,.19,.106,ink)
    if(face%2)continue
    for(const x of [.085-width/2,0,width/2-.085]){
      m.box(x,eave/2,z+.038,.162,eave,.129,oak)
      if(!fine)continue
      m.box(x,.22,z+.051,.221,.44,.203,0x827569,'stone')
      for(const y of [upper-.34,eave-.42])m.box(x,y,z+.068,.38,.156,.174,elm)
    }
  }
  m.face(0)
}

export function cornerModel(art,eave,fine){
  const m=meshWriter(art)
  elevations(m,eave,fine)
  cornerStructure(eave,(kind,x,z,w,d,lo,hi)=>{
    const y=(lo+hi)/2
    if(kind==='plinth')m.box(x,y,z,w,hi-lo,d,0x88786a,'stone')
    if(kind==='hood'){
      m.beam([x,lo+.065,z+d/2],[x,hi-.06,z-d/2],w,.12,0x626566,'tiles',true)
      m.box(x,lo,z+d/2,w,.096,.104,ink)
      if(fine)for(const s of signs){
        m.box(x+s*.928,1.31,z-.24,.152,2.48,.18,ink)
        m.beam([x+s*.928,2.37,z-.24],[x+s*.928,lo,z+.23],.11,.12,oak)
      }
    }
    if(kind==='lintel')m.box(x,lo+.09,z+.067,w+.36,.18,.248,oak)
    if(!fine)return
    if(kind==='ceiling'||kind==='landing'||kind==='floor'||kind==='step'||kind==='leaf')
      m.box(x,y,z,w,hi-lo,d,kind==='step'?elm:oak)
    if(kind==='lamp'){
      const base=lo+.3
      m.box(x,(base+.25+hi)/2,z,.036,hi-base-.25,.036,ink)
      m.lathe(x,base-.26,z,[[.12,0],[.165,.08],[.165,.44],[.12,.52]],0xf4b45e,'lantern',8)
      for(const s of signs)m.box(x,base+s*.26,z,.32,.065,.32,ink)
    }
    if(kind==='step')m.box(x-w/2+.016,hi-.023,z,.061,.044,d+.012,ink)
    if(kind==='leaf')for(const h of [.34,1.04,2.21])m.box(x,h,z,.117,.079,d,ink)
    if(kind==='screen'){
      for(let i=0;i<=14;i++){
        const u=w*(i/14-.5)
        m.box(u,y,z,.066,hi-lo,d,oak)
      }
      for(const h of [lo+.26,upper-.12,upper+.29,hi-.05])m.box(x,h,z,w+.07,.1,.112,ink)
      m.beam([-w/2,lo+.99,z],[w/2,hi,z],.112,.091,ink,'wood',true)
    }
  })
  if(fine)for(const h of [upper-.18,eave-.15]){
    for(const u of [-2.35,0,2.35])m.box(u,h-.092,.58,.143,.184,2.12,ink)
    m.box(0,h-.083,1.47,width-.32,.166,.17,elm)
  }
  return m.finish('西街偏梯宅'+(fine?'':'·远'))
}

export function cornerKits(art,eave,batch){
  return {near:batch(cornerModel(art,eave,true),1,true),far:batch(cornerModel(art,eave,false),1,false)}
}
