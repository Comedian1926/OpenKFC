import {ceremony} from './ceremony.js'

const red=0x962d1d,ox=0x60251c,ink=0x40251f,jade=0x315952,gold=0xd4ab61,cream=0xe6c488
const sides=[-1,1]

// Paired standards outside the fan room. A split silk tail hangs from
// the crossbar, with the stone socket kept outside the processional lane.
function standard({m,n,block,x,low}){
  m.box(0,.153,0,.72,.306,.72,0x9b8b77,'stone')
  m.lathe(0,.3,0,[[.31,0],[.25,.2],[.086,.32],[.065,4.08]],red,'wood',8)
  m.lathe(0,4.33,0,[[.089,0],[.136,.13],[.078,.29],[0,.52]],gold,'gilt',8)
  m.box(0,4.15,0,.86,.071,.083,ink)
  const color=x< -159?0xd76438:0x6b9c93
  for(const s of sides){
    const u=s*.354
    m.quad('courtSilk',color,[0,2.38,.102],[u,1.92,.15],[u,4.16,.034],[0,4.16,.034],
      [.5,.21,.5+s*.5,0,.5+s*.5,1,.5,1])
    if(!low)n.beam([u,1.92,.15],[u,4.16,.034],.026,.023,gold,'gilt')
  }
  block(0,0,.72,.72,4.85)
}

// Two portable round fans in each trestle. The silk is double sided.
// Angular ribs and a brass rim follow the same ellipse as the fabric.
function fans({m,n,block,low},x){
  m.box(x,.15,-1.1,3.78,.3,.84,ink)
  for(const s of sides){
    m.box(x+1.64*s,.82,-1.1,.13,1.39,.24,red)
    m.box(x,1.49,-1.1+s*.115,3.58,.14,.092,jade)
    const u=x+.87*s,cy=s>0?3.36:3.69,k=low?12:24
    m.box(u,cy/2,-1.1,.099,cy,.109,red)
    m.lathe(u,cy-.99,-1.1,[[.071,0],[.108,.153],[.062,.31]],gold,'gilt',8)
    const point=i=>{
      const t=i*2*Math.PI/k
      return [u+.765*Math.cos(t),cy+.881*Math.sin(t),-1.025]
    }
    const uv=([a,b])=>[.5+(a-u)/1.53,.5+(b-cy)/1.762]
    const centre=[u,cy,-.99]
    for(let i=0;i<k;i++){
      const a=point(i),b=point(i+1)
      m.quad('courtSilk',s<0?cream:0xd78349,a,b,centre,centre,[...uv(a),...uv(b),.5,.5,.5,.5])
      m.beam(a,b,.042,.048,gold,'gilt')
      if(i%2===0)n.beam([u,cy-.72,-1.05],a,.024,.026,ink)
    }
  }
  block(x,-1.1,3.78,.84,4.58)
}

function drum({m,n,block,low},x){
  for(const s of sides){
    const u=x+s*1.09
    m.box(u,.108,0,.29,.216,1.36,ink)
    m.box(u,1.71,0,.142,3.3,.191,red)
    for(const t of sides)n.beam([u,.19,t*.6],[u,1.1,0],.078,.084,jade)
    m.beam([x+s*.57,2.47,0],[x+s*.84,3.32,0],.081,.09,gold,'gilt')
  }
  m.box(x,3.35,0,2.53,.18,.25,jade)
  const k=low?12:24
  for(const s of sides){
    const p=(i,r,d)=>[x+r*Math.cos(i*2*Math.PI/k),1.86+r*Math.sin(i*2*Math.PI/k),s*d]
    for(let i=0;i<k;i++){
      const j=i+s
      m.quad('wood',red,p(i,.91,0),p(j,.91,0),p(j,.809,.53),p(i,.809,.53))
      m.quad('gilt',gold,p(i,.809,.53),p(j,.809,.53),p(j,.75,.56),p(i,.75,.56))
      const a=p(i,.75,.56),b=p(j,.75,.56),c=p(0,0,.56)
      const uv=q=>[.5+(q[0]-x)/1.5,.5+(q[1]-1.86)/1.5]
      m.quad('lime',cream,a,b,c,c,[...uv(a),...uv(b),.5,.5,.5,.5])
      if(!low)n.box(...p(i,.78,.55),.044,.044,.05,ox)
    }
  }
  block(x,0,2.47,1.36,3.44)
}

function storage({m,n,block,use}){
  const cases=use==='cases'
  for(const s of sides){
    const x=s*(cases?2.41:2.25)
    for(const t of sides)m.box(x+t*1.36,1.42,-2.34,.116,2.84,.76,ox)
    for(let i=0;i<4;i++){
      const y=.19+i*.851
      m.box(x,y,-2.34,2.87,.123,.78,ink)
      if(i===3)break
      if(cases){
        for(const t of sides){
          const u=x+t*.636
          m.box(u,y+.284,-2.34,1.105,.44,.62,red)
          m.box(u,y+.551,-2.34,1.144,.094,.66,ox)
          n.box(u,y+.408,-2.018,.14,.185,.029,gold,'gilt')
        }
      }else for(let j=0;j<3;j++){
        const u=x+.78*(j-1)
        m.box(u,y+.285,-2.33,.684,.45,.58,(j+i)%2?jade:ox)
        n.box(u,y+.29,-2.034,.126,.462,.023,cream,'lime')
      }
    }
    block(x,-2.34,2.87,.78,2.84)
  }
}

export function furnish(ctx){
  const {kind,use,n,side,x,z,block}=ctx
  if(kind==='rank')return standard(ctx)
  if(use==='fans')return sides.forEach(s=>fans(ctx,s*4.22))
  if(use==='drums')return sides.forEach(s=>drum(ctx,s*2.79))
  if(use!=='vessels')storage(ctx)
  // Reuse the court's cup service, open register and dispatch boxes at
  // their original scale, with the desk fronts rotated into the new hall.
  ceremony({...n,face:i=>n.face((side+i)%4,x,z)},block,{type:use==='vessels'?'state':'office',
    h:0,name:use==='register'?'文德殿':''})
}
