// Dongjing Meng Hua Lu II describes viewing mounted processions from
// a pavilion. The raised north-facing stand and its site are conjectural.
import {teaService} from '../architecture/shops.js'
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {columnBase,corbel,rafterEnds,railPattern,screen} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'

const sides=[-1,1],red=0x83392b,elm=0x70422e,ink=0x3a2b23,green=0x47675d
const stone=0xa99d87,ochre=0xc19d68
const floor=1.44,eave=5.23
const roof={hw:5.52,hd:4.14,rise:2.24,eave,hip:.82,wing:.78,sweep:.12,tint:0x828789,crown:true}

export function streetStand({homes,materials,obstacle,structures}){
  const m=meshWriter(materials,317)
  const x=39,z=162.4
  function block(u,v,w,d,h,min=0,profile=null){
    obstacle(x+u,z+v,w,d,h,min,profile)
  }
  // Plinth, dressed curb and a flush landing. Clear the full six-metre road.
  m.box(0,.637,0,9.85,1.354,6.96,0xab9b80,'lime')
  // Keep the landing and the rear intact. Recess only the street-facing
  // strip so the joints between the facing stones have a solid dark bed.
  function frontCourse(half,depth,y,height,inner,cuts,colors,bed,edge){
    const strip=.12,front=-depth,back=front+strip
    m.box(0,y,strip/2,half*2,height,depth*2-strip,colors[0],'stone')
    m.box(0,y,front+strip/2,inner*2,height,strip,colors[0],'stone')
    for(const s of sides){
      const span=half-inner
      m.box(s*(inner+span/2),y-.008,back-.037,span,height-.016,.074,bed,'stone')
      let start=inner
      for(const [i,end] of cuts.entries()){
        const left=start+(i===0?0:.019),right=end-(end===half?0:.019)
        const u=s*(left+right)/2,w=right-left
        const tint=colors[i%colors.length]
        const setback=i%2?.009:0
        const face=front+setback
        m.box(u,y-edge/2,(face+back)/2,w,height-edge,back-face,tint,'stone')
        // A narrow sloping arris catches daylight above the rough face.
        const a=u-w/2,b=u+w/2,top=y+height/2
        m.quad('stone',0xc5b79d,[b,top-edge,face],[a,top-edge,face],
          [a,top,face+edge],[b,top,face+edge],[0,0,w*.48,edge*1.414])
        m.box(u,top-edge/2,(face+edge+back)/2,w,edge,back-face-edge,tint,'stone')
        for(const side of sides){
          const x=u+side*w/2
          const p=[x,top-edge,face],q=[x,top-edge,face+edge],r=[x,top,face+edge]
          if(side>0)m.quad('stone',tint,p,r,q,q)
          else m.quad('stone',tint,p,q,r,r)
        }
        start=end
      }
    }
  }
  frontCourse(5.04,3.56,.143,.31,1.94,[2.74,3.69,4.53,5.04],
    [0x8c8371,0x978c78,0x887f70,0xa09480],0x554e44,.038)
  m.box(0,1.262,0,10.04,.117,7.11,0x85755d,'stone')
  frontCourse(5.1,3.6,1.37,.14,1.94,[2.64,3.47,4.32,5.1],
    [stone,0xb9ac94,0xa39783,0xb4a78e],0x594f42,.032)
  for(const s of sides){
    // Recessed neck below the coping and a projecting foot above the curb.
    m.box(s*3.49,1.191,-3.505,3.04,.052,.092,0x716451,'stone')
    m.box(s*3.485,.332,-3.51,3.03,.068,.094,0xa99c85,'stone')
    // Alternate long and short returns around each street corner.
    for(let row=0;row<3;row++){
      const y=.498+row*.264,w=row===1?.34:.49,d=row===1?.49:.34
      const tint=[0xa89a83,0x968a76,0xb0a18a][row]
      m.box(s*(5.01-w/2),y,-3.495,w,.25,.108,tint,'stone')
      m.box(s*4.969,y,-3.441+d/2,.082,.25,d,tint,'stone')
    }
  }
  block(0,0,10.2,7.2,floor)
  for(let i=0;i<7;i++){
    const v=-3.6-(6.5-i)*.34,h=(i+1)*.18
    // Keep the original seat, tread width and 25 mm nose projection.
    const half=1.66,lip=1.68,front=v-.195,joint=v-.139,back=v+.17
    const bed=h-.0875,cut=h-.034,riser=0x897e6c
    m.box(0,(bed-.028)/2,v,2*half,bed+.028,.34,riser,'stone')
    m.box(0,(bed+h)/2,(joint+back)/2,2*half,h-bed,back-joint,0xb9ad97,'stone')

    // The bevel meets the flat tread at its exact height. Carry the
    // tread's stone grain over the arris, down the face and underneath.
    const section=u=>[[u,h,joint],[u,cut,front],[u,bed,front],[u,bed,joint]]
    const left=section(-lip),right=section(lip)
    const u0=(half-lip)*.48,u1=(half+lip)*.48
    let t=back-joint
    const colors=[0xd6c9b0,0x928674,0x6f6454,riser]
    for(const [j,tint] of colors.entries()){
      const k=(j+1)%4
      const next=t+Math.hypot(left[k][1]-left[j][1],left[k][2]-left[j][2])
      m.quad('stone',tint,left[j],right[j],right[k],left[k],[u0,t,u1,next])
      t=next
    }
    for(const cap of [left,right.slice().reverse()]){
      const uv=cap.flatMap(([,y,z])=>[(z-front)*.48,y-bed])
      m.quad('stone',riser,...cap,uv)
    }
    block(0,v,3.32,.34,h)
    for(const s of sides){
      m.box(s*1.78,h/2+.107,v,.245,h+.26,.34,0x877d6d,'stone')
      block(s*1.78,v,.245,.34,h+.24)
    }
  }
  for(const s of sides){
    m.beam([s*1.78,.354,-5.99],[s*1.78,1.636,-3.57],.293,.125,stone,'stone',true)
    for(const u of (s<0?[-2.15,2.15]:[-4.66,-2.15,2.15,4.66])){
      m.box(u,.78,s*3.462,.27,.96,.155,stone,'stone')
    }
    for(let j=-5;j<=5;j++){
      if(s<0&&Math.abs(j*.88)>1.94)continue
      m.box(j*.88,1.369,s*3.601,.016,.124,.009,0x746956,'detail:stone')
    }
    for(const v of [-3.17,0,3.17])m.box(s*4.906,.78,v,.157,.96,.28,stone,'stone')
  }
  function post(u,v){
    m.box(u,floor+.082,v,.465,.164,.465,stone,'stone')
    columnBase(m,u,floor-.12,v,true)
    m.lathe(u,floor+.29,v,[[.166,0],[.174,1.52],[.148,3.375]],red,'wood',12)
    block(u,v,.347,.347,eave,floor)
  }
  // Four corner fans, one per corner. Radial braces meet the cross beams.
  for(const s of sides){
    for(const u of [-4.29,-1.95,1.95,4.29]){
      // Pull the two intermediate street posts back to clear the diagonal
      // views. Paired projecting beams carry the original bracket line.
      const recessed=s===-1&&Math.abs(u)<2
      post(u,recessed?-1.48:s*2.91)
      if(recessed){
        m.box(u,4.674,-2.133,.264,.283,2.139,elm)
        m.box(u,4.474,-1.528,.364,.133,.577,green)
        m.beam([u,4.113,-1.48],[u,4.581,-2.834],.172,.187,red,'wood',true)
        m.box(u,4.116,-1.518,.274,.103,.374,ochre)
      }
      if(s===1)m.box(u,4.96,0,.194,.299,6.47,elm)
    }
    post(s*4.29,0)
  }
  for(let side=0;side<4;side++){
    m.face(side)
    const a=side%2?2.91:4.29,b=side%2?4.29:2.91
    m.box(0,4.684,b,a*2+.36,.276,.232,red)
    m.box(0,4.49,b,a*2+.37,.11,.197,green)
    m.box(0,5.046,b+.61,a*2+.66,.179,.218,elm)
    for(const u of (side%2?[-a,0,a]:[-a,-1.95,1.95,a]))corbel(m,u,5.042,b,true,u===-a)
    rafterEnds(m,a*2,b,eave,1.23,.78,true)
  }
  m.face(0)
  // Rolled reed sunshades tied up in the side bays leave the centre
  // open. Each end is anchored to the beam above the railing.
  for(const s of sides){
    const u=s*3.118,v=-2.935
    const bottom=s<0?3.951:4.088
    // Keep the original low points of the reeds and the bindings.
    const top=4.45,radius=.12,cy=bottom+.03,width=2.095
    const drop=top-cy,exposed=drop-radius
    m.box(u,cy+drop/2,v,2.052,drop,.032,0xe3c18b,'reed')
    const rows=Math.round(exposed/.06)
    for(let j=0;j<rows;j++){
      const y=cy+radius+j*exposed/rows
      m.box(u,y,v-.019,2.048,j===0 ? .036 : .012,.009,
        j===0 ? 0x693e26 : 0x956535,'detail:wood')
    }
    for(const t of sides)m.box(u+t*.99,cy+drop/2,v-.022,.052,drop,.042,green)
    m.box(u,cy,v,2.18,.067,.067,elm)

    // Put the texture seam at the top, inside the hanging sheet.
    const ring=(x,a,r=radius)=>[x,cy-r*Math.cos(a),v+r*Math.sin(a)]
    function cap(p,q){
      const c=[p[0],cy,v]
      m.quad('reed',0xc58c50,p,q,c,c,
        [.5+p[2]-v,.5+p[1]-cy,.5+q[2]-v,.5+q[1]-cy,.5,.5,.5,.5])
    }
    const left=u-width/2,right=u+width/2
    const facets=24,step=2*Math.PI/facets
    for(let j=0;j<facets;j++){
      const a=j*step-Math.PI,b=(j+1)*step-Math.PI,mid=(a+b)/2
      const l0=ring(left,a),r0=ring(right,a),l1=ring(left,b),r1=ring(right,b)
      // Warm exposed reeds and a darker underside within the eaves' shade.
      const crest=Math.max(0,.94*Math.abs(Math.sin(mid))-.34*Math.cos(mid))
      m.quad('reed',0xffedbc,l0,r0,r1,l1,
        [0,j*step*radius,width*.48,(j+1)*step*radius],.24+.76*crest*crest)
      cap(l0,l1)
      cap(r1,r0)
    }

    // Tangent straps run from the beam around the underside and back up.
    // The raised linen centre has two folded red selvages.
    const inside=radius-.002,anchor=.04
    const shoulder=Math.PI/2+Math.asin(inside/Math.hypot(drop,anchor))-Math.atan2(anchor,drop)
    const profile=[[-.064,0],[-.04,.029],[.04,.029],[.064,0]]
    const across=[0]
    for(const [i,[dx,h]] of profile.entries()){
      const [nextX,nextH]=profile[(i+1)%profile.length]
      across.push(across[i]+Math.hypot(nextX-dx,nextH-h))
    }
    const steps=8
    for(const t of sides){
      const x=u+t*.686
      let prev,run=0
      for(let j=-steps-1;j<=steps+1;j++){
        const row=profile.map(([dx,h])=>Math.abs(j)>steps
          ? [x+dx,top,v+Math.sign(j)*(anchor+h)]
          : ring(x+dx,j*shoulder/steps,inside+h))
        if(prev){
          const next=run+Math.hypot(row[1][1]-prev[1][1],row[1][2]-prev[1][2])
          const shade=1-.48*Math.max(0,Math.cos((j-.5)*shoulder/steps))
          for(let k=0;k<profile.length;k++){
            const n=(k+1)%profile.length
            m.quad('loom',k===1?0xfff1d2:red,prev[k],prev[n],row[n],row[k],
              [across[k],run,across[k+1],next],shade)
          }
          run=next
        }
        prev=row
      }
    }
  }
  // Visible soffit with stepped framing over the central bay.
  m.box(0,5.158,0,8.84,.104,6.06,elm)
  for(const s of sides){
    m.box(0,5.036,s*1.66,4.04,.173,.183,green)
    for(let i=-2;i<=2;i++)m.box(i*.61,5.061,s*2.29,.08,.106,1.17,elm)
  }
  tiledRoof(m,roof.hw*2,roof.hd*2,roof.rise,'slate',eave,0,null,true,0,0,true,317,roof)
  m.face(0)
  block(0,0,roof.hw*2,roof.hd*2,eave+roof.rise+.42,4.45,roof)

  // A person approaching from the street sees open bays, not a shop counter.
  function streetDiamond(x,pitch){
    // Four mitred timbers meet the rails at their upper and lower tips.
    // Leave the centre and the spaces beside the posts completely open.
    const y=floor+.473,rx=pitch*.32,ry=.314
    const ring=(r,z)=>[[x+rx*r,y,z],[x,y+ry*r,z],
      [x-rx*r,y,z],[x,y-ry*r,z]]
    const front=ring(1,.029),back=ring(1,-.029)
    const inner=ring(.68,.029),rearInner=ring(.68,-.029)
    const run=Math.hypot(rx,ry)*.48
    for(let i=0;i<4;i++){
      const k=(i+1)%4,uv=[i*run,0,(i+1)*run,.058]
      m.quad('wood',0xeec487,front[i],front[k],inner[k],inner[i],uv)
      m.quad('wood',0xc18956,back[k],back[i],rearInner[i],rearInner[k],uv)
      m.quad('wood',0xb77443,back[i],back[k],front[k],front[i],uv)
      m.quad('wood',0x995731,inner[i],inner[k],rearInner[k],rearInner[i],uv)
    }
  }
  function balustrade(side,u,v,w,count){
    m.face(side,u,v)
    if(side===2){
      // Local +X points toward world -X. Start at the existing side-rail
      // corner post and stop the inner cap two metres from the centreline.
      const inward=Math.sign(u),inset=.113
      const span=w-inset,pitch=span/count,centre=-inward*inset/2
      // A projecting handrail above a darker neck, with a separate sill.
      m.box(centre,floor+.143,.005,span,.096,.088,0xd48b53)
      m.box(centre,floor+.788,.005,span,.066,.082,0xad5234)
      m.box(centre,floor+.839,.005,span,.064,.096,0xe8b574)
      for(let j=1;j<=count;j++){
        const a=inward*(j*pitch-w/2)
        m.box(a,floor+.464,0,.112,.928,.13,0xc56842)
        m.box(a,floor+.949,0,.136,.069,.136,0xe8bc81)
        streetDiamond(a-inward*pitch/2,pitch)
      }
    }else{
      for(const h of [.143,.819])m.box(0,floor+h,0,w,.097,.113,red)
      for(let j=0;j<=count;j++){
        const a=w*(j/count-.5)
        m.box(a,floor+.482,0,.102,.938,.11,elm)
        m.box(a,floor+.949,0,.136,.069,.133,ochre)
        if(j<count)railPattern(m,a+w/count/2,floor,0,w/count,true)
      }
    }
    block(u,v,side%2?.14:w,side%2?w:.14,floor+.99,floor)
    m.face(0)
  }
  for(const s of sides){
    balustrade(2,s*3.418,-3.29,2.926,4)
    balustrade(s===1?1:3,s*4.88,0,6.59,8)
    balustrade(0,s*3.418,3.29,2.926,4)
    // Seated places are behind the sightline of standing visitors.
    const u=s*3.17
    m.box(u,floor+.478,1.816,1.878,.096,.58,red)
    for(const t of sides){
      m.box(u+t*.677,floor+.221,1.816,.176,.446,.459,elm)
      m.box(u+t*.677,floor+.046,1.816,.246,.092,.524,ink)
    }
    m.box(u,floor+.241,1.816,1.486,.074,.091,elm)
    block(u,1.816,1.88,.58,floor+.526,floor)
    // The outer end stays free for sitting, with a bound reed mat. At the
    // inner end a guest has set down tea or a fan to look towards the road.
    const x=u+.395*s,y=floor+.526,z=1.816
    m.box(x,y+.018,z,.927,.036,.514,0xb58b52,'reed')
    for(let j=-10;j<=10;j++)m.box(x+j*.042,y+.039,z,.034,.009,.49,j%3?0xd0a967:0xbc9754,'reed')
    for(const t of sides){
      m.box(x+.442*t,y+.029,z,.044,.048,.519,green,'loom')
      m.box(x,y+.027,z+t*.24,.923,.041,.037,green,'loom')
    }
    const a=u-.482*s
    if(s>0){
      teaService(m,a,y,z)
      block(a,z,.68,.385,y+.283,y)
    }else{
      const point=(i,r)=>[a+.107+r*Math.sin(Math.PI*i/14),y+.044,z+r*Math.cos(Math.PI*i/14)]
      for(let i=0;i<28;i++){
        m.quad('wood',0xe1ce9e,point(i,.005),point(i,.211),point(i+1,.211),point(i+1,.005))
        m.beam(point(i,.211),point(i+1,.211),.017,.019,red)
      }
      m.box(a-.154,y+.033,z,.436,.039,.042,elm)
      m.box(a-.329,y+.037,z,.062,.049,.053,ochre)
      for(let j=-2;j<=2;j++)m.beam([a-.369,y+.031,z],[a-.427,y+.016,z+j*.014],.011,.012,red,'loom')
    }
  }
  // Deep rear windbreak with a painted inner face and a latticed transom.
  m.box(0,2.613,2.935,3.93,2.35,.164,red)
  m.face(2,0,2.935)
  m.panel('scroll',0,2.835,.088,3.397,1.519,0xdac49c,[.006,.67,.992,.993])
  for(const s of sides){
    m.box(s*1.742,2.835,.107,.103,1.67,.097,elm)
    m.box(0,2.835+s*.801,.107,3.58,.106,.097,elm)
  }
  screen(m,0,4.13,0,3.88,.7,7,true)
  m.face(0)
  block(0,2.935,3.93,.207,4.5,floor)
  place(homes,m.finish('看街亭'),x,0,z)
  structures.push({x,z,w:10.2,d:7.2,floors:1,kind:'hall',sign:'看街亭',ward:true})
}
