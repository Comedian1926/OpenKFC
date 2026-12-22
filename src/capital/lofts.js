import {railPattern} from '../architecture/joinery.js'
import {roomPanel} from '../lighting/rooms.js'
import {meshWriter} from '../architecture/mesh.js'
import {halfWidth as w,halfDepth as d,loftForms,ledge,loftHeight,lowerPitch} from './roofPlan.js'

const red=0x913c26,ink=0x412922,elm=0x713c29,gold=0xbf9657

// The outer posts stand on the sill. Recessing the paper windows behind
// them creates real parallax across the open gallery.
function gallery(m,x,z,n,fine){
  const bay=2*x/n,r=z+.024
  m.box(0,.909,z-.305,x*2+.17,.11,.84,ink)
  m.box(0,2.494,r,x*2+.29,.19,.19,red)
  m.box(0,1.545,r,x*2+.1,.076,.095,red)
  if(fine){
    m.box(0,.948,r+.083,x*2+.17,.046,.069,red)
    m.box(0,2.464,r+.102,x*2+.29,.037,.026,gold)
    m.panel('beamPaint',0,2.52,r+.099,x*2,.067,0x91aa87,[0,0,n,.48])
  }
  for(let i=0;i<=n;i++){
    const u=-x+i*bay
    // The next face owns the other corner column.
    if(i<n)m.box(u,1.702,z,.128,1.61,.128,red)
    if(!fine)continue
    if(i<n){
      m.box(u,1.017,z,.174,.166,.174,0x958571,'stone')
      m.box(u,2.29,z,.208,.145,.215,elm)
      m.box(u,2.385,z+.067,.387,.083,.352,red)
      m.box(u,2.454,z+.121,.187,.088,.475,0x405c51)
    }
    if(i===n)continue
    const a=u+.057,b=u+bay-.057,k=(a+b)/2
    m.box(k,1.12,r,b-a,.068,.068,red)
    m.box(k,1.47,r,b-a,.036,.072,gold)
    railPattern(m,k,.803,r+.004,bay,i%2===0)
    for(const sign of [-1,1]){
      const p=k+sign*bay*.25
      m.box(p,1.30,r,.046,.37,.05,red)
      m.box(p,1.386,r,.081,.046,.077,0xb38d59)
      m.beam([p,2.39,r],[k+sign*bay*.46,2.141,r],.082,.095,elm)
    }
  }
}
function clerestory(m,x,z,n,fine){
  m.box(0,1.044,z+.069,x*2+.14,.235,.18,0xb29473,'lime')
  m.box(0,2.419,z+.081,x*2+.213,.197,.22,ink)
  m.box(0,1.203,z+.095,x*2+.238,.115,.251,elm)
  if(!fine)return
  const span=x*2/n
  for(let i=0;i<n;i++){
    const a=-x+i*span
    m.box(a,1.76,z+.038,.162,1.27,.16,ink)
    for(let j=0;j<3;j++){
      const b=a+span*(j+.5)/3
      m.beam([b,1.3,z+.066],[b,2.35,z+.066],.07,.064,elm)
    }
    m.box(a+span/2,1.78,z+.075,span,.087,.091,elm)
    for(const sign of [-1,1]){
      const b=a+span*(.5+.41*sign)
      m.beam([b,2.051,z+.117],[b-.31*sign,2.306,z+.117],.075,.073,elm)
    }
  }
}

// A single quadrilateral ring continues underneath the smaller upper roof.
// Each hip shares its endpoints with the adjacent face, including the lift.
export function loftModel(art,fine,style=0){
  const m=meshWriter(art),{ix,iz,name}=loftForms[style]
  const rows=fine?4:1,columns=fine?14:4
  for(let side=0;side<4;side++){
    m.face(side)
    const a=side%2?d:w,b=side%2?w:d
    const sx=side%2?iz:ix,sz=side%2?ix:iz
    const at=(u,t,h=0)=>{
      return [a*u*(1-(1-sx)*t),lowerPitch(t,u)+h,b*(1-(1-sz)*t)]
    }
    for(let i=0;i<columns;i++){
      const l=2*i/columns-1,r=2*(i+1)/columns-1
      for(let j=0;j<rows;j++){
        const t=j/rows,v=(j+1)/rows
        const p=at(l,t),q=at(r,t),s=at(r,v),e=at(l,v)
        const uv=(p,t)=>[p[0]/1.92,b*(1-sz)*t/1.92]
        m.quad('tiles',[0x707574,0x647674,0x837767][style],p,q,s,e,[...uv(p,t),...uv(q,t),...uv(s,v),...uv(e,v)])
      }
      m.quad('wood',ink,at(l,0,-.17),at(r,0,-.17),at(r,0),at(l,0))
      const under=u=>[u*a*.82,-.14,b*.82]
      m.quad('wood',ink,at(r,0,-.17),at(l,0,-.17),under(l),under(r))
      if(fine){
        m.beam(at(l,0,-.13),at(r,0,-.13),.13,.091,elm)
        if(i===0)for(let j=0;j<rows;j++)m.beam(at(1,j/rows,.029),at(1,(j+1)/rows,.029),.14,.11,0x92836c,'tiles',true)
      }
    }
    const recess=style===1?.61:0,x=a*sx-recess,z=b*sz-recess,n=side%2?3:5,span=2*x/n
    if(style===1)gallery(m,a*sx,b*sz,n,fine)
    if(style===2)clerestory(m,x,z,n,fine)
    m.panel('wood',0,(loftHeight+ledge)/2,z,2*x,loftHeight-ledge+.04,ink)
    for(let i=0;i<n;i++){
      const u=-x+(i+.5)*span
      roomPanel(m,{id:36+side*5+i,x:u,y:1.73,w:span-.27,h:1.07,row:i%3},z+.014,i%2?0xad9370:0xe1ba80)
      if(fine){
        m.box(u,1.73,z+.05,.054,1.09,.066,ink)
        m.box(u,2.08,z+.044,span-.25,.054,.064,elm)
      }
    }
    if(fine){
      for(const y of [1.09,2.37,2.54])m.box(0,y,z+.05,2*x+.19,.152,.19,y===2.37?ink:elm)
      for(let i=0;i<=n;i++){
        const u=-x+i*span
        m.box(u,1.68,z+.053,.17,1.69,.15,elm)
        m.box(u,2.36,z+.215,.23,.147,.39,0x98613a)
        m.box(u,2.48,z+.286,.47,.104,.26,ink)
      }
    }
  }
  m.face(0)
  // Seal both soffits. The underlying wall plate can be seen from street level.
  m.box(0,-.136,0,2*w*.83,.082,2*d*.83,ink)
  m.box(0,loftHeight-.064,0,2*w*ix+.4,.13,2*d*iz+.4,ink)
  return m.finish((fine?'重檐·阁窗':'重檐·远楼')+'·'+name)
}
