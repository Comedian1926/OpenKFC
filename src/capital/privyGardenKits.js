import {tiledRoof} from '../architecture/roof.js'
import {corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {silkLamp} from '../architecture/silkLamp.js'
import {branch} from '../architecture/shops.js'
import {privyPoint,privyStair} from './privyGardenPlan.js'
import {privyRooms} from './privyGardenRooms.js'
import {courtOffset} from './scale.js'

const red=0x923524,ink=0x512e24,elm=0x865335,jade=0x335956,gold=0xc39752
const lime=0xd7c8a9,stone=0xa19482,paper=0xe8d6ad,both=[-1,1]

// Keep a single material batch per court and tier. Each builder and its
// collision writer share a local frame, including the roof's four faces.
function frame(work,l){
  function place(writer){
    const face=(side=0)=>writer.face((l.side+side)%4,l.x,l.z)
    face()
    return {...writer,face}
  }
  function block(u,v,w,d,h,min=0,roof){
    const [x,z]=privyPoint(l,u,v),turn=!!(l.side%2)
    work.contacts.push({owner:l.id,x,z,w:(turn?d:w)/2,d:(turn?w:d)/2,h,min,roof:roof&&{...roof,side:turn}})
  }
  return {m:place(work.m),n:place(work.n),far:place(work.far),block,low:work.low}
}

function rail({m,n,block},x,y,z,w,d){
  const count=Math.ceil((w+d)/.52)
  for(const h of [.18,.96])m.box(x,y+h,z,w+.13,.112,d+.13,h>.5?red:ink)
  for(let i=0;i<=count;i++){
    const t=i/count-.5,a=x+t*w,b=z+t*d,r=i%3?.063:.11
    m.box(a,y+.565,b,r,.8,r,elm)
    if(!(i%3))n.box(a,y+1.055,b,.146,.093,.146,gold)
    if(i<count)n.beam([a,y+(i%2?.29:.85),b],[a+w/count,y+(i%2?.85:.29),b+d/count],.049,.042,jade)
  }
  block(x,z,w+.13,d+.13,y+1.09,y)
}

function loft(work,l){
  const {m,n,far,block}=work,{w,d,deck:[base,y]}=l
  const {z,width,run,steps}=privyStair,a=w/2,b=d/2,r=run/2
  function floor(x,v,w,d){
    m.box(x,y-.11,v,w,.22,d,elm)
    block(x,v,w,d,y,y-.22)
  }
  far.box(0,y-.11,0,w,.22,d,elm)
  for(const t of both){
    const edge=z+t*width/2
    if(!l.bridge){
      floor(0,(edge+t*b)/2,w,b-t*edge)
      floor(t*(a+r)/2,z,a-r,width)
      rail(work,0,y,edge,run,0)
      m.beam([-r,base+.94,edge],[r,y+.94,edge],.11,.112,red)
      m.beam([-r,base+.11,edge],[r,y+.11,edge],.13,.23,ink)
      for(let i=0;i<=steps;i+=2)m.box(run*i/steps-r,base+.5+(y-base)*i/steps,edge,.09,.96,.09,elm)
      block(0,edge,run,.12,y,base)
      // One opening per tower, only where the elevated gallery docks.
      const socket=l.use==='painting'?1:l.use==='album'?-1:0
      if(t===socket){
        for(const s of both)rail(work,t*a,y,s*(b+1.8)/2,0,b-1.8)
      }else rail(work,t*a,y,0,0,d)
    }
    rail(work,0,y,t*b,w,0)
    for(const out of [m,far]){
      out.box(0,y-.205,t*b,w+.15,.36,.46,jade)
      out.box(0,y-.04,t*b,w+.18,.078,.521,red)
    }
    far.box(0,y+.92,t*b,w,.16,.15,red)
    n.face(t===1?0:2)
    n.panel('beamPaint',0,y-.215,b+.232,w,.24,paper,[0,0,l.bays,1])
    n.face()
  }
  if(l.bridge){
    floor(0,0,w,d)
    for(let i=1;i<21;i++)n.box(w*(i/21-.5),y+.003,0,.014,.006,d,ink)
    return
  }
  rail(work,-r,y,z,0,width)
  for(let i=0;i<steps;i++){
    const tread=run/steps,x=tread*(i+.5)-r,h=base+(y-base)*(i+1)/steps
    m.box(x,(base+h)/2,z,tread,h-base,width,elm)
    n.box(x-tread/2+.022,h-.024,z,.046,.05,width,ink)
    block(x,z,tread,width,h,base)
  }
}

// A two-pitch covered bridge fits below both tower eaves. Stop at the
// shared cheeks, without projecting a hip or an end finial into a room.
function spanRoof(out,{hw:a,hd:b,eave:e,rise,tint}){
  for(const t of both){
    out.face(t>0?0:2)
    const pt=(x,i,h)=>[x,e+rise*i*(.53+.47*i)+h,b*(1-i)]
    for(let j=0;j<6;j++){
      const u=j/6,v=(j+1)/6
      out.quad('tiles',tint,pt(-a,u,0),pt(a,u,0),pt(a,v,0),pt(-a,v,0),[0,2*u,a,2*v])
      out.quad('wood',ink,pt(-a,u,-.2),pt(-a,v,-.2),pt(a,v,-.2),pt(a,u,-.2))
    }
    out.box(0,e-.11,b,a*2,.22,.14,jade)
  }
  out.face()
  out.box(0,e+rise+.08,0,a*2,.305,.15,0x86928b,'stone')
}

function elevation(work,l,t){
  const {m,n,far,block,low}=work,{w,d,pitch,bays,roof,deck,over,bridge}=l
  const side=t>0?0:2,b=d/2,e=roof.eave,head=deck[1]?deck[1]-.4:e-.62
  const row=t>0?l.front:l.rear,rich=!!deck[1]&&!bridge
  for(const out of [m,n,far])out.face(side)
  for(const out of [m,far]){
    out.box(0,e-.38,b,w+.2,.44,.312,jade)
    out.box(0,e-.15,b,w+.25,.076,.368,red)
  }
  block(0,t*b,w+.2,.32,e,e-.6)
  if(!low)rafterEnds(n,w,b,e,over,roof.wing,rich)
  for(let i=0;i<=bays;i++){
    const u=i*pitch-w/2,x=u*t,r=rich?.16:.128
    m.lathe(x,.16,b,[[r+.082,0],[r+.082,.102],[r+.015,.23],[r,.24]],stone,'stone',8)
    m.lathe(x,.39,b,[[r,0],[r*.9,e-.54]],red,'wood',low?7:10)
    far.box(x,e/2,b,2*r,e,2*r,red)
    block(u,t*b,2*r+.14,2*r+.14,e)
    m.box(x,e-.69,b,.41,.235,.42,ink)
    m.beam([x,e-.68,b],[x,e-.36+roof.wing*(Math.abs(x)/roof.hw)**4.5,b+over-.18],.16,.19,red)
    corbel(n,x,e-.14,b,rich,rich&&i===(t>0?0:bays))
    for(const y of [.43,e-.75])n.box(x,y,b,r*2+.02,.07,r*2+.02,gold)
    if(i===bays)continue
    const v=u+pitch/2,k=t*v,kind=row[i],span=pitch-2*r
    n.panel('beamPaint',k,e-.38,b+.159,span,.296,0xf4d9a6,[0,0,2,1])
    if(kind==='D'){
      m.box(k,head-.08,b,span,.16,.238,ink)
      block(v,t*b,span,.24,head,head-.16)
      if(!l.ends&&!bridge){
        for(const s of both){
          m.box(k+s*(span/2-.054),(head+.16)/2,b,.11,head-.16,.23,ink)
          if(t>0)silkLamp(n,k+s*pitch/2,head-.066,b+.38,.75)
        }
      }
    }else if(kind!=='R'){
      const sill=kind==='W'?1.04:head+.045
      m.box(k,(sill+.16)/2,b,span+.04,sill-.16,.164,lime,'lime')
      far.box(k,head/2,b,span,head,.16,lime,'lime')
      if(kind==='W'){
        m.box(k,(sill+head)/2,b,span,head-sill,.076,paper,'paper')
        m.box(k,sill,b,span,.113,.23,ink)
        for(const s of both){
          n.face(s>0?side:(side+2)%4)
          screen(n,s*k,(sill+head)/2,s*b+.056,span,head-sill,low?4:6,low?1:2)
        }
        n.face(side)
      }
      block(v,t*b,span,.23,head)
    }
  }
  for(const out of [m,n,far])out.face()
  for(let i=0;i<bays;i++)if(row[i]==='R')rail(work,(i+.5)*pitch-w/2,.16,t*b,pitch-.28,0)
}

export function gardenHouse(batch,l){
  const work=frame(batch,l),{m,n,far,block}=work,{roof,w,d,deck}=l
  const {hw,hd,eave:e,rise}=roof
  for(const out of [m,far]){
    if(l.bridge)spanRoof(out,roof)
    else tiledRoof(out,2*hw,2*hd,rise,out===m?'slate':'house',e,0,null,false,0,0,false,0,roof,l.over)
    out.box(0,.025,0,w+(l.bridge?-.4:.4),.21,d+.4,stone,'stone')
  }
  block(0,0,2*hw,2*hd,e+rise,e-.4,roof)
  m.box(0,.145,0,w+(l.bridge?-.31:.31),.03,d+.31,elm)
  block(0,0,w+(l.bridge?-.4:.4),d+.4,.16)
  if(deck[1])loft(work,l)
  for(const t of both){
    elevation(work,l,t)
    const h=deck[1]??e,x=t*w/2
    if(!l.bridge){
      m.box(x,e-.35,0,.29,.38,d+.28,ink)
      if(!l.ends){
        for(const out of [m,far]){
          out.box(x,.39,0,.27,.46,d-.24,stone,'stone')
          out.box(x,(h+.44)/2,0,.172,h-.78,d-.24,lime,'lime')
          out.box(x,.62,0,.209,.096,d-.21,red)
        }
        block(x,0,.27,d,h)
        if(deck[1]){
          for(const s of both){
            const bottom=(l.use==='painting'&&t===1||l.use==='album'&&t===-1)?6.54:h
            m.box(x,(e+bottom)/2,s*1.8,.214,e-bottom,.214,red)
            block(x,s*1.8,.22,.22,e,h)
          }
          m.box(x,h-.19,0,.32,.32,d,jade)
        }
      }
    }
  }
  for(let i=1;i<l.bays;i++){
    const x=i*l.pitch-w/2
    m.box(x,e-.37,0,.21,.29,d+.39,ink)
    for(const t of both)n.beam([x,e-.47,t*d*.48],[x,e-.97,t*(d/2-.11)],.125,.15,red)
  }
  privyRooms(work,l)
}

// Spring the arch above a straight reveal. Each collision strip begins
// at the lower of its two spring heights, inside the stone voussoir.
function arch({m,n,far,block}){
  const r=1.58,h=2.28,top=3.69
  for(const t of both){
    const a=t*(2.5+r)/2
    for(const out of [m,far]){
      out.box(a,top/2,0,2.5-r,top,.53,lime,'lime')
      out.box(a,.24,0,2.58-r,.52,.71,stone,'stone')
      out.box(t*(r+.066),h/2,0,.132,h,.66,ink)
    }
    block(a,0,2.58-r,.71,4.12)
  }
  function point(i,z,extra=0){
    const a=Math.PI*i/16
    return [(r+extra)*Math.cos(a),h+(1.09+extra)*Math.sin(a),z]
  }
  for(let i=0;i<16;i++){
    const a=point(i,0),b=point(i+1,0)
    block((a[0]+b[0])/2,0,a[0]-b[0],.66,4.12,Math.min(a[1],b[1]))
    for(const t of both){
      const j=t>0?i:i+1,k=t>0?i+1:i
      const p=point(j,t*.265),q=point(k,t*.265)
      for(const out of [m,far])
        out.quad('lime',lime,q,p,[p[0],top,p[2]],[q[0],top,q[2]])
      n.quad('stone',i%2?0xab9b82:0xc2ae8d,point(k,t*.335),point(j,t*.335),
        point(j,t*.335,.183),point(k,t*.335,.183))
      m.beam(point(j,t*.29),point(k,t*.29),.077,.089,red)
    }
    m.quad('stone',stone,point(i,-.33),point(i,.33),point(i+1,.33),point(i+1,-.33))
  }
}

export function gardenWall(batch,line){
  const [x,z,a,b]=line,w=Math.hypot(a-x,b-z),gate=line.gate
  const work=frame(batch,{x:(x+a)/2,z:(z+b)/2,side:x===a?1:0,id:line.id})
  const {m,n,far,block}=work,h=gate?3.69:2.19,r=gate?.62:.41,rise=gate?.37:.26
  if(gate)arch(work)
  else{
    for(const out of [m,far]){
      out.box(0,h/2,0,w,h,.32,lime,'lime')
      out.box(0,.18,0,w,.39,.47,stone,'stone')
    }
    block(0,0,w,.47,h+rise+.08)
    for(let i=0,k=Math.ceil(w/4.8);i<=k;i++)m.box((w-.22)*(i/k-.5),h/2,0,.22,h,.39,0xb59876,'stone')
  }
  for(const out of [m,far]){
    out.box(0,h-.065,0,w+.05,.14,r*1.9,jade)
    out.box(0,h+rise,0,w+.09,.145,.162,0x687571,'stone')
    for(const t of both){
      const u=t*w/2,v=t*r
      out.quad('tiles',0x627571,[-u,h,v],[u,h,v],[u,h+rise,0],[-u,h+rise,0],[0,0,w,.68])
      out.quad('tiles',jade,[u,h,v],[u,h,-v],[u,h+rise,0],[u,h+rise,0])
      if(out===m&&!work.low)for(let i=0,k=Math.ceil(w/.36);i<k;i++){
        const p=w*((i+.5)/k-.5)
        n.beam([p,h+.013,v],[p,h+rise+.014,0],.071,.067,0x81918b,'tiles')
      }
    }
  }
}

export function gardenBed(batch,bed){
  const {m,n,block,low}=frame(batch,{...bed,side:0}),{w,d}=bed
  m.box(0,.11,0,w,.26,d,stone,'stone')
  m.box(0,.245,0,w-.18,.024,d-.18,0x584937,'lime')
  for(const t of both){
    m.box(0,.266,t*(d-.126)/2,w,.119,.126,0xbcab92,'stone')
    m.box(t*(w-.126)/2,.266,0,.126,.119,d-.252,0xbcab92,'stone')
  }
  block(0,0,w,d,.326)
  const across=w>d,long=Math.max(w,d),size=Math.min(1,Math.min(w,d)*.62)
  for(const [i,k] of [-.32,-.14,0,.14,.32].entries()){
    const x=across?k*long:0,z=across?0:k*long
    if(i%2){
      const r=size*(i===1?.49:.36),h=r*2.7
      m.lathe(x,.25,z,[[r*.81,0],[r,.27*h],[r*.59,.57*h],[r*.75,.86*h],[0,h]],0x757768,'stone',6)
      block(x,z,2*r,2*r,h+.25)
    }else if(!low||i===2)branch(n,x,.25,z,(.74+.13*i)*size,Math.round(bed.x*12+bed.z+i),.14)
  }
}

// Union the short orthogonal runs before drawing their top faces. The
// shared court UV origin lets an arm meet an archived path at its edge.
export function gardenPaving(floor,paths){
  const rects=paths.map(([x,z,a,b,width])=>{
    const dx=x===a?width/2:0,dz=z===b?width/2:0
    return [Math.min(x,a)-dx,Math.max(x,a)+dx,Math.min(z,b)-dz,Math.max(z,b)+dz]
  })
  // A turn needs its outside quadrant too. Preserve square thresholds
  // at free ends instead of extending every strip through the door.
  const joints=new Map()
  for(const [x,z,a,b,width] of paths)for(const [u,v] of [[x,z],[a,b]]){
    const key=u+','+v,r=width/2
    if(joints.has(key)){
      const h=Math.min(r,joints.get(key))
      rects.push([u-h,u+h,v-h,v+h])
    }
    joints.set(key,r)
  }
  const cuts=[...new Set(rects.flatMap(([l,r])=>[l,r]))].sort((a,b)=>a-b)
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i]
    const strips=rects.filter(([x,a])=>x<r&&a>l).sort((a,b)=>a[2]-b[2])
    for(let j=0;j<strips.length;j++){
      let [,,a,b]=strips[j]
      while(strips[j+1]?.[2]<=b)b=Math.max(b,strips[++j][3])
      floor.quad('road',0xffffff,[l,.022,b],[r,.022,b],[r,.022,a],[l,.022,a],
        [l/3.4,(b-courtOffset)/3.4,r/3.4,(a-courtOffset)/3.4])
    }
  }
}
