import {flagstone} from './rowPaving.js'
import {rowDrips} from './rowDrips.js'
import {lowPitch,pitchLevel} from './rowPitch.js'
import {plasterBox} from './southwestWash.js'
import {meshWriter} from '../architecture/mesh.js'
import {streetShell} from './rowHouses.js'
import {rowFacade} from './rowFacades.js'
import {rowPorchArt} from './rowPorches.js'
import {laneTimber,porchKnee} from './laneTimber.js'
import {laneFacade} from './laneFacades.js'
import {lanePorchArt} from './lanePorchFrames.js'
import {kitchenBays} from './kitchenBays.js'
import {hallBays} from './hallBays.js'
import {upperBays} from './upperBays.js'
import {cottageBays} from './cottageBays.js'
import {sideShutters} from './sideShutters.js'
import {homeInside,threshold} from './familyRooms.js'

const ink=0x503121,oak=0x785237,elm=0x966843,grey=0x817568
const signs=[-1,1]

// The beam sits in two brackets above the opening. A shorter cord on
// one side lifts the bound hem, with the slack between the cords kept.
function blind(m,{x,w,top,drop,side},z,fine){
  const n=fine?8:3,left=x-w*.5
  const foot=t=>[left+t*w,top-drop+side*.077*(t-.5)-.039*Math.sin(t*Math.PI),
    z+.182+.023*Math.sin(t*Math.PI)]
  m.box(x,top+.019,z+.11,w+.131,.079,.172,ink)
  for(const s of signs)m.box(x+s*(w*.5-.068),top-.048,z+.076,.066,.135,.137,oak)
  for(let j=0;j<n;j++){
    const a=j/n,b=(j+1)/n,A=foot(a),B=foot(b)
    const C=[B[0],top,z+.123],D=[A[0],top,z+.123]
    const tint=side>0?0xe1ceae:0xfbf1de
    m.quad('reed',tint,A,B,C,D,[a,0,b,1])
    m.quad('reed',tint,D,C,B,A,[a,1,b,0],.74)
    m.beam(A,B,.086,.095,0x9a6537,'wood',j===0||j===n-1)
  }
  if(!fine)return
  for(const t of [.096,.88]){
    const [u,y,v]=foot(t)
    m.beam([u,top,z+.147],[u,y,v+.045],.014,.019,ink)
    m.box(u,y,v,.039,.1,.092,oak)
    if(side*(t-.5)>0){
      m.beam([u,y-.045,v],[u-.008,y-.116,v+.009],.014,.016,ink)
      m.box(u-.008,y-.105,v+.013,.032,.038,.037,elm)
    }
  }
}

// The rear and the wall looking into the alley have smaller lights. The
// inner sheet uses the same wick as the outer one, even on a rotated lot.
function light(m,face,{id,x,y,w,h},z,fine){
  const span=Math.min(.97,w/h*.484),u=id*2+.25*(1-span)
  m.panel('room',x,y,z-.064,w,h,0xd7c8a6,[u,.016,u+span,.984])
  m.face((face+2)%4)
  m.panel('room',-x,y,.088-z,w,h,0xdfd2b6,[u+span,.016,u,.984])
  m.face(face)
  for(const s of signs){
    m.box(x+s*w/2,y,z-.071,.089,h+.093,.211,oak)
    m.box(x,y+s*h/2,z-.04,w+.163,.093,.26,s<0?ink:oak)
  }
  const n=fine?Math.ceil(w/(face===2?.267:.19)):3
  for(let k=1;k<n;k++)m.box(x+(k/n-.5)*w,y,z-.062,.042,h,.132,ink)
  if(fine){
    m.box(x,y+.16*h,z-.045,w,.059,.163,oak)
    m.box(x,y-h/2-.024,z+.004,w+.261,.094,.186,grey,'stone')
  }
}

function returns(m,p,fine){
  const {width,depth,style,inset}=p,eave=p.volume?.ceiling??p.eave
  const blind=style===0||style===4
  const plinth=blind?.64:style===2?.457:.278
  for(let face=1;face<4;face++){
    const shorter=face===3?inset:0
    m.face(face,0,-shorter/2)
    const z=(face%2?width:depth)/2,w=face%2?depth-shorter:width
    const len=w-(face%2?0:.31)
    m.box(0,threshold+plinth/2,z-.042,len,plinth,.154,blind?0x837c72:0x746654,'stone')
    m.box(0,eave-.145,z-.035,len,.215,.179,ink)
    if(p.upper)m.box(0,3.853,z-.029,len,.189,.166,oak)
    if(!blind){
      const center=face===2&&style===1?[0,-width*.32]:[0]
      for(const u of center)m.box(u,(eave+threshold)/2,z-.066,.154,eave-threshold,.19,oak)
    }
    if(fine){
      m.box(0,threshold+plinth,z-.031,len,.076,.168,grey,'stone')
      m.box(0,eave-.278,z+.012,len,.082,.102,oak)
    }
    m.face(face)
    for(const slots of [p.lightFaces,p.highFaces])for(const room of slots[face])light(m,face,room,z,fine)
  }
  m.face(0)
  for(const s of signs){
    for(const t of signs){
      const x=s*(width/2-.07),z=t*(depth/2-.066)-(s<0&&t>0?inset:0)
      if(!blind)m.box(x,(eave+.2)/2,z,.207,eave-.2,.205,ink)
      else m.box(x,.246+plinth/2,z,.214,plinth+.2,.211,grey,'stone')
    }
  }
  const b=depth/2,a=width/2
  const spans=inset?[[-a,p.cut,b-inset],[p.cut,a,b]]:[[-a,a,b]]
  for(const [l,r,z] of spans){
    m.box((l+r)/2,eave-.121,z-.015,r-l+.064,.203,.184,ink)
    if(fine)m.box((l+r)/2,eave-.244,z+.024,r-l-.092,.063,.117,oak)
  }
  if(inset){
    m.box(p.cut+.057,(eave+.2)/2,b-.063,.18,eave-.2,.186,ink)
    m.box(p.cut+.037,eave-.123,b-inset/2,.146,.212,inset,ink)
    m.box(p.cut+.054,.339,b-inset/2,.214,.387,inset,grey,'stone')
  }
}

// Put the walls of the back hall above the lower ceiling and close the
// sloping ends exactly against the tile bed. The notch stays outdoors.
function shoulders(m,p,fine,roof){
  const {lean,ceiling}=p.volume
  const a=p.width/2,b=p.depth/2,h=p.eave,d=h-ceiling
  const end=p.mass===1?b-1.59:b-p.inset
  const right=p.mass===2?p.cut:a
  m.box((right-a)/2,h-d/2,(end-b)/2,right+a,d,end+b,p.wash,'lime')
  // Drop the lintel past the highest tile valley. A shallow beam leaves
  // a line of exposed plaster where the two roof slopes meet.
  if(!roof&&p.mass===1)m.box((right-a)/2,h-.124,end,right+a+.057,.247,.126,ink)
  else m.box((right-a)/2,h-.084,end,right+a+.057,.167,.126,ink)
  m.box((right-a)/2,h-.082,-b,right+a+.047,.163,.135,ink)
  for(const x of [-a,right]){
    if(!roof&&p.mass===2&&x===right)m.box(x,h-.098,(end-b)/2,.122,.203,end+b,oak)
    else m.box(x,h-.074,(end-b)/2,.122,.155,end+b,oak)
  }
  if(p.mass===1){
    const x=-a+.174,u=p.cut
    for(const [start,sign] of [[x,1],[u,-1]]){
      m.beam([start,ceiling-.554,b-.052],[start+sign*.472,ceiling-.205,b-.052],.12,.126,ink,'wood',true)
      if(fine){
        m.box(start,ceiling-.281,b-.052,.342,.096,.249,oak)
        m.box(start,ceiling-.187,b+.071,.121,.072,.067,elm)
      }
    }
    if(fine){
      m.box(x,.371,b-.052,.293,.096,.291,grey,'stone')
      m.beam([x,ceiling-.73,b-.06],[x,ceiling-.176,b-.764],.109,.123,oak)
      m.box(x,ceiling-.134,b+.166,.194,.176,.227,ink)
      // Expose the tails of the ceiling joists in the shaded corner.
      for(let i=0;i<4;i++){
        const q=x+(u-x)*(i+.53)/4
        m.box(q,ceiling-.161,b-p.inset/2,.088,.111,p.inset+.237,oak)
      }
    }
  }
  if(!lean||roof==='slates/cane')return
  const side=lean.side
  const l=side?p.cut:-a
  const lo=side?-b:end,hi=b
  const local=(x,z)=>[side?-(z-lean.z):x-lean.x,side?x-lean.x:z-lean.z]
  function height(x,z){
    const [u,v]=local(x,z)
    return pitchLevel(lean,.5+v/lean.d,2*u/lean.w)-.075
  }
  function strip(x0,z0,x1,z1,n){
    const point=t=>{
      const x=x0+t*(x1-x0),z=z0+t*(z1-z0)
      return [x,Math.max(ceiling+.018,height(x,z)),z]
    }
    let a=point(0)
    for(let i=1;i<=n;i++){
      const b=point(i/n)
      m.quad('lime',p.wash,[a[0],ceiling,a[2]],[b[0],ceiling,b[2]],b,a,[i*.37,0,(i+1)*.37,.35])
      // From the recessed dye porch the inside of the short west
      // shoulder is visible below the new soffit. Close that return
      // locally, keeping the other wall panels single sided.
      if(roof==='slates/dye'&&x0===-p.width/2&&x0===x1)
        m.quad('lime',p.wash,[b[0],ceiling,b[2]],[a[0],ceiling,a[2]],a,b,[(i+1)*.37,0,i*.37,.35])
      if(fine)m.beam([a[0],a[1]-.096,a[2]],[b[0],b[1]-.096,b[2]],.108,.112,oak)
      a=b
    }
  }
  strip(l,hi,a,hi,8)
  strip(a,hi,a,lo,6)
  if(side){
    strip(a,lo,l,lo,8)
    strip(l,end,l,hi,2)
  }else strip(l,lo,l,hi,6)
  if(!roof){
    lowPitch(m,lean,fine)
    if(fine)rowDrips(m,lean)
  }
}

// Four columns of 9.6 × 4.8 m panels, counted from the bottom. The four
// two-storey houses continue into the row above, with no floor seam.
const slot={5:0,14:4,18:10,2:14,15:20}
export const washRows=10
function painted(m,p,face,x,z,w,d,lo,hi,color){
  const index=face?18+(p.style+face)%2:p.panel??slot[p.type]+p.style
  const u=index%4+.5,v=Math.floor(index/4)+.05
  if(face===2)[x,z]=[-x,-z]
  if(face%2)[x,z,w,d]=[face===1?-z:z,face===1?x:-x,d,w]
  const base=face&&lo>=3.94?3.8:0
  const uv=[(u+(x-w/2)/9.6)/4,(v+(lo-base)/4.8)/washRows,(u+(x+w/2)/9.6)/4,(v+(hi-base)/4.8)/washRows]
  m.face(face)
  plasterBox(m,x,z,w,d,lo,hi,color,face?color:0xffffff,uv)
}

// The top row holds local stone, unworn plaster, reeds and timber.
function swatch(part,slot,wash){
  const {uv}=part.geometry.attributes
  for(let i=0;i<uv.count;i++){
    const x=uv.getX(i),y=uv.getY(i)
    // Allow a gutter around the swatches so filtering at a rake does
    // not pick up the strong colour of a neighbouring sheet.
    const u=slot===2?.04+.92*x:.5+.46*Math.tanh(.356*x)
    const v=slot===2?.06+.88*y:.36+.574*Math.tanh(.48*y)
    uv.setXY(i,(slot+u)/4,(washRows-1+Math.max(.044,v))/washRows)
  }
  part.material=wash
  part.name=wash.name
}

// Keep the real grain and bevels on close timbers. Never reroute window
// paper, already painted faces or the special materials of roofs.
export function rowTrim(group,art,fine){
  for(const part of group.children){
    const mat=part.material
    if(mat===art.stone)swatch(part,0,art.wash)
    else if(mat===art.lime)swatch(part,1,art.wash)
    else if(mat===art.reed)swatch(part,2,art.wash)
    else if(!fine&&mat===art.wood)swatch(part,3,art.wash)
  }
}

// Distant facade kits have just one stone plinth. Its timberwork uses
// the same transform and parcel tint. Pair only these two static surfaces,
// leaving the separately tinted facade and real lamp UVs untouched.
export function farTrim(group,art){
  for(const part of group.children){
    if(part.material===art.wood)swatch(part,3,art.wash)
    else if(part.material===art.stone)swatch(part,0,art.wash)
  }
  return group
}

export function streetModel(art,p,fine,front,parts){
  const m=meshWriter(art,fine?79+p.type*7+p.style:null)
  const solid=(x,z,w,d,hi,lo,color,layer,face)=>{
    if(layer==='flag'){
      if(!front?.steps)flagstone(m,x,z,w,d,hi,lo,color,fine)
      return
    }
    if(face!==undefined)return painted(m,p,face,x,z,w,d,lo,hi,color)
    // Stair guards are collision spans. Their open rails are drawn by homeInside.
    if(layer!=='rail'&&layer!=='rack')m.box(x,(hi+lo)/2,z,w,hi-lo,d,color,layer)
  }
  streetShell(p,threshold,solid)
  // The second floor remains in the far model to close the stairwell.
  const detail=(x,y,z,w,h,d,...args)=>{
    if(p.inset&&x<p.cut&&z+d/2>p.depth/2-p.inset){
      const clip=z+d/2-p.depth/2+p.inset
      z-=clip/2
      d-=clip
    }
    if(d>0)m.box(x,y,z,w,h,d,...args)
  }
  if(fine||p.upper)homeInside(p.type,[p.width,p.depth,p.floors],p.volume?.ceiling??p.eave,solid,fine?detail:null)
  if(p.volume)shoulders(m,p,fine,front?.roof)
  returns(m,p,fine)
  if(!front)sideShutters(m,p,fine)
  if(fine){
    for(const [x,y,z] of p.lamps??[]){
      const top=(p.volume?.ceiling??p.eave)-.095
      m.box(x,(y+.228+top)/2,z,.024,top-y-.228,.024,oak)
    }
    const {door,half,head,depth,recess}=p
    const length=half/(p.inset||recess>.45||half>.98?2:1),z=depth/2-p.inset-recess-.155-length/2
    for(const s of signs){
      const x=door+s*(half-.012)
      for(const y of [.393,head-.211])m.box(x,y,z,.057,.089,length,ink)
      m.box(x,head*.53,z,.059,.064,length,elm)
      m.box(x,1.151,z-length*.34,.083,.159,.071,ink)
    }
  }
  if(p.type===14){
    rowFacade(m,p,fine)
    rowPorchArt(m,p,fine,porchKnee)
    laneTimber(m,p,fine)
  }else{
    laneFacade(m,p,fine,front?.window||fine&&front?.workshop)
    // The workshop streets provide their own projecting joinery
    // and workbenches. Keep the lit paper. Distant shells use the light
    // window proxy to close unlit shutters after the detailed leaves fade.
    if(!front?.workshop){
      lanePorchArt(m,p,fine,front)
      if(p.type===5&&!front)cottageBays(m,p,fine)
      if(p.type===18)kitchenBays(m,p,fine)
      if(p.type===2)hallBays(m,p,fine)
      if(p.type===15)upperBays(m,p,fine)
    }
  }
  if(p.shade)blind(m,p.shade,p.depth/2,fine)
  const group=m.finish((fine?'连街·':'远巷·')+p.name)
  if(parts)group.add(...parts)
  rowTrim(group,art,fine)
  return group
}
