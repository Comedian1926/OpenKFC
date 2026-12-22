import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService} from '../architecture/shops.js'
import {sack} from './quayRooms.js'
import {postFloor as floor,postRise as rise,stairX} from './postCourtsPlan.js'

const oak=0x542e20,elm=0x915637,red=0x903b2e,indigo=0x344e5e,jade=0x41635b
const lime=0xd8c6a4,ash=0x928777,iron=0x494037,reed=0xc79857,linen=0xe6d5ad
const signs=[-1,1]

// The standard wraps the outer pole and splits into two long tails. Studded
// gate leaves fold back into the reveals, out of the two riding lanes.
function gate(m,n,block,a,b,p){
  for(const k of signs){
    const x=k*(a-.13),z=b+1.15
    m.box(x,3.41,z,.115,6.82,.115,oak)
    m.box(x-k*.55,6.49,z,1.41,.076,.076,iron)
    n.lathe(x,6.79,z,[[.058,0],[.12,.14],[0,.39]],reed,'wood',6)
    for(let i=0;i<8;i++){
      const y=6.46,h=2.12-.55*(1-Math.abs(i-3.5)/3.5)
      const u=x-k*(.14+i*.137)
      m.box(u,y-h/2,z+.059*Math.sin(i*1.32),.146,h,.068,i===0||i===7?reed:indigo,'loom')
      n.box(u,y-.44,z+.04+.059*Math.sin(i*1.32),.14,.085,.016,reed)
    }
    block(x,z,.12,.12,6.96)
    m.box(k*p,1.98,b-1,.17,3.68,1.96,red)
    block(k*p,b-1,.21,1.96,3.82)
    for(const y of [.42,1.94,3.54]){
      m.box(k*(p-.1),y,b-1,.062,.126,1.95,iron)
      for(let i=0;i<6;i++)n.box(k*(p-.14),y,b-.18-i*.32,.061,.079,.078,reed)
    }
    m.box(k*p,2.2,-.05,.29,4.4,.31,oak)
    silkLamp(n,k*p,4.32,b+.43,.86)
  }
  for(const z of [-1.32,-.54,.54,1.32])m.box(0,4.12,z,2*p,.24,.17,red)
  m.box(0,4.53,b+.22,3.14,.76,.16,indigo)
  for(const y of [4.2,4.86])n.box(0,y,b+.32,3.1,.055,.055,reed)
  // Repeat the hall's three-chevron device on the outer gate.
  for(const i of [-1,0,1])for(const k of signs)
    n.beam([i*.79,4.72,b+.33],[i*.79+k*.27,4.36,b+.33],.063,.058,reed)
}

// Open troughs, a high slotted hay crib, then a break between each pair
// of tie rails. The partitions run across the bays, never down the aisle.
function horseBay(m,n,block,{w,d,use}){
  const stable=use==='stable',a=w/2,b=d/2
  for(const s of signs){
    const x=s*(a-.56)
    m.box(x,.49,0,.86,.7,d-.6,ash,'stone')
    for(const k of signs){
      m.box(x+k*.39,.94,0,.085,.21,d-.6,ash,'stone')
      m.box(x,.94,k*(b-.35),.74,.21,.1,ash,'stone')
    }
    n.box(x,.925,0,.69,.03,d-.8,stable&&s<0?reed:0x558481,stable&&s<0?'wood':'glaze')
    block(x,0,.87,d-.6,1.05)
    const dividers=stable?[-b+.26,-b/3,b/3,b-.26]:[-b+.28,b-.28]
    for(const z of dividers){
      const u=s*(stable?2.72:2.49),length=Math.abs(x-u)
      for(const v of [x,u]){
        m.box(v,1.03,z,.144,1.78,.144,oak)
        n.box(v,1.82,z,.16,.085,.16,iron)
      }
      for(const y of [.67,1.36])m.box((x+u)/2,y,z,length,.137,.116,elm)
      block((x+u)/2,z,length+.14,.15,1.92)
    }
    if(stable){
      m.box(x,2.11,0,.58,.093,d-.5,elm)
      m.box(x,2.78,0,.91,.101,d-.5,oak)
      for(let i=-8;i<=8;i++)n.beam([x-s*.25,2.1,i*.45],[x-s*.44,2.78,i*.45],.052,.07,elm)
      for(const k of signs)m.box(x,1.92,k*(b-.26),.12,2.1,.13,oak)
      block(x,0,.9,d-.5,2.85,2.05)
    }else{
      const u=s*3.23
      m.box(u,1.74,0,.16,3.2,.16,elm)
      m.box(u,1.4,0,1.22,.13,.37,oak)
      n.box(u,1.52,0,.93,.18,.53,red,'loom')
      for(const k of signs)n.box(u,1.29,k*.29,.93,.57,.077,indigo,'loom')
      block(u,0,1.22,.68,3.34)
    }
  }
}

function bed(m,n,block,x,y,z){
  m.box(x,y+.23,z,1.53,.46,2.58,oak)
  m.box(x,y+.53,z,1.5,.14,2.54,reed,'loom')
  n.box(x,y+.7,z-.96,1.05,.2,.39,linen,'loom')
  n.box(x,y+.74,z+.71,1.47,.28,.91,indigo,'loom')
  for(const u of [-.46,.46])n.box(x+u,y+.89,z+.71,.043,.018,.9,linen,'loom')
  block(x,z,1.53,2.58,y+.9,y)
}
function desk(m,n,block,x,y){
  const h=table(m,x,y,0,2.24,1.1)
  for(let i=0;i<4;i++){
    n.box(x-.6,h+.049+i*.095,0,.69,.094,.78,i%2?linen:indigo,'paper')
    n.box(x-.6,h+.05+i*.095,0,.075,.1,.79,reed)
  }
  n.box(x+.38,h+.021,0,.84,.04,.75,linen,'paper')
  for(let i=-2;i<=2;i++)n.box(x+.38+i*.12,h+.046,0,.012,.01,.51,iron)
  n.box(x+.91,h+.094,.3,.13,.18,.15,red)
  block(x,0,2.24,1.1,h+.41,y)
}
function refreshments(m,n,block,x){
  const h=table(m,x,floor,0,1.95,.87)
  teaService(n,x,h,0)
  block(x,0,1.95,.87,h+.36,floor)
  for(const s of signs){
    m.box(x,.58,s*1.06,1.72,.094,.34,elm)
    for(const t of signs)m.box(x+t*.69,.34,s*1.06,.112,.4,.26,oak)
    block(x,s*1.06,1.72,.34,.64,floor)
  }
}
function fit(m,n,block,l){
  const {use}=l
  if(use==='stable'||use==='hitch')horseBay(m,n,block,l)
  if(use==='office'||use==='dispatch'){
    const x=use==='office'?4.1:2.67
    desk(m,n,block,-x,floor)
    const count=use==='office'?6:3
    for(const s of signs)m.box(x+s*.92,1.35,0,.086,2.42,.72,oak)
    for(let j=0;j<5;j++){
      m.box(x,.28+j*.56,0,1.8,.067,.74,elm)
      if(j<4)for(let i=0;i<count;i++){
        const u=x+(i-(count-1)/2)*1.68/count
        n.box(u,.55+j*.56,0,1.58/count,.43,.59,(i+j)%2?indigo:red,'loom')
        n.box(u,.55+j*.56,.303,.1,.32,.022,linen,'paper')
      }
    }
    block(x,0,1.95,.75,2.58,floor)
  }
  if(use==='lodging')refreshments(m,n,block,-3.38)
  if(use==='tea')for(const x of [-2.85,2.85])refreshments(m,n,block,x)
  if(use==='fodder'){
    for(const s of signs){
      const x=s*3.34
      m.box(x,.28,0,2.16,.28,4.41,oak)
      if(s<0)for(let i=-2;i<=2;i++)for(let k=0;k<3;k++){
        m.box(x,.76+.68*k,i*.83,1.91,.664,.79,reed,'loom')
        for(const t of signs)n.box(x+t*.55,.76+.68*k,i*.83,.071,.68,.81,oak)
      }
      else for(let j=-2;j<=2;j++)for(const k of signs)sack(n,x+k*.44,.42,j*.84,j===2)
      block(x,0,2.16,4.41,s<0?2.46:1.22,floor)
    }
  }
  if(use==='kitchen'){
    const x=-2.56
    m.box(x,.63,0,1.68,.98,2.9,ash,'stone')
    for(const z of [-.72,.72]){
      m.box(x+.85,.59,z,.02,.45,.48,iron)
      m.lathe(x,1.12,z,[[.35,0],[.62,.27],[.64,.37],[.5,.41],[0,.58]],iron,'wood',12)
      n.box(x,1.74,z,.24,.11,.1,oak)
    }
    block(x,0,1.72,2.9,1.81,floor)
    refreshments(m,n,block,2.44)
  }
  if(use==='quiver')for(const k of signs){
    // Leave an open cross passage between the work racks.
    const x=1.94*k,z=1.17*k
    m.box(x,.35,z,1.43,.42,.43,oak)
    for(let j=-2;j<=2;j++){
      const u=x+j*.25
      m.lathe(u,.56,z,[[.097,0],[.115,.83],[.12,.91],[0,.91]],j%2?red:elm,'wood',6)
      for(let i=-1;i<=1;i++){
        n.beam([u,1.42,z],[u+i*.096,2.18,z],.026,.026,reed)
        n.box(u+i*.088,2.03,z,.047,.19,.05,linen)
      }
    }
    block(x,z,1.43,.43,2.18,floor)
  }
  if(use==='saddle')for(const s of signs){
    const x=s*2.41
    for(const k of signs){
      m.box(x,.78,k*.64,.12,1.28,.133,oak)
      m.box(x,.21,k*.64,1.6,.14,.21,elm)
    }
    m.box(x,1.24,0,.38,.24,1.66,elm)
    m.box(x,1.42,0,.66,.15,1.15,red,'loom')
    for(const k of signs){
      m.box(x+k*.35,1.12,0,.12,.7,1.14,indigo,'loom')
      n.box(x,1.58,k*.54,.78,.22,.11,oak)
      n.beam([x+k*.41,1.3,0],[x+k*.54,.54,0],.071,.059,elm)
      n.box(x+k*.54,.52,0,.25,.07,.2,iron)
    }
    block(x,0,1.6,1.57,1.7,floor)
  }
}

// The first flight climbs away from the entrance. On the third storey the
// stairwell and landing change sides, leaving a full-width reception bay.
function storeys(m,n,far,block,l){
  const a=l.w/2,b=l.d/2,r=2.55
  for(let i=1;i<l.levels;i++){
    const hand=i===1?1:-1,x=hand*stairX(l),y=floor+i*rise
    function deck(u,z,w,d){
      m.box(u,y-.112,z,w,.224,d,elm)
      block(u,z,w,d,y,y-.224)
    }
    for(const s of signs){
      const edge=s*a,lip=x+s*.96
      deck((edge+lip)/2,0,Math.abs(edge-lip),2*r)
      deck(0,s*(r+b)/2,l.w,b-r)
      m.box(lip,y-rise/2,0,.12,rise,2*r,lime,'lime')
      m.box(lip,y+.98,0,.13,.12,2*r,oak)
      for(let j=-5;j<=5;j++)m.box(lip,y+.46,j*.51,.075,.92,.078,elm)
      block(lip,0,.13,2*r,y+1.04,y-rise)
      const z=s*b
      for(const out of [m,far]){
        out.box(0,y-.19,z,l.w+.55,.36,.56,red)
        out.box(0,y+.92,z,l.w,.122,.17,jade)
      }
      for(let j=0;j<l.w*2;j++)m.box(-a+.18+j*.5,y+.43,z,.073,.86,.073,elm)
      block(0,z,l.w,.23,y+.99,y-.37)
      // Cantilevered tiled drip course below each balustrade, supported
      // by the lower posts. It sits entirely outside the stair landing.
      if(l.use==='office'){
        for(const out of [m,far])out.beam([0,y-.14,z],[0,y-.51,z+s*1.21],l.w+.48,.136,0x5b7474,'tiles',true)
        m.box(0,y-.56,z+s*1.19,l.w+.54,.128,.155,oak)
        block(0,z+s*.6,l.w+.54,1.23,y-.1,y-.64)
      }
    }
    m.box(x,y+.98,hand*r,2,.12,.13,oak)
    for(let j=-1;j<=1;j++)m.box(x+j*.45,y+.46,hand*r,.086,.92,.086,elm)
    block(x,hand*r,2,.14,y+1.04,y)
    for(let j=0;j<17;j++){
      const z=hand*(r-.15-.3*j),height=(j+1)*.2
      m.box(x,y-rise+height/2,z,1.92,height,.3,elm)
      n.box(x,y-rise+height-.027,z+hand*.12,1.88,.054,.06,oak)
      block(x,z,1.92,.3,y-rise+height,y-rise)
    }
    if(l.use==='lodging'){
      for(const u of [-3.95,-1.95,1.65])bed(m,n,block,u,y,0)
      for(const z of [-1.4,1.4])m.box(-2.95,y+1.28,z,.102,2.56,.102,oak)
      m.box(-2.95,y+1.65,0,.059,1.79,2.79,linen,'loom')
      block(-2.95,0,.11,2.9,y+2.56,y)
    }else if(i===1){
      for(const u of [-4,3.35])desk(m,n,block,u,y)
      m.box(-5.59,y+1.39,0,.16,2.78,3.94,oak)
      n.box(-5.48,y+1.49,0,.08,2.19,3.48,linen,'paper')
      for(let j=-3;j<3;j++)
        n.beam([-5.42,y+1.5+.51*Math.sin(j),j*.54],[-5.42,y+1.5+.51*Math.sin(j+1),(j+1)*.54],.056,.045,indigo)
      block(-5.59,0,.36,3.94,y+2.78,y)
    }else{
      bed(m,n,block,5.4,y,0)
      bed(m,n,block,3.38,y,0)
      desk(m,n,block,-3.7,y)
    }
  }
}

// Joinery can emit detail:wood alongside wood. They share a material
// here since the near tier already has a separate visibility policy.
function finish(writer,name){
  const group=writer.finish(name),byMaterial=new Map()
  for(const part of group.children){
    const {windBind,drop}=part.geometry.attributes
    if(windBind||drop)continue
    if(!byMaterial.has(part.material))byMaterial.set(part.material,[])
    byMaterial.get(part.material).push(part)
  }
  for(const parts of byMaterial.values())if(parts.length>1){
    parts[0].geometry=mergeGeometries(parts.map(p=>p.geometry))
    group.remove(...parts.slice(1))
  }
  return group
}

// Set into the hardstanding, with a shallow groove pointing towards the
// hall. A separate instance at each station keeps the rows on the grade.
export function rankStone(art){
  const m=meshWriter(art)
  m.box(0,-.06,0,.61,.154,.4,0x958570,'stone')
  for(const s of signs)m.beam([-.24,.021,0],[.08,.021,s*.13],.042,.011,0x524b44,'stone')
  return {body:m.finish('列骑场·排班石')}
}

export function postCourtsKit(art,l){
  const {name,use,w,d,width,over,levels,h,hip,wing}=l
  const m=meshWriter(art),n=meshWriter(art),contacts=[]
  const far=meshWriter({...art,wood:art.stone,lime:art.stone,drip:art.stone})
  const block=(...p)=>contacts.push(p)
  const a=w/2,b=d/2,post=width/2+.15,high=levels>1,formal=high||use==='gate'
  const head=high?3.06:h-(use==='gate'?1.34:.58)
  const roof={hw:a+over,hd:b+over,eave:h,rise:l.rise,hip,wing,tint:formal?0x52696b:l.ride?0x827564:0x72797a}
  if(!hip)Object.assign(roof,{gable:use==='stable'?'loft':'round',lined:true,local:true})
  if(formal)roof.sweep=use==='office'?.36:.18
  for(const out of [m,far]){
    const profile=out===m?roof:{...roof,gable:null,hip:hip||.07}
    tiledRoof(out,2*roof.hw,2*roof.hd,l.rise,formal&&out===m?'slate':'house',h,0,null,false,0,0,false,0,profile,over)
  }
  block(0,0,2*roof.hw,2*roof.hd,h+l.rise,h-.48,roof)
  m.box(0,-.05,0,w+.46,.38,d+.46,ash,'stone')
  block(0,0,w+.46,d+.46,floor,-.24)
  const columns=[-a,-post,post,a]
  if(high)columns.push(-(post+a)/2,(post+a)/2)
  for(const u of columns)m.box(u,h-.27,0,.21,.34,d+.74,oak)
  for(const s of signs){
    const z=s*b
    if(!l.open&&use!=='quiver'){
      for(const out of [m,far])out.box(s*a,h/2,0,.19,h,d,lime,'lime')
      m.box(s*a,.42,0,.24,.56,d,ash,'stone')
      block(s*a,0,.24,d,h)
    }
    for(const out of [m,far]){
      out.box(0,h-.34,z,w+.38,.42,.34,formal?jade:oak)
      if(use==='gate')out.box(0,h-.92,z,w+.16,.84,.24,red)
    }
    block(0,z,w,.34,high?3.42:h,head)
    n.face(s>0?0:2)
    rafterEnds(n,w,b,h,over,wing,formal)
    for(const u of columns){
      for(const out of [m,far])out.box(u,h/2,z,.28,h,.28,formal?red:elm)
      n.box(s*u,.26,b,.4,.24,.4,ash,'stone')
      n.box(s*u,.427,b,.34,.094,.34,oak)
      block(u,z,.3,.3,h)
      if(formal||l.open)corbel(n,s*u,h-.22,b-.15,formal,false)
      if(use==='office')for(const y of [floor+rise,floor+2*rise])corbel(n,s*u,y-.25,b+.07,false,false)
    }
    if(!l.open)for(const k of signs){
      const u=k*(a+post)/2,span=a-post
      if(use==='gate'||use==='fodder'){
        m.box(u,head/2,z,span,head,.14,oak)
        for(let j=0;j<6;j++)n.box(s*u+span*((j+.5)/6-.5),head/2,b+.09,span/6-.022,head,.052,elm)
      }else{
        const sill=use==='quiver'?.81:1.04
        m.box(u,(floor+sill)/2,z,span,sill-floor,.15,lime,'lime')
        m.box(u,sill,z,span,.116,.23,oak)
        m.box(u,(head+sill)/2,z,span,head-sill,.068,linen,'paper')
        screen(n,s*u,(head+sill)/2,b+.068,span-.21,head-sill,high?12:6,1)
      }
      block(u,z,span,.2,head)
      far.box(u,head/2,z,span,head,.15,lime,'lime')
    }
    n.face(0)
    if(!l.open){
      m.box(0,.004,s*(b+.49),width,.132,.52,ash,'stone')
      block(0,s*(b+.49),width,.52,.07,-.062)
    }
    if(high||use==='dispatch')silkLamp(n,s*(use==='office'?post+.62:post),high?3.06:head+.12,b+.42,.8)
  }
  if(use==='gate')gate(m,n,block,a,b,post)
  if(use==='office'){
    // Recessed entry under the projecting gallery. Keep the two side
    // screens outside the central four metres and the stair approach.
    for(const s of signs){
      const x=s*post
      m.box(x,1.53,b+.49,.14,2.78,.98,red)
      block(x,b+.49,.18,.98,2.92,floor)
      for(const y of [.41,1.56,2.71])n.box(x-s*.09,y,b+.49,.054,.11,.95,iron)
    }
    m.box(0,6.31,b+1.22,3.06,.68,.14,indigo)
    for(const i of [-1,0,1])for(const k of signs)
      n.beam([i*.79,6.48,b+1.3],[i*.79+k*.27,6.12,b+1.3],.063,.058,reed)
  }
  if(use==='link'){
    for(const k of signs)for(const s of signs){
      m.beam([k*a,2.41,s*b],[k*(a-1.05),3.16,s*b],.115,.14,elm)
      n.box(k*(a-.61),3.02,s*b,.71,.08,.21,red)
    }
  }
  fit(m,n,block,l)
  storeys(m,n,far,block,l)
  return {body:finish(m,name),detail:finish(n,name+'·细作'),shell:finish(far,name+'·远檐'),contacts}
}
