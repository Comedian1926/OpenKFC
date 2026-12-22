import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {table,teaService} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'

const sides=[-1,1],stone=0xa99c85,lime=0xd6c9ad,red=0x894330,dark=0x492c22
const elm=0x935d39,green=0x3d6158,linen=0xdac59e,blue=0x637e81,ochre=0xb58040

// Wall plates, rise, sweep at the eave, hip ratio and depth of the dais.
const frames={
  reception:[4.72,2.24,.76,.53,.18],
  rest:[3.67,1.62,0,0,.18],
  remedies:[4.21,2.18,.47,.56,.36],
  clinic:[5.19,1.88,.91,.72,.54],
  ward:[4.29,2.23,0,0,.36],
  decoction:[4.53,2.65,.49,.42,.18],
  drying:[3.57,1.55,0,0,.18]
}

function roof(m,block,form,rich=false){
  const {hw,hd,eave,rise,collar}=form
  tiledRoof(m,2*hw,2*hd,rise,rich?'jade':'slate',eave,0,collar?.map(r=>2*r),false,0,0,false,0,form,1)
  block(0,0,2*hw,2*hd,eave+rise,eave-.52,form)
}

function column(m,block,x,z,y,h){
  m.lathe(x,y,z,[[.31,0],[.31,.12],[.24,.2],[.22,.27],[0,.27]],stone,'stone',10)
  m.lathe(x,y+.24,z,[[.192,0],[.173,h-y-.48]],red,'wood',10)
  m.box(x,h-.43,z,.49,.27,.52,elm)
  block(x,z,.39,.39,h,y)
}

// The lower four slopes terminate at the inner posts. The lantern above
// has its own hips and walkable roof, leaving the centre open to the rafters.
function lantern(m,n,block,y,form){
  const [a,b]=form.collar,base=form.eave+form.rise,h=base+1.67
  for(const s of sides){
    for(const x of [-a,-a/3,a/3,a]){
      column(m,block,x,s*b,y,h)
      m.beam([x,form.eave-.41,s*(form.hd-1)],[x,base-.46,s*b],.24,.31,dark)
      if(s===1)m.box(x,h-.35,0,.28,.36,2*b+1.22,dark)
    }
    for(const t of sides)
      m.beam([s*(form.hw-1),form.eave-.41,t*b],[s*a,base-.46,t*b],.24,.31,dark)
    for(const k of [0,1]){
      const l=k?b:a,r=k?a:b
      m.face(k);n.face(k)
      m.box(0,base-.2,s*r,l*2+.32,.42,.32,green)
      m.box(0,h-.29,s*r,l*2+.61,.41,.39,dark)
      const count=k?12:30
      for(let j=1;j<count;j++)n.box(l*(2*j/count-1),base+.63,s*r,.067,1.29,.093,elm)
      m.box(0,base+.56,s*r,l*2,.099,.14,elm)
      block(k?s*r:0,k?0:s*r,k?.32:l*2,k?l*2:.32,h,base-.41)
      m.face(0);n.face(0)
    }
  }
  roof(m,block,{hw:a+1.14,hd:b+1.09,hip:.72,eave:h,rise:2.69,wing:.73,tint:0x536b68,crown:true},true)
}

function windowBay(m,n,block,x,z,w,y,h){
  const sill=y+.91,head=h-.92
  m.box(x,(y+sill)/2,z,w,.91,.21,lime,'lime')
  m.box(x,sill,z,w,.12,.3,dark)
  m.box(x,(sill+head)/2,z,w-.1,head-sill,.069,linen,'paper')
  m.box(x,head+.31,z,w,.62,.22,elm)
  for(const s of sides)m.box(x+s*(w/2-.05),(sill+head)/2,z,.1,head-sill,.18,dark)
  if(z<0)n.face(2)
  screen(n,z<0?-x:x,(sill+head)/2,Math.abs(z)+.035,w-.19,head-sill,7,1)
  n.face(0)
  for(let i=-2;i<=2;i++)n.box(x+i*w/6,(sill+head)/2,z-Math.sign(z)*.062,.047,head-sill,.061,dark)
  block(x,z,w,.23,h,y)
}

// A twin-bellied ceramic gourd marks the intake desk and the two stations
// inside the hall. Suspend it from a projecting arm above the public aisle.
function gourd(n,x,y,z){
  n.box(x,y,z-.31,.095,.106,.76,dark)
  n.box(x,y-.24,z,.034,.5,.034,dark)
  n.lathe(x,y-1.57,z,[[0,0],[.19,.03],[.31,.17],[.34,.36],[.3,.5],[.13,.67],
    [.19,.74],[.217,.86],[.17,.99],[.066,1.06],[.064,1.17],[0,1.17]],ochre,'glaze',16)
  n.lathe(x,y-.94,z,[[.163,0],[.165,.067]],red,'loom',12)
}

function bench(m,block,x,z,y,w){
  for(const s of sides)m.box(x+s*(w/2-.21),y+.2,z,.115,.4,.44,dark)
  m.box(x,y+.42,z,w,.108,.51,elm)
  block(x,z,w,.51,y+.474,y)
}

function basin(n,x,y,z){
  n.lathe(x,y,z,[[.15,0],[.17,.03],[.29,.15],[.3,.2],[.27,.2],[.235,.14],[0,.14]],blue,'glaze',14)
}

function consultation(m,n,block,y,pitch,b){
  for(const s of sides){
    const x=s*pitch,z=-1.92
    const top=table(m,x,y,z,3.09,1.1,true)
    block(x,z,3.09,1.1,top+.29,y)
    volumes(n,x+.92*s,top,z,3,green)
    // Pulse pillow and basin face the visitor's stool.
    n.box(x,top+.065,z+.25,.48,.13,.29,blue,'loom')
    basin(n,x-.91*s,top,z)
    bench(m,block,x,z+1.22,y,.91)
    bench(m,block,x,z-1.21,y,1.42)
    // Side alcoves have an examination couch behind a free-standing screen.
    const u=s*2*pitch
    couch(m,n,block,u,-2.06,y,s)
    for(const a of [-1,1]){
      m.box(u+a*1.45,y+1.13,.03,.104,2.26,.12,dark)
      m.box(u+a*1.45,y+.11,.03,.21,.22,.76,elm)
    }
    m.box(u,y+1.24,.03,2.87,1.85,.08,linen,'loom')
    for(const h of [.32,1.83,2.17])m.box(u,y+h,.03,2.97,.105,.13,green)
    block(u,.03,3,.15,y+2.26,y)
    gourd(n,s*pitch/2,4.76,b+.59)
  }
}

function couch(m,n,block,x,z,y,s){
  for(const a of sides)for(const b of sides)m.box(x+a*.63,y+.26,z+b*1.13,.12,.52,.12,dark)
  m.box(x,y+.49,z,1.49,.19,2.52,elm)
  m.box(x,y+.64,z,1.4,.11,2.43,linen,'loom')
  n.box(x,y+.797,z-.91,.86,.204,.38,green,'loom')
  n.box(x,y+.84,z+.71,1.29,.29,.77,s>0?blue:0x998568,'loom')
  for(const t of sides)n.box(x,y+.981,z+.71+t*.24,1.3,.022,.055,linen,'loom')
  block(x,z,1.49,2.52,y+.99,y)
}

function ward(m,n,block,y,pitch){
  // The curtain rods stop before the common aisle. Clinicians can reach
  // each bed from that aisle without traversing the neighbouring cubicle.
  for(const i of [-2,-1,1,2]){
    const x=i*pitch
    couch(m,n,block,x,-1.25,y,i)
    if(Math.abs(i)!==1)continue
    const u=x*1.5
    m.box(u,y+1.33,.32,.1,2.66,.1,dark)
    m.box(u,y+2.57,-1.34,.11,.11,3.36,elm)
    for(let j=0;j<13;j++){
      const v=.24-j*.235
      n.beam([u+(j%2?.081:-.081),y+1.47,v],[u+(j%2?-.081:.081),y+1.47,v-.235],.037,2.16,blue,'loom')
    }
    block(u,-1.34,.19,3.39,y+2.67,y)
  }
  const top=table(m,0,y,-2.28,1.86,.76)
  basin(n,0,top,-2.28)
  block(0,-2.28,1.86,.76,top+.2,y)
}

function jar(n,x,y,z,tint){
  n.lathe(x,y,z,[[.12,0],[.185,.07],[.207,.26],[.186,.35],[.11,.395],
    [.11,.43],[.144,.44],[.14,.479],[.04,.5],[.04,.55],[0,.55]],tint,'glaze',10)
}

function remedies(m,n,block,y){
  for(const s of sides){
    const x=s*2.61
    // A staggered row of labelled packets below each pair of jar shelves.
    m.box(x,y+1.38,-2.64,2.98,2.76,.15,dark)
    for(const t of sides)m.box(x+t*1.45,y+1.38,-2.35,.14,2.76,.73,elm)
    for(let j=0;j<4;j++){
      const h=y+.32+j*.77
      m.box(x,h,-2.36,2.96,.095,.72,elm)
      if(j===3)continue
      for(let k=-2;k<=2;k++){
        const u=x+.535*k
        if(j)jar(n,u,h+.048,-2.31,[blue,green,ochre][(j+k+3)%3])
        else{
          n.box(u,h+.213,-2.29,.48,.33,.5,linen,'paper')
          n.box(u,h+.21,-2.033,.116,.26,.017,red)
        }
      }
    }
    block(x,-2.36,3.04,.72,y+2.76,y)
    const top=table(m,x,y,.69,2.53,.91)
    block(x,.69,2.53,.91,top+.55,y)
    jar(n,x+.77*s,top,.69,blue)
    for(let j=-1;j<=1;j++)n.box(x-.34*s+.33*j,top+.09,.69,.29,.18,.41,linen,'paper')
  }
}

function decoction(m,n,block,y){
  // Separate stove plinths leave the entire middle bay clear. Each pot
  // seats in a clay ring above the framed fuel mouth.
  for(const s of sides){
    const x=s*3.87
    m.box(x,y+.26,-1.52,3.37,.52,1.68,stone,'stone')
    m.box(x,y+.63,-1.52,3.21,.22,1.56,0x766658,'stone')
    for(const t of sides){
      const u=x+t*.81
      m.box(u,y+.27,-.67,.41,.34,.04,0x251d18,'stone')
      for(const a of sides)n.box(u+a*.25,y+.26,-.65,.09,.42,.15,elm,'stone')
      n.box(u,y+.48,-.65,.62,.09,.15,elm,'stone')
      m.lathe(u,y+.74,-1.52,[[.58,0],[.55,.19],[.46,.25],[.42,.24]],stone,'stone',14)
      m.lathe(u,y+.92,-1.52,[[.34,0],[.477,.14],[.49,.41],[.36,.56],[.37,.61],[.12,.67],[.099,.78],[0,.78]],0x484037,'glaze',14)
      for(const a of sides)n.box(u+a*.49,y+1.31,-1.52,.23,.07,.19,dark)
    }
    block(x,-1.52,3.37,1.8,y+1.7,y)
    bench(m,block,x,1.5,y,3.2)
    for(const t of sides)jar(n,x+t*.89,y+.474,1.5,ochre)
  }
}

function trays(m,n,block,y){
  for(const s of sides){
    const x=3.98*s
    for(const a of sides)for(const b of sides)m.box(x+a*1.36,y+.93,b*1.28,.09,1.86,.09,dark)
    for(let j=0;j<2;j++){
      const h=y+.65+j*.97
      for(const t of sides)m.box(x+t*1.36,h-.055,0,.14,.11,3.09,elm)
      for(const t of sides){
        const z=t*.74
        m.box(x,h+.045,z,2.92,.09,1.36,ochre,'loom')
        for(const a of sides){
          m.box(x,h+.137,z+a*.64,2.92,.11,.08,elm)
          m.box(x+a*1.42,h+.137,z,.08,.11,1.2,elm)
        }
        for(let k=0;k<8;k++){
          const u=x+(k-3.5)*.33
          n.beam([u-.08,h+.139,z-.48],[u+.14,h+.139,z+.42],.187,.091,j?0x867439:green,'loom',true)
          n.box(u,h+.185,z,.227,.031,.049,linen,'loom')
        }
      }
    }
    block(x,0,2.92,3.09,y+1.86,y)
  }
}

export function physicHall(m,n,block,{w,d,bays,use,side}){
  const [h,rise,wing,hip,y]=frames[use],a=w/2,b=d/2,pitch=w/bays
  const hall=use==='clinic',gate=use==='reception',shed=use==='drying',rest=use==='rest'
  const through=hall||gate||shed
  const form={hw:a+1,hd:b+1,eave:h,rise,wing,hip,side:!!(side%2),tint:hall?0x5c706b:0x787776}
  if(!hip)Object.assign(form,{gable:use==='ward'?'round':'loft',lined:true})
  m.box(0,y/2-.03,0,w+.7,y+.06,d+.7,stone,'stone')
  block(0,0,w+.7,d+.7,y)
  for(const s of sides){
    if(s>0||through)for(let i=1;i<Math.round(y/.18);i++){
      const v=s*(b+.35+(i-.5)*.38),top=y-.18*i
      m.box(0,top/2,v,pitch+.27,top,.38,i===1?0xb8ac95:stone,'stone')
      block(0,v,pitch+.27,.38,top)
    }
    if(!shed){
      m.box(s*a,(h+y)/2,0,.23,h-y,d,lime,'lime')
      block(s*a,0,.23,d,h,y)
    }
    m.box(s*a,h-.29,0,.33,.45,d+.36,dark)
    if(hall){
      for(const z of [-2.6,2.6])column(m,block,s*a,z,y,h)
      m.box(s*2*pitch,h-.36,0,.32,.4,d+.77,dark)
    }
    m.box(0,h-.39,s*b,w+.55,.54,.36,green)
    m.box(0,h-.69,s*b,w+.56,.09,.37,elm)
    for(let i=0;i<=bays;i++){
      const x=i*pitch-a
      column(m,block,x,s*b,y,h)
      if(s>0&&!hall)m.box(x,h-.29,0,.22,.32,d+.92,dark)
      if(s<0)n.face(2)
      corbel(n,s*x,h-.16,b,hall,false)
      n.face(0)
      if(i===bays)continue
      const u=x+pitch/2,door=i===(bays-1)/2
      if(s<0&&!through){
        m.box(u,(h+y)/2,-b,pitch,h-y,.203,lime,'lime')
        block(u,-b,pitch,.21,h,y)
      }else if(!door&&!shed&&!rest&&!(gate&&s<0)&&use!=='decoction'){
        windowBay(m,n,block,u,s*b,pitch,y,h)
      }else if(door&&(hall||gate)){
        m.box(0,h-1.02,s*b,pitch,.63,.25,dark)
        block(0,s*b,pitch,.25,h,h-1.34)
      }
    }
  }
  if(hall){
    form.collar=[pitch*1.5,2.6]
    lantern(m,n,block,y,form)
    consultation(m,n,block,y,pitch,b)
  }else if(gate){
    const top=table(m,-pitch,y,.22,2.79,1.04,true)
    block(-pitch,.22,2.79,1.04,top+.29,y)
    volumes(n,-pitch-.76,top,.22,3,red)
    bench(m,block,pitch,-.61,y,2.78)
    for(const s of sides){
      gourd(n,s*pitch/2,h-.38,b+.56)
      silkLamp(n,s*pitch,h-.47,b+.48,1.08)
    }
  }else if(rest){
    for(const s of sides){
      bench(m,block,s*4.36,-1.77,y,5.19)
      bench(m,block,s*4.36,1.72,y,5.19)
    }
    const top=table(m,0,y,-1.76,2.12,.89)
    teaService(n,0,top,-1.76)
    block(0,-1.76,2.12,.89,top+.31,y)
  }else if(shed)trays(m,n,block,y)
  else if(use==='ward')ward(m,n,block,y,pitch)
  else if(use==='decoction')decoction(m,n,block,y)
  else remedies(m,n,block,y)
  roof(m,block,form,hall)
}
