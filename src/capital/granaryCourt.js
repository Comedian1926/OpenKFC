import {Box3,Group} from 'three'
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel,screen} from '../architecture/joinery.js'
import {table} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'
import {facing} from './bearing.js'
import {distanceGate,fixedLayout,deferHiddenTransforms} from './fixedLayout.js'
import {datum} from './relief.js'
import {granaryLots,granaryWalls} from './granaryCourtPlan.js'

const sides=[-1,1],oak=0x915936,dark=0x482d20,red=0x8b3d2a,pine=0x345953
const lime=0xdac9ab,ash=0x999286,reed=0xbb9054,grain=0xdcb66a,iron=0x4d4840

// All contacts and meshes share the same local frame, including stair
// nosings and landings. Store piers carry two transverse rows of sleepers.
function frame(m,n,block,lot){
  const {w,d,bays,base,eave:h,upper,use,rise,hip,wing,gable,crown}=lot
  const a=w/2,b=d/2,pitch=w/bays,store=use==='store',tower=use==='office'
  const roof={hw:a+1,hd:b+1.04,eave:h,rise,hip,wing,gable,crown,local:store,lined:store,tint:store?0x787674:0x657172}
  tiledRoof(m,2*roof.hw,2*roof.hd,rise,'slate',h,0,null,false,0,0,false,0,roof,store?1:0)
  block(0,0,2*roof.hw,2*roof.hd,h+rise,h-.55,roof)
  const bottom=store?base-.2:-.15
  m.box(0,(base+bottom)/2,0,w+.48,base-bottom,d+.48,ash,store?'wood':'stone')
  block(0,0,w+.48,d+.48,base)
  for(const s of sides){
    m.box(0,h-.37,s*b,w+.7,.44,.34,upper?pine:dark)
    m.box(s*a,h-.35,0,.33,.38,d+.71,dark)
    if(store){
      m.box(0,.89,s*(b-.31),w+.42,.27,.42,dark)
      if(s<0)m.box(0,base+.15,s*b,w,.3,.27,oak)
    }
    if(tower)for(const z of [-2.4,2.4]){
      m.box(s*a,h/2,z,.34,h,.34,red)
      block(s*a,z,.34,.34,h)
    }
  }
  for(let i=0;i<=bays;i++){
    const x=i*pitch-a
    m.box(x,h-.39,0,.24,.32,d+1.29,oak)
    if(store)m.box(x,.94,0,.34,.23,d+.4,oak)
    for(const s of sides){
      if(store){
        n.lathe(x,-.12,s*(b-.31),[[.39,0],[.39,.29],[.246,.36],[.22,.77],[.45,.79],[.45,.91],[0,.91]],ash,'stone',10)
        m.box(x,.34,s*(b-.31),.36,.88,.36,ash,'stone')
      }
      m.lathe(x,base,s*b,[[.25,0],[.25,.19],[.18,.27],[.164,h-base-.32]],upper?red:oak,'wood',10)
      block(x,s*b,.42,.42,h,base)
      n.face(s===1?0:2)
      corbel(n,s*x,h-.24,b,!!upper,false)
      n.face(0)
    }
  }
}

// A real opening in the fabric above each sill. The screen sits between
// the posts, with the lower panel visible on both sides.
function windowBay(m,n,block,x,z,width,y,top){
  const sill=y+.91
  m.box(x,y+.455,z,width,.91,.18,lime,'lime')
  m.box(x,sill,z,width,.13,.27,dark)
  m.box(x,(sill+top)/2,z,width-.16,top-sill,.06,0xe2ca9b,'paper')
  screen(n,x,(sill+top)/2,z+.066,width-.23,top-sill,9,1)
  block(x,z,width,.22,top+.4,y)
}

function rail(m,block,x,z,w,d,y){
  const count=Math.ceil((w+d)/1.54)
  for(let i=0;i<=count;i++){
    const f=i/count-.5
    m.box(x+w*f,y+.55,z+d*f,.116,1.1,.116,red)
  }
  for(const h of [.32,.93])m.box(x,y+h,z,w+.145,.115,d+.145,oak)
  block(x,z,w+.13,d+.13,y+1.08,y)
}

function stairs(m,n,block,x,start,end,low,high){
  const run=(end-start)/23,rise=(high-low)/23
  for(let j=0;j<23;j++){
    const z=start+run*(j+.5),top=low+(j+1)*rise
    m.box(x,top-.103,z,2.2,.206,Math.abs(run),oak)
    n.box(x,top-.027,z-run*.46,2.2,.055,.04,reed)
    block(x,z,2.2,Math.abs(run),top,top-.22)
  }
  for(const s of sides){
    const u=x+1.11*s
    for(const h of [-.075,.93])m.beam([u,low+h,start],[u,high+h,end],.135,h<0?.31:.114,dark)
    for(let i=0;i<=5;i++){
      const f=i/5,z=start+(end-start)*f,y=low+(high-low)*f
      m.box(u,y+.47,z,.114,1.15,.114,red)
      if(i<5)block(u,z+run*2.3,.14,Math.abs(run)*4.6,y+1.79,y-.24)
    }
  }
}

function sack(n,x,y,z){
  n.lathe(x,y,z,[[0,0],[.34,0],[.44,.24],[.39,.63],[.083,.83],[.15,.96],[0,.93]],reed,'wood',9)
  n.lathe(x,y+.79,z,[[.165,0],[.127,.065]],dark,'wood',9)
}

function crib(m,n,block,x,z,y,w,d){
  for(const s of sides){
    m.box(x,y+.62,z+s*d/2,w,1.24,.12,oak)
    m.box(x+s*w/2,y+.62,z,.13,1.24,d,dark)
    for(const h of [.22,1.11])n.box(x,y+h,z+s*(d/2+.07),w+.21,.08,.09,iron)
    for(const u of [-w/2,0,w/2])m.box(x+u,y+.68,z+s*d/2,.16,1.36,.2,dark)
    const a=[x-s*w/2,y+1,z+s*d/2],b=[x+s*w/2,y+1,z+s*d/2]
    const c=[x+s*w*.27,y+1.5,z],e=[x-s*w*.27,y+1.5,z]
    m.quad('stone',grain,a,b,c,e)
    m.quad('stone',grain,b,[b[0],b[1],z-s*d/2],c,c)
  }
  block(x,z,w+.2,d+.24,y+1.5,y)
}

function store(m,n,block,{w,d,base,eave:h,id}){
  const a=w/2,b=d/2
  for(let j=0;j<6;j++){
    const z=b+.24+(j+.5)*.36,y=base-(j+1)*base/7
    m.box(0,(y-.12)/2,z,3.4,y+.12,.36,ash,'stone')
    block(0,z,3.4,.36,y)
  }
  for(const s of sides){
    m.box(s*a,(h+base)/2,0,.21,h-base,d,lime,'lime')
    block(s*a,0,.21,d,h,base)
    for(const t of sides){
      const x=t*4.8,z=s*b
      m.box(x,(base+h-1.35)/2,z,4.8,h-base-1.35,.19,lime,'lime')
      for(let i=0;i<4;i++)m.box(x,h-1.34+i*.23,z,4.65,.124,.23,oak)
      for(const u of [-1.24,0,1.24])n.box(x+u,h-.87,z,.09,1.08,.27,dark)
      block(x,z,4.8,.23,h,base)
    }
    // Open door leaves hang back against the two front piers.
    m.box(s*3.56,base+1.66,b+.19,2.24,3.32,.12,oak)
    for(const y of [.45,2.8])n.box(s*3.56,base+y,b+.27,2.24,.14,.075,dark)
    block(s*3.56,b+.19,2.24,.12,base+3.32,base)
    if(id==='granary/north'){
      for(const z of [-1.74,1.74]){
        m.box(s*4.42,base+.14,z,3.46,.28,2.12,dark)
        for(let j=-1;j<=1;j++)for(const k of sides)sack(n,s*4.42+j,base+.28,z+k*.49)
        block(s*4.42,z,3.46,2.12,base+1.24,base)
      }
    }else crib(m,n,block,s*4.55,0,base,3.7,5.18)
  }
  m.box(0,(h+base)/2,-b,4.8,h-base,.2,oak)
  block(0,-b,4.8,.2,h,base)
}

// A windlass lifts the receiving sling through a cut in the gallery.
// The second bay holds the hand-off bench below the tally desk.
function hoist(m,n,block,{w,d,base,upper:y}){
  const a=w/2,b=d/2
  function deck(x,z,l,r){
    m.box(x,y-.16,z,l,.32,r,dark)
    block(x,z,l,r,y,y-.32)
  }
  deck(-2.5,0,10,d)
  deck(6.75,0,1.5,d)
  for(const s of sides){
    deck(4.25,s*2.9,3.5,1.4)
    rail(m,block,s*a,0,0,d,y)
    rail(m,block,4.25,s*2.2,3.5,0,y)
    if(s>0)rail(m,block,2.5,0,0,4.4,y)
    m.box(0,y-.38,s*b,w+.44,.43,.39,red)
  }
  rail(m,block,6,0,0,4.4,y)
  rail(m,block,0,b,w,0,y)
  // Project a low rain skirt over the two loading benches. The centre
  // stays open all the way up to the gallery beam for high cart loads.
  for(const s of sides){
    const x=s*5
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*1.26
      m.beam([u,y-.32,b],[u,y-.99,b+1.68],.13,.17,dark)
    }
    const l=x-2.55,r=x+2.55
    m.quad('tiles',0x6a7273,[l,y-.88,b+1.7],[r,y-.88,b+1.7],[r,y-.23,b],[l,y-.23,b],[0,0,2.65,.94])
    m.quad('wood',oak,[l,y-.99,b+1.7],[l,y-.34,b],[r,y-.34,b],[r,y-.99,b+1.7])
    m.box(x,y-.97,b+1.7,5.17,.19,.15,dark)
    block(x,b+.85,5.17,1.7,y-.49,y-1.07)
  }
  rail(m,block,-6.81,-b,1.38,0,y)
  rail(m,block,1.81,-b,11.38,0,y)
  stairs(m,n,block,-5,-10.5,-b,0,y)
  for(const x of [-9.9,-7.6,-5.3])for(const s of sides){
    const top=(x+10.5)*y/6.9
    m.box(-5+s*1.11,top/2-.1,x,.2,top+.17,.2,dark)
    block(-5+s*1.11,x,.2,.2,top)
  }
  // Two cheeks, a transverse drum with a crank, and a suspended platform.
  for(const x of [2.5,6]){
    m.box(x,y+1.07,0,.31,2.14,.43,red)
    block(x,0,.31,.43,y+2.14,y)
    for(const s of sides)n.beam([x,y+.03,s*1.58],[x,y+1.97,0],.15,.17,oak)
  }
  const axle=y+1.83
  m.beam([1.79,axle,0],[6.31,axle,0],.24,.24,iron)
  m.beam([2.87,axle,0],[5.61,axle,0],.56,.56,oak)
  for(let j=0;j<4;j++){
    const t=j*Math.PI/4
    n.beam([1.84,axle-.77*Math.cos(t),-.77*Math.sin(t)],[1.84,axle+.77*Math.cos(t),.77*Math.sin(t)],.078,.078,dark)
  }
  m.box(4.25,.82,0,2.42,.22,2.32,oak)
  for(const s of sides){
    for(const t of sides){
      n.beam([4.25+s*.89,axle,.23],[4.25+s*1.1,.85,t*1.07],.046,.046,reed)
      sack(n,4.25+s*.5,.93,t*.5)
      sack(n,-5+s*.58,.82,t*.49)
    }
  }
  block(4.25,0,2.42,2.32,axle+.28,.7)
  m.box(-5,.45,0,3.69,.74,2.44,oak)
  block(-5,0,3.69,2.44,1.78,base)
  const top=table(m,-5,y,1,2.84,1.14,true)
  volumes(n,-5,top,1,4,pine)
  block(-5,1,2.84,1.14,top+.37,y)
}

// Balance, sample measures and a separate clerk's counter face the lane.
function assay(m,n,block,{w,d,base:y,eave:h}){
  const b=d/2
  for(const s of sides){
    windowBay(m,n,block,s*6,b,3,y,h-.49)
    m.box(s*w/2,(y+h)/2,0,.19,h-y,d,lime,'lime')
    block(s*w/2,0,.19,d,h,y)
    const top=table(m,4*s,y,0,4.12,1.34,true)
    block(4*s,0,4.12,1.34,top+(s>0?2.14:.6),y)
    if(s<0)for(let i=-1;i<=1;i++){
      n.lathe(-4+1.19*i,top,0,[[.21,0],[.37,.37],[.37,.43],[.31,.43],[.31,.37],[0,.37]],oak,'wood',10)
      n.lathe(-4+1.19*i,top+.37,0,[[.31,0],[0,.146]],grain,'stone',10)
    }
    const x=4+s*1.18
    for(const t of sides)n.beam([x,top+1.68,0],[x,top+.49,t*.39],.026,.026,reed)
    m.lathe(x,top+.34,0,[[0,0],[.28,.035],[.45,.17],[.4,.17],[0,.04]],iron,'stone',12)
  }
  m.box(0,(h+y)/2,-b,w,h-y,.21,lime,'lime')
  block(0,-b,w,.21,h,y)
  m.box(4,y+1.76,0,.16,2,.16,dark)
  m.box(4,y+2.46,0,3.2,.14,.18,oak)
  n.box(4,y+2.67,0,.28,.28,.28,iron)
  for(const x of [-4.5,4.5])crib(m,n,block,x,-2.5,y,3.6,1.35)
}

function office(m,n,block,{w,d,base,upper:y,eave:h}){
  const a=w/2,b=d/2
  // Full-depth stairwell in the south aisle, with two cross landings.
  function floor(x,z,width,depth){
    m.box(x,y-.15,z,width,.3,depth,oak)
    block(x,z,width,depth,y,y-.3)
  }
  floor(-1.5,0,7.2,d)
  for(const s of sides){
    floor(3.6,s*5.325,3,3.75)
    m.box(s*a,(h+base)/2,0,.2,h-base,d,lime,'lime')
    block(s*a,0,.2,d,h,base)
    windowBay(m,n,block,s*3.4,b,3.4,base,y-.3)
    rail(m,block,s*a,b+.71,0,1.42,y)
    for(const u of [s*a,s*1.7]){
      m.box(u,y-.31,b+.65,.19,.24,1.89,dark)
      m.beam([u,y-1.57,b],[u,y-.4,b+1.32],.17,.18,red)
    }
    m.box(0,y-.4,s*b,w+.45,.45,.37,pine)
    m.box(s*a,y-.4,0,.33,.43,d+.27,dark)
  }
  m.box(0,(h+base)/2,-b,w,h-base,.21,lime,'lime')
  block(0,-b,w,.21,h,base)
  floor(0,b+.71,w,1.42)
  rail(m,block,0,b+1.42,w,0,y)
  rail(m,block,2.1,0,0,6.9,y)
  rail(m,block,3.6,3.45,3,0,y)
  stairs(m,n,block,3.4,3.45,-3.45,base,y)
  for(const level of [base,y]){
    const top=table(m,-2.96,level,1.28,3.24,1.27,true)
    block(-2.96,1.28,3.24,1.27,top+.47,level)
    for(const s of sides)volumes(n,-2.96+s*.96,top,1.28,s>0?5:3,pine)
    for(const x of [-4.32,-2.49,-.66])m.box(x,level+1.39,-6.57,.14,2.78,.8,dark)
    for(let j=0;j<4;j++){
      const v=level+.16+j*.66
      m.box(-2.49,v,-6.57,3.8,.095,.84,oak)
      for(const x of [-3.93,-3.12,-1.96,-1.14])volumes(n,x,v+.05,-6.49,3+j%3,j%2?red:pine)
    }
    block(-2.49,-6.57,3.8,.84,level+2.78,level)
  }
}

const fit={hoist,assay,store,office}

// One independent scene branch. No changes to the parcel generator, old
// address book or baked pages. The contacts stay active at every distance.
export function buildGranaryCourt(scene,materials,obstacle,low=false){
  const root=new Group(),items=[]
  root.name='五丈河转运仓'
  function add(mesh,id,x,y,z,yaw,radius,detail=false){
    place(root,mesh,x,y,z,yaw).name=id
    if(detail)for(const child of mesh.children)child.layers.set(1)
    const bounds=new Box3().setFromObject(mesh)
    fixedLayout(mesh)
    items.push({mesh,bounds,radius:radius*(low?.83:1)})
  }
  for(const lot of granaryLots){
    const {id,x,z,side,use}=lot,[c,s]=facing(lot),y=datum(x,z)
    const m=meshWriter(materials),n=meshWriter(materials)
    function block(u,v,w,d,h,min=0,roof){
      const a=x+c*u+s*v,b=z-s*u+c*v,lift=y-datum(a,b)
      obstacle(a,b,s?d:w,s?w:d,h+lift,min+lift,roof&&{...roof,side:!!s})
    }
    frame(m,n,block,lot)
    fit[use](m,n,block,lot)
    const shell=m.finish(id),detail=n.finish(id+'/detail')
    for(const mesh of [...shell.children])if(mesh.userData.nearDetail)detail.add(mesh)
    add(shell,id,x,y,z,side*Math.PI/2,330)
    add(detail,id+'/detail',x,y,z,side*Math.PI/2,79,true)
  }
  // Compile the short runs into two material batches, split at the old
  // connecting lane. Each wall has its own level and independent contact.
  for(const origin of [-620,-570]){
    const m=meshWriter(materials)
    for(const [x,z,a,b] of granaryWalls){
      const u=(x+a)/2,v=(z+b)/2
      if((u< -600)!==(origin===-620))continue
      const length=Math.hypot(x-a,z-b),y=datum(u,v),turn=x===a?1:0
      m.face(turn,u-origin,v+3168)
      m.box(0,y+1.1,0,length,2.2,.32,lime,'lime')
      m.box(0,y+.16,0,length,.6,.45,ash,'stone')
      m.box(0,y+2.16,0,length,.15,.46,dark)
      const count=Math.ceil(length/4.9)
      for(let j=0;j<=count;j++)m.box(length*(j/count-.5),y+1.13,0,.22,2.26,.41,oak)
      const width=turn?.83:length+.18,depth=turn?length+.18:.83
      // The wall cap is folded along its centre, with pitched end faces.
      for(const s of sides){
        const l=length/2+.09
        const p=[-s*l,y+2.21,s*.415],q=[s*l,y+2.21,s*.415]
        const r=[s*l,y+2.51,0],t=[-s*l,y+2.51,0]
        m.quad('tiles',0x737674,p,q,r,t,[0,0,length/1.92,.24])
        m.quad('tiles',0x737674,q,[s*l,y+2.21,-s*.415],r,r)
        if(s>0)m.quad('wood',dark,q,p,[-s*l,y+2.21,-s*.415],[s*l,y+2.21,-s*.415])
      }
      obstacle(u,v,width,depth,2.51)
    }
    const id='granary/enclosure/'+origin
    add(m.finish(id),id,origin,0,-3168,0,233)
  }
  scene.add(root)
  deferHiddenTransforms(root)
  const update=distanceGate(items,5,true)
  return (p,zoom=1)=>update(p,Math.min(1.65,zoom))
}
