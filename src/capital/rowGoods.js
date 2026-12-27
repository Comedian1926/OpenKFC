import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'
import {facing,yawOf} from './bearing.js'
import {rowTrim} from './rowHousesArt.js'
import {basket,earthenPot,greens,mandarins,winnow} from './rowHarvest.js'
import {cartUnloading,goods} from './rowProps.js'
import {dryingRack,produceTrays,spareRim} from './rowStands.js'
import {handcart} from './rowCart.js'
import {wrappedStems} from './rowFlowers.js'

const oak=0x95643b,elm=0xb78b59,iron=0x493e35,cord=0xdeb971
const tau=2*Math.PI

// Keep the pole bowed even at a distance. Its cords bear on both ears
// of each bucket. One of the buckets has just been set down in a puddle.
function water(m,fine){
  const pole=t=>[t,.848-.134*t*t,.067*t]
  const n=fine?10:4
  for(let i=0;i<n;i++)m.beam(pole(i*1.686/n-.843),pole((i+1)*1.686/n-.843),.071,.044,elm,'wood',true)
  for(const x of [-.609,.632]){
    const r=x<0?.205:.193,h=x<0?.423:.39,z=.006*x
    m.lathe(x,0,z,[[.78*r,0],[r,h],[.87*r,h],[.71*r,.074],[0,.074]],oak,'wood',12)
    if(x<0)m.lathe(x,.32,z,[[.855*r,0],[0,.012]],0x79958d,'stone',12)
    if(fine)for(let i=0;i<12;i++){
      const c=Math.cos(tau*i/12),s=Math.sin(tau*i/12)
      m.beam([x+c*r*.786,0,z+s*r*.786],[x+c*r,h,z+s*r],.011,.013,0x5d3b27)
    }
    for(const y of [.154,.794]){
      const w=(.811+.218*y)*r
      m.lathe(x,y*h,z,[[w,0],[w+.003,.028]],iron,'wood',12)
    }
    for(const s of [-1,1]){
      const bx=x+s*.929*r
      m.box(bx,h,z,.026,.122,.054,elm)
      m.beam([bx,h+.048,z],pole(x),.018,.018,cord)
      if(fine)for(const t of [-.028,0,.028]){
        const [u,v,w]=pole(x+t)
        m.box(u,v,w,.018,.056,.085,0xac844d)
      }
    }
  }
}

// A low criss-cross stack of split branches, amber end grain, and a
// sheaf of kindling leaning in the fork of the top two fence pickets.
function fuel(m,fine){
  const rand=rng(285),tones=[0x89613d,0x6f4935,0x996544,0x845232]
  for(let k=0;k<4;k++)for(let i=0;i<6-k;i++){
    const x=-.579+.154*i+.073*k,y=.065+k*.126,r=.067+.011*rand(),n=fine?7:5
    const a=.107+.047*rand(),b=.103+.044*rand(),tilt=.029*(rand()-.5)
    const at=(j,z,scale=1)=>[x+r*scale*Math.cos(j*tau/n+1.38*k)+z*tilt,
      y+r*scale*.942*Math.sin(j*tau/n+1.38*k)+z*tilt*4,z]
    const col=tones[(i+k)%4]
    for(let j=0;j<n;j++){
      const p=at(j,a),q=at(j+1,a),u=at(j,-b),v=at(j+1,-b)
      m.quad('wood',col,p,u,v,q)
      m.quad('wood',i%3?0xd9ad72:0xba905d,p,q,at(0,a,0),at(0,a,0))
      m.quad('wood',0xb98559,v,u,at(0,-b,0),at(0,-b,0))
      if(fine&&j===k)m.beam(at(j,a+.002,.24),at(j,a+.002,.861),.006,.005,0x855c3a)
    }
  }
  tied(m,fine,.414,.012,.106,1.253,-.141,25)
}

function tied(m,fine,x,z,r,h,lean,count){
  const rand=rng(671),n=fine?count:9
  for(let k=0;k<n;k++){
    const c=Math.cos(k*2.4),s=Math.sin(k*2.4),w=r*Math.sqrt((k+1)/n)
    const b=.022+(fine?.022:.044)*rand(),y=h*(.716+.28*rand())
    const toe=[x+c*w*1.13,0,z+s*w]
    const tip=[x+lean*y/h+c*w*1.83,y,z+s*w*1.19]
    const waist=[x+.47*lean+c*w*.88,h*.47,z+s*w*.87]
    const col=[0xaa7a3f,0x84612c,0xcea663,0xa6954d][k%4]
    m.beam(toe,waist,b,b*.79,col)
    m.beam(waist,tip,b,b*.77,col,'wood',true)
    if(fine&&k%3===2)m.beam(tip,[tip[0]+b*.21,y+.011,tip[2]],b*.986,b*.75,0xe0bb75,'wood',true)
  }
  for(const t of [.285,.63])for(const b of fine?[-1,0,1]:[0]){
    const a=x+lean*t,y=h*t+b*.017,w=r*(t>.47?1.127:1.031)
    m.lathe(a,y,z,[[w,0],[w+.005,.018]],b?0xb4854d:0xf0ce83,'wood',12)
    if(!b)m.box(a+.033,y,z+w,.041,.043,.036,cord)
  }
}

function sieve(m,fine){
  winnow(m,-.206,.428,-.059,.423,fine)
  winnow(m,.256,.276,.039,.273,fine)
  // A narrow rush broom is caught behind the smaller sieve.
  m.beam([.586,.154,-.09],[.386,1.122,-.085],.041,.033,elm,'wood',true)
  const n=fine?13:5
  for(let k=0;k<n;k++){
    const a=k/n
    m.beam([.539,.333,-.09],[.417+.219*a,.006+.028*Math.sin(k*2.4),-.094+.043*a],
      fine?.016:.042,.044,k%2?0xc9a965:0xd8ba7b,'wood',true)
  }
  for(let j=0;j<3;j++)m.box(.548,.242+j*.022,-.085,.103,.015,.075,0x855639)
}

function citrus(m,fine){
  basket(m,-.186,0,-.008,.264,.353,fine)
  mandarins(m,-.186,.274,-.008,.254,fine)
  basket(m,.258,0,.066,.183,.207,fine)
  greens(m,.261,.058,.067,.175,fine)
  if(fine){
    m.beam([.125,.058,-.157],[.477,.027,-.223],.029,.026,elm,'wood',true)
    m.beam([.162,.025,-.139],[.466,.028,-.171],.018,.023,cord,'wood',true)
  }
}

function seedling(m,fine,cold){
  earthenPot(m,.069,0,-.012,.198,.312,0xac6045,fine)
  const x=-.303,z=.041
  for(let i=0;i<3;i++)earthenPot(m,x+i*.009,i*.101,z-.013*i,.172-i*.006,.178,0xb26b49,fine,true)
  earthenPot(m,.376,0,.096,.113,.146,0xe4a26e,fine,true)
  if(cold)return wrappedStems(m,.069,.263,-.012,.117,.589,fine,'lime')
  // A handful of divided iris. Fold blades around an off-centre crease.
  const rand=rng(18768),n=fine?25:11
  for(let i=0;i<n;i++){
    const c=Math.cos(i*2.4),s=Math.sin(i*2.4),w=.021+rand()*.026
    const h=.285+.31*rand(),size=.068+.111*rand()
    const pt=(d,t,r)=>[.069+d*c*size-s*r,.263+h*t,-.012+d*s*size+c*r]
    const base=pt(.16,0,0),tip=pt(1.098,.754+rand()*.233,0)
    for(const side of [-1,1]){
      const a=pt(.534,.535,w*side),b=pt(.42,.601,0),color=[0x587439,0xb4b963,0x849845,0x698841][i%4]
      m.quad('lime',color,base,a,tip,b)
      m.quad('lime',color,base,b,tip,a,undefined,.74)
    }
  }
}
function cane(m,fine){
  tied(m,fine,.182,-.059,.116,1.52,.088,28)
  basket(m,-.22,0,.013,.216,.344,fine)
  // Unfinished bent splints still stand in the deep basket.
  const n=fine?15:6
  for(let j=0;j<n;j++){
    const t=j*2.4,c=Math.cos(t),s=Math.sin(t),h=.498+.107*Math.sin(j*4.2)
    m.beam([-.218,.123,.016],[-.218+c*.182,h,.016+s*.157],.022,.011,j%2?oak:cord,'wood',true)
  }
  if(fine)for(let k=0;k<3;k++){
    const pt=i=>[-.194+Math.cos(i*tau/20)*.238,.505+Math.sin(i*tau/20)*.237,.123+.034*k]
    for(let i=0;i<20;i++)m.beam(pt(i),pt(i+1),.011,.011,k===1?oak:elm)
  }
}

// A bound bolt rests over folded cloth, separate from the dyer's vats.
function cloth(m,fine){
  for(const x of [-.376,.376])for(const z of [-.147,.147])m.box(x,.142,z,.074,.285,.067,oak)
  m.box(0,.291,0,1.025,.059,.44,oak)
  const tones=[0x4a6674,0x927453,0xdbad7b,0xb4553e,0xd2b88a]
  for(let k=0;k<5;k++){
    const x=.017*Math.sin(k*2.39)-.143,y=.322+.072*k,z=.013*Math.cos(k*3)
    const point=(t,v)=>[x+t*.331,y+v+.008*Math.sin(t*4.92+k),z+.193]
    m.box(x,y+.037,z-.016,.675,.074,.341,tones[k],'lime')
    const n=fine?9:2
    for(let i=0;i<n;i++){
      const l=2*i/n-1,r=2*(i+1)/n-1
      const a=point(l,.008),b=point(r,.008),p=point(l,.062),q=point(r,.062)
      const edge=(a,d)=>[a[0],a[1]+d,a[2]-.055]
      m.quad('lime',tones[k],a,b,q,p)
      m.quad('lime',tones[k],p,q,edge(q,.012),edge(p,.012))
      m.quad('lime',tones[k],b,a,edge(a,-.011),edge(b,-.011))
    }
  }
  for(const x of [-.369,.043])m.box(x,.5,-.007,.023,.389,.443,0xb39256,'reed')
  // An unbound end falls over the short side of the stool.
  const flap=(j,t)=>{
    const drape=t**.352
    return [-.426-.079*drape+.017*Math.sin(j*1.42+t*2)*t,
      .689-t*(.428+.028*Math.sin(j*2.17)),.124-j*.034+.016*t]
  }
  for(let i=0;i<8;i++){
    const n=fine?7:3
    for(let k=0;k<n;k++){
      const p=flap(i,k/n),q=flap(i,(k+1)/n),r=flap(i+1,(k+1)/n),a=flap(i+1,k/n)
      const hue=k===n-1||i%7===0?0x774833:0xc7814f
      m.quad('lime',hue,p,q,r,a)
      m.quad('lime',hue,a,r,q,p)
    }
  }
  for(const [x,z,h,color] of [[.294,.084,.583,0x496775],[.397,-.094,.49,0xbf794e]]){
    const r=.108
    m.lathe(x,.32,z,[[r,0],[r,h],[.042,h],[.034,h-.088],[0,h-.089]],color,'lime',fine?16:8)
    for(const y of [.175,.376])m.lathe(x,.32+y,z,[[r+.002,0],[r+.002,.03]],cord,'wood',10)
  }
}

function crock(m,fine){
  for(const [x,z,r,h,col] of [[-.22,-.004,.211,.607,0x6e4734],[.219,.032,.173,.433,0x92704d]]){
    const n=fine?16:8
    m.lathe(x,0,z,[[.56*r,0],[.58*r,.081*h],[.89*r,.378*h],[r,.691*h],[.916*r,.81*h],[.55*r,.931*h],
      [.567*r,h],[0,h]],col,'stone',n,(k,a,c)=>c)
    const point=(i,w,v)=>[x+r*w*Math.sin(i*tau/n),h+v,z+r*w*Math.cos(i*tau/n)]
    for(let j=0;j<n;j++){
      const a=point(j,.55,.017),b=point(j+1,.55,.017),mid=point(0,0,.027)
      const edge=t=>point(t,t%2?.81:.76,-.098+.022*Math.cos(t*2.13))
      m.quad('lime',0xc04429,edge(j),edge(j+1),b,a,undefined,j%2?.814:1.044)
      m.quad('lime',0xd15137,a,b,mid,mid)
    }
    m.lathe(x,h-.033,z,[[r*.656,0],[r*.686,.015]],cord,'wood',n)
  }
}

// Small traces of handling sit directly around the feet, with a bias
// towards the open side of each pad. The first contact is always clear.
function scraps(m,kind,straw=false){
  const [a,b]=goods[kind],rand=rng(997*kind.length+Math.round(a*1000))
  const blossom=kind==='seedling',woody=straw||kind==='cane'||kind==='fuel'||kind==='rim'
  if(!blossom&&!woody&&kind!=='trays'&&kind!=='cart'&&kind!=='rack')return
  const colors=woody?[0xd9ae62,0xab6a31,0xa76b3d]:blossom?[0xd3818b,0xecce83,0xe6c7a1]:
    [0x799744,0x9aab4e,0x63672c]
  for(let k=0;k<(woody?12:8);k++){
    const x=(rand()-.5)*a*1.48,z=b*(.29+.36*rand()),t=rand()*tau
    const length=woody?Math.min(b*.34,.046+rand()*.081):.026+rand()*.048
    const width=woody?.007+rand()*.01:.014+rand()*.012
    const at=(u,v,y)=>[x+Math.cos(t)*u*length-Math.sin(t)*v*width,y,z+Math.sin(t)*u*length+Math.cos(t)*v*width]
    const a1=at(-.77,0,.025),a2=at(.984,.16,.032),mid=at(.08,0,.028)
    for(const s of [-1,1]){
      const e=at(-.324,s,.034),p=at(.556,s*.83,.043)
      const tone=colors[k%3]
      if(s<0)m.quad('lime',tone,a1,mid,p,e)
      else m.quad('lime',tone,e,p,mid,a1)
      if(s<0)m.quad('lime',tone,mid,a2,p,p)
      else m.quad('lime',tone,a2,mid,p,p)
    }
  }
}
const sets={cart:handcart,rack:dryingRack,trays:produceTrays,rim:spareRim,water,fuel,sieve,citrus,seedling,cane,cloth,crock}
export function goodsModel(art,kind,fine,alternate=false){
  const m=meshWriter(art)
  sets[kind](m,fine,alternate?1:0)
  if(fine)scraps(m,kind,alternate&&kind==='seedling')
  const model=m.finish('檐前·'+kind)
  // The straw and elm samples have their own ochre ground. Compensate
  // for it here to keep the end grain and lashings legible under an eave.
  for(const {material,geometry} of model.children){
    if(material!==art.wood&&material!==art.reed)continue
    const {color}=geometry.attributes
    const gain=material===art.reed?1.66:1.38
    for(let k=0;k<color.count;k++)
      color.setXYZ(k,color.getX(k)*gain,color.getY(k)*gain,color.getZ(k)*gain)
  }
  rowTrim(model,art,false)
  return model
}

// Ground contacts follow the load-bearing points, rather than one large
// shadow under the handles, the bow of the yoke or a hanging string.
const contacts={
  cart:[[.467,.347,.81,.251],[.467,-.347,.81,.251],[-.319,.212,.363,.248],[-.319,-.212,.363,.248],
    [.342,0,1.964,.788]],
  water:[[-.609,0,.556,.523],[.632,0,.507,.502]],
  fuel:[[-.216,0,1.251,.634],[.411,.012,.517,.447]],
  sieve:[[-.17,.093,.992,.241],[.481,.011,.414,.246]],
  rack:[[-.931,0,.476,.832],[.887,0,.532,.827],[.328,.136,.997,.405],[-.376,.028,1.122,.638]],
  trays:[[-.337,0,2.04,.889],[.747,0,.835,.838]],
  seedling:[[-.282,.057,.478,.411],[.129,-.018,.617,.468]],
  citrus:[[-.186,0,.719,.629],[.263,.068,.458,.491]],
  cane:[[.191,-.057,.427,.433],[-.212,.017,.531,.505]],
  crock:[[-.223,0,.491,.516],[.223,.037,.461,.397]]
}
const bench=[[0,0,1.376,.723]]
export function goodsKits(art,batch,contactAt,shadows){
  const kits={}
  const tiers=(kind,alternate)=>[false,true].map(fine=>batch(goodsModel(art,kind,fine,alternate),20,fine))
  for(const kind in goods)kits[kind]=tiers(kind,false)
  const unloading=tiers('cart',true),winterStock=tiers('seedling',true)
  return (q,eye,low,zoom,t,place,cold=false)=>{
    const r=Math.hypot(q.x-eye.x,q.z-eye.z,eye.y-1)/Math.min(zoom,1.5)
    if(r>(low?48:82))return
    const {dx,dz}=contactAt(q.x,q.z),[c,s]=facing(q)
    t.rotation.y=yawOf(q)
    function put(parts,x,z,w,d,y){
      t.position.set(q.x+x*c+z*s,y,q.z-x*s+z*c)
      t.scale.set(w,1,d)
      t.updateMatrix()
      const e=t.matrix.elements
      e[1]=e[0]*dx+e[2]*dz
      e[9]=e[8]*dx+e[10]*dz
      place(parts)
    }
    const kit=cold&&q.kind==='seedling'?winterStock:cartUnloading(q)?unloading:kits[q.kind]
    // Seat the feet just below the road skin (-.032). Keep only the
    // translucent contact patches above it, even on a sloping street.
    put(kit[Number(r<(low?16:27))],0,0,1,1,-.034)
    if(r<(low?29:45))for(const [x,z,w,d] of contacts[q.kind]??bench)put(shadows,x,z,w,d,-.017)
  }
}
