import {DataTexture,MeshStandardMaterial,LinearFilter,LinearMipmapLinearFilter,RepeatWrapping,SRGBColorSpace} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {hanging,porcelain} from '../architecture/shops.js'
import {food,parcel} from '../architecture/autumnFair.js'
import {rng} from '../craft.js'

const wood=0x77402a,dark=0x42251c,cane=0xbd8348,cord=0xd9b27a
const jade=0x719083,cream=0xe6d8b3,rust=0xac4327,ink=0x344550
const {sin,cos,PI}=Math,top=.842

function trestle(m){
  // Pack the lower shelf with fitted baskets, leaving the front walkway open.
  for(const x of [-.51,.41]){
    for(const z of [-.18,.18])m.box(x,.177,z,.79,.042,.325,dark)
    basket(m,x,.199,0,.316,x<0?.348:.425)
    if(x<0)basket(m,x,.299,0,.285,.343)
  }
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      m.beam([s*1.04,-.026,t*.408],[s*.97,.796,t*.304],.099,.099,wood)
      m.beam([s*1.015,.36,t*.36],[s*.61,.765,t*.31],.061,.067,dark)
    }
    m.box(1.016*s,.326,0,.119,.071,.86,wood)
    m.box(0,.703,s*.35,2.17,.142,.089,wood)
    m.box(0,.728,s*.397,2.21,.029,.014,cane)
  }
  m.box(0,.134,0,2.164,.081,.077,dark)
  for(let j=-2;j<=2;j++)m.box(0,top-.046,j*.189,2.348,.092,.184,j%2?wood:0x935738)
}
function awning(m){
  for(const s of [-1,1]){
    m.box(s*1.088,1.23,.289,.074,2.49,.074,dark)
    m.beam([s*1.088,2.05,.289],[s*1.088,2.74,-.776],.059,.06,cane)
    m.beam([s*1.088,2.74,-.776],[s*1.088,2.48,.772],.071,.068,wood,'wood',true)
    for(let j=0;j<4;j++)m.box(s*1.088,2.38+j*.024,.289,.092,.018,.095,cord)
  }
  for(const t of [-1,1])m.box(0,t>0?2.48:2.74,.775*t,2.67,.089,.082,dark)
  const edge=(u,v)=>[u*1.298,2.801-.26*v-.088*sin(v*PI)+.024*sin(4*PI*u),v*1.63-.801]
  for(let i=0;i<20;i++)for(let j=0;j<4;j++){
    const a=i*.1-1,b=a+.1,v=j*.25
    m.quad('loom',0xe7cda4,edge(a,v+.25),edge(b,v+.25),edge(b,v),edge(a,v),
      [.501+i*.012,.12+j*.18,.513+i*.012,.30+j*.18])
  }
  // Lash the front rail to the projecting rafters. Stronger ribs
  // divide the canvas into gores visible from the street and beneath.
  for(const x of [-1.088,1.088]){
    m.beam([x,2.19,.289],[x,2.48,.775],.041,.044,cane)
    for(let j=-1;j<=1;j++)m.box(x+j*.028,2.486,.768,.018,.126,.116,cord)
  }
  for(let i=-2;i<=2;i++){
    const u=i*.4
    for(let j=0;j<4;j++){
      const a=edge(u,j/4),b=edge(u,(j+1)/4)
      a[1]-=.014
      b[1]-=.014
      m.beam(a,b,.027,.029,cane)
    }
  }
  m.box(0,2.521,.829,2.68,.047,.069,wood)
  for(let i=0;i<5;i++){
    const h=[.21,.257,.232,.266,.207][i]
    hanging(m,(i-2)*.51,2.497,.829,.498,h,2,.018,true,false)
  }
}
function parasol(m){
  // An off-centre mast leaves the middle tray free for a serving bowl.
  const x=1.103,z=-.421,n=24
  m.lathe(x,-.022,z,[[.056,0],[.05,2.34],[.103,2.35],[.096,2.49],[.042,2.54],[.049,2.9],[0,2.933]],wood,'wood',10)
  const pt=(i,t,offset=0)=>{
    const angle=i*2*PI/n,edge=t*(1.322-.052*(i%1!==0))
    return [edge*cos(angle),2.817-.496*t**1.45+offset-.032*(i%1!==0)*t,edge*sin(angle)]
  }
  m.beam([x,2.42,z],[0,2.388,0],.086,.075,dark)
  for(let i=0;i<n;i++){
    m.beam([0,2.39,0],pt(i,.63,-.034),.024,.025,cane)
    for(const [a,b] of [[0,.58],[.58,.914],[.914,1]]){
      m.beam(pt(i,a,-.012),pt(i,b,-.012),.027,.029,cord)
      for(const u of [i,i+.5]){
        const color=b===1?0x792f1f:i%6===0?0xe9b059:0xc84b26
        m.quad('loom',color,pt(u,b),pt(u+.5,b),pt(u+.5,a),pt(u,a),
          [.009+u*.009,b*.93,.009+(u+.5)*.009,a*.93])
      }
    }
  }
  m.lathe(0,2.348,0,[[.109,0],[.091,.113],[.047,.116],[.044,.475],[.105,.5],[.064,.551],[0,.575]],dark,'wood',12)
}
function basket(m,x,y,z,r,h){
  m.lathe(x,y,z,[[.76*r,0],[r,h],[r*.93,h],[r*.75,.045],[0,.045]],cane,'reed',14)
  for(const t of [.18,.89]){
    const radius=r*(.76+.24*t)
    m.lathe(x,y+h*t,z,[[radius+.004,0],[radius+.013,.018],[radius+.005,.031]],t>.5?cord:dark,'wood',14)
  }
}
// The bamboo seller shares the freight pitch and its collision envelope.
// Keep each silhouette in the middle distance, dropping only weave and ties.
function bambooWare(m,near){
  const ring=(x,y,z,r,h,color)=>m.lathe(x,y,z,[[r-.01,0],[r+.009,.004],[r+.009,h],[r-.014,h+.004]],color,'reed',near?16:9)
  function hamper(x,z,y,r,h,color,handle){
    // The blind texture has horizontal reeds. Unwrap both walls along
    // the circumference and project the floor separately across the grain.
    const steps=near?16:9,turns=Math.max(1,Math.round(r*6))
    for(let i=0;i<steps;i++){
      const a=i*2*PI/steps,b=(i+1)*2*PI/steps
      const at=(angle,radius,height)=>[x+radius*sin(angle),y+height,z+radius*cos(angle)]
      const u=turns*i/steps,v=turns*(i+1)/steps
      const c=at(a,r,h),d=at(b,r,h),e=at(a,r-.024,h),f=at(b,r-.024,h)
      const g=at(a,.72*r-.016,.024),k=at(b,.72*r-.016,.024)
      const dye=color===cane?0xe7c584:color===0xc99a58?0xf2d995:0xc39b62
      m.quad('reed',dye,at(a,.72*r,0),at(b,.72*r,0),d,c,[u,0,v,0,v,h*2,u,h*2])
      m.quad('reed',cord,c,d,f,e,[u,0,v,0,v,.04,u,.04])
      m.quad('reed',dye,e,f,k,g,[u,h*2,v,h*2,v,.048,u,.048])
      const centre=[x,y+.024,z]
      m.quad('reed',dye,g,k,centre,centre,[(g[0]-x)*1.3,(g[2]-z)*2,(k[0]-x)*1.3,(k[2]-z)*2,0,0,0,0])
    }
    ring(x,y+h-.028,z,r,.027,cord)
    if(near){
      ring(x,y+.012,z,.74*r,.025,wood)
      for(let i=0;i<16;i++){
        const a=i*PI/8
        const point=(f,d)=>[x+r*f*cos(a),y+d,z+r*f*sin(a)]
        m.beam(point(.73,.018),point(1,h-.014),.015,.012,i%3?cord:wood,'reed')
      }
      if(handle)ring(x,y+h*.5,z,r*.86,.009,wood)
    }
    if(!handle)return
    const n=near?12:7
    const point=a=>[x+r*.96*cos(a),y+h-.012+r*1.13*sin(a),z+.045*cos(a)]
    for(let i=0;i<n;i++)m.beam(point(i*PI/n),point((i+1)*PI/n),.036,.024,
      i>=n*.33&&i<n*.67?wood:cord,'reed')
  }
  // A stack of nested winnowing trays on the left, a handled market
  // basket in front, a second smaller one behind the pole carrier.
  for(let i=0;i<4;i++)hamper(-.744+.014*sin(i*2),.015,.005+i*.108,.398,.157,i%2?cane:0xc99a58,false)
  hamper(.043,.124,.004,.359,.423,0xa96b36,true)
  hamper(.35,-.325,.004,.182,.292,cane,true)
  hamper(.828,.017,.004,.293,.487,0x996635,false)
  for(let i=0;i<(near?9:6);i++){
    const a=i*2.4,r=i<3?.074:.161,x=.828+r*cos(a),z=.017+r*sin(a)
    const h=.882+.24*(.5+.5*cos(i*3.4)),shade=[0xa79556,0xb79556,0x89804b][i%3]
    m.lathe(x,.035,z,[[.043,0],[.042,h-.035],[.029,h-.035],[.026,h-.12],[0,h-.12]],shade,'reed',near?9:5)
    if(near)for(const level of [.55,.788])ring(x,level,z,.043,.015,0xd3ad68)
  }
  for(const h of [.57,.595])ring(.828,h,.017,.207,.017,wood)
}
// One coarse hemp swatch shared by both grain shops and both detail
// levels. The warp, weft and two faded dyed threads follow the bag UVs.
function hempCloth(){
  const w=256,h=128,bytes=new Uint8Array(w*h*4),rand=rng(64)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const k=(j*w+i)*4
    const warp=((i>>2)+(j>>2))%2===0
    const fibre=sin(((warp?i:j)%4+.5)*PI/4)
    const dye=j>20&&j<25||j>27&&j<30||i===3
    const value=186+38*fibre+24*rand()+6*cos(i*.46)+5*sin(j*.12)
    bytes[k]=value*(dye?.68:1)
    bytes[k+1]=value*(dye?.48:.97)
    bytes[k+2]=value*(dye?.39:.895)
    bytes[k+3]=255
  }
  const map=new DataTexture(bytes,w,h)
  map.wrapS=map.wrapT=RepeatWrapping
  map.colorSpace=SRGBColorSpace
  map.minFilter=LinearMipmapLinearFilter
  map.magFilter=LinearFilter
  map.generateMipmaps=map.needsUpdate=true
  return new MeshStandardMaterial({name:'米行·麻布',map,bumpMap:map,bumpScale:.008,roughness:.94,vertexColors:true})
}

// Keep the measures on a raised pallet inside the freight pitch. The
// tapered bag sides are unwrapped in metres, including the folded lip.
function grainPitch(m,near,millet){
  const random=rng(millet?658:322)
  const n=near?16:9
  const meal=millet?0xe0a04f:0xf4dca3
  const plank=(x,y,z,w,h,d,c)=>m.box(x,y,z,w,h,d,c)
  for(const x of [-.93,0,.92])plank(x,.068,0,.134,.124,.873,dark)
  for(let i=-2;i<=2;i++)plank(0,.158,i*.189,2.29,.063,.178,i%2?wood:0x98643b)
  function bag(x,z,r,h,tied,color){
    const base=.189
    const rows=[[.78,0],[1,.19],[.96,.62],...(tied?
      [[.73,.77],[.22,.86],[.48,1],[0,1]]:[[.86,.86],[.91,.98],[.78,1],[.74,.9]])]
    const edge=(i,[width,height])=>{
      const a=i*2*PI/n
      const fold=.038*sin(5*a+3*height)+.027*cos(3*a-height)
      return [x+r*width*(1+fold)*sin(a)+.03*height,
        base+h*height+.021*width*height*sin(3*a+x),z+r*width*.94*cos(a)]
    }
    for(let i=0;i<n;i++)for(let j=1;j<rows.length;j++){
      const lo=rows[j-1],hi=rows[j]
      m.quad('hemp',j===5&&!tied?0xf9e7b8:color,edge(i,lo),edge(i+1,lo),
        edge(i+1,hi),edge(i,hi),[i/n,lo[1],(i+1)/n,hi[1]])
    }
    if(tied){
      m.lathe(x+.026,base+.86*h,z,[[r*.32,-.016],[r*.32,.017]],dark,'wood',9)
      if(near)m.beam([x+.025,base+.86*h,z+r*.29],[x+.123,base+.63*h,z+r*.97],.014,.018,dark)
    }else{
      const y=base+h*.946
      m.lathe(x+.03,y,z,[[r*.824,-.036],[r*.73,.005],[r*.43,.059],[0,.078]],meal,'dough',n)
      if(near){
        for(let j=0;j<56;j++){
          const a=j*2.4,rho=.66*Math.sqrt(random()),u=x+.03+sin(a)*r*rho,v=z+cos(a)*r*rho
          const level=y+.078-.044*rho-.125*Math.max(0,rho-.43)
          m.box(u,level,v,.018,.012,.014,j%4?meal:0xba8143,'dough')
        }
        m.beam([x-.06,y+.045,z],[x-.22,y+.245,z-.073],.047,.024,wood,'wood',true)
      }
    }
  }
  bag(-.758,0,.353,.646,false,0xe6d7b1)
  bag(.732,-.127,.337,.894,true,0xdec795)
  bag(.145,-.244,.263,.728,true,0xc1a578)
  if(millet)bag(.717,.328,.156,.453,true,0xb5a188)
  // Wooden dry measure with an inset floor, four rails and a levelling stick.
  const x=millet?-.05:.036,z=.228
  plank(x,.224,z,.598,.065,.422,dark)
  for(const s of [-1,1]){
    plank(x+s*.276,.372,z,.041,.248,.431,wood)
    plank(x,.372,z+s*.192,.538,.248,.039,s>0?0xb47840:wood)
    if(near)for(const t of [-1,1])plank(x+s*.254,.365,z+t*.215,.034,.255,.017,ink)
  }
  m.box(x,.343,z,.509,.186,.342,meal,'dough')
  m.beam([x-.351,.516,z-.117],[x+.364,.516,z+.092],.032,.036,cord,'wood',true)
}
function freight(m){
  for(const x of [-.78,.03]){
    for(const s of [-1,1])m.box(x,.052,s*.319,.73,.15,.079,dark)
    for(let i=0;i<5;i++)m.box(x,.173+i*.08,0,.759,.075,.822,i%2?wood:0x995733)
    for(const s of [-1,1])m.box(x+.263*s,.35,0,.058,.481,.852,dark)
    parcel(m,x,.604,-.061,.641,.26,x<0?0xa98056:jade)
    if(x<0)parcel(m,x+.026,.908,0,.38,.16,rust)
  }
  basket(m,.783,-.021,0,.351,.64)
  for(let j=0;j<8;j++){
    const x=.783+sin(j*2.4)*.169,z=cos(j*2.4)*.18
    m.lathe(x,.289,z,[[.062,0],[.057,.603+.103*(j%3)],[0,.605+.103*(j%3)]],j%2?cord:cane,'reed',8)
  }
}
function tray(m,kind){
  const random=rng(114)
  if(kind==='paper'||kind==='cloth'){
    const paper=kind==='paper'
    for(let i=0;i<5;i++){
      const x=-.972+i*.395
      if(i<3){
        const h=paper?.046:.094
        for(let k=0;k<2+i;k++){
          const color=paper?(k%2?cream:0xddc297):[rust,ink,jade,0xd6a359][(i+k)%4]
          m.box(x+.022*random(),top+h*(k+.5),.02,.359,h-.002,.69,color,paper?'wood':'loom')
          m.box(x+.022,top+h*(k+.5),.02,.028,h,.706,paper?dark:cord)
        }
      }else for(let j=-1;j<=1;j++){
        const z=j*.232,x0=x-.052
        m.lathe(x0,top,z,[[.089,0],[.084,.37+random()*.145],[.049,.389],[.041,.35]],paper?cream:jade,'reed',10)
        m.lathe(x0,top+.119,z,[[.091,0],[.09,.057]],paper?ink:rust,'wood',10)
      }
    }
    hanging(m,-.52,top,.482,.77,.642,paper?2:0,.039,true)
    return
  }
  if(kind==='tea'||kind==='pots'){
    for(let j=0;j<5;j++){
      const x=-.91+j*.387
      porcelain(m,x,top,-.139,.166,.356+random()*.175,[jade,rust,cream,ink,jade][j])
      const h=kind==='tea'?1:2+j%3
      for(let k=0;k<h;k++)m.lathe(x,top+.053*k,.239,[[.063,0],[.132,.093],[.125,.1],[.112,.088],[.049,.018],[0,.018]],j%2?jade:cream,'glaze',16)
      if(kind==='tea')m.lathe(x,top+.071,.239,[[.099,0],[0,0]],0x773d11,'glaze',14)
    }
    return
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.712-.042
    if(kind==='cakes'){
      for(let j=0;j<=i;j++)basket(m,x,top+.096*j,.05,.321,.11)
      for(let j=0;j<7;j++){
        const a=j*PI/3,r=j===6?0:.185
        m.lathe(x+r*cos(a),top+.053+.096*i,.05+r*sin(a),[[.064,0],[.086,.035],[.079,.082],[.044,.113],[0,.121]],cream,'glaze',9)
      }
    }else{
      const fill=kind==='herbs'?[0x84914c,0xa59a48,0x576733]:
        [[0xc23417,0xdd6426],[0xe5aa21,0xf3c44f],[0x8ca337,0x587241]][i]
      food(m,x,top,.062,.327,fill,kind)
    }
  }
}
// At the second distance tier each tabletop keeps its stock silhouette.
// Reuse the existing stall layers, without individual leaves, buns or cups.
function marketLoad(m,kind){
  const round=(x,y,z,profile,color)=>m.lathe(x,y,z,profile,color,'glaze',6)
  const random=rng(114)
  if(kind==='tea'||kind==='pots'){
    for(let j=0;j<5;j++){
      const x=-.91+j*.387,h=.356+random()*.175
      round(x,top,-.139,[[.108,0],[.166,h*.53],[.078,h],[0,h]],[jade,rust,cream,ink,jade][j])
      const bowls=kind==='tea'?1:2+j%3
      round(x,top,.239,[[.07,0],[.132,.093+.053*(bowls-1)],[0,.093+.053*(bowls-1)]],j%2?jade:cream)
    }
    return
  }
  if(kind==='cloth'||kind==='paper'){
    const paper=kind==='paper'
    for(let j=0;j<5;j++){
      const x=-.972+j*.395
      const h=j<3?(2+j)*(paper?.046:.094):.42
      m.box(x,top+h/2,j<3?.02:0,j<3?.355:.19,h,.67,paper?cream:[rust,ink,jade,cream,jade][j],'loom')
    }
    m.box(-.52,top-.31,.48,.77,.62,.024,paper?ink:rust,'loom')
    return
  }
  for(let j=0;j<3;j++){
    const x=(j-1)*.712-.042,cake=kind==='cakes'
    const h=cake?.11+.096*j:.07
    const color=cake?cream:kind==='herbs'?[0x84914c,0xa59a48,0x576733][j]:[0xc23417,0xe5aa21,0x8ca337][j]
    round(x,top,.05,[[.26,0],[.32,h],[0,h]],cane)
    round(x,top+h-.01,.05,[[.268,0],[.196,cake?.068:.105],[0,cake?.074:.14]],color)
  }
}

export function kerbKits(art,batch){
  const kits={}
  art={...art,hemp:hempCloth()}
  function build(key,draw,casts){
    const m=meshWriter(art)
    draw(m)
    kits[key]=batch(m.finish('街摊·'+key),96,casts)
  }
  for(const [key,draw] of Object.entries({trestle,awning,parasol,freight}))build(key,draw,true)
  for(const kind of ['fruit','herbs','pots','cloth','paper','tea','cakes']){
    build(kind,m=>tray(m,kind),false)
    build('mid-'+kind,m=>marketLoad(m,kind),false)
  }
  build('bamboo',m=>bambooWare(m,true),true)
  build('mid-bamboo',m=>bambooWare(m,false),true)
  for(const kind of ['rice','millet']){
    build(kind,m=>grainPitch(m,true,kind==='millet'),true)
    build('mid-'+kind,m=>grainPitch(m,false,kind==='millet'),true)
  }
  return kits
}
