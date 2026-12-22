import {contact,earthenPot,festivalCake,soup,steamer,stove} from './fireside.js'
import {table,teaService,porcelain} from './shops.js'
import {silkLamp} from './silkLamp.js'
import {tassel} from './shopSigns.js'
import {rng} from '../craft.js'

const {sin,cos,PI}=Math
const oak=0x93623e,dark=0x492824,bamboo=0xc59050,cord=0xdeaf6e,rust=0xb13723,tea=0x729d8b
const tau=PI*2

// All heights are above the pavement. The small inventories are rendered
// only at pedestrian distances, the furniture and canopies cast shadows.
function mat(m,x,y,z,r){
  m.lathe(x,y,z,[[.85*r,0],[r,.054],[r,.081],[r-.021,.082],[r-.026,.032],[0,.032]],bamboo,'wood',24)
  for(let i=0;i<20;i++){
    const a=i*tau/20
    m.beam([x+cos(a)*r*.899,y+.021,z+sin(a)*r*.899],[x+cos(a)*r,y+.084,z+sin(a)*r],.021,.021,cord,'detail:wood')
  }
}
export function food(m,x,y,z,r,fill,kind){
  const rand=rng(Math.round((x+7)*135))
  mat(m,x,y,z,r)
  if(kind==='cakes'){
    // Three supported courses instead of cakes suspended in a spiral.
    const courses=r>.4?[[0,12,.31],[0,6,.156],[0,1,0],[1,4,.115],[2,1,0]]:
      [[0,8,.216],[0,1,0],[1,4,.115],[2,1,0]]
    for(const [j,n,d] of courses){
      for(let i=0;i<n;i++){
        const a=i*tau/n+.32*j
        festivalCake(m,x+d*sin(a),y+.032+j*.069,z+d*cos(a),a,fill[i%fill.length])
      }
    }
    return
  }
  const count=kind==='herbs'?97:22
  for(let i=0;i<count;i++){
    const t=i*2.3999,d=Math.sqrt(i/count)*r*.778
    const px=x+d*sin(t),pz=z+d*cos(t)
    const c=fill[i%fill.length],u=.8+.28*rand()
    const py=y+.034+(r*.78-d)*(kind==='herbs'?.241:.38)
    if(kind==='herbs'){
      const a=rand()*tau
      const pt=(h,s,v)=>[px+.063*(h*cos(a)-s*sin(a)),py+v,pz+.063*(h*sin(a)+s*cos(a))]
      m.quad('leaf',c,pt(-1,0,0),pt(-.32,.49,.017),pt(1,0,.032),pt(.19,-.52,.041))
    }else{
      const a=.082*u
      m.lathe(px,py,pz,[[a*.65,0],[a,.061],[a*.89,.113],[a*.38,.149],[0,.143]],c,'detail:glaze',9)
      m.beam([px,py+.141,pz],[px+.027,py+.191,pz],.009,.008,dark,'detail:wood')
    }
  }
}
export function parcel(m,x,y,z,w,h,c){
  const d=w*.762
  m.box(x,y+h/2,z,w,h,d,c)
  m.box(x,y+h*.93,z,w+.034,.066,d+.031,c)
  m.box(x,y+h*.51,z,.027,h+.079,d+.042,cord)
  m.box(x,y+h*.51,z,w+.045,h+.071,.038,cord)
  for(const s of [-1,1])m.beam([x,y+h+.041,z],[x+s*.116,y+h+.077,z+s*.081],.024,.023,rust,'detail:wood')
}
function seat(m,x,z,w){
  m.box(x,.457,z,w,.091,.37,oak)
  for(const s of [-1,1]){
    for(const t of [-1,1])m.beam([x+s*w*.415,0,z+.164*t],[x+s*w*.348,.42,z+.112*t],.065,.067,dark)
    m.box(x,.241,z+s*.136,w*.832,.055,.047,oak)
  }
}
export function bowl(m,x,y,z,serving){
  if(serving)contact(m,x,y,z,.195)
  m.lathe(x,y,z,[[.066,0],[.07,.009],[.07,.024],[.093,.039],[.121,.064],[.145,.1],[.158,.141],[.161,.158],[.154,.16],[.148,.147],[.139,.122],[.112,.078],[.08,.05],[0,.05]],0xc8d7bf,'detail:glaze',32)
  m.lathe(x,y+.132,z,[[.156,0],[.159,.01]],0x2a4958,'detail:glaze',32)
  if(!serving)return
  if(serving==='tea'){
    m.lathe(x,y+.119,z,[[.138,0],[0,0]],0x934918,'detail:glaze',32)
    return
  }
  if(serving==='broth'){
    // The family order at 丰乐楼 explicitly asks for no scallions.
    m.lathe(x,y+.126,z,[[.142,0],[0,0]],0xaf6529,'detail:glaze',32)
    for(let i=0;i<12;i++){
      const a=i*2.4+x,d=.031*Math.sqrt(i)
      m.lathe(x+d*sin(a),y+.12,z+d*cos(a),[[.014,0],[.012,.011],[0,.015]],0xf8ca7a,'detail:dough',7)
    }
  }else soup(m,x,y+.126,z)
  for(const s of [-1,1])m.beam([x-.102,y+.168,z-.118+s*.016],[x+.24,y+.173,z+.104+s*.016],.013,.012,bamboo,'detail:wood')
}
function condiments(m,y){
  contact(m,1.72,y,1.623,.151)
  porcelain(m,1.72,y,1.623,.097,.239,tea)
  contact(m,1.585,y,1.97,.145)
  m.lathe(1.585,y,1.97,[[.047,0],[.049,.015],[.106,.04],[.11,.063],[.102,.063],[.088,.045],[0,.031]],tea,'detail:glaze',28)
  m.lathe(1.585,y+.048,1.97,[[.092,0],[0,0]],0x512515,'detail:glaze',28)
  // Split bamboo utensils fan out from a bound cylinder.
  const x=2.456,z=1.63
  contact(m,x,y,z,.155)
  m.lathe(x,y,z,[[.075,0],[.08,.201],[.069,.201],[.065,.145],[0,.145]],bamboo,'detail:wood',20)
  for(const h of [.027,.164])m.lathe(x,y+h,z,[[.081,0],[.081,.018]],dark,'detail:wood',20)
  for(let i=0;i<11;i++){
    const a=i*2.4,d=.038*Math.sqrt(i/10)
    m.beam([x+d*sin(a),y+.145,z+d*cos(a)],[x+2.7*d*sin(a),y+.367+.027*cos(a*3),z+2.7*d*cos(a)],.012,.012,i%3?oak:bamboo,'detail:wood')
  }
}
function kitchen(m,art){
  const z=1.142
  stove(m,-2.54,z)
  earthenPot(m,-3.167,.998,z,.41)
  steamer(m,-2,.998,z)
  // Each dish has its own price slip.
  for(const [i,text] of ['汤饼','蒸饼','肉羹','素面','茶水'].entries()){
    const px=1.992+i*.546
    m.box(px,2.022,.108,.292,.993,.058,oak)
    m.panel('plaque',px,2.022,.143,.249,.886,0xffffff,art.label(text,'paper',true))
    m.box(px,2.526,.113,.035,.203,.036,bamboo)
    for(let j=0;j<1+(i%3);j++)bowl(m,px,1.016+j*.052,.063,false)
  }
  const y=table(m,1.683,0,1.847,1.93,.862)
  bowl(m,1.122,y,1.826,'noodles');bowl(m,2.161,y,1.943,'noodles')
  condiments(m,y)
  seat(m,1.618,2.582,1.538)
  seat(m,2.697,1.22,.721)
  silkLamp(m,-1.144,2.67,-.433,.86)
}

// Paper is stretched over radial bamboo ribs. Use different flower
// patterns on neighbouring sectors to avoid a circular texture seam.
function parasol(m,x,z,r,color,pattern){
  const top=2.859
  m.lathe(x,0,z,[[.267,0],[.234,.174],[.137,.209],[0,.216]],0x928679,'stone',10)
  m.lathe(x,.189,z,[[.043,0],[.038,top-.188],[.068,top-.163],[.033,top-.024],[0,top]],oak,'wood',10)
  for(let j=0;j<28;j++){
    const a=j*tau/28,b=(j+1)*tau/28
    const p=(angle,t)=>[x+r*t*cos(angle),top-.592*t**1.56,z+r*t*sin(angle)]
    for(let k=0;k<4;k++){
      const q=k/4,t=(k+1)/4
      const u=pattern*.25+.008+(j%4)*.058
      m.quad('loom',color,p(b,t),p(a,t),p(a,q),p(b,q),[u,1-t,u+.058,1-q])
      m.beam(p(a,t),p(a,q),.025,.023,cord)
    }
    m.beam([x,top-.829,z],p(a,.66),.012,.014,bamboo)
    m.beam(p(a,1),p(b,1),.033,.034,rust)
    if(j%7===0)tassel(m,...p(a,1),.268)
  }
}
function embroidery(m){
  const y=table(m,2.727,0,1.18,2.585,.847,true)
  const x=2.773,z=1.233,r=.555
  for(const s of [-1,1]){
    const px=x+s*.599
    m.box(px,y+.374,z,.063,.789,.092,oak)
    m.box(px,y+.046,z,.154,.077,.592,dark)
  }
  for(let i=0;i<40;i++){
    const a=i*tau/40,b=(i+1)*tau/40
    const p=t=>[x+r*cos(t),y+.688+r*sin(t),z-sin(t)*.078]
    const uv=t=>[.373+.119*cos(t),.527+.389*sin(t)]
    const mid=[x,y+.688,z]
    m.quad('loom',0xffddbe,p(a),p(b),mid,mid,[...uv(a),...uv(b),.373,.527,0,0])
    m.beam(p(a),p(b),.046,.039,bamboo)
  }
  for(const [i,c] of [rust,tea,0xd89947,0x834651,0x3d5468].entries()){
    const px=1.697+i*.233
    m.lathe(px,y,z+.202,[[.09,0],[.09,.046],[.068,.058],[.068,.206],[.09,.213],[.09,.247],[0,.247]],c,'wood',12)
    if(i>2)m.beam([px,y+.241,z+.202],[x+.18,y+.579,z+.019],.006,.006,c,'detail:wood')
  }
  for(let i=0;i<4;i++)parcel(m,-2.829,.316*i,.943,.79,.294,i%2?tea:rust)
  seat(m,2.687,2.066,.735)
}

function performance(m){
  // Low platform, storyteller's desk, folding fan, block and tea.
  m.box(.54,.438,-.568,3.944,.249,1.667,0x8c4425)
  for(let j=0;j<8;j++)m.box(.54,.568,-1.32+j*.197,3.89,.031,.19,oak)
  const y=table(m,.54,.584,-.377,2.447,.853,true)
  teaService(m,1.172,y,-.341)
  m.box(.253,y+.033,-.184,.281,.064,.113,0x473126)
  const mid=[-.081,y+.012,-.251]
  for(let i=0;i<20;i++){
    const p=k=>[mid[0]+.384*sin((k-10)*.123),mid[1]+.303*cos((k-10)*.123),mid[2]-.197*cos((k-10)*.123)]
    m.quad('leaf',i%2?0xefd9a1:0xffefbf,p(i+1),p(i),mid,mid)
    if(i%2===0)m.beam(mid,p(i),.009,.007,bamboo)
  }
  for(const s of [-1,1]){
    const x=.54+s*1.549
    m.lathe(x,.587,-.028,[[.274,0],[.178,.14],[.126,.479],[.278,.564]],oak,'wood',12)
    m.lathe(x,1.149,-.028,[[.301,0],[.339,.212],[.299,.426],[0,.426]],rust,'wood',16)
    for(const h of [1.162,1.529])m.lathe(x,h,-.028,[[.322,0],[.322,.067],[0,.067]],cord,'wood',16)
    seat(m,s*1.29,1.904,1.785)
  }
  for(const j of [-1,0,1])silkLamp(m,j*1.343,2.815,-1.713,.758)
}

function luggage(m,art){
  const top=table(m,.556,.349,-.223,2.217,.84)
  m.box(.045,top+.035,-.058,.445,.071,.342,0x395655)
  m.box(.045,top+.067,-.058,.428,.015,.322,0xe6c899)
  m.box(.704,top+.143,-.127,.168,.294,.177,oak)
  for(let j=-2;j<=2;j++)m.beam([.691,top+.238,-.127],[.661+.051*j,top+.572-.032*j,-.127],.016,.018,dark)
  m.panel('plaque',-.158,top-.208,.208,.873,.271,0xffffff,art.label('歇脚','paper'))
  for(let i=0;i<3;i++)parcel(m,2.745,i*.37,1.084,1.006,.348,i===1?tea:0x8d462c)
  parcel(m,3.742,0,1.07,.792,.491,oak)
  m.lathe(2.746,1.117,1.061,[[.553,0],[.537,.049],[.087,.302],[0,.309]],bamboo,'wood',24)
  for(let j=0;j<12;j++){
    const a=tau*j/12
    m.beam([2.746,1.432,1.061],[2.746+.552*cos(a),1.135,1.061+.552*sin(a)],.012,.014,cord)
  }
  seat(m,-2.756,1.343,2.224)
}

function apothecary(m,art){
  const colors=[[0xf7bd35,0xe58926,0xffce4a],[0x93843e,0x636b2b,0xabad4f],[0x9e3521,0xdb5132,0xbe2e14]]
  // Three levels of bamboo sieves dry in front of the medicine drawers.
  for(const s of [-1,1]){
    const x=-2.895+s*.864
    m.beam([x,0,2.097],[x,1.326,.704],.071,.086,oak)
    m.box(x,.671,.744,.094,1.342,.093,oak)
  }
  for(let j=0;j<3;j++){
    const z=1.806-j*.437,y=.312+j*.412
    m.box(-2.895,y,z,1.912,.083,.427,oak)
    for(let i=0;i<2;i++)food(m,-3.368+i*.938,y+.047,z,.45,colors[(i+j)%3],'herbs')
  }
  const top=table(m,2.039,0,1.111,1.823,.717)
  earthenPot(m,2.488,top,1.105,.294)
  for(let k=0;k<3;k++)bowl(m,1.35+k*.33,top,1.247,k===1?'tea':null)
  m.panel('plaque',2.028,.546,1.488,1.235,.339,0xffffff,art.label('义茶','paper'))
}
export function jar(m,art,x,y,z,s){
  const turn=(profile,c,layer='wood')=>m.lathe(x,y,z,profile.map(([r,h])=>[s*r,s*h]),c,layer,20)
  turn([[.229,0],[.261,.074],[.367,.403],[.358,.528],[.292,.649],[.147,.711],[.153,.767],[0,.767]],0x693d2a,'glaze')
  turn([[.236,.658],[.189,.751],[.181,.796],[0,.796]],rust)
  turn([[.207,.715],[.198,.745]],cord)
  // A paper diamond conforms to the pot, while its character stays upright.
  const [a,b,c,d]=art.label('酒','vermilion')
  const point=(u,v)=>{
    const h=.411+.203*v,angle=u*.547
    const r=.379-Math.max(0,.403-h)*.299-Math.max(0,h-.403)*.072-Math.max(0,h-.528)*.473
    return [x+s*r*sin(angle),y+h*s,z+s*r*cos(angle)]
  }
  const uv=(u,v)=>[a+(.5+.5*u)*(c-a),b+(.5+.5*v)*(d-b)]
  for(let j=-4;j<4;j++)for(let k=-4;k<4;k++){
    const corners=[[j,k],[j+1,k],[j+1,k+1],[j,k+1]].filter(([u,v])=>Math.abs(u)+Math.abs(v)<=4)
    if(corners.length<3)continue
    if(corners.length===3)corners.push(corners[2])
    m.quad('plaque',0xffffff,...corners.map(([u,v])=>point(u/4,v/4)),corners.flatMap(([u,v])=>uv(u/4,v/4)))
  }
}
function tavern(m,art){
  for(const s of [-1,1]){
    const x=s*2.969
    for(let j=-1;j<=1;j++)jar(m,art,x+j*.857,0,1.03,1.073)
    const height=.916
    m.box(x,height,1.03,2.728,.123,.741,oak)
    for(const j of [-1,1])m.box(x+j*1.318,.438,1.03,.093,.886,.714,dark)
    for(let j=-1;j<=(s===1?0:1);j++)jar(m,art,x+j*.84,height+.065,1.02,j===0?1.12:.889)
  }
  const y=table(m,-.764,0,2.26,1.587,.832)
  teaService(m,-.451,y,2.233)
  porcelain(m,-1.22,y,2.22,.178,.425,0x707e75)
  seat(m,-.779,3.078,1.067)
}
function banquet(m,art){
  parasol(m,-3.486,1.864,1.833,0xffd497,1)
  const top=table(m,.431,0,1.735,2.764,1.186,true)
  for(const s of [-1,1]){
    seat(m,.467,1.731+s*.97,1.918)
    bowl(m,-.242,top,1.718+s*.338,'broth')
  }
  bowl(m,1.12,top,1.718,'broth')
  contact(m,-.628,top,1.758,.212)
  food(m,.565,top,1.708,.329,[0xf6dd9b,0xe4a566],'cakes')
  porcelain(m,-.628,top,1.758,.152,.43,tea)
  jar(m,art,3.463,0,1.04,1.438)
  jar(m,art,2.604,0,1.125,1.097)
}
function bakery(m,art){
  const y=table(m,-2.829,0,1.159,2.826,1.005)
  for(const s of [-1,0,1]){
    food(m,-2.834+.936*s,y,1.176,.431,s?[0xe8c960,0xd67e23,0xe8b84f]:[0xffe5ab,0xe8bf7b],s?'pear':'cakes')
    food(m,-2.834+.95*s,1.011,-.016,.416,[0xffcb74,0xfce3bc],'cakes')
  }
  for(let j=0;j<4;j++)for(let i=0;i<=j;i++){
    parcel(m,2.992+(i-.5*j)*.636,1.012+(3-j)*.243,-.103,.549,.221,[rust,bamboo,tea][(i+j)%3])
  }
  for(let i=0;i<5;i++)parcel(m,2.483,0.192*i,1.159,.65,.177,i%2?rust:0xbc8746)
  m.panel('plaque',-2.826,.53,1.674,1.374,.319,0xffffff,art.label('新蒸花糕','vermilion'))
  parasol(m,3.746,1.6,1.469,0xffedc5,2)
}
export const trades={noodles:kitchen,silk:embroidery,stage:performance,inn:luggage,herbs:apothecary,feast:banquet,wine:tavern,cake:bakery}

// Local [across, outwards, width, depth, top] for substantial street props.
// The free lane runs down the centre all the way through both archways.
export const footprints={
  noodles:[[-2.54,1.142,2.52,1.068,1.52],[1.68,1.87,1.93,.91,.79],[1.62,2.58,1.55,.36,.51],[2.7,1.22,.72,.36,.51]],
  silk:[[2.727,1.18,2.59,.847,1.93],[-2.829,.943,.819,.61,1.27],[2.69,2.07,.74,.37,.51]],
  stage:[[-1.29,1.904,1.785,.37,.51],[1.29,1.904,1.785,.37,.51]],
  inn:[[2.745,1.084,1.07,.79,1.41],[3.74,1.07,.79,.65,.51],[-2.76,1.34,2.23,.37,.51]],
  herbs:[[-2.895,1.37,1.912,1.86,1.46],[2.039,1.111,1.84,.72,.84]],
  feast:[[-3.486,1.864,.3,.3,2.89],[.431,1.735,2.76,1.186,.82],[.47,.76,1.92,.37,.51],[.47,2.7,1.92,.37,.51],[3.06,1.09,1.69,.86,1.16]],
  wine:[[-2.97,1.03,2.73,.84,1.87],[2.97,1.03,2.73,.84,1.87],[-.764,2.26,1.59,.84,.8],[-.78,3.08,1.07,.37,.51]],
  cake:[[-2.829,1.159,2.826,1.005,.99],[2.48,1.16,.66,.51,.98],[3.75,1.6,.31,.31,2.89]]
}
