import {fabric,wrapped,bolster} from './woven.js'
import {sill} from './gateStone.js'
import {washingSet} from './household.js'
import {hitchBay,liuRelief} from './liuRelief.js'
import {lineResidence} from './estateLining.js'
// The relative address comes from Dongjing Meng Hua Lu, vol. 2.
// The west gate, saddle yard and private rooms are an original interpretation.
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {columnBase,corbel,rafterEnds,screen} from '../architecture/joinery.js'
import {tiledRoof} from '../architecture/roof.js'
import {table,porcelain} from '../architecture/shops.js'

const oak=0x69422d, dark=0x39271f, red=0x78362a, ash=0x998c79, plaster=0xd6c9aa
const brass=0xb28a52, paper=0xe0c897, green=0x41635d
const sides=[-1,1]
function post(m,x,z,h){
  columnBase(m,x,0,z,true)
  m.lathe(x,.16,z,[[.16,0],[.131,h-.16]],red,'wood',12)
  corbel(m,x,h-.21,z,true,false)
}
function cover(m,w,d,h,r,style='slate'){
  rafterEnds(m,w-1.8,d/2-.9,h,.9,.4,true)
  tiledRoof(m,w,d,r,style,h,0,null,false,0,0,true,267)
}
function chest(m,x,y,z,w,col){
  m.box(x,y+.247,z,w,.48,.59,col)
  m.box(x,y+.504,z,w+.045,.089,.627,dark)
  for(const s of sides)m.box(x+s*w*.35,y+.27,z,.055,.55,.64,0x554536,'stone')
  m.box(x,y+.39,z+.328,.126,.18,.03,brass,'stone')
}
function stool(m,x,z){
  m.lathe(x,.24,z,[[.255,0],[.27,.07],[.16,.12],[.15,.32],[.28,.39],[.29,.457],[0,.457]],oak,'wood',10)
  m.lathe(x,.698,z,[[.247,0],[.24,.027],[0,.027]],0xb59364,'reed',10)
}
function board(m,x,z){
  // A game left in play. Raised stone bowls stand on opposite corners.
  m.box(x,.667,z,.87,.18,.87,0xb38042)
  for(let i=-9;i<=9;i++){
    m.box(x+i*.042,.758,z,.0024,.002,.76,0x51301b)
    m.box(x,.758,z+i*.042,.76,.002,.0024,0x51301b)
  }
  const moves=[[6,6],[-6,-6],[6,-6],[-6,6],[-5,4],[-6,3],[-4,5],[-6,5],[4,4],[3,6],[2,6],[3,5],[2,5],[3,4]]
  moves.forEach(([u,v],i)=>m.lathe(x+u*.042,.759,z+v*.042,[[.019,0],[.017,.012],[0,.017]],i%2?0xe6dcc4:0x242428,'detail:glaze',8))
  // Each player keeps a bowl to the right. A shallow foot, rolled lip
  // and a ring of loose stones keep the two colours legible from the door.
  for(const s of sides){
    const u=x+.31*s,v=z+.62*s
    m.lathe(u,.573,v,[[.067,0],[.067,.018],[.111,.048],[.124,.102],
      [.113,.14],[.098,.14],[.099,.103],[0,.103]],s>0?0x809b81:0xa07244,'detail:glaze',16)
    m.lathe(u,.573,v,[[.115,.136],[.114,.14],[.098,.141]],0x715135,'detail:glaze',16)
    const stone=s>0?0x292831:0xeae2cc
    for(const [r,n,h] of [[.073,11,.677],[.039,6,.684],[0,1,.692]]){
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n+s*h
        m.lathe(u+r*Math.cos(a),h,v+r*Math.sin(a),[[.019,0],[.018,.012],[0,.018]],stone,'detail:glaze',7)
      }
    }
  }
}
function couchScreen(m){
  // A framed landscape backed against the partition, inside the platform
  // footprint. The paper and the lower rail are recessed behind the posts.
  m.face(1,1.021,-.23)
  m.box(0,1.45,0,3.36,1.67,.083,red)
  m.panel('scroll',0,1.596,.047,3.14,1.178,0xecd4a8,[.008,.67,.992,.993])
  for(const s of sides){
    m.box(s*1.661,1.462,.046,.106,1.786,.136,oak)
    m.box(s*1.661,.624,.126,.134,.11,.322,red)
    m.box(s*1.604,1.591,.061,.023,1.229,.029,brass)
    m.box(0,1.596+s*.631,.062,3.23,.058,.092,oak)
  }
  m.box(0,2.311,.015,3.56,.082,.172,dark)
  for(let i=-4;i<=4;i++){
    const u=i*.353
    m.box(u,.788,.048,.317,.204,.027,oak)
    for(const s of sides){
      m.beam([u-.122,.788,.069],[u,.788+s*.074,.069],.018,.024,0xab7442)
      m.beam([u,.788+s*.074,.069],[u+.122,.788,.069],.018,.024,0xab7442)
    }
  }
  m.face(0)
}
// Scrolls run north-south. Rings are wound with their outside facing out.
function roll(m,x,y,z,len,r,tint){
  const at=(i,d,a)=>[x+a*Math.cos(i*Math.PI/6),y+a*Math.sin(i*Math.PI/6),z+d]
  for(let i=0;i<12;i++){
    const h=len/2
    const band=(a,b,radius,col)=>m.quad('wood',col,at(i,a,radius),at(i+1,a,radius),at(i+1,b,radius),at(i,b,radius))
    band(-h,h,r,tint)
    for(const s of sides){
      const a=s*h,b=s*(h+.033),u=s>0?i:i+1,v=s>0?i+1:i
      m.quad('wood',paper,at(u,a,r),at(v,a,r),at(v,a,.021),at(u,a,.021))
      band(Math.min(a,b),Math.max(a,b),.021,dark)
      m.quad('wood',brass,at(u,b,.021),at(v,b,.021),[x,y,z+b],[x,y,z+b])
    }
  }
}
function surveyDesk(m,y){
  const h=y+.006
  m.box(-2.3,y+.002,-.75,1.9,.004,.95,paper,'wood')
  m.quad('liuChart',0xfff8e9,[-3.25,h,-.275],[-1.35,h,-.275],[-1.35,h,-1.225],[-3.25,h,-1.225])
  for(const s of sides){
    roll(m,-2.3+s*.973,y+.039,-.75,.953,.039,0xbd9b65)
    const x=-2.3+s*.702,z=-.75+s*.414
    m.box(x,h+.012,z,.238,.024,.049,0x46625a,'stone')
    for(const t of sides)m.box(x+t*.091,h+.026,z,.018,.005,.045,brass,'stone')
  }
  // Ink pool with a raised rim, two rests under a brush, and a shallow wash.
  const x=-3.65
  m.box(x,y+.024,-.725,.252,.048,.358,0x443e3a,'stone')
  for(const s of sides){
    m.box(x+s*.117,y+.054,-.725,.018,.012,.358,0x514940,'stone')
    m.box(x,y+.054,-.725+s*.17,.217,.012,.018,0x514940,'stone')
    m.box(x+s*.106,y+.023,-.417,.033,.046,.079,green,'glaze')
  }
  m.lathe(x,y+.048,-.78,[[.089,0],[.079,.004],[0,.004]],0x1c1c1a,'stone',16)
  m.beam([x-.172,y+.055,-.42],[x+.14,y+.055,-.42],.017,.018,0xb5823e,'wood',true)
  m.beam([x+.14,y+.055,-.42],[x+.19,y+.055,-.42],.015,.014,dark,'wood',true)
  m.lathe(x,y,-1.129,[[.059,0],[.062,.02],[.115,.077],[.109,.081],[.098,.06],[0,.043]],0x87a699,'glaze',16)
  m.box(-1.07,y+.027,-.444,.214,.054,.207,dark)
  m.box(-1.07,y+.088,-.444,.101,.068,.101,0xbd7955,'stone')
  m.lathe(-1.07,y+.122,-.444,[[.034,0],[.021,.026],[.036,.053],[0,.066]],brass,'stone',8)
  for(let i=0;i<3;i++){
    m.box(-1.068,y+.025+i*.05,-.963,.263,.049,.424,i===1?green:red)
    m.box(-1.068,y+.025+i*.05,-.748,.188,.033,.006,paper,'wood')
  }
}
// Recessed cases above the chest lids. Keep the projecting axle knobs
// inside the line of the chest fronts. Widths follow this room's west bay.
function archive(m){
  for(let i=0;i<4;i++){
    const x=-4.53+i*1.35
    chest(m,x,.24,-2.49,1.28,i%2?oak:red)
    chest(m,x,.8,-2.49,1.28,i%2?red:oak)
  }
  for(const x of [-5.11,-2.49,.11])m.box(x,2.358,-2.813,.106,2.03,.106,oak)
  for(const h of [1.84,2.6,3.33]){
    m.box(-2.5,h,-2.64,5.34,.076,.51,oak)
    for(const x of [-5,-2.49,0])
      m.beam([x,h-.36,-2.82],[x,h-.04,-2.44],.061,.062,dark,'wood',true)
  }
  // Keep the west upper cabinet shut. Narrow face frames surround two
  // recessed lacquer panels with paired catches at the meeting stiles.
  const mid=-4.286
  for(const s of sides){
    const x=mid+s*.348
    m.box(mid+s*.71,2.965,-2.621,.046,.654,.438,dark)
    m.box(x,2.965,-2.423,.683,.654,.048,red)
    for(const t of sides){
      m.box(x+t*.312,2.965,-2.387,.058,.654,.044,oak)
      m.box(x,2.965+t*.297,-2.387,.57,.059,.044,oak)
      m.box(x+s*.296,2.965+t*.192,-2.361,.094,.045,.019,0x946838,'stone')
    }
    m.box(mid+s*.068,2.972,-2.355,.069,.126,.021,brass,'stone')
    m.box(mid+s*.068,2.936,-2.332,.023,.076,.029,dark)
  }
  // A rack with two shallow trays, staggered by one roll.
  for(const u of [-4.815,-3.615])m.box(u,2.131,-2.61,.039,.506,.43,oak)
  for(const j of [0,1]){
    const h=1.878+.244*j
    if(j)m.box(-4.215,h-.019,-2.61,1.17,.038,.43,oak)
    m.box(-4.215,h+.032,-2.408,1.17,.064,.026,dark)
    for(let k=0;k<6-j;k++){
      const u=-4.659+.177*k+.081*j,r=.062+.006*((k+j)%3)
      roll(m,u,h+r,-2.598,.354,r,[0x896040,0xb49760,0x7e876e][(k+j)%3])
    }
  }
  // Cord-bound cases in uneven stacks. The narrow light edges are the
  // exposed leaves between covers. No bamboo window texture on the paper.
  function stack(x,y,z,w,n,tint){
    for(let k=0;k<n;k++){
      const h=.073+.014*((k+n)%3),u=x+Math.sin(7*x+k)*.024
      m.box(u,y+h/2,z,w,h,.37,k%2?0x735038:tint)
      m.box(u,y+h/2,z+.186,w-.024,h-.024,.006,paper,'wood')
      for(const t of sides)wrapped(m,'diamond',u+t*w*.29,y+h/2,z,.025,h+.001,.386,dark)
      y+=h+.002
    }
  }
  stack(-4.42,1.349,-2.48,.64,3,green)
  stack(-3.36,1.349,-2.55,.48,2,red)
  stack(-2.84,1.349,-2.49,.38,4,oak)
  stack(-1.04,1.349,-2.49,.65,2,green)
  stack(-3.14,1.878,-2.57,.619,5,green)
  stack(-2.997,2.638,-2.566,.435,2,red)
  stack(-2.017,1.878,-2.58,.426,3,red)
  stack(-1.489,1.878,-2.59,.483,4,green)
  stack(-.492,2.638,-2.59,.56,3,oak)
  for(const [x,y,n] of [[-1.89,2.638,5],[-.96,1.878,4],[-2.15,1.349,4]]){
    for(let k=0;k<n;k++){
      const r=.069+.007*(k%3)
      roll(m,x+.182*k,y+r,-2.601,.386,r,k%2?0xb09157:0x879473)
    }
  }
}
function hall(m,block){
  // Two distinct entrances. The east family room can only be approached
  // from the side veranda. The west office opens straight onto the court.
  m.box(0,.098,0,11.04,.28,6.32,ash,'stone')
  block(0,0,11.04,6.32,.238)
  for(const s of sides){
    m.box(s*5.34,1.97,-.52,.21,3.61,5.1,plaster,'lime')
    block(s*5.34,-.52,.21,5.1,3.82)
    m.box(s*5.31,.54,-.52,.29,.62,5.1,oak)
  }
  m.box(0,1.96,-3.03,10.85,3.64,.2,plaster,'lime')
  block(0,-3.03,10.85,.2,3.82)
  m.box(.81,1.96,-.48,.17,3.64,5.04,oak)
  block(.81,-.48,.17,5.04,3.82)
  for(const x of [-5.29,-2.5,.81,3.14,5.29]){
    post(m,x,2.87,3.91)
    block(x,2.87,.29,.29,3.91)
    m.box(x,3.56,0,.19,.28,6.64,oak)
  }
  m.box(0,3.62,2.87,10.88,.35,.28,red)
  m.box(0,3.8,0,10.86,.16,6.11,dark)
  for(const [x,w] of [[-3.91,2.79],[1.975,2.33]]){
    m.box(x,.74,1.91,w,1.08,.19,oak)
    screen(m,x,2.31,1.91,w,2.12,4,true)
    block(x,1.91,w,.21,3.6)
  }
  // A survey table, tied bundles, seal block, ink tray and wall of cases.
  const y=table(m,-2.32,.24,-.75,3.18,1.32)
  block(-2.32,-.75,3.18,1.32,y)
  surveyDesk(m,y)
  archive(m)
  block(-2.51,-2.49,5.36,.69,3.37)
  for(const x of [-3.28,-1.47]){
    stool(m,x,.55)
    block(x,.55,.54,.54,.73)
  }
  // Family bay, low board and game bowls behind the front lattice.
  m.box(2.32,.38,-.23,2.72,.284,3.83,oak)
  m.box(2.32,.544,-.23,2.63,.05,3.73,0xbfa071,'reed')
  block(2.32,-.23,2.72,3.83,.569)
  board(m,2.32,-.23)
  block(2.32,-.23,.88,.88,.8)
  couchScreen(m)
  block(1.057,-.23,.21,3.49,2.352,.569)
  for(const s of sides){
    const z=-.23+1.18*s
    wrapped(m,'diamond',2.32,.618,z,.786,.104,.66,0xa9744a)
    wrapped(m,'plain',2.32,.677,z,.737,.024,.611,0xb5c09b)
    for(const t of sides)m.box(2.32,.691,z+t*.262,.734,.005,.021,0xb68553,'reed')
  }
  chest(m,4.22,.24,-2.41,1.76,green)
  block(4.22,-2.41,1.79,.65,.79)
  porcelain(m,4.67,.79,-2.42,.211,.44,0x6e9084)
  cover(m,12.56,7.89,3.91,2.11)
}
// Yue ewer, Palace Museum 227152. Height, mouth and foot in metres.
// Interpolate the shoulder and belly. The spout points towards the cups.
function galleryEwer(m,x,y,z){
  const glaze=0x89a886,layer='detail:glaze'
  m.lathe(x,y,z,[[.0455,0],[.0455,.009],[.042,.015],[.064,.035,.025],
    [.077,.074,.048],[.079,.104,.055],[.071,.138,.048],[.052,.163,.026],
    [.037,.17],[.036,.209],[.046,.221],[.0625,.228],[.061,.23],
    [.045,.225],[.032,.211],[.032,.168],[.048,.156],[0,.122]],glaze,layer,32)
  // Sweep elliptical rings in the vertical plane. Return into the spout
  // to give its open lip a visible ceramic thickness.
  function sweep(path,n,hollow){
    const rings=path.map(([v,h,w,r],i)=>{
      const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
      return (j,k=1)=>{
        const t=j*2*Math.PI/n,d=r*k*Math.cos(t)
        return [x+w*k*Math.sin(t),y+h-d*Math.cos(angle),z+v+d*Math.sin(angle)]
      }
    })
    for(let j=0;j<n;j++){
      for(let i=1;i<rings.length;i++){
        const a=rings[i-1],b=rings[i]
        m.quad(layer,glaze,a(j),a(j+1),b(j+1),b(j))
        if(hollow)m.quad(layer,0x5b7159,a(j,.7),b(j,.7),b(j+1,.7),a(j+1,.7))
      }
      const lip=rings.at(-1)
      if(hollow)m.quad(layer,glaze,lip(j),lip(j+1),lip(j+1,.7),lip(j,.7))
    }
  }
  sweep([[-.052,.119,.021,.025],[-.087,.141,.018,.02],[-.103,.166,.015,.016],
    [-.111,.193,.012,.013],[-.122,.211,.012,.012],[-.137,.218,.013,.012]],12,true)
  sweep([[.035,.15,.016,.008],[.078,.176,.016,.007],[.099,.186,.015,.006],
    [.113,.18,.015,.006],[.119,.16,.014,.006],[.116,.118,.014,.006],
    [.102,.087,.014,.007],[.072,.071,.017,.009]],8,false)
}
function yard(m,block){
  // Keep the existing tree in place. Its roots set the bend of the path.
  const tx=-1.332,tz=39.831
  for(let i=0;i<12;i++){
    const edge=k=>[tx+1.27*Math.cos(k*Math.PI/6),.142,tz+1.27*Math.sin(k*Math.PI/6)]
    m.beam(edge(i),edge(i+1),.246,.277,ash,'stone',true)
  }
  m.lathe(tx,.012,tz,[[1.22,0],[1.22,.181],[0,.181]],0x5b4533,'stone',12)
  block(tx,tz,2.37,2.37,.28)
  for(const [x,z,w,d] of [[-2.54,42,7.08,1.93],[.128,37.44,1.74,7.26],[-.49,33,2.98,1.62],[3.84,37.29,1.59,10.2]]){
    m.box(x,.018,z,w,.048,d,0x958e7c,'stone')
  }
  // Open gallery on the garden side, with a long bench facing the tree.
  for(const z of [34.03,36.85,39.67,42.49]){
    post(m,3.02,z,2.89)
    block(3.02,z,.3,.3,2.89)
    m.box(4.24,2.672,z,2.69,.176,.152,oak)
  }
  m.box(3.02,2.686,38.26,.176,.222,8.81,red)
  m.box(5.09,.451,38.26,.562,.108,7.96,oak)
  for(const z of [34.6,36.9,39.2,41.92])m.box(5.09,.21,z,.384,.424,.139,dark)
  // Three connected seats. The low rail faces the old tree, with a
  // raised tea tray between the approach from the lodge and the window.
  block(5.09,38.26,.562,7.96,.51)
  m.face(3,5.34,38.26)
  for(const u of [-3.94,-1.41,1.41,3.94]){
    m.box(u,.733,0,.087,.51,.106,red)
    m.box(u,.691,.196,.082,.376,.083,oak)
    m.box(u,.885,.177,.109,.073,.506,dark)
  }
  m.box(0,.982,0,8.02,.081,.146,oak)
  m.box(0,.601,0,7.9,.062,.071,oak)
  for(const [u,w] of [[-2.675,2.53],[0,2.82],[2.675,2.53]]){
    const step=(w-.09)/6
    for(let i=0;i<6;i++){
      const x=u+(i-2.5)*step
      for(const sign of sides){
        const tip=[x,.788+sign*.159,0]
        m.beam([x-step/2,.788,0],tip,.035,.039,red)
        m.beam(tip,[x+step/2,.788,0],.035,.039,red)
      }
    }
  }
  m.face(0)
  block(5.34,38.26,.146,8.02,1.023,.51)
  for(const z of [39.83,40.39]){
    m.box(5.08,.632,z,.41,.254,.063,oak)
    m.box(5.08,.535,z,.461,.06,.094,dark)
  }
  m.box(5.08,.784,40.11,.49,.064,.784,red)
  galleryEwer(m,5.118,.816,40.245)
  for(const x of [4.979,5.168]){
    m.lathe(x,.816,39.957,[[.041,0],[.043,.021],[.088,.079],[.08,.083],[.034,.026],[0,.026]],0xb7b190,'detail:glaze',16)
  }
  block(5.08,40.11,.49,.784,1.046,.51)
}
function ridingGear(m,block){
  // Local +Z runs along the horse's back. The ready saddle is presented
  // side-on to the door, with its stirrups clear of the trestle legs.
  const hide=0x9b4f2b,edge=0xd2a569,iron=0x9e9480
  function strap(points,w,col,layer='detail:wood'){
    for(let i=1;i<points.length;i++)m.beam(points[i-1],points[i],w,.019,col,layer,true)
  }
  m.face(1,-2.12,-.39)
  for(const end of sides){
    const z=.315*end
    for(const s of sides){
      m.beam([s*.268,.18,z],[s*.044,.954,z],.079,.075,oak)
      m.box(s*.21,.335,0,.054,.073,.783,red)
    }
    m.box(0,.32,z,.57,.056,.084,oak)
  }
  m.box(0,.92,0,.238,.116,1.126,oak)
  // The woven pad follows the crown of the rail, then hangs free on
  // both sides. Two bands follow the curve around the bottom corners.
  const profile=[[0,1.01,.54],[.148,.984,.54],[.245,.927,.54],[.317,.804,.54],
    [.331,.692,.537],[.34,.599,.498],[.346,.532,.429],[.35,.491,.329],[.354,.466,.174]]
  for(const s of sides){
    function hem(i,end){
      const [x,y,w]=profile[i]
      return [x*s,y,end*w]
    }
    for(let i=1;i<profile.length;i++){
      const [,y,w]=profile[i], [,h,v]=profile[i-1]
      m.quad('damask',0x596d62,hem(i-1,-1),hem(i-1,1),hem(i,1),hem(i,-1),
        [.25-.44*v,1.02-h,.25+.44*v,1.02-h,.25+.44*w,1.02-y,.25-.44*w,1.02-y])
    }
    // Walk down one edge, cross at the hem and return up the other.
    const rim=profile.map((_,i)=>hem(i,-1)).concat(profile.map((_,i)=>hem(i,1)).reverse())
    strap(rim,.038,0xb78543,'detail:reed')
    function surface(y,z){
      const i=profile.findIndex(p=>p[1]<=y)
      const [x0,h0]=profile[i-1],[x1,h1]=profile[i]
      return [s*(x0+(x1-x0)*(y-h0)/(h1-h0)+.006),y,z]
    }
    strap(rim.slice(3,-3).map(([,y,z])=>surface(1-(1-y)*.925,z*.921)),.014,edge,'detail:reed')
    for(const end of sides){
      const point=(p,q)=>surface(.698+q,end*.277+p)
      strap([point(-.071,0),point(0,.092),point(.071,0),point(0,-.092),point(-.071,0)],.011,edge,'detail:reed')
    }
    const u=s*.372
    strap([[s*.19,1.03,.113],[s*.342,.836,.112],[u,.535,.082]],.046,hide)
    strap([[u,.539,.082],[u,.507,.021],[u,.405,-.018],[u,.377,.005],
      [u,.377,.162],[u,.405,.185],[u,.507,.143],[u,.539,.082]],.024,iron,'detail:stone')
    m.box(u,.38,.083,.098,.023,.18,iron,'detail:stone')
    m.box(u,.692,.098,.054,.044,.065,brass,'detail:stone')
  }
  // A dished seat and two flared, brass-bound bows.
  for(let i=-5;i<5;i++){
    const point=k=>[0,1.039+.004*k*k,k*.069]
    m.beam(point(i),point(i+1),.39-.014*Math.abs(i+.5),.089,hide,'wood',true)
  }
  for(const end of sides){
    const rise=end>0?.327:.242
    function arc(i,offset=0){
      const a=i*Math.PI/12
      return [.243*Math.cos(a),.976+rise*Math.sin(a)+offset,end*(.32+Math.sin(a)*.093)]
    }
    for(let i=0;i<12;i++){
      m.beam(arc(i),arc(i+1),.079,.082,red,'wood',true)
      m.beam(arc(i,.042),arc(i+1,.042),.069,.014,edge,'detail:reed')
    }
  }
  m.face(0)
  block(-2.12,-.39,1.15,.91,1.35)
  // Low mending bench with folded cloths, a burnisher and an untied belt.
  const y=table(m,-.53,.177,-.72,1.17,.87)
  block(-.53,-.72,1.17,.87,y+.19)
  for(let i=0;i<3;i++){
    const u=-.773+i*.023
    m.box(u,y+.034+i*.069,-.84,.533,.067,.467,i===1?0x926043:0xbba075,'damask')
    m.box(u,y+.035+i*.069,-.601,.502,.021,.012,0xb48043,'reed')
  }
  m.box(-.264,y+.013,-.798,.067,.024,.611,hide)
  m.box(-.264,y+.032,-.534,.083,.023,.052,brass,'detail:stone')
  m.beam([-.97,y+.039,-.428],[-.528,y+.039,-.502],.054,.057,oak,'wood',true)
  m.box(-.9,y+.048,-.435,.158,.085,.111,edge,'reed')
  // Peg rail and looped reins above the bench. Keep the centre bay open.
  m.box(-1.61,2.154,-1.404,3.25,.16,.144,oak)
  for(const [x,length,col] of [[-1.32,1.17,0x975835],[-.647,.67,0x77402b]]){
    m.box(x,2.141,-1.246,.067,.09,.278,brass)
    const loop=[]
    for(let i=0;i<=20;i++){
      const a=i*Math.PI/10
      loop.push([x+(.143-.087*Math.cos(a))*Math.sin(a),2.198-length*(1-Math.cos(a))/2,-1.169])
    }
    strap(loop,.027,col)
    m.box(x,2.198-length,-1.162,.096,.054,.044,brass,'detail:stone')
  }
  const hook=-2.773
  m.box(hook,2.141,-1.246,.102,.09,.278,brass)
  for(const s of sides){
    const x=hook+s*.162
    strap([[hook,2.2,-1.17],[x,2.058,-1.16],[x,1.866,-1.159],
      [hook+s*.116,1.506,-1.148],[x,1.348,-1.14]],.045,hide)
    const ring=Array.from({length:13},(_,i)=>{
      const a=i*Math.PI/6
      return [x+.051*Math.sin(a),1.305+.051*Math.cos(a),-1.139]
    })
    strap(ring,.016,brass,'detail:stone')
    m.box(x,1.916,-1.145,.058,.075,.034,brass,'detail:stone')
    strap([[x,1.862,-1.156],[hook,1.829,-1.116]],.047,red)
    strap([[hook+s*.12,1.509,-1.136],[hook,1.472,-1.077]],.068,hide)
  }
  m.box(hook,1.307,-1.14,.241,.019,.021,iron,'detail:stone')
}
// Dongjing Meng Hua Lu III records daily deliveries of cut grass.
// Keep the dry rack against the rear wall, over the existing chest.
// The two receiving baskets sit within reach of the yard.
function fodderBay(m,block){
  const straw=[0xc1a05b,0x88804a,0xcdad6b,0x978550,0xaba154]
  function blade(i,u,y,z,length){
    const w=.006+.005*Math.sin(i*2.81)**2,dx=.109*Math.sin(i*1.73),dz=.096*Math.cos(i*7)
    const a=[u-w,y,z],b=[u+w,y,z],c=[u+w+dx*.41,y+length*.79,z+dz*.32]
    const d=[c[0]-w*1.63,c[1],c[2]],tip=[u+dx,y+length,z+dz]
    for(const [p,q,r,s] of [[a,b,c,d],[b,a,d,c]]){
      m.quad('detail:fibrePaper',straw[i%5],p,q,r,s)
      m.quad('detail:fibrePaper',straw[i%5],s,r,tip,tip)
    }
  }
  const x=2.343
  for(const s of sides){
    const u=x+s*.803
    m.box(u,1.412,-1.415,.083,1.174,.122,oak)
    m.beam([u,.862,-1.363],[u,1.177,-.892],.077,.081,oak,'wood',true)
    m.beam([u,1.192,-1.239],[u,1.681,-.791],.071,.073,oak,'wood',true)
  }
  m.box(x,1.19,-1.129,1.745,.076,.589,dark)
  m.box(x,1.654,-.799,1.801,.082,.079,oak)
  m.box(x,1.371,-1.09,1.711,.069,.068,oak)
  for(let i=0;i<9;i++){
    const u=x+(i-4)*.178
    m.beam([u,1.219,-1.219],[u,1.664,-.85],.044,.052,oak)
  }
  // A sloped wicker liner keeps short clippings behind the slats.
  m.beam([x,1.219,-1.261],[x,1.661,-.892],1.57,.035,0xd0b380,'reed',true)
  m.box(x,1.611,-1.167,1.49,.186,.373,0xa99352,'fibrePaper')
  for(let j=0;j<293;j++){
    const u=x+.718*Math.sin(35*j),z=-1.163+.16*Math.cos(j*7)
    blade(j,u,1.694,z,.129+.064*Math.sin(j*1.533)+.047*Math.cos(5*u))
  }
  block(x,-1.119,1.8,.733,2,.823)
  for(const [u,z,r,h,full] of [[1.35,.729,.329,.66,true],[2.383,.835,.391,.437,false]]){
    const y=.18
    m.lathe(u,y,z,[[r*.65,0],[r*.81,h*.21],[r,h],[r*.913,h],[r*.64,.064],[0,.064]],0xb58752,'reed',16)
    for(const a of [.23,.92]){
      const b=r*(.77+a*.235)
      m.lathe(u,y+h*a,z,[[b,0],[b+.009,.014],[b+.008,.036],[b-.009,.043]],0x76512e,'reed',16)
    }
    if(full){
      m.lathe(u,y+h-.05,z,[[r*.91,0],[r*.76,.09],[0,.176]],0xbea460,'fibrePaper',16)
      for(let i=0;i<108;i++){
        const a=i*2.4,d=.238*Math.sqrt(i/52)
        const v=u+d*Math.sin(a),w=z+d*Math.cos(a),t=y+h+.116-d*.352
        blade(i,v,t,w,.053+.042*Math.sin(i))
      }
    }else{
      // A short wooden scoop rests inside the lower, open carrier.
      m.box(u-.087,y+.117,z,.216,.076,.181,oak)
      m.beam([u-.041,y+.135,z],[u+.312,y+.582,z],.052,.056,oak,'wood',true)
    }
    block(u,z,2*r,2*r,y+h+(full?.14:.15))
  }
}
function lodge(m,block){
  m.box(0,.084,0,7.18,.186,3.47,ash,'stone')
  block(0,0,7.18,3.47,.177)
  m.box(0,1.54,-1.57,7.13,3.02,.185,plaster,'lime')
  block(0,-1.57,7.13,.19,3.05)
  for(const s of sides){
    m.box(s*3.46,1.54,0,.17,3.02,3.22,plaster,'lime')
    block(s*3.46,0,.17,3.22,3.05)
    for(const x of [1.07,3.38]){
      post(m,s*x,1.46,3.09)
      block(s*x,1.46,.29,.29,3.09)
    }
  }
  m.box(0,2.91,1.46,7.04,.213,.207,oak)
  ridingGear(m,block)
  chest(m,2.35,.18,-1.06,1.63,oak)
  block(2.35,-1.06,1.7,.69,.75)
  fodderBay(m,block)

}
// West bedchamber. Keep the existing lattice in the boundary as the rear
// window. The narrow return at each jamb closes the gap to the garden wall.
function chamber(m,block){
  const b=.24,h=3.24
  m.box(0,b/2,-.136,4.91,b,4.547,ash,'stone')
  block(0,-.136,4.91,4.547,b)
  for(let i=0;i<18;i++)m.box(0,b+.009,-2.243+i*.247,4.7,.018,.243,i%3?oak:0x77492b)
  for(const s of sides){
    const x=2.321*s
    m.box(x,1.707,-.191,.209,2.94,4.302,plaster,'lime')
    block(x,-.191,.209,4.302,h)
    m.box(x,.499,-.191,.25,.499,4.302,oak)
    m.box(1.72*s,.562,1.922,1.21,.66,.151,oak)
    screen(m,1.72*s,1.946,1.922,1.21,2.109,4,2)
    block(1.72*s,1.922,1.24,.17,h)
    for(const u of [1.033,2.299]){
      post(m,u*s,1.922,h)
      block(u*s,1.922,.303,.303,h)
    }
    m.box(x,1.788,-2.258,.177,2.84,.216,dark)
  }
  m.box(0,2.83,-2.244,4.711,.838,.172,plaster,'lime')
  m.box(0,3.012,1.922,4.852,.209,.236,red)
  for(let i=-2;i<=2;i++)m.box(i*1.086,3.094,-.148,.106,.211,4.781,oak)
  m.box(0,h,-.145,4.913,.101,4.612,dark)
  cover(m,5.953,5.29,h,1.224,'porch')
  block(0,0,5.953,5.29,4.464,2.98)

  // Recessed couch, travel quilt, bolster and tied curtain hung on rings.
  const x=-1.456
  for(const s of sides){
    for(const t of sides){
      m.box(x+s*.62,1.511,t*1.127,.081,2.522,.079,dark)
      m.box(x+s*.62,.39,t*1.127,.144,.313,.14,oak)
    }
    for(const y of [.574,2.637])m.box(x+s*.62,y,0,.08,.139,2.318,oak)
    m.box(x,2.637,s*1.127,1.305,.127,.087,oak)
    m.box(x,.848,s*1.127,1.315,.551,.074,red)
  }
  m.box(x,.665,0,1.334,.173,2.354,oak)
  m.box(x,.794,0,1.188,.094,2.149,0xb48857,'reed')
  wrapped(m,'plain',x,.891,.236,1.155,.109,1.624,green)
  m.quad('damask',0x729085,[x-.576,.946,.997],[x+.576,.946,.997],[x+.576,.946,-.57],[x-.576,.946,-.57],[.016,.012,.48,.996])
  m.face(1,-2.106,0)
  m.box(0,1.764,0,2.159,1.52,.057,oak)
  m.panel('damask',0,1.764,.032,2.043,1.408,0xb9a573,[.015,.019,.48,.984])
  for(const a of [-.65,0,.65])m.box(a,1.764,.04,.032,1.421,.018,dark)
  m.face(0)
  wrapped(m,'plain',x,.982,-.414,1.168,.091,.347,0xb88c51)
  m.quad('damask',0xb18a5b,[x-.584,1.028,-.241],[x+.584,1.028,-.241],[x+.584,1.028,-.587],[x-.584,1.028,-.587],[.012,.037,.48,.975])
  for(const z of [-.492,-.368])wrapped(m,'plain',x,1.032,z,1.166,.013,.029,red)
  bolster(m,x,.841,-.827,.636,.324,.18,0xd5c7a0,red)
  for(const s of sides){
    // Shape both edges through the tie, and preserve a visible opening.
    const point=(i,j)=>{
      const a=i/14,t=[0,.28,.61,1][j]
      return [x+.64+.036*Math.sin(8*Math.PI*a),2.551-1.718*t,s*(1.14-[.828,.471,.173,.384][j]*a)]
    }
    for(let i=0;i<14;i++)for(let j=0;j<3;j++)
      fabric(m,'bamboo',i<2?green:0xfff3d8,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),
        i/14,1-j/3,(i+1)/14,1-(j+1)/3)
    m.box(x+.642,1.504,s*1.042,.101,.076,.231,brass)
  }
  block(x,0,1.396,2.369,2.73)
  // The wash stand faces the bed. Keep the centre clear for dressing.
  m.face(3,1.749,-.981)
  chest(m,0,.258,0,1.636,green)
  washingSet(m)
  porcelain(m,-.392,.81,.024,.139,.411,0x9ea886)
  m.face(0)
  block(1.749,-.981,.646,1.676,1.66)
  m.face(3,1.902,.643)
  for(const u of [-.312,.312]){
    m.box(u,.867,-.246,.064,.42,.191,dark)
    m.beam([u,.73,-.182],[u,.993,.154],.064,.059,oak,'wood',true)
  }
  m.box(0,1.041,0,.781,.093,.413,oak)
  for(let i=0;i<3;i++)m.box(.027*i,1.132+i*.098,0,.569,.095,.341,i===1?0xb58163:0x739280,'damask')
  m.face(0)
  block(1.902,.643,.414,.781,1.376)
}

// Family meal preparation, separated by the masonry gable from the tack and
// grain. The two adjacent doors share the same paved delivery approach.
function cookroom(m,block){
  const b=.18
  m.box(0,.09,0,3.468,.18,3.417,ash,'stone')
  block(0,0,3.468,3.417,b)
  m.box(0,1.467,-1.556,3.419,2.938,.182,plaster,'lime')
  block(0,-1.556,3.419,.182,2.938)
  for(const s of sides){
    // The west jamb already belongs to the street gate. Stop the wall
    // there so two columns do not occupy the same corner.
    const cut=s>0?.925:0
    m.box(s*1.611,1.495,-cut/2,.184,2.99,3.221-cut,plaster,'lime')
    block(s*1.611,-cut/2,.184,3.221-cut,3)
    if(s>0)continue
    post(m,s*1.551,1.489,3.02)
    block(s*1.551,1.489,.321,.321,3.02)
    m.box(s*1.298,.603,1.474,.394,.891,.184,oak)
    block(s*1.298,1.474,.394,.184,1.052)
  }
  m.box(0,2.88,1.489,3.412,.221,.259,oak)
  m.box(0,2.951,0,3.44,.141,3.414,dark)

  const y=table(m,-1.052,b,.008,.772,2.067)
  block(-1.052,.008,.772,2.067,y)
  for(const z of [-.726,-.307]){
    m.lathe(-1.054,y,z,[[.105,0],[.172,.14],[.161,.168],[.137,.186],[.147,.213],[0,.229]],green,'glaze',16)
    m.lathe(-1.054,y+.22,z,[[.171,0],[.136,.029],[.022,.046],[0,.063]],oak,'wood',12)
  }
  m.box(-1.054,y+.034,.425,.568,.067,.763,0xb68154)
  for(let j=-1;j<=1;j++)for(let k=0;k<2;k++)
    m.lathe(-1.054+j*.166,y+.068,.427+k*.176,[[.047,0],[.076,.039],[.061,.068],[0,.087]],paper,'lime',10)
  const x=1.018,z=-.85
  m.box(x,.597,z,.904,.834,1.114,0x835039,'stone')
  m.box(x,.562,z+.558,.499,.381,.021,dark,'stone')
  m.box(x,1.012,z,.958,.108,1.162,ash,'stone')
  m.lathe(x,1.066,z,[[.241,0],[.417,.185],[.369,.206],[0,.176]],dark,'stone',18)
  for(let i=0;i<3;i++){
    m.lathe(x,1.264+i*.164,z,[[.311,0],[.319,.141],[.332,.147],[.329,.164],[0,.164]],i%2?0x9a643b:0xbe8855,'reed',20)
  }
  m.box(x,1.82,z,.204,.117,.055,oak)
  block(x,z,.958,1.167,1.88)
  for(let j=0;j<5;j++){
    const u=.791+j*.109
    m.beam([u,.242,.037],[u+.114,.338,.786],.098,.12,oak,'wood',true)
  }
  block(1.085,.412,.662,.871,.397)
  for(const h of [1.641,2.153]){
    m.box(-.591,h,-1.207,1.742,.054,.389,oak)
    for(let i=0;i<4;i++)porcelain(m,-1.166+i*.389,h+.027,-1.178,.131,.153,i%2?paper:green)
  }
  for(const x of [-1.321,.129])m.box(x,1.877,-1.382,.069,1.116,.125,dark)
  block(-.591,-1.207,1.742,.389,2.359,1.613)
}

// A mitred wooden bead with an open centre and darker cut edges.
// Local +Z faces the street, inside the depth of the masonry reveal.
function westDiamond(m,x,y,front){
  const ring=(r,z)=>[[x+r,y,z],[x,y+r,z],[x-r,y,z],[x,y-r,z]]
  const outer=ring(.118,front+.012),inner=ring(.064,front+.012)
  const rearOuter=ring(.124,.012),rearInner=ring(.058,.012)
  function strip(a,b,col,length,width){
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      m.quad('wood',col,a[i],a[j],b[j],b[i],[0,0,length,width])
    }
  }
  strip(outer,inner,0xe8b975,.083,.038)
  strip(inner,rearInner,oak,.045,front)
  strip(rearInner,rearOuter,dark,.041,.047)
  strip(rearOuter,outer,0xa56c3e,.088,front)
}

function westLattice(m,u){
  const mid=1.548,w=2.18,h=.998
  const rows=[[],[]]
  let front=.04
  // Keep the shared grille intact. Measure its local sloping members
  // and the front of the rails while writing the original geometry.
  const grille={...m,
    box(x,y,z,width,height,depth,...style){
      front=Math.max(front,z+depth/2)
      m.box(x,y,z,width,height,depth,...style)
    },
    beam(a,b,depth,...style){
      m.beam(a,b,depth,...style)
      if(a[2]!==b[2])return
      front=Math.max(front,a[2]+depth/2)
      if(a[0]===b[0]||a[1]===b[1])return
      const y=(a[1]+b[1])/2
      rows[y<mid?0:1].push([(a[0]+b[0])/2,y])
    }
  }
  screen(grille,u,mid,0,w,h,7,2)
  // Register the four flowers of each course from left to right.
  // The aperture proportions also define the layout for a plain grille.
  for(const [i,row] of rows.entries()){
    row.sort((a,b)=>a[0]-b[0])
    const count=row.length/4
    for(let j=0;j<4;j++){
      const marks=row.slice(j*count,(j+1)*count)
      const centre=(k,base)=>marks.length?marks.reduce((sum,p)=>sum+p[k],0)/marks.length:base
      const x=centre(0,u+(j-1.5)*w*.18)
      const y=centre(1,mid+sides[i]*h*.25)
      westDiamond(m,x,y,front)
    }
  }
}

function boundary(m,x,z,w,d){
  const side=w>d?0:3,length=Math.max(w,d),edge=length/2
  m.face(side,x,z)
  const east=x>0&&d>w
  const opening=east?38.26-z:x<0&&z<40?3.84:null
  if(opening!==null){
    // The veranda opening sits between the middle pair of columns.
    const u=opening
    for(const s of sides){
      const end=edge*s,start=u+s*1.16
      m.box((end+start)/2,1.21,0,Math.abs(end-start),2.42,.31,plaster,'lime')
      m.box(u+s*1.117,1.548,0,.086,1.06,.354,oak)
      m.box(u,1.548+s*.536,0,2.46,.096,.423,dark)
    }
    m.box(u,.5,0,2.32,1,.31,plaster,'lime')
    m.box(u,2.26,0,2.32,.32,.31,plaster,'lime')
    if(east){
      for(const k of [-1,1]){
        m.box(u+k*.71,1.548,0,.061,1,.148,red)
        m.box(u,1.548+k*.303,0,2.16,.041,.132,red)
      }
      for(let i=-8;i<=8;i++)m.box(u+i*.118,1.548,0,.025,1,.052,oak)
    }else westLattice(m,u)
  }else m.box(0,1.21,0,length,2.42,.31,plaster,'lime')
  m.box(0,.224,0,length+.07,.448,.411,ash,'stone')
  m.box(0,.461,0,length+.08,.074,.463,0x766954,'stone')
  const bays=Math.ceil(length/4.8)
  for(let i=0;i<=bays;i++){
    const u=length*(i/bays-.5)
    if(opening!==null&&Math.abs(u-opening)<1.55)continue
    m.box(u,1.207,0,.294,2.414,.429,0xbbaa92,'lime')
    m.box(u,.29,0,.384,.58,.508,0x887866,'stone')
    m.box(u,2.272,0,.413,.139,.51,ash,'stone')
  }
  m.box(0,2.392,0,length+.2,.138,.675,0x52473e)
  m.box(0,2.664,0,length+.226,.127,.137,0x656461,'stone')
  for(const f of [side,(side+2)%4]){
    m.face(f,x,z)
    const a=edge+.118
    m.quad('tiles',0x76736a,[-a,2.391,.423],[a,2.391,.423],[a,2.66,0],[-a,2.66,0],[0,0,length*.61,.34])
    m.box(0,2.363,.387,2*a,.089,.088,0x5c574f,'stone')
  }
  m.face(0)
}
export function liuResidence({homes,materials,obstacle,structures}){
  function part(name,x,z,side,build){
    const m=meshWriter(materials,253+side)
    const angle=side*Math.PI/2,c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle))
    build(m,(u,v,w,d,h,min=0)=>obstacle(x+c*u+s*v,z-s*u+c*v,s?d:w,s?w:d,h,min))
    lineResidence(homes,materials,name,x,z,side)
    place(homes,m.finish(name),x,0,z,angle)
  }
  part('刘廉访宅',-189.25,42,3,(m,block)=>{
    sill(m,block,2.89,0,.234,0x878277)
    for(const s of sides){
      for(const z of [-1.09,1.09])post(m,s*2.02,z,3.74)
      // The plain stone shoe carries the gate post and the iron-bound leaf.
      m.box(s*2.17,1.699,0,1.03,2.842,1.84,red)
      m.box(s*2.17,.104,0,1.103,.208,1.916,0x736e61,'stone')
      m.box(s*2.17,.232,0,1.061,.048,1.865,0x595445,'stone')
      m.box(s*2.17,.268,0,1.096,.041,1.91,0xa39781,'stone')
      m.box(s*1.55,.075,.389,.183,.15,.153,0x4a4038,'stone')
      for(let i=0;i<4;i++)m.box(s*1.55,.41+i*.68,.393,.15,.085,.024,0x493e32,'stone')
      m.box(s*1.55,1.46,-.41,.145,2.92,1.59,oak)
      block(s*2.09,0,1.25,2.37,3.7)
      for(let j=0;j<4;j++)m.box(s*1.47,.41+j*.68,-.41,.047,.085,1.59,dark)
      // Hang the pair outboard of the posts, clear of the carved lintel.
      const lampX=s*2.51,lampZ=1.59
      const copper=0xd5a25a, edging=0xe2ba75
      m.box(lampX,3.396,1.365,.103,.094,.604,oak)
      m.box(lampX,3.396,lampZ,.124,.112,.098,copper,'stone')
      m.box(lampX,3.157,lampZ,.043,.396,.043,copper,'stone')
      m.lathe(lampX,2.906,lampZ,[[.153,0],[.153,.029],[.093,.064],[.048,.078],[0,.078]],copper,'stone',12)
      m.lathe(lampX,2.18,lampZ,[[.12,0],[.246,.162],[.246,.569],[.12,.726]],0xffdfb4,'lantern',12)
      m.lathe(lampX,2.18,lampZ,[[0,-.061],[.079,-.061],[.145,-.031],[.153,-.012],[.153,.012]],copper,'stone',12)
      for(const h of [2.18,2.906]){
        m.lathe(lampX,h,lampZ,[[.154,-.012],[.157,0],[.154,.012]],edging,'stone',12)
      }
      m.lathe(lampX,2.119,lampZ,[[0,-.085],[.036,-.085],[.025,-.031],[.042,0]],0xa84428,'wood',8)
    }
    m.box(0,3.362,0,5.47,.684,2.33,red)
    block(0,0,5.47,2.33,5.15,3.02)
    // Unlettered lintel. Fit the rails between full-height end stiles.
    const mid=3.344,halfW=1.47,halfH=.175
    m.box(0,mid,1.178,3.16,.51,.074,dark)
    const frame=0x985f3a,trim=0xbf8852
    const bead=.026,bx=halfW+.01,by=halfH+.01
    for(const s of sides){
      m.box(s*(halfW+.05),mid,1.245,.1,.5,.094,frame)
      m.box(0,mid+s*(halfH+.0375),1.24,2*halfW,.075,.084,frame)
      // A narrow raised timber bead follows the inside of the frame.
      m.box(s*(bx+bead/2),mid,1.292,bead,2*(by+bead),.026,trim)
      m.box(0,mid+s*(by+bead/2),1.285,2*bx,bead,.028,trim)
    }
    // Extend each diagonal into the rails while keeping its slope.
    // Stagger the two faces at the crossings over the dark backing.
    const cells=13,pitch=2*halfW/cells
    const rise=halfH+.02,run=pitch*rise/(2*halfH)
    for(let i=0;i<cells;i++){
      const x=(i+.5)*pitch-halfW
      for(const s of sides){
        const z=1.234+s*.005
        m.beam([x-run,mid+s*rise,z],[x+run,mid-s*rise,z],.056,.044,s>0?0xc28c56:0xb37d4b)
      }
    }
    cover(m,6.93,4.12,3.74,1.41)
  })
  part('刘宅·宅墙',-184,0,0,(m,block)=>{
    liuRelief(m,block)
    hitchBay(m,block)
    for(const [x,z,w,d] of [[0,24.84,12.4,.31],[0,48,12.4,.31],[6.07,36.42,.31,23.16],[-6.07,32.14,.31,14.63],[-6.07,46.28,.31,3.48]]){
      boundary(m,x,z,w,d)
      block(x,z,w,d,2.73)
    }
  })
  part('刘宅·南屋通脊',-184.11,45.67,2,(m,block)=>{
    cover(m,12.07,4.43,3.09,1.18,'porch')
    m.box(1.852,1.518,0,.493,3.036,3.251,plaster,'lime')
    block(1.852,0,.493,3.251,3.036)
    block(0,0,12.07,4.43,4.27,3.01)
  })
  part('刘宅·西寝',-187.57,35.53,1,chamber)
  part('刘宅·灶房',-187.82,45.65,2,cookroom)
  part('刘宅·北厅',-184,28.62,0,hall)
  part('刘宅·鞍房',-182.26,45.67,2,lodge)
  part('刘宅·树庭',-184,0,0,yard)
  part('刘宅·东廊',-179.69,38.26,3,m=>cover(m,10.43,3.96,2.89,.941,'porch'))
  for(const [sign,x,z,w,d] of [['刘廉访宅',-189.25,42,2.33,5.47],['',-184,28.62,11.04,6.32],['',-182.26,45.67,7.18,3.47],['',-187.57,35.53,4.24,4.91],['',-187.82,45.65,3.468,3.417]]){
    structures.push({x,z,w,d,kind:'hall',sign,floors:1,ward:true})
  }
}
