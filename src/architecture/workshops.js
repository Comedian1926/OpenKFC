import {hanging,porcelain,table} from './shops.js'
import {silkLamp} from './silkLamp.js'

const {sin,cos,PI}=Math
const oak=0x855332,ink=0x452820,honey=0xcd9454,sage=0x518179,umber=0x80452d,red=0xaa3b29
const fine='detail:wood',clay='detail:glaze',food='detail:dough'
const tones={herbs:0x536451,silk:0x723e4b,inn:0x435860,noodles:0x845434,
  stage:0x772e22,cake:0x875038,wine:0x4d3830,feast:0x6e3622}

// The recess behind the old screen is visible through the central bay.
// Keep the side wings, timber shutters and counter on their original lines.
export function workshop(m,kind,half,front,openLeft=false){
  const trim=tones[kind],stage=kind==='stage',back=front-2.19
  m.box(0,1.54,back,half*2+.18,2.71,.12,ink)
  m.box(0,.28,front-1.04,half*2,.12,2.25,oak)
  m.box(0,2.861,front-1.04,half*2,.13,2.37,ink)
  const paper=kind==='stage'||kind==='feast'?'scroll':'paper'
  m.panel(paper,0,1.618,back+.069,half*2-.08,2.01,0xffdda2,
    paper==='scroll'?[.005,.67,.995,.994]:[0,.251,2,.495])
  for(const s of [-1,1]){
    const x=s*half
    if(openLeft&&s<0){
      // The side now faces a customer aisle. The lower return and the
      // corner posts remain solid, with a clear view above the worktop.
      m.box(x,.639,front-1.07,.13,.82,2.26,trim)
      m.box(x,1.044,front-1.07,.22,.078,2.26,oak)
      m.box(x,1.54,back+.14,.13,2.72,.16,trim)
      m.box(x,2.717,front-1.07,.15,.16,2.26,trim)
    }else m.box(x,1.54,front-1.07,.13,2.72,2.26,trim)
    const post=openLeft&&s<0?front+.66:front+.13
    m.box(x,1.532,post,.152,2.67,.187,trim)
    m.box(x,1.426,post+.101,.044,2.29,.021,honey,fine)
    if(openLeft&&s<0){
      m.box(x,2.715,front+.33,.15,.15,.77,trim)
      m.beam([x,2.12,post],[x,2.68,post-.56],.086,.112,trim)
    }else m.beam([x,1.989,front+.14],[x-s*.51,2.646,front+.14],.086,.112,trim)
    if(stage||kind==='feast'||kind==='inn')hanging(m,s*half*.79,2.687,front+.08,half*.345,1.96,s===1?1:3)
  }
  m.box(0,2.681,front+.119,half*2+.21,.16,.22,trim)
  for(let i=-3;i<=3;i++){
    m.box(i*half*.21,2.552,front+.177,.048,.152,.053,honey,fine)
    if(paper==='paper')m.box(i*half*.24,1.619,back+.101,.034,2.08,.058,ink)
  }
  silkLamp(m,half*.37,2.789,back+.91,stage?1.14:.81)
  // Each trade has its own working plane. Silks and remedies use the front
  // counter, preserving sight lines through to the lit partition behind it.
  const work=draw[kind]
  work(m,front,half)
}

function tray(m,x,y,z,r,col=oak){
  m.lathe(x,y,z,[[r*.84,0],[r,.065],[r,.079],[r*.93,.079],[r*.86,.032],[0,.032]],col,fine,18)
}
function splitBox(m,x,y,z,w,d,h,c){
  m.box(x,y+.02,z,w,.04,d,c,fine)
  for(const s of [-1,1]){
    m.box(x+s*(w-.027)/2,y+h/2,z,.027,h,d,c,fine)
    m.box(x,y+h/2,z+s*(d-.027)/2,w-.05,h,.027,c,fine)
  }
}
function lanternRack(m,front,n){
  for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*.53
    m.box(x,2.655,front-.57,.013,.38,.013,ink,fine)
    silkLamp(m,x,2.478,front-.57,.52)
  }
}
// The cloth goes around the fold in one continuous piece. Inset a second
// return lip on the open side to show the layers without a flat colour block.
function foldedBolt(m,layer){
  const x=.774+.014*cos(layer*2),y=1.109+.102*layer,z=-.446+.025*sin(layer*4)
  const flip=layer===1?-1:1
  const edge=(i,j)=>{
    const a=PI*i/8
    const t=j/12
    return [x+flip*(.236+.049*sin(a)),y-.048*cos(a)+.007*sin(t*7+layer),z+.539*(t-.5)]
  }
  const cloth='detail:loom'
  const u=[.51,.26,.76][layer]
  for(let j=0;j<12;j++){
    for(let k=0;k<8;k++)m.quad(cloth,0xffedd2,edge(k,j),edge(k+1,j),edge(k+1,j+1),edge(k,j+1),
      [u+.01*k,.12+j*.061,u+.01*(k+1),.181+j*.061])
    const left=i=>[x-flip*(.262+.014*cos(i)),y+.047+.005*sin(i+layer),edge(8,i)[2]]
    m.quad(cloth,0xffefd4,left(j),edge(8,j),edge(8,j+1),left(j+1),[u,.12+.061*j,u+.22,.181+.061*j])
    m.quad(cloth,0xeac1a1,left(j),left(j+1),[left(j+1)[0],y-.046,left(j+1)[2]],[left(j)[0],y-.046,left(j)[2]],[u,.15+j*.06,u+.043,.21+j*.06])
  }
  for(const j of [0,12]){
    const b=edge(0,j)
    for(let k=0;k<8;k++)m.quad(cloth,0xe0c590,edge(k,j),edge(k+1,j),[x,y,b[2]],[x,y,b[2]],[u,.2,u+.11,.27])
    for(let i=0;i<4;i++){
      const a=(s,h)=>[x+(.24*s+(s<0?-.017:0))*flip,y-.046+.024*i+h,b[2]+.003*sin(3*i)]
      m.quad(cloth,0xe4c298,a(-1,0),a(1,0),a(1,.022),a(-1,.022),[u,.31+.012*i,u+.214,.32+.012*i])
    }
  }
}
const draw={
  herbs(m,front){
    // A divided bamboo sorting tray, root slices and a celadon mortar.
    const y=1.059
    splitBox(m,-.312,y,-.354,1.132,.49,.123,honey)
    for(const s of [-1,1])m.box(-.312+s*.183,y+.066,-.354,.021,.121,.46,oak,fine)
    for(let j=0;j<3;j++)for(let i=0;i<25;i++){
      const x=-.68+j*.367+.116*sin(i*7.16),z=-.359+.172*cos(i*2.47)
      const r=.031+.013*sin(i*74)
      m.lathe(x,y+.052+.024*(i%4),z,[[r,0],[r,.032],[0,.035]],[0xb2331d,0xe1b16a,0x899142][j],food,7)
    }
    m.lathe(.574,y,-.42,[[.14,0],[.232,.138],[.214,.219],[.183,.219],[.144,.111],[0,.064]],0x87998d,clay,22)
    m.beam([.57,y+.1,-.422],[.818,y+.545,-.384],.073,.079,oak,fine,true)
    for(let i=-2;i<=2;i++){
      const x=i*.28
      for(let j=-2;j<=2;j++)m.beam([x,2.687,-1.19],[x+j*.035,2.207+.067*sin(i+j),-1.13],.021,.032,j%2?0x939652:0xab8038,fine)
      m.box(x,2.516,-1.158,.084,.026,.054,red,fine)
    }
  },
  silk(m,front){
    for(let i=0;i<5;i++)hanging(m,(i-2)*.447,2.713,front+.03,.439,1.87+.17*cos(i*2),i%4)
    for(let i=0;i<6;i++){
      const x=-.957+i*.258
      m.lathe(x,1.058,-.293,[[.106,0],[.106,.037],[.074,.048],[.074,.271],[.105,.279],[.105,.3],[0,.3]],honey,fine,12)
      const dye=[red,sage,0xe6c18c,0x584773,0xad6642,0x537193][i]
      for(let j=0;j<17;j++){
        const r=.092+.007*sin(j*.38)+.002*sin(j*9+i)
        m.lathe(x,1.105+j*.0126,-.293,[[r-.004,0],[r,.004],[r-.003,.013]],dye,food,16)
      }
      if(i===1||i===4){
        let p=[x,1.238,-.193]
        for(let j=1;j<=15;j++){
          const t=j/15,q=[x+t*.229,1.119+.12*(1-t)**3-.031*sin(t*PI),-.191+.028*sin(t*6)]
          m.beam(p,q,.006,.005,dye,food);p=q
        }
      }
    }
    m.box(.025,1.082,-.106,2.09,.047,.094,0xe4b879,fine)
    for(let j=0;j<=50;j++)m.box(-.974+j*.04,1.107,-.12,.007,.004,j%5?.034:.069,ink,fine)
    for(let j=0;j<3;j++)foldedBolt(m,j)
  },
  noodles(m){
    const y=table(m,0,.345,-1.074,2.12,.899)
    m.box(-.24,y+.049,-.98,1.12,.099,.621,honey,fine)
    for(let i=0;i<13;i++){
      const x=-.706+i*.056
      m.beam([x,y+.1,-1.2],[x+.043*sin(i),y+.1,-.829],.005,.003,umber,fine)
    }
    for(let i=0;i<5;i++)m.lathe(-.653+i*.193,y+.101,-1.098,[[.084,0],[.079,.061],[.053,.098],[0,.117]],0xffe3a1,food,12)
    for(let j=0;j<72;j++){
      const r=.004+.008*cos(j*11)**2
      m.box(-.241+.504*cos(j*5.3),y+.103,-.856+.093*sin(j*71),r,.005,r,0xe9cb8b,food)
    }
    for(const s of [-1,1])m.beam([.165*s-.264,y+.153,-.801],[.41*s-.264,y+.153,-.801],.035,.035,umber,fine,true)
    m.beam([-.511,y+.153,-.801],[-.017,y+.153,-.801],.092,.092,oak,fine,true)
    porcelain(m,.712,y,-1.06,.197,.362,sage)
    m.box(.012,2.495,-2.177,2.235,.062,.061,honey)
    for(const s of [-1,1])m.box(s,2.654,-2.177,.018,.33,.018,ink)
    for(let i=0;i<67;i++){
      const x=-.934+i*.028, h=.624+.113*cos(i*.267)+.062*sin(i*71)
      const d=(i%9-4)*.004
      m.beam([x-d,2.498,-2.145],[x+d,2.488-h,-2.14+.031*cos(i)],.017,.017,
        [0xffdc92,0xf0c985,0xf8db9f][i%3],food,true)
      if(i%9===4)m.box(x,2.426,-2.145,.205,.034,.061,red,fine)
    }
  },
  stage(m,front){
    lanternRack(m,front,5)
    for(const s of [-1,1]){
      const x=s*1.72
      m.box(x,.631,-2.64,1.172,.081,.319,oak)
      for(const t of [-1,1])m.box(x+.454*t,.487,-2.64,.077,.31,.232,ink)
    }
    // A pleated sunburst above the storyteller's desk.
    for(let j=0;j<26;j++){
      const edge=i=>[1.12*sin((i-13)*.093),1.285+1.11*cos((i-13)*.093),-2.83+.039*(i%2)]
      const a=[0,1.285,-2.83]
      m.quad('detail:dough',j%2?0xd59a47:0xe5b961,edge(j+1),edge(j),a,a)
      if(!(j%2))m.beam(a,edge(j),.025,.019,red,fine)
    }
    m.box(0,.747,-2.921,.07,.819,.068,oak)
    m.box(0,.395,-2.921,.804,.105,.49,ink)
    m.beam([0,1.12,-2.921],[0,1.3,-2.83],.058,.048,oak)
  },
  inn(m,front){
    m.box(0,2.482,front-.461,3.32,.087,.083,oak)
    for(const s of [-1,1])m.box(s*1.55,2.638,front-.461,.029,.331,.039,ink)
    for(let i=-1;i<=1;i++)hanging(m,i*.65,2.47,front-.46,.568,1.38+.2*i,i+1)
    for(let i=0;i<3;i++){
      const x=-.896+.801*i
      m.box(x,.627,-1.54,.733,.561,.713,umber)
      m.box(x,.973,-1.54,.774,.139,.753,oak)
      for(const s of [-1,1])m.box(x+s*.237,.704,-1.54,.046,.72,.785,ink,fine)
      m.box(x,.895,-1.139,.122,.148,.035,honey,fine)
    }
    m.lathe(-.893,1.047,-1.52,[[.359,0],[.342,.032],[.136,.176],[.075,.236],[0,.245]],0xd0a35e,fine,20)
  },
  feast(m,front){
    lanternRack(m,front,4)
    const y=table(m,0,.346,-1.051,2.341,.803,true)
    for(let j=0;j<3;j++){
      const x=(j-1)*.74
      tray(m,x,y+.01,-1.06,.321,red)
      for(let i=0;i<j+2;i++)m.lathe(x,y+.044+i*.063,-1.06,[[.118,0],[.227,.082],[.236,.119],[.213,.119],[0,.032]],0xb7c8ae,clay,18)
    }
    for(let j=0;j<5;j++){
      const x=.41*(j-2),z=-1.67
      m.box(x,2.526,z,.021,.591,.022,honey,fine)
      m.box(x,2.126,z,.28,.746,.042,0xb33d25,fine)
      for(let k=0;k<3;k++)m.box(x,2.347-k*.193,z+.024,.142-.02*k,.034,.008,honey,fine)
    }
  },
  wine(m,front){
    const y=1.059
    for(const s of [-1,1]){
      const x=s*.793
      for(let j=0;j<2;j++)m.box(x,y+.051+j*.099,-.479,.778,.098,.744,oak)
      porcelain(m,x,y+.2,-.462,.322,.674,0x493a2b)
      m.lathe(x,y+.843,-.462,[[.253,0],[.236,.125],[.12,.15],[0,.149]],0xb54729,food,16)
      m.lathe(x,y+.885,-.462,[[.254,0],[.254,.029]],honey,fine,16)
    }
    porcelain(m,.026,y,-.262,.132,.383,sage)
    for(let i=-1;i<=1;i++)hanging(m,i*.722,2.761,front-.608,.67,1.751,i===0?0:3)
  },
  cake(m){
    const y=table(m,0,.346,-1.069,2.417,.954)
    for(let j=-1;j<=1;j++){
      const x=.717*j
      m.box(x,y+.056,-.968,.615,.112,.58,j?umber:honey,fine)
      m.box(x,y+.067,-.55,.134,.097,.334,oak,fine)
      const c=j?0x4b2519:0xffdc77
      for(let i=0;i<8;i++){
        const a=i*PI/4
        m.lathe(x+.141*sin(a),y+.113,-.96+.141*cos(a),[[.072,0],[.066,.035],[0,.047]],c,food,10)
      }
      m.lathe(x,y+.113,-.96,[[.112,0],[.094,.061],[0,.071]],c,food,16)
      for(let i=0;i<22;i++)m.box(x+.262*cos(i*12.29),y+.122,-.966+.25*sin(i*67),.018,.016,.014,0xefd68b,food)
    }
    for(let j=-1;j<=1;j++){
      const x=.63*j
      m.box(x,1.483,-2.15,.478,2.27,.277,red)
      for(let k=0;k<6;k++){
        m.box(x,.625+.33*k,-1.955,.501,.29,.287,k%2?0xdda65c:0xb1512e,food)
        m.box(x,.625+.33*k,-1.805,.059,.29,.016,0xe8ca87,fine)
      }
    }
  }
}
