import {wainscot} from './carving.js'
import {carvedBand} from './inlay.js'
import {signboard} from './signboard.js'
import {silkLamp} from './silkLamp.js'
import {rng} from '../craft.js'

const {sin,cos,PI}=Math
const umber=0x4b3026,cedar=0x946342,tea=0x506e64,rust=0x924a34,ochre=0xc19350
const lime=0xd4c6a6,ink=0x2f2623
const silk=[0x495965,0x923727,0xa9a479,0xdaac62,0x597874,0xa8766c]
export function shopType(sign){
  if(/茶/.test(sign))return 'tea'
  if(/绣|绸/.test(sign))return 'silk'
  if(sign==='同春堂')return 'herbs'
  if(/酒|正店/.test(sign))return 'wine'
}

// Cut strips from the four panels of one atlas. The silk hangs from a rail,
// gathers along the selvedge and billows a little toward the street.
export function hanging(m,x,y,z,w,h,pattern,fold=.06,breeze=false,rail=true){
  // Deep shop curtains have less clearance than freestanding trade flags.
  m.hanging(([,py])=>(y-py)/h,breeze?h:Math.min(.71,h*.57))
  const point=(u,t)=>{
    const wave=sin(PI*6*u+.7*t)
    return [x+w*(u-.5)+.033*t*t,y-h*t+.034*wave*t*t,z+fold*(wave+.42*sin(PI*12*u-1.38*t))*(.38+.62*t)+.076*t*t]
  }
  for(let i=0;i<18;i++){
    const a=i/18,b=(i+1)/18
    for(let j=0;j<5;j++){
      const t=j/5,s=(j+1)/5
      m.quad(breeze?'windCloth':'loom',0xffffff,point(a,s),point(b,s),point(b,t),point(a,t),
        [pattern*.25+.005+a*.24,.993-s*.986,pattern*.25+.005+b*.24,.993-t*.986],1.1)
    }
    m.beam(point(a,1),point(b,1),.012,.014,ochre,breeze?'bannerCord':'detail:wood')
  }
  m.hanging()
  if(!rail)return
  m.box(x,y+.024,z,w+.11,.047,.069,cedar)
  for(const s of [-1,1])m.box(x+s*w*.504,y+.029,z,.061,.064,.077,ochre,'detail:wood')
}

export function porcelain(m,x,y,z,r,h,color){
  const jar=h<r*2.22
  const form=jar?[[.63,0],[.7,.04],[.85,.11],[1,.47],[.985,.7],[.92,.79],[.71,.886],[.68,.96],[.76,1],[.61,1],[.61,.876],[0,.69]]:
    [[.58,0],[.63,.07],[.93,.31],[1,.58],[.8,.766],[.41,.847],[.35,.952],[.44,.985],[.45,1],[.29,1],[.27,.812],[0,.74]]
  const steps=r>.14?24:16
  m.lathe(x,y,z,form.map(([a,b])=>[a*r,b*h]),color,'detail:glaze',steps)
  if(jar){
    m.lathe(x,y+h,z,[[.72*r,0],[.74*r,.025],[.28*r,.032],[.24*r,.055],[0,.056]],umber,'detail:wood',12)
    return
  }
  for(const [u,v] of [[.81,.756],[.444,.985]])m.lathe(x,y,z,[[r*u+.002,v*h],[r*u+.002,v*h+.01]],0xc4914c,'detail:glaze',steps)
}

// Flowering branches are rooted in the vessel. Buds and open flowers occur
// at the ends of the lateral shoots rather than uniformly along the trunk.
export function branch(m,x,y,z,size,seed,spread=0){
  const rand=rng(seed)
  for(const [i,s] of [-1,1,1].entries()){
    let base=[x+s*spread*.46,y,z+(i-1)*spread]
    const reach=.21+.18*rand()
    for(let j=1;j<=4;j++){
      const p=[x+s*reach*size*j*.49,y+j*size*(.217+.034*rand()),z+(rand()-.5)*.32*size]
      m.beam(base,p,.022,.02,0x513520,'detail:wood')
      for(let k=0;k<2;k++){
        const tip=[p[0]+(rand()-.42)*.46*size,p[1]+(.12+rand()*.16)*size,p[2]+(rand()-.5)*.29*size]
        m.beam(p,tip,.011,.01,0x5d412b,'detail:wood')
        const angle=rand()*PI*2
        for(let l=0;l<7;l++){
          const a=angle+l*1.257,r=(l>=5?.077:.032)*size
          const f=(s,t)=>[tip[0]+r*(s*cos(a)+t*sin(a)),tip[1]+r*(s*sin(a)-t*cos(a)),tip[2]+s*r*.35]
          const col=l>=5?(l===5?0x707c39:0xa5a153):l%2?0xe8a23b:0xffdb7f
          const ridge=f(.69,0)
          ridge[2]+=r*.24
          m.quad('leaf',col,tip,f(.49,-.31),f(1.05,-.19),ridge)
          m.quad('leaf',col,tip,ridge,f(1.05,-.19),f(.67,.34))
        }
      }
      base=p
    }
  }
}

export function table(m,x,y,z,w,d,runner=false){
  const top=y+.756
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const a=x+s*(w/2-.088),b=z+t*(d/2-.082)
      m.box(a,y+.337,b,.086,.734,.086,umber)
      m.box(a,y+.06,b,.098,.089,.098,cedar)
    }
    m.box(x,y+.603,z+s*(d/2-.083),w-.17,.132,.06,cedar)
    m.box(x,y+.638,z+s*(d/2-.083),w-.16,.023,.078,ochre,'detail:wood')
    m.box(x+s*(w/2-.09),y+.21,z,.064,.071,d-.131,umber)
  }
  m.box(x,top-.051,z,w,.102,d,cedar)
  if(runner){
    m.quad('loom',0xffedd6,[x-.227,top+.006,z+d/2],[x+.227,top+.006,z+d/2],
      [x+.227,top+.006,z-d/2],[x-.227,top+.006,z-d/2],[.754,.386,.993,.889])
    m.hanging(top,.33)
    m.panel('loom',x,top-.23,z+d/2+.005,.454,.479,0xffedd6,[.754,.011,.993,.386])
    m.hanging()
  }
  return top
}

export function teaService(m,x,y,z){
  m.box(x,y+.024,z,.67,.047,.374,0x46221b)
  const top=y+.05
  for(const [a,b] of [[-.209,.076],[.169,.058],[.235,-.079]]){
    m.lathe(x+a,top,z+b,[[.037,0],[.04,.018],[.079,.085],[.068,.086],[.055,.06]],0xc3cfb7,'detail:glaze',12)
    m.lathe(x+a,top,z+b,[[.063,.067],[0,.067]],0x994b17,'detail:glaze',12)
  }
  m.lathe(x-.042,top,z-.038,[[.085,0],[.129,.068],[.109,.149],[.072,.162],[.089,.177],[.021,.2],[.025,.222],[0,.23]],0x82402b,'detail:glaze',15)
  for(let k=0;k<7;k++){
    const curve=t=>[x+.054+.079*sin(t*PI),top+.105+.062*cos(t*PI),z-.038]
    m.beam(curve(k/7),curve((k+1)/7),.017,.017,0x82402b,'detail:glaze')
  }
  m.beam([x-.114,top+.085,z-.043],[x-.247,top+.174,z-.066],.045,.047,0x82402b,'detail:glaze',true)
}

// The round aperture is cut into a square plaster panel. Its rim projects
// ahead of the reveal and the painted screen sits half a metre behind it.
export function moonWindow(m,x,y,z,w,r){
  const point=(a,d,k)=>[x+d*cos(a),y+d*sin(a),z+k]
  const border=a=>Math.min((w*.5)/Math.max(.001,Math.abs(cos(a))),1.16/Math.max(.001,Math.abs(sin(a))))
  for(let j=0;j<56;j++){
    const a=2*PI*j/56,b=2*PI*(j+1)/56
    const plaster=[point(a,r,0),point(a,border(a),0),point(b,border(b),0),point(b,r,0)]
    m.quad('stone',lime,...plaster,plaster.flatMap(([u,v])=>[u*.73,v*.73]))
    m.quad('wood',umber,point(a,r,-.155),point(a,r,.057),point(b,r,.057),point(b,r,-.155))
    for(const [p,q,d,col] of [[0,.112,.057,cedar],[.029,.047,.064,ochre],[.098,.115,.064,ink]]){
      m.quad('wood',col,point(a,r+p,d),point(a,r+q,d),point(b,r+q,d),point(b,r+p,d),[j*.058,0,(j+1)*.058,.23])
    }
    m.quad('wood',umber,point(a,r+.112,0),point(b,r+.112,0),point(b,r+.112,.057),point(a,r+.112,.057))
  }
  m.panel('scroll',x,y,z-.53,w+.11,2.33,0xfff3dd,[.015,.669,.982,.995])
  m.box(x,y,z-.56,w+.12,2.34,.052,umber)
  m.quad('scroll',0xfff3dd,[x+w/2,y-1.16,z-.59],[x-w/2,y-1.16,z-.59],[x-w/2,y+1.16,z-.59],[x+w/2,y+1.16,z-.59],[.015,.669,.982,.995])
  for(let k=-5;k<=5;k++){
    const l=k*r*.172,h=Math.sqrt(r*r-l*l)
    if(Math.abs(k)>2)m.box(x+l,y,z-.062,.037,2*h,.064,umber)
    else for(const s of [-1,1])m.box(x+l,y+s*(h-.175),z-.062,.032,.35,.046,umber)
  }
  for(const s of [-1,1]){
    m.box(x,y+s*.58*r,z-.04,r*1.68,.043,.078,umber)
    m.box(x,y+s*1.14,z,w+.016,.122,.16,cedar)
  }
}

function teaRoom(m,half,walkable){
  const back=walkable?-5.16:-2.27
  const mid=back*.5
  if(walkable){
    m.box(1.67,1.565,back,7.66,2.73,.156,0x645043)
    m.box(-5.045,1.565,back,.91,2.73,.156,0x645043)
    m.box(-3.375,2.749,back,2.43,.286,.187,umber)
    for(const x of [-4.59,-2.16])m.box(x,1.52,back,.164,2.56,.221,cedar)
  }else m.box(0,1.565,back,half*2,2.73,.156,0x645043)
  m.box(0,2.903,mid,half*2,.16,-back,umber)
  for(let j=-4;j<=4;j++)m.box(j*(half*.21),2.746,mid,.12,.186,-back,cedar)
  m.panel('scroll',0,1.694,back+.092,3.96,1.72,0xf2dfb9,[.002,.67,.992,.994])
  for(const s of [-1,1]){
    m.box(s*2.05,1.62,back+.192,.147,2.58,.194,cedar)
    m.box(0,1.69+s*.906,back+.168,4.11,.115,.107,umber)
    if(!walkable||s>0)m.panel('paper',s*(half+2.1)*.5,1.75,back+.129,half-2.087,1.79,0x957454,[0,.502,1,.747])
    silkLamp(m,s*1.59,2.733,back+.568,.73)
    m.box(s*(half-.179),1.57,mid,.105,2.64,-back,lime,'stone')
    if(walkable){
      const inset=s*(half-.239)
      // A low dado protects the plaster behind the tea seats.
      m.box(inset,.664,mid,.082,.86,-back,umber)
      m.box(inset,1.089,mid,.136,.085,-back,cedar)
      for(let j=0;j<7;j++)m.box(inset,.674,-.322-j*.746,.106,.709,.673,cedar)
      for(const k of [-1,0,1]){
        const dz=mid+k*.892,dy=k?1.962:1.886
        const x=inset-s*.065
        m.box(x,dy,dz,.046,1.238,.715,ink)
        for(const h of [-.61,.61])m.box(x,dy+h,dz,.105,.056,.814,ochre)
        const corner=(i,j)=>[x-s*.026,dy+j*.575,dz+s*i*.329]
        const u=k<0?.504:k===0?.004:.254
        m.quad('loom',0xffeed5,corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1),[u,.03,u+.239,.98])
      }
      silkLamp(m,s*3.07,2.74,-2.53,.745)
      const top=table(m,s*3.07,.25,-2.53,2.077,.89,true)
      teaService(m,s*3.07,top,-2.53)
      for(const t of [-1,1])m.lathe(s<0&&t<0?-4.58:s*3.07,.251,s<0&&t<0?-2.53:-2.53+t*.884,[[.254,0],[.192,.189],[.249,.41],[.293,.426],[.279,.486],[0,.486]],0x784231,'wood',10)
    }
  }
  for(let k=0;k<9;k++)m.box(0,.243,back*(k+.5)/9,half*2-.23,.015,-back/9-.009,k%3?0x9e7453:0x896149)
  const top=table(m,0,.25,back+.67,3.61,.746,true)
  teaService(m,-.19,top,back+.7)
  porcelain(m,1.23,top,back+.59,.156,.435,0x9eb9ac)
  branch(m,1.23,top+.397,back+.59,.744,934)
  for(let i=0;i<4;i++)porcelain(m,-1.354+i*.21,top,back+.577,.084,.146+.037*i,i%2?0x637e72:0x955b32)
}

function cabinet(m,x,z,w,herbs){
  const n=herbs?8:4,rows=herbs?6:3
  m.box(x,1.774,z-.36,w,1.696,.73,ink)
  const pitch=(w-.12)/n
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    const px=x+(i-(n-1)/2)*pitch,y=1+(j+.5)*1.51/rows
    if(herbs){
      const dz=z+.026+((i*7+j*13)%19===0?.088:0)
      m.box(px,y,dz,pitch-.019,.234,.163,(i+j)%3?0x815034:0x714531)
      m.box(px,y,dz+.085,pitch*.69,.124,.016,0xe1c18a,'detail:stone')
      m.box(px,y+.005,dz+.117,.069,.048,.051,0x966839,'detail:gilt')
      for(let k=0;k<6;k++){
        const arc=t=>[px+.041*cos(t*PI/3),y-.031+.044*sin(t*PI/3),dz+.152]
        m.beam(arc(k),arc(k+1),.011,.011,ochre,'detail:gilt')
      }
    }else{
      m.box(px,y-.21,z+.155,pitch,.065,.48,cedar)
      if(i===2&&j===2)continue
      porcelain(m,px+.081*sin(i+4*j),y-.177,z+.21+.052*sin(i*4+j),.118+.031*cos(i+j),.205+.082*((i+2*j)%3),(j+i)%2?0x87523a:0x628679)
    }
  }
}

// The outer sill is the origin, so shelves, shutters and painted backdrops
// can have real separation from the posts even on a rotated street.
export function shopfront(m,materials,w,z,eave,sign,type,seed,deep=false){
  m.face(0,0,z)
  const teaShop=type==='tea',silkShop=type==='silk',herbs=type==='herbs'
  const timber=teaShop?0x754f39:silkShop?0x834735:herbs?0x493932:0x693522
  const walkable=sign==='松月茶寮'&&w===11
  const half=w/2,door=teaShop?1.59:silkShop?1.22:herbs?1.047:1.4
  const wing=half-door,axis=(half+door)/2
  const margin=teaShop?.56:silkShop?.763:herbs?.669:.871
  if(teaShop)teaRoom(m,half,walkable)
  else{
    if(deep)for(const s of [-1,1])m.box(s*axis,1.55,-2.42,wing,2.74,.18,umber)
    else m.box(0,1.55,-2.42,w,2.74,.18,umber)
    m.box(0,2.826,-1.24,w,.14,2.48,ink)
    if(!deep)m.panel('paper',0,1.646,-2.308,w-.16,1.94,0xa98964,[0,.251,3,.497])
    if(!deep)cabinet(m,0,-1.84,door*2+.34,herbs)
    if(!deep)m.box(0,.59,-.49,door*2,.729,.703,cedar)
    if(!deep)m.box(0,.998,-.497,door*2+.053,.119,.91,umber)
    if(deep){
      m.box(0,.271,-1.561,door*2,.082,2.01,cedar)
    }else if(silkShop){
      for(let i=0;i<4;i++)for(let j=0;j<3+i%2;j++){
        m.box((i-1.5)*.515,1.109+j*.102,-.432+.018*sin(i+j),.487,.099,.57,silk[(i+j)%6])
      }
    }else{
      for(let i=0;i<5;i++){
        porcelain(m,(i-2)*.37,1.058,-.389,.125,.263+.063*(i%3),i===3?tea:herbs?0xc3b391:0x883e27)
      }
    }
  }
  for(const s of [-1,1]){
    const x=s*axis
    const left=s<0
    if(teaShop&&left){
      moonWindow(m,x,1.539,-.116,wing,.924)
      m.box(x,.38,-.16,wing,.28,.23,timber)
      m.box(x,.51,-.026,wing,.085,.241,cedar)
    }else if(silkShop){
      m.box(x,1.497,-.894,wing,2.535,.15,ink)
      m.box(x,2.643,-.044,wing,.11,.153,timber)
      const bolts=left?4:3
      for(let i=0;i<bolts;i++){
        const px=x+wing*((i+.5)/bolts-.5)
        hanging(m,px,2.569,-.029,wing/bolts-.064,1.74+.366*sin(i*5+seed+s),left?i:(i+2)%4,.084)
        const col=silk[(i+seed+(left?2:0))%6]
        m.lathe(px,.236,.069,[[.15,0],[.15,.41],[0,.41]],col,'wood',10)
        m.lathe(px,.277,.069,[[.155,0],[.155,.061]],ochre,'detail:wood',10)
      }
    }else if(herbs&&left){
      cabinet(m,x,-.23,wing-.12,true)
      m.box(x,.551,-.16,wing,.65,.48,timber)
      m.box(x,.896,-.057,wing,.106,.82,cedar)
      for(let i=0;i<4;i++)porcelain(m,x+.39*(i-1.5),.95,.193,.121,.21+i*.068,i%2?0x99a792:0x855a38)
    }else{
      const sill=teaShop?.834:.972
      m.box(x,sill/2,-.074,wing,sill,.39,timber)
      m.box(x,sill,-.019,wing+.04,.123,.772,cedar)
      m.box(x,sill*.62,.132,wing-.14,.34,.088,umber)
      m.box(x,sill*.62,.18,wing-.32,.253,.037,teaShop?tea:rust)
      if(teaShop){
        teaService(m,x-.467,sill+.067,.03)
        porcelain(m,x+.52,sill+.065,.047,.203,.49,0x89a997)
        branch(m,x+.52,sill+.508,.047,.933,773)
        hanging(m,x+wing*.344,2.67,.266,.666,1.24,2)
        m.panel('reed',x-.361,2.397,.076,wing-.89,.59,0xc6bb96,[0,0,1.14,.688])
        m.lathe(x-.36,2.112,.123,[[.032,0],[.037,.54]],umber)
        m.box(x-.361,2.097,.074,wing-.847,.066,.067,cedar)
      }else{
        cabinet(m,x,-.563,wing-.095,false)
        for(let j=0;j<3;j++)porcelain(m,x+.57*(j-1),sill+.066,.02,.205,.446+.21*(j%2),herbs?0xbdb491:0x743c2c)
        if(herbs)hanging(m,x+.77,2.666,.22,.681,1.375,2)
      }
    }
    // Move the carved apron to the wings of the newly opened door.
    if(deep){
      if(silkShop)m.box(x,.464,-.516,wing-.12,.462,.353,timber)
      wainscot(m,type,x,silkShop?.464:.573,silkShop?-.323:herbs&&left?.098:.214,wing-.284,.433)
    }
    // Stagger the opened leaf and its brass pivots inside the jamb.
    const u=door-.119
    m.box(s*u,1.442,-.603,.089,2.38,1.18,umber)
    for(const h of [.448,1.04,2.43])m.box(s*u,h,-.6,.131,.073,1.17,cedar)
    for(const k of [door,half-.097]){
      const px=s*k
      m.lathe(px,.238,.04,[[.189,0],[.203,.085],[.167,.164],[.118,.246]],0x999282,'stone',10)
      m.lathe(px,.45,.04,[[.123,0],[.11,2.591]],timber,'wood',12)
      for(const h of [.462,.62,2.533])m.lathe(px,h,.04,[[.129,0],[.129,.032]],ochre,'detail:wood',12)
      if(k!==door||teaShop)m.beam([px,2.363,.032],[px,eave-.421,.677],.108,.139,timber)
      m.box(px,eave-.357,.28,.182,.157,.978,umber)
      m.box(px,eave-.232,.438,.623,.116,.223,cedar)
    }
    if(teaShop||silkShop){
      hanging(m,s*(door-.328),2.648,.153,.45,silkShop?1.21:1.87,teaShop?(left?0:3):left?1:2)
    }
    if(!herbs||left)silkLamp(m,s*(door+margin),eave-.315,.586,teaShop?.84:silkShop?.728:.97)
    if(teaShop&&walkable&&!left){
      for(const [j,level] of [1.35,1.72,2.1].entries()){
        m.box(s*3.5,level,-4.45,2.386,.086,.474,cedar)
        for(let k=0;k<5;k++){
          const q=5*j+k+3*s
          if(q%7===0)continue
          porcelain(m,s*3.5+.415*(k-2)+.073*cos(q),level+.048,-4.45+.046*sin(q*7),.106+.016*cos(q*4),.233+.066*sin(q*5),(j+k)%2?tea:0xa48863)
        }
      }
      for(const l of [-1,1])m.box(s*3.5+l*1.134,1.34,-4.46,.083,2.187,.456,timber)
    }
  }
  m.box(0,2.886,0,w,.358,.348,timber)
  m.box(0,2.663,.099,w,.122,.238,cedar)
  m.box(0,eave-.46,-.115,w,.82,.245,timber)
  m.box(0,eave-.339,.576,w+.476,.18,.193,umber)
  if(deep)carvedBand(m,type,eave-.328,.679,w,.148)
  else m.panel('beamPaint',0,eave-.328,.679,w,.148,0xb49166,[0,0,4,1])
  // The lintel is set a little behind the lower eave.
  const width=teaShop?3.087:herbs?1.93:2.58
  signboard(m,materials,sign,0,2.939,.487,width,herbs?.57:.639)
  for(const u of [-.35,.35])m.box(width*u,3.12,.146,.077,.35,.26,umber)
  if(herbs||type==='wine'){
    const count=herbs?5:3
    for(let i=0;i<count;i++){
      const x=door*1.88*((i+.5)/count-.5)
      hanging(m,x,2.659,.221,door*1.88/count-.023,.497+.092*sin(i*4),herbs?3:1)
    }
  }
  m.face(0)
}

export function upstairs(m,type,w,z,y,seed){
  // Asymmetrical blinds soften the repetition of equally sized upper bays.
  const s=seed%2?1:-1
  if(type==='silk'){
    for(let k=0;k<3;k++)hanging(m,s*(w*.5-.58-.71*k),y+2.707,z+.203,.679,1.917-.44*k,(k+seed)%4)
  }else if(type==='tea'){
    const x=s*w*.287
    m.panel('reed',x,y+2.153,z+.144,2.33,1.202,0xe2d4b1,[0,0,1.231,1.134])
    m.box(x,y+1.553,z+.163,2.396,.064,.074,cedar)
    for(const k of [-1,1])m.box(x+k*.769,y+2.15,z+.181,.027,1.21,.027,umber)
    hanging(m,-x,y+2.686,z+.156,.775,1.629,2)
  }else{
    silkLamp(m,-s*w*.31,y+3.122,z+.446,.85)
  }
}
