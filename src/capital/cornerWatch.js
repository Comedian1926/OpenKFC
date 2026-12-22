import {meshWriter} from '../architecture/mesh.js'
import {tiledRoof} from '../architecture/roof.js'
import {corbel} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {wrapped} from './woven.js'
import {place} from '../craft.js'
import {datum} from './relief.js'
import {patrols} from './patrolPlan.js'
import {cornerWatches,watchStairs} from './cornerPlan.js'

const sides=[-1,1],red=0x873625,ink=0x48291d,oak=0x94603b,elm=0xaa7649
const green=0x355850,brass=0xc49653,stone=0xab9a85

// Two flights outside the inner parapet. The two short flights land
// directly on the coping, keeping the mounted lane underneath the hall.
function platform({m,n,block},{deckWidth:w,deckDepth:d,floor:y}){
  const {run,half,wall,inner,outer,head,steps,short}=watchStairs
  const end=head+steps*run,r=w/2,b=d/2,mid=y/2
  function board(x,z,width,depth,h){
    m.box(x,h-.17,z,width,.34,depth,oak)
    block(x,z,width,depth,h,h-.34)
    const count=Math.ceil(width/.41),pitch=width/count
    for(let j=0;j<count;j++)
      n.box(x+(j+.5-count/2)*pitch,h-.011,z,pitch-.014,.036,depth-.012,j%4?elm:oak)
  }
  function post(x,z,low,high){
    const ground=low===0
    m.box(x,(low+high)/2-.09,z,.32,high-low+.18,.32,red)
    m.box(x,low+.13,z,.47,.36,.47,stone,'stone')
    block(x,z,.47,.47,high,low-.18)
    if(ground)m.box(x,high-.36,z,.45,.19,.45,green)
  }
  function rail(x,z,a,c,h=y){
    const dx=a-x,dz=c-z,count=Math.ceil(Math.hypot(dx,dz)/.47)
    block((x+a)/2,(z+c)/2,Math.abs(dx)||.14,Math.abs(dz)||.14,h+1.11,h)
    for(const v of [.23,1.04])m.beam([x,h+v,z],[a,h+v,c],.15,.13,v<1?ink:red)
    for(let i=0;i<count;i++){
      const px=x+dx*i/count,pz=z+dz*i/count
      if(i%4===0){
        m.box(px,h+.54,pz,.164,1.2,.164,ink)
        n.box(px,h+1.154,pz,.2,.073,.2,green)
      }else n.box(px,h+.63,pz,.073,.82,.073,oak)
    }
  }
  function flight(x,z,dir,low,high,count){
    const rise=(high-low)/count,dx=dir*run
    for(let j=0;j<count;j++){
      const a=x+(j+.5)*dx,h=low+(j+1)*rise
      m.box(a,h-rise/2,z,run,rise,2*half,oak)
      n.box(a-dx*.47,h-.019,z,.043,.045,2*half+.015,elm)
      block(a,z,run,2*half,h,h-rise-.23)
    }
    for(const s of sides){
      const f=z+s*half
      for(const h of [-.086,1.035])m.beam([x,low+h,f],[x+dx*count,high+h,f],.165,h<0?.32:.13,h<0?ink:red,'wood',true)
      for(let j=0;j<=count;j++){
        const a=x+dx*j,h=low+rise*j
        m.box(a,h+.51,f,.088,1.06,.088,j%4?oak:red)
        if(j<count)block(a+dx/2,f,.322,.16,h+rise+1.11,h-.25)
      }
      for(let j=9;j<count-3;j+=10){
        const a=x+j*dx,h=low+j*rise
        post(a,f,low===9?9:0,h)
      }
    }
  }
  board(0,0,w,d,y)
  board(0,(inner+half+b)/2,head*2,inner+half-b,y)
  board(end+1.1,(inner+outer)/2,2.2,outer-inner+2*half,mid)
  rail(-r,-b+.08,r,-b+.08)
  rail(-head+.08,b,-head+.08,inner+half)
  rail(-head,inner+half-.08,head,inner+half-.08)
  rail(head-.08,b,head-.08,inner-half)
  rail(end,inner-half+.08,end+2.12,inner-half+.08,mid)
  rail(end+2.12,inner-half+.08,end+2.12,outer+half-.08,mid)
  rail(end+2.12,outer+half-.08,end,outer+half-.08,mid)
  for(const s of sides){
    rail(s*head,b-.08,s*r,b-.08)
    rail(s*(r-.08),b,s*(r-.08),wall+half)
    rail(s*(r-.08),wall-half,s*(r-.08),-b)
    flight(s*(r+short*run),wall,-s,9,y,short)
    post(s*1.1,inner+half-.31,0,y-.29)
    for(const z of [inner-half+.28,outer+half-.28])post(end+1.1+s*.81,z,0,mid-.29)
    m.beam([s*1.1,y-2.16,inner+.64],[s*1.1,y-.41,b-.12],.2,.24,ink)
    m.box(s*1.1,y-.43,(b+inner+half)/2,.24,.23,inner+half-b,ink)
  }
  flight(head,outer,1,0,mid,steps)
  flight(end,inner,-1,mid,y,steps)
  // A pair of bents at the ends and a second pair under the ridge.
  for(const x of [-r+.64,-2,2,r-.64]){
    m.box(x,y-.685,0,.36,.33,d-.08,green)
    for(const s of sides){
      post(x,s*2.93,9,y-.83)
      m.beam([x,y-2.24,s*2.93],[x,y-.71,s*(b-.25)],.18,.23,ink)
    }
  }
  for(const s of sides)for(const z of [2.93,b-.19])
    m.box(0,y-.435,s*z,w+.09,.26,.28,ink)
}

// The centre bay is always open from the rear landing to the lookout.
// The flanks of the long gallery have half-height shields and firing slits.
function shelter({m,n,block},{floor:y,eave:h,w,d,bays,rise,ring}){
  const a=w/2,b=d/2,hw=a+1.3,hd=b+1.3
  tiledRoof(m,hw*2,hd*2,rise,ring?'spire':'ash',h)
  block(0,0,hw*2,hd*2,h+rise,h-.79,{hw,hd,eave:h,rise,hip:ring?1:.49,wing:ring?1.08:.68})
  for(const s of sides){
    m.box(0,h-.39,s*b,w+.68,.42,.33,green)
    m.box(0,h-.633,s*b,w+.53,.093,.37,red)
    m.box(s*a,h-.52,0,.34,.38,d+.6,ink)
    for(let i=0;i<=bays;i++){
      const x=w*(i/bays-.5),z=s*b
      m.box(x,y+.134,z,.565,.268,.565,stone,'stone')
      m.lathe(x,y+.2,z,[[.223,0],[.19,h-y-.51]],red,'wood',12)
      block(x,z,.565,.565,h,y)
      n.face(s<0?2:0)
      corbel(n,x*s,h-.18,b,true,x*s===-a)
      n.face(0)
      if(s>0&&(ring||Math.abs(x)<3))silkLamp(n,x,h-.54,z+.48,1.04)
    }
    if(ring)continue
    const x=4*s,z=-b
    m.box(x,y+.49,z,3.86,.98,.206,ink)
    block(x,z,3.86,.217,y+2.43,y)
    for(const t of sides){
      m.box(x+t*1.13,y+1.686,z,1.41,1.43,.168,red)
      for(let i=-2;i<=2;i++)n.box(x+t*1.13+i*.255,y+1.685,z-.094,.052,1.39,.037,oak)
    }
    for(const v of [.27,.98,2.43])m.box(x,y+v,z,3.88,.128,.26,green)
    // Folded rear shutters, leaving a second view over the city side.
    for(const t of sides){
      m.box(x+t*1.41,y+1.43,b,.78,2.86,.144,oak)
      block(x+t*1.41,b,.78,.16,y+2.86,y)
      for(const v of [.22,1.21,2.61])n.box(x+t*1.41,y+v,b,.81,.085,.19,ink)
    }
  }
}

function bell({m,n,block},{floor:y,eave:h}){
  const x=-1.66,z=-1.16,bronze=0x887047
  m.box(x,h-.68,0,.3,.31,6.54,ink)
  for(const s of sides)m.box(x+s*.14,y+2.92,z,.074,1.1,.078,bronze,'gilt')
  m.lathe(x,y+.86,z,[[.51,.21],[.65,0],[.69,.064],[.57,.26],[.49,1.28],[.41,1.49],[.2,1.59],[0,1.61]],bronze,'gilt',24)
  for(const [r,v] of [[.613,1.04],[.545,1.56],[.501,2.1]])n.lathe(x,y+v,z,[[r,0],[r+.026,.034],[r,.065]],brass,'gilt',24)
  block(x,z,1.38,1.38,h,y+.86)
  m.beam([x,y+1.31,-1.79],[x,y+1.31,-3.17],.191,.2,oak,'wood',true)
  for(const v of [-2.02,-2.88]){
    m.box(x,y+2.33,v,.042,2.07,.045,ink)
    n.box(x,y+1.31,v,.215,.225,.063,brass,'gilt')
  }
  block(x,-2.48,.22,1.38,h,y+1.2)
}

function gallery({m,n,block},{floor:y}){
  for(const s of sides){
    const x=s*4,z=-2.31
    m.box(x,y+.13,z,2.46,.26,.71,ink)
    for(const t of sides)m.box(x+t*1.14,y+.76,z,.13,1.52,.69,red)
    for(const h of [.49,1.08])m.box(x,y+h,z,2.3,.095,.22,oak)
    for(let j=-6;j<=6;j++){
      const a=x+j*.155,h=y+1.79+.094*Math.cos(j)
      n.box(a,(h+y+.26)/2,z+.127,.034,h-y-.26,.034,elm)
      for(const t of sides)n.beam([a,h-.31,z+.127],[a+.047*t,h,z+.127],.048,.043,0xe0c594,'stone',true)
    }
    block(x,z,2.46,.71,y+1.9,y)
    // The signal standards mount on the exposed ends of the balcony.
    const a=s*7.55,b=-3.49
    m.box(a,y+2.93,b,.154,5.86,.154,ink)
    m.box(a+s*.41,y+5.41,b,1.38,.109,.11,red)
    for(let i=0;i<4;i++){
      const height=2.69-i*.19,u=a+s*(.204+i*.24)
      wrapped(m,'diamond',u,y+5.37-height/2,b,.238,height,.041,i===0?brass:red)
      n.box(u,y+5.49-height,b,.24,.103,.053,brass,'loom')
    }
    block(a,b,.17,.17,y+5.86,y)
  }
}

function prototype(lot,palette){
  const m=meshWriter(palette),n=meshWriter(palette),parts=[]
  const block=(x,z,w,d,h,min,roof)=>parts.push({x,z,w:w/2,d:d/2,h,min,roof})
  const kit={m,n,block}
  platform(kit,lot)
  shelter(kit,lot)
  if(lot.ring)bell(kit,lot)
  else gallery(kit,lot)
  const body=m.finish(lot.type),detail=n.finish(lot.type+'·栏花与器具')
  for(const mesh of [...body.children,...detail.children])mesh.userData.ownBatch=true
  return {body,detail,parts}
}

export function buildCornerWatches(root,props,palette,solid,coping){
  const models=new Map()
  for(const lot of cornerWatches){
    const {id,type,ring,edge,station,x,z,angle,axis,point}=lot
    if(!models.has(type))models.set(type,prototype(lot,palette))
    const {body,detail,parts}=models.get(type)
    const base=coping(patrols[ring][edge],station)-9
    place(root,body.clone(),x,base,z,angle).name=id
    place(props,detail.clone(),x,base,z,angle).name=id+'·栏花与器具'
    for(const part of parts){
      const [a,b]=point(part.x,part.z)
      solid.push({...part,x:a,z:b,axis,shift:base-datum(a,b)})
    }
  }
}
