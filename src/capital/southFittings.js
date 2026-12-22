// South Street. Local z=0 is the shop sill. Both the joiner and the
// movement controller use the same service, sitting and sleeping areas.
import {table,porcelain,teaService} from '../architecture/shops.js'
import {bowl,parcel,food} from '../architecture/autumnFair.js'
import {steamer,earthenPot} from '../architecture/fireside.js'
import {crock} from './zhouFood.js'
const elm=0x97603a,cedar=0x602f21,ink=0x392620,brass=0xd6a755,jade=0x568574
const colours=[0x873d32,0xab7956,0xb09e66,0x4d6374,jade]
const sides=[-1,1]
export const southUp=k=>['inn','silk','stage','noodles'].includes(k)
export const doors={noodles:1.44,stage:2.64,inn:1.754,feast:1.83,cake:1.44,wine:1.4,herbs:1.047,silk:1.22}
export function fitSouth(k,m,block,upper=false){
  const y=upper?4.2335:.258
  const put=(x,z,w,d,h,make)=>block?block(x,z,w,d,y+h,y):make()
  function bench(x,z,w){
    put(x,z,w,.35,.47,()=>{
      m.box(x,y+.427,z,w,.086,.35,elm)
      for(const s of sides)m.box(x+s*(w/2-.15),y+.192,z,.12,.384,.26,cedar)
    })
  }
  function desk(x,z,w,d,serve,cloth=false){
    put(x,z,w,d,1.41,()=>serve(table(m,x,y,z,w,d,cloth)))
  }
  function meal(x,z,w,n){
    desk(x,z,w,.94,top=>{
      for(let i=0;i<n;i++){
        const a=x+w*((i+.5)/n-.5),b=z+(i%2?.22:-.22)
        bowl(m,a,top,b,k==='noodles'?'broth':'tea')
        for(const j of [0,.04])m.beam([a+.17,top+.01,b-.145],[a+.24+j,top+.01,b+.174],.014,.017,ink)
      }
      if(k==='feast')food(m,x,top,z,.235,[0xeec67a,0xe99047],'cakes')
      if(k==='wine')porcelain(m,x,top,z,.138,.33,jade)
    },k==='feast')
    for(const s of sides)bench(x,z+s*.86,w-.24)
  }
  function stores(x,z){
    put(x,z,2.58,.57,2.51,()=>{
      m.box(x,y+1.25,z-.26,2.58,2.5,.048,ink)
      for(const s of sides)m.box(x+s*1.25,y+1.25,z,.08,2.5,.56,cedar)
      for(let j=0;j<=4;j++){
        const h=y+.13+j*.58
        m.box(x,h,z,2.49,.072,.56,elm)
        if(j===4)break
        for(let i=0;i<4;i++){
          const a=x+(i-1.5)*.59
          if(k==='silk')for(let t=0;t<3;t++)m.box(a,h+.11+.146*t,z,.546,.14,.495,colours[(i+j+t)%5])
          else if(k==='herbs'){
            for(let t=0;t<2;t++){
              m.box(a,h+.16+.25*t,z,.562,.224,.548,(i+j)%3?elm:0x79412b)
              m.box(a,h+.16+.25*t,z+.286,.16,.079,.02,0xecd598)
              m.lathe(a,h+.12+.25*t,z+.325,[[.036,0],[.048,.04],[.027,.057]],brass,'wood',8)
            }
          }else if(k==='cake'||k==='inn')parcel(m,a,h+.038,z,.49,.29,colours[(i+j)%5])
          else porcelain(m,a,h+.036,z,.158,.297+.084*((i+j)%2),[jade,0xd9c5a4,0x933b25][(i+j)%3])
        }
      }
    })
  }
  if(upper){
    // The shared flight positions loft furniture one metre behind the sill.
    if(k==='inn'){
      put(-2.56,-3.83,2.68,1.73,2.28,()=>{
        for(const s of sides)for(const t of sides)m.box(-2.56+s*1.256,y+1.14,-3.83+t*.779,.116,2.28,.116,cedar)
        m.box(-2.56,y+.418,-3.83,2.64,.267,1.69,elm)
        m.box(-2.56,y+.623,-3.83,2.41,.143,1.46,0xe6ce9b)
        m.box(-2.19,y+.761,-3.83,1.58,.15,1.49,0x546a77)
        m.box(-3.42,y+.812,-3.83,.39,.224,.883,0xb7a570)
        m.box(-2.56,y+2.207,-3.83,2.68,.127,1.73,cedar)
        for(const s of sides)m.box(-2.55+s*1.19,y+1.39,-3.83,.05,1.526,1.54,0xa1704f)
      })
      put(-.61,-4.53,.12,2.03,1.99,()=>{
        for(let i=0;i<4;i++){
          const z=-5.28+i*.5
          m.box(-.61,y+1,z,.09,1.98,.498,cedar)
          m.box(-.61,y+1.158,z,.108,1.34,.41,0xdec294)
        }
      })
      desk(2.94,-2.5,1.78,.86,top=>studyDesk(m,top))
      bench(2.94,-3.42,1.46)
    }else if(k==='silk'){
      stores(-2.48,-5.29)
      desk(-2.09,-2.64,3.04,1.18,top=>{
        m.box(-2.09,top+.018,-2.64,2.85,.035,.85,0x507575)
        m.box(-2.09,top+.054,-2.36,2.46,.041,.089,brass)
        for(let i=0;i<=24;i++)m.box(-3.27+i*.098,top+.077,-2.36,.008,.006,i%4?.035:.078,ink)
        for(let j=0;j<3;j++)m.box(-3.28,top+.117*j+.106,-2.68,.496,.107,.79,colours[j])
      })
      stores(2.57,-4.19)
    }else{
      meal(-2.14,-3.27,2.74,4)
      if(k==='stage'){
        for(const z of [-2.04,-2.93,-3.82])bench(2.48,z,2.43)
      }else stores(2.39,-4.23)
    }
    return
  }
  const two=southUp(k)
  if(k==='stage'){
    for(const z of [-4.42,-5.36])for(const s of sides)bench(s*2.22,z,2.73)
    return
  }
  if(k==='noodles'||k==='wine'||k==='feast'){
    meal(-2.54,two?-4.45:-5.48,2.88,4)
    if(!two)meal(2.48,-5.48,2.66,4)
    if(k==='wine')for(let j=0;j<6;j++){
      const a=(j<3?-1:1)*(1.671+j%3*1.141)
      put(a,-7.94,1.06,1.06,1.26,()=>crock(m,a,y,-7.94,.518,true))
    }
    else if(k==='feast')stores(2.71,-8.12)
    else desk(2.67,-4.26,2.67,.96,top=>{
      earthenPot(m,3.46,top,-4.26,.32)
      for(let j=0;j<3;j++)bowl(m,1.62+j*.47,top,-4.26,'broth')
    })
    return
  }
  if(k==='inn'){
    stores(2.71,-5.61)
    desk(-2.71,-4.12,2.38,.88,top=>teaService(m,-2.71,top,-4.12))
    bench(-2.71,-5.05,1.86)
    return
  }
  stores(2.66,two?-5.72:-8.17)
  if(!two)stores(-2.66,-8.17)
  desk(2.62,-4.13,2.71,.99,top=>{
    if(k==='silk'){
      for(let j=0;j<4;j++)for(let t=0;t<j+1;t++)m.box(1.65+.63*j,top+.055+t*.11,-4.13,.61,.106,.75,colours[(j+t)%5])
    }else if(k==='cake'){
      for(let j=0;j<3;j++)food(m,1.76+.86*j,top,-4.13,.377,[0xffcb74,0xfce3bc],'cakes')
    }else{
      earthenPot(m,3.45,top,-4.13,.28)
      for(const s of sides){
        const a=2.23+s*.49
        m.lathe(a,top+.136,-4.13,[[0,0],[.213,.065],[.218,.082]],brass,'wood',16)
        for(const t of sides)m.beam([a,top+.59,-4.13],[a+.208*t,top+.207,-4.13],.012,.012,ink)
      }
      m.box(2.23,top+.59,-4.13,1.32,.044,.05,cedar)
      m.box(2.23,top+.32,-4.13,.072,.662,.084,elm)
    }
  })
  desk(-2.65,-4.39,2.54,1.06,top=>{
    if(k==='cake')for(const s of sides)steamer(m,-2.65+s*.57,top,-4.39)
    else if(k==='herbs')teaService(m,-2.65,top,-4.39)
    else for(let i=0;i<3;i++)parcel(m,-3.41+i*.76,top,-4.39,.726,.28,colours[i])
  })
  if(k==='herbs')for(const s of sides)bench(-2.65,-4.39+s*.94,1.55)
}

// A long-stay reader works at the window. The tea service stays downstairs.
// Keep the sheets and the brush entirely on the existing desk.
function studyDesk(m,h){
  const paper=0xe2c997,cover=0x385250,stone=0x36322e
  for(let i=0;i<3;i++){
    const x=3.522-i*.022,z=-2.484+i*.023,y=h+i*.069
    m.box(x,y+.031,z,.415,.062,.518,paper,'fibrePaper')
    m.box(x,y+.065,z,.433,.008,.54,i===1?0x925734:cover)
    m.box(x+.113,y+.071,z-.075,.065,.004,.281,paper,'fibrePaper')
  }
  for(const side of sides){
    const x=2.875+side*.19
    m.box(x,h+.013,-2.53,.376,.026,.516,cover)
    m.box(x,h+.039,-2.53,.358,.026,.491,paper,'fibrePaper')
    // Ruled columns and a silk marker. No invented text on the leaves.
    for(let i=-3;i<=3;i++)m.box(x+i*.041,h+.054,-2.53,.004,.004,.404,0x98775a)
  }
  m.box(2.875,h+.054,-2.58,.021,.012,.626,0x9b3821,'loom')
  m.box(2.282,h+.028,-2.441,.252,.056,.346,stone,'stone')
  m.lathe(2.282,h+.056,-2.382,[[.091,0],[.09,.019],[.072,.019],[.068,.006],[0,.006]],0x201e1c,'stone',12)
  for(const a of [2.182,2.447])m.box(a,h+.024,-2.71,.043,.048,.14,cedar)
  m.beam([2.092,h+.061,-2.74],[2.533,h+.061,-2.686],.026,.026,brass)
  m.beam([2.532,h+.061,-2.686],[2.619,h+.055,-2.675],.029,.026,ink)
}
