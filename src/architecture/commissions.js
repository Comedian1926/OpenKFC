// One drawing per address, in actual plot metres. +Z faces the lane.
// The projecting shelves, pulleys and cloth are above the walking clearance.
import {hanging,porcelain,branch} from './shops.js'
import {silkLamp} from './silkLamp.js'
import {tassel} from './shopSigns.js'
import {awning} from './southStreet.js'
import {food,parcel} from './autumnFair.js'
import {eaveCaps} from './tilework.js'

const {PI,cos,sin}=Math
const dark=0x43281d,oak=0x875035,gold=0xd19c51,red=0x9d3924,green=0x40675a,stoneGrey=0x8e8371,
  linen=0xe9d5af,reed=0xc6904b,ink=0x2e2826
const hands=[-1,1]
function rod(m,x,y,z,w,r,c){
  m.beam([x-w/2,y,z],[x+w/2,y,z],r,r,c,'wood',true)
}
function loop(m,x,y,z,r,gauge,c,n=22){
  const pt=i=>[x+r*sin(i*2*PI/n),y+r*cos(i*2*PI/n),z]
  for(let i=0;i<n;i++)m.beam(pt(i),pt(i+1),gauge,gauge,c)
}
function strut(m,x,y,z,c){
  m.box(x,y,z*.5,.091,.096,z+.196,c)
  m.beam([x,y-.57,.053],[x,y-.027,z*.86],.072,.103,c)
  m.box(x,y,z+.084,.139,.124,.06,gold)
}
function board(m,x,y,w,text,art,style,hangerInset=0){
  const h=.62
  m.box(x,y,.278,w+.145,h+.166,.173,dark)
  m.panel('plaque',x,y,.369,w,h,0xffffff,art.label(text,style))
  for(const s of hands){
    rod(m,x,y+s*.331,.389,w+.096,.032,gold)
    m.box(x+s*(w/2+.025),y,.39,.035,h+.063,.038,gold)
    // Recess the street end while keeping the wall end fixed.
    m.box(x+s*w*.337,y+.325,.189-hangerInset/2,.113,.244,.385-hangerInset,oak)
  }
}
function vertical(m,x,y,w,h,text,art,style,z=.263){
  for(const s of hands)m.box(x,y+s*.32*h,z*.42,.064,.09,z+.083,oak)
  m.box(x,y,z,w+.08,h+.083,.109,dark)
  m.panel('plaque',x,y,z+.06,w,h,0xffffff,art.label(text,style,true))
  for(const s of hands)m.box(x,y+s*h/2,z+.064,w+.13,.045,.079,gold)
}
function lamp(m,x,y,z,size){
  // The hidden end of the lamp hook is socketed into the wall beam.
  m.box(x,y+.019,z*.48,.057,.054,z+.108,dark)
  if(z>.61)strut(m,x,y+.074,z-.118,dark)
  silkLamp(m,x,y,z,size)
}
// Small roof with a lifted verge, complete timber soffit, curved tile rolls
// and individual stamped ends. Each profile starts at the ledger, not in air.
function hood(m,x,y,w,d,rise,curl,paint){
  const count=Math.max(8,Math.round(w/.218)),step=w/count
  const pt=(u,t,h=0)=>[x+u*w*.5,y-rise*(t+.17*sin(t*PI))+curl*u**4*t+h,.056+d*t]
  for(let j=0;j<count;j++){
    const a=2*j/count-1,b=a+2/count
    for(let k=0;k<4;k++){
      const t=k*.25,s=t+.25
      m.quad('tiles',0x727470,pt(a,s),pt(b,s),pt(b,t),pt(a,t),[j*.11,s*.73,(j+1)*.11,t*.73])
      m.quad('wood',paint,pt(a,t,-.124),pt(b,t,-.124),pt(b,s,-.124),pt(a,s,-.124))
      m.beam(pt(a,t,.024),pt(a,s,.024),.081,.078,0x89837a,'stone',k===3)
      if(j%2===0)m.beam(pt(a,t,-.155),pt(a,s,-.155),.095,.093,paint,'wood',true)
    }
    m.beam(pt(a,1,-.137),pt(b,1,-.137),.082,.11,paint,'wood',true)
    m.quad('drip',0xc1af91,pt(a,1,-.141),pt(b,1,-.141),pt(b,1),pt(a,1),[j*step/1.92,0,(j+1)*step/1.92,1])
  }
  eaveCaps(m,(u,t,h)=>pt(u,1,h),w/2,0)
  for(const s of hands){
    const u=s*.82
    m.beam(pt(u,0,-.747),pt(u,.85,-.145),.115,.107,paint,'wood',true)
    for(let k=0;k<4;k++)m.beam(pt(s,k/4,.028),pt(s,(k+1)/4,.028),.126,.136,0x655c4b,'stone',true)
    m.box(x+u*w/2,y-.405,.107,.154,.807,.224,paint)
  }
}
function painting(m,x,y,z,w,h,i){
  m.box(x,y,z,w,h,.039,i===1?green:linen)
  m.panel('scroll',x,y,z+.024,w*.831,h*.788,0xf9e6c5,[.011,i/3+.006,.977,(i+1)/3-.006])
  for(const s of hands)rod(m,x,y+s*h*.49,z,w+.164,.062,dark)
}
function fan(m,x,y,z,r,c){
  const pt=(i,v)=>[x+r*v*sin(i*.118),y+r*v*cos(i*.118),z+v*(i%2?.031:0)]
  for(let j=-9;j<9;j++){
    m.quad('loom',c,pt(j+1,.42),pt(j+1,1),pt(j,1),pt(j,.42),[.51,.52,.726,.89])
    m.beam(pt(j,.02),pt(j,.977),.018,.013,reed)
  }
  m.box(x,y,z,.085,.085,.077,gold)
}
function vase(m,x,y,z,r,h,c,flowers=false){
  porcelain(m,x,y,z,r,h,c)
  if(flowers)branch(m,x,y+h-.017,z,.52,551)
}

// Additional panels meet actual bay edges, independent of shop type.
export function trimBay(m,room){
  for(const s of hands)m.box(s*4.29,1.396,.106,.18,2.443,.055,oak)
  if(room==='door'||room==='gate'){
    for(const s of hands){
      for(const y of [.536,2.235])for(let j=0;j<4;j++)m.box(s*(.694+j*1.038),y,.036,.16,.038,.054,gold)
      loop(m,s*.913,1.224,.087,.103,.023,gold,12)
    }
  }else if(room==='screen'||room==='blind'){
    const h=room==='blind'?.757:1.28,y=room==='blind'?1.99:1.706
    for(let j=-3;j<=3;j++)m.box(j*.88,y,.118,.111,h,.035,dark)
    for(const s of hands)m.box(0,y+s*h*.321,.121,6.828,.034,.046,oak)
  }else if(room==='rack'){
    for(let j=-1;j<=1;j++)m.box(j*2.41,1.409,.097,.143,2.136,.061,dark)
  }
}

const drawings={
  brush(m,a,{at,shift,span}){
    const x=shift+span*.217
    hood(m,at,3.321,2.09,.894,.339,.165,dark)
    // Set the sign face in the brush plane, above the outer counter.
    const signX=x+1.24,signY=2.25,signZ=.606,signH=1.28
    // Both rear mounting blocks meet the stile beneath the eave bracket.
    m.box(signX,2.51,0,.116,1.54,.2,dark)
    strut(m,signX,3.201,signZ,dark)
    for(const s of hands){
      m.beam([signX,3.19,signZ],[signX+s*.2,signY+signH/2,signZ],.036,.04,gold)
    }
    vertical(m,signX,signY,.56,signH,'筆墨',a,'paper',signZ)
    strut(m,x,3.201,.659,dark)
    rod(m,x,3.152,.656,1.945,.083,oak)
    // A suspended set of oversize brush samples. Each hair bundle has a
    // separate tip, ferrule and dyed shank.
    const z=.666,ferrule=.258
    const taper=[[0,0],[.043,.084],[.067,.207]]
    const paleProfile=[...taper,[.052,.251]],inkProfile=[...taper,[.06,ferrule]]
    // Cooler outer fibres flank the ink core and converge at the same tip.
    // Repeat the five tones on the opposite half of the ten-sided bundle.
    const fibreTones=[ink,0x93a0a2,0xa2ada9,0x839195,0x485154]
    function inkBundle(u,y){
      const steps=fibreTones.length*2
      const pt=(t,[r,v])=>[u+r*sin(t*2*PI),y+v,z+r*cos(t*2*PI)]
      for(let j=0;j<steps;j++){
        const s=j/steps,t=(j+1)/steps,c=fibreTones[j%fibreTones.length]
        for(let k=1;k<inkProfile.length;k++){
          const bot=inkProfile[k-1],top=inkProfile[k]
          const lo=bot[1]*.5,hi=top[1]*.5
          m.quad('wood',c,pt(t,top),pt(s,top),pt(s,bot),pt(t,bot),
            [hi,t,hi,s,lo,s,lo,t])
        }
      }
    }
    for(let i=-3;i<=3;i++){
      const u=x+i*.252,h=.708+.203*cos(i*.94),y=2.974-h
      m.box(u,3.067,.665,.021,.239,.024,linen)
      if(i%3)m.lathe(u,y,z,paleProfile,linen,'wood',10)
      else inkBundle(u,y)
      m.lathe(u,y,z,[[.059,.244],[.057,.319],[.037,.326],[.037,h+.024],[0,h+.024]],i%2?red:dark,'wood',10)
      m.lathe(u,y+ferrule,z,[[.061,0],[.061,.029]],gold)
    }
    lamp(m,shift-1.046,2.967,.614,.887)
  },
  scroll(m,a,{at,shift,span},plotId){
    const hangerInset=plotId===1643658010 ? .04 : 0
    board(m,shift,2.916,1.721,'書畫',a,'墨香阁',hangerInset)
    hood(m,at,3.188,3.21,1.126,.328,.161,green)
    const offset=span*.413,armY=2.701,armZ=.347
    const y=1.619,z=.327,w=.637,h=1.882
    const top=y+h*.49
    // The temple shop has its hood beyond the right scroll. Exclude Panlou.
    const templeBooks=at>shift+offset && plotId!==1471456079
    for(const s of hands){
      const x=shift+s*offset
      strut(m,x,armY,armZ,oak)
      painting(m,x,y,z,w,h,s===1?2:0)
      if(!templeBooks)continue
      // Seat the knot on the lower edge of the projecting gilt cap.
      const knot=[x,armY-.062,armZ+.084]
      m.box(...knot,.068,.062,.08,linen)
      for(const side of hands){
        // Wrap the exposed roller ends, clear of the mounted silk.
        const u=x+side*(w*.5+.036)
        m.box(u,top,z,.048,.088,.09,gold)
        m.beam(knot,[u,top+.026,z+.026],.026,.032,linen)
      }
    }
    for(let j=0;j<5;j++)m.box(at+(j-2)*.255,1.176,.126,.023,.348-.048*Math.abs(j),.032,dark)
    m.box(at+.768,.647,.107,.436,.069,.361,dark)
    vase(m,at+.768,.68,.154,.114,.379,green,true)
    lamp(m,at-.974,2.713,.559,.791)
  },
  fruit(m,a,{at,shift,span}){
    const x=shift-span*.302
    awning(m,x,2.95,.204,span*.387,1.691,0xe3a566,3)
    vertical(m,shift+.146*span,1.926,.393,1.258,'果子行',a,'梨香斋')
    for(let j=0;j<3;j++)for(const s of hands)food(m,at+s*.347,[.495,1.108,1.79][j],-.022,.258,
      [[0xcf6432,0xa23d1e],[0x9eab51,0xd4ca67],[0xe9811c,0xd9954c]][j],'fruit')
    for(let i=-2;i<=2;i++){
      const u=at+i*.322
      strut(m,u,3.31,.43,oak)
      m.box(u,2.87,.399,.015,.848,.015,linen)
      for(let k=0;k<4;k++)m.lathe(u+.028*sin(k),2.407+.141*k,.397,[[.064,0],[.108,.056],[.087,.12],[.026,.136],[0,.136]],k%2?0xd66a21:0xb9471a,'glaze',10)
    }
    lamp(m,shift+span*.42,2.951,.587,.92)
  },
  paper(m,a,{at,shift,span},plotId){
    const gallery=plotId===3859594114
    const pitch=.746,railY=3.298
    // Slide the complete gallery display two pitches clear of the street tree.
    const mid=gallery?shift+2*pitch:shift
    const railWidth=gallery?7*pitch+.1:span-.083
    const support=gallery?2.5*pitch:span*.398
    // Keep the outer verge over the lamp and clear the right end of the rail.
    const hoodWidth=2.421
    const trim=gallery?Math.max(0,mid+railWidth/2+.13-(at-hoodWidth/2)):0
    vertical(m,at-.84,1.823,.337,.982,'紙畫',a,'paper')
    hood(m,at+trim/2,3.438,hoodWidth-trim,.989,.447,.071,oak)
    rod(m,mid,railY,.494,railWidth,.074,dark)
    for(const s of hands)strut(m,mid+s*support,3.32,.477,dark)
    for(let i=-3;i<=3;i++){
      // Shift the last gallery hanger right and lower its scroll clear of the carved beam end.
      const cornerOffset=gallery&&i===3 ? .12 : 0
      const x=mid+i*pitch+cornerOffset,t=cos(i)
      const y=2.822-.029*t-cornerOffset,h=.61+.058*t
      rod(m,x,3.128-cornerOffset,.49,.566,.033,reed)
      if(gallery){
        // Follow the actual upper roller height used by painting().
        const top=y+h*.49
        m.box(x,railY,.494,.056,.09,.098,reed)
        m.box(x,railY,.494,.024,.096,.106,linen)
        for(const s of hands){
          const u=x+s*.225
          m.beam([x,railY-.024,.526],[u,top+.006,.526],.022,.024,linen)
          m.box(u,top,.492,.038,.076,.096,gold)
        }
      }else m.box(x,3.154,.49,.018,.329,.02,linen)
      painting(m,x,y,.492,.484,h,(i+3)%3)
    }
    lamp(m,at+.647,2.749,.65,.828)
  },
  herbs(m,a,{at,shift,span}){
    hood(m,shift,3.532,span+.265,1.029,.424,.206,green)
    board(m,shift,2.693,1.359,'藥鋪',a,'同春堂')
    strut(m,at,3.013,.826,dark)
    const gourd=[ [0,0],[.19,.027],[.25,.18],[.246,.311],[.164,.428],[.105,.456],[.166,.517],[.173,.66],[.1,.757],[.034,.791],[.024,.887],[0,.898] ]
    m.lathe(at,2.086,.806,gourd,0xbf7829,'glaze',24)
    m.lathe(at,2.528,.806,[[.129,0],[.129,.032]],red)
    tassel(m,at+.128,2.536,.806,.392)
    for(const s of hands)lamp(m,shift+s*span*.429,2.822,.483,.739)
    m.box(shift,4.119,.383,1.119,.055,.264,oak)
    for(let i=-2;i<=2;i++)vase(m,shift+.169*i,4.145,.386,.066,.236+.015*i,i%2?linen:green)
  },
  silk(m,a,{at,shift,span}){
    const x=shift-span*.319
    board(m,shift,2.961,1.772,'綾羅',a,'汴绣坊')
    awning(m,x,3.173,.184,span*.346,1.521,0xe28176,1)
    for(const s of hands)strut(m,at+s*.682,3.186,.545,red)
    rod(m,at,3.109,.553,1.984,.067,gold)
    for(let i=0;i<4;i++)hanging(m,at+(i-1.5)*.405,3.054,.505,.398,1.84+.411*sin(i*1.84),i,.051,true)
    for(const s of hands){
      const u=shift+s*span*.156
      m.beam([u,2.634,.228],[u+s*.522,3.211,.18],.076,.084,red)
      tassel(m,u,2.682,.237,.438)
    }
    lamp(m,shift+span*.395,2.751,.552,.85)
  },
  inn(m,a,{at,shift}){
    hood(m,at,3.536,3.425,1.391,.411,.334,red)
    for(const s of hands){
      const x=at+s*1.137
      m.lathe(x,.168,.143,[[.159,0],[.137,.224],[.115,.257],[.115,2.649],[.153,2.852]],red,'wood',12)
      lamp(m,x,2.982,.924,.955)
    }
    board(m,at,2.718,1.541,'客店',a,'清风客栈')
    for(const s of hands)hanging(m,shift+s*.549,2.574,.154,1.074,.701,0,.05,true)
  },
  tea(m,a,{at,shift,span}){
    // The upper gallery sits just outside the existing parapet.
    for(const s of hands){
      const u=shift+s*span*.296
      hood(m,u,3.443,span*.34,1.287,.381,.19,green)
      lamp(m,u,2.9,.924,.816)
    }
    for(let j=-3;j<=3;j++){
      const x=j*1.682
      rod(m,x,6.676,1.037,.266,.092,gold)
      m.box(x,6.581,.41,.117,.164,1.354,dark)
      hanging(m,x,6.487,1.031,1.592,.459+.189*cos(j*1.8),j%2?0:3,.049,true)
    }
    board(m,shift,2.872,2.09,'茶坊',a,'陈家茶坊')
    for(const s of hands)lamp(m,at+s*1.174,3.174,.822,.95)
  },
  grain(m,a,{at,shift,width}){
    for(let j=0;j<3;j++)m.box(at,.539+.713*j,.124,width-.413,.094,.169,ink)
    // A covered hoist, doubled rope over a mortised wheel, sling and bale.
    for(const s of hands){
      const x=at+s*.966
      m.box(x,2.981,.161,.166,5.704,.158,oak)
      m.beam([x,3.521,.194],[x,5.207,1.419],.141,.15,oak)
      m.box(x,5.332,.896,.153,.247,1.708,dark)
    }
    rod(m,at,5.316,1.581,2.364,.201,oak)
    hood(m,at,6.426,2.879,1.799,.425,.091,dark)
    loop(m,at,5.07,1.606,.289,.094,reed)
    for(let i=0;i<3;i++)m.beam([at-.28*cos(i*PI/3),5.07-.28*sin(i*PI/3),1.606],[at+.28*cos(i*PI/3),5.07+.28*sin(i*PI/3),1.606],.044,.058,oak)
    for(const s of hands){
      m.box(at+s*.296,4.028,1.604,.031,2.135,.031,reed)
      m.beam([at+s*.296,2.981,1.61],[at+s*.402,2.642,1.608],.036,.038,reed)
    }
    parcel(m,at,2.299,1.611,.778,.406,0xbd8551)
    vertical(m,shift-.148*(9-width),1.781,.398,1.264,'糧斛',a,'paper')
    lamp(m,shift+.936,2.91,.518,.876)
  },
  reed(m,a,{at,shift,span}){
    for(let j=0;j<10;j++){
      const x=at+(j-4.5)*.208,h=2.114+.783*(.5+.5*sin(j*3.776))
      const point=t=>[x+(x-at)*.15*t,.234+h*t,.162+.03*sin(j)]
      m.beam(point(0),point(1),.071,.064,j%3?reed:green,'wood',true)
      for(let k=1;k<=4;k++)m.box(...point(k/5),.083,.047,.079,dark)
    }
    for(const h of [.824,1.838])rod(m,at,h,.227,2.469,.062,reed)
    const x=shift-span*.29
    for(let j=0;j<12;j++)rod(m,x,2.61-.053*j,.245,span*.311,.046,j%3?reed:oak)
    for(const s of hands)m.box(x+s*.89,2.361,.27,.027,.65,.026,ink)
    for(let i=0;i<4;i++)loop(m,at+(i-1.5)*.561,3.134,.285,.259,.039,reed)
    board(m,shift,2.946,1.611,'竹器',a,'陈家茶坊')
  },
  kiln(m,a,{at,shift,width}){
    hood(m,at,3.186,width+.368,1.12,.362,.117,dark)
    for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
      const r=.122+.049*sin(i*7+j),glazes=[0x739d99,0xe7debb,0x864034,0x30434a]
      vase(m,at+i*.359,[.495,1.108,1.79][j],.016,r,.364+.124*cos(i+j),glazes[(i+2+j)%4])
    }
    for(let i=-3;i<=3;i++){
      const x=shift+i*.694
      loop(m,x,3.032,.308,.288,.049,green)
      fan(m,x,2.848,.318,.36,i%2?0x83aea9:linen)
      m.box(x,3.287,.205,.041,.13,.229,oak)
    }
    vertical(m,at-width*.416,1.756,.386,1.111,'瓷器',a,'blue',.306)
    lamp(m,shift-1.044,2.917,.537,.938)
  },
  garden(m,a,{at,shift,span}){
    hood(m,shift,3.171,span*.439,1.016,.419,.226,oak)
    for(const s of hands){
      m.box(shift+s*.941,1.468,.14,.16,2.644,.165,dark)
      m.box(shift+s*.941,.231,.126,.274,.462,.293,stoneGrey,'stone')
    }
    rod(m,at,.992,.129,2.128,.123,oak)
    for(let j=-2;j<=2;j++)vase(m,at+j*.373,1.054,.147,.103,.243+.061*sin(j),j%2?green:0xb37049,j!==0)
    lamp(m,shift+.926,2.59,.44,.593)
  },
  oven(m,a,{at,shift}){
    hood(m,shift,3.374,2.784,1.521,.48,.082,oak)
    vertical(m,shift-1.138,1.921,.375,1.103,'蒸餅',a,'vermilion')
    for(let j=-3;j<=3;j++)for(let i=0;i<3;i++){
      const x=at+j*.237,y=.314+i*.213
      m.beam([x,y,-.031],[x,y+.027,.236],.188,.176,i%2?0x925331:0x804c2d,'wood',true)
      m.box(x,y+.027,.244,.136,.107,.024,reed)
    }
    rod(m,at,.98,.11,1.935,.143,oak)
    lamp(m,at,3.081,.724,.839)
  },
  noodles(m,a,{at,shift,width,span}){
    hood(m,shift,3.582,span*.602,1.635,.463,.329,red)
    board(m,shift,2.746,1.931,'湯餅',a,'五味斋')
    for(const s of hands)lamp(m,shift+s*1.738,2.883,1.174,.839)
    strut(m,at-1.233,2.835,.408,dark)
    strut(m,at+1.233,2.835,.408,dark)
    rod(m,at,2.828,.413,width-.23,.089,oak)
    for(let j=0;j<11;j++){
      const x=at+(j-5)*.242
      for(let i=-3;i<=3;i++)m.beam([x+i*.018,2.848,.446],[x+.024*i,1.953+.188*sin(i+j),.441],.014,.016,linen)
    }
  }
}
export function commission(m,art,b){
  drawings[b.design.type](m,art,b.design,b.id)
}
