import {shed,slope} from './rowPorches.js'

const dark=0x493124,oak=0x6d442d,elm=0x99653d,ash=0x8a8070
const signs=[-1,1]

// Only the blind left wall of the offset hall carries a high store.
// The contact follows its deep sill and stops short of the original eave.
export const hallStore={centre:1.548,bottom:2.52,top:3.192,depth:.373,half:1.565}

export const cottageReturn=p=>p.panel===29?-3.689:3.763
export const cottageSeat=p=>({end:p.inset?p.cut+.058:-.778,scale:p.panel===30?1.246:p.mass===3?.889:1})

// Distances are measured out from the street wall. The original doorway
// and the strip occupied by the market beyond the apron stay clear.
export function lanePorch(p,emit,front){
  const {type,depth,style,door,half,head}=p,b=depth/2
  const part=(kind,x,z,w,d,top,base)=>emit(kind,x,b+z-(kind==='brow'?p.inset:0),w,d,top,base)
  const post=(x,z,top,w=.193)=>part('post',x,z,w,w,top,.084)
  function hood(l,r,peak,edge,posts,projection=.983){
    const x=(l+r)/2,w=r-l,z=projection-.222
    for(const u of posts)post(u,z,edge-.055)
    part('tie',x,z,w-.152,.171,edge+.038,edge-.193)
    part('pent',x,(projection-.022)/2,w,projection+.022,peak+.04,edge-.22)
  }
  function gable(x,w,edge,peak,offset){
    for(const s of signs)post(x+s*offset,.717,edge-.069,.257)
    part('tie',x,.717,w-.212,.219,edge+.034,edge-.232)
    part('gable',x,.48,w,1,peak+.04,edge-.22)
  }
  function gallery(l,r,d,columns){
    const x=(l+r)/2,w=r-l
    for(const u of columns)post(u,d-.141,3.741,.224)
    part('deck',x,d/2-.009,w,d+.018,3.946,3.741)
    part('rail',x,d-.064,w,.118,4.865,3.946)
    for(const s of signs)part('rail',x+s*(w/2-.057),d/2,.114,d-.1,4.865,3.946)
  }
  if(style===0){
    if(type===5&&!front?.hood)part('brow',door,.104,half*2+.527,.266,head+.324,head+.151)
    if(p.propped&&!front?.window){
      const [l,r,,hi]=p.windows[0]
      part('shutter',(l+r)/2,.369,r-l+.151,.722,hi+.088,hi-.27)
      for(const x of [l,r])part('prop',x,.321,.068,.575,hi-.156,hi-.692)
    }
    if(type===18)part('hearth',1.876,.162,2.027,.344,.694,.084)
    if(type===2)for(const x of [-4.327,1.469,4.319])part('pier',x,.174,.323,.382,3.104,.084)
    if(type===15)for(const x of [-3.487,3.487])part('pier',x,.167,.412,.381,3.773,.084)
    return
  }
  if(style===1){
    if(type===5){
      hood(-3.961,3.961,3.493,3.178,[-3.689,-.466,1.705,3.745])
      part('rail',2.722,.761,1.956,.121,.841,.091)
      if(!front?.house)part('endScreen',cottageReturn(p),.369,.138,.768,3.036,.815)
    }else if(type===18){
      hood(-2.993,3.066,3.372,2.987,[-2.766,-.353,2.89],.823)
      part('bench',1.262,.611,3.038,.381,.552,.084)
    }else if(type===2){
      hood(-4.469,4.469,3.23,2.939,[-4.259,-1.601,1.637,4.234])
      part('rail',-2.931,.761,2.542,.125,1.053,.09)
      part('rail',.018,.761,3.116,.125,1.053,.09)
    }else gallery(-3.628,3.628,.973,[-3.43,-.46,1.56,3.445])
    return
  }
  if(style===2){
    if(type===5){
      const {end,scale}=cottageSeat(p)
      part('wing',end,.417,.35,.865,2.276,.084)
      part('bench',end+.987,.405,1.623,.542,.515,.084)
      if(!front?.house){
        part('seatArm',end,.482,.266,.655,2.689,2.263)
        part('seatShade',end+.82*scale,.437,1.977*scale,.894,2.914,2.587)
      }
    }else if(type===18){
      part('brow',door,.203,half*2+.898,.455,3.061,2.871)
      part('hearth',1.847,.243,1.477,.495,.964,.084)
    }else if(type===2){
      part('wing',1.478,.472,.341,.963,2.944,.084)
      part('pier',4.236,.279,.34,.586,2.944,.084)
      part('brow',2.849,.329,3.258,.698,3.104,2.899)
    }else{
      gallery(-3.597,-.222,.622,[])
      for(const x of [-3.456,-.382])part('knee',x,.246,.152,.535,3.791,3.297)
    }
    return
  }
  if(type===5){
    // The projecting wing supplies its own gable. Repaired windows
    // elsewhere have a shallow pent on the two existing support stones.
    if(p.mass===3)part('brow',door,.109,half*2+.686,.295,head+.49,head+.332)
    else if(p.panel===32)hood(-.099,3.947,3.165,2.878,[.125,3.751],.793)
    else gable(1.938,4.086,2.781,3.476,1.813)
  }
  else if(type===18){
    hood(-.068,3.071,3.159,2.591,[.098,2.89])
    part('hearth',1.489,.341,2.514,.668,.921,.084)
    // kitchenBays supplies the solid end screen from the hearth to the post.
    // The pent already covers its raking top.
    part('windShield',.175,.369,.09,.685,2.54,1.16)
  }else if(type===2){
    gable(3.043,2.989,2.724,3.214,1.221)
    const {centre,bottom,top,depth,half}=hallStore
    emit('store',-(p.width+depth)/2,centre,depth,half*2,top,bottom)
  }
  else{
    gallery(.035,3.562,.936,[.194,3.382])
    hood(-3.266,-.337,3.592,3.118,[],.689)
    for(const s of signs)part('knee',door+s*1.216,.228,.133,.474,3.024,2.629)
  }
}

export function lanePorchArt(m,p,fine,front){
  m.face(0)
  lanePorch(p,(kind,x,z,w,d,top,base)=>draw(m,p,fine,kind,x,z,w,d,top,base),front)
}

function draw(m,p,fine,kind,x,z,w,d,top,base){
  const y=(top+base)/2,h=top-base
  const boards=p.type===18||p.type===15
  switch(kind){
    case 'shutter':{
      // The outer leaf rests on two sticks seated in the window jambs.
      // The inside face and its rails remain visible from below.
      const back=z-d/2,lip=z+d/2
      const n=fine?7:1
      for(let j=0;j<n;j++){
        const u=x+w*((j+.5)/n-.5)
        m.beam([u,top-.039,back],[u,base+.059,lip],w/n-.004,.052,
          [0x835235,0x77472c,0x8d5f3e,0x885433][j%4],'wood',true)
      }
      m.box(x,base+.027,lip-.037,w,.063,.079,dark)
      m.box(x,top-.053,back+.034,w+.056,.081,.129,oak)
      if(fine)for(const s of signs)
        m.beam([x+s*w*.336,top-.108,back],[x+s*w*.336,base+.01,lip-.077],.06,.074,elm)
      return
    }
    case 'prop':
      m.beam([x,base+.017,z-d/2],[x,top-.017,z+d/2],w*.65,w*.67,elm)
      return
    case 'pent':return shed(m,boards,x,z,w,d,top,base,fine)
    case 'gable':return gate(m,p.type,x,z,w,d,top,base,fine)
    case 'post':{
      const foot=p.type===18?.452:p.type===15?.556:.311
      m.box(x,(base+foot)/2,z,w,foot-base,d,ash,'stone')
      m.box(x,(top+foot)/2,z,w-.036,top-foot,d-.036,p.type===15?0x783b27:oak)
      if(fine){
        m.box(x,foot+.016,z,w,.044,d,dark)
        m.box(x,top-.162,z,w+.113,.098,d+.028,elm)
      }
      return
    }
    case 'knee':
      m.beam([x,base+.057,z-d/2+.034],[x,top-.037,z+d/2-.042],w,.119,oak,'wood',true)
      m.box(x,base+.115,z-d/2+.037,w,.23,.094,dark)
      if(fine)m.box(x,top-.073,z+d/2-.099,w+.048,.111,.181,elm)
      return
    case 'tie':
      m.box(x,y,z,w,h,d,dark)
      if(fine)m.box(x,base+.052,z+d/2,w-.098,.052,.041,elm)
      return
    case 'rail':return rail(m,p.type,x,z,w,d,top,base,fine)
    case 'deck':return deck(m,p.style,x,z,w,d,top,base,fine)
    case 'brow':
      m.box(x,y-.024,z-.03,w-.27,h-.048,d-.062,dark)
      m.box(x,top-.034,z,w,.068,d,boards?ash:0x62594a,'stone')
      return
    case 'bench':
      m.box(x,top-.051,z,w,.102,d,elm)
      for(const s of signs)m.box(x+s*(w/2-.153),y-.045,z,.182,h-.09,d-.108,oak)
      if(fine)m.box(x,top-.156,z+.067,w-.133,.132,.072,dark)
      return
    case 'hearth':
      m.box(x,y-.041,z-.022,w-.102,h-.082,d-.052,0x7b7060,'stone')
      m.box(x,top-.057,z,w,.114,d,0xa5957e,'stone')
      if(fine)for(const s of signs)
        m.box(x+s*(w/2-.187),y-.038,z+d/2-.051,.163,h-.076,.091,0x675548,'stone')
      return
    case 'wing':
    case 'pier':{
      const wing=kind==='wing'
      m.box(x,y,z,w-.076,h-.052,d-.076,wing?p.wash:0x8b8071,wing?'lime':'stone')
      m.box(x,base+.236,z,w,.472,d,0x70665a,'stone')
      m.box(x,top-.076,z,w,.152,d,dark,wing?'wood':'stone')
      if(fine){
        m.box(x,base+.493,z,w-.018,.078,d-.029,ash,'stone')
        m.box(x,top-.17,z,w-.037,.069,d-.05,elm)
        if(wing)for(const s of signs)
          m.box(x,y,z+s*(d/2-.043),w-.048,h-.192,.064,oak)
      }
      return
    }
  }
}

// A through truss over the wide shuttered bay. The smaller gate on the
// three-bay house has a shallow, boarded front facing the street.
function gate(m,type,x,z,w,d,top,base,fine){
  const peak=top-.04,edge=base+.22,front=z+d/2-.096
  for(const s of signs){
    const at=(u,t,h)=>[x+s*w/2*(1-t),edge+t*(peak-edge)+h,z+s*d*(.5-u)]
    slope(m,at,d,w/2,fine,0x676860)
    m.beam([x+s*(w/2-.075),edge-.089,front],[x,peak-.128,front],.151,.149,dark,'wood',true)
    m.box(x+s*(w/2-.214),edge-.05,z,.131,.196,d-.036,oak)
  }
  m.box(x,peak-.037,z,.146,.154,d,0x4d514c,'tiles')
  m.box(x,edge-.07,front,w-.095,.158,.135,oak)
  if(type===5){
    for(const s of signs){
      m.box(x+s*.691,edge+.167,front,.127,.441,.146,oak)
      m.beam([x+s*1.461,edge-.06,front],[x+s*.663,edge+.337,front],.108,.087,elm)
    }
    m.box(x,edge+.346,front,1.654,.116,.165,dark)
    m.box(x,(peak+edge+.227)/2,front,.126,peak-edge-.306,.14,elm)
  }else{
    const a=[x-w/2+.155,edge-.059,front-.08],b=[x+w/2-.155,edge-.059,front-.08]
    const c=[x,peak-.11,front-.08]
    m.quad('wood',0x865130,a,b,c,c)
    m.quad('wood',oak,b,a,c,c)
    if(fine)for(let i=-4;i<=4;i++){
      const u=i*.256,h=(peak-edge)*(1-Math.abs(u)*2/w)-.066
      m.box(x+u,edge+h/2-.045,front-.044,.063,h,.078,dark)
    }
  }
}

function deck(m,style,x,z,w,d,top,base,fine){
  m.box(x,top-.05,z,w,.1,d,oak)
  m.box(x,base+.065,z+d/2-.098,w-.019,.13,.171,dark)
  const n=Math.ceil(w/1.286)
  for(let i=0;i<=n;i++)
    m.box(x+(w-.202)*(i/n-.5),base+.065,z,.145,.13,d,style===3?0x87452e:oak)
  if(fine)m.box(x,top-.087,z+d/2-.018,w,.042,.067,elm)
}

function rail(m,type,x,z,w,d,top,base,fine){
  const turn=d>w,length=turn?d:w
  const at=(u,y)=>turn?[x,y,z+u]:[x+u,y,z]
  const bar=(y,height,tint)=>m.beam(at(-length/2,y),at(length/2,y),.112,height,tint,'wood',true)
  bar(top-.056,.112,dark)
  bar(base+.103,.113,oak)
  const n=Math.max(1,Math.ceil(length/(type===2?.95:1.221)))
  for(let i=0;i<=(turn?n-1:n);i++){
    const u=(length-.108)*(i/n-.5)
    m.beam(at(u,base),at(u,top),.107,.107,dark)
  }
  if(type===15)bar(base+.575,.065,elm)
  if(!fine)return
  for(let i=0;i<n;i++){
    const l=(length-.108)*(i/n-.5),r=l+(length-.108)/n
    if(type===5||type===15){
      const h=type===15?base+.573:top-.087
      for(const [a,b] of [[l,r],[r,l]])m.beam(at(a,base+.127),at(b,h),.046,.043,oak)
      if(type===15)m.beam(at((l+r)/2,h),at((l+r)/2,top-.094),.062,.063,oak)
    }else for(let j=1;j<4;j++){
      const u=l+j*(r-l)/4
      m.beam(at(u,base+.119),at(u,top-.095),.053,j===2?.097:.052,elm)
    }
  }
}
